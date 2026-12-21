import subprocess, sys
from pathlib import Path

def vocals(wav: Path, out_dir: Path) -> Path:
    """Split vocals from the beat with Demucs (htdemucs). Returns the vocals stem."""
    sep = out_dir / "separated"
    subprocess.run([sys.executable, "-m", "demucs", "-n", "htdemucs", "--two-stems", "vocals", "-d", "cpu", "-o", str(sep), str(wav)], check=True)
    stem = sep / "htdemucs" / wav.stem / "vocals.wav"
    if not stem.exists():
        raise FileNotFoundError(stem)
    return stem
