"use client";
import { use, useEffect, useRef, useState } from "react";

type Line = { start: number; end: number; text: string; check?: boolean };
type Sec = { start: number; end: number; bars: number; energy: number };
const t = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const card = { background: "#16161d", borderRadius: 14, padding: 18, margin: "16px 0" } as const;
const input = { width: "100%", boxSizing: "border-box", background: "#0b0b10", color: "inherit", border: "1px solid #333", borderRadius: 8, padding: 8, font: "inherit" } as const;
const Q: [string, string, string[]][] = [
  ["pace", "Pace", ["Slow and moody", "Steady", "Fast and cutty"]],
  ["transitions", "Transitions", ["Hard cuts", "Smooth dissolves", "On the beat"]],
  ["mood", "Mood", ["Dark", "Warm", "Playful", "Raw"]],
  ["palette", "Colors", ["Black and red", "Neon", "Natural", "Black and white"]],
  ["ai", "How much AI footage?", ["None", "A little", "Some", "A lot"]],
  ["source", "Footage source", ["My own footage", "Shoot guide for me", "AI partners"]],
];

export default function Song({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<any>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [meaning, setMeaning] = useState(""); const [confirmed, setConfirmed] = useState(false);
  const [vision, setVision] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [party, setParty] = useState(false);

  const first = useRef(false);
  useEffect(() => {
    let stop = false;
    const tick = async () => {
      const d = await (await fetch("/api/songs/" + id)).json();
      if (stop) return; setS(d);
      if (d.status === "ready") { setS(d); if (!first.current) { first.current = true; setLines(d.lines ?? []); setMeaning(d.meaning?.text ?? ""); setConfirmed(d.meaning?.status === "confirmed"); setVision(d.vision ?? {}); setLoaded(true); } }
      if (d.status === "reading" || d.video?.status === "reading") setTimeout(tick, 4000);
    };
    tick(); return () => { stop = true; };
  }, [id]);

  const save = (patch: object) => fetch("/api/songs/" + id, { method: "PUT", body: JSON.stringify(patch) });
  if (!s) return <p>Loading...</p>;
  if (s.status === "reading") return <p style={{ marginTop: 40 }}>Reading {s.name}: splitting the vocals, finding lyrics, tempo and sections. This takes a few minutes. This page updates itself.</p>;
  if (s.status === "failed") return <p style={{ marginTop: 40, color: "#ff8a8a" }}>The reading failed. {s.error}</p>;
  if (!loaded) return <p>Loading...</p>;

  const a = s.analysis; const secs: Sec[] = a.sections;
  const visionDone = Q.every(([k]) => vision[k]);
  const ready = confirmed && meaning.trim() && visionDone;
  const energyRank = [...secs].map((x) => x.energy).sort((p, q) => p - q);
  const plan = secs.map((x, i) => {
    const hi = x.energy >= energyRank[Math.floor(energyRank.length / 2)];
    const inLines = lines.filter((l) => l.start >= x.start && l.start < x.end).map((l) => l.text);
    return `Section ${i + 1} (${t(x.start)} to ${t(x.end)}, ${x.bars} bars, ${hi ? "higher" : "lower"} energy)\n  Shots: ${hi ? "closer, more movement" : "wider, slower"}; ${vision.transitions?.toLowerCase()}; ${vision.palette?.toLowerCase()}.\n  Footage: ${vision.source?.toLowerCase()}${vision.ai !== "None" ? `, AI share: ${vision.ai?.toLowerCase()}` : ""}.\n  Lyrics here: ${inLines.join(" / ") || "(none)"}`;
  }).join("\n\n");
  const doc = `Plan for ${s.name}\n${a.tempo_bpm} BPM, ${a.key}\nMeaning (confirmed by the artist): ${meaning}\nPace: ${vision.pace}. Mood: ${vision.mood}.\n\n${plan}\n`;

  return (
    <div>
      {party && <div className="party" onClick={() => setParty(false)}>{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: (i * 37) % 100 + "%", background: ["#e6a23c", "#b40606", "#036654", "#f1efe9"][i % 4], animationDelay: (i % 9) * 0.08 + "s" }} />)}<div className="msg">Plan ready.<small>Your song has a direction now.</small></div></div>}
      <h1 style={{ marginBottom: 4 }}>{s.name}</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>{t(a.duration)} · {Math.round(a.tempo_bpm)} BPM · {a.key} · {s.loudness?.integrated_lufs} LUFS</p>

      <section style={card}><h2>1. Sections</h2>
        {secs.map((x, i) => <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", margin: "6px 0" }}>
          <span style={{ width: 120, opacity: 0.7 }}>{t(x.start)} to {t(x.end)}</span>
          <div style={{ height: 10, borderRadius: 5, background: "#e6a23c", width: `${Math.min(100, x.energy * 400)}%` }} />
          <span style={{ opacity: 0.6 }}>{x.bars} bars</span></div>)}
      </section>

      <section style={card}><h2>2. Lyrics</h2>
        <p style={{ opacity: 0.7 }}>The model's best hearing. Lines marked ? may be wrong: fix them to match what you wrote.</p>
        {lines.map((l, i) => <div key={i} style={{ display: "flex", gap: 10, margin: "8px 0", alignItems: "center" }}>
          <span style={{ width: 52, opacity: 0.6 }}>{t(l.start)}</span>
          <input style={input} value={l.text} onChange={(e) => { const n = [...lines]; n[i] = { ...l, text: e.target.value, check: false }; setLines(n); }} onBlur={() => save({ lines })} />
          {l.check && <span title="needs a listen">?</span>}</div>)}
      </section>

      <section style={card}><h2>3. What is this song about?</h2>
        <p style={{ opacity: 0.7 }}>Doorman does not guess for you here. Write it in your words, then confirm. The plan only uses what you confirm.</p>
        <textarea style={{ ...input, minHeight: 90 }} value={meaning} onChange={(e) => { setMeaning(e.target.value); setConfirmed(false); }} />
        <button disabled={!meaning.trim()} onClick={() => { setConfirmed(true); save({ meaning: { text: meaning, status: "confirmed" } }); }} style={{ marginTop: 8 }}>{confirmed ? "Confirmed" : "Confirm meaning"}</button>
      </section>

      <section style={card}><h2>4. Your vision</h2>
        {Q.map(([k, label, opts]) => <div key={k} style={{ margin: "12px 0" }}><div style={{ marginBottom: 6 }}>{label}</div>
          {opts.map((o) => <button key={o} onClick={() => { const v = { ...vision, [k]: o }; setVision(v); save({ vision: v }); }}
            style={{ marginRight: 8, marginBottom: 6, padding: "6px 12px", borderRadius: 20, border: "1px solid #555", background: vision[k] === o ? "#e6a23c" : "transparent", color: vision[k] === o ? "#000" : "inherit", cursor: "pointer" }}>{o}</button>)}</div>)}
      </section>

      <section className="card"><h2>5. Your footage</h2>
        {s.video?.status === "reading" && <p>Reading {s.video.name}: finding cuts, motion, light and colors...</p>}
        {s.video?.status === "failed" && <p style={{ color: "#ff8a8a" }}>Could not read the video. {s.video.error}</p>}
        {s.video?.status !== "reading" && <label className="pri" style={{ display: "inline-block", cursor: "pointer" }}>{s.shots ? "Replace footage" : "Add a video"}
          <input type="file" accept="video/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append("video", f); await fetch("/api/songs/" + id + "/video", { method: "POST", body: fd }); location.reload(); }} /></label>}
        {s.shots && <>
          <p style={{ opacity: 0.7 }}>{s.shots.length} shot{s.shots.length > 1 ? "s" : ""} found. Tags are hints from a model, not facts.</p>
          {s.shots.map((x: any) => <div key={x.id} style={{ display: "flex", gap: 10, margin: "6px 0", flexWrap: "wrap" }}>
            <b>#{x.id}</b><span>{t(x.start)} to {t(x.end)}</span><span style={{ opacity: 0.7 }}>motion {x.motion}</span>
            {x.flags?.map((f: string) => <span key={f} style={{ color: "#ffb86b" }}>{f}</span>)}</div>)}
          {s.match?.length > 0 && <><h3>Which shots fit which section</h3>{s.match.map((m: any, i: number) => <div key={i} style={{ margin: "6px 0" }}>Section {i + 1}: {m.covered ? "shots " + m.candidate_shots.join(", ") : "no good shot yet, needs new footage"}</div>)}</>}
        </>}
      </section>

      <section style={card}><h2>6. Plan</h2>
        {!ready ? <p style={{ opacity: 0.7 }}>Confirm the meaning and answer all six questions to see your plan.</p> : <>
          {!party && <button className="pri" onClick={() => setParty(true)} style={{ marginBottom: 12 }}>Celebrate</button>}
          <pre style={{ whiteSpace: "pre-wrap", font: "inherit" }}>{doc}</pre>
          <a download={`${s.name}-plan.txt`} href={"data:text/plain;charset=utf-8," + encodeURIComponent(doc)}>Download plan</a></>}
      </section>
    </div>
  );
}
