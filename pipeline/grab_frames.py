import sys, os, subprocess, cv2
vid, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
fmt = sys.argv[4] if len(sys.argv) > 4 else "bv*[ext=mp4]/bv*"
url = subprocess.check_output(["yt-dlp", "-q", "--no-warnings", "-g", "-f", fmt, f"https://www.youtube.com/watch?v={vid}"], text=True).strip().splitlines()[0]
cap = cv2.VideoCapture(url, cv2.CAP_FFMPEG)
fps = cap.get(cv2.CAP_PROP_FPS); total = cap.get(cv2.CAP_PROP_FRAME_COUNT)
dur = total / fps if fps else 0
print(vid, "fps", fps, "dur", round(dur), "size", cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
os.makedirs(out, exist_ok=True)
for k in range(n):
    t = dur * (k + 0.5) / n
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, fr = cap.read()
    if ok:
        cv2.imwrite(os.path.join(out, f"{vid}_{int(t):05d}.jpg"), fr, [cv2.IMWRITE_JPEG_QUALITY, 95])
print("done")
