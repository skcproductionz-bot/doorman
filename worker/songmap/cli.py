import argparse, tempfile
from pathlib import Path
from . import ingest, separate, transcribe, analyze, outputs

def main():
    ap = argparse.ArgumentParser(prog="songmap")
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("analyze")
    a.add_argument("song"); a.add_argument("--out", required=True)
    a.add_argument("--model", default="large-v3-turbo"); a.add_argument("--no-separate", action="store_true")
    args = ap.parse_args()
    out = Path(args.out); out.mkdir(parents=True, exist_ok=True)
    wav = ingest.to_wav(args.song, out)
    stem = wav if args.no_separate else separate.vocals(wav, out)
    ws = transcribe.words(str(stem), args.model)
    data = {"source": Path(args.song).name, "analysis": analyze.rhythm_and_structure(str(wav)), "loudness": analyze.loudness(str(wav)),
            "lyrics": {"words": ws, "lines": transcribe.lines(ws)}}
    outputs.write_all(out, data)
    print("wrote", out)


if __name__ == "__main__":
    main()
