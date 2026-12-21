import { readStats, writeStats, parseReport, SERVICES } from "@/lib/stats";
export const runtime = "nodejs";
export async function GET() { return Response.json(readStats()); }
export async function POST(req: Request) {
  const b = await req.json();
  const service = String(b.service || ""); if (!SERVICES.includes(service)) return Response.json({ error: "Unknown service" }, { status: 400 });
  const text = String(b.text || ""); if (text.length > 8_000_000) return Response.json({ error: "That file is too big." }, { status: 400 });
  const r = parseReport(text, String(b.file || "report.csv").slice(0, 120), service);
  if (typeof r === "string") return Response.json({ error: r }, { status: 400 });
  const all = readStats(); all[service] = r; writeStats(all); return Response.json({ ok: true, stats: all });
}
export async function DELETE(req: Request) {
  const s = new URL(req.url).searchParams.get("service"); const all = readStats();
  if (s) delete all[s]; else for (const k of Object.keys(all)) delete all[k];
  writeStats(all); return Response.json({ ok: true, stats: all });
}
