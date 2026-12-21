import { read, startVideo } from "@/lib/store";
export const runtime = "nodejs";
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!read(id)) return Response.json({ error: "Not found" }, { status: 404 });
  const f = (await req.formData()).get("video");
  if (!(f instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  startVideo(id, f.name, Buffer.from(await f.arrayBuffer()));
  return Response.json({ ok: true });
}
