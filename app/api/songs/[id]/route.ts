import { read, write, songmap, readJson, media } from "@/lib/store";
export const runtime = "nodejs";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const s = read(id);
  if (!s) return Response.json({ error: "Not found" }, { status: 404 });
  const sm = s.status === "ready" ? songmap(id) : null;
  return Response.json({ ...s, media: media(id), analysis: sm?.analysis ?? null, loudness: sm?.loudness ?? null, shots: s.video?.status === "ready" ? readJson(id, "vout", "videomap.json")?.shots ?? null : null, videoInfo: s.video?.status === "ready" ? readJson(id, "vout", "videomap.json")?.video ?? null : null, match: s.video?.status === "ready" ? readJson(id, "match.json") : null });
}
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const { dirOf } = await import("@/lib/store"); (await import("node:fs")).rmSync(dirOf(id), { recursive: true, force: true });
  return Response.json({ ok: true });
}
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const s = read(id);
  if (!s) return Response.json({ error: "Not found" }, { status: 404 });
  const b = await req.json();
  write({ ...s, name: typeof b.name === "string" && b.name.trim() ? b.name.slice(0, 80) : s.name, lines: b.lines ?? s.lines, meaning: b.meaning ?? s.meaning, vision: b.vision ?? s.vision, ui: b.ui ?? s.ui });
  return Response.json({ ok: true });
}
