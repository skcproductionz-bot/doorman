import { list, stage } from "@/lib/store";
export const dynamic = "force-dynamic";
export default function Projects() {
  const rows = list().map((s) => ({ s, st: stage(s) }));
  return (
    <div>
      <h1>Projects</h1>
      {rows.length === 0 && <p style={{ opacity: 0.7 }}>No projects yet. <a href="/new" style={{ color: "#e6a23c" }}>Start one</a>.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 14 }}>
        {rows.map(({ s, st }) => <a key={s.id} href={"/song/" + s.id} style={{ background: "#16161d", borderRadius: 14, padding: 18, color: "inherit", textDecoration: "none" }}>
          <div style={{ height: 70, borderRadius: 10, marginBottom: 12, background: `linear-gradient(135deg,hsl(${parseInt(s.id.slice(0, 4), 16) % 360} 60% 35%),#0b0b10)` }} />
          <div style={{ fontWeight: 600 }}>{s.name}</div>
          <div style={{ opacity: 0.7, fontSize: 14, margin: "4px 0 10px" }}>{st.label}</div>
          <div style={{ height: 6, background: "#2a2a33", borderRadius: 3 }}><div style={{ height: 6, width: st.pct + "%", background: "#e6a23c", borderRadius: 3 }} /></div>
        </a>)}
      </div>
    </div>
  );
}
