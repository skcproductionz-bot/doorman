def coverage(songmap: dict, videomap: dict) -> list[dict]:
    """For each song section, which shots fit its energy. High-energy sections want high-motion shots. A hint for the plan, not a decision."""
    secs = songmap["analysis"]["sections"]
    if not secs:
        return []
    es = [s["energy"] for s in secs]; lo, hi = min(es), max(es)
    shots = videomap["shots"]
    mo = [s["motion"] for s in shots] or [0]; mlo, mhi = min(mo), max(mo)
    norm = lambda v, a, b: 0.5 if b == a else (v - a) / (b - a)
    out = []
    for sec in secs:
        want = norm(sec["energy"], lo, hi)
        ranked = sorted(shots, key=lambda s: abs(norm(s["motion"], mlo, mhi) - want))
        good = [s["id"] for s in ranked[:3] if "dark" not in s["flags"] and "soft or out of focus" not in s["flags"]]
        out.append({"section": [sec["start"], sec["end"]], "energy": round(want, 2), "candidate_shots": good, "covered": bool(good)})
    return out
