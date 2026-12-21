import Link from "next/link";
import { list, stage, readProfile, visibility } from "@/lib/store";
import { FORMATS } from "@/lib/formats";
import PromptCard from "@/components/PromptCard";
export const dynamic = "force-dynamic";
const H2 = { margin: 0, fontFamily: "Syne,sans-serif", fontSize: 20 } as const;
const MUTED = "#93a0ab";
const spark = (seed: number) => Array.from({ length: 12 }, (_, i) => ({ h: Math.round(30 + 60 * ((Math.sin(i * 1.3 + seed) + 1) / 2) * (0.5 + i / 24)) + "%", d: (i * 0.05).toFixed(2) + "s" }));
const MAP = [["Los Angeles", 12, 40, "#ff453a", 20], ["New York", 28, 36, "#8fe6ff", 14], ["London", 47, 30, "#ffb454", 12], ["Mumbai", 66, 48, "#c9a0ff", 18], ["Toronto", 26, 32, "#7dffb0", 9], ["Berlin", 51, 30, "#ff7ad9", 9], ["Tokyo", 84, 38, "#6aa8ff", 10], ["Sydney", 88, 76, "#ffd84a", 8], ["Sao Paulo", 34, 68, "#5ef0c1", 10], ["Lagos", 48, 54, "#ff8a80", 8]] as const;
const FEED = [["Mumbai", "12 new listeners", "#c9a0ff"], ["Los Angeles", "saved a song", "#ff453a"], ["London", "watched 80% of a short", "#ffb454"], ["Toronto", "joined your audience", "#7dffb0"], ["Berlin", "added a song to a playlist", "#ff7ad9"], ["New York", "shared your EP", "#8fe6ff"]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STREAK = [40, 55, 45, 70, 60, 85, 75, 100];
const TILES: [string, string][] = [["Single", "One song"], ["EP", "A few songs"], ["Album", "A full body of work"], ["Short film", "Under 40 minutes"], ["Feature", "Full length"], ["Web series", "Episodes"], ["Documentary", "A true story"]];
const Sample = () => <span style={{ fontSize: 11, color: MUTED, border: "1px dashed #2f3b47", borderRadius: 999, padding: "1px 8px" }}>sample data</span>;

export default function Home() {
  const p = readProfile(); const all = list(); const rows = all.map((s) => ({ s, st: stage(s) }));
  const open = rows.filter((r) => r.st.pct < 100); const focus = open[0];
  const hour = new Date().getHours(); const v = visibility(p, all);
  const first = p.name.split(" ")[0];
  const greet = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}${first ? ", " + first : ""}.`;
  const initials = (p.name || "You").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const next = focus ? { t: `${focus.s.name}: ${focus.st.label}`, why: focus.st.next, href: "/song/" + focus.s.id, btn: "Continue" }
    : { t: "Add your first song", why: "Doorman reads it, you confirm what it means, then you get a plan.", href: "/new", btn: "Start a project" };
  const stats = [
    { k: "Plays and views", v: "113.9K", note: "+18% this week", c: "#8fe6ff", sm: true, n: 5 },
    { k: "Followers", v: "—", note: "connect an account", c: "#ff7ad9", sm: false, n: 7 },
    { k: "Listeners today", v: "1,284", note: "+9% vs yesterday", c: "#7dffb0", sm: true, n: 9 },
    { k: "Visibility score", v: String(v.score), note: "out of 100", c: "#c9a0ff", sm: false, n: 11 },
  ];
  const suggest = [
    ...(!p.avatar ? [{ tag: "Grow", title: "Add a profile photo (+5 score)", why: "Profiles with a photo get more follows.", c: "#c9a0ff", href: "/profile" }] : []),
    { tag: "Connect", title: "Connect Spotify, Apple Music or YouTube", why: "See real streams and listeners. Add your links on your profile.", c: "#ffd84a", href: "/profile" },
    { tag: "Create", title: "Start a project", why: "Songs with a video get saved more (sample).", c: "#ff8a3d", href: "/new" },
    { tag: "Explore", title: "Try a short film", why: "Festivals like films under 15 minutes.", c: "#ffb454", href: "/new" },
    { tag: "Audience", title: "Write to your audience before the next drop", why: "Warm them up. Doorman drafts it.", c: "#6aa8ff", href: "/profile" },
  ].slice(0, 6);
  return (<>
    <div className="card tilt" style={{ padding: 26, borderRadius: 26 }}>
      <div className="blob" style={{ right: -60, top: -80, width: 300, height: 300 }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "space-between", position: "relative" }}>
        <div style={{ flex: "1 1 380px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ font: "500 12px 'JetBrains Mono',monospace", letterSpacing: 2, color: "var(--h)" }}>HOME</div>
          <h1 style={{ margin: 0, fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 44, lineHeight: 1.05 }}>{greet}</h1>
          <p style={{ margin: 0, color: MUTED, maxWidth: "48ch" }}>{all.length === 0 ? "Nothing here yet. Start with a song and Doorman will take it from there." : `${open.length} project${open.length === 1 ? "" : "s"} in progress, and a few things worth doing today.`}</p>
          <div style={{ border: "1px solid var(--h)", borderRadius: 18, padding: "14px 16px", background: "#0a0d11", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <span className="pulse" style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--h)", flex: "none" }} />
            <div style={{ flex: "1 1 220px" }}><div style={{ fontSize: 11, letterSpacing: 1, color: "var(--h)" }}>NEXT BEST STEP</div><div style={{ fontWeight: 700 }}>{next.t}</div><div style={{ fontSize: 13, color: MUTED }}>{next.why}</div></div>
            <Link href={next.href} className="pri">{next.btn}</Link>
          </div>
        </div>
        <div className="orbit" aria-hidden="true"><i className="o1"><b style={{ color: "#ff453a", background: "#ff453a" }} /></i><i className="o2"><b style={{ color: "#ffb454", background: "#ffb454" }} /></i><i className="o3"><b style={{ color: "#7dffb0", background: "#7dffb0" }} /></i>
          <div className="core" style={{ background: p.avatar ? `url(${p.avatar}) center/cover` : "conic-gradient(#ff7ad9,#8fe6ff,#ffd84a,#7dffb0,#ff7ad9)" }}>{!p.avatar && initials}</div></div>
      </div>
    </div>

    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      {stats.map((t) => <div key={t.k} className="card tilt" style={{ flex: "1 1 200px", padding: "14px 16px", borderRadius: 18, ["--h" as string]: t.c }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <div><div style={{ fontSize: 12, color: MUTED, textTransform: "uppercase", letterSpacing: 0.8 }}>{t.k}</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 28 }}>{t.v}</div><div style={{ fontSize: 12, color: t.c }}>{t.note}</div>{t.sm && <div style={{ marginTop: 4 }}><Sample /></div>}</div>
          <div className="sp" aria-hidden="true">{spark(t.n).map((b, i) => <i key={i} style={{ height: b.h, background: t.c, animationDelay: b.d }} />)}</div>
        </div></div>)}
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: 16 }}>
      <div className="card" style={{ ["--h" as string]: "#8fe6ff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><h2 style={H2}>Listeners right now</h2><span style={{ fontSize: 12, color: "#8fe6ff" }}><span className="rdot" style={{ background: "#8fe6ff" }} />live, sample</span></div>
        <div className="mapw" style={{ marginTop: 10 }} aria-hidden="true">{MAP.map((d, i) => <i key={i} style={{ left: d[1] + "%", top: d[2] + "%", width: d[4], height: d[4], ["--c" as string]: d[3], ["--h" as string]: d[3], animationDelay: -i * 0.35 + "s" }} />)}</div>
        <div style={{ marginTop: 10, maxHeight: 170, overflow: "hidden" }}>{FEED.map((f, i) => <div key={i} className="feedi" style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0", borderTop: "1px solid #151b22", animationDelay: i * 0.25 + "s" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: f[2], flex: "none" }} /><span style={{ flex: 1, minWidth: 0 }}><b>{f[0]}</b> <span style={{ color: MUTED }}>{f[1]}</span></span></div>)}</div>
      </div>
      <div className="card" style={{ ["--h" as string]: "#ffd84a" }}>
        <h2 style={{ ...H2, margin: "0 0 4px" }}>What to do next</h2><div style={{ color: MUTED, fontSize: 13, marginBottom: 8 }}>Ranked by what should move your numbers most.</div>
        {suggest.map((g, i) => <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderTop: "1px solid #151b22" }}>
          <span style={{ flex: "none", width: 66, textAlign: "center", border: `1px solid ${g.c}`, color: g.c, borderRadius: 999, fontSize: 11, padding: "2px 0", letterSpacing: 0.6 }}>{g.tag}</span>
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 500 }}>{g.title}</div><div style={{ fontSize: 12, color: MUTED }}>{g.why}</div></div>
          <Link href={g.href} className="sec" style={{ minHeight: 34, padding: "4px 14px", flex: "none", display: "inline-flex", alignItems: "center" }}>Go</Link></div>)}
      </div>
    </div>

    <div className="card" style={{ ["--h" as string]: "#ff8a3d" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}><h2 style={H2}>Your projects</h2><Link href="/projects" className="sec" style={{ minHeight: 34, display: "inline-flex", alignItems: "center" }}>See all</Link></div>
      {rows.length === 0 ? <p style={{ color: MUTED, margin: "12px 0 0" }}>None yet. Pick something to start below.</p> :
        <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "12px 0 4px" }}>{rows.map(({ s, st }) => { const f = FORMATS.find((x) => x.label === s.format) ?? FORMATS[0];
          return <Link key={s.id} href={"/song/" + s.id} className="tilt" style={{ ["--h" as string]: f.hue, flex: "none", width: 210, border: "1px solid #1d2630", borderRadius: 18, padding: 14, background: `linear-gradient(160deg,${f.hue}22,#0a0d11)` }}>
            <div style={{ fontSize: 11, color: f.hue, letterSpacing: 0.8, textTransform: "uppercase" }}>{f.label} · {st.pct === 100 ? "ready" : "in progress"}</div>
            <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, fontSize: 18, margin: "4px 0 8px" }}>{s.name}</div>
            <div style={{ height: 5, borderRadius: 999, background: "#151b22", overflow: "hidden" }}><div className="grow" style={{ height: 5, width: st.pct + "%", background: f.hue }} /></div>
            <div style={{ fontSize: 12, color: MUTED, marginTop: 6 }}>{st.label}</div></Link>; })}</div>}
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
      <div className="card" style={{ ["--h" as string]: "#7dffb0" }}><h2 style={{ ...H2, margin: "0 0 4px" }}>Best day to release</h2><div style={{ color: MUTED, fontSize: 13, marginBottom: 10 }}>New music lands on Fridays, so playlists see it first.</div>
        <div style={{ display: "flex", gap: 6 }}>{DAYS.map((d) => { const b = d === "Fri"; return <div key={d} style={{ flex: 1, textAlign: "center", border: `1px solid ${b ? "#7dffb0" : "#1d2630"}`, background: b ? "#10231a" : "#0a0d11", borderRadius: 10, padding: "8px 0", fontSize: 12, color: b ? "#7dffb0" : MUTED }}>{d}<div style={{ fontSize: 10, marginTop: 2 }}>{b ? "best" : " "}</div></div>; })}</div></div>
      <div className="card" style={{ ["--h" as string]: "#ff7ad9" }}><h2 style={{ ...H2, margin: "0 0 4px" }}>Posting streak</h2><div style={{ color: MUTED, fontSize: 13, marginBottom: 10 }}>Sample until you connect your accounts. Keep it going.</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 70 }}>{STREAK.map((h, i) => <div key={i} className="bar" style={{ flex: 1, height: h + "%", background: i >= 3 ? "#ff7ad9" : "#3a2a40", borderRadius: "6px 6px 2px 2px", animationDelay: (i * 0.07).toFixed(2) + "s" }} />)}</div></div>
      <PromptCard />
    </div>

    <div><h2 style={{ ...H2, margin: "0 0 10px" }}>Start something new</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>{TILES.map(([n, hint], i) => { const f = FORMATS.find((x) => x.label === n)!;
        return <Link key={n} href="/new" className="tilt" onClick={undefined} style={{ ["--h" as string]: f.hue, border: "1px solid #1d2630", borderRadius: 18, padding: 14, background: `linear-gradient(160deg,${f.hue}30,#0a0d11)` }}>
          <div className="floaty" style={{ width: 26, height: 26, borderRadius: 8, background: f.hue, animationDelay: -i * 0.4 + "s" }} />
          <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 700, marginTop: 10 }}>{n}</div><div style={{ fontSize: 12, color: MUTED }}>{hint}</div></Link>; })}</div></div>
  </>);
}
