import type { ReactNode } from "react";
import "./globals.css";
import { readProfile } from "@/lib/store";
export const dynamic = "force-dynamic";
export const metadata = { title: "Doorman" };
const link = { color: "#f1efe9", textDecoration: "none", padding: "10px 14px", borderRadius: 10, display: "block" } as const;
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body>
      <aside className="side" style={{ width: 210, padding: 18, borderRight: "1px solid #222", position: "sticky", top: 0, height: "100vh", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 4 }}>
        <a href="/" className="logo" style={{ ...link, fontWeight: 700, fontSize: 22, padding: "6px 14px 18px" }}>Doorman</a>
        <a href="/" style={link}>Home</a>
        <a href="/projects" style={link}>Projects</a>
        <a href="/new" className="pri" style={{ ...link, marginTop: 12, textAlign: "center" }}>+ New project</a>
        <a href="/profile" style={{ ...link, marginTop: "auto", display: "flex", gap: 10, alignItems: "center" }}><span style={{ width: 30, height: 30, borderRadius: "50%", background: "#e6a23c", color: "#000", display: "grid", placeItems: "center", fontWeight: 700 }}>{(readProfile().name || "?")[0].toUpperCase()}</span>{readProfile().name || "Your profile"}</a>
      </aside>
      <main style={{ flex: 1, maxWidth: 820, margin: "0 auto", padding: "32px 24px 80px" }}>{children}</main>
    </body></html>
  );
}
