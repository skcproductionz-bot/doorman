import cv2, numpy as np

def measure(path: str, shot: dict, max_frames: int = 24) -> dict:
    """Per-shot numbers: motion, brightness, sharpness, dominant colors, plus a middle keyframe."""
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 24
    f0, f1 = int(shot["start"] * fps), max(int(shot["end"] * fps) - 1, int(shot["start"] * fps) + 1)
    idx = np.linspace(f0, f1, num=min(max_frames, f1 - f0 + 1)).astype(int)
    prev, motion, bright, sharp, small = None, [], [], [], []
    key = None
    for k, i in enumerate(idx):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(i)); ok, fr = cap.read()
        if not ok:
            continue
        g = cv2.cvtColor(cv2.resize(fr, (320, int(320 * fr.shape[0] / fr.shape[1]))), cv2.COLOR_BGR2GRAY)
        if prev is not None:
            motion.append(float(np.mean(cv2.absdiff(g, prev))))
        prev = g
        bright.append(float(g.mean())); sharp.append(float(cv2.Laplacian(g, cv2.CV_64F).var()))
        small.append(cv2.resize(fr, (48, 48)).reshape(-1, 3))
        if k == len(idx) // 2:
            key = fr
    cap.release()
    cols = []
    if small:
        px = np.concatenate(small).astype(np.float32)
        _, _, centers = cv2.kmeans(px, 3, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 10, 1.0), 2, cv2.KMEANS_PP_CENTERS)
        cols = ["#%02x%02x%02x" % (int(c[2]), int(c[1]), int(c[0])) for c in centers]
    b, s = (float(np.mean(bright)) if bright else 0.0), (float(np.mean(sharp)) if sharp else 0.0)
    flags = []
    if b < 45: flags.append("dark")
    if b > 215: flags.append("overexposed")
    if s < 40: flags.append("soft or out of focus")
    return {"motion": round(float(np.mean(motion)) if motion else 0.0, 2), "brightness": round(b, 1), "sharpness": round(s, 1), "colors": cols, "flags": flags, "_key": key}
