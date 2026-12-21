import { startAnalysis } from "@/lib/store";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const fd = await req.formData(); const f = fd.get("song");
  if (!(f instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  const id = startAnalysis(f.name, Buffer.from(await f.arrayBuffer()), String(fd.get("format") || "Single"));
  return Response.json({ id });
}
