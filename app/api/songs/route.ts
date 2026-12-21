import { startAnalysis } from "@/lib/store";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const f = (await req.formData()).get("song");
  if (!(f instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  const id = startAnalysis(f.name, Buffer.from(await f.arrayBuffer()));
  return Response.json({ id });
}
