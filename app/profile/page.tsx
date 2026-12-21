import { list, readProfile, visibility } from "@/lib/store";
import ProfileForm from "./form";
export const dynamic = "force-dynamic";
export default function Profile() {
  const p = readProfile(); const v = visibility(p, list());
  return (
    <div className="page">
      <h1>Your profile</h1>
      <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
        <div className="ring" style={{ ["--p" as string]: v.score }}><span>{v.score}</span></div>
        <div><h2 style={{ margin: 0 }}>Visibility score</h2>
          <p style={{ opacity: 0.7, margin: "4px 0" }}>Built only from what you've filled in and finished here. It rises as you do the steps below.</p></div>
      </div>
      <section className="card"><h2 style={{ marginTop: 0 }}>Boost it</h2>
        {v.boosts.map((b) => <div key={b.label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", opacity: b.ok ? 0.5 : 1 }}>
          <span>{b.ok ? "✓ " : "○ "}{b.label}</span><span>+{b.pts}</span></div>)}
      </section>
      <ProfileForm initial={p} />
    </div>
  );
}
