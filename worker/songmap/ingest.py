import subprocess
from pathlib import Path

def to_wav(src: str, out_dir: Path) -> Path:
    """Convert to 44.1 kHz stereo WAV. Always analyze the WAV, never the MP3: MP3 decoding shifts timing by 20 to 40 ms."""
    out = out_dir / "song.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ar", "44100", "-ac", "2", str(out)], check=True)
    return out
