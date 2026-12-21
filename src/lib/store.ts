import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import crypto from "node:crypto";

export const DATA = process.env.DOORMAN_DATA || path.join(process.cwd(), "data");
export const dirOf = (id: string) => path.join(DATA, id.replace(/[^a-z0-9]/gi, ""));

export type Saved = {
  id: string; name: string; status: "reading" | "ready" | "failed"; error?: string;
  lines?: { start: number; end: number; text: string; check?: boolean }[];
  meaning?: { text: string; status: "unconfirmed" | "confirmed" };
  vision?: Record<string, string>;
  format?: string;
  ui?: Record<string, unknown>;
  video?: { name: string; status: "reading" | "ready" | "failed"; error?: string };
};

export function read(id: string): Saved | null {
  try { return JSON.parse(fs.readFileSync(path.join(dirOf(id), "state.json"), "utf8")); } catch { return null; }
}
export function write(s: Saved) { fs.mkdirSync(dirOf(s.id), { recursive: true }); fs.writeFileSync(path.join(dirOf(s.id), "state.json"), JSON.stringify(s, null, 1)); }
export function songmap(id: string) {
  try { return JSON.parse(fs.readFileSync(path.join(dirOf(id), "out", "songmap.json"), "utf8")); } catch { return null; }
}

// Runs our own songmap worker (open models, no paid service) in the background.
export function startAnalysis(name: string, bytes: Buffer, format = "Single"): string {
  const id = crypto.randomBytes(6).toString("hex");
  const dir = dirOf(id); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "song" + (path.extname(name) || ".mp3")); fs.writeFileSync(file, bytes);
  write({ id, name, status: "reading", format });
  const py = process.env.DOORMAN_PY || "python3";
  const worker = (process.env.DOORMAN_WORKER || path.join(process.cwd(), "worker"));
  const p = spawn(py, ["-m", "songmap.cli", "analyze", file, "--out", path.join(dir, "out")], { env: { ...process.env, PYTHONPATH: worker } });
  let err = ""; p.stderr.on("data", (d) => (err += d)); 
  p.on("close", (code) => {
    const sm = songmap(id);
    const f = read(id)?.format ?? format;
    write(code === 0 && sm ? { id, name, status: "ready", format: f, lines: sm.lyrics.lines } : { id, name, status: "failed", format: f, error: err.slice(-400) });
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
const FILMS = ["Short film", "Feature", "Web series", "Documentary"];
export function stage(s: Saved): { label: string; pct: number; next: string } {
  if (s.format && FILMS.includes(s.format)) return s.video?.status === "ready" ? { label: "Footage read", pct: 50, next: "Continue your film plan" } : s.video?.status === "reading" ? { label: "Reading footage", pct: 20, next: "Wait while Doorman reads it" } : { label: "Add your footage", pct: 5, next: "Add your footage to begin" };
  if (s.status === "reading") return { label: "Reading your song", pct: 10, next: "Wait a few minutes while Doorman reads it" };
  if (s.status === "failed") return { label: "Reading failed", pct: 0, next: "Upload the song again" };
  const ui = s.ui as { screen?: string; unlocked?: number } | undefined;
  if (ui?.screen && s.meaning?.status === "confirmed") {
    const NAMES: Record<string, string> = { add: "Add music", song: "Your song", vision: "Your vision", footage: "Footage", plan: "Shot plan", make: "Make the video", release: "Release", audience: "Your audience", numbers: "Your numbers" };
    const un = Math.max(ui.unlocked ?? 0, 2); const pct = Math.min(100, Math.round(((un + 1) / 9) * 100));
    return { label: NAMES[ui.screen] ?? "In progress", pct: un >= 8 ? 100 : Math.min(pct, 95), next: "Continue: " + (NAMES[ui.screen] ?? "your project") };
  }
  if (s.meaning?.status !== "confirmed") return { label: "Check lyrics and meaning", pct: 35, next: "Fix any wrong lyrics, then confirm what the song means" };
  if (Object.values(s.vision ?? {}).filter(Boolean).length < 6) return { label: "Lock your vision", pct: 65, next: "Answer the six vision questions" };
  return { label: "Plan ready", pct: 100, next: "Download your plan" };
}

export type Profile = { name: string; bio: string; roles: string[]; city: string; links: Record<string, string>; avatar?: string };
const PF = () => path.join(DATA, "profile.json");
export function readProfile(): Profile {
  try { return JSON.parse(fs.readFileSync(PF(), "utf8")); } catch { return { name: "", bio: "", roles: [], city: "", links: {}, avatar: "" }; }
}
export function writeProfile(p: Profile) { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(PF(), JSON.stringify(p, null, 1)); }

// Visibility score: only things Doorman can honestly see. Each boost is a concrete action.
export function visibility(p: Profile, projects: Saved[]) {
  const done = projects.filter((s) => stage(s).pct === 100).length;
  const boosts = [
    { label: "Add a profile photo", pts: 5, ok: !!p.avatar },
    { label: "Add your name", pts: 10, ok: !!p.name.trim() },
    { label: "Write a bio of 20+ characters", pts: 15, ok: p.bio.trim().length >= 20 },
    { label: "Pick at least one role", pts: 10, ok: p.roles.length > 0 },
    { label: "Add your city", pts: 5, ok: !!p.city.trim() },
    { label: "Link Spotify, Apple Music or YouTube", pts: 20, ok: ["spotify", "apple", "youtube"].some((k) => p.links[k]?.trim()) },
    { label: "Link Instagram or TikTok", pts: 10, ok: ["instagram", "tiktok"].some((k) => p.links[k]?.trim()) },
    { label: "Add your first project", pts: 10, ok: projects.length > 0 },
    { label: "Finish a plan", pts: 20, ok: done > 0 },
  ];
  return { score: boosts.filter((b) => b.ok).reduce((a, b) => a + b.pts, 0), boosts };
}

export function readJson(id: string, ...parts: string[]) {
  try { return JSON.parse(fs.readFileSync(path.join(dirOf(id), ...parts), "utf8")); } catch { return null; }
}

// Runs our own videomap worker on footage, then pairs shots with song sections.
export function startVideo(id: string, name: string, bytes: Buffer) {
  const dir = dirOf(id); const file = path.join(dir, "footage" + (path.extname(name) || ".mp4").toLowerCase());
  // Replacing footage: drop the old file first so the player never shows the previous clip.
  for (const n of fs.readdirSync(dir)) if (n.startsWith("footage.")) fs.rmSync(path.join(dir, n), { force: true });
  fs.writeFileSync(file, bytes);
  const s0 = read(id)!; write({ ...s0, video: { name, status: "reading" } });
  const py = process.env.DOORMAN_PY || "python3"; const env = { ...process.env, PYTHONPATH: (process.env.DOORMAN_WORKER || path.join(process.cwd(), "worker")) };
  const out = path.join(dir, "vout"); let err = "";
  const p = spawn(py, ["-m", "videomap.cli", "analyze", file, "--out", out], { env });
  p.stderr.on("data", (d) => (err += d));
  p.on("close", (code) => {
    const cur = read(id)!;
    if (code !== 0) return write({ ...cur, video: { name, status: "failed", error: err.slice(-400) } });
    const m = spawn(py, ["-m", "videomap.cli", "match", path.join(dir, "out", "songmap.json"), path.join(out, "videomap.json"), "--out", path.join(dir, "match.json")], { env });
    m.on("close", () => write({ ...read(id)!, video: { name, status: "ready" } }));
  });
}

export function createEmpty(name: string, format: string): string {
  const id = crypto.randomBytes(6).toString("hex");
  write({ id, name, status: "ready", format });
  return id;
}

// Which of the artist's own files are saved for this project, so the app can offer to play them.
export function media(id: string): { song: string | null; footage: string | null } {
  let names: string[] = [];
  try { names = fs.readdirSync(dirOf(id)); } catch { /* no folder yet */ }
  const find = (base: string) => names.find((n) => n.startsWith(base + ".")) ?? null;
  return { song: find("song"), footage: find("footage") };
}
