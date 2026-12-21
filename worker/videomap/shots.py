import re, subprocess

def cuts(path: str, threshold: float = 0.3) -> list[float]:
    """Find hard cuts with ffmpeg's scene detector. Returns cut times in seconds."""
    p = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-vf", f"select='gt(scene,{threshold})',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True)
    return [round(float(m), 2) for m in re.findall(r"pts_time:([0-9.]+)", p.stderr)]

def shot_list(duration: float, cut_times: list[float], min_len: float = 0.5) -> list[dict]:
    edges = [0.0] + [c for c in cut_times if 0 < c < duration] + [duration]
    out = []
    for a, b in zip(edges[:-1], edges[1:]):
        if out and b - a < min_len:  # merge flicker-length shots into the previous one
            out[-1]["end"] = round(b, 2); continue
        out.append({"start": round(a, 2), "end": round(b, 2)})
    for i, s in enumerate(out, 1):
        s["id"] = i
    return out
