import { list, stage } from "@/lib/store";
export const dynamic = "force-dynamic";
const card = { background: "#16161d", borderRadius: 14, padding: 18, margin: "16px 0" } as const;
export default function Home() {
  const all = list(); const rows = all.map((s) => ({ s, st: stage(s) }));
  const open = rows.filter((r) => r.st.pct < 100);
  const focus = open[0];
  const hour = new Date().getHours();
  return (
    <div>
      <h1 style={{ fontSize: 34, marginBottom: 4 }}>{hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}.</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>{all.length === 0 ? "Nothing here yet. Start with a song." : `${all.length} project${all.length > 1 ? "s" : ""}, ${open.length} in progress.`}</p>
      <section style={card}>
        <div style={{ opacity: 0.6, fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>Next best step</div>
        {focus ? <>
          <h2 style={{ margin: "6px 0" }}>{focus.s.name}: {focus.st.label}</h2>
          <p style={{ opacity: 0.8 }}>{focus.st.next}</p>
          <a href={"/song/" + focus.s.id} style={{ color: "#e6a23c" }}>Open project</a>
        </> : <>
          <h2 style={{ margin: "6px 0" }}>Add your first song</h2>
          <p style={{ opacity: 0.8 }}>Doorman reads it, you confirm what it means, then you get a plan.</p>
          <a href="/new" style={{ color: "#e6a23c" }}>Start a project</a></>}
      </section>
      {rows.length > 0 && <section style={card}>
        <h2 style={{ marginTop: 0 }}>Recent projects</h2>
        {rows.slice(0, 4).map(({ s, st }) => <a key={s.id} href={"/song/" + s.id} style={{ display: "block", color: "inherit", textDecoration: "none", padding: "8px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>{s.name}</span><span style={{ opacity: 0.6 }}>{st.label}</span></div></a>)}
        <a href="/projects" style={{ color: "#e6a23c" }}>See all</a>
      </section>}
    </div>
  );
}
