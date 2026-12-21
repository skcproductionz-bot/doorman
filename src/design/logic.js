// Ported unchanged from the Doorman UI design (Main.dc.html). DCLogic is supplied by runtime.tsx.
export default function makeComponent(DCLogic) {

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      screen: 'add', unlocked: 0, size: 'Single', added: false, adv: false, read: 'none',
      v: { pace: '', trans: '', palette: '', mood: '', ai: '', source: '' },
      gear: {}, budget: '', clips: false, partners: {}, over: {},
      edit: 'online', platform: 'Mac or Windows', apps: {}, draft: false,
      distro: '', sent: false, pitched: false, outs: {},
      tick: 0, cel: 0, celT: '', celS: '', area: 'home', pf: 'All', relDate: '', prompt: 0, pic: false, bio: '', pname: 'Your name', roles: {}, socials: {}, boost: {}, track: 1, audName: 'Fans', tone: 'Friendly', appr: {}, feeds: {}, kind: 'music', fok: 'none', goals: {}, picks: {}, mk: {}, subm: {}, viewName: 'Viewers', vAppr: {}
    };
  }

  renderVals() {
    const S = this.state;
    const set = (p) => this.setState(('screen' in p || 'area' in p) ? { ...p, tick: (S.tick || 0) + 1 } : p);
    const adv = S.adv;
    const fmt = (sec) => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    const compact = (n) => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n);
    const chip = (on, h) => ({ on, bg: on ? '#171d25' : '#0d1014', fg: on ? '#ffffff' : '#c9d1d8', line: on ? h : '#2f3b47' });

    const musicSteps = [['add', 'Add music', 'Your song or songs', '#ff453a'], ['song', 'Your song', 'Check what Doorman found', '#8fe6ff'], ['vision', 'Your vision', 'Tell Doorman what you want', '#c9a0ff'], ['footage', 'Footage', 'Your clips or a shoot guide', '#ffb454'], ['plan', 'Shot plan', 'Review the plan', '#7dffb0'], ['make', 'Make the video', 'Draft it your way', '#ff7ad9'], ['release', 'Release', 'Send it out', '#ffd84a'], ['audience', 'Your audience', 'Tell them it is here', '#6aa8ff'], ['numbers', 'Your numbers', 'Streams and listeners', '#5ef0c1']];
    const filmSteps = [['add', 'Add your film', 'Your film or episodes', '#ffb454'], ['fidea', 'Your film', 'Check what Doorman found', '#f5c242'], ['fgoals', 'Your goals', 'Tell Doorman what you want', '#ff8a50'], ['fwhere', 'Where to show it', 'Best places for your goals', '#c9a0ff'], ['fmarket', 'Marketing', 'Trailer, poster and plan', '#7dffb0'], ['frelease', 'Release', 'Submit and publish', '#6aa8ff'], ['fviewers', 'Your viewers', 'Tell them it is here', '#ff7ad9'], ['fnumbers', 'Your numbers', 'Views and watch time', '#5ef0c1']];
    const steps = S.kind === 'film' ? filmSteps : musicSteps;
    const NS = steps.length;
    const cur = steps.findIndex((s) => s[0] === S.screen);
    const fmtHues = { 'Single': '#ff453a', 'EP': '#ff8a3d', 'Album': '#ff5ea8', 'Short film': '#ffb454', 'Feature': '#f5c242', 'Web series': '#4ad6ff', 'Documentary': '#7dffb0' };
    const area = S.area, inProject = area === 'project';
    const scr = inProject ? S.screen : '__none';
    const areaHues = { home: '#8fe6ff', projects: '#ff8a3d', audience: '#6aa8ff', numbers: '#5ef0c1', connect: '#ffd84a', profile: '#c9a0ff' };
    const hue = !inProject ? areaHues[area] : (cur === 0 ? (fmtHues[S.size] || steps[0][3]) : steps[cur][3]);
    const navItems = steps.map((s, i) => {
      const locked = i > S.unlocked, on = i === cur, done = i < S.unlocked && !on;
      return { label: s[1], sub: locked ? 'Locked' : (done ? 'Done' : (on ? 'You are here' : 'Ready')), locked, current: on ? 'page' : 'false',
        mark: done ? 'ok' : String(i + 1), bg: on ? '#171d25' : 'transparent', line: on ? s[3] : 'transparent',
        fg: locked ? '#6b7783' : (on ? '#ffffff' : '#c9d1d8'),
        ring: on ? s[3] : (done ? s[3] : '#2f3b47'), ringBg: done ? s[3] : 'transparent', ringFg: done ? '#07080a' : (on ? s[3] : '#93a0ab'),
        pick: () => { if (!locked) set({ screen: s[0] }); } };
    });
    const go = (i) => set({ screen: steps[i][0], unlocked: Math.max(S.unlocked, i) });
    const progressPct = Math.round((S.unlocked + 1) / NS * 100);
    

    const eqBars = (n, seed) => Array.from({ length: n }, (_, i) => ({ d: (-((i * 0.37 + seed) % 1.4)).toFixed(2) + 's', du: (0.7 + ((i * 7 + seed * 3) % 9) / 10).toFixed(2) + 's' }));
    const isFilm = S.kind === 'film';
    const kindItems = [['music', 'Music'], ['film', 'Film or series']].map((k) => ({ label: k[1], ...chip(S.kind === k[0], hue), pick: () => set({ kind: k[0], size: k[0] === 'film' ? 'Short film' : 'Single', unlocked: 0, screen: 'add', added: false, track: 1 }) }));
    const sizeItems = (isFilm ? ['Short film', 'Feature', 'Web series', 'Documentary'] : ['Single', 'EP', 'Album']).map((z) => ({ label: z, ...chip(S.size === z, hue), pick: () => set({ size: z, added: false, track: 1 }) }));

    // song
    const TOTAL = 252;
    const secDefs = [['Intro', 0, 24], ['Groove', 24, 64], ['Drop', 64, 104], ['Breakdown', 104, 160], ['Drop 2', 160, 220], ['Outro', 220, 252]];
    const sections = secDefs.map((s) => ({ name: s[0], t: fmt(s[1]), w: ((s[2] - s[1]) / TOTAL * 100).toFixed(2) + '%', fg: s[0] === 'Breakdown' ? '#8fe6ff' : '#93a0ab', line: s[0] === 'Breakdown' ? '#8fe6ff' : '#2f3b47' }));
    const base = { Intro: 0.3, Groove: 0.55, Drop: 0.9, Breakdown: 0.25, 'Drop 2': 0.95, Outro: 0.35 };
    const bars = [];
    for (let i = 0; i < 72; i++) {
      const sec = (i + 0.5) / 72 * TOTAL;
      const sd = secDefs.find((s) => sec >= s[1] && sec < s[2]) || secDefs[5];
      const h = base[sd[0]] * (0.72 + 0.28 * Math.abs(Math.sin(i * 1.7)));
      bars.push({ h: Math.round(h * 100) + '%', c: sd[0] === 'Breakdown' ? '#8fe6ff' : (sd[0].indexOf('Drop') === 0 ? '#ff6b61' : '#3a4654') });
    }
    const facts = [{ k: 'Length', v: '4:12' }, { k: 'Tempo', v: '124 BPM' }, { k: 'Breakdown', v: '1:44-2:40' }, { k: 'Sections', v: '6' }];
    if (adv) { facts.push({ k: 'Key', v: 'A minor' }); facts.push({ k: 'Loudness', v: '-12.8 LUFS' }); }
    const vibes = ['Dance', 'Confident', 'Late night', 'Driving'];
    const lyrics = [[26, 'Sample line from the first verse'], [38, 'Another sample line, a question to the listener'], [64, 'The hook arrives here, short and easy to repeat'], [78, 'The hook repeats once more'], [112, 'A quiet line in the middle of the song'], [168, 'The hook returns for the last push']].map((l) => ({ t: fmt(l[0]), text: l[1] }));
    const readOk = S.read === 'ok', readNo = S.read === 'no';

    // vision
    const groupDefs = [
      ['pace', 'How fast should it feel?', ['Slow and cinematic', 'Medium', 'Super fast cuts']],
      ['trans', 'Transitions', ['Clean cuts', 'Whip pans and match cuts', 'Glitchy and wild', 'Surprise me']],
      ['mood', 'Mood', ['Dark', 'Warm', 'Dreamy', 'High energy', 'Raw and real']],
      ['palette', 'Colors', ['Black and neon', 'Warm film tones', 'Black and white', 'Bright and colorful', 'Let Doorman suggest']],
      ['ai', 'How much AI in the video?', ['None', 'A little (up to 10%)', 'Some (up to 20%)', 'A lot']],
      ['source', 'Where will the footage come from?', ['My own clips', 'I need ideas for what to shoot', 'Make it with AI']]
    ];
    const groups = groupDefs.map((g) => ({ title: g[1], opts: g[2].map((o) => ({ label: o, ...chip(S.v[g[0]] === o, hue), pick: () => set({ v: { ...S.v, [g[0]]: o } }) })) }));
    const missing = groupDefs.filter((g) => !S.v[g[0]]).length;
    const palMap = { 'Black and neon': ['#ff2bd6', '#2bf3ff', '#7a5cff'], 'Warm film tones': ['#ffb36b', '#d4572a', '#ffd9a0'], 'Black and white': ['#ffffff', '#7a7a7a', '#bdbdbd'], 'Bright and colorful': ['#ffd84a', '#4ad6ff', '#ff6bd6'] };
    const orbs = palMap[S.v.palette] || ['#c9a0ff', '#8fe6ff', '#ff7ad9'];

    // footage
    const src = S.v.source;
    const srcOwn = src === 'My own clips', srcGuide = src === 'I need ideas for what to shoot', srcAi = src === 'Make it with AI';
    const footageIntro = srcOwn ? 'Add the clips you already have. Doorman matches them to your song.' : (srcGuide ? 'Tell Doorman what you have, and it will suggest what to shoot.' : 'Choose who makes the video. You stay in control of the look.');
    const fcols = ['#16323a', '#2a1f3a', '#3a2a16', '#163a2a', '#3a1626', '#1f2a3a'];
    const fr = Array.from({ length: 12 }, (_, i) => ({ bg: 'linear-gradient(135deg,' + fcols[i % 6] + ',#0a0c0f)' }));
    const frames = fr.concat(fr);
    const gear = ['Phone', 'Mirrorless or DSLR camera', '360 camera', 'Drone', 'Nothing yet'].map((o) => ({ label: o, ...chip(!!S.gear[o], hue), pick: () => set({ gear: { ...S.gear, [o]: !S.gear[o] } }) }));
    const budgets = ['Free', 'Under $100', '$100 to $500', 'Over $500'].map((o) => ({ label: o, ...chip(S.budget === o, hue), pick: () => set({ budget: o }) }));
    const guideReady = Object.keys(S.gear).some((k) => S.gear[k]) && !!S.budget;
    const shootList = [['Wide shot of the place where the song lives', 'easy'], ['Close-ups of hands, faces or objects that fit the mood', 'easy'], ['One moving shot while walking or riding', 'medium'], ['A shot made for the breakdown: slow, quiet, simple', 'medium'], ['A closing shot that ends the story', 'easy']].map((s) => ({ text: s[0], tag: s[1] }));
    const partners = [['Higgsfield', 'Cinematic AI video'], ['Runway', 'AI video and effects'], ['Other providers', 'Add the one you prefer']].map((p) => { const on = !!S.partners[p[0]]; return { name: p[0], note: p[1], on, label: on ? 'Connected' : 'Connect', bg: on ? hue : '#141a21', fg: on ? '#07080a' : '#e9edf0', line: on ? hue : '#2f3b47', pick: () => set({ partners: { ...S.partners, [p[0]]: !on } }) }; });
    const partnerOn = Object.keys(S.partners).some((k) => S.partners[k]);
    const cover = [['Intro', 'Covered'], ['Groove', 'Covered'], ['Drop', 'Covered'], ['Breakdown', 'Needs footage'], ['Drop 2', 'Covered'], ['Outro', 'Covered']].map((c) => ({ name: c[0], note: c[1], fg: c[1] === 'Covered' ? '#8fe6ff' : '#ff8a80' }));
    const footBlocked = srcOwn ? !S.clips : (srcGuide ? !guideReady : !partnerOn);

    // plan
    const limitMap = { 'None': 0, 'A little (up to 10%)': 10, 'Some (up to 20%)': 20, 'A lot': 60 };
    const limitPct = limitMap[S.v.ai] ?? 20;
    const shotDefs = [[1, 0, 24, 'Opening wide shot that sets the place', false, ''], [2, 24, 64, 'Close-ups that match the groove', false, ''], [3, 64, 104, 'The first drop: fast, bright, full of movement', false, ''], [4, 104, 120, 'A shot that could not be filmed, made for the breakdown', true, 'Subject: the main place. Action: slowly dissolves into light. Camera: slow push in. Length: 16s. Exclude: text.'], [5, 120, 160, 'Quiet, slow moments in the breakdown', false, ''], [6, 160, 176, 'The build into the last drop', true, 'Subject: lights switching on in a wave. Camera: static wide. Length: 16s. Exclude: people, text.'], [7, 176, 220, 'The last drop at full energy', false, ''], [8, 220, 252, 'A closing shot that ends the story', false, '']];
    let totalSecs = 0, aiSecs = 0;
    const shots = shotDefs.map((d) => {
      const dur = d[2] - d[1]; totalSecs += dur;
      let t = srcAi ? 'AI' : ((d[4] && S.v.ai !== 'None') ? 'AI' : 'REAL');
      if (S.over[d[0]]) t = S.over[d[0]];
      const ai = t === 'AI'; if (ai) aiSecs += dur;
      const needs = ai && !d[4];
      return { t: fmt(d[1]) + '-' + fmt(d[2]), action: d[3], type: t,
        note: ai ? (needs ? 'Add a reason for using AI here.' : 'Why AI: this cannot be filmed.') : (srcGuide ? 'To shoot' : 'From your footage'),
        noteFg: needs ? '#ff8a80' : '#93a0ab', line: needs ? '#4a2320' : '#1d2630', showPrompt: adv && ai && d[5] !== '', prompt: d[5],
        chipBg: ai ? '#2a1114' : '#10262d', chipFg: ai ? '#ff8a80' : '#8fe6ff', chipLine: ai ? '#ff453a' : '#8fe6ff',
        flip: () => set({ over: { ...S.over, [d[0]]: ai ? 'REAL' : 'AI' } }) };
    });
    const aiPctN = Math.round(aiSecs / totalSecs * 100);
    const over = aiPctN > limitPct;
    const CIRC = 314.16;
    const ringDash = (Math.min(aiPctN, 100) / 100 * CIRC).toFixed(1) + ' ' + CIRC;
    const visionSummary = [S.v.pace, S.v.mood, S.v.palette].filter((x) => x).join(', ').toLowerCase();

    // make
    const modes = [['online', 'Quick edit online', 'Trims, cuts, captions and sizes, done for you in the browser.', 'Best for most people'], ['apps', 'Edit in my own apps', 'Doorman builds the project inside your editing and 3D apps.', 'For pros who want full control']].map((m) => { const on = S.edit === m[0]; return { title: m[1], body: m[2], tag: m[3], tagFg: on ? hue : '#93a0ab', line: on ? hue : '#1d2630', bg: on ? 'linear-gradient(160deg,#171d25,#0d1014)' : 'linear-gradient(160deg,#10151b,#0a0d11)', pick: () => set({ edit: m[0] }) }; });
    const editApps = S.edit === 'apps';
    const platforms = ['Mac or Windows', 'Phone'].map((o) => ({ label: o, ...chip(S.platform === o, hue), pick: () => set({ platform: o }) }));
    const appDefs = S.platform === 'Phone' ? [['CapCut', 'Editing'], ['LumaFusion', 'Editing'], ['iMovie', 'Editing'], ['Instagram', 'Posting']] : [['Premiere Pro', 'Editing'], ['DaVinci Resolve', 'Editing and color'], ['After Effects', 'Motion graphics'], ['Photoshop', 'Artwork and stills'], ['Blender', '3D'], ['Houdini', '3D and effects'], ['Cinema 4D', '3D'], ['ZBrush', '3D sculpting']];
    const apps = appDefs.map((a) => { const on = !!S.apps[a[0]]; return { name: a[0], use: a[1], on, label: on ? 'Connected' : 'Connect', bg: on ? '#16202a' : '#0a0c0f', line: on ? hue : '#1d2630', btnBg: on ? hue : '#141a21', btnFg: on ? '#07080a' : '#e9edf0', btnLine: on ? hue : '#2f3b47', pick: () => set({ apps: { ...S.apps, [a[0]]: !on } }) }; });
    const firstApp = editApps ? appDefs.map((a) => a[0]).find((n) => S.apps[n]) : null;
    const draftWhere = firstApp ? 'Cut in ' + firstApp : 'Edited online by Doorman';

    // release
    const distros = ['DistroKid', 'TuneCore', 'CD Baby', 'Other'].map((o) => ({ label: o, ...chip(S.distro === o, hue), pick: () => set({ distro: o, sent: false }) }));
    const sendBlocked = !S.distro || S.sent;
    const clipsOut = [['Teaser', '0:20'], ['Short 1: the hook', '0:15'], ['Short 2: behind the scenes', '0:20'], ['Short 3: the breakdown', '0:12']].map((c) => { const on = !!S.outs[c[0]]; return { name: c[0], len: c[1], where: firstApp ? 'cut in ' + firstApp : 'cut online', on, label: on ? 'Approved' : 'Approve', line: on ? hue : '#1d2630', btnBg: on ? hue : '#141a21', btnFg: on ? '#07080a' : '#e9edf0', btnLine: on ? hue : '#2f3b47', pick: () => set({ outs: { ...S.outs, [c[0]]: !on } }) }; });

    // audience
    const aud = (S.audName || '').trim() || 'Fans';
    const audStats = [{ k: 'Members', v: '412', note: 'signed up' }, { k: 'Invites sent', v: '187', note: 'by members' }, { k: 'Cities', v: '23', note: 'across 6 countries' }, { k: 'Early listeners', v: '296', note: 'asked to hear it first' }];
    const cities = [['Los Angeles', 142], ['New York', 58], ['Mumbai', 47], ['London', 36], ['Toronto', 29]].map((c) => ({ name: c[0], n: c[1], w: Math.round(c[1] / 142 * 100) + '%' }));
    const ages = [['Under 18', 6], ['18 to 24', 44], ['25 to 34', 33], ['35 and over', 17]].map((a) => ({ name: a[0], n: a[1], w: Math.round(a[1] / 44 * 100) + '%' }));
    const sourcesIn = [['Instagram', 48], ['Invites', 27], ['Live shows', 15], ['Other', 10]].map((a) => ({ name: a[0], n: a[1] }));
    const faceC = ['#ff8a80', '#8fe6ff', '#c9a0ff', '#ffb454', '#7dffb0', '#ff7ad9', '#6aa8ff'];
    const faces = 'ABCDEFG'.split('').map((ch, i) => ({ ch, bg: faceC[i], d: (-i * 0.5) + 's' }));
    const tones = ['Friendly', 'Hype', 'Minimal'].map((o) => ({ label: o, ...chip(S.tone === o, hue), pick: () => set({ tone: o }) }));
    const toneText = { Friendly: 'Hey, my new song is out today. I made it for you, and I hope it gets you moving.', Hype: 'It is HERE. New song, out now. Turn it up and tell me where you played it.', Minimal: 'New song. Out now.' }[S.tone];
    const drafts = [['e', 'Email to your ' + aud.toLowerCase(), 'Email'], ['d', 'Direct message', 'Instagram · you send each one'], ['p', 'Post', 'Instagram and TikTok']].map((d) => { const on = !!S.appr[d[0]]; return { title: d[1], channel: d[2], body: toneText + ' [link]', on, line: on ? hue : '#1d2630', btn: on ? 'Approved' : 'Approve', btnBg: on ? hue : '#e9edf0', btnLine: on ? hue : '#e9edf0', approve: () => set({ appr: { ...S.appr, [d[0]]: !on } }) }; });

    // numbers (demo)
    const feedDefs = [['sp', 'Spotify for Artists', 'Streams, listeners, saves', '#1ed760', [30, 34, 33, 38, 41, 44, 40, 47, 52, 55, 51, 58, 63, 66], 48210], ['am', 'Apple Music for Artists', 'Plays, Shazams', '#ff5e7d', [8, 9, 9, 10, 11, 11, 10, 12, 13, 14, 13, 15, 16, 17], 12980], ['yt', 'YouTube Studio', 'Views, watch time', '#ff453a', [14, 15, 18, 17, 19, 22, 21, 24, 26, 25, 28, 30, 33, 35], 21640], ['dk', 'DistroKid', 'Other stores and earnings', '#8fe6ff', [5, 5, 6, 6, 7, 7, 7, 8, 8, 9, 9, 9, 10, 11], 7320]];
    const feeds = feedDefs.map((f) => { const on = !!S.feeds[f[0]]; return { name: f[1], note: f[2], on, dot: on ? f[3] : '#3a4654', cls: on ? 'pulse' : '', line: on ? f[3] : '#1d2630', fg: on ? f[3] : '#93a0ab', state: on ? 'Connected' : 'Tap to connect', pick: () => set({ feeds: { ...S.feeds, [f[0]]: !on } }) }; });
    const onFeeds = feedDefs.filter((f) => S.feeds[f[0]]);
    const hasFeeds = onFeeds.length > 0;
    const series = Array.from({ length: 14 }, (_, i) => onFeeds.reduce((a, f) => a + f[5][i], 0));
    const maxS = Math.max(1, ...series);
    const dayBars = series.map((v, i) => ({ h: Math.round(v / maxS * 100) + '%', d: (i * 0.05).toFixed(2) + 's' }));
    const total = onFeeds.reduce((a, f) => a + f[6], 0);
    const first = series.slice(0, 7).reduce((a, b) => a + b, 0), last = series.slice(7).reduce((a, b) => a + b, 0);
    const trend = hasFeeds ? (last >= first ? '+' : '') + Math.round((last - first) / Math.max(first, 1) * 100) + '% vs the week before' : '';
    const byService = onFeeds.map((f) => ({ name: f[1].split(' ')[0] === 'Apple' ? 'Apple Music' : (f[1].split(' ')[0] === 'Spotify' ? 'Spotify' : (f[1].split(' ')[0] === 'YouTube' ? 'YouTube' : 'Other stores')), n: compact(f[6]), w: Math.round(f[6] / 48210 * 100) + '%', color: f[3] }));
    const countries = [['United States', 41], ['India', 14], ['United Kingdom', 9], ['Canada', 7], ['Germany', 5]].map((c) => ({ name: c[0], n: c[1], w: Math.round(c[1] / 41 * 100) + '%' }));
    const demo = [['Women', 46], ['Men', 51], ['Other', 3], ['18 to 24', 44], ['25 to 34', 33], ['35 and over', 17]].map((c) => ({ name: c[0], n: c[1], w: c[1] + '%' }));


    // ---- format-specific design ----
    let sceneDefsOver = null;
    const SZ = S.size;
    const fmtData = {
      'Single': { title: 'Your single', tag: '1 song', stats: [['Length', '4:12'], ['Tempo', '124 BPM'], ['Release', 'Single']], chart: 'Energy through the song', segs: [['Intro', .3, 1], ['Groove', .55, 1.4], ['Drop', .9, 1.4], ['Break', .25, 1.6], ['Drop 2', .95, 1.6], ['Outro', .35, 1]], will: ['Read the lyrics and work out what the song is about', 'Plan one video and three short clips', 'Build the release and pitch plan for one song'], drop: 'Drop your song here', ticker: ['SINGLE', 'ONE SONG', 'ONE VIDEO', 'THREE SHORTS', 'ONE PITCH'], sub: 'One song. Doorman gets it ready, one step at a time.' },
      'EP': { title: 'Your EP', tag: '4 songs · 14:20', stats: [['Tracks', '4'], ['Runtime', '14:20'], ['Lead single', 'Track 2']], chart: 'Energy by track', segs: [['Track 1', .55, 1], ['Track 2', .9, 1], ['Track 3', .7, 1], ['Track 4', .4, 1]], will: ['Pick the lead single and the order', 'Give the whole EP one look across all four songs', 'Plan a single-by-single rollout, then the full EP'], drop: 'Drop your 3 to 6 songs here', ticker: ['EP', 'LEAD SINGLE', 'ONE LOOK', 'ROLLOUT', 'FOUR STORIES'], sub: 'A small set of songs. Doorman finds the thread that ties them together.' },
      'Album': { title: 'Your album', tag: '10 songs · 38:05', stats: [['Tracks', '10'], ['Runtime', '38:05'], ['Singles', '3']], chart: 'The album arc', segs: [['1', .5, 1], ['2', .7, 1], ['3', .85, 1], ['4', .45, 1], ['5', .6, 1], ['6', .95, 1], ['7', .5, 1], ['8', .35, 1], ['9', .8, 1], ['10', .3, 1]], will: ['Shape the album arc: where it peaks and where it rests', 'Choose three singles and the order they come out', 'Plan a visual world and a rollout over many weeks'], drop: 'Drop the whole album here', ticker: ['ALBUM', 'THE ARC', 'THREE SINGLES', 'ONE WORLD', 'LISTENING PARTY'], sub: 'A full body of work. Doorman maps the arc and plans the rollout.' },
      'Short film': { title: 'Your short film', tag: '12:40', stats: [['Runtime', '12:40'], ['Festival length', 'Fits most'], ['Scenes', '9']], chart: 'Story shape', segs: [['Setup', .3, 1], ['Rising', .6, 1.2], ['Climax', 1, 1], ['End', .35, .8]], will: ['Find the story and the theme', 'Plan festivals first, then online', 'Cut a trailer under 60 seconds'], drop: 'Drop your short film here', ticker: ['SHORT FILM', 'FESTIVALS FIRST', 'TRAILER', 'POSTER', 'PREMIERE'], sub: 'One short film. Doorman plans where it plays and how it gets seen.' },
      'Feature': { title: 'Your feature', tag: '1:34:20', stats: [['Runtime', '1:34:20'], ['Acts', '3'], ['Scenes', '62']], chart: 'Tension across the film', segs: [['Act I', .35, 1], ['Act II A', .6, 1], ['Midpoint', .8, .5], ['Act II B', .75, 1], ['Act III', 1, 1]], will: ['Map the three acts and the big turns', 'Plan a festival run, sales and streaming', 'Build a trailer, poster set and press kit'], drop: 'Drop your feature here', ticker: ['FEATURE', 'THREE ACTS', 'FESTIVAL RUN', 'SALES', 'PRESS KIT'], sub: 'A full-length film. Doorman plans the festival run, sales and release.' },
      'Web series': { title: 'Your series', tag: 'Season 1 · 6 episodes', stats: [['Episodes', '6'], ['Average length', '28 min'], ['Cliffhangers', '5']], chart: 'Likely viewers by episode', segs: [['E1', 1, 1], ['E2', .8, 1], ['E3', .72, 1], ['E4', .7, 1], ['E5', .78, 1], ['E6', .85, 1]], will: ['Set the episode order and a weekly schedule', 'Make a season trailer and one clip for each episode', 'Set up a channel or playlist so people binge'], drop: 'Drop your episodes here', ticker: ['WEB SERIES', 'SEASON 1', 'WEEKLY DROP', 'CLIFFHANGERS', 'BINGE'], sub: 'Episodes that keep people coming back. Doorman plans the schedule and the hooks.' },
      'Documentary': { title: 'Your documentary', tag: '58:10', stats: [['Interviews', '6'], ['Archive clips', '14'], ['B-roll', '38']], chart: 'What the film is made of', segs: [['Interviews', .9, 1.4], ['Archive', .55, 1], ['B-roll', 1, 2], ['Narration', .4, .8]], will: ['Find the argument and the main voices', 'Check what rights each archive clip needs', 'Plan festivals, broadcasters and an impact campaign'], drop: 'Drop your film, interviews and archive here', ticker: ['DOCUMENTARY', 'THE ARGUMENT', 'ARCHIVE RIGHTS', 'BROADCASTERS', 'IMPACT'], sub: 'A true story. Doorman checks the facts, the rights and where it should be seen.' }
    };
    const FD = fmtData[SZ] || fmtData['Single'];
    const fmtStats = FD.stats.map((x) => ({ k: x[0], v: x[1] }));
    const fmtSegs = FD.segs.map((x, i) => ({ n: x[0], h: Math.round(x[1] * 100) + '%', f: x[2], d: (i * 0.08).toFixed(2) + 's' }));
    const tickWords = FD.ticker.concat(FD.ticker).concat(FD.ticker).concat(FD.ticker);
    const nTracks = { 'EP': 4, 'Album': 10 }[SZ] || 1;
    const trackChips = Array.from({ length: nTracks }, (_, i) => ({ label: 'Track ' + (i + 1), ...chip(S.track === i + 1, hue), pick: () => set({ track: i + 1 }) }));
    const songTitle = nTracks > 1 ? 'Track ' + S.track + ' of ' + nTracks : 'Your song';
    // film step data by format
    if (isFilm) {
      const sd = { 'Feature': [['Opening image', 60], ['Setup', 120], ['Inciting event', 60], ['Debate', 140], ['Midpoint', 100], ['Pressure', 150], ['All is lost', 90], ['Finale', 160], ['Closing image', 50]], 'Web series': [['Ep 1', 100], ['Ep 2', 100], ['Ep 3', 100], ['Ep 4', 100], ['Ep 5', 100], ['Ep 6', 100]], 'Documentary': [['Cold open', 60], ['Voice 1', 140], ['Archive', 100], ['Voice 2', 140], ['Turning point', 90], ['Evidence', 120], ['Voice 3', 110], ['Close', 60]] }[SZ];
      if (sd) { const tot = sd.reduce((a, b) => a + b[1], 0); const cols = ['#f5c242', '#ffb454', '#ff8a50', '#c9a0ff', '#ff6b61', '#6aa8ff', '#7dffb0', '#ff7ad9', '#5ef0c1']; sceneDefsOver = sd.map((x, i) => ({ name: x[0], w: (x[1] / tot * 100).toFixed(2) + '%', bg: cols[i % 9] })); }
    }
    const rtMap = { 'Feature': '1:34:20', 'Web series': '6 × 28:00', 'Documentary': '58:10' };

    // ---- profile ----
    const initials = ((S.pname || '').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2) || 'YN').toUpperCase();
    const avBg = S.pic ? 'linear-gradient(135deg,#ff7ad9,#8fe6ff 60%,#ffd84a)' : 'linear-gradient(135deg,#2f3b47,#93a0ab)';
    const roleList = ['Artist', 'Producer', 'Filmmaker', 'Writer', 'Student'];
    const roles = roleList.map((r) => ({ label: r, ...chip(!!S.roles[r], hue), pick: () => set({ roles: { ...S.roles, [r]: !S.roles[r] } }) }));
    const socDefs = [['ig', 'Instagram', '#ff7ad9', 12400], ['tt', 'TikTok', '#8fe6ff', 8900], ['yt', 'YouTube', '#ff453a', 5300], ['sp', 'Spotify', '#1ed760', 3100], ['am', 'Apple Music', '#ff5e7d', 900], ['x', 'X', '#e9edf0', 2200]];
    const socials = socDefs.map((o) => { const on = !!S.socials[o[0]]; return { name: o[1], on, color: o[2], dot: on ? o[2] : '#3a4654', cls: on ? 'pulse' : '', line: on ? o[2] : '#1d2630', fg: on ? o[2] : '#93a0ab', count: on ? compact(o[3]) : '—', state: on ? 'Connected · followers' : 'Tap to connect', pick: () => set({ socials: { ...S.socials, [o[0]]: !on } }) }; });
    const socOn = socDefs.filter((o) => S.socials[o[0]]);
    const followers = socOn.reduce((a, o) => a + o[3], 0);
    const bioOk = (S.bio || '').trim().length >= 40;
    const bDefs = [['pic', 'Add a profile photo', 6, 'auto'], ['bio', 'Write a bio, at least 40 characters', 8, 'auto'], ['soc3', 'Connect 3 or more accounts', 12, 'auto'], ['claim', 'Claim your artist pages on Spotify and Apple Music', 10], ['pitch', 'Pitch your newest release to playlist editors', 12], ['weekly', 'Post a short clip every week (Doorman drafts them)', 14], ['collab', 'Collab match: creators with a similar audience', 10], ['link', 'Make a link-in-bio page', 8], ['kit', 'Build your press kit page', 10], ['seo', 'Show up when people search your name', 10]];
    const isDone = (b) => b[0] === 'pic' ? S.pic : (b[0] === 'bio' ? bioOk : (b[0] === 'soc3' ? socOn.length >= 3 : !!S.boost[b[0]]));
    const boosts = bDefs.map((b) => { const d = isDone(b); const auto = b[3] === 'auto'; return { title: b[1], pts: '+' + b[2], done: d, line: d ? '#7dffb0' : '#1d2630', bg: d ? '#7dffb0' : '#141a21', fg: d ? '#07080a' : '#e9edf0', label: d ? 'Done' : (auto ? (b[0] === 'pic' ? 'Add photo' : 'Do above') : 'Do it'), pick: () => { if (b[0] === 'pic') set({ pic: !S.pic }); else if (!auto) set({ boost: { ...S.boost, [b[0]]: !S.boost[b[0]] } }); } }; });
    const score = Math.min(100, 10 + Math.round(bDefs.reduce((a, b) => a + (isDone(b) ? b[2] : 0), 0) * 0.9));
    const scoreNote = score < 35 ? 'A fresh start. Finish a few boosts below and this climbs fast.' : (score < 70 ? 'Getting there. People who connect accounts and post weekly get found the most.' : 'Strong. Keep posting and pitching and this stays high.');
    const sparkOf = (seed, up) => Array.from({ length: 12 }, (_, i) => ({ h: Math.round(30 + 60 * ((Math.sin(i * 1.3 + seed) + 1) / 2) * (0.5 + (up ? i / 24 : 0.2))) + '%', d: (i * 0.05).toFixed(2) + 's' }));
    const projects = [['Sample track', 'Single', 'Spotify, Apple, YouTube', '48.2K', 'streams', '#ff453a', 1], ['Midnight Tapes', 'EP', 'Spotify, Apple', '31.2K', 'streams', '#ff8a3d', 2], ['Sample film', 'Short film', 'YouTube, Vimeo', '24.8K', 'views', '#ffb454', 3], ['Untitled', 'Documentary', 'Festivals, YouTube', '9.7K', 'views', '#7dffb0', 4]].map((x) => ({ name: x[0], kind: x[1], where: x[2], total: x[3], unit: x[4], color: x[5], spark: sparkOf(x[6], true) }));
    const pStats = [{ k: 'Plays and views', v: '113.9K', note: 'all projects, demo' }, { k: 'Followers', v: followers ? compact(followers) : '—', note: socOn.length ? 'across ' + socOn.length + ' accounts' : 'connect an account' }, { k: 'Monthly listeners', v: '14.2K', note: 'demo' }, { k: 'Projects', v: '4', note: 'released' }];
    const meta = [{ k: 'Joined', v: 'Dec 2026' }, { k: 'Based in', v: 'Los Angeles (sample)' }, { k: 'Works in', v: Object.keys(S.roles).filter((r) => S.roles[r]).join(', ') || 'pick a role above' }, { k: 'Top genre', v: 'Dance (sample)' }];
    const noticed = ['Your best day to post is Thursday evening. Posts then get about twice the plays (sample).', 'Your newest release grows fastest in Los Angeles and Mumbai.', 'Listeners aged 18 to 24 save your songs most. Short clips reach them best.', 'Creators with a similar audience to yours are ready for a collab (sample).'];
    const roleN = Object.keys(S.roles).filter((r) => S.roles[r]).length;

    // film
    const fFrames = Array.from({ length: 12 }, (_, i) => ({ bg: 'linear-gradient(135deg,' + ['#3a2a16', '#2a1f3a', '#16323a', '#3a1626', '#163a2a', '#1f2a3a'][i % 6] + ',#0a0c0f)' }));
    const ffacts = [{ k: 'Runtime', v: rtMap[SZ] || '12:40' }, { k: 'Format', v: '2.39:1 · 24 fps' }, { k: 'Scenes', v: '9' }, { k: 'Resolution', v: '4K' }];
    if (adv) { ffacts.push({ k: 'Audio', v: '-23 LUFS' }); ffacts.push({ k: 'Color', v: 'Rec.709' }); }
    const sceneDefs = [['Cold open', 50], ['Meet the lead', 90], ['The problem', 100], ['Turning point', 80], ['The chase', 120], ['Quiet scene', 70], ['Reveal', 90], ['Climax', 110], ['Ending', 50]];
    const scenes0 = sceneDefs.map((x, i) => ({ name: x[0], w: (x[1] / 760 * 100).toFixed(2) + '%', bg: ['#f5c242', '#ffb454', '#ff8a50', '#c9a0ff', '#ff6b61', '#6aa8ff', '#7dffb0', '#ff7ad9', '#5ef0c1'][i] }));
    const scenes = sceneDefsOver || scenes0;
    const fOk = S.fok === 'ok', fNo = S.fok === 'no';
    const fgDefs = [['goal', 'What do you want most?', ['Be seen by as many people as possible', 'Win festivals and awards', 'Get a distribution deal or sell it', 'Build a fan base', 'Make money directly']], ['budget', 'What can you spend on marketing?', ['Free', 'Under $500', '$500 to $5,000', 'Over $5,000']], ['area', 'Where is your audience?', ['Worldwide', 'My country', 'Not sure']], ['access', 'Should people pay to watch?', ['Free for everyone', 'Pay to watch', 'Both, one after the other']]];
    const fgroups = fgDefs.map((g) => ({ title: g[1], opts: g[2].map((o) => ({ label: o, ...chip(S.goals[g[0]] === o, hue), pick: () => set({ goals: { ...S.goals, [g[0]]: o } }) })) }));
    const fMissing = fgDefs.filter((g) => !S.goals[g[0]]).length;
    const gKey = { 'Be seen by as many people as possible': 'reach', 'Win festivals and awards': 'prestige', 'Get a distribution deal or sell it': 'deal', 'Build a fan base': 'fan', 'Make money directly': 'money' }[S.goals.goal] || 'reach';
    const access = S.goals.access || '';
    const pDefs = [['yt', 'YouTube', 'Free streaming', { reach: 5, prestige: 1, deal: 1, fan: 4, money: 2 }, 'Biggest free audience and easy to share. Ad income needs eligibility, and an online release can affect festival eligibility.'], ['vm', 'Vimeo', 'Free or pay to watch', { reach: 2, prestige: 2, deal: 1, fan: 2, money: 4 }, 'A clean home for films, and you can charge to watch.'], ['fe', 'Film festivals', 'Submissions', { reach: 1, prestige: 5, deal: 4, fan: 2, money: 1 }, 'Best for awards and industry attention. Many festivals want a premiere that has not been online.'], ['st', 'Streaming services', 'Through an aggregator', { reach: 4, prestige: 2, deal: 4, fan: 1, money: 3 }, 'Reaches viewers on big services. Usually needs a distributor or aggregator, and some review time.'], ['ow', 'Your own website', 'Free or pay to watch', { reach: 1, prestige: 1, deal: 1, fan: 5, money: 5 }, 'Full control and your own viewer list. You bring the audience.'], ['so', 'Short clips on social', 'Instagram, TikTok, Shorts', { reach: 5, prestige: 0, deal: 0, fan: 4, money: 0 }, 'The best way to get discovered. Clips point people to the full film.']];
    const pRanked = pDefs.map((p) => { const a = p[3]; let bonus = 0; if (access === 'Pay to watch' && ['vm', 'ow', 'st'].indexOf(p[0]) >= 0) bonus = 2; if (access === 'Free for everyone' && ['yt', 'so'].indexOf(p[0]) >= 0) bonus = 2; if (access.indexOf('Both') === 0) bonus = 1; return { d: p, fit: Math.min(100, Math.round((a[gKey] * 3 + a.reach * 0.6 + bonus) / 20 * 100)) }; }).sort((x, y) => y.fit - x.fit);
    const topIds = pRanked.slice(0, 2).map((x) => x.d[0]);
    const fplats = pRanked.map((x) => { const p = x.d, on = !!S.picks[p[0]]; return { name: p[1], kind: p[2], why: p[4], fit: x.fit + '%', w: x.fit + '%', best: topIds.indexOf(p[0]) >= 0 ? 'Best fit' : '', on, label: on ? 'Selected' : 'Select', line: on ? hue : '#1d2630', btnBg: on ? hue : '#141a21', btnFg: on ? '#07080a' : '#e9edf0', pick: () => set({ picks: { ...S.picks, [p[0]]: !on } }) }; });
    const stratMap = { prestige: ['Festivals first. Submit before anything goes online.', 'Then streaming services through an aggregator.', 'Then free on YouTube or Vimeo once the festival run ends.', 'Short clips on social the whole way.'], deal: ['Festivals and industry screenings first.', 'Approach distributors with your trailer and press kit.', 'Keep the full film off public sites until a deal is decided.', 'Short clips on social the whole way.'], reach: ['Short clips on social to build interest.', 'Full film free on YouTube.', 'Submit to festivals only if they accept online releases.'], fan: ['Open a premiere page on your own site and collect sign-ups.', 'Release there first, then on YouTube.', 'Short clips on social.'], money: ['Pay-to-watch premiere on your site or Vimeo.', 'Then streaming services.', 'Free on YouTube later.'] };
    const strategy = (stratMap[gKey] || stratMap.reach).map((t) => ({ text: t }));
    const pickedIds = pDefs.filter((p) => S.picks[p[0]]).map((p) => p[0]);
    const fGoalsBlocked = fMissing > 0, fWhereBlocked = pickedIds.length === 0;
    const mDefs = [['tr', 'Trailer', '45 seconds, cut from your film', 'linear-gradient(135deg,#3a2a16,#0a0c0f)'], ['po', 'Poster set', 'Vertical, horizontal and square', 'linear-gradient(135deg,#2a1f3a,#0a0c0f)'], ['st', 'Stills', '12 frames picked for press and festivals', 'linear-gradient(135deg,#16323a,#0a0c0f)'], ['pk', 'Press kit', 'Logline, synopsis, credits, photos', 'linear-gradient(135deg,#3a1626,#0a0c0f)'], ['sc', 'Social clips', '6 short clips with captions', 'linear-gradient(135deg,#163a2a,#0a0c0f)'], ['fs', 'Festival one-sheet', 'One page for submissions', 'linear-gradient(135deg,#1f2a3a,#0a0c0f)']];
    const massets = mDefs.map((m) => { const on = !!S.mk[m[0]]; return { name: m[1], note: m[2], bg: m[3], on, label: on ? 'Approved' : 'Approve', line: on ? hue : '#1d2630', btnBg: on ? hue : '#141a21', btnFg: on ? '#07080a' : '#e9edf0', pick: () => set({ mk: { ...S.mk, [m[0]]: !on } }) }; });
    const mplan = [['6 weeks before', 'Lock the trailer and poster'], ['4 weeks before', 'Send the press kit and start the social clips'], ['2 weeks before', 'Open the premiere page and collect sign-ups'], ['Release week', 'Premiere, then message your ' + ((S.viewName || '').trim() || 'Viewers').toLowerCase()], ['After', 'Review views, watch time and where people stopped']].map((r) => ({ when: r[0], text: r[1] }));
    const needMap = { yt: 'Captions, thumbnail, description', vm: 'Captions, poster, price if paid', fe: 'Festival form, screener link, one-sheet', st: 'Delivery files, captions, rating info', ow: 'A page, and payment if paid', so: 'Clips and captions' };
    const frows = pDefs.filter((p) => S.picks[p[0]]).map((p) => { const on = !!S.subm[p[0]]; return { name: p[1], need: needMap[p[0]], on, label: on ? 'Submitted' : 'Submit', line: on ? hue : '#1d2630', btnBg: on ? hue : '#141a21', btnFg: on ? '#07080a' : '#e9edf0', pick: () => set({ subm: { ...S.subm, [p[0]]: !on }, ...(on ? {} : { cel: S.cel + 1, celT: celTitles[S.size] || 'SUBMITTED!', celS: 'Sent to ' + p[1] + '. One step closer.' }) }) }; });
    const fchecks = [{ name: 'Captions', state: 'Ready' }, { name: 'Poster sizes', state: 'Ready' }, { name: 'Details and credits', state: 'Ready' }];
    const vName = (S.viewName || '').trim() || 'Viewers';
    const vStats = [{ k: 'Signed up', v: '268', note: 'want to see it' }, { k: 'Invites sent', v: '94', note: 'by viewers' }, { k: 'Cities', v: '17', note: 'across 5 countries' }, { k: 'Premiere RSVPs', v: '141', note: 'so far' }];
    const vtxt = { Friendly: 'My film is finally out. I would love for you to watch it and tell me what you think.', Hype: 'The film is HERE. Press play, then tell everyone.', Minimal: 'The film is out now.' }[S.tone];
    const vdrafts = [['e', 'Email to your ' + vName.toLowerCase(), 'Email'], ['n', 'Newsletter note', 'Email'], ['p', 'Post', 'Instagram and YouTube community']].map((d) => { const on = !!S.vAppr[d[0]]; return { title: d[1], channel: d[2], body: vtxt + ' [link]', on, line: on ? hue : '#1d2630', btn: on ? 'Approved' : 'Approve', btnBg: on ? hue : '#e9edf0', btnLine: on ? hue : '#e9edf0', approve: () => set({ vAppr: { ...S.vAppr, [d[0]]: !on } }) }; });
    const baseViews = { yt: 18400, vm: 2300, fe: 900, st: 6100, ow: 1400, so: 41200 };
    const pickViews = pDefs.filter((p) => S.picks[p[0]]).map((p) => ({ n: p[1], v: baseViews[p[0]] }));
    const totalViews = pickViews.reduce((a, b) => a + b.v, 0);
    const maxV = Math.max(1, ...pickViews.map((x) => x.v));
    const fbyPlat = pickViews.map((x) => ({ name: x.n, n: compact(x.v), w: Math.round(x.v / maxV * 100) + '%' }));
    const fstats = [{ k: 'Views', v: compact(totalViews), note: 'all platforms' }, { k: 'Watch time', v: compact(Math.round(totalViews * 0.17)) + ' h', note: 'hours' }, { k: 'Finished it', v: '41%', note: 'watched to the end' }, { k: 'New ' + vName.toLowerCase(), v: compact(Math.round(totalViews * 0.012)), note: 'signed up' }];
    const ret = [100, 86, 78, 71, 66, 61, 57, 54, 50, 47, 44, 41].map((v, i) => ({ h: v + '%', m: String(i + 1), d: (i * 0.05).toFixed(2) + 's' }));

    // ---- app shell: home, projects, hubs ----
    const blank = { pace: '', trans: '', palette: '', mood: '', ai: '', source: '' };
    const filmSizes = ['Short film', 'Feature', 'Web series', 'Documentary'];
    const startNew = (size) => set({ area: 'project', kind: filmSizes.indexOf(size) >= 0 ? 'film' : 'music', size, unlocked: 0, screen: 'add', added: false, track: 1, read: 'none', fok: 'none', v: blank });
    const presets = [
      { name: 'Sample single', size: 'Single', status: 'In progress', pct: 33, color: '#ff453a', next: 'Next: lock your vision', total: 'Not out yet', seed: 1, st: { kind: 'music', size: 'Single', added: true, read: 'ok', unlocked: 2, screen: 'vision', v: blank } },
      { name: 'Midnight Tapes', size: 'EP', status: 'Released', pct: 100, color: '#ff8a3d', next: 'Out now. Check how it is doing.', total: '31.2K streams', seed: 2, st: { kind: 'music', size: 'EP', added: true, read: 'ok', unlocked: 8, screen: 'numbers', feeds: { sp: true, yt: true } } },
      { name: 'Sample short', size: 'Short film', status: 'In progress', pct: 50, color: '#ffb454', next: 'Next: choose where to show it', total: 'Not out yet', seed: 3, st: { kind: 'film', size: 'Short film', added: true, fok: 'ok', unlocked: 3, screen: 'fwhere', goals: { goal: 'Win festivals and awards', budget: 'Under $500', area: 'Worldwide', access: 'Free for everyone' } } },
      { name: 'Untitled documentary', size: 'Documentary', status: 'Ideas', pct: 5, color: '#7dffb0', next: 'Add your footage to begin', total: '—', seed: 4, st: { kind: 'film', size: 'Documentary', added: false, unlocked: 0, screen: 'add', fok: 'none' } }
    ];
    const openPreset = (q) => set({ area: 'project', ...q.st });
    const statusFg = { 'In progress': '#ffd84a', 'Released': '#7dffb0', 'Ideas': '#93a0ab' };
    const mkCard = (q) => ({ name: q.name, kind: q.size, status: q.status, statusFg: statusFg[q.status], pct: q.pct + '%', color: q.color, next: q.next, total: q.total, isMusic: q.st.kind === 'music', isFilmP: q.st.kind === 'film', spark: sparkOf(q.seed, true), btn: q.status === 'Released' ? 'See numbers' : (q.status === 'Ideas' ? 'Start' : 'Continue'), open: () => openPreset(q) });
    const pjAll = presets.map(mkCard);
    const pjList = presets.filter((q) => S.pf === 'All' || q.status === S.pf).map(mkCard);
    const pFilter = ['All', 'In progress', 'Released', 'Ideas'].map((f) => ({ label: f, ...chip(S.pf === f, hue), pick: () => set({ pf: f }) }));
    const newTiles = [['Single', 'One song', '#ff453a'], ['EP', 'A few songs', '#ff8a3d'], ['Album', 'A full body of work', '#ff5ea8'], ['Short film', 'Under 40 minutes', '#ffb454'], ['Feature', 'Full length', '#f5c242'], ['Web series', 'Episodes', '#4ad6ff'], ['Documentary', 'A true story', '#7dffb0']].map((t, i) => ({ name: t[0], hint: t[1], color: t[2], d: (-i * 0.4) + 's', pick: () => startNew(t[0]) }));
    const pFirst = presets[0];
    const nextTitle = "Lock the vision for " + pFirst.name;
    const nextWhy = 'Doorman plans nothing until you say what you want. Six quick choices.';
    const nextGo = () => openPreset(pFirst);
    const fname = (S.pname && S.pname !== 'Your name') ? S.pname.trim().split(/\s+/)[0] : '';
    const greet = 'Welcome back' + (fname ? ', ' + fname : '') + '.';
    const homeSub = 'Two projects in progress, one release growing, and a few things worth doing today.';
    const homeStats = [{ k: 'Plays and views', v: '113.9K', note: '+18% this week', color: '#8fe6ff', spark: sparkOf(5, true) }, { k: 'Followers', v: followers ? compact(followers) : '—', note: followers ? 'across ' + socOn.length + ' accounts' : 'connect an account', color: '#ff7ad9', spark: sparkOf(7, true) }, { k: 'Listeners today', v: '1,284', note: '+9% vs yesterday', color: '#7dffb0', spark: sparkOf(9, true) }, { k: 'Visibility score', v: String(score), note: 'out of 100', color: '#c9a0ff', spark: sparkOf(11, true) }];
    const mapPts = [['Los Angeles', 12, 40, '#ff453a', 20], ['New York', 28, 36, '#8fe6ff', 14], ['London', 47, 30, '#ffb454', 12], ['Mumbai', 66, 48, '#c9a0ff', 18], ['Toronto', 26, 32, '#7dffb0', 9], ['Berlin', 51, 30, '#ff7ad9', 9], ['Tokyo', 84, 38, '#6aa8ff', 10], ['Sydney', 88, 76, '#ffd84a', 8], ['Sao Paulo', 34, 68, '#5ef0c1', 10], ['Lagos', 48, 54, '#ff8a80', 8]];
    const mapDots = mapPts.map((d, i) => ({ x: d[1] + '%', y: d[2] + '%', s: d[4] + 'px', c: d[3], d: (-i * 0.35) + 's' }));
    const pulseFeed = [['Mumbai', '12 new listeners', '#c9a0ff'], ['Los Angeles', 'saved Sample single', '#ff453a'], ['London', 'watched 80% of Sample short', '#ffb454'], ['Toronto', 'joined your audience', '#7dffb0'], ['Berlin', 'added Midnight Tapes to a playlist', '#ff7ad9'], ['New York', 'shared your EP', '#8fe6ff']].map((f, i) => ({ who: f[0], what: f[1], c: f[2], d: (i * 0.25) + 's' }));
    const toArea = (a) => () => set({ area: a });
    const suggest = [{ tag: 'Create', title: 'Make a video for Midnight Tapes', why: 'Songs with a video get saved more (sample).', color: '#ff8a3d', go: () => set({ area: 'project', ...presets[1].st, screen: 'release' }) }, { tag: 'Grow', title: 'Pitch your newest release to playlists', why: 'One click, once a release is out.', color: '#7dffb0', go: () => set({ area: 'project', ...presets[1].st, screen: 'release' }) }, { tag: 'Connect', title: 'Connect Spotify for Artists', why: 'See real streams and listeners.', color: '#ffd84a', go: toArea('connect') }, { tag: 'Explore', title: 'Try a short film', why: 'Festivals like films under 15 minutes.', color: '#ffb454', go: () => startNew('Short film') }, { tag: 'Grow', title: 'Add a profile photo (+6 score)', why: 'Profiles with a photo get more follows.', color: '#c9a0ff', go: toArea('profile') }, { tag: 'Audience', title: 'Write to your audience before the next drop', why: 'Warm them up. Doorman drafts it.', color: '#6aa8ff', go: toArea('audience') }];
    const dayN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekDays = dayN.map((d) => { const best = d === 'Fri'; return { n: d, tag: best ? 'best' : '', line: best ? '#7dffb0' : '#1d2630', bg: best ? '#10231a' : '#0a0d11', fg: best ? '#7dffb0' : '#93a0ab' }; });
    const streak = [40, 55, 45, 70, 60, 85, 75, 100].map((v, i) => ({ h: v + '%', c: i >= 3 ? '#ff7ad9' : '#3a2a40', d: (i * 0.07).toFixed(2) + 's' }));
    const prompts = ['Film the place where the song was written, with no music.', 'Post the first lyric you ever wrote for this song.', 'Show the messiest version of your studio.', 'Ask your audience which line is their favorite.'];
    const promptText = prompts[S.prompt % prompts.length];
    const relList = [['Dec 25', 'Holiday, quiet', 0], ['Jan 1', 'Holiday, quiet', 0], ['Jan 8', 'Good', 1], ['Jan 15', 'Best (sample)', 2], ['Jan 22', 'Good', 1], ['Jan 29', 'Good', 1]];
    const relDates = relList.map((d) => { const on = S.relDate === d[0]; const col = d[2] === 2 ? '#7dffb0' : (d[2] === 1 ? '#ffd84a' : '#6b7783'); return { date: d[0], tag: d[1], on, fg: col, line: on ? '#ffd84a' : '#1d2630', bg: on ? '#1d1a0d' : '#0a0d11', pick: () => set({ relDate: d[0] }) }; });
    const relNote = S.relDate ? 'Release date set to ' + S.relDate + '. Doorman will build the plan backward from it and remind you.' : 'No date picked yet. You can decide later.';
    const connCount = Object.keys(S.feeds).filter((k) => S.feeds[k]).length + socOn.length + Object.keys(S.apps).filter((k) => S.apps[k]).length + Object.keys(S.partners).filter((k) => S.partners[k]).length;
    const areaDefs = [['home', 'Home', 'What is new', 'H', '#8fe6ff', ''], ['projects', 'Projects', 'Make and release', 'P', '#ff8a3d', '4'], ['audience', 'Audience', 'Your people', 'A', '#6aa8ff', '412'], ['numbers', 'Numbers', 'Streams and views', 'N', '#5ef0c1', ''], ['connect', 'Connections', 'Accounts and apps', 'C', '#ffd84a', String(connCount)]];
    const areaNav = areaDefs.map((a) => { const on = area === a[0]; return { label: a[1], sub: a[2], ch: a[3], color: a[4], badge: a[5], current: on ? 'page' : 'false', bg: on ? '#171d25' : 'transparent', line: on ? a[4] : 'transparent', dotBg: on ? a[4] : '#141a21', dotFg: on ? '#07080a' : a[4], pick: toArea(a[0]) }; });

    const celTitles = { 'Single': "IT'S OUT!", 'EP': 'THE EP IS OUT!', 'Album': 'THE ALBUM IS OUT!', 'Short film': "THAT'S A WRAP!", 'Feature': 'ROLL CREDITS!', 'Web series': 'SEASON 1 IS GO!', 'Documentary': 'THE TRUTH IS OUT!' };
    const pageLabel = inProject ? (steps[cur] ? steps[cur][1] : '') : (area === 'profile' ? 'Profile' : (areaDefs.find((a) => a[0] === area) || ['', 'Home'])[1]);
    const cfPal = { 'Single': ['#ff453a', '#ff8a3d', '#ffd84a', '#fff', '#ff7ad9', '#ff453a', '#ffb454'], 'EP': ['#ff8a3d', '#ffd84a', '#ff453a', '#fff', '#ffb454', '#ff7ad9', '#ff8a3d'], 'Album': ['#ff5ea8', '#ffd84a', '#8fe6ff', '#fff', '#c9a0ff', '#ff7ad9', '#7dffb0'], 'Short film': ['#ffb454', '#ffd84a', '#fff', '#ffb454', '#e9edf0', '#ffd84a', '#ff8a50'], 'Feature': ['#f5c242', '#fff', '#ffd84a', '#e9edf0', '#f5c242', '#ffb454', '#fff'], 'Web series': ['#4ad6ff', '#7dffb0', '#ffd84a', '#ff7ad9', '#c9a0ff', '#4ad6ff', '#fff'], 'Documentary': ['#7dffb0', '#5ef0c1', '#fff', '#8fe6ff', '#7dffb0', '#ffd84a', '#e9edf0'] };
    const cfCols = cfPal[S.size] || cfPal['Single'];
    const confetti = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 37) % 100) + '%', c: cfCols[i % 7], d: ((i * 53) % 70) / 100 + 's', dx: (((i * 29) % 160) - 80) + 'px', w: (6 + (i % 4) * 3) + 'px' }));

    const wKey = inProject ? ({ 'Single': 'single', 'EP': 'ep', 'Album': 'album', 'Short film': 'short', 'Feature': 'feature', 'Web series': 'series', 'Documentary': 'doc' }[S.size]) : area;
    const themeFlags = {};
    ['single', 'ep', 'album', 'short', 'feature', 'series', 'doc', 'projects', 'audience', 'numbers', 'connect', 'profile'].forEach((k) => { themeFlags['m_' + k] = wKey === k; });
    const celKey = { 'Single': 'single', 'EP': 'ep', 'Album': 'album', 'Short film': 'short', 'Feature': 'feature', 'Web series': 'series', 'Documentary': 'doc' }[S.size] || 'single';
    ['single', 'ep', 'album', 'short', 'feature', 'series', 'doc'].forEach((k) => { themeFlags['c_' + k] = celKey === k; });

    return {
      isFidea: scr === 'fidea', isFgoals: scr === 'fgoals', isFwhere: scr === 'fwhere', isFmarket: scr === 'fmarket', isFrelease: scr === 'frelease', isFviewers: scr === 'fviewers', isFnumbers: scr === 'fnumbers',
      frames: scr === 'fidea' ? fFrames.concat(fFrames) : frames, ffacts, scenes, fthemes: ['Tension', 'Family', 'Escape'], fOk, fNo, fReadLine: fOk ? hue : '#1d2630', fRight: () => set({ fok: 'ok' }), fWrong: () => set({ fok: 'no' }),
      fOkBg: fOk ? hue : '#141a21', fOkFg: fOk ? '#07080a' : '#e9edf0', fOkLine: fOk ? hue : '#2f3b47', fNoBg: fNo ? '#171d25' : '#141a21', fNoLine: fNo ? hue : '#2f3b47', fIdeaBlocked: !fOk, contFidea: () => go(2),
      fgroups, fGoalsBlocked, fGoalsNote: fMissing > 0 ? fMissing + ' question' + (fMissing > 1 ? 's' : '') + ' left.' : 'Ready. You can change this later.', contFgoals: () => go(3),
      goalLine: (S.goals.goal || 'your goal').toLowerCase(), strategy, fplats, fWhereBlocked, fWhereNote: fWhereBlocked ? 'Select at least one place.' : pickedIds.length + ' selected.', contFwhere: () => go(4),
      budgetLine: (S.goals.budget || 'not set').toLowerCase(), massets, mplan, contFmarket: () => go(5), fchecks, frows, contFrelease: () => go(6),
      vTitle: 'Your ' + vName.toLowerCase(), viewName: S.viewName, onViewName: (e) => set({ viewName: e.target.value }), vStats, vdrafts, contFviewers: () => go(7), fstats, ret, fbyPlat,
      hue, projectName: S.added ? ({ 'Single': 'Sample single', 'EP': 'Sample EP', 'Album': 'Sample album', 'Short film': 'Sample short', 'Feature': 'Sample feature', 'Web series': 'Sample series', 'Documentary': 'Sample documentary' }[SZ]) : 'New project', projectLine: S.added ? S.size + ' · not released yet' : 'Nothing added yet',
      stepNo: cur + 1, stepTotal: NS, progressPct, navItems, adv, advLabel: adv ? 'On' : 'Off', advFg: adv ? '#8fe6ff' : '#93a0ab', toggleAdv: () => set({ adv: !adv }),
      devices: ['Mac', 'Windows', 'iPhone', 'Android', 'Web'], noop: () => {},
      isAdd: scr === 'add', isSong: scr === 'song', isVision: scr === 'vision', isFootage: scr === 'footage', isPlan: scr === 'plan',
      isMake: scr === 'make', isRelease: scr === 'release', isAudience: scr === 'audience', isNumbers: scr === 'numbers',
      kindItems, soonItems: ['Podcasts'], isFilm, notFilm: !isFilm,
      hSingle: SZ === 'Single', hEP: SZ === 'EP', hAlbum: SZ === 'Album', hShort: SZ === 'Short film', hFeature: SZ === 'Feature', hSeries: SZ === 'Web series', hDoc: SZ === 'Documentary',
      ticker: tickWords, fmtTitle: FD.title, fmtTag: FD.tag, fmtStats, fmtSegs, fmtChartName: FD.chart, fmtWill: FD.will, songTitle, multiTrack: nTracks > 1, trackChips,
      isProfile: area === 'profile', openProfile: () => set({ area: 'profile' }), profCur: area === 'profile' ? 'page' : 'false', profLine: area === 'profile' ? '#c9a0ff' : '#1d2630', profBg: area === 'profile' ? '#171d25' : '#0d1014', isHome: area === 'home', goHome: () => set({ area: 'home' }), wipeA: S.tick > 0 && S.tick % 2 === 1 && area !== 'home', wipeB: S.tick > 0 && S.tick % 2 === 0 && area !== 'home', homeA: S.tick > 0 && S.tick % 2 === 1 && area === 'home', homeB: S.tick > 0 && S.tick % 2 === 0 && area === 'home', pageLabel, celA: S.cel > 0 && S.cel % 2 === 1, celB: S.cel > 0 && S.cel % 2 === 0, celT: S.celT, celS: S.celS, confetti, ...themeFlags, isProjects: area === 'projects', isAudHub: area === 'audience', isNumHub: area === 'numbers', isConnect: area === 'connect', inProject, notProject: !inProject,
      areaNav, nextTitle, nextWhy, nextBtn: 'Continue', nextGo, newProject: () => startNew('Single'), backToProjects: () => set({ area: 'projects' }), toProjects: () => set({ area: 'projects' }), greet, homeSub, homeStats, mapDots, pulseFeed, suggest, pjAll, pjList, pFilter, newTiles, weekDays, streak, promptText, nextPrompt: () => set({ prompt: S.prompt + 1 }), relDates, relNote, avBg, initials, score, scoreNote,
      pname: S.pname, onPname: (e) => set({ pname: e.target.value }), bio: S.bio, onBio: (e) => set({ bio: e.target.value }), togglePic: () => set({ pic: !S.pic }), picLabel: S.pic ? 'Change photo' : 'Add photo', roles, meta, pStats, socials, projects, boosts, noticed, sizeItems, added: S.added, addLabel: S.added ? 'Replace with another sample' : (isFilm ? 'Try with a sample film' : 'Try with a sample track'), dropTitle: FD.drop, addSub: FD.sub, addedName: isFilm ? (SZ === 'Web series' ? 'Season 1, 6 episodes.mov' : 'Sample film.mov') : (nTracks > 1 ? nTracks + ' sample tracks.wav' : 'Sample track.wav'), addedMeta: FD.tag + ' · added', addSample: () => set({ added: true }), contAdd: () => go(1),
      miniEq: eqBars(10, 1), bigEq: eqBars(26, 2),
      facts, vibes, bars, sections, lyrics, readOk, readNo, songBlocked: !readOk,
      readRight: () => set({ read: 'ok' }), readWrong: () => set({ read: 'no' }), readLine: readOk ? hue : '#1d2630',
      okBg: readOk ? hue : '#141a21', okFg: readOk ? '#07080a' : '#e9edf0', okLine: readOk ? hue : '#2f3b47', noBg: readNo ? '#171d25' : '#141a21', noLine: readNo ? hue : '#2f3b47',
      contSong: () => go(2),
      groups, visionBlocked: missing > 0, visionNote: missing > 0 ? missing + ' question' + (missing > 1 ? 's' : '') + ' left. Doorman plans nothing until you lock this.' : 'Ready. You can change this later.',
      orbA: orbs[0], orbB: orbs[1], orbC: orbs[2], contVision: () => go(3),
      footageIntro, srcOwn, srcGuide, srcAi, frames, clipsIn: S.clips, clipsLabel: S.clips ? 'Add more clips' : 'Add sample clips', addClips: () => set({ clips: true }), cover,
      gear, budgets, guideReady, shootList, partners, useAi: () => set({ v: { ...S.v, source: 'Make it with AI' } }),
      footBlocked, footNote: footBlocked ? (srcOwn ? 'Add your clips to continue.' : (srcGuide ? 'Answer both questions to continue.' : 'Connect a provider to continue.')) : 'Ready for the plan.', contFootage: () => go(4),
      shots, totalSecs, aiPct: aiPctN, limitPct, ringDash, meterFg: over ? '#ff8a80' : hue, meterLine: over ? '#4a2320' : '#1d2630',
      meterNote: limitPct === 0 ? (over ? 'You chose no AI. Switch these back to REAL.' : 'No AI, as you asked.') : (over ? 'Over your limit. Switch a shot to REAL.' : 'Within your limit.'),
      visionSummary: visionSummary || 'your choices', contPlan: () => go(5),
      modes, editApps, platforms, apps, draftWhere, draftOk: S.draft, draftBtn: S.draft ? 'Draft approved' : 'Approve draft', draftBg: S.draft ? hue : '#e9edf0', draftLine: S.draft ? hue : '#e9edf0', approveDraft: () => set({ draft: !S.draft }), contMake: () => go(6),
      distros, sent: S.sent, sendBlocked, discSpeed: S.sent ? '1.4s' : '6s',
      sendNote: S.sent ? 'Sent to ' + S.distro + '. Opening their page so you can confirm.' : (S.distro ? 'Ready to send to ' + S.distro + '.' : 'Pick a distributor first.'), sendRelease: () => set({ sent: true, cel: S.cel + 1, celT: celTitles[S.size] || "IT'S OUT!", celS: 'Sent to ' + S.distro + '. Go tell the world.' }),
      pitched: S.pitched, pitch: () => set({ pitched: !S.pitched, ...(S.pitched ? {} : { cel: S.cel + 1, celT: 'PITCH SENT!', celS: 'Fingers crossed. Doorman will tell you what happens.' }) }), pitchLabel: S.pitched ? 'Pitch sent' : 'Send pitch', pitchBg: S.pitched ? hue : '#e9edf0', pitchLine: S.pitched ? hue : '#e9edf0',
      clipsOut, contRelease: () => go(7),
      audName: S.audName, audTitle: 'Your ' + aud.toLowerCase(), onName: (e) => set({ audName: e.target.value }), audStats, cities, ages, sourcesIn, faces, tones, drafts, contAudience: () => go(8),
      feeds, hasFeeds, noFeeds: !hasFeeds, dayBars, totalStreams: compact(total), trend, listeners: compact(Math.round(total * 0.38)), saves: compact(Math.round(total * 0.07)), byService, countries, demo
    };
  }
}

return Component;
}
