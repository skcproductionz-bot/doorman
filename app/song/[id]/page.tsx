"use client";
import { use, useEffect, useState } from "react";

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

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      const d = await (await fetch("/api/songs/" + id)).json();
      if (stop) return; setS(d);
      if (d.status === "ready") { setLines(d.lines ?? []); setMeaning(d.meaning?.text ?? ""); setConfirmed(d.meaning?.status === "confirmed"); setVision(d.vision ?? {}); setLoaded(true); }
      else if (d.status === "reading") setTimeout(tick, 4000);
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

      <section style={card}><h2>5. Plan</h2>
        {!ready ? <p style={{ opacity: 0.7 }}>Confirm the meaning and answer all six questions to see your plan.</p> : <>
          <pre style={{ whiteSpace: "pre-wrap", font: "inherit" }}>{doc}</pre>
          <a download={`${s.name}-plan.txt`} href={"data:text/plain;charset=utf-8," + encodeURIComponent(doc)}>Download plan</a></>}
      </section>
    </div>
  );
}
