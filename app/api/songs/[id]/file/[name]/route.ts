import fs from "node:fs";
import path from "node:path";
import { dirOf, read, songmap } from "@/lib/store";
import { planText, pitchText } from "@/lib/plan";
export const runtime = "nodejs";
const OUT = ["lyrics.srt", "beats.csv", "blender_beats.py", "songmap.md", "songmap.json"];
export async function GET(req: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id, name } = await params; const s = read(id); if (!s) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams; const date = q.get("date") || ""; const distro = q.get("distro") || "";
  let body: string | Buffer; let type = "text/plain; charset=utf-8";
  if (name === "plan.txt") body = planText(s, songmap(id), date, distro);
  else if (name === "pitch.txt") body = pitchText(s, songmap(id));
  else if (OUT.includes(name)) { const f = path.join(dirOf(id), "out", name); if (!fs.existsSync(f)) return new Response("Not found", { status: 404 }); body = fs.readFileSync(f); }
  else return new Response("Not found", { status: 404 });
  const safe = (s.name.replace(/\.[^.]+$/, "").replace(/[^\w\- ]+/g, "") || "doorman") + " - " + name;
  return new Response(body as BodyInit, { headers: { "content-type": type, "content-disposition": `attachment; filename="${safe}"` } });
}
