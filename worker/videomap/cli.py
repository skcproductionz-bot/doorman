import argparse, json, subprocess, tempfile
from pathlib import Path
import cv2
from . import probe, shots, measure, match

def analyze(video, out, tag=True):
    out.mkdir(parents=True, exist_ok=True)
    meta = probe.info(video)
    sl = shots.shot_list(meta["duration"], shots.cuts(video))
    tagger = None
    if tag:
        from .tag import Tagger
        tagger = Tagger()
    (out / "keyframes").mkdir(exist_ok=True)
    for s in sl:
        m = measure.measure(video, s)
        key = m.pop("_key")
        s.update(m)
        if key is not None:
            p = out / "keyframes" / f"shot_{s['id']:03d}.jpg"
            cv2.imwrite(str(p), key); s["keyframe"] = str(p.name)
            if tagger:
                s["tags"] = tagger.tags(key)
    data = {"source": Path(video).name, "video": meta, "shots": sl}
    (out / "videomap.json").write_text(json.dumps(data, indent=1))
    rows = ["| # | Start | End | Motion | Brightness | Colors | Looks like | Flags |", "| --- | --- | --- | --- | --- | --- | --- | --- |"]
    for s in sl:
        t = s.get("tags", {})
        look = ", ".join(t[k]["label"] for k in ("shot", "place", "light") if k in t)
        rows.append(f"| {s['id']} | {s['start']} | {s['end']} | {s['motion']} | {s['brightness']} | {' '.join(s['colors'])} | {look} | {', '.join(s['flags'])} |")
    (out / "videomap.md").write_text(f"# videomap: {data['source']}\n\n{meta['duration']}s · {meta['width']}x{meta['height']} · {meta['fps']} fps\n\nTags are hints from a model, not facts.\n\n" + "\n".join(rows))
    return data

def main():
    ap = argparse.ArgumentParser(prog="videomap")
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("analyze"); a.add_argument("video"); a.add_argument("--out", required=True); a.add_argument("--no-tags", action="store_true")
    m = sub.add_parser("match"); m.add_argument("songmap_json"); m.add_argument("videomap_json"); m.add_argument("--out", required=True)
    args = ap.parse_args()
    if args.cmd == "analyze":
        analyze(args.video, Path(args.out), tag=not args.no_tags); print("wrote", args.out)
    else:
        res = match.coverage(json.load(open(args.songmap_json)), json.load(open(args.videomap_json)))
        Path(args.out).write_text(json.dumps(res, indent=1)); print("wrote", args.out)


if __name__ == "__main__":
    main()
