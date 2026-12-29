import pytest
from fastapi.testclient import TestClient

from app import main

client = TestClient(main.app)


@pytest.fixture(autouse=True)
def clean(tmp_path, monkeypatch):
    main.users_db.clear()
    main.videos_db.clear()
    monkeypatch.setattr(main, "UPLOAD_DIR", tmp_path)


def auth(role="admin"):
    email = f"{role}@safesite.ai"
    client.post("/auth/register", json={"email": email, "password": "Pass1234!"})
    main.users_db[email]["role"] = role
    res = client.post("/auth/login", data={"username": email, "password": "Pass1234!"})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def upload(headers, name="clip.mp4", content=b"video-bytes"):
    return client.post("/videos", headers=headers, data={"site_id": "1"}, files={"file": (name, content)})


def test_upload_success_and_status():
    headers = auth()
    res = upload(headers)
    assert res.status_code == 201
    assert res.json()["status"] == "queued"
    status = client.get(f"/videos/{res.json()['id']}/status", headers=headers)
    assert status.json()["status"] == "queued"


def test_wrong_type():
    assert upload(auth(), name="notes.txt").status_code == 415


def test_empty_file():
    assert upload(auth(), content=b"").status_code == 400


def test_too_large_is_not_kept(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "MAX_VIDEO_BYTES", 5)
    assert upload(auth()).status_code == 413
    assert list(tmp_path.iterdir()) == []


def test_wrong_role():
    assert upload(auth("worker")).status_code == 403


def test_no_token():
    assert upload({}).status_code == 401


def test_unknown_video():
    assert client.get("/videos/nope/status", headers=auth()).status_code == 404
