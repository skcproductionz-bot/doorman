import type { Saved } from "@/lib/store";
const fmt = (s: number) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
// Plain-text plan built only from what Doorman measured and what the artist confirmed.
export function planText(s: Saved, sm: any, date: string, distro: string): string {
  const L: string[] = []; const a = sm?.analysis; const v = s.vision || {};
  L.push(`DOORMAN PLAN: ${s.name}`, `Format: ${s.format || "Single"}`, "");
  if (a) L.push("WHAT DOORMAN MEASURED", `Length ${fmt(a.duration)} · ${Math.round(a.tempo_bpm)} BPM · key ${a.key}` + (sm.loudness ? ` · ${sm.loudness.integrated_lufs} LUFS` : ""), "");
  L.push("WHAT THE SONG MEANS (your words)", s.meaning?.text?.trim() || "Not written yet.", s.meaning?.status === "confirmed" ? "(confirmed by you)" : "(not confirmed yet)", "");
  const vis = Object.entries(v).filter(([, x]) => x); if (vis.length) { L.push("YOUR VISION"); vis.forEach(([k, x]) => L.push(`- ${k}: ${x}`)); L.push(""); }
  if (a?.sections?.length) {
    const med = a.sections.map((x: any) => x.energy).sort((p: number, q: number) => p - q)[Math.floor(a.sections.length / 2)];
    L.push("SHOT LIST (one block per song section)");
    a.sections.forEach((x: any, i: number) => L.push(`${i + 1}. ${fmt(x.start)}-${fmt(x.end)} · ${x.bars} bars · ${x.energy >= med ? "closer shots, more movement" : "wider, slower shots"}`)); L.push("");
  }
  L.push("RELEASE", `Date: ${date || "not picked yet"}`, `Distributor: ${distro || "not picked yet"}`, "Steps: upload the song, artwork and details with your distributor, then pitch the song to Spotify from Spotify for Artists (needs the song scheduled at least 7 days ahead).", "");
  L.push("Made with Doorman. Nothing here was sent anywhere.");
  return L.join("\n");
}
export function pitchText(s: Saved, sm: any): string {
  const a = sm?.analysis; const m = s.meaning?.text?.trim();
  return [`${s.name}`, a ? `${Math.round(a.tempo_bpm)} BPM, key ${a.key}, ${fmt(a.duration)}.` : "", m ? `What it is about: ${m}` : "Write one or two sentences about what the song is about.", "", "Paste this into the pitch form in Spotify for Artists and edit it in your voice."].filter((x) => x !== "").join("\n");
}
