"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { fmt } from "@/lib/formats";
import motifs from "@/lib/motifs.json";

const AREAS = [
  { href: "/", key: "home", label: "Home", sub: "Your next best step", ch: "H", hue: "#8fe6ff" },
  { href: "/projects", key: "projects", label: "Projects", sub: "Songs and films", ch: "P", hue: "#ff8a3d" },
  { href: "/profile", key: "profile", label: "Profile", sub: "You and your reach", ch: "Y", hue: "#c9a0ff" },
];
const TW = [["8%","12%","#fff"],["22%","70%","#8fe6ff"],["35%","25%","#ff7ad9"],["48%","82%","#ffd84a"],["61%","14%","#fff"],["74%","60%","#7dffb0"],["88%","30%","#c9a0ff"],["93%","78%","#fff"]];

export default function Shell({ children, name, avatar }: { children: ReactNode; name: string; avatar?: string }) {
  const path = usePathname();
  const cur = path === "/" ? "home" : path.startsWith("/projects") || path.startsWith("/song") || path.startsWith("/new") ? "projects" : path.startsWith("/profile") ? "profile" : "home";
  const hue = AREAS.find((a) => a.key === cur)!.hue;
  const [wipe, setWipe] = useState<{ k: number; label: string; home: boolean; motif: string; hue: string } | null>(null);
  const prev = useRef(path);
  useEffect(() => {
    if (prev.current === path) return;
    const goingHome = path === "/";
    prev.current = path;
    const inProj = path.startsWith("/song") || path.startsWith("/new");
    const F = fmt(typeof localStorage !== "undefined" ? localStorage.getItem("doorman.fmt") ?? undefined : undefined);
    setWipe({ k: Date.now(), label: goingHome ? "Doorman" : inProj ? F.label : AREAS.find((a) => a.key === cur)?.label ?? "", home: goingHome, motif: inProj ? F.wipe : "m_" + cur, hue: inProj ? F.hue : hue });
    const t = setTimeout(() => setWipe(null), goingHome ? 1600 : 900);
    return () => clearTimeout(t);
  }, [path, cur, hue]);
  const initial = (name || "?")[0].toUpperCase();
  return (
    <div className="shell" style={{ ["--h" as string]: hue }}>
      {wipe && (wipe.home
        ? <div key={wipe.k} className="hw" aria-hidden="true"><div className="hl"><div className="hd" /></div><b>Doorman</b></div>
        : <div key={wipe.k} className="wipe" aria-hidden="true" style={{ ["--h" as string]: wipe.hue }}><div dangerouslySetInnerHTML={{ __html: (motifs.wipe as Record<string, string>)[wipe.motif] ?? "" }} /><span>{wipe.label}</span></div>)}
      <aside style={{ position: "sticky", top: 0, alignSelf: "flex-start", height: "100vh", overflowY: "auto", flex: "1 1 262px", maxWidth: 300, background: "#0a0c0f", borderRight: "1px solid #1b222a", padding: "24px 18px", display: "flex", flexDirection: "column", gap: 20 }}>
        <Link href="/" aria-label="Doorman, go to Home" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="pulse" style={{ width: 30, height: 30, borderRadius: 9, border: "2px solid var(--h)", position: "relative" }}>
            <div style={{ position: "absolute", left: 6, top: 5, width: 12, height: 15, borderRadius: 3, background: "#e9edf0" }} /></div>
          <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 23 }}>Doorman</div>
        </Link>
        <Link href="/new" className="pri" style={{ width: "100%", textAlign: "center", display: "block" }}>+ New project</Link>
        <nav aria-label="Main" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {AREAS.filter((a) => a.key !== "profile").map((a) => (
            <Link key={a.key} href={a.href} className="nv" aria-current={cur === a.key ? "page" : undefined}>
              <span style={{ flex: "none", width: 30, height: 30, borderRadius: 10, background: cur === a.key ? a.hue : "#151b22", display: "flex", alignItems: "center", justifyContent: "center", font: "800 13px Syne,sans-serif", color: cur === a.key ? "#07080a" : a.hue }}>{a.ch}</span>
              <span style={{ display: "flex", flexDirection: "column", flex: 1 }}><span style={{ fontWeight: 500 }}>{a.label}</span><span style={{ fontSize: 12, color: "#93a0ab" }}>{a.sub}</span></span>
            </Link>))}
        </nav>
        <Link href="/profile" className="nv" aria-current={cur === "profile" ? "page" : undefined} style={{ marginTop: "auto" }}>
          <span style={{ flex: "none", width: 34, height: 34, borderRadius: "50%", background: avatar ? `url(${avatar}) center/cover` : "conic-gradient(#ff7ad9,#8fe6ff,#ffd84a,#7dffb0,#ff7ad9)", display: "flex", alignItems: "center", justifyContent: "center", color: "#07080a", fontWeight: 800 }}>{!avatar && initial}</span>
          <span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontWeight: 500 }}>{name || "Your profile"}</span><span style={{ fontSize: 12, color: "#93a0ab" }}>Profile</span></span>
        </Link>
      </aside>
      <main>
        <div className="aurora" /><div className="grain" />
        {TW.map(([l, t, c], i) => <i key={i} className="tw" style={{ left: l, top: t, background: c, animationDelay: `-${(i * 0.7).toFixed(1)}s` }} />)}
        <div key={path} style={{ position: "relative", display: "flex", flexDirection: "column", gap: 16, animation: "pageIn .7s .15s cubic-bezier(.2,.8,.2,1) both" }}>{children}</div>
      </main>
    </div>
  );
}
