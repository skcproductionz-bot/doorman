import type { ReactNode } from "react";
export const metadata = { title: "Doorman" };
const link = { color: "#f1efe9", textDecoration: "none", padding: "10px 14px", borderRadius: 10, display: "block" } as const;
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body style={{ margin: 0, background: "#0b0b10", color: "#f1efe9", fontFamily: "system-ui, sans-serif", display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: 210, padding: 18, borderRight: "1px solid #222", position: "sticky", top: 0, height: "100vh", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 4 }}>
        <a href="/" style={{ ...link, fontWeight: 700, fontSize: 22, padding: "6px 14px 18px" }}>Doorman</a>
        <a href="/" style={link}>Home</a>
        <a href="/projects" style={link}>Projects</a>
        <a href="/new" style={{ ...link, background: "#e6a23c", color: "#000", fontWeight: 600, marginTop: 12, textAlign: "center" }}>+ New project</a>
      </aside>
      <main style={{ flex: 1, maxWidth: 820, margin: "0 auto", padding: "32px 24px 80px" }}>{children}</main>
    </body></html>
  );
}
