import subprocess
import numpy as np

def _load_16k(path: str) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def words(vocal_stem: str, model_size: str = "large-v3-turbo", language: str | None = None) -> list[dict]:
    """Word-level timestamps from the vocals stem with faster-whisper. Low-confidence words are flagged for the artist to check by ear."""
    from faster_whisper import WhisperModel
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segs, info = model.transcribe(_load_16k(vocal_stem), word_timestamps=True, vad_filter=True, condition_on_previous_text=False, language=language)
    out = []
    for s in segs:
        for w in s.words or []:
            out.append({"start": round(w.start, 2), "end": round(w.end, 2), "word": w.word.strip(), "p": round(w.probability, 2), "check": w.probability < 0.5})
    return out

def lines(word_list: list[dict], gap: float = 0.8) -> list[dict]:
    """Group words into lines wherever the singer pauses for longer than `gap` seconds."""
    res, cur = [], []
    for w in word_list:
        if cur and w["start"] - cur[-1]["end"] > gap:
            res.append(cur); cur = []
        cur.append(w)
    if cur:
        res.append(cur)
    return [{"start": l[0]["start"], "end": l[-1]["end"], "text": " ".join(x["word"] for x in l), "check": any(x["check"] for x in l)} for l in res]
