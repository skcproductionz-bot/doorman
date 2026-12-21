import fs from "node:fs";
import path from "node:path";
import { DATA } from "@/lib/store";

// Real numbers come only from report files the artist imports (Spotify for Artists, Apple Music for Artists,
// YouTube Studio, DistroKid ...). Nothing here is invented.
export type Svc = { file: string; at: string; total: number; listeners: number; saves: number; daily: Record<string, number>; byStore: Record<string, number>; countries: Record<string, number> };
export type Stats = Record<string, Svc>;
export const SERVICES = ["sp", "am", "yt", "dk", "aud"];
const F = () => path.join(DATA, "stats.json");
export function readStats(): Stats { try { return JSON.parse(fs.readFileSync(F(), "utf8")); } catch { return {}; } }
export function writeStats(s: Stats) { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(F(), JSON.stringify(s)); }

function splitRow(line: string, d: string): string[] {
  const out: string[] = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === d) { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out.map((x) => x.trim());
}
const num = (s: string) => { const n = parseFloat(String(s).replace(/[$,%\s]/g, "").replace(/,/g, "")); return Number.isFinite(n) ? n : NaN; };
function isoDate(s: string): string {
  const t = s.trim(); if (!t) return "";
  if (/^\d{4}-\d{2}$/.test(t)) return t + "-01";
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(t); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const d = new Date(t); if (isNaN(+d) || d.getFullYear() < 2000 || d.getFullYear() > 2100) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Reads any CSV or TSV export: finds the date, streams/plays/views, listeners, saves, store and country columns by their headers.
export function parseReport(text: string, file: string, service: string): Svc | string {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return "That file has no rows.";
  const head = lines.findIndex((l) => (l.match(/[,\t;]/g) || []).length >= 1);
  if (head < 0) return "That does not look like a spreadsheet export (CSV or TSV).";
  const delim = [",", "\t", ";"].map((d) => [d, (lines[head].split(d).length)] as const).sort((a, b) => b[1] - a[1])[0][0];
  const cols = splitRow(lines[head], delim).map((c) => c.toLowerCase());
  const find = (re: RegExp) => cols.findIndex((c) => re.test(c));
  const di = find(/date|day|period|month|week/);
  const li = find(/listener/); const si = find(/\bsaves?\b|library|playlist add/);
  const sti = find(/store|platform|service|source/); const ci = find(/country|region|location|city/);
  const rows = lines.slice(head + 1).map((l) => splitRow(l, delim));
  let vi = find(/^(streams?|plays?|views?|quantity|listens|units|stream count|total streams?|members?)$/);
  if (vi < 0) vi = cols.findIndex((c, i) => /stream|play|view|quantity|listen|count/.test(c) && i !== li && i !== si);
  if (vi < 0) vi = cols.findIndex((c, i) => i !== di && i !== li && i !== si && rows.slice(0, 20).filter((r) => !isNaN(num(r[i] ?? ""))).length >= Math.min(3, rows.length));
  if (vi < 0 && service !== "aud") return "I could not find a streams, plays or views column in that file.";
  const s: Svc = { file, at: new Date().toISOString(), total: 0, listeners: 0, saves: 0, daily: {}, byStore: {}, countries: {} };
  let used = 0;
  for (const r of rows) {
    const v = service === "aud" ? 1 : num(r[vi] ?? ""); if (isNaN(v)) continue; used++;
    s.total += v;
    const d = di >= 0 ? isoDate(r[di] ?? "") : ""; if (d) s.daily[d] = (s.daily[d] || 0) + v;
    if (sti >= 0 && r[sti]) s.byStore[r[sti]] = (s.byStore[r[sti]] || 0) + v;
    if (ci >= 0 && r[ci]) s.countries[r[ci]] = (s.countries[r[ci]] || 0) + v;
    if (li >= 0) { const n = num(r[li] ?? ""); if (!isNaN(n)) s.listeners += n; }
    if (si >= 0) { const n = num(r[si] ?? ""); if (!isNaN(n)) s.saves += n; }
  }
  if (!used) return "I found the columns but no numbers in them.";
  return s;
}
