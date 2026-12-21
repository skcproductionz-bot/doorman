import Link from "next/link";
import { list, stage } from "@/lib/store";
export const dynamic = "force-dynamic";
export default function Projects() {
  const rows = list().map((s) => ({ s, st: stage(s) }));
  return (<>
    <div style={{ font: "500 12px 'JetBrains Mono',monospace", letterSpacing: 2, color: "var(--h)" }}>PROJECTS</div>
    <h1 style={{ margin: 0, fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 44 }}>Your projects</h1>
    {rows.length === 0 && <div className="card"><p style={{ margin: 0, color: "#93a0ab" }}>No projects yet.</p><Link href="/new" className="pri" style={{ display: "inline-block", marginTop: 12 }}>Start one</Link></div>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14 }}>
      {rows.map(({ s, st }) => { const hue = parseInt(s.id.slice(0, 4), 16) % 360; const c = `hsl(${hue} 85% 62%)`;
        return <Link key={s.id} href={"/song/" + s.id} className="card tilt" style={{ ["--h" as string]: c }}>
          <div style={{ height: 90, borderRadius: 14, marginBottom: 12, display: "grid", placeItems: "center", background: `linear-gradient(135deg,hsl(${hue} 60% 22%),#07080a)` }}><div className="disc" style={{ width: 70, height: 70, margin: 0 }} /></div>
          <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 18 }}>{s.name}</div>
          <div style={{ color: "#93a0ab", fontSize: 13, margin: "2px 0 10px" }}>{st.label}</div>
          <div style={{ height: 6, borderRadius: 999, background: "#151b22", overflow: "hidden" }}><div style={{ height: 6, width: st.pct + "%", background: "var(--h)", borderRadius: 999, transition: "width .6s" }} /></div>
        </Link>; })}
    </div></>);
}
