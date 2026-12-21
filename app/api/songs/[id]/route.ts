import { read, write, songmap, readJson } from "@/lib/store";
export const runtime = "nodejs";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const s = read(id);
  if (!s) return Response.json({ error: "Not found" }, { status: 404 });
  const sm = s.status === "ready" ? songmap(id) : null;
  return Response.json({ ...s, analysis: sm?.analysis ?? null, loudness: sm?.loudness ?? null, shots: s.video?.status === "ready" ? readJson(id, "vout", "videomap.json")?.shots ?? null : null, match: s.video?.status === "ready" ? readJson(id, "match.json") : null });
}
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const s = read(id);
  if (!s) return Response.json({ error: "Not found" }, { status: 404 });
  const b = await req.json();
  write({ ...s, lines: b.lines ?? s.lines, meaning: b.meaning ?? s.meaning, vision: b.vision ?? s.vision });
  return Response.json({ ok: true });
}
