// Connects the Doorman design to real data: saved projects, the song and video readers, and your profile.
// Everything the design shows that needs an outside account (plays, listeners, followers) stays labeled as sample.
/* eslint-disable @typescript-eslint/no-explicit-any */
const FILM = ["Short film", "Feature", "Web series", "Documentary"];
const HUES: Record<string, string> = { Single: "#ff453a", EP: "#ff8a3d", Album: "#ff5ea8", "Short film": "#ffb454", Feature: "#f5c242", "Web series": "#4ad6ff", Documentary: "#7dffb0" };
const BLANK = { pace: "", trans: "", palette: "", mood: "", ai: "", source: "" };
const fmt = (s: number) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const spark = (seed: number) => Array.from({ length: 12 }, (_, i) => ({ h: Math.round(30 + 60 * ((Math.sin(i * 1.3 + seed) + 1) / 2)) + "%", d: (i * 0.05).toFixed(2) + "s" }));

function pickFile(accept: string, cb: (f: File) => void) {
  const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.style.display = "none";
  i.onchange = () => { const f = i.files?.[0]; if (f) cb(f); i.remove(); };
  document.body.appendChild(i); i.click();
}
function shrink(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
      const m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 256, 256); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.85)); };
    img.onerror = () => rej(new Error("not an image")); img.src = url;
  });
}
const compact = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : String(Math.round(n)));
const EXTRA = ["fstory", "goals", "picks", "fok", "mk", "subm", "vAppr", "viewName", "relDate", "distro", "outs", "appr", "audName", "tone", "apps", "partners", "platform", "pitched", "draft"];
// Report sources: [key, name, color, how to get the report, official site]. None of these offers a live login to apps like Doorman,
// so the honest flow is: open the official site, download the report there, upload it here.
const FEEDS: [string, string, string, string, string][] = [
  ["sp", "Spotify for Artists", "#1ed760", "Sign in, download your stats as a CSV, then upload it here", "https://artists.spotify.com/"],
  ["am", "Apple Music for Artists", "#ff5e7d", "Sign in, export your stats as a CSV, then upload it here", "https://artists.apple.com/"],
  ["yt", "YouTube Studio", "#ff453a", "Open Analytics, export the report as a CSV, then upload it here", "https://studio.youtube.com/"],
  ["dk", "DistroKid", "#8fe6ff", "Open your bank or stats page, download the CSV, then upload it here", "https://distrokid.com/"],
];
// Social accounts: [key, name, color, profile link key, official site, domains a saved link may point to].
const SOCIALS: [string, string, string, string, string, string[]][] = [
  ["ig", "Instagram", "#ff7ad9", "instagram", "https://www.instagram.com/", ["instagram.com"]],
  ["tt", "TikTok", "#8fe6ff", "tiktok", "https://www.tiktok.com/", ["tiktok.com"]],
  ["yt", "YouTube", "#ff453a", "youtube", "https://www.youtube.com/", ["youtube.com", "youtu.be"]],
  ["sp", "Spotify", "#1ed760", "spotify", "https://open.spotify.com/", ["spotify.com"]],
  ["am", "Apple Music", "#ff5e7d", "apple", "https://music.apple.com/", ["music.apple.com"]],
  ["x", "X", "#e9edf0", "x", "https://x.com/", ["x.com", "twitter.com"]],
];
// Official sites for the tools and distributors the design lists.
const SITES: Record<string, string> = {
  DistroKid: "https://distrokid.com/", TuneCore: "https://www.tunecore.com/", "CD Baby": "https://cdbaby.com/",
  "Premiere Pro": "https://www.adobe.com/products/premiere.html", "DaVinci Resolve": "https://www.blackmagicdesign.com/products/davinciresolve",
  "After Effects": "https://www.adobe.com/products/aftereffects.html", Photoshop: "https://www.adobe.com/products/photoshop.html",
  Blender: "https://www.blender.org/", Houdini: "https://www.sidefx.com/products/houdini/", "Cinema 4D": "https://www.maxon.net/en/cinema-4d", ZBrush: "https://www.maxon.net/en/zbrush",
  CapCut: "https://www.capcut.com/", LumaFusion: "https://luma-touch.com/", iMovie: "https://www.apple.com/imovie/", Instagram: "https://www.instagram.com/",
  Higgsfield: "https://higgsfield.ai/", Runway: "https://runwayml.com/",
};
// Opens a page in the artist's own browser (the desktop app hands https links to the system browser).
function openSite(url: string) { if (/^https:\/\//.test(url)) window.open(url, "_blank", "noopener,noreferrer"); }
// A link the artist saved is only opened when it is https and on that service's own domain.
function ownLink(val: string, domains: string[]): string | null {
  try { const u = new URL(val.trim()); const h = u.hostname.toLowerCase(); return u.protocol === "https:" && domains.some((d) => h === d || h.endsWith("." + d)) ? u.href : null; } catch { return null; }
}
const j = (url: string, init?: RequestInit) => fetch(url, init).then((r) => r.json());
const put = (url: string, body: unknown) => fetch(url, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

export default function extend(C: any) {
  return class R extends C {
    real: any = { list: [], cur: null, profile: null, err: "", stats: {}, msg: "" };
    _pt: any = null; _jt: any = null; _poll: any = null;
    constructor(p: any) { super(p); this.boot(); }

    async boot() {
      try {
        const [pr, li, st] = await Promise.all([j("/api/profile"), j("/api/projects"), j("/api/stats")]);
        this.real.list = li; this.real.stats = st; this.applyProfile(pr);
      } catch (e) { this.real.err = String(e); }
      this._n?.();
    }
    applyProfile(pr: any) {
      this.real.profile = pr;
      const roles: Record<string, boolean> = {}; (pr.roles || []).forEach((r: string) => (roles[r] = true));
      const socials: Record<string, boolean> = {}; SOCIALS.forEach((o) => { if ((pr.links || {})[o[3]]) socials[o[0]] = true; });
      this.state = { ...this.state, pname: pr.name || "Your name", bio: pr.bio || "", pcity: pr.city || "", roles, pic: !!pr.avatar, socials };
    }
    async refreshList() { try { this.real.list = await j("/api/projects"); this._n?.(); } catch { /* offline */ } }

    setState(p: any) {
      const patch = typeof p === "function" ? p(this.state) : p;
      super.setState(patch);
      if ("pname" in patch || "bio" in patch || "roles" in patch || "pcity" in patch) this.saveProfile();
      if (this.real.cur?.id && ["screen", "unlocked", "read", "v", "over", "size", "kind", "edit", ...EXTRA].some((k) => k in patch)) this.saveProject();
      if (patch.added === false && patch.screen === "add" && "unlocked" in patch) this.real.cur = null;
      if (patch.area === "home" || patch.area === "projects") this.refreshList();
    }

    saveProfile() {
      clearTimeout(this._pt);
      this._pt = setTimeout(() => {
        const S = this.state; const pr = this.real.profile || {};
        const name = S.pname === "Your name" ? "" : S.pname;
        put("/api/profile", { name, bio: S.bio, city: S.pcity || "", roles: Object.keys(S.roles || {}).filter((k) => S.roles[k]), links: pr.links || {}, avatar: pr.avatar || "" });
        this.real.profile = { ...pr, name, bio: S.bio, city: S.pcity || "" };
      }, 500);
    }
    async pickPhoto() {
      pickFile("image/*", async (f) => {
        try { const avatar = await shrink(f); this.real.profile = { ...(this.real.profile || {}), avatar }; this.state = { ...this.state, pic: true }; this._n?.(); this.saveProfile(); } catch { this.real.err = "That file is not an image."; this._n?.(); }
      });
    }

    download(url: string) { const a = document.createElement("a"); a.href = url; a.download = ""; document.body.appendChild(a); a.click(); a.remove(); }
    async copy(text: string) { try { try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); if (!ok) throw new Error("x"); } this.real.msg = "Copied."; } catch { this.real.msg = "Could not copy. Select the text and copy it by hand."; } this._n?.(); }
    importStats(svc: string) {
      pickFile(".csv,.tsv,.txt,text/csv", async (f) => {
        try {
          const text = await f.text();
          const r = await fetch("/api/stats", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ service: svc, file: f.name, text }) }).then((x) => x.json());
          if (r.error) this.real.msg = r.error; else { this.real.stats = r.stats; this.real.msg = "Imported " + f.name + "."; }
        } catch { this.real.msg = "Could not read that file."; }
        this._n?.();
      });
    }
    async clearStats(svc?: string) { const r = await fetch("/api/stats" + (svc ? "?service=" + svc : ""), { method: "DELETE" }).then((x) => x.json()); this.real.stats = r.stats; this.real.msg = "Removed."; this._n?.(); }
    setLink(key: string, val: string) {
      const pr = this.real.profile || {}; const links = { ...(pr.links || {}), [key]: val }; this.real.profile = { ...pr, links };
      const socials: Record<string, boolean> = {}; SOCIALS.forEach((o) => { if (links[o[3]]) socials[o[0]] = true; });
      super.setState({ socials }); this.saveProfile(); this._n?.();
    }

    saveProject() {
      const cur = this.real.cur; if (!cur?.id) return; clearTimeout(this._jt);
      this._jt = setTimeout(() => {
        const S = this.state;
        put("/api/songs/" + cur.id, { lines: cur.lines, meaning: cur.meaning, vision: S.v, ui: { screen: S.screen, unlocked: S.unlocked, read: S.read, over: S.over, edit: S.edit, extra: Object.fromEntries(EXTRA.map((k) => [k, S[k]]).filter((e) => e[1] !== undefined)) } }).then(() => this.refreshList());
      }, 600);
    }
    async load(id: string, restore = false) {
      const d = await j("/api/songs/" + id); if (this.real.cur?.id !== id) this.real.mediaErr = {}; this.real.cur = d;
      if (restore) {
        const ui = d.ui || {};
        super.setState({ area: "project", kind: FILM.includes(d.format) ? "film" : "music", size: d.format || "Single", added: true, screen: ui.screen || "add", unlocked: ui.unlocked || 0, read: d.meaning?.status === "confirmed" ? "ok" : "none", v: { ...BLANK, ...(d.vision || {}) }, over: ui.over || {}, edit: ui.edit || "online", clips: d.video?.status === "ready", ...(ui.extra || {}), tick: (this.state.tick || 0) + 1 });
      } else this._n?.();
      clearTimeout(this._poll);
      if (d.status === "reading" || d.video?.status === "reading") this._poll = setTimeout(() => this.load(id), 4000);
      else this.refreshList();
    }
    open(id: string) { return this.load(id, true); }

    upload(kind: "song" | "video") {
      const S = this.state;
      pickFile(kind === "song" ? "audio/*" : "video/*", async (f) => {
        try {
          const cur = this.real.cur;
          if (kind === "song") {
            this.real.cur = { id: null, name: f.name, status: "reading", uploading: true }; super.setState({ added: true });
            const fd = new FormData(); fd.append("song", f); fd.append("format", S.size || "Single");
            const { id } = await j("/api/songs", { method: "POST", body: fd }); await this.load(id);
          } else {
            let id = cur?.id;
            if (!id) { id = (await j("/api/projects", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: f.name.replace(/\.[^.]+$/, ""), format: S.size || "Short film" }) })).id; super.setState({ added: true }); }
            const fd = new FormData(); fd.append("video", f); await fetch("/api/songs/" + id + "/video", { method: "POST", body: fd }); await this.load(id);
          }
        } catch (e) { this.real.err = "Upload failed: " + String(e); this._n?.(); }
      });
    }

    renderVals() {
      const v: any = super.renderVals(); const S = this.state; const R = this.real; const cur = R.cur; const pr = R.profile || {};
      const sample = (s: any): any => typeof s === "string" ? s.replace(/Midnight Tapes/g, "your EP").replace(/Sample single|Sample track/g, "your single").replace(/Sample short|Sample film/g, "your film") : Array.isArray(s) ? s.map(sample) : s;
      v.suggest = (v.suggest || []).map((g: any) => ({ ...g, title: sample(g.title) }));
      v.pulseFeed = (v.pulseFeed || []).map((f: any) => ({ ...f, what: sample(f.what) }));

      // projects
      const stat = (q: any) => (q.pct >= 100 ? "Released" : q.pct <= 10 ? "Ideas" : "In progress");
      const mk = (q: any, i: number) => { const film = FILM.includes(q.format); return { name: q.name, kind: q.format, status: q.pct >= 100 ? "Plan ready" : stat(q), statusFg: q.pct >= 100 ? "#7dffb0" : q.pct <= 10 ? "#93a0ab" : "#ffd84a", pct: q.pct + "%", color: HUES[q.format] || "#ff453a", next: q.next, total: q.label, isMusic: !film, isFilmP: film, spark: spark(i + 1), btn: q.pct >= 100 ? "Open" : "Continue", open: () => this.open(q.id) }; };
      v.pjAll = R.list.map(mk);
      v.pjList = R.list.filter((q: any) => S.pf === "All" || stat(q) === S.pf).map(mk);
      if (v.areaNav) v.areaNav = v.areaNav.map((n: any) => (n.label === "Projects" ? { ...n, badge: String(R.list.length) } : n.label === "Audience" ? { ...n, badge: R.stats?.aud ? compact(R.stats.aud.total) : "" } : n.label === "Connections" ? { ...n, badge: String(Object.values(pr.links || {}).filter(Boolean).length + Object.keys(R.stats || {}).filter((k) => k !== "aud").length) } : n));
      const first = R.list.find((q: any) => q.pct < 100);
      if (first) { v.nextTitle = first.name + ": " + first.label; v.nextWhy = first.next; v.nextBtn = "Continue"; v.nextGo = () => this.open(first.id); }
      else { v.nextTitle = "Add your first song"; v.nextWhy = "Doorman reads it, you confirm what it means, then you get a plan."; v.nextBtn = "Start a project"; v.nextGo = () => v.newProject(); }
      v.homeSub = R.list.length ? R.list.filter((q: any) => q.pct < 100).length + " in progress, and a few things worth doing today." : "Nothing here yet. Start with a song and Doorman takes it from there.";

      // profile
      const avatar = pr.avatar as string | undefined;
      if (avatar) { v.avBg = `url(${avatar}) center/cover`; v.initials = ""; }
      v.picLabel = avatar ? "Change photo" : "Add photo"; v.togglePic = () => this.pickPhoto();
      v.pcity = S.pcity || ""; v.onCity = (e: any) => this.setState({ pcity: e.target.value });
      v.meta = [{ k: "Based in", v: S.pcity || "add your city" }, { k: "Works in", v: Object.keys(S.roles || {}).filter((r) => S.roles[r]).join(", ") || "pick a role above" }];

      v.pStats = [{ k: "Plays and views", v: "113.9K", note: "demo, connect accounts" }, v.pStats?.[1], { k: "Monthly listeners", v: "14.2K", note: "demo" }, { k: "Projects", v: String(R.list.length), note: R.list.filter((q: any) => q.pct >= 100).length + " with a plan" }].filter(Boolean);

      // preview: play your own track and footage from inside the project
      const md = cur?.id ? (cur.media || {}) : {}; const ME = (R.mediaErr || {}) as Record<string, string>;
      v.songSrc = md.song ? "/api/songs/" + cur.id + "/media/song?v=" + encodeURIComponent(md.song) : "";
      v.videoSrc = md.footage ? "/api/songs/" + cur.id + "/media/footage?v=" + encodeURIComponent((cur.video?.name || "") + md.footage) : "";
      v.noVideoSrc = !v.videoSrc; v.songName = cur?.name || ""; v.videoName = cur?.video?.name || "Your footage";
      const onAdd = S.screen === "add";
      v.addSong = !!v.songSrc && onAdd && !FILM.includes(S.size);
      v.dockSong = !!v.songSrc && !onAdd; v.dockVideo = !!v.videoSrc && !(onAdd && FILM.includes(S.size)); v.dockOn = S.area === "project" && (v.dockSong || v.dockVideo);
      const bad = (k: string, what: string) => () => { if (ME[k]) return; this.real.mediaErr = { ...ME, [k]: "This " + what + " file type can't play inside Doorman. It can still be read." }; this._n?.(); };
      v.songErr = bad("song", "track"); v.videoErr = bad("video", "video");
      v.previewMsg = [ME.song, ME.video].filter(Boolean).join(" ");

      // project header
      if (cur && S.area === "project") { v.projectName = cur.name; v.projectLine = (cur.format || S.size) + " · " + (cur.status === "reading" ? "reading" : "in progress"); }

      // add step
      v.addSample = () => this.upload(FILM.includes(S.size) ? "video" : "song");
      v.addLabel = cur ? (FILM.includes(S.size) ? "Replace footage" : "Replace song") : (FILM.includes(S.size) ? "Add your footage" : "Add your song");
      if (cur) {
        v.addedName = cur.name;
        v.addedMeta = cur.uploading ? "Uploading..." : cur.status === "reading" ? "Reading your song. This takes a few minutes." : cur.status === "failed" ? "Could not read this file. Try another." : "Read and ready";
        v.added = true;
        const ok = cur.status === "ready" || FILM.includes(S.size);
        const goAdd = v.contAdd; v.contAdd = () => { if (ok) goAdd(); };
      }
      if (cur && !(cur.analysis && cur.status === "ready") && !FILM.includes(S.size)) { v.fmtStats = [{ k: "Length", v: "—" }, { k: "Tempo", v: "—" }, { k: "Release", v: S.size }]; v.fmtTag = "reading"; }
      if (R.err) v.footNote = R.err;

      // song step
      const an = cur?.analysis;
      if (an && cur.status === "ready") {
        const secs = an.sections || [];
        v.songTitle = cur.name;
        v.facts = [{ k: "Length", v: fmt(an.duration) }, { k: "Tempo", v: Math.round(an.tempo_bpm) + " BPM" }, { k: "Sections", v: String(secs.length) }, { k: "Key", v: an.key }, { k: "Loudness", v: (cur.loudness?.integrated_lufs ?? "?") + " LUFS" }];
        const be: number[] = an.bar_energy || []; const mx = Math.max(...be, 1e-9); const step = Math.max(1, Math.floor(be.length / 72));
        const hi = secs.reduce((a: any, s: any) => (s.energy > (a?.energy ?? -1) ? s : a), null);
        v.bars = Array.from({ length: Math.min(72, Math.floor(be.length / step)) }, (_, i) => { const e = be[i * step] ?? 0; const t = (an.bars?.[i * step] ?? 0); const inHi = hi && t >= hi.start && t < hi.end; return { h: Math.round(20 + 80 * (e / mx)) + "%", c: inHi ? "#ff6b61" : "#3a4654" }; });
        v.sections = secs.map((s: any, i: number) => ({ name: "Section " + (i + 1), t: fmt(s.start), w: ((s.end - s.start) / an.duration * 100).toFixed(2) + "%", fg: s === hi ? "#ff6b61" : "#93a0ab", line: s === hi ? "#ff6b61" : "#2f3b47" }));
        v.vibes = [];
        v.fmtStats = [{ k: "Length", v: fmt(an.duration) }, { k: "Tempo", v: Math.round(an.tempo_bpm) + " BPM" }, { k: "Release", v: S.size }];
        const lines: any[] = cur.lines || [];
        v.lyrics = lines.map((l, i) => ({ t: fmt(l.start), text: l.text, edit: (e: any) => { lines[i] = { ...l, text: e.target.value, check: false }; cur.lines = lines; this._n?.(); this.saveProject(); } }));
        v.lyricsNote = lines.length ? "This is what the model heard from your vocals. Fix any line that is wrong." : "No words were found. This can happen with instrumentals or heavy effects.";
        v.meaningIntro = "Doorman does not guess why you wrote it. Say it in your words, then confirm. The plan only uses what you confirm.";
        v.meaningVal = cur.meaning?.text || "";
        v.onMeaning = (e: any) => { cur.meaning = { text: e.target.value, status: "unconfirmed" }; super.setState({ read: "none" }); this.saveProject(); };
        v.confirmLabel = S.read === "ok" ? "Confirmed" : "Confirm meaning";
        v.readRight = () => { if (!(cur.meaning?.text || "").trim()) return; cur.meaning = { ...cur.meaning, status: "confirmed" }; this.setState({ read: "ok" }); };

        // plan from the real sections
        const aiAll = S.v.source === "Make it with AI"; const med = [...secs].map((s: any) => s.energy).sort((a: number, b: number) => a - b)[Math.floor(secs.length / 2)];
        let tot = 0, aiS = 0;
        v.shots = secs.map((s: any, i: number) => {
          const dur = Math.round(s.end - s.start); tot += dur;
          const t = S.over?.[i + 1] ?? (aiAll ? "AI" : "REAL"); const ai = t === "AI"; if (ai) aiS += dur;
          return { t: fmt(s.start) + "-" + fmt(s.end), action: (s.energy >= med ? "Closer shots with more movement" : "Wider, slower shots") + " · " + s.bars + " bars", type: t, note: ai ? "You chose AI for this part." : (S.v.source === "I need ideas for what to shoot" ? "To shoot" : "From your footage"), noteFg: "#93a0ab", line: "#1d2630", showPrompt: false, prompt: "", chipBg: ai ? "#2a1114" : "#10262d", chipFg: ai ? "#ff8a80" : "#8fe6ff", chipLine: ai ? "#ff453a" : "#8fe6ff", flip: () => this.setState({ over: { ...S.over, [i + 1]: ai ? "REAL" : "AI" } }) };
        });
        const pct = tot ? Math.round(aiS / tot * 100) : 0; const over = pct > v.limitPct;
        v.totalSecs = tot; v.aiPct = pct; v.ringDash = (Math.min(pct, 100) / 100 * 314.16).toFixed(1) + " 314.16"; v.meterFg = over ? "#ff8a80" : v.hue; v.meterLine = over ? "#4a2320" : "#1d2630";
      }

      // footage step
      const vid = cur?.video;
      v.addClips = () => { if (!cur?.id && !FILM.includes(S.size)) { this.real.err = "Add your song first."; this._n?.(); return; } this.upload("video"); };
      v.clipsLabel = vid?.status === "reading" ? "Reading your clips..." : vid?.status === "ready" ? "Replace clips" : "Add clips";
      if (vid?.status === "ready") {
        const sh = cur.shots || []; v.clipsIn = true;
        v.clipsHeadline = sh.length + " shot" + (sh.length === 1 ? "" : "s") + " found in your clip";
        v.clipsNote = "Matched to song sections by energy and motion. Tags are hints, not facts.";
        const m = cur.match || [];
        v.cover = m.length ? m.map((c: any, i: number) => ({ name: "Section " + (i + 1) + " · " + fmt(c.section[0]) + "-" + fmt(c.section[1]), note: c.covered ? "Shot " + c.candidate_shots.join(", ") : "Needs footage", fg: c.covered ? "#8fe6ff" : "#ff8a80" })) : sh.map((s: any) => ({ name: "Shot " + s.id + " · " + fmt(s.start) + "-" + fmt(s.end), note: (s.flags || []).join(", ") || "Looks fine", fg: (s.flags || []).length ? "#ff8a80" : "#8fe6ff" }));
        v.footBlocked = false; v.footNote = "Ready for the plan.";
      } else { v.clipsIn = vid?.status === "reading"; v.clipsHeadline = "Reading your clips..."; v.clipsNote = "This takes a minute."; v.cover = []; }

      // ---- real numbers: only from report files the artist imports ----
      const ST: Record<string, any> = R.stats || {};
      const onF = FEEDS.filter((f) => ST[f[0]]);
      v.feeds = FEEDS.map((f) => { const d = ST[f[0]]; const on = !!d; return { name: f[1], note: f[3], on, dot: on ? f[2] : "#3a4654", cls: on ? "pulse" : "", line: on ? f[2] : "#1d2630", fg: on ? f[2] : "#93a0ab", state: on ? "Report added: " + d.file + " · " + compact(d.total) : "Not connected. No report added yet.", pick: () => this.importStats(f[0]), pickLabel: on ? "Replace report" : "Upload report", open: () => openSite(f[4]), openLabel: "Open " + f[1] }; });
      v.hasFeeds = onF.length > 0; v.noFeeds = !v.hasFeeds;
      const dates = Array.from(new Set(onF.flatMap((f) => Object.keys(ST[f[0]].daily)))).sort().slice(-14);
      const series = dates.map((d) => onF.reduce((a, f) => a + (ST[f[0]].daily[d] || 0), 0));
      const mxs = Math.max(1, ...series);
      v.dayBars = series.map((x, i) => ({ h: Math.max(3, Math.round(x / mxs * 100)) + "%", d: (i * 0.05).toFixed(2) + "s" }));
      const tot = onF.reduce((a, f) => a + ST[f[0]].total, 0);
      const lis = onF.reduce((a, f) => a + (ST[f[0]].listeners || 0), 0), sav = onF.reduce((a, f) => a + (ST[f[0]].saves || 0), 0);
      v.totalStreams = compact(tot); v.listeners = lis ? compact(lis) : "—"; v.saves = sav ? compact(sav) : "—";
      if (series.length >= 14) { const a = series.slice(0, 7).reduce((x, y) => x + y, 0), b = series.slice(7).reduce((x, y) => x + y, 0); v.trend = (b >= a ? "+" : "") + Math.round((b - a) / Math.max(a, 1) * 100) + "% vs the 7 days before"; } else v.trend = series.length ? "from " + series.length + " day" + (series.length === 1 ? "" : "s") + " in your file" : "";
      const svcRows: any[] = []; onF.forEach((f) => { const d = ST[f[0]]; const stores = Object.entries(d.byStore || {}) as [string, number][]; if (f[0] === "dk" && stores.length) stores.sort((a, b) => b[1] - a[1]).slice(0, 8).forEach(([n, x]) => svcRows.push({ name: n, v: x, color: f[2] })); else svcRows.push({ name: f[1].replace(" for Artists", ""), v: d.total, color: f[2] }); });
      const mxv = Math.max(1, ...svcRows.map((r) => r.v)); v.byService = svcRows.map((r) => ({ name: r.name, n: compact(r.v), w: Math.round(r.v / mxv * 100) + "%", color: r.color }));
      const cmap: Record<string, number> = {}; onF.forEach((f) => Object.entries(ST[f[0]].countries || {}).forEach(([c, x]) => { cmap[c] = (cmap[c] || 0) + (x as number); }));
      const ctot = Object.values(cmap).reduce((a, b) => a + b, 0); const clist = Object.entries(cmap).sort((a, b) => b[1] - a[1]).slice(0, 6);
      v.countries = clist.map(([name, x]) => ({ name, n: Math.round(x / ctot * 100), w: Math.round(x / clist[0][1] * 100) + "%" })); v.hasCountries = clist.length > 0; v.noCountries = !v.hasCountries;
      v.clearStats = () => this.clearStats(); v.statsMsg = R.msg || "";
      v.demo = [];
      v.mapDots = []; v.pulseFeed = []; v.streak = [];
      const flat = Array.from({ length: 12 }, (_, i) => ({ h: "12%", d: (i * 0.05).toFixed(2) + "s" }));
      const sp = series.length ? series.slice(-12).map((x, i) => ({ h: Math.max(8, Math.round(x / mxs * 100)) + "%", d: (i * 0.05).toFixed(2) + "s" })) : flat;
      v.homeStats = (v.homeStats || []).map((t: any) => t.k === "Plays and views" ? { ...t, v: tot ? compact(tot) : "—", note: tot ? "from your imported reports" : "import a report in Numbers", spark: sp } : t.k === "Followers" ? { ...t, v: "—", note: "needs an account login (coming later)", spark: flat } : t.k === "Listeners today" ? { ...t, k: "Listeners", v: lis ? compact(lis) : "—", note: lis ? "from your imported reports" : "import a report in Numbers", spark: flat } : t);
      v.pStats = [{ k: "Plays and views", v: tot ? compact(tot) : "—", note: tot ? "from your imported reports" : "import a report in Numbers" }, { k: "Listeners", v: lis ? compact(lis) : "—", note: lis ? "from your imported reports" : "import a report in Numbers" }, { k: "Linked accounts", v: String(Object.keys(pr.links || {}).filter((k) => (pr.links || {})[k]).length), note: "links you added" }, { k: "Projects", v: String(R.list.length), note: R.list.filter((q: any) => q.pct >= 100).length + " with a plan" }];

      // suggestions that are true for this artist
      const sug: any[] = [];
      const go = (a: string) => () => this.setState({ area: a });
      if (!R.list.length) sug.push({ tag: "Create", title: "Add your first song", why: "Doorman reads it and builds a plan.", color: "#ff8a3d", go: () => v.newProject() });
      if (first) sug.push({ tag: "Create", title: "Continue " + first.name, why: first.next, color: "#ff8a3d", go: () => this.open(first.id) });
      if (!avatar) sug.push({ tag: "Grow", title: "Add a profile photo", why: "Tap your picture on the Profile page.", color: "#c9a0ff", go: go("profile") });
      if (!onF.length) sug.push({ tag: "Connect", title: "Import your numbers", why: "Upload a report from Spotify, Apple, YouTube or DistroKid.", color: "#ffd84a", go: go("numbers") });
      if (!Object.values(pr.links || {}).some(Boolean)) sug.push({ tag: "Connect", title: "Add your artist links", why: "Instagram, TikTok, YouTube, Spotify.", color: "#ff7ad9", go: go("connect") });
      sug.push({ tag: "Audience", title: "Import your mailing list", why: "See where your people are.", color: "#6aa8ff", go: go("audience") });
      v.suggest = sug;

      // connections: links you type, not fake toggles
      v.socials = SOCIALS.map((o) => { const val = (pr.links || {})[o[3]] || ""; const on = !!val; const mine = ownLink(val, o[5]); return { name: o[1], on, dot: on ? o[2] : "#3a4654", line: on ? o[2] : "#1d2630", fg: on ? o[2] : "#93a0ab", val, state: on ? (mine ? "Link saved (not a login)" : "Link saved, but it isn't a " + o[1] + " address") : "Not connected. Paste your profile link.", edit: (e: any) => this.setLink(o[3], e.target.value), open: () => openSite(mine || o[4]), openLabel: mine ? "Open your page" : "Open " + o[1] }; });
      const dUrl = S.distro ? SITES[S.distro] : ""; v.distroUrl = dUrl || ""; v.openDistro = () => dUrl && openSite(dUrl); v.openDistroLabel = S.distro ? "Open " + S.distro : "";
      const using = (m: any) => ({ ...m, label: m.on ? "Using" : "I use this" });
      const site = (m: any) => ({ ...m, open: () => openSite(SITES[m.name] || "") });
      v.apps = (v.apps || []).filter((m: any) => SITES[m.name]).map(using).map(site); v.partners = (v.partners || []).filter((m: any) => SITES[m.name]).map(using).map(site);

      // audience: honest empty state until a list is imported
      const A = ST.aud; v.hasAud = !!A; v.noAud = !A;
      v.audStats = A ? [{ k: "Members", v: compact(A.total), note: "in " + A.file }, { k: "Places", v: String(Object.keys(A.countries || {}).length || "—"), note: "countries or cities in your file" }] : [{ k: "Members", v: "0", note: "no list imported yet" }];
      const ac = Object.entries(A?.countries || {}).sort((a: any, b: any) => b[1] - a[1]).slice(0, 6) as [string, number][];
      v.cities = ac.map(([name, n]) => ({ name, n, w: Math.round(n / ac[0][1] * 100) + "%" }));
      v.ages = []; v.sourcesIn = []; v.faces = [];
      v.audImport = () => this.importStats("aud"); v.audClear = () => this.clearStats("aud");
      v.vStats = v.audStats;
      const sel = (d: any) => ({ ...d, btn: "Copy message", btnBg: "#e9edf0", btnLine: "#e9edf0", line: "#1d2630", approve: () => this.copy(String(d.body).replace(" [link]", "")) });
      v.drafts = (v.drafts || []).map(sel); v.vdrafts = (v.vdrafts || []).map(sel);

      // make the video: real files
      const ready = !!(cur && cur.id && cur.status === "ready");
      const base = ready ? "/api/songs/" + cur.id + "/file/" : "";
      v.haveFiles = ready; v.noFiles = !ready;
      v.editorFiles = ready ? [["Lyrics with timing", "lyrics.srt", "Captions for any editor"], ["Beat markers", "beats.csv", "Every beat and bar, for your timeline"], ["Blender beat script", "blender_beats.py", "Open in Blender to lay markers on the timeline"], ["Song map, readable", "songmap.md", "Sections, tempo, key and lyrics in one page"], ["Song map, data", "songmap.json", "Everything Doorman measured"], ["Shot list and plan", "plan.txt", "Your vision and one shot block per section"]].map((f) => ({ title: f[0], note: f[2], href: base + f[1] })) : [];
      v.draftWhere = "Files for your editor";

      // release: plan file and pitch text, nothing sent
      const hasLu = !!(cur?.loudness && cur.loudness.integrated_lufs != null);
      v.streamTag = hasLu ? cur.loudness.integrated_lufs + " LUFS" : "—";
      v.streamNote = hasLu ? "Streaming services level songs to about -14 LUFS. Yours measures " + cur.loudness.integrated_lufs + " LUFS with a peak of " + cur.loudness.sample_peak_db + " dB." : "Add and read a song to see how loud it is.";
      v.sendBlocked = !S.distro || !ready; v.sent = false;
      v.sendNote = !ready ? "Add and read a song first." : S.distro ? "Saves a plan with your date and steps for " + S.distro + ". Nothing is sent for you." : "Pick a distributor first.";
      v.sendRelease = () => { if (ready) this.download(base + "plan.txt?date=" + encodeURIComponent(S.relDate || "") + "&distro=" + encodeURIComponent(S.distro || "")); };
      v.pitched = !!S.pitched; v.pitchLabel = S.pitched ? "Copied" : "Copy pitch text"; v.pitchBg = S.pitched ? v.hue : "#e9edf0"; v.pitchLine = S.pitched ? v.hue : "#e9edf0";
      v.pitch = async () => { if (!ready) return; const t = await fetch(base + "pitch.txt").then((x) => x.text()); await this.copy(t); super.setState({ pitched: true }); };
      v.clipsOut = (v.clipsOut || []).map((c: any) => ({ ...c, where: "you cut it in your editor", label: c.on ? "Done" : "Mark done" }));
      const fri: any[] = []; const d0 = new Date(); d0.setDate(d0.getDate() + ((5 - d0.getDay() + 7) % 7 || 7) + 14);
      for (let i = 0; i < 6; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i * 7); fri.push(d); }
      const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      v.relDates = fri.map((d) => { const lab = MN[d.getMonth()] + " " + d.getDate(); const on = S.relDate === lab; return { date: lab, tag: "Friday", on, fg: "#7dffb0", line: on ? "#ffd84a" : "#1d2630", bg: on ? "#1d1a0d" : "#0a0d11", pick: () => this.setState({ relDate: lab }) }; });
      v.copyMsg = R.msg || "";

      // film numbers: only what a YouTube report holds
      const yt = ST.yt; v.fstats = [{ k: "Views", v: yt ? compact(yt.total) : "—", note: yt ? "from " + yt.file : "upload a YouTube report in Numbers" }];
      v.fbyPlat = v.byService; v.ret = [];
      const vi = cur?.videoInfo; const sh2 = cur?.shots || [];
      // format preview: real measurements only, blank until a file is read
      const dly = (i: number) => (i * 0.08).toFixed(2) + "s";
      if (FILM.includes(S.size)) {
        if (vi && sh2.length) {
          const mm = Math.max(...sh2.map((x: any) => x.motion || 0), 1e-9);
          v.fmtTag = fmt(vi.duration); v.fmtStats = [{ k: "Runtime", v: fmt(vi.duration) }, { k: "Shots", v: String(sh2.length) }, { k: "Format", v: vi.width + "x" + vi.height }];
          v.fmtSegs = sh2.map((x: any, i: number) => ({ n: String(x.id), h: Math.max(8, Math.round((x.motion || 0) / mm * 100)) + "%", f: Math.max(0.2, x.end - x.start), d: dly(i) })); v.fmtChartName = "Motion in each shot";
        } else { v.fmtTag = "waiting for your footage"; v.fmtStats = [{ k: "Runtime", v: "—" }, { k: "Shots", v: "—" }, { k: "Format", v: "—" }]; v.fmtSegs = []; v.fmtChartName = "Appears when your footage is read"; }
      } else if (!(an && cur?.status === "ready")) { v.fmtTag = "waiting for your song"; v.fmtStats = [{ k: "Length", v: "—" }, { k: "Tempo", v: "—" }, { k: "Release", v: S.size }]; v.fmtSegs = []; v.fmtChartName = "Appears when your song is read"; }
      else { v.fmtTag = fmt(an.duration); v.fmtChartName = "Energy by section"; const sc = an.sections || []; const me = Math.max(...sc.map((x: any) => x.energy), 1e-9); v.fmtSegs = sc.map((x: any, i: number) => ({ n: String(i + 1), h: Math.max(8, Math.round(x.energy / me * 100)) + "%", f: Math.max(0.2, x.end - x.start), d: dly(i) })); }
      v.fmtWill = FILM.includes(S.size) ? ["Measure your footage: length, shots, brightness and motion", "Help you write down what the film is about", "Give you a release plan and a place to import your numbers"] : ["Measure your song: tempo, key, sections and loudness", "Read the lyrics and let you fix them", "Build a shot list, editor files and a release plan"];
      // film idea: facts from the footage, the story in the artist's own words
      if (FILM.includes(S.size) && vi) {
        v.ffacts = [{ k: "Runtime", v: fmt(vi.duration) }, { k: "Format", v: vi.width + "x" + vi.height + " · " + Math.round(vi.fps) + " fps" }, { k: "Shots", v: String(sh2.length) }, { k: "Resolution", v: vi.height >= 2000 || vi.width >= 3800 ? "4K" : Math.max(vi.width, vi.height) + " px" }];
        const palette = ["#f5c242", "#ffb454", "#ff8a50", "#c9a0ff", "#ff6b61", "#6aa8ff", "#7dffb0", "#ff7ad9", "#5ef0c1"];
        v.scenes = sh2.map((x: any, i: number) => ({ name: "Shot " + x.id, w: ((x.end - x.start) / vi.duration * 100).toFixed(2) + "%", bg: palette[i % 9] }));
      } else if (FILM.includes(S.size)) { v.ffacts = [{ k: "Runtime", v: "—" }, { k: "Shots", v: "—" }]; v.scenes = []; }
      const story = (S.fstory ?? cur?.meaning?.text ?? "") as string;
      v.fStoryVal = story; v.onFStory = (e: any) => { this.setState({ fstory: e.target.value }); if (cur) cur.meaning = { text: e.target.value, status: "unconfirmed" }; super.setState({ fok: "none" }); };
      v.fRight = () => { if (!story.trim()) return; if (cur) cur.meaning = { text: story, status: "confirmed" }; this.setState({ fok: "ok" }); this.saveProject(); };
      v.fConfirmLabel = S.fok === "ok" ? "Confirmed" : "Confirm";
      v.fIdeaBlocked = S.fok !== "ok";
      v.modes = (v.modes || []).map((m: any, i: number) => ({ ...m, body: i === 0 ? "Use the files below in a simple editor like CapCut." : "Use the files below in DaVinci Resolve, Premiere, Final Cut or Blender." }));
      v.projects = R.list.map((q: any) => ({ name: q.name, kind: q.format, where: q.label, total: q.pct + "%", unit: "done", color: HUES[q.format] || "#ff453a", spark: spark(2) }));
      v.noticed = clist.length ? ["Most of the listening in your reports is in " + clist[0][0] + ".", ...(tot ? ["Your reports add up to " + compact(tot) + " plays and views."] : [])] : ["Upload a report in Numbers and Doorman will point out what is working."];
      return v;
    }
  };
}
