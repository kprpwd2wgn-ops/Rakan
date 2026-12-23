/* روبو يشرح العلوم — the program. The lessons are in BOOK (from src/science/content/*.txt).
   Robo explains in Arabic in Brian's recorded voice (en-US-BrianMultilingualNeural speaking Saudi Arabic), the voice she
   chose on 18 Dec 2026 for روبو يشرح We Can! 3 and asked for here too («بنفس كل شيء / الطريقه والصوت العربي وكل شيء»).
   Every clip is in science-3-explain/voices/pack-*.mp3; packs.json says where. No device voice, no music, no games
   (she had them taken out of the English one on 19 Dec 2026). Robo says only explanations: no instructions, no praise. */
'use strict';
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const AD = '٠١٢٣٤٥٦٧٨٩', num = n => String(n).replace(/\d/g, d => AD[d]);
const HAR = /[\u064B-\u0652\u0670]/g, plain = s => String(s == null ? '' : s).replace(HAR, '');

// texts shown on screen only (Robo says only explanations)
const CORE = {
  qc: 'اختر الإجابة الصحيحة', qt: 'صح أم خطأ؟', qp: 'اختر الصورة الصحيحة', qg: 'اختر الكلمة الناقصة',
  qo: 'رتّب الخطوات: اضغطها بالترتيب', qs: 'صنّف: اختر مكان كل واحدة', qm: 'ما معنى هذا المصطلح؟',
  again: 'سؤال أخطأت فيه قبل قليل', revTitle: 'مراجعة أخطائي', chTitle: 'تحدّي الفصل',
};
// how a line looks: without harakat (what is said is fully vowelled)
const seg = text => esc(plain(text));
const R = t => ({ k: 'r', t: String(t).trim() });

/* ---------- the recorded voice, in pack files ---------- */
function fnv(text) { let h = 2166136261; for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
const VO = {
  dir: 'science-3-explain/voices', ctx: null, idx: null, packs: {}, bufs: {}, order: [], src: null, ready: null, tok: 0,
  start() {
    if (this.ready) return this.ready;
    const AC = window.AudioContext || window.webkitAudioContext;
    try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; }
    if (!this.ctx) return this.ready = Promise.resolve();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (location.protocol === 'file:') return this.ready = Promise.resolve();
    // packs.json is asked for afresh each time, and each pack's address carries ?v=<hash of its bytes>, so a phone
    // never plays a pack it kept from before a re-recording against a newer packs.json
    return this.ready = fetch(this.dir + '/packs.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { this.idx = j; }).catch(e => console.warn('voices not loaded', e));
  },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    // a pack is MP3 (it starts with an ID3 tag or a frame); anything else, such as a page sent in its place, is refused
    const mp3 = ab => { const b = new Uint8Array(ab, 0, Math.min(3, ab.byteLength)); return b.length === 3 && ((b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224)); };
    const url = this.dir + '/' + this.idx.packs[name], get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && mp3(ab) ? ab : null).catch(() => null);
    // a host that will not serve an address with ?v= gets the plain address
    return this.packs[name] || (this.packs[name] = get(url).then(ab => ab || (url.includes('?') ? get(url.split('?')[0]) : null)));
  },
  has(t) { return !!(this.idx && this.idx.c['r' + fnv(String(t).trim())]); },
  clip(k) {
    if (this.bufs[k]) return this.bufs[k];
    const e = this.idx && this.idx.c[k];
    if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab ? new Promise(res => {
      try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); }
    }) : null);
    this.bufs[k] = p; this.order.push(k);
    if (this.order.length > 90) delete this.bufs[this.order.shift()];
    return p;
  },
  stop() { this.tok++; if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; } speaking(false); },
  est(x) { return .5 + x.t.length * .07; },
  // one line {k:'r', t, on(seconds)}; a line with no clip (not recorded yet) is silent for about as long as it would take
  async play(x, tok) {
    await this.ready;
    if (tok !== this.tok) return;
    let b = null;
    if (this.ctx && this.idx) b = await this.clip('r' + fnv(x.t));
    if (tok !== this.tok) return;
    speaking(true);
    if (!b) { const d = this.est(x); if (x.on) x.on(d); await wait(d * 1000); return; }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (x.on) x.on(b.duration);
    await new Promise(res => {
      const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination);
      s.onended = () => { if (this.src === s) this.src = null; res(); };
      this.src = s; s.start();
      setTimeout(res, b.duration * 1000 + 300);
    });
  },
  // say a list in order: lines, pauses in ms, or functions to call on the way; resolves true if it was not stopped
  async say(list) {
    this.stop(); const tok = this.tok;
    for (const x of [].concat(list).flat(Infinity)) {
      if (tok !== this.tok) return false;
      if (typeof x === 'number') { speaking(false); await wait(x); continue; }
      if (typeof x === 'function') { x(); continue; }
      if (x && x.t) await this.play(x, tok);
    }
    if (tok !== this.tok) return false;
    speaking(false);
    return true;
  },
};
function speaking(on) { document.querySelectorAll('.cast .robo, .sayc .robo').forEach(el => el.classList.toggle('talk', !!on)); }

// the iPhone silent switch mutes Web Audio: ask for media playback and keep a silent sound playing after the first tap
const UNMUTE = { a: null,
  url() { const sr = 8000, n = sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); },
  go() { try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
    if (document.hidden) return;
    try { if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => {}); } } catch (e) {} },
};
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { UNMUTE.go(); if (VO.ctx && VO.ctx.state === 'suspended') VO.ctx.resume(); }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (UNMUTE.a) { if (document.hidden) UNMUTE.a.pause(); else UNMUTE.go(); } if (document.hidden) VO.stop(); });

// sound effects: short bursts of filtered noise only, never notes or tunes (no music)
const SFX = { noise: null,
  burst(at, dur, type, freq, q, vol, to) { const c = VO.ctx;
    if (!this.noise) { const n = c.createBuffer(1, c.sampleRate * .6 | 0, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(freq, at); f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(at, Math.random() * .3); s.stop(at + dur + .03); },
  play(kind) { if (!ST.set.sfx) return; try { const c = VO.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime + .01, B = this.burst.bind(this);
    switch (kind) {
      case 'tap': B(t, .035, 'bandpass', 1700, 1, .3); break;
      case 'ok': B(t, .045, 'bandpass', 1500, 1.4, .7); B(t + .08, .07, 'bandpass', 2300, 1.4, .6); break;
      case 'no': B(t, .2, 'lowpass', 240, .7, 1.4); break;
      case 'pop': B(t, .08, 'bandpass', 800, 1.6, 1.2); break;
      case 'flip': B(t, .09, 'bandpass', 2600, 1.2, .5, 900); break;
      case 'whoosh': B(t, .4, 'bandpass', 300, 1.2, .8, 2400); break;
      case 'tick': B(t, .03, 'highpass', 3000, 1, .35); break;
      case 'win': for (let k = 0; k < 16; k++) B(t + k * .05 + Math.random() * .03, .05, 'bandpass', 1200 + Math.random() * 1800, 1, .4); break;
    } } catch (e) {} },
};
const sfx = k => SFX.play(k);

// confetti and sparks on the canvas over the page
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const FX = { c: null, x: null, p: [], raf: 0,
  init() { if (this.x) return; this.c = document.getElementById('fx'); if (!this.c) return; this.x = this.c.getContext('2d'); const rs = () => { const d = Math.min(2, window.devicePixelRatio || 1); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.x.setTransform(d, 0, 0, d, 0, 0); }; rs(); addEventListener('resize', rs); },
  confetti() { if (REDUCED || !this.x) return; const cols = ['#ffd95a', '#ff8a80', '#8fe3ff', '#b8f28c', '#c9a8ff', '#ffb86b'];
    for (let i = 0; i < 110; i++) this.p.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .4, vx: (Math.random() - .5) * 160, vy: 80 + Math.random() * 160, g: 120, life: 0, max: 2.6 + Math.random(), r: 4 + Math.random() * 5, col: pick(cols), rot: Math.random() * 6, vr: (Math.random() - .5) * 8 });
    this.run(); },
  burst(x, y) { if (REDUCED || !this.x) return; for (let i = 0; i < 16; i++) { const a = Math.random() * 7, s = 120 + Math.random() * 160; this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 380, life: 0, max: .6 + Math.random() * .4, r: 3 + Math.random() * 3, col: pick(['#ffd95a', '#8fe3ff', '#b8f28c', '#fff']), dot: 1 }); } this.run(); },
  run() { if (this.raf) return; let last = performance.now();
    const step = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; const x = this.x; x.clearRect(0, 0, innerWidth, innerHeight);
      this.p = this.p.filter(q => (q.life += dt) < q.max);
      for (const q of this.p) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.max(0, Math.min(1, (1 - q.life / q.max) * 1.4)); x.fillStyle = q.col;
        if (q.dot) { x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); } else { q.rot += q.vr * dt; x.save(); x.translate(q.x, q.y); x.rotate(q.rot); x.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); x.restore(); } }
      x.globalAlpha = 1; if (this.p.length) this.raf = requestAnimationFrame(step); else { this.raf = 0; x.clearRect(0, 0, innerWidth, innerHeight); } };
    this.raf = requestAnimationFrame(step); },
};
function burstAt(el) { if (!el) return; const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2); }
let toastT = 0;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400); }

/* ---------- progress, kept in this browser ---------- */
const KEY = 'rakan-science3-explain-v1';
const DEF = () => ({ ls: {}, set: { sfx: true, auto: true }, hello: false, miss: {}, won: [], learned: 0, days: {}, tot: { ok: 0, no: 0 } });
let ST = (() => { try { const r = localStorage.getItem(KEY); if (r) { const o = Object.assign(DEF(), JSON.parse(r)); o.set = Object.assign(DEF().set, o.set); return o; } } catch (e) {} return DEF(); })();
function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
const lsOf = id => ST.ls[id] || (ST.ls[id] = { s: 0, d: false, at: 0 });
// minutes of learning per day (local date), for the parents' report; a pause of over two minutes is not counted
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function tick() {
  const now = Date.now();
  if (tick.at && now - tick.at < 120000) { const k = dayKey(); ST.days[k] = (ST.days[k] || 0) + Math.round((now - tick.at) / 1000); }
  tick.at = now;
}
(() => { const old = dayKey(new Date(Date.now() - 60 * 864e5)); Object.keys(ST.days).forEach(k => { if (k < old) delete ST.days[k]; }); })();

/* ---------- the book ---------- */
const UNITS = BOOK.units, TERMS = BOOK.terms;
const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
const uname = u => u.n ? 'الفصل ' + ORD[u.n] : 'أعمل كالعلماء';
// the chapter and its title, once (the start unit's name is its title)
const ufull = u => u.n ? uname(u) + ': ' + plain(u.a) : plain(u.a);
UNITS.forEach(u => {
  u.lessons.forEach(L => { L.u = u; });
  if (u.n > 0) u.lessons.push({ id: `u${u.n}q`, kind: 'quiz', a: CORE.chTitle, page: '', u, scenes: [] });
});
const LESSON = {}; UNITS.forEach(u => u.lessons.forEach(L => { LESSON[L.id] = L; }));
const KIND_ICON = { start: '🔬', lesson: '📘', extra: '🧪', quiz: '🏆' };
const termOf = e => TERMS[plain(e).trim()];
const unitTerms = u => Object.values(TERMS).filter(t => t.u === u.n);
const totalStars = () => Object.values(ST.ls).reduce((a, l) => a + (l.s || 0), 0);
const starRow = (n, max = 3) => `<span class="stars">${Array.from({ length: max }, (_, k) => `<span class="${k < n ? '' : 'off'}">⭐</span>`).join('')}</span>`;
const pages = p => /\d/.test(p || '') ? (/[-،,]/.test(p) ? 'الصفحات ' : 'صفحة ') + num(p) : '';
const allParts = () => UNITS.reduce((a, u) => a + u.lessons.reduce((b, L) => b + (L.parts ? L.parts.length : 0), 0), 0);

/* ---------- screens ---------- */
let SC = { name: '' };
const nav = [];
function go(name, arg, push = true) {
  VO.stop(); GT++; window.onresize = null;
  if (push && SC.name && SC.name !== 'splash') nav.push(SC);
  SC = { name, arg };
  window.scrollTo(0, 0);
  ({ splash, home, unit, map: lessonMap, player, reward, album, terms: termBook, tables: tableList, steps: stepList, exps: expList, end: endScreen, report: reportPage })[name](arg);
}
function back() { VO.stop(); const s = nav.pop(); if (s) go(s.name, s.arg, false); else go('home', null, false); }
const topBar = (title, sub) => `<div class="top"><button class="icon-btn" data-act="back" aria-label="رجوع">➡️</button><h2>${title}${sub ? `<small>${sub}</small>` : ''}</h2><span class="starcount">⭐ ${num(totalStars())}</span></div>`;
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  if (b.dataset.act === 'back') { sfx('tap'); back(); }
});

function splash() {
  app.innerHTML = `<div class="splash">
    <div class="duo">${ROBO()}<span class="orbit" style="top:-4px;right:-40px">🔬</span><span class="orbit" style="top:46px;left:-46px;animation-delay:.6s">🌱</span><span class="orbit" style="bottom:0;right:-48px;animation-delay:1.2s">🌋</span><span class="orbit" style="bottom:30px;left:-34px;animation-delay:1.8s">🦕</span></div>
    <h1>روبو يشرح<span class="sub">العلوم</span></h1>
    <p>كتاب العلوم للصف الثالث، الفصل الدراسي الأول: كل درس، وكل مصطلح، وكل تجربة… بطريقة ممتعة!</p>
    <button class="big-btn" id="start">ابدأ ▶</button>
    <div class="nomusic">🔊 صوت حقيقي بلا موسيقى</div></div>`;
  document.getElementById('start').onclick = () => { UNMUTE.go(); VO.start(); FX.init(); sfx('pop'); go('home'); if (!ST.hello) { ST.hello = true; save(); } };
}

function home() {
  const units = UNITS.map(u => {
    const ls = u.lessons, st = ls.reduce((a, L) => a + lsOf(L.id).s, 0);
    const steps = ls.reduce((a, L) => a + (L.parts ? L.parts.length : 1), 0), done = ls.reduce((a, L) => a + (L.parts ? partsGot(L) : lsOf(L.id).d ? 1 : 0), 0);
    return `<button class="ucard" data-u="${u.n}"><span class="ue" style="background:${u.color}">${u.icon}</span>
      <span class="ut"><div class="un">${esc(u.where)}</div><div class="uar">${seg(u.a)}</div>
      <div class="bar"><i style="width:${Math.round(100 * done / steps)}%"></i></div></span>
      <span class="us">⭐ ${num(st)}</span></button>`;
  }).join('');
  const due = dueMiss().length, all = Object.keys(ST.miss).length;
  const rev = all ? `<button class="revcard${due ? '' : ' wait'}" id="rev"><span class="ue">🔁</span><span class="ut"><b>${CORE.revTitle}</b><small>${due ? 'جاهزة الآن: ' + qCount(due) : 'تعود غدًا: ' + qCount(all)}</small></span><span class="us">${due ? '▶' : '⏳'}</span></button>` : '';
  app.innerHTML = `<div class="hero">${ROBO()}<div><h1>روبو يشرح <b>العلوم</b></h1><p>الصف الثالث · الفصل الدراسي الأول</p></div><span class="starcount" style="margin-inline-start:auto;color:var(--ink)">⭐ ${num(totalStars())}</span></div>
    ${rev}
    <div class="funrow"><button class="fun" data-go="album"><span>🎖️</span><b>ملصقاتي<small>${num(stickerCount())} من ${num(allParts())}</small></b></button></div>
    <div class="units">${units}</div>
    <div class="sec-title">📚 مكتبتي</div>
    <div class="lib">
      <button data-go="terms"><span>📖</span>قاموس العلوم<small>كل مصطلحات الكتاب</small></button>
      <button data-go="tables"><span>📋</span>الجداول<small>المقارنات والتصنيفات</small></button>
      <button data-go="steps"><span>🔄</span>دورات ومراحل<small>دورات الحياة وغيرها</small></button>
      <button data-go="exps"><span>🧪</span>التجارب<small>كل تجارب الكتاب</small></button>
    </div>
    <div class="settings">
      <button class="chip ${ST.set.sfx ? 'on' : ''}" data-set="sfx">🔊 المؤثرات</button>
      <button class="chip ${ST.set.auto ? 'on' : ''}" data-set="auto">▶ تشغيل تلقائي</button>
    </div>
    <button class="repbtn" data-go="report"><span>👪</span><span>تقرير للوالدين<small>أين وصل، ووقت التعلّم، والأسئلة التي تحتاج تركيزًا</small></span></button>`;
  const rb = document.getElementById('rev');
  if (rb) rb.onclick = () => { sfx('tap'); if (dueMiss().length) startReview(); else toast('⏳ أسئلة المراجعة تعود إليك غدًا'); };
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { sfx('tap'); go('unit', UNITS.find(u => u.n === +b.dataset.u)); });
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { sfx('tap'); go(b.dataset.go); });
  app.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; ST.set[k] = !ST.set[k]; save(); b.classList.toggle('on', ST.set[k]); sfx('tap'); });
}

function unit(u) {
  const rows = u.lessons.map(L => {
    const s = lsOf(L.id), n = L.parts ? L.parts.length : 0, dn = n ? partsGot(L) : 0;
    const prog = n ? `<div class="pdots">${L.parts.map((_, i) => `<i class="${partGot(L, i) ? 'on' : ''}"></i>`).join('')}<span>${s.d ? '✔ ' : ''}${num(dn)} من ${num(n)} محطات</span></div>` : '';
    return `<button class="lesson${L.kind === 'quiz' ? ' quiz' : ''}" data-l="${L.id}"><span class="li">${KIND_ICON[L.kind] || '📘'}</span>
      <span class="lt"><div class="lar">${seg(L.a)}</div><div class="lp">${L.kind === 'quiz' ? 'أسئلة من دروس الفصل كلها' : pages(L.page)}</div>${prog}</span>${starRow(s.s)}</button>`;
  }).join('');
  const nt = unitTerms(u).length;
  app.innerHTML = topBar(esc(uname(u))) + `
    <div class="ubanner" style="background:${u.color}"><span class="ue">${u.icon}</span><div><div class="un">${esc(u.where)}</div><div class="uar">${seg(u.a)}</div></div></div>
    ${rows}
    <div class="extras">${nt ? `<button data-x="terms"><span>📖</span>مصطلحات الفصل</button>` : ''}<button data-x="album"><span>🎖️</span>ملصقاتي</button></div>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { sfx('tap'); const L = LESSON[b.dataset.l]; go(L.parts ? 'map' : 'player', L); });
  app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { sfx('tap'); if (b.dataset.x === 'terms') go('terms', u.n); else go('album'); });
  const next = u.lessons.find(L => !lsOf(L.id).d);
  if (VO.idx && next && next.kind !== 'quiz') VO.pack(next.id);
}

/* ---------- the lesson player ---------- */
let P = null;
function player(arg) {
  // arg: {L, si} plays part si of lesson L; a lesson itself is the chapter challenge or the mistakes review
  const L = arg.L || arg, si = arg.L ? arg.si : null, part = si != null ? L.parts[si] : null;
  const review = L.kind === 'review';
  const scenes = part ? L.scenes.slice(part.a, part.b) : L.kind === 'quiz' ? challenge(L.u) : L.scenes;
  P = { L, si, scenes, i: 0, tok: P ? P.tok : 0, ans: {}, auto: ST.set.auto, review, streak: 0 };
  tick.at = 0;
  const label = part ? `🚩 المحطة ${num(si + 1)} من ${num(L.parts.length)} · ${seg(part.t)}` : review ? '🔁 ' + CORE.revTitle : `🏆 ${CORE.chTitle} · ${esc(uname(L.u))}`;
  app.innerHTML = `<div class="player">
    <div class="ptop"><button class="icon-btn" data-act="back" aria-label="خروج">✖️</button><div class="prog" id="prog"><i></i></div><span class="starcount" id="pscore">✔ ${num(0)}</span></div>
    <div class="plabel">${label}</div>
    <div class="stage" id="stage"></div>
    <div class="cast">${ROBO()}<span class="lab">${(L.u && L.u.icon) || '🔬'}</span></div>
    <div class="ctrl">
      <button class="icon-btn" id="bnext" aria-label="التالي">⏭️</button>
      <button class="icon-btn main" id="bplay" aria-label="تشغيل">${P.auto ? '⏸️' : '▶️'}</button>
      <button class="icon-btn" id="bagain" aria-label="أعد">🔁</button>
      <button class="icon-btn" id="bprev" aria-label="السابق">⏮️</button>
    </div></div>`;
  const $ = id => document.getElementById(id);
  $('bnext').onclick = () => { sfx('tap'); step(1); };
  $('bprev').onclick = () => { sfx('tap'); step(-1); };
  $('bagain').onclick = () => { sfx('tap'); show(); };
  $('bplay').onclick = () => { P.auto = !P.auto; ST.set.auto = P.auto; save(); $('bplay').textContent = P.auto ? '⏸️' : '▶️'; if (P.auto) show(); else VO.stop(); };
  $('prog').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); const f = 1 - (e.clientX - r.left) / r.width; P.i = Math.max(0, Math.min(P.scenes.length - 1, Math.floor(f * P.scenes.length))); show(); };
  if (VO.idx) (review ? [...new Set(scenes.map(x => x.from).filter(Boolean))] : L.kind === 'quiz' ? L.u.lessons.filter(x => x.parts).map(x => x.id) : [L.id]).forEach(id => VO.pack(id));
  show();
}
function step(d) {
  if (!P) return;
  const n = P.i + d;
  if (n >= P.scenes.length) return finish();
  P.i = Math.max(0, n); show();
}
function score() { const el = document.getElementById('pscore'); if (el) el.textContent = '✔ ' + num(Object.keys(P.ans).filter(i => P.ans[i] && !P.scenes[i].re).length); }
async function show() {
  if (!P || SC.name !== 'player') return;
  VO.stop();
  const tok = ++P.tok, s = P.scenes[P.i], st = document.getElementById('stage');
  document.querySelector('#prog i').style.width = (100 * (P.i + 1) / P.scenes.length) + '%';
  tick(); save();
  st.innerHTML = '';
  const fn = RUN[s.k === 'q' ? 'q' + s.t : s.k];
  const res = fn ? await fn(st, s, tok) : true;
  if (tok !== P.tok || SC.name !== 'player') return;
  P.ran = tok;                          // the scene has said all it says (tools/science-play.js waits for this)
  if (res === 'wait') return;           // the scene moves on by itself (a button)
  if (P.auto) { await wait(s.k === 'q' ? 1300 : 650); if (tok === P.tok && SC.name === 'player') step(1); }
}
const live = tok => P && tok === P.tok && SC.name === 'player';
function finish() {
  const L = P.L, first = P.scenes.map((s, i) => [s, i]).filter(([s]) => s.k === 'q' && !s.re);   // second tries do not count
  const qs = first.length, ok = first.filter(([, i]) => P.ans[i]).length;
  tick();
  if (P.si != null) {   // a part: keep its answers (the better of two tries), then its sticker: gold when every answer was right
    const sv = lsOf(L.id); sv.p = sv.p || {};
    const r = sv.p[P.si] || (sv.p[P.si] = {});
    if (!r.t || r.qs == null || (qs && ok / qs >= (r.ok || 0) / (r.qs || 1))) { r.ok = ok; r.qs = qs; }
    const gold = qs > 0 && ok === qs;
    r.pg = gold ? 1 : 0; r.t = Date.now(); save();
    return go('reward', { L, si: P.si, ok, qs, gold }, false);
  }
  if (P.review) { save(); return go('end', { L, stars: 0, ok, qs, review: true }, false); }
  const r = qs ? ok / qs : 1, stars = r >= .85 ? 3 : r >= .6 ? 2 : 1;
  const sv = lsOf(L.id); sv.s = Math.max(sv.s, stars); sv.d = true; sv.at = 0; sv.t = Date.now(); sv.q = [ok, qs]; save();
  go('end', { L, stars, ok, qs }, false);
}
function endScreen({ L, stars, ok, qs, review }) {
  if (review) return reviewEnd(ok, qs);
  const u = L.u, i = u.lessons.indexOf(L), nxt = u.lessons[i + 1];
  const stk = L.parts ? `<div class="estk">${L.parts.map((p, k) => `<span class="${partRec(L, k) && partRec(L, k).gold ? 'gold' : ''}">${stickerHTML(p.s)}</span>`).join('')}</div>` : '';
  app.innerHTML = `<div class="stage full"><div class="card endc">
    <div class="duo">${ROBO('yay')}</div>
    <div class="bigstars">${Array.from({ length: 3 }, (_, k) => `<span class="${k < stars ? '' : 'off'}">⭐</span>`).join('')}</div>
    <h2>${stars === 3 ? 'رائع يا بطل!' : stars === 2 ? 'أحسنت!' : 'أنهيت الدرس!'}</h2>
    <div style="font-weight:700;color:var(--soft)">${qs ? `أجبت صحيحًا ${num(ok)} من ${num(qs)}` : ''}</div>${stk}
    <div class="btns">${nxt ? `<button class="big-btn" id="enext">${nxt.kind === 'quiz' ? '🏆 ' + CORE.chTitle : 'الدرس التالي ⬅'}</button>` : ''}
      <button class="small-btn" id="eagain">🔁 أعد ${L.kind === 'quiz' ? 'التحدي' : 'الدرس'}</button><button class="small-btn" id="eunit">📚 دروس الفصل</button></div></div></div>`;
  FX.confetti(); sfx('win');
  const toUnit = () => { nav.length = 0; nav.push({ name: 'home' }, { name: 'unit', arg: u }); };
  if (nxt) document.getElementById('enext').onclick = () => { sfx('tap'); toUnit(); go(nxt.parts ? 'map' : 'player', nxt, false); };
  document.getElementById('eagain').onclick = () => { sfx('tap'); toUnit(); go(L.parts ? 'map' : 'player', L, false); };
  document.getElementById('eunit').onclick = () => { sfx('tap'); nav.length = 0; nav.push({ name: 'home' }); go('unit', u, false); };
}

/* ---------- the scenes ---------- */
const THINK_S = 9;   // seconds to think before the answer shows by itself (when the lesson plays on by itself)
// light one of a list of rows or steps, and bring it into view
function lightUp(els, i, cls = 'on', past) {
  els.forEach((x, k) => { x.classList.toggle(cls, k === i); if (past) x.classList.toggle(past, k < i); });
  if (els[i]) els[i].scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
}
const RUN = {
  async say(st, s) {
    st.innerHTML = `<div class="card sayc">${ROBO()}<div class="bubble">${seg(s.a)}</div></div>`;
    return VO.say(R(s.a));
  },
  async t(st, s, tok) {   // a heading: shown, not said
    st.innerHTML = `<div class="card tcard"><div class="tpic">${pic(s.p || '🔎')}</div><div class="tar">${seg(s.a)}</div></div>`;
    sfx('whoosh');
    await wait(1700);
    return live(tok);
  },
  async v(st, s, tok) {   // a Quran verse: shown with its harakat, never said by the voice
    st.innerHTML = `<div class="card verse"><div class="vtag">قال الله تعالى</div><div class="vtext">﴿ ${esc(s.a)} ﴾</div><div class="vwhere">${esc(s.w)}</div></div>`;
    await wait(6000);
    return live(tok);
  },
  async w(st, s) {
    st.innerHTML = `<div class="card"><span class="ctag">📖 مصطلح علمي</span><div><div class="pic" id="wp">${pic(s.p)}</div></div><div class="wbig" id="ww">${seg(s.e)}</div>
      <div class="mean">${seg(s.a)}</div>${s.x ? `<div class="tip" id="wx" hidden>${seg(s.x)}</div>` : ''}</div>`;
    st.querySelector('#wp').onclick = st.querySelector('#ww').onclick = () => VO.say([R(s.e), 200, R(s.a)]);
    const x = st.querySelector('#wx');
    return VO.say([R(s.e), 250, R(s.a), s.x ? [350, () => { x.hidden = false; }, R(s.x)] : []]);
  },
  async f(st, s) {
    st.innerHTML = `<div class="card"><span class="ctag">💡 معلومة</span><div><div class="pic" id="fp">${pic(s.p)}</div></div><div class="ftext">${seg(s.a)}</div>
      ${s.x ? `<div class="tip note" id="fx2" hidden>${seg(s.x)}</div>` : ''}</div>`;
    st.querySelector('#fp').onclick = () => VO.say(R(s.a));
    const x = st.querySelector('#fx2');
    return VO.say([R(s.a), s.x ? [350, () => { x.hidden = false; }, R(s.x)] : []]);
  },
  async tab(st, s) {
    const h = s.h && s.h.length ? `<div class="thead"><span>${seg(s.h[0])}</span><span>${seg(s.h[1])}</span></div>` : '';
    st.innerHTML = `<div class="card tabc"><h3>📋 ${seg(s.a)}</h3>${h}<div class="grid">${s.rows.map((r, i) => `<div class="row" data-i="${i}"><span class="r1">${seg(r[0])}</span><span class="r2">${seg(r[1])}</span></div>`).join('')}</div></div>`;
    const rows = [...st.querySelectorAll('.row')];
    rows.forEach((el, i) => el.onclick = () => { lightUp(rows, i); VO.say([R(s.rows[i][0]), 150, R(s.rows[i][1])]); });
    const list = [];
    s.rows.forEach((r, i) => list.push(() => lightUp(rows, i), R(r[0]), 150, R(r[1]), 350));
    list.push(() => lightUp(rows, -1));
    return VO.say(list);
  },
  async seq(st, s) {   // steps in order: a life cycle goes round a ring, other steps stand in a line
    const n = s.rows.length, cyc = s.cyc && n >= 3, chip = (r, i, style) => `<button class="sstep" data-i="${i}"${style ? ` style="${style}"` : ''}>${pic(r.p)}<span class="sn">${num(i + 1)}</span></button>`;
    let steps;
    if (cyc) {
      const at = (k, rad) => { const a = (-90 + 360 * k / n) * Math.PI / 180; return `left:${(50 + rad * Math.cos(a)).toFixed(1)}%;top:${(50 + rad * Math.sin(a)).toFixed(1)}%`; };
      const arrows = s.rows.map((_, i) => `<span class="arr" style="${at(i + .5, 40)};transform:rotate(${(-90 + 360 * (i + .5) / n + 90).toFixed(1)}deg)">➜</span>`).join('');
      steps = `<div class="ring"><div class="rc"></div><div class="mid">🔄</div>${arrows}${s.rows.map((r, i) => chip(r, i, at(i, 40))).join('')}</div>`;
    } else steps = `<div class="sline">${s.rows.map((r, i) => (i ? '<span class="sgo">⬅</span>' : '') + chip(r, i)).join('')}</div>`;
    st.innerHTML = `<div class="card seqc"><h3>${cyc ? '🔄' : '👣'} ${seg(s.a)}</h3>${steps}<div class="sbox"><div class="sname" id="sname"></div><div class="stext" id="stext"></div></div></div>`;
    const els = [...st.querySelectorAll('.sstep')], nm = st.querySelector('#sname'), tx = st.querySelector('#stext');
    const lit = i => { els.forEach((x, k) => { x.classList.toggle('on', k === i); x.classList.toggle('past', k < i); }); const r = s.rows[i]; nm.textContent = r ? (r.n ? plain(r.n) : 'المرحلة ' + num(i + 1)) : ''; tx.textContent = r ? plain(r.x) : ''; };
    els.forEach((el, i) => el.onclick = () => { lit(i); VO.say(R(s.rows[i].x)); });
    lit(0);
    const list = [];
    s.rows.forEach((r, i) => list.push(() => lit(i), R(r.x), 400));
    return VO.say(list);
  },
  async exp(st, s) {   // an experiment: its steps one by one; the last row is what it shows
    const last = s.rows.length - 1;
    st.innerHTML = `<div class="card expc"><span class="ctag">🧪 تجربة</span><h3>${seg(s.a)}</h3><div class="esteps">${s.rows.map((r, i) => `<div class="estep${i === last ? ' res' : ''}" data-i="${i}"><span class="epic">${pic(r.p)}</span><span class="etx">${i === last ? '<b>النتيجة: </b>' : `<b class="eno">${num(i + 1)}</b>`}${seg(r.x)}</span></div>`).join('')}</div></div>`;
    const els = [...st.querySelectorAll('.estep')];
    els.forEach((el, i) => el.onclick = () => { lightUp(els, i, 'on', 'seen'); VO.say(R(s.rows[i].x)); });
    const list = [];
    s.rows.forEach((r, i) => list.push(() => lightUp(els, i, 'on', 'seen'), R(r.x), 400));
    list.push(() => els.forEach(x => { x.classList.remove('on'); x.classList.add('seen'); }));
    return VO.say(list);
  },
  async think(st, s, tok) {   // a question to think about; the answer shows after a while, or at a tap, and Robo says it
    st.innerHTML = `<div class="card thinkc"><span class="ctag">🤔 أفكر وأجيب</span><div class="tbig">💭</div><div class="tq">${seg(s.e)}</div>
      <div class="tbar" id="tb"><i></i></div><button class="go-btn" id="tshow">💡 أظهر الجواب</button><div class="tans" id="ta" hidden>${seg(s.a)}</div></div>`;
    const tb = st.querySelector('#tb'), btn = st.querySelector('#tshow'), ta = st.querySelector('#ta');
    return new Promise(res => {
      let shown = false;
      const reveal = () => {
        if (shown || !live(tok)) return; shown = true;
        tb.hidden = true; btn.hidden = true; ta.hidden = false; sfx('flip');
        VO.say(R(s.a)).then(res);
      };
      btn.onclick = () => { sfx('tap'); reveal(); };
      if (P.auto) { const bar = tb.querySelector('i'); bar.style.transition = `width ${THINK_S}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; })); setTimeout(reveal, THINK_S * 1000); }
      else tb.hidden = true;
    });
  },
};

/* ---------- questions ---------- */
function answered(i, ok, el) {
  const s = P.scenes[i]; let learned = false;
  if (!(i in P.ans)) {
    P.ans[i] = ok;
    if (s.k === 'q') {
      if (!s.re) ST.tot[ok ? 'ok' : 'no']++;
      learned = remember(s, ok);
      if (!ok && !s.re) P.scenes.push(Object.assign({}, s, { re: 1 }));   // once more before the end; the review brings it back after
      tick(); save();
    }
  }
  score();
  if (ok) { sfx('ok'); burstAt(el); react('yay'); P.streak = (P.streak || 0) + 1; if (P.streak === 3 || P.streak === 6 || P.streak === 10) toast('🔥 ' + num(P.streak) + ' إجابات صحيحة متتالية!'); }
  else { sfx('no'); react('oops'); P.streak = 0; }
  if (learned) toast('🎉 أتقنته! خرج من قائمة الأخطاء');
  return learned;
}
// after a question: its reason, shown and said by Robo
function reason(st, s, text = s.x) {
  if (!text) return Promise.resolve(true);
  const c = st.querySelector('.card');
  if (c && !c.querySelector('.why')) {
    const d = document.createElement('div'); d.className = 'tip note why'; d.innerHTML = seg(text);
    const fb = c.querySelector('.feedback'); if (fb) fb.after(d); else c.appendChild(d);
  }
  return VO.say([300, R(text)]);
}
// a choice question: options are {h: html, v: value, pic: bool}; ans is the right value
function choices(st, head, body, opts, ans, after, cls = '') {
  return new Promise(resolve => {
    st.innerHTML = `<div class="card qc">${reTag()}<div class="qh">${head}</div>${body}<div class="opts ${cls}">${opts.map((o, i) => `<button class="opt ${o.pic ? 'pico' : ''}" data-i="${i}">${o.h}</button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
    const bs = [...st.querySelectorAll('.opt')]; let done = false;
    bs.forEach((b, i) => b.onclick = () => {
      if (done) return; done = true;
      const ok = opts[i].v === ans, right = bs[opts.findIndex(o => o.v === ans)];
      bs.forEach(x => { if (x !== b && x !== right) x.classList.add('dim'); });
      b.classList.add(ok ? 'ok' : 'no'); right.classList.add('ok');
      answered(P.i, ok, b);
      const fb = st.querySelector('#fb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '✔ إجابة صحيحة' : '✘ الإجابة الصحيحة باللون الأخضر';
      nextBtn(st);
      resolve(after ? after(ok) : true);
    });
  });
}
// a question answered wrong a moment ago, asked again once before the end
const reTag = () => P && P.scenes[P.i] && P.scenes[P.i].re ? `<div class="retag">🔁 ${CORE.again}</div>` : '';
function nextBtn(st) { if (SC.name !== 'player') return; const c = st.querySelector('.card'); if (!c || c.querySelector('.qnext')) return; const b = document.createElement('button'); b.className = 'go-btn qnext'; b.textContent = 'التالي ⬅'; b.onclick = () => { sfx('tap'); step(1); }; c.appendChild(b); }
Object.assign(RUN, {
  async qc(st, s) {   // choose the answer
    const opts = mix([s.ok, ...s.no]).map(v => ({ h: seg(v), v }));
    return choices(st, '🤔 ' + CORE.qc, `<div class="qtext">${seg(s.e)}</div>`, opts, s.ok, () => reason(st, s), 'one');
  },
  async qt(st, s) {   // true or false
    const opts = [{ h: '✔ صح', v: true }, { h: '✘ خطأ', v: false }];
    return choices(st, '❓ ' + CORE.qt, `<div class="qtext">${seg(s.e)}</div>`, opts, s.ok, () => reason(st, s));
  },
  async qp(st, s) {   // choose the picture
    const opts = mix([s.ok, ...s.no]).map(v => ({ h: pic(v), v, pic: true }));
    return choices(st, '🖼️ ' + CORE.qp, `<div class="qtext">${seg(s.e)}</div>`, opts, s.ok, () => reason(st, s), opts.length === 3 ? 'three' : '');
  },
  async qg(st, s) {   // the missing word
    const m = s.e.match(/\[([^\]]+)\]/), ans = m[1];
    const body = `<div class="qgap">${seg(s.e.slice(0, m.index))}<span class="blank" id="bl">؟</span>${seg(s.e.slice(m.index + m[0].length))}</div>`;
    const opts = mix([ans, ...s.no]).map(v => ({ h: seg(v), v }));
    return choices(st, '🧩 ' + CORE.qg, body, opts, ans, () => { st.querySelector('#bl').textContent = plain(ans); return reason(st, s); }, opts.length === 3 ? 'three' : '');
  },
  async qo(st, s) {   // put the steps in order
    return new Promise(resolve => {
      const steps = s.steps; let ord = mix(steps.map((_, i) => i)); if (steps.length > 1 && ord.every((x, i) => x === i)) ord = ord.reverse();
      st.innerHTML = `<div class="card qc">${reTag()}<div class="qh">🔢 ${CORE.qo}</div><div class="qtext">${seg(s.e)}</div><ol class="built" id="built"></ol>
        <div class="tiles">${ord.map(i => `<button class="tile" data-i="${i}">${seg(steps[i])}</button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
      const got = [], B = st.querySelector('#built'), tiles = [...st.querySelectorAll('.tile')];
      let done = false;
      const draw = () => {
        B.innerHTML = got.map((i, k) => `<li data-k="${k}">${seg(steps[i])}</li>`).join('');
        B.querySelectorAll('li').forEach(li => li.onclick = () => { if (done) return; const i = got.splice(+li.dataset.k, 1)[0]; tiles.find(t => +t.dataset.i === i).classList.remove('used'); sfx('tap'); draw(); });
      };
      tiles.forEach(t => t.onclick = () => {
        if (done || t.classList.contains('used')) return;
        t.classList.add('used'); got.push(+t.dataset.i); sfx('tap'); draw();
        if (got.length < steps.length) return;
        done = true;
        const ok = got.every((g, k) => g === k);
        [...B.children].forEach((li, k) => li.classList.add(got[k] === k ? 'ok' : 'no'));
        answered(P.i, ok, B);
        const fb = st.querySelector('#fb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '✔ ترتيب صحيح' : '✘ الترتيب الصحيح:';
        if (!ok) fb.insertAdjacentHTML('afterend', `<div class="rightord">${steps.map((x, k) => `<b>${num(k + 1)}.</b> ${seg(x)}`).join('<br>')}</div>`);
        nextBtn(st);
        resolve(reason(st, s));
      });
    });
  },
  async qs(st, s) {   // sort into two groups, one at a time; a wrong tap puts it, in orange, where it belongs
    const items = mix(s.g.flatMap((g, gi) => g.i.map(t => ({ t, gi }))));
    st.innerHTML = `<div class="card qc">${reTag()}<div class="qh">🧺 ${CORE.qs}</div><div class="qtext">${seg(s.e)}</div><div class="sortnow" id="sn"></div>
      <div class="bins">${s.g.map((g, gi) => `<button class="bin" data-g="${gi}"><b>${seg(g.n)}</b><div class="bitems" id="bi${gi}"></div></button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
    return new Promise(resolve => {
      let k = 0, wrong = 0;
      const sn = st.querySelector('#sn'), bins = [...st.querySelectorAll('.bin')];
      const cur = () => { sn.innerHTML = k < items.length ? `<span class="chipbig">${seg(items[k].t)}</span>` : ''; };
      cur();
      bins.forEach(b => b.onclick = () => {
        if (k >= items.length) return;
        const it = items[k], ok = +b.dataset.g === it.gi;
        if (ok) sfx('pop'); else { wrong++; sfx('no'); b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); }
        st.querySelector('#bi' + it.gi).insertAdjacentHTML('beforeend', `<span class="${ok ? 'ok' : 'no'}">${seg(it.t)}</span>`);
        k++; cur();
        if (k < items.length) return;
        const all = wrong === 0;
        answered(P.i, all, sn);
        const fb = st.querySelector('#fb'); fb.className = 'feedback ' + (all ? 'ok' : 'no');
        fb.textContent = all ? '✔ صنّفتها كلها صحيحًا' : `✘ ${wrong === 1 ? 'خطأ واحد' : wrong === 2 ? 'خطآن' : num(wrong) + ' أخطاء'}، وما أخطأت فيه صار في مكانه باللون البرتقالي`;
        nextBtn(st);
        resolve(true);
      });
    });
  },
  async qm(st, s) {   // what does this term mean (the chapter challenge)
    const t = termOf(s.e);
    if (!t) return true;
    const near = mix(Object.values(TERMS).filter(x => x.u === t.u && plain(x.a) !== plain(t.a))), far = mix(Object.values(TERMS).filter(x => x.u !== t.u && plain(x.a) !== plain(t.a)));
    const opts = mix([t.a, ...near.concat(far).slice(0, 2).map(x => x.a)]).map(v => ({ h: seg(v), v }));
    const body = `<div class="qterm">${t.p ? `<span class="qtp">${pic(t.p)}</span>` : ''}${seg(t.e)}</div>`;
    return choices(st, '📖 ' + CORE.qm, body, opts, t.a, () => { reasonBox(st, plain(t.e) + ': ' + plain(t.a)); return VO.say([300, R(t.e), 200, R(t.a)]); }, 'one');
  },
});
function reasonBox(st, text) { const c = st.querySelector('.card'); if (!c || c.querySelector('.why')) return; const d = document.createElement('div'); d.className = 'tip note why'; d.textContent = text; const fb = c.querySelector('.feedback'); if (fb) fb.after(d); else c.appendChild(d); }
// the chapter challenge: questions from all its lessons, and three «what does it mean» questions on its terms
function challenge(u) {
  const own = u.lessons.filter(L => L.parts).flatMap(L => L.scenes.filter(s => s.k === 'q').map(s => Object.assign({}, s, { from: L.id })));
  const ts = mix(unitTerms(u)).slice(0, 3).map(t => ({ k: 'q', t: 'm', e: t.e, from: t.l }));
  return mix(mix(own).slice(0, 12 - ts.length).concat(ts));
}

/* ---------- library: terms, tables, steps, experiments ---------- */
function termBook(unitN) {
  const withTerms = UNITS.filter(u => unitTerms(u).length);
  const draw = n => {
    const u = UNITS.find(x => x.n === n), ts = unitTerms(u);
    app.innerHTML = topBar('قاموس العلوم', 'اضغط المصطلح لتسمع معناه') + `<div class="tabs">${withTerms.map(x => `<button class="chip ${x.n === n ? 'on' : ''}" data-t="${x.n}">${x.icon} ${x.n ? 'الفصل ' + num(x.n) : 'أعمل كالعلماء'}</button>`).join('')}</div>
      <div class="wgrid">${ts.map((t, i) => `<button class="wt" data-i="${i}"><span class="wp">${pic(t.p)}</span><span class="we">${seg(t.e)}</span><span class="wa">${seg(t.a)}</span></button>`).join('')}</div>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sfx('tap'); VO.stop(); draw(+b.dataset.t); });
    const tiles = [...app.querySelectorAll('.wt')];
    tiles.forEach((b, i) => b.onclick = () => { tiles.forEach(x => x.classList.remove('on')); b.classList.add('on'); VO.say([R(ts[i].e), 200, R(ts[i].a)]); });
    if (VO.idx) [...new Set(ts.map(t => t.l))].forEach(id => VO.pack(id));
  };
  draw(unitN != null && withTerms.some(u => u.n === unitN) ? unitN : withTerms[0].n);
}
function allScenes(k) { const out = []; UNITS.forEach(u => u.lessons.forEach(L => L.scenes.forEach(s => { if (s.k === k) out.push({ s, u, L }); }))); return out; }
function libList(k, title, sub, icon, line) {
  const list = allScenes(k);
  app.innerHTML = topBar(title, sub) + `<div class="list">${list.map((x, i) => `<button class="litem" data-r="${i}"><span class="lpic">${icon(x.s)}</span><span class="lx"><div class="la">${seg(x.s.a)}</div><div class="lb">${line(x.s)}</div></span><span class="lu">${x.u.icon} ${x.u.n ? 'الفصل ' + num(x.u.n) : 'البداية'}</span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sfx('tap'); const x = list[+b.dataset.r]; libScene(k, x.s, x.L); });
}
const tableList = () => libList('tab', 'الجداول', 'كل جداول الكتاب', () => '📋', s => esc(s.rows.slice(0, 3).map(r => plain(r[0])).join(' · ')));
const stepList = () => libList('seq', 'دورات ومراحل', 'دورات الحياة والخطوات بالترتيب', s => pic(s.rows[0].p) || '🔄', s => s.cyc ? '🔄 دورة' : '👣 خطوات');
const expList = () => libList('exp', 'التجارب', 'كل تجارب الكتاب خطوة خطوة', s => pic(s.rows[0].p) || '🧪', s => num(s.rows.length) + ' خطوات');
// one table, steps or experiment on its own page, played once
function libScene(k, s, L) {
  nav.push(SC); SC = { name: 'lib' };
  app.innerHTML = `<div class="top"><button class="icon-btn" id="lb" aria-label="رجوع">➡️</button><h2></h2></div><div class="stage" id="stage"></div><div class="toolbar"><button class="go-btn" id="lagain">🔁 اسمع مرة أخرى</button></div>`;
  const st = document.getElementById('stage'), play = () => RUN[k](st, s, 0);
  document.getElementById('lb').onclick = () => { VO.stop(); const p = nav.pop(); go(p.name, p.arg, false); };
  document.getElementById('lagain').onclick = () => { sfx('tap'); play(); };
  if (VO.idx && L) VO.pack(L.id);
  play();
}

/* ---------- mistakes that come back until they are learned, and the parents' report ---------- */
// Arabic counts: سؤال واحد، سؤالان، ٣ أسئلة، ١١ سؤالًا (and the same for minutes, days and times)
const count3 = (one, two, few, many) => n => n === 1 ? one : n === 2 ? two : num(n) + ' ' + (n <= 10 ? few : many);
const qCount = count3('سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا');
const mCount = count3('دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة');
const dCount = count3('يوم واحد', 'يومان', 'أيام', 'يومًا');
const tCount = count3('مرة واحدة', 'مرتين', 'مرات', 'مرة');
const qkey = q => q.t + '|' + plain(q.e);
const short = t => { const w = plain(t).split(/\s+/); return w.length > 12 ? w.slice(0, 11).join(' ') + '…' : w.join(' '); };
// what a question asked, and its right answer, for the report
function qlabel(q) {
  if (q.t === 'g') return plain(q.e.replace(/\[([^\]]+)\]/, '$1'));
  if (q.t === 'm') return 'معنى «' + plain(q.e) + '»';
  return short(q.e);
}
function qanswer(q) {
  const t = q.t;
  if (t === 'c') return plain(q.ok);
  if (t === 't') return q.ok ? 'صح' : 'خطأ';
  if (t === 'g') return plain(q.e.match(/\[([^\]]+)\]/)[1]);
  if (t === 'o') return q.steps.map(plain).join(' ← ');
  if (t === 'm') { const x = termOf(q.e); return x ? plain(x.a) : ''; }
  if (t === 's') return q.g.map(g => plain(g.n) + ': ' + g.i.map(plain).join('، ')).join(' · ');
  return '';
}
// a wrong answer puts the question on the list (ready at once); a right answer when it is ready counts once and
// brings it back the next day; the second one takes it off. A second try in the same lesson does not count.
const NEXT_DAY = 20 * 3600e3;
function remember(q, ok) {
  const k = qkey(q), m = ST.miss[k], now = Date.now();
  if (!ok) {
    if (m) { m.n++; m.r = 0; m.due = 0; m.t = now; return false; }
    const base = Object.assign({}, q); delete base.re; delete base.un; delete base.from;
    const L = P.L, inLesson = !!L.u;
    ST.miss[k] = { q: base, un: inLesson ? L.u.n : q.un, from: q.from || (inLesson && L.kind !== 'quiz' ? L.id : ''), n: 1, r: 0, due: 0, t: now };
    return false;
  }
  if (!m || q.re || (m.due || 0) > now) return false;
  m.r = (m.r || 0) + 1;
  if (m.r < 2) { m.due = now + NEXT_DAY; return false; }
  delete ST.miss[k];
  ST.learned++;
  ST.won = (ST.won || []).concat([{ l: qlabel(m.q), a: qanswer(m.q), t: now }]).slice(-30);
  return true;
}
const dueMiss = () => { const now = Date.now(); return Object.values(ST.miss).filter(m => (m.due || 0) <= now); };
// a review round: up to ten of the questions that are ready, the most missed first
function startReview(push = true) {
  const qs = dueMiss().sort((a, b) => b.n - a.n || a.t - b.t).slice(0, 10);
  if (!qs.length) return;
  go('player', { id: 'review', kind: 'review', a: CORE.revTitle, page: '', u: null,
    scenes: mix(qs.map(m => Object.assign({}, m.q, { un: m.un, from: m.from }))) }, push);
}
function reviewEnd(ok, qs) {
  const left = Object.keys(ST.miss).length, due = dueMiss().length;
  app.innerHTML = `<div class="stage"><div class="card endc">
    <div class="duo">${ROBO('yay')}</div>
    <div class="pic" style="font-size:72px">${left ? '🔁' : '🏆'}</div>
    <h2>${left ? 'أنهيت المراجعة!' : 'أتقنت كل أخطائك!'}</h2>
    <div style="font-weight:700;color:var(--soft)">${qs ? `أجبت صحيحًا ${num(ok)} من ${num(qs)}` : ''}</div>
    ${due ? `<div style="font-weight:700;color:var(--soft);margin-top:4px">جاهزة للمراجعة الآن: ${qCount(due)}</div>` : ''}
    ${left - due ? `<div style="font-weight:700;color:var(--soft);margin-top:4px">تعود إليك غدًا: ${qCount(left - due)}</div>` : ''}
    <div class="btns">${due ? `<button class="big-btn" id="eagain">🔁 راجع مرة أخرى</button>` : ''}<button class="small-btn" id="ehome">🏠 الصفحة الرئيسية</button></div></div></div>`;
  FX.confetti(); sfx('win');
  const a = document.getElementById('eagain'); if (a) a.onclick = () => { sfx('tap'); startReview(false); };
  document.getElementById('ehome').onclick = () => { sfx('tap'); nav.length = 0; go('home', null, false); };
}

// the parents' report: where he is, how long he learns, and what needs more practice
const dshort = t => { const d = new Date(t); return num(d.getDate()) + '/' + num(d.getMonth() + 1); };
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const lname = L => uname(L.u) + ' · ' + plain(L.a);
function repData() {
  const all = UNITS.flatMap(u => u.lessons), done = all.filter(L => lsOf(L.id).d);
  const mins = k => Math.round((ST.days[k] || 0) / 60);
  const week = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - i * 864e5); return { k: dayKey(d), d }; });
  const last = done.slice().sort((a, b) => (lsOf(b.id).t || 0) - (lsOf(a.id).t || 0))[0];
  const tot = ST.tot.ok + ST.tot.no;
  return {
    all, done, last, next: all.find(L => !lsOf(L.id).d), week: week.map(w => ({ ...w, m: mins(w.k) })),
    parts: allParts(),
    gold: all.reduce((a, L) => a + (L.parts ? L.parts.filter((_, i) => partRec(L, i) && partRec(L, i).gold).length : 0), 0),
    today: mins(dayKey()), wk: week.reduce((a, w) => a + mins(w.k), 0), wdays: week.filter(w => mins(w.k) >= 1).length,
    acc: tot ? Math.round(100 * ST.tot.ok / tot) : null, tot,
    focus: Object.values(ST.miss).sort((a, b) => b.n - a.n || b.t - a.t),
    units: UNITS.map(u => ({ u, d: u.lessons.filter(L => lsOf(L.id).d).length, n: u.lessons.length, s: u.lessons.reduce((a, L) => a + lsOf(L.id).s, 0) })),
  };
}
function lastLine(D, html) {
  if (!D.last) return 'لم يُنهِ أي درس بعد.';
  const v = lsOf(D.last.id), name = html ? `<b>${esc(lname(D.last))}</b>` : lname(D.last);
  return `${v.t ? '(' + dshort(v.t) + ') ' : ''}${name}${v.q && v.q[1] ? ` — أجاب صحيحًا ${num(v.q[0])} من ${num(v.q[1])}` : ''}`;
}
function reportText() {
  const D = repData(), L = [];
  L.push(`🔬 تقرير «روبو يشرح العلوم» — ${dshort(Date.now())}`);
  L.push(`✅ الدروس المنتهية: ${num(D.done.length)} من ${num(D.all.length)} · ⭐ ${num(totalStars())}`);
  L.push(`🚩 المحطات: ${num(stickerCount())} من ${num(D.parts)} · 🎖️ ملصقات ذهبية: ${num(D.gold)}`);
  L.push(`⏱️ اليوم: ${mCount(D.today)} · آخر ٧ أيام: ${mCount(D.wk)} في ${dCount(D.wdays)}`);
  if (D.acc != null) L.push(`🎯 الإجابات الصحيحة من أول مرة: ${num(D.acc)}٪ (من ${qCount(D.tot)})`);
  L.push(`📍 آخر درس: ${lastLine(D)}`);
  if (D.next) L.push(`➡️ التالي: ${lname(D.next)}`);
  if (D.focus.length) {
    L.push(`🔁 تحتاج تركيزًا (${qCount(D.focus.length)}):`);
    D.focus.slice(0, 15).forEach(m => { const a = qanswer(m.q); L.push(`• ${qlabel(m.q)}${a ? ' ← ' + a : ''} — أخطأ ${tCount(m.n)}`); });
    if (D.focus.length > 15) L.push(`… و${num(D.focus.length - 15)} أخرى`);
  } else L.push('🔁 لا أخطاء تنتظر المراجعة الآن.');
  if (ST.learned) L.push(`🏆 أتقنها بعد المراجعة: ${num(ST.learned)}`);
  return L.join('\n');
}
function reportPage() {
  const D = repData(), maxm = Math.max(1, ...D.week.map(w => w.m));
  const kpi = (v, t) => `<div class="kpi"><b>${v}</b><span>${t}</span></div>`;
  const focus = D.focus.slice(0, 20).map(m => { const a = qanswer(m.q), now = (m.due || 0) <= Date.now();
    return `<div class="rr"><span class="nm"><b>${esc(qlabel(m.q))}</b>${a ? `<small>الصحيح: ${esc(a)}</small>` : ''}</span><span class="tag${now ? ' now' : ''}">${now ? 'للمراجعة الآن' : 'تعود غدًا'}</span><span class="tag">أخطأ ${tCount(m.n)}</span></div>`; }).join('');
  const won = (ST.won || []).slice(-10).reverse().map(w => `<div class="rr"><span class="nm"><b>${esc(w.l)}</b>${w.a ? `<small>${esc(w.a)}</small>` : ''}</span><span class="tag ok">${dshort(w.t)}</span></div>`).join('');
  app.innerHTML = topBar('تقرير للوالدين', 'حتى ' + dshort(Date.now())) + `<div class="rep">
    <div class="kpis">
      ${kpi(`${num(D.done.length)} من ${num(D.all.length)}`, 'الدروس المنتهية')}
      ${kpi('⭐ ' + num(totalStars()), 'النجوم')}
      ${kpi(mCount(D.today), 'وقت التعلّم اليوم')}
      ${kpi(mCount(D.wk), 'آخر ٧ أيام، في ' + dCount(D.wdays))}
      ${kpi(D.acc == null ? '—' : num(D.acc) + '٪', 'صحيحة من أول مرة')}
      ${kpi(num(ST.learned), 'أتقنها بعد المراجعة')}
      ${kpi(`${num(stickerCount())} من ${num(D.parts)}`, 'المحطات المنتهية')}
      ${kpi('✨ ' + num(D.gold), 'ملصقات ذهبية (بلا أي خطأ)')}
    </div>
    <div class="box"><h3>📍 أين وصل</h3>
      <div class="rr"><span class="nm">آخر درس أنهاه<small class="lt">${lastLine(D, true)}</small></span></div>
      ${D.next ? `<div class="rr"><span class="nm">الدرس التالي<small class="lt"><b>${esc(lname(D.next))}</b></small></span></div>` : '<div class="rr">أنهى كل الدروس! 🏆</div>'}
    </div>
    <div class="box"><h3>📚 الفصول</h3>${D.units.map(x => `<div class="rr"><span class="nm">${x.u.icon} <b>${esc(ufull(x.u))}</b><div class="bar"><i style="width:${Math.round(100 * x.d / x.n)}%"></i></div></span><span class="tag">${num(x.d)} من ${num(x.n)}</span><span class="tag">⭐ ${num(x.s)}</span></div>`).join('')}</div>
    <div class="box"><h3>🔁 تحتاج تركيزًا${D.focus.length ? ` (${qCount(D.focus.length)})` : ''}</h3>${focus || '<div class="rr">لا أخطاء تنتظر المراجعة الآن 🎉</div>'}${D.focus.length > 20 ? `<div class="rr">و${num(D.focus.length - 20)} أخرى</div>` : ''}
      <p class="hint">كل سؤال يخطئ فيه يعود إليه في «مراجعة أخطائي»، ويخرج من القائمة بعد أن يجيب عنه صحيحًا في يومين.</p></div>
    ${won ? `<div class="box"><h3>🏆 أتقنها بعد المراجعة</h3>${won}</div>` : ''}
    <div class="box"><h3>⏱️ دقائق التعلّم في آخر ٧ أيام</h3>${D.week.map(w => `<div class="rr"><span class="dn">${WEEKDAYS[w.d.getDay()]}</span><span class="nm"><div class="bar"><i style="width:${Math.round(100 * w.m / maxm)}%"></i></div></span><span class="tag">${mCount(w.m)}</span></div>`).join('')}</div>
    <button class="big-btn" id="rcopy" style="width:100%">📋 انسخ التقرير لإرساله</button>
    <textarea id="rtext" readonly hidden aria-label="نص التقرير"></textarea>
    <p class="hint">يُحفظ التقدّم في هذا الجهاز فقط.</p>
  </div>`;
  document.getElementById('rcopy').onclick = () => {
    sfx('tap');
    const t = reportText(), ta = document.getElementById('rtext');
    const manual = () => { ta.hidden = false; ta.value = t; ta.focus(); ta.select(); toast('يمكن نسخ النص من المربع'); };
    try { navigator.clipboard.writeText(t).then(() => toast('✔ نُسخ التقرير، ويمكن لصقه في أي رسالة'), manual); } catch (e) { manual(); }
  };
}

const stickerCount = () => UNITS.reduce((a, u) => a + u.lessons.reduce((b, L) => b + partsGot(L), 0), 0);
