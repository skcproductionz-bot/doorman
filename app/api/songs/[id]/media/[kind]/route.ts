import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { dirOf, read, media } from "@/lib/store";
export const runtime = "nodejs";

// Streams the artist's own song or footage back to the app so it can be played in place.
// Supports byte ranges, which audio and video players need for seeking.
// .mov is sent as video/mp4 because the app's player reads both the same way and is pickier about the QuickTime type.
const TYPES: Record<string, string> = {
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".aac": "audio/aac", ".flac": "audio/flac", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".aif": "audio/aiff", ".aiff": "audio/aiff",
  ".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/mp4", ".webm": "video/webm", ".mkv": "video/x-matroska", ".avi": "video/x-msvideo",
};

export async function GET(req: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  const { id, kind } = await params;
  if (!read(id)) return new Response("Not found", { status: 404 });
  const m0 = media(id); const name = kind === "song" ? m0.song : kind === "footage" ? m0.footage : null;
  if (!name) return new Response("Not found", { status: 404 });
  const file = path.join(dirOf(id), name);
  const size = fs.statSync(file).size;
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const head = { "content-type": type, "accept-ranges": "bytes", "cache-control": "no-store" };
  const range = req.headers.get("range");
  const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (range && !m) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
  if (m && (m[1] || m[2])) {
    let start: number, end: number;
    if (m[1]) { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
    else { const n = Number(m[2]); start = Math.max(0, size - n); end = size - 1; }
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    const body = Readable.toWeb(fs.createReadStream(file, { start, end })) as ReadableStream;
    return new Response(body, { status: 206, headers: { ...head, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) } });
  }
  const body = Readable.toWeb(fs.createReadStream(file)) as ReadableStream;
  return new Response(body, { status: 200, headers: { ...head, "content-length": String(size) } });
}
