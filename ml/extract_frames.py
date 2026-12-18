import cv2
import os
import sys

def extract_frames(video_path: str, output_dir: str, target_fps: float = 1.5):
    os.makedirs(output_dir, exist_ok=True)
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    video_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    frame_interval = max(1, int(round(video_fps / target_fps)))

    frame_idx = 0
    saved_count = 0
    base_name = os.path.splitext(os.path.basename(video_path))[0]

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if frame_idx % frame_interval == 0:
            out_path = os.path.join(output_dir, f"{base_name}_frame_{saved_count:04d}.jpg")
            cv2.imwrite(out_path, frame)
            saved_count += 1
        frame_idx += 1

    cap.release()
    print(f"Saved {saved_count} frames at ~{target_fps} fps to {output_dir}")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python ml/extract_frames.py <path_to_video.mp4> <output_folder> [fps]")
        sys.exit(1)
    fps = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5
    extract_frames(sys.argv[1], sys.argv[2], fps)
