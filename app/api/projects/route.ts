import { list, stage, createEmpty } from "@/lib/store";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(list().map((s) => ({ id: s.id, name: s.name, format: s.format ?? "Single", status: s.status, ...stage(s) })));
}
export async function POST(req: Request) {
  const b = await req.json();
  return Response.json({ id: createEmpty(String(b.name || "Untitled").slice(0, 80), String(b.format || "Short film")) });
}
