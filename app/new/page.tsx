"use client";
import { useState } from "react";
import { FORMATS } from "@/lib/formats";
export default function New() {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [f, setF] = useState<(typeof FORMATS)[number]>(FORMATS[0]);
  async function up(file: File) {
    setBusy(true); setErr("");
    const fd = new FormData(); fd.append("song", file); fd.append("format", f.label);
    const r = await fetch("/api/songs", { method: "POST", body: fd });
    if (!r.ok) { setBusy(false); setErr("Upload failed. Try again."); return; }
    localStorage.setItem("doorman.fmt", f.label);
    location.href = "/song/" + (await r.json()).id;
  }
  return (
    <div style={{ ["--h" as string]: f.hue, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ font: "500 12px 'JetBrains Mono',monospace", letterSpacing: 2, color: "var(--h)" }}>NEW PROJECT</div>
      <h1 style={{ margin: 0, fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 44 }}>What are you making?</h1>
      <div>{FORMATS.map((x) => <button key={x.label} className="chip" onClick={() => { setF(x); localStorage.setItem("doorman.fmt", x.label); }}
        style={{ marginRight: 8, marginBottom: 8, borderColor: x.hue, background: f.label === x.label ? x.hue : "transparent", color: f.label === x.label ? "#07080a" : "#e9edf0" }}>{x.label}</button>)}</div>
      <p style={{ color: "#93a0ab", margin: 0 }}>Start with the song. Doorman reads it with its own tools: lyrics, tempo, key and sections.</p>
      <label className="card" style={{ display: "block", border: "2px dashed var(--h)", padding: 56, textAlign: "center", cursor: "pointer", fontSize: 18 }}>
        {busy ? "Uploading..." : "Choose a song (wav, mp3, m4a)"}
        <input type="file" accept="audio/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && up(e.target.files[0])} />
      </label>
      {err && <p style={{ color: "#ff8a8a" }}>{err}</p>}
    </div>
  );
}
