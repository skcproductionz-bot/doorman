import type { ReactNode } from "react";
export const metadata = { title: "Doorman" };
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body style={{ margin: 0, background: "#0b0b10", color: "#f1efe9", fontFamily: "system-ui, sans-serif" }}>
      <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 80px" }}>
        <a href="/" style={{ color: "#f1efe9", textDecoration: "none", fontWeight: 700, fontSize: 22 }}>Doorman</a>
        {children}
      </main>
    </body></html>
  );
}
