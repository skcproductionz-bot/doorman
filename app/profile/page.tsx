import { list, readProfile, visibility } from "@/lib/store";
import ProfileForm from "./form";
export const dynamic = "force-dynamic";
export default function Profile() {
  const p = readProfile(); const v = visibility(p, list());
  const initial = (p.name || "?")[0].toUpperCase();
  return (<>
    <div style={{ font: "500 12px 'JetBrains Mono',monospace", letterSpacing: 2, color: "var(--h)" }}>PROFILE</div>
    <div className="card" style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "center", padding: 24 }}>
      <div className="avwrap"><div style={{ position: "absolute", inset: 6, borderRadius: "50%", background: p.avatar ? `url(${p.avatar}) center/cover` : "#0a0d11", display: "grid", placeItems: "center", font: "800 40px Syne,sans-serif" }}>{!p.avatar && initial}</div></div>
      <div style={{ flex: "1 1 220px" }}><h1 style={{ margin: 0, fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 36 }}>{p.name || "Your name"}</h1>
        <div style={{ color: "#93a0ab" }}>{[p.roles.join(", "), p.city].filter(Boolean).join(" · ") || "Add your roles and city below"}</div>
        {p.bio && <p style={{ maxWidth: "52ch" }}>{p.bio}</p>}</div>
      <div className="score" style={{ ["--p" as string]: v.score }}><div style={{ textAlign: "center" }}><div style={{ font: "500 36px 'JetBrains Mono',monospace" }}>{v.score}</div><div style={{ fontSize: 12, color: "#93a0ab" }}>visibility</div></div></div>
    </div>
    <ProfileForm initial={p} />
    <div className="card"><h2 style={{ margin: "0 0 4px", fontFamily: "Syne,sans-serif", fontSize: 20 }}>Boost your visibility</h2>
      <div style={{ color: "#93a0ab", fontSize: 13, marginBottom: 8 }}>Built only from what you've filled in and finished here.</div>
      {v.boosts.map((b) => <div key={b.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid #151b22", opacity: b.ok ? 0.5 : 1 }}><span>{b.ok ? "✓ " : "○ "}{b.label}</span><span style={{ color: "var(--h)" }}>+{b.pts}</span></div>)}</div>
  </>);
}
