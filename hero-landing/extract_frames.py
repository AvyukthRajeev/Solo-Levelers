import cv2
import os

video_path = "video.mp4"
output_dir = "extracted-video-frames"

if not os.path.exists(output_dir):
    os.makedirs(output_dir)

cap = cv2.VideoCapture(video_path)

if not cap.isOpened():
    print("Error opening video stream or file")
    exit()

frame_count = 0
success, image = cap.read()

while success:
    frame_count += 1
    dest_path = os.path.join(output_dir, f"frame_{frame_count:03d}.jpg")
    cv2.imwrite(dest_path, image, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    success, image = cap.read()

print(f"Extracted {frame_count} frames.")
cap.release()
