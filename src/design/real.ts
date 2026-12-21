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
const j = (url: string, init?: RequestInit) => fetch(url, init).then((r) => r.json());
const put = (url: string, body: unknown) => fetch(url, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

export default function extend(C: any) {
  return class R extends C {
    real: any = { list: [], cur: null, profile: null, err: "" };
    _pt: any = null; _jt: any = null; _poll: any = null;
    constructor(p: any) { super(p); this.boot(); }

    async boot() {
      try {
        const [pr, li] = await Promise.all([j("/api/profile"), j("/api/projects")]);
        this.real.list = li; this.applyProfile(pr);
      } catch (e) { this.real.err = String(e); }
      this._n?.();
    }
    applyProfile(pr: any) {
      this.real.profile = pr;
      const roles: Record<string, boolean> = {}; (pr.roles || []).forEach((r: string) => (roles[r] = true));
      this.state = { ...this.state, pname: pr.name || "Your name", bio: pr.bio || "", pcity: pr.city || "", roles, pic: !!pr.avatar };
    }
    async refreshList() { try { this.real.list = await j("/api/projects"); this._n?.(); } catch { /* offline */ } }

    setState(p: any) {
      const patch = typeof p === "function" ? p(this.state) : p;
      super.setState(patch);
      if ("pname" in patch || "bio" in patch || "roles" in patch || "pcity" in patch) this.saveProfile();
      if (this.real.cur?.id && ["screen", "unlocked", "read", "v", "over", "size", "kind", "edit"].some((k) => k in patch)) this.saveProject();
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

    saveProject() {
      const cur = this.real.cur; if (!cur?.id) return; clearTimeout(this._jt);
      this._jt = setTimeout(() => {
        const S = this.state;
        put("/api/songs/" + cur.id, { lines: cur.lines, meaning: cur.meaning, vision: S.v, ui: { screen: S.screen, unlocked: S.unlocked, read: S.read, over: S.over, edit: S.edit } }).then(() => this.refreshList());
      }, 600);
    }
    async load(id: string, restore = false) {
      const d = await j("/api/songs/" + id); this.real.cur = d;
      if (restore) {
        const ui = d.ui || {};
        super.setState({ area: "project", kind: FILM.includes(d.format) ? "film" : "music", size: d.format || "Single", added: true, screen: ui.screen || "add", unlocked: ui.unlocked || 0, read: d.meaning?.status === "confirmed" ? "ok" : "none", v: { ...BLANK, ...(d.vision || {}) }, over: ui.over || {}, edit: ui.edit || "online", clips: d.video?.status === "ready", tick: (this.state.tick || 0) + 1 });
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
      if (v.areaNav) v.areaNav = v.areaNav.map((n: any) => (n.label === "Projects" ? { ...n, badge: String(R.list.length) } : n));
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
      return v;
    }
  };
}
