import fs from "node:fs";
import path from "node:path";
import { dirOf, read } from "@/lib/store";
export const runtime = "nodejs";
const TYPES: Record<string, string> = { ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".aac": "audio/aac", ".flac": "audio/flac", ".ogg": "audio/ogg", ".mp4": "video/mp4", ".mov": "video/quicktime", ".m4v": "video/mp4", ".webm": "video/webm", ".mkv": "video/x-matroska" };
// Streams the artist's own uploaded song or footage back to the player, with range support so scrubbing works.
export async function GET(req: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params; if (!read(id) || !["song", "footage"].includes(kind)) return new Response("Not found", { status: 404 });
  const dir = dirOf(id); const name = fs.existsSync(dir) ? fs.readdirSync(dir).find((f) => f.startsWith(kind + ".")) : undefined;
  if (!name) return new Response("Not found", { status: 404 });
  const file = path.join(dir, name); const size = fs.statSync(file).size; const type = TYPES[path.extname(name).toLowerCase()] || "application/octet-stream";
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  let start = 0, end = size - 1; if (m) { if (m[1]) start = parseInt(m[1]); if (m[2]) end = Math.min(parseInt(m[2]), size - 1); if (!m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2])); end = size - 1; } }
  if (start > end || start >= size) return new Response("Bad range", { status: 416, headers: { "content-range": `bytes */${size}` } });
  const stream = fs.createReadStream(file, { start, end });
  const body = new ReadableStream({ start(c) { stream.on("data", (d) => c.enqueue(d)); stream.on("end", () => c.close()); stream.on("error", (e) => c.error(e)); }, cancel() { stream.destroy(); } });
  return new Response(body, { status: m ? 206 : 200, headers: { "content-type": type, "accept-ranges": "bytes", "content-length": String(end - start + 1), ...(m ? { "content-range": `bytes ${start}-${end}/${size}` } : {}) } });
}
