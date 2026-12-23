import cv2
import numpy as np
import pytest

from frame_extractor import extract_frames


@pytest.fixture
def clip(tmp_path):
    """A generated 5-second, 30 fps sample clip."""
    path = tmp_path / "sample.avi"
    writer = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*"MJPG"), 30, (64, 64))
    for i in range(150):
        writer.write(np.full((64, 64, 3), i, dtype=np.uint8))
    writer.release()
    return path


def test_frame_count_is_duration_times_fps(clip):
    assert len(list(extract_frames(clip, 2))) == 10


def test_timestamps_increase(clip):
    times = [f.timestamp for f in extract_frames(clip, 2)]
    assert all(a < b for a, b in zip(times, times[1:]))


def test_corrupt_frame_is_skipped(clip, monkeypatch, caplog):
    real_capture = cv2.VideoCapture

    class OneBadFrame:
        def __init__(self, path):
            self.cap, self.calls = real_capture(path), 0

        def retrieve(self):
            self.calls += 1
            return (False, None) if self.calls == 3 else self.cap.retrieve()

        def __getattr__(self, name):
            return getattr(self.cap, name)

    monkeypatch.setattr(cv2, "VideoCapture", OneBadFrame)
    assert len(list(extract_frames(clip, 2))) == 9
    assert "Skipped unreadable frame" in caplog.text


def test_invalid_fps(clip):
    with pytest.raises(ValueError):
        list(extract_frames(clip, 0))
