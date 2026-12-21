"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
type P = { name: string; bio: string; roles: string[]; city: string; links: Record<string, string>; avatar?: string };
const ROLES = ["Artist", "Producer", "Songwriter", "Filmmaker", "Director", "Editor", "DJ"];
const LINKS = ["spotify", "apple", "youtube", "instagram", "tiktok"];

// Shrinks a chosen photo to a 256px square so it stays small.
function shrink(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
      const m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 256, 256);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.85)); };
    img.onerror = () => rej(new Error("That file is not an image")); img.src = url;
  });
}

export default function ProfileForm({ initial }: { initial: P }) {
  const [p, setP] = useState<P>({ avatar: "", ...initial });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle"); const [msg, setMsg] = useState("");
  const r = useRouter(); const first = useRef(true); const file = useRef<HTMLInputElement>(null);

  // Saves on its own half a second after you stop typing, and says so out loud, including when it fails.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setStatus("saving");
    const t = setTimeout(async () => {
      try {
        const res = await fetch("/api/profile", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(p) });
        if (!res.ok) throw new Error("Save failed (" + res.status + ")");
        setStatus("saved"); r.refresh();
      } catch (e) { setStatus("error"); setMsg(String((e as Error).message)); }
    }, 500);
    return () => clearTimeout(t);
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps

  const initial0 = (p.name || "?")[0].toUpperCase();
  return (
    <section className="card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 style={{ margin: 0, fontFamily: "Syne,sans-serif", fontSize: 22 }}>Edit your profile</h2>
        <span style={{ fontSize: 13, color: status === "error" ? "#ff8a8a" : "#93a0ab" }}>{status === "saving" ? "Saving..." : status === "saved" ? "Saved" : status === "error" ? msg : "Changes save automatically"}</span>
      </div>
      <div style={{ display: "flex", gap: 18, alignItems: "center", margin: "12px 0" }}>
        <div className="avwrap" style={{ width: 96, height: 96 }}>
          <div style={{ position: "absolute", inset: 5, borderRadius: "50%", background: p.avatar ? `url(${p.avatar}) center/cover` : "#0a0d11", display: "grid", placeItems: "center", font: "800 34px Syne,sans-serif" }}>{!p.avatar && initial0}</div></div>
        <div>
          <button className="pri" onClick={() => file.current?.click()}>{p.avatar ? "Change photo" : "Add photo"}</button>
          {p.avatar && <button className="sec" style={{ marginLeft: 8 }} onClick={() => setP({ ...p, avatar: "" })}>Remove</button>}
          <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setP({ ...p, avatar: await shrink(f) }); } catch (er) { setStatus("error"); setMsg((er as Error).message); } e.target.value = ""; }} />
        </div>
      </div>
      <label className="f">Name<input className="f" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
      <label className="f">City<input className="f" value={p.city} onChange={(e) => setP({ ...p, city: e.target.value })} /></label>
      <label className="f">Bio<textarea className="f" value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} /></label>
      <div style={{ margin: "12px 0 6px", color: "#93a0ab", fontSize: 13 }}>What you do</div>
      <div>{ROLES.map((x) => <button key={x} className="chip" style={{ borderColor: "var(--h)", background: p.roles.includes(x) ? "var(--h)" : "transparent", color: p.roles.includes(x) ? "#07080a" : "#e9edf0", marginRight: 8, marginBottom: 6 }}
        onClick={() => setP({ ...p, roles: p.roles.includes(x) ? p.roles.filter((y) => y !== x) : [...p.roles, x] })}>{x}</button>)}</div>
      <div style={{ margin: "12px 0 0", color: "#93a0ab", fontSize: 13 }}>Your links (paste your page address)</div>
      {LINKS.map((k) => <label key={k} className="f" style={{ textTransform: "capitalize" }}>{k}<input className="f" value={p.links[k] ?? ""} placeholder="https://" onChange={(e) => setP({ ...p, links: { ...p.links, [k]: e.target.value } })} /></label>)}
    </section>
  );
}
