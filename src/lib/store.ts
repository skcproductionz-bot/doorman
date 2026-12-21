import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import crypto from "node:crypto";

export const DATA = path.join(process.cwd(), "data");
export const dirOf = (id: string) => path.join(DATA, id.replace(/[^a-z0-9]/gi, ""));

export type Saved = {
  id: string; name: string; status: "reading" | "ready" | "failed"; error?: string;
  lines?: { start: number; end: number; text: string; check?: boolean }[];
  meaning?: { text: string; status: "unconfirmed" | "confirmed" };
  vision?: Record<string, string>;
};

export function read(id: string): Saved | null {
  try { return JSON.parse(fs.readFileSync(path.join(dirOf(id), "state.json"), "utf8")); } catch { return null; }
}
export function write(s: Saved) { fs.mkdirSync(dirOf(s.id), { recursive: true }); fs.writeFileSync(path.join(dirOf(s.id), "state.json"), JSON.stringify(s, null, 1)); }
export function songmap(id: string) {
  try { return JSON.parse(fs.readFileSync(path.join(dirOf(id), "out", "songmap.json"), "utf8")); } catch { return null; }
}

// Runs our own songmap worker (open models, no paid service) in the background.
export function startAnalysis(name: string, bytes: Buffer): string {
  const id = crypto.randomBytes(6).toString("hex");
  const dir = dirOf(id); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "song" + (path.extname(name) || ".mp3")); fs.writeFileSync(file, bytes);
  write({ id, name, status: "reading" });
  const py = process.env.DOORMAN_PY || "python3";
  const worker = path.join(process.cwd(), "worker");
  const p = spawn(py, ["-m", "songmap.cli", "analyze", file, "--out", path.join(dir, "out")], { env: { ...process.env, PYTHONPATH: worker } });
  let err = ""; p.stderr.on("data", (d) => (err += d)); 
  p.on("close", (code) => {
    const sm = songmap(id);
    write(code === 0 && sm ? { id, name, status: "ready", lines: sm.lyrics.lines } : { id, name, status: "failed", error: err.slice(-400) });
  });
  return id;
}

export function list(): Saved[] {
  try {
    return fs.readdirSync(DATA).map((d) => read(d)).filter((s): s is Saved => !!s)
      .sort((a, b) => (fs.statSync(dirOf(b.id)).mtimeMs - fs.statSync(dirOf(a.id)).mtimeMs));
  } catch { return []; }
}

// Where a project is: the next honest step, derived from what the artist has done.
export function stage(s: Saved): { label: string; pct: number; next: string } {
  if (s.status === "reading") return { label: "Reading your song", pct: 10, next: "Wait a few minutes while Doorman reads it" };
  if (s.status === "failed") return { label: "Reading failed", pct: 0, next: "Upload the song again" };
  if (s.meaning?.status !== "confirmed") return { label: "Check lyrics and meaning", pct: 35, next: "Fix any wrong lyrics, then confirm what the song means" };
  if (Object.keys(s.vision ?? {}).length < 6) return { label: "Lock your vision", pct: 65, next: "Answer the six vision questions" };
  return { label: "Plan ready", pct: 100, next: "Download your plan" };
}
