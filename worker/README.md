# Doorman worker

Our own analysis tools. Open-license models only (MIT, BSD, ISC, Apache). Runs free on your Mac.

- `songmap analyze song.mp3 --out out/` : vocals split (Demucs), lyrics with word timings (faster-whisper), tempo, bars, key, energy, sections, loudness. Writes songmap.json, songmap.md, lyrics.srt, beats.csv and a Blender beat script.
- `videomap analyze clip.mp4 --out out/` : scene cuts, per-shot motion, light, sharpness, colors, quality flags, tag hints (OpenCLIP).
- `videomap match songmap.json videomap.json --out match.json` : pairs song sections with shots by energy and motion.

## Mac setup (Apple silicon, 16 GB is enough)

```
brew install ffmpeg python@3.11
cd worker
python3.11 -m venv .venv && source .venv/bin/activate
pip install -e .
songmap analyze ~/Music/my-song.wav --out ~/Doorman/my-song
```

The first run downloads models (about 2 GB). Lyrics are a starting point: the artist corrects them, and the meaning read is always labeled as interpretation.

## Still to add
stable-ts re-alignment after lyric corrections, two-model comparison, beat_this beats and downbeats, true peak, msclap mood hints, DaVinci Resolve markers, charts.
