from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from app.main import app, reset_tokens_db, users_db

client = TestClient(app)


def setup_function():
    users_db.clear()
    reset_tokens_db.clear()


def get_token(email: str, password: str, role: str) -> str:
    client.post("/auth/register", json={"email": email, "password": password})
    users_db[email]["role"] = role
    res = client.post("/auth/login", data={"username": email, "password": password})
    return res.json()["access_token"]


# --- Task 2: US-05 RBAC Tests ---
def test_rbac_allowed_role():
    admin_token = get_token("admin@safesite.ai", "Pass1234!", "admin")
    res = client.delete("/sites/1", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200


def test_rbac_wrong_role_403():
    worker_token = get_token("worker@safesite.ai", "Pass1234!", "worker")
    res = client.delete("/sites/1", headers={"Authorization": f"Bearer {worker_token}"})
    assert res.status_code == 403


def test_rbac_no_token_401():
    res = client.delete("/sites/1")
    assert res.status_code == 401


# --- Task 3: US-03 Password Recovery Tests ---
def test_forgot_password_same_reply_known_and_unknown():
    client.post("/auth/register", json={"email": "known@safesite.ai", "password": "OldPassword1!", "role": "worker"})
    known_res = client.post("/auth/forgot-password", json={"email": "known@safesite.ai"})
    unknown_res = client.post("/auth/forgot-password", json={"email": "unknown@safesite.ai"})

    assert known_res.status_code == 200
    assert unknown_res.status_code == 200
    assert known_res.json() == unknown_res.json()


def test_reset_password_single_use_and_expiry():
    client.post("/auth/register", json={"email": "user@safesite.ai", "password": "OldPassword1!", "role": "worker"})
    client.post("/auth/forgot-password", json={"email": "user@safesite.ai"})

    token = next(iter(reset_tokens_db.keys()))

    # Works once
    first_reset = client.post("/auth/reset-password", json={"token": token, "new_password": "NewPassword1!"})
    assert first_reset.status_code == 200

    # Fails on second use
    second_reset = client.post("/auth/reset-password", json={"token": token, "new_password": "AnotherPassword1!"})
    assert second_reset.status_code == 400

    # Fails when expired
    client.post("/auth/forgot-password", json={"email": "user@safesite.ai"})
    expired_token = [t for t, v in reset_tokens_db.items() if not v["used"]][0]
    reset_tokens_db[expired_token]["expires_at"] = datetime.now(timezone.utc) - timedelta(minutes=1)

    expired_res = client.post("/auth/reset-password", json={"token": expired_token, "new_password": "NewPassword2!"})
    assert expired_res.status_code == 400


# --- Task 4: Integration Test ---
def test_integration_register_login_and_protected_route():
    # 1. Register
    reg = client.post("/auth/register", json={"email": "int@safesite.ai", "password": "StrongPassword1!", "role": "worker"})
    assert reg.status_code == 201

    # 2. Log in
    login = client.post("/auth/login", data={"username": "int@safesite.ai", "password": "StrongPassword1!"})
    assert login.status_code == 200
    token = login.json()["access_token"]

    # 3. Call protected route with token -> 200
    ok_res = client.get("/sites", headers={"Authorization": f"Bearer {token}"})
    assert ok_res.status_code == 200

    # 4. Call protected route without token -> 401
    unauth_res = client.get("/sites")
    assert unauth_res.status_code == 401


def test_register_cannot_choose_admin_role():
    res = client.post("/auth/register", json={"email": "sneaky@safesite.ai", "password": "Pass1234!", "role": "admin"})
    assert res.status_code == 201
    assert res.json()["role"] == "worker"
