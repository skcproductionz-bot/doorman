"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type P = { name: string; bio: string; roles: string[]; city: string; links: Record<string, string> };
const ROLES = ["Artist", "Producer", "Songwriter", "Filmmaker", "Director", "Editor", "DJ"];
const LINKS = ["spotify", "apple", "youtube", "instagram", "tiktok"];
export default function ProfileForm({ initial }: { initial: P }) {
  const [p, setP] = useState<P>(initial); const [saved, setSaved] = useState(false); const r = useRouter();
  const save = async () => { await fetch("/api/profile", { method: "PUT", body: JSON.stringify(p) }); setSaved(true); r.refresh(); setTimeout(() => setSaved(false), 1500); };
  return (
    <section className="card"><h2 style={{ marginTop: 0, fontFamily: "Syne,sans-serif" }}>About you</h2>
      <label className="f">Name<input className="f" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
      <label className="f">City<input className="f" value={p.city} onChange={(e) => setP({ ...p, city: e.target.value })} /></label>
      <label className="f">Bio<textarea className="f" value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} /></label>
      <div style={{ margin: "12px 0 6px" }}>What you do</div>
      {ROLES.map((x) => <button key={x} className="chip" style={{ borderColor: "var(--h)", background: p.roles.includes(x) ? "var(--h)" : "transparent", color: p.roles.includes(x) ? "#07080a" : "#e9edf0", marginRight: 8, marginBottom: 6 }} onClick={() => setP({ ...p, roles: p.roles.includes(x) ? p.roles.filter((y) => y !== x) : [...p.roles, x] })}>{x}</button>)}
      <div style={{ margin: "12px 0 6px" }}>Your links (paste your page address)</div>
      {LINKS.map((k) => <label key={k} className="f" style={{ textTransform: "capitalize" }}>{k}<input className="f" value={p.links[k] ?? ""} placeholder="https://" onChange={(e) => setP({ ...p, links: { ...p.links, [k]: e.target.value } })} /></label>)}
      <button className="pri" onClick={save} style={{ marginTop: 14 }}>{saved ? "Saved" : "Save profile"}</button>
    </section>
  );
}
