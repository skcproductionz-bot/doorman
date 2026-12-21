import csv, json
from pathlib import Path

def _t(s):
    m, sec = divmod(float(s), 60)
    return f"{int(m)}:{sec:05.2f}"

def _srt_t(s):
    s = float(s); h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60
    return f"{h:02d}:{m:02d}:{int(sec):02d},{int((sec % 1) * 1000):03d}"

def _py(o):
    import numpy as np
    if isinstance(o, np.generic): return o.item()
    if isinstance(o, np.ndarray): return o.tolist()
    raise TypeError(type(o))


def write_all(out: Path, data: dict) -> None:
    out.mkdir(parents=True, exist_ok=True)
    (out / "songmap.json").write_text(json.dumps(data, indent=1, default=_py))
    with open(out / "beats.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["beat", "seconds"])
        for i, b in enumerate(data["analysis"]["beats"], 1):
            w.writerow([i, b])
    with open(out / "lyrics.srt", "w") as f:
        for i, l in enumerate(data["lyrics"]["lines"], 1):
            f.write(f"{i}\n{_srt_t(l['start'])} --> {_srt_t(l['end'])}\n{l['text']}\n\n")
    a = data["analysis"]
    md = [f"# songmap: {data['source']}", "", f"Length {_t(a['duration'])} · {a['tempo_bpm']} BPM · {a['key']} · {data['loudness']['integrated_lufs']} LUFS", "", "## Sections", "", "| Start | End | Bars | Energy |", "| --- | --- | --- | --- |"]
    md += [f"| {_t(s['start'])} | {_t(s['end'])} | {s['bars']} | {s['energy']} |" for s in a["sections"]]
    md += ["", "## Lyrics (lines marked ? need a listen by the artist)", ""]
    md += [f"- {_t(l['start'])} {l['text']}{' ?' if l['check'] else ''}" for l in data["lyrics"]["lines"]]
    md += ["", "## Meaning", "", "Written by the AI from the timed lyrics and sections. This is interpretation, not fact, until the artist confirms it."]
    (out / "songmap.md").write_text("\n".join(md))
    # Blender: run in Blender's scripting tab to add a timeline marker per beat (24 fps)
    (out / "blender_beats.py").write_text("import bpy\nfps = bpy.context.scene.render.fps\nfor i, t in enumerate(%s):\n    bpy.context.scene.timeline_markers.new('B%%d' %% (i+1), frame=int(t*fps))\n" % json.dumps(a["beats"]))
