"use client";
import { useState } from "react";
import { FORMATS } from "@/lib/formats";
import heroes from "@/lib/heroes.json";

const HERO: Record<string, string> = { Single: "hSingle", EP: "hEP", Album: "hAlbum", "Short film": "hShort", Feature: "hFeature", "Web series": "hSeries", Documentary: "hDoc" };
const BLURB: Record<string, string> = {
  Single: "One song. Doorman reads it, you say what it means, then you plan the video and the release.",
  EP: "A short run of songs. One look and one story across all of them.",
  Album: "A full body of work. A world, a look and a rollout that holds together.",
  "Short film": "A story on screen. Start with your music or score, then plan the shots.",
  Feature: "A feature-length film. Scenes, sections and a plan for where it goes.",
  "Web series": "Episodes with a shared look. Plan a season, release by release.",
  Documentary: "Real footage, real voices. Find the story and plan how to tell it.",
};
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
    <div style={{ ["--h" as string]: f.hue, display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ flex: "1 1 340px" }}>
          <div style={{ font: "500 12px 'JetBrains Mono',monospace", letterSpacing: 2, color: "var(--h)" }}>NEW PROJECT · {f.label.toUpperCase()}</div>
          <h1 style={{ margin: "6px 0 0", fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 42, lineHeight: 1.05 }}>What are we releasing?</h1>
          <p style={{ margin: "10px 0 0", color: "#93a0ab", maxWidth: "46ch" }}>{BLURB[f.label]}</p>
        </div>
        <div className="hero" aria-hidden="true" key={f.label} dangerouslySetInnerHTML={{ __html: (heroes as Record<string, string>)[HERO[f.label]] }} />
      </div>
      <div role="group" aria-label="What are you making" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {FORMATS.map((x) => <button key={x.label} className="chip" aria-pressed={f.label === x.label} onClick={() => { setF(x); localStorage.setItem("doorman.fmt", x.label); }}
          style={{ borderColor: x.hue, background: f.label === x.label ? x.hue : "transparent", color: f.label === x.label ? "#07080a" : "#e9edf0", fontWeight: 700 }}>{x.label}</button>)}
      </div>
      <label className="card" style={{ display: "block", border: "2px dashed var(--h)", padding: "48px 28px", textAlign: "center", cursor: "pointer", fontSize: 18 }}>
        {busy ? "Uploading..." : `Add your ${f.label === "Single" || f.label === "EP" || f.label === "Album" ? "song" : "music or score"} (wav, mp3, m4a)`}
        <input type="file" accept="audio/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && up(e.target.files[0])} />
      </label>
      {err && <p style={{ color: "#ff8a8a" }}>{err}</p>}
    </div>
  );
}
