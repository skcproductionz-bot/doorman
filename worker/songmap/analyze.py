import numpy as np

def rhythm_and_structure(wav_path: str) -> dict:
    """Tempo, beats, key, energy per bar and sections snapped to bar lines (librosa). beat_this can replace the beat tracker later."""
    import librosa
    y, sr = librosa.load(wav_path, sr=22050, mono=True)
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
    tempo = float(np.atleast_1d(tempo)[0])
    dur = len(y) / sr
    bars = beats[::4] if len(beats) > 8 else beats
    rms = librosa.feature.rms(y=y)[0]
    t = librosa.frames_to_time(np.arange(len(rms)), sr=sr)
    energy = []
    edges = list(bars) + [dur]
    for a, b in zip(edges[:-1], edges[1:]):
        m = (t >= a) & (t < b)
        energy.append(float(rms[m].mean()) if m.any() else 0.0)
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(axis=1)
    keys = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    major = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    minor = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    best = max(((np.corrcoef(np.roll(p, k), chroma)[0, 1], keys[k] + (" major" if p is major else " minor")) for k in range(12) for p in (major, minor)))
    # sections: bars where smoothed energy crosses a level
    e = np.array(energy)
    if len(e) >= 8:
        sm = np.convolve(e, np.ones(4) / 4, mode="same")
        lvl = np.digitize(sm, np.quantile(sm, [0.33, 0.66]))
        cuts = [0] + [i for i in range(1, len(lvl)) if lvl[i] != lvl[i - 1] and i % 4 == 0] + [len(lvl)]
        sections = [{"start": round(float(edges[a]), 2), "end": round(float(edges[min(b, len(edges) - 1)]), 2), "bars": b - a, "energy": round(float(e[a:b].mean()), 4)} for a, b in zip(cuts[:-1], cuts[1:]) if b - a >= 2]
    else:
        sections = []
    return {"duration": round(dur, 2), "tempo_bpm": round(tempo, 1), "key": best[1], "beats": [round(float(b), 3) for b in beats], "bars": [round(float(b), 3) for b in bars], "bar_energy": [round(x, 4) for x in energy], "sections": sections}

def loudness(wav_path: str) -> dict:
    import soundfile as sf, pyloudnorm as pn
    data, sr = sf.read(wav_path)
    lufs = pn.Meter(sr).integrated_loudness(data)
    return {"integrated_lufs": round(float(lufs), 1), "sample_peak_db": round(float(20 * np.log10(np.max(np.abs(data)) + 1e-9)), 1)}
