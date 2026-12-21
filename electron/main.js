const { app, BrowserWindow, dialog, shell } = require("electron");
const path = require("path"), fs = require("fs"), net = require("net");
const { spawn, spawnSync } = require("child_process");

const packaged = app.isPackaged;
const root = packaged ? process.resourcesPath : path.join(__dirname, "..");
const serverDir = packaged ? path.join(root, "server") : path.join(root, ".next", "standalone");
const workerDir = path.join(root, "worker");
let win, server;

const html = (msg) => "data:text/html;charset=utf-8," + encodeURIComponent(`<body style="margin:0;background:#07080a;color:#e9edf0;font:16px system-ui;display:grid;place-items:center;height:100vh"><div style="text-align:center;max-width:420px"><div style="font:800 34px system-ui">Doorman</div><p id=m>${msg}</p></div></body>`);
const say = (m) => win && win.loadURL(html(m));

function binDir(userData) {
  // ffmpeg and ffprobe ship inside the app, so nobody has to install them.
  const dir = path.join(userData, "bin"); fs.mkdirSync(dir, { recursive: true });
  const fix = (p) => p.replace("app.asar", "app.asar.unpacked");
  for (const [name, src] of [["ffmpeg", require("ffmpeg-static")], ["ffprobe", require("ffprobe-static").path]]) {
    const dst = path.join(dir, name + (process.platform === "win32" ? ".exe" : ""));
    if (!fs.existsSync(dst)) { fs.copyFileSync(fix(src), dst); fs.chmodSync(dst, 0o755); }
  }
  return dir;
}
// Finder starts apps with a short PATH, so also look where Homebrew and python.org put Python.
const EXTRA_PATH = process.platform === "win32" ? [] : ["/opt/homebrew/bin", "/usr/local/bin", "/Library/Frameworks/Python.framework/Versions/Current/bin"];
const toolEnv = () => { const e = { ...process.env, PATH: [...EXTRA_PATH, process.env.PATH || ""].join(path.delimiter) }; delete e.PYTHONHOME; delete e.PYTHONPATH; return e; };
function pythons() {
  const names = process.platform === "win32" ? ["py", "python"] : ["python3.12", "python3.11", "python3.13", "python3.10", "python3"];
  const found = [];
  for (const c of names) {
    const r = spawnSync(c, ["-c", "import sys;print(sys.version_info[:2]>=(3,10));print(sys.executable)"], { encoding: "utf8", env: toolEnv() });
    const out = (r.stdout || "").trim().split("\n");
    if (r.status === 0 && out[0] === "True" && !found.some((f) => f.exe === out[1])) found.push({ cmd: c, exe: out[1] });
  }
  return found;
}
// Runs a setup command, writes everything it prints to the setup log, and fails with its last lines.
function run(cmd, args, log, onLine) {
  return new Promise((res, rej) => {
    let tail = "";
    fs.appendFileSync(log, "\n$ " + cmd + " " + args.join(" ") + "\n");
    const p = spawn(cmd, args, { env: toolEnv() });
    const f = (d) => { const t = String(d); fs.appendFileSync(log, t); tail = (tail + t).slice(-1500); if (onLine) onLine(t.trim().split("\n").pop()); };
    p.stdout.on("data", f); p.stderr.on("data", f);
    p.on("error", (e) => rej(new Error(cmd + " could not start: " + e.message)));
    p.on("close", (c) => (c === 0 ? res() : rej(new Error(cmd + " failed (" + c + "): " + tail.trim().split("\n").slice(-4).join(" ")))));
  });
}
async function ensureVenv(userData) {
  const venv = path.join(userData, "venv");
  const py = path.join(venv, process.platform === "win32" ? "Scripts" : "bin", process.platform === "win32" ? "python.exe" : "python");
  const done = path.join(venv, ".doorman-ready");
  if (fs.existsSync(done)) return py;
  const log = path.join(userData, "setup.log");
  fs.writeFileSync(log, "Doorman setup " + new Date().toISOString() + "\n");
  const found = pythons();
  fs.appendFileSync(log, "Python found: " + (found.map((f) => f.cmd + " = " + f.exe).join(", ") || "none") + "\n");
  if (!found.length) {
    await dialog.showMessageBox({ message: "Doorman needs Python 3.10 or newer once, to read songs and videos.", detail: "Install it from python.org, then open Doorman again.", buttons: ["Open python.org"] });
    shell.openExternal("https://www.python.org/downloads/"); app.quit(); return null;
  }
  say("First launch: setting up Doorman's song and video tools. This takes a few minutes and needs internet.");
  // A folder left by an earlier, unfinished setup can make a new one fail, so start clean.
  // If one Python can't make the tools folder, try the next one.
  let made = null; const errs = [];
  for (const f of found) {
    fs.rmSync(venv, { recursive: true, force: true });
    try { await run(f.exe, ["-m", "venv", venv], log); made = f; break; } catch (e) { errs.push(e.message); }
  }
  if (!made) throw new Error(errs.join(" | ") + " (full log: " + log + ")");
  try {
    await run(py, ["-m", "pip", "install", "--upgrade", "pip"], log);
    // Install from a copy: the app's own folder may not be writable, and pip writes build files next to the source.
    const src = path.join(userData, "worker-src"); fs.rmSync(src, { recursive: true, force: true }); fs.cpSync(workerDir, src, { recursive: true });
    await run(py, ["-m", "pip", "install", src], log, (l) => say("Installing tools...<br><small>" + String(l).slice(0, 90).replace(/</g, "") + "</small>"));
  } catch (e) { throw new Error(e.message + " (full log: " + log + ")"); }
  fs.writeFileSync(done, "ok"); return py;
}
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });

async function start() {
  const userData = app.getPath("userData");
  win = new BrowserWindow({ width: 1320, height: 860, backgroundColor: "#07080a", title: "Doorman", titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default" });
  // Links to outside sites (official pages for Spotify for Artists, DistroKid and so on) open in the system browser.
  // Only https pages are handed over; anything else is ignored.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); return { action: "deny" }; });
  say("Opening Doorman...");
  try {
    const bins = binDir(userData); const py = await ensureVenv(userData); if (!py) return;
    const port = await freePort();
    server = spawn(process.execPath, [path.join(serverDir, "server.js")], { cwd: serverDir, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", PORT: String(port), HOSTNAME: "127.0.0.1",
      DOORMAN_DATA: path.join(userData, "data"), DOORMAN_WORKER: workerDir, DOORMAN_PY: py, PATH: bins + path.delimiter + process.env.PATH } });
    server.on("exit", (c) => { if (c) say("Doorman stopped unexpectedly (code " + c + ")."); });
    for (let i = 0; i < 60; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
    win.loadURL(`http://127.0.0.1:${port}/`);
  } catch (e) { say("Setup failed: " + String(e.message).replace(/&/g, "&amp;").replace(/</g, "&lt;")); }
}
app.whenReady().then(start);
app.on("window-all-closed", () => app.quit());
app.on("quit", () => server && server.kill());
