"""US-11: sample frames from a video at a chosen rate."""
import logging
from typing import Iterator, NamedTuple

import cv2
import numpy as np

logger = logging.getLogger(__name__)


class Frame(NamedTuple):
    index: int        # position in the source video
    timestamp: float  # seconds from the start
    image: np.ndarray


def extract_frames(video_path: str, fps: float) -> Iterator[Frame]:
    """Yield about `fps` frames per second of video, skipping unreadable ones."""
    if fps <= 0:
        raise ValueError("fps must be greater than 0")

    cap = cv2.VideoCapture(str(video_path))
    try:
        if not cap.isOpened():
            raise IOError(f"Cannot open video: {video_path}")
        native_fps = cap.get(cv2.CAP_PROP_FPS)
        if native_fps <= 0:
            raise IOError(f"Video has no frame rate: {video_path}")
        total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        step = max(native_fps / fps, 1.0)

        index, sample = 0, 0
        while True:
            grabbed = cap.grab()
            if not grabbed and index >= total:
                break
            if index >= round(sample * step):
                sample += 1
                ok, image = cap.retrieve() if grabbed else (False, None)
                if ok and image is not None:
                    yield Frame(index, index / native_fps, image)
                else:
                    logger.warning("Skipped unreadable frame %d in %s", index, video_path)
            index += 1
    finally:
        cap.release()
