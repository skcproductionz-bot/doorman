import Link from "next/link";
import { list, stage, readProfile, visibility } from "@/lib/store";
export const dynamic = "force-dynamic";
const H2 = { margin: 0, fontFamily: "Syne,sans-serif", fontSize: 20 } as const;
export default function Home() {
  const p = readProfile(); const all = list(); const rows = all.map((s) => ({ s, st: stage(s) }));
  const open = rows.filter((r) => r.st.pct < 100); const focus = open[0];
  const hour = new Date().getHours(); const v = visibility(p, all);
  const greet = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}${p.name ? ", " + p.name.split(" ")[0] : ""}.`;
  const initials = (p.name || "You").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const next = focus ? { t: `${focus.s.name}: ${focus.st.label}`, why: focus.st.next, href: "/song/" + focus.s.id, btn: "Open project" }
    : { t: "Add your first song", why: "Doorman reads it, you confirm what it means, then you get a plan.", href: "/new", btn: "Start a project" };
  const stats = [
    { k: "Projects", v: all.length, note: `${open.length} in progress`, c: "#ff8a3d" },
    { k: "Plans ready", v: rows.length - open.length, note: "finished", c: "#5ef0c1" },
    { k: "Visibility", v: v.score, note: "out of 100", c: "#c9a0ff" },
  ];
  return (<>
    <div className="card tilt" style={{ padding: 26, borderRadius: 26 }}>
      <div className="blob" style={{ right: -60, top: -80, width: 300, height: 300 }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "space-between", position: "relative" }}>
        <div style={{ flex: "1 1 380px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ font: "500 12px 'JetBrains Mono',monospace", letterSpacing: 2, color: "var(--h)" }}>HOME</div>
          <h1 style={{ margin: 0, fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 44, lineHeight: 1.05 }}>{greet}</h1>
          <p style={{ margin: 0, color: "#93a0ab", maxWidth: "48ch" }}>{all.length === 0 ? "Nothing here yet. Start with a song and Doorman will take it from there." : `${all.length} project${all.length > 1 ? "s" : ""}, ${open.length} in progress.`}</p>
          <div style={{ border: "1px solid var(--h)", borderRadius: 18, padding: "14px 16px", background: "#0a0d11", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <span className="pulse" style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--h)", flex: "none" }} />
            <div style={{ flex: "1 1 220px" }}><div style={{ fontSize: 11, letterSpacing: 1, color: "var(--h)" }}>NEXT BEST STEP</div><div style={{ fontWeight: 700 }}>{next.t}</div><div style={{ fontSize: 13, color: "#93a0ab" }}>{next.why}</div></div>
            <Link href={next.href} className="pri">{next.btn}</Link>
          </div>
        </div>
        <div className="orbit" aria-hidden="true"><i className="o1"><b style={{ color: "#ff453a", background: "#ff453a" }} /></i><i className="o2"><b style={{ color: "#ffb454", background: "#ffb454" }} /></i><i className="o3"><b style={{ color: "#7dffb0", background: "#7dffb0" }} /></i>
          <div className="core" style={{ background: p.avatar ? `url(${p.avatar}) center/cover` : "conic-gradient(#ff7ad9,#8fe6ff,#ffd84a,#7dffb0,#ff7ad9)" }}>{!p.avatar && initials}</div></div>
      </div>
    </div>
    {all.length === 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 12 }}>
      {[["1", "Add a song", "Doorman reads lyrics, tempo and sections with its own tools.", "#8fe6ff"], ["2", "Say what it means", "You confirm it in your words. No guessing for you.", "#ffd84a"], ["3", "Get your plan", "A shot-by-shot plan from your vision and your footage.", "#ff8a3d"]].map(([n, t, d, c]) =>
        <div key={n} className="card tilt" style={{ ["--h" as string]: c }}><div style={{ font: "800 30px Syne,sans-serif", color: c }}>{n}</div><div style={{ fontWeight: 700 }}>{t}</div><div style={{ fontSize: 13, color: "#93a0ab", marginTop: 4 }}>{d}</div></div>)}</div>}
    {all.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      {stats.map((t) => <div key={t.k} className="card tilt" style={{ flex: "1 1 200px", padding: "14px 16px", borderRadius: 18, ["--h" as string]: t.c }}>
        <div style={{ fontSize: 12, color: "#93a0ab", textTransform: "uppercase", letterSpacing: 0.8 }}>{t.k}</div>
        <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 28 }}>{t.v}</div><div style={{ fontSize: 12, color: t.c }}>{t.note}</div></div>)}</div>}
    {rows.length > 0 && <div className="card" style={{ ["--h" as string]: "#ff8a3d" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><h2 style={H2}>Your projects</h2><Link href="/projects" className="sec">See all</Link></div>
      {rows.slice(0, 4).map(({ s, st }) => <Link key={s.id} href={"/song/" + s.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #151b22", marginTop: 8 }}><span>{s.name}</span><span style={{ color: "#93a0ab" }}>{st.label}</span></Link>)}</div>}
  </>);
}
