"use client";
import { useState } from "react";
export default function New() {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function up(f: File) {
    setBusy(true); setErr("");
    const fd = new FormData(); fd.append("song", f);
    const r = await fetch("/api/songs", { method: "POST", body: fd });
    if (!r.ok) { setBusy(false); setErr("Upload failed. Try again."); return; }
    location.href = "/song/" + (await r.json()).id;
  }
  return (
    <div style={{ marginTop: 60 }}>
      <h1 style={{ fontSize: 40, margin: "0 0 8px" }}>Start with your song.</h1>
      <p style={{ opacity: 0.7, marginBottom: 28 }}>Doorman reads it with its own tools: lyrics, tempo, key and sections. Then you tell it what the song means.</p>
      <label className="card" style={{ display: "block", border: "2px dashed #555", borderRadius: 16, padding: 48, textAlign: "center", cursor: "pointer" }}>
        {busy ? "Uploading..." : "Choose a song (wav, mp3, m4a)"}
        <input type="file" accept="audio/*" hidden disabled={busy} onChange={(e) => e.target.files?.[0] && up(e.target.files[0])} />
      </label>
      {err && <p style={{ color: "#ff8a8a" }}>{err}</p>}
    </div>
  );
}
