import json, subprocess

def info(path: str) -> dict:
    """Basic facts: length, frame rate, size, rotation, whether it has sound."""
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", path], check=True, capture_output=True, text=True).stdout)
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    if v is None:
        raise ValueError("no video stream")
    num, den = (v.get("avg_frame_rate") or "0/1").split("/")
    fps = float(num) / float(den) if float(den) else 0.0
    rot = 0
    for sd in v.get("side_data_list", []) or []:
        rot = int(sd.get("rotation", rot))
    return {"duration": round(float(j["format"]["duration"]), 2), "fps": round(fps, 3), "width": v["width"], "height": v["height"], "rotation": rot,
            "codec": v.get("codec_name"), "has_audio": any(s["codec_type"] == "audio" for s in j["streams"]), "created": (j["format"].get("tags") or {}).get("creation_time")}
