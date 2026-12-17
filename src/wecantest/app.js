/* اختبار We Can! 3: a test that looks and works like the school's online test. Twenty questions are drawn from the
   chosen units of BANK (bank.js), spread over the units and the skills, the least seen first; the choices are shuffled
   and lettered أ ب ج د. A countdown runs while the page is open, answers can change until the test is handed in, and
   the result shows the mark, the units and skills, every question corrected with its reason, and a round to practise
   the mistakes. Progress is kept in this browser under KEY.
   Voices: Hamed's few remarks are we-can-3-test/voices/<id>.mp3 (manifest.json); a listening question plays Ollie's
   clip ollie/voices/<sha1 of the line, 12 letters>.mp3. Never the device's own voice. */
const KEY = 'rakan-wecan3-test-v1';
const N = 20;
const LET = ['أ', 'ب', 'ج', 'د'];
const ALL = [1, 2, 3, 4, 5, 6];
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ar = s => esc(s).replace(/‹([^›]*)›/g, '<bdi class="en">$1</bdi>');
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.random() * a.length | 0];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }

// every question gets a lasting id from its content
BANK.forEach(b => { b.id = fnv([b.u, b.q, b.o[0], b.t || '', b.say || '', b.pic || ''].join('|')); });
const QB = Object.fromEntries(BANK.map(b => [b.id, b]));

/* ---------- saved state ---------- */
const DEF = () => ({ set: { units: ALL.slice(), mins: 30, listen: true, sound: true }, seen: {}, hist: [], cur: null, last: null });
let ST = load();
function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  s = Object.assign(DEF(), s && s.set ? s : {});
  s.set = Object.assign(DEF().set, s.set);
  s.set.units = (s.set.units || []).filter(u => ALL.includes(u));
  if (!s.set.units.length) s.set.units = ALL.slice();
  const ok = t => t && Array.isArray(t.qs) && t.qs.length && t.qs.every(q => QB[q.id] && Array.isArray(q.o) && q.o.length === 4);
  if (!ok(s.cur)) s.cur = null;
  if (!ok(s.last)) s.last = null;
  return s;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }

/* ---------- SHA-1, to find a listening line's clip ---------- */
const rol = (v, s) => (v << s) | (v >>> (32 - s));
function sha1(str) {
  const b = new TextEncoder().encode(str), n = b.length, blocks = ((n + 8) >> 6) + 1, w = new Int32Array(blocks * 16), x = new Int32Array(80);
  for (let i = 0; i < n; i++) w[i >> 2] |= b[i] << (24 - (i % 4) * 8);
  w[n >> 2] |= 0x80 << (24 - (n % 4) * 8);
  w[blocks * 16 - 1] = n * 8;
  let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
  for (let i = 0; i < w.length; i += 16) {
    let a = h0, bb = h1, c = h2, d = h3, e = h4;
    for (let t = 0; t < 80; t++) {
      x[t] = t < 16 ? w[i + t] : rol(x[t - 3] ^ x[t - 8] ^ x[t - 14] ^ x[t - 16], 1);
      const f = t < 20 ? (bb & c) | (~bb & d) : t < 40 ? bb ^ c ^ d : t < 60 ? (bb & c) | (bb & d) | (c & d) : bb ^ c ^ d;
      const k = t < 20 ? 0x5A827999 : t < 40 ? 0x6ED9EBA1 : t < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
      const tmp = (rol(a, 5) + f + e + k + x[t]) | 0;
      e = d; d = c; c = rol(bb, 30); bb = a; a = tmp;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + bb) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
  }
  return [h0, h1, h2, h3, h4].map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const clipUrl = text => 'ollie/voices/' + sha1(text).slice(0, 12) + '.mp3';

/* ---------- voices (Web Audio, so they play on iPhone and iPad after the first tap) ---------- */
const VO = {
  dir: 'we-can-3-test/voices', ctx: null, man: null, bufs: {}, src: null, tok: 0, ready: null,
  start() {
    if (this.ready) return this.ready;
    const AC = window.AudioContext || window.webkitAudioContext;
    try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.ctx || location.protocol === 'file:') return this.ready = Promise.resolve();
    return this.ready = fetch(this.dir + '/manifest.json').then(r => r.json())
      .then(m => { this.man = {}; m.lines.forEach(l => { this.man[l.id] = this.dir + '/' + l.file; }); })
      .catch(e => console.warn('voices not loaded', e));
  },
  load(url) {
    if (!this.ctx || location.protocol === 'file:') return Promise.resolve(null);
    if (!this.bufs[url]) this.bufs[url] = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && new Promise(res => {
      try { const d = this.ctx.decodeAudioData(ab, res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (e) { res(null); }
    })).catch(() => null);
    return this.bufs[url];
  },
  stop() { this.tok++; if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; } $$('.listen.on').forEach(b => b.classList.remove('on')); },
  // plays one clip; done() is called when it ends (or at once when there is no clip)
  async play(url, done) {
    this.stop(); const tok = this.tok;
    await this.start();
    const b = await this.load(url);
    if (tok !== this.tok) return;
    if (!b) { if (done) setTimeout(done, 400); return; }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination);
    s.onended = () => { if (this.src === s) this.src = null; if (done) done(); };
    this.src = s; s.start();
  },
  say(id) { if (!ST.set.sound) return; this.start().then(() => { if (this.man && this.man[id]) this.play(this.man[id]); }); },
  en(text, done) { return this.play(clipUrl(text), done); },
};

// the iPhone/iPad silent switch mutes Web Audio: ask for media playback and keep a silent sound playing after the first tap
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
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { UNMUTE.go(); VO.start(); if (VO.ctx && VO.ctx.state === 'suspended') VO.ctx.resume(); }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (UNMUTE.a) { if (document.hidden) UNMUTE.a.pause(); else UNMUTE.go(); }
  if (document.hidden) { VO.stop(); save(); }
});

// sound effects: short bursts of filtered noise only, never notes or tunes (no music)
const SFX = { noise: null,
  burst(at, dur, type, freq, q, vol, to) { const c = VO.ctx;
    if (!this.noise) { const n = c.createBuffer(1, c.sampleRate * .6 | 0, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(freq, at); f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(at, Math.random() * .3); s.stop(at + dur + .03); },
  play(kind) { if (!ST.set.sound) return; try { const c = VO.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime + .01, B = this.burst.bind(this);
    switch (kind) {
      case 'tick': B(t, .03, 'highpass', 3000, 1, .3); break;
      case 'ok': B(t, .045, 'bandpass', 1500, 1.4, .7); B(t + .08, .07, 'bandpass', 2300, 1.4, .6); break;
      case 'no': B(t, .2, 'lowpass', 240, .7, 1.4); break;
      case 'pop': B(t, .08, 'bandpass', 800, 1.6, 1.2); break;
      case 'whoosh': B(t, .4, 'bandpass', 300, 1.2, .8, 2400); break;
      case 'win': for (let k = 0; k < 16; k++) B(t + k * .05 + Math.random() * .03, .05, 'bandpass', 1200 + Math.random() * 1800, 1, .4); break;
    } } catch (e) {} },
};
const sfx = k => SFX.play(k);

// confetti on the canvas over the page
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const FX = { c: null, x: null, p: [], raf: 0,
  init() { if (this.x) return; this.c = document.getElementById('fx'); if (!this.c) return; this.x = this.c.getContext('2d'); const rs = () => { const d = Math.min(2, window.devicePixelRatio || 1); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.x.setTransform(d, 0, 0, d, 0, 0); }; rs(); addEventListener('resize', rs); },
  confetti() { this.init(); if (REDUCED || !this.x) return; const cols = ['#ffd95a', '#ff8a80', '#8fe3ff', '#b8f28c', '#c9a8ff', '#ffb86b'];
    for (let i = 0; i < 120; i++) this.p.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .4, vx: (Math.random() - .5) * 160, vy: 80 + Math.random() * 160, g: 120, life: 0, max: 2.6 + Math.random(), r: 4 + Math.random() * 5, col: pick(cols), rot: Math.random() * 6, vr: (Math.random() - .5) * 8 });
    this.run(); },
  run() { if (this.raf) return; let last = performance.now();
    const step = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; const x = this.x; x.clearRect(0, 0, innerWidth, innerHeight);
      this.p = this.p.filter(q => (q.life += dt) < q.max);
      for (const q of this.p) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; x.globalAlpha = Math.max(0, Math.min(1, (1 - q.life / q.max) * 1.4)); x.fillStyle = q.col;
        x.save(); x.translate(q.x, q.y); x.rotate(q.rot); x.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); x.restore(); }
      x.globalAlpha = 1; if (this.p.length) this.raf = requestAnimationFrame(step); else { this.raf = 0; x.clearRect(0, 0, innerWidth, innerHeight); } };
    this.raf = requestAnimationFrame(step); },
};

/* ---------- small helpers ---------- */
let toastT = 0;
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600); }
function dialog({ ic, title, text, html, buttons, keep }) {
  const d = $('#dlg');
  d.innerHTML = `<div class="dl" role="dialog" aria-modal="true">${ic ? `<div class="ic">${ic}</div>` : ''}${title ? `<h3>${title}</h3>` : ''}${text ? `<p>${text}</p>` : ''}${html || ''}
    <div class="bs">${buttons.map((b, i) => `<button class="btn ${b.c || ''}" data-b="${i}">${b.t}</button>`).join('')}</div></div>`;
  d.hidden = false;
  d.onclick = e => {
    const bt = e.target.closest('[data-b]');
    if (bt) { d.hidden = true; const f = buttons[+bt.dataset.b].f; if (f) f(); }
    else if (e.target === d && !keep) d.hidden = true;
  };
}
const closeDialog = () => { $('#dlg').hidden = true; };
const two = n => String(n).padStart(2, '0');
const clock = s => `${two(Math.floor(s / 60))}:${two(s % 60)}`;
const DATE = (() => { try { return new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return null; } })();
const fdate = t => DATE ? DATE.format(new Date(t)) : new Date(t).toLocaleDateString();
const dshort = t => { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); };
const qCount = n => n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : n <= 10 ? `${n} أسئلة` : `${n} سؤالًا`;
function unitsLabel(us) {
  const u = us.slice().sort((a, b) => a - b);
  if (u.length === 6) return 'كل الوحدات من 1 إلى 6';
  if (u.length === 1) return `الوحدة ${u[0]}: ${UNITS[u[0]].ar}`;
  return 'الوحدات: ' + u.join('، ');
}

/* ---------- pictures ---------- */
function clockSVG(h, m) {
  const r = v => Math.round(v * 100) / 100, P = (deg, len) => { const a = deg * Math.PI / 180; return [r(50 + len * Math.sin(a)), r(50 - len * Math.cos(a))]; };
  let s = '';
  for (let i = 0; i < 60; i++) { const [x1, y1] = P(i * 6, i % 5 ? 44 : 41.5), [x2, y2] = P(i * 6, 46.5); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 5 ? '#b6bfd0' : '#475569'}" stroke-width="${i % 5 ? .8 : 1.8}"/>`; }
  for (let i = 1; i <= 12; i++) { const [x, y] = P(i * 30, 34); s += `<text x="${x}" y="${r(y + 4.2)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1f2433" font-family="Andika,sans-serif">${i}</text>`; }
  const [hx, hy] = P(((h % 12) + m / 60) * 30, 21), [mx, my] = P(m * 6, 32);
  return `<svg class="clock" viewBox="0 0 100 100" direction="ltr"><circle cx="50" cy="50" r="48" fill="#fff" stroke="#4338ca" stroke-width="3"/>${s}
    <line x1="50" y1="50" x2="${hx}" y2="${hy}" stroke="#1f2433" stroke-width="5" stroke-linecap="round"/>
    <line x1="50" y1="50" x2="${mx}" y2="${my}" stroke="#e11d48" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.4" fill="#1f2433"/></svg>`;
}
function picHTML(p) {
  return p.split('|').map(part => {
    if (part.startsWith('svg:')) return `<span class="art">${ART[part.slice(4)] || ''}</span>`;
    if (part.startsWith('clock:')) { const [h, m] = part.slice(6).split(':').map(Number); return clockSVG(h, m); }
    if (part.startsWith('card:')) return `<span class="ncard en">${esc(part.slice(5))}</span>`;
    return `<span class="emo">${esc(part)}</span>`;
  }).join('');
}

/* ---------- drawing a test ---------- */
const COST = { g: 0, v: 0, p: 1, r: 1.5, c: 2, l: 2 };
function draw(units, listen) {
  const us = shuffle(units.slice()), per = {}, out = [], texts = new Set();
  let nl = 0;
  const maxL = listen ? 2 : 0;
  us.forEach((u, i) => { per[u] = Math.floor(N / us.length) + (i < N % us.length ? 1 : 0); });
  const can = b => !out.includes(b) && !(b.t && texts.has(b.t)) && !(b.k === 'l' && nl >= maxL);
  const take = b => { out.push(b); if (b.t) texts.add(b.t); if (b.k === 'l') nl++; };
  const kindsOf = {};
  // listening first: two questions from two different units, so a test with listening always has some
  if (maxL) {
    const done = new Set();
    for (const b of shuffle(BANK.filter(b => b.k === 'l' && units.includes(b.u))).sort((a, b) => (ST.seen[a.id] || 0) - (ST.seen[b.id] || 0))) {
      if (nl >= maxL || (done.has(b.u) && us.length > 1) || per[b.u] < 1) continue;
      take(b); done.add(b.u); per[b.u]--; kindsOf[b.u] = { l: 1 };
    }
  }
  for (const u of us) {
    const pool = BANK.filter(b => b.u === u), kinds = kindsOf[u] || {};
    for (let n = 0; n < per[u]; n++) {
      let best = null, bs = Infinity;
      for (const b of pool) {
        if (!can(b)) continue;
        const sc = (kinds[b.k] || 0) * 10 + (ST.seen[b.id] || 0) * 4 + COST[b.k] + Math.random() * 3;
        if (sc < bs) { bs = sc; best = b; }
      }
      if (!best) break;
      take(best); kinds[best.k] = (kinds[best.k] || 0) + 1;
    }
  }
  // a unit too small to give its share: fill from the other chosen units
  const rest = shuffle(BANK.filter(b => units.includes(b.u))).sort((a, b) => (ST.seen[a.id] || 0) - (ST.seen[b.id] || 0));
  for (const b of rest) { if (out.length >= N) break; if (can(b)) take(b); }
  return shuffle(out).map(b => b.id);
}
function newTest(ids, units) {
  ST.cur = { qs: ids.map(id => ({ id, o: shuffle([0, 1, 2, 3]) })), ans: {}, units, mins: ST.set.mins, left: ST.set.mins ? ST.set.mins * 60 : null, used: 0, at: Date.now(), w: {} };
  save();
  go('exam');
  VO.say('intro');
  VO.start().then(() => ST.cur && ST.cur.qs.forEach(q => { const b = QB[q.id]; if (b.say) VO.load(clipUrl(b.say)); }));
}
function grade(T) {
  const byU = {}, byK = {}, wrong = [];
  let score = 0;
  T.qs.forEach((q, i) => {
    const b = QB[q.id], a = T.ans[i], ok = a != null && q.o[a] === 0;
    if (ok) score++; else wrong.push(i);
    (byU[b.u] = byU[b.u] || [0, 0])[1]++; if (ok) byU[b.u][0]++;
    (byK[b.k] = byK[b.k] || [0, 0])[1]++; if (ok) byK[b.k][0]++;
  });
  return { score, n: T.qs.length, byU, byK, wrong };
}
const BAND = {
  full: { w: 'الدرجة الكاملة', e: '🏆', say: 'كل إجاباتك صحيحة. أنت بطل!' },
  excellent: { w: 'ممتاز', e: '🌟', say: 'نتيجة رائعة جدًا!' },
  verygood: { w: 'جيد جدًا', e: '👏', say: 'أحسنت! راجع أخطاءك القليلة.' },
  good: { w: 'جيد', e: '👍', say: 'راجع الأسئلة التي أخطأت فيها، وستتحسن نتيجتك.' },
  low: { w: 'تحتاج إلى مراجعة', e: '💪', say: 'لا بأس، نتعلم من أخطائنا. راجع الإجابات، ثم حاول مرة أخرى.' },
};
const band = (s, n) => s === n ? 'full' : s / n >= .9 ? 'excellent' : s / n >= .75 ? 'verygood' : s / n >= .55 ? 'good' : 'low';
const barColor = p => p >= .75 ? '#16a34a' : p >= .5 ? '#f59e0b' : '#ef4444';

/* ---------- a question card ---------- */
// mode: 'exam' (choose, change), 'review' (corrected), 'practice' (choose once, then corrected)
function card(item, i, mode, chosen) {
  const b = QB[item.id], has = chosen != null, ok = has && item.o[chosen] === 0, shown = mode === 'review' || (mode === 'practice' && has);
  let tags = '<span class="tag">اختيار من متعدد</span>';
  if (!shown) tags += has ? '<span class="tag ok">✓ تمت الإجابة</span>' : '<span class="tag wait">🕓 بانتظار الإجابة</span>';
  else tags += ok ? '<span class="tag ok">✓ إجابة صحيحة</span>' : has ? '<span class="tag no">✗ إجابة خاطئة</span>' : '<span class="tag wait">لم تُجب</span>';
  tags += shown ? `<span class="tag pt">☆ الدرجة: ${ok ? 1 : 0} من 1</span>` : '<span class="tag pt">☆ درجة واحدة</span>';
  if (mode !== 'exam') tags += `<span class="tag u">الوحدة ${b.u}</span>`;
  const pg = b.o[0].startsWith('pic:');
  const opts = item.o.map((oi, j) => {
    const txt = b.o[oi], v = pg ? picHTML(txt.slice(4)) : esc(txt);
    let cls = '', mk = '';
    if (shown) {
      if (oi === 0) { cls = 'right'; mk = chosen === j ? '✓ إجابتك' : '✓ الإجابة الصحيحة'; }
      else if (chosen === j) { cls = 'wrong'; mk = '✗ إجابتك'; }
    } else if (chosen === j) cls = 'sel';
    return `<button class="opt ${cls}" data-j="${j}" role="radio" aria-checked="${chosen === j}"><span class="L">${LET[j]}</span><span class="v">${v}</span>${mk ? `<span class="mk">${mk}</span>` : ''}</button>`;
  }).join('');
  const cc = shown ? (ok ? 'ok' : has ? 'no' : 'skip') : has ? 'a' : '';
  return `<article class="qc ${cc}" id="q${i}" data-i="${i}">
    <div class="qh"><div class="qn">${i + 1}</div><div class="tags">${tags}</div></div>
    ${b.t ? `<div class="rl">📖 اقرأ النص، ثم أجب:</div><div class="rt"><b>${esc(TEXTS[b.t].title)}</b>${esc(TEXTS[b.t].text).replace(/\n/g, '<br>')}</div>` : ''}
    <div class="qt">${esc(b.q).replace(/_{3,}/g, '<span class="gap"></span>')}</div>
    ${b.pic ? `<div class="pics"><button class="qpic" data-zoom="${i}" aria-label="تكبير الصورة"><span class="in">${picHTML(b.pic)}</span><span class="zoom">🔍</span></button></div>` : ''}
    ${b.say ? `<button class="listen" data-say="${i}"><span class="ic">🔊</span><span>${shown ? 'استمع مرة أخرى' : 'استمع'}</span></button>` : ''}
    ${b.say && shown ? `<div class="script">📝 النص المسموع: <bdi class="en">${esc(b.say)}</bdi></div>` : ''}
    <div class="opts ${pg ? 'pg' : ''} ${shown ? 'done' : ''}" role="radiogroup">${opts}</div>
    ${shown ? `<div class="why">💡 <b class="t">الشرح:</b> ${ar(b.x)}</div>` : ''}
  </article>`;
}
// the 🔊 and 🔍 buttons of the cards in a list
function cardTools(list, items) {
  list.addEventListener('click', e => {
    const s = e.target.closest('[data-say]');
    if (s) {
      const b = QB[items()[+s.dataset.say].id];
      s.classList.add('on');
      VO.en(b.say, () => s.classList.remove('on'));
      return true;
    }
    const z = e.target.closest('[data-zoom]');
    if (z) { const b = QB[items()[+z.dataset.zoom].id]; sfx('pop'); dialog({ html: `<div class="zbig">${picHTML(b.pic)}</div>`, buttons: [{ t: 'إغلاق', c: 'w' }] }); }
  });
}

/* ---------- screens ---------- */
const app = $('#app');
let screen = '';
const TICK = { id: 0 };
const SCREENS = { home, exam, result, practice };
function go(name, arg) { VO.stop(); closeDialog(); clearInterval(TICK.id); screen = name; SCREENS[name](arg); window.scrollTo(0, 0); }

function home() {
  const C = ST.cur, left = C ? C.qs.length - Object.keys(C.ans).length : 0, S = ST.set;
  const hist = ST.hist.slice(0, 8).map(h => { const p = h.s / h.n; return `<div class="h"><span class="d">${fdate(h.d)}</span><span class="bb"><i style="width:${Math.round(p * 100)}%;background:${barColor(p)}"></i></span><span class="s">${h.s}/${h.n}</span></div>`; }).join('');
  const seg = (id, vals, cur) => `<div class="seg" id="${id}">${vals.map(([v, t]) => `<button data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  app.innerHTML = `<div class="wrap">
    <header class="hero"><div class="cast">${ROBO()}${OLLIE()}</div>
      <div><h1>اختبار <span class="en">We Can! 3</span></h1><p>اختبار فتري تجريبي في اللغة الإنجليزية، يشبه اختبار المدرسة.</p></div></header>
    <section class="box start">
      ${C ? `<button class="btn big g" id="resume">▶️ أكمل اختبارك (${left ? 'بقي ' + qCount(left) : 'أجبت عن كل الأسئلة'})</button>` : ''}
      <button class="btn big ${C ? 'w' : ''}" id="go">📝 ابدأ اختبارًا جديدًا</button>
      <p class="sub">${N} سؤالًا من ${unitsLabel(S.units).replace('كل الوحدات', 'كل وحدات الكتاب')}، لكل سؤال درجة واحدة.</p>
    </section>
    <section class="box"><h2>📚 الوحدات</h2>
      <div class="chips" id="units">${ALL.map(u => `<button class="chip ${S.units.includes(u) ? 'on' : ''}" data-u="${u}"><b>${u}</b><span>${UNITS[u].e} ${UNITS[u].ar}</span><span class="ck">✓</span></button>`).join('')}</div>
      <div class="row2"><span id="ucount">اخترت ${S.units.length === 6 ? 'كل الوحدات' : S.units.length === 1 ? 'وحدة واحدة' : S.units.length === 2 ? 'وحدتين' : S.units.length + ' وحدات'}</span><button class="link" id="all">اختر كل الكتاب</button></div>
    </section>
    <section class="box"><h2>⚙️ إعدادات الاختبار</h2>
      <div class="set"><span>⏱ مدة الاختبار</span>${seg('mins', [[20, '20 د'], [30, '30 د'], [45, '45 د'], [0, 'بلا وقت']], S.mins)}</div>
      <div class="set"><span>🔊 أسئلة الاستماع</span>${seg('listen', [[1, 'نعم'], [0, 'لا']], S.listen ? 1 : 0)}</div>
      <div class="set"><span>🗣️ صوت المعلم والمؤثرات</span>${seg('sound', [[1, 'نعم'], [0, 'لا']], S.sound ? 1 : 0)}</div>
    </section>
    <section class="box"><h2>📋 التعليمات</h2><ul class="rules">
      <li>الاختبار ${N} سؤالًا من نوع «اختيار من متعدد»، ولكل سؤال درجة واحدة.</li>
      <li>اقرأ السؤال جيدًا، ثم اضغط إجابة واحدة من (أ، ب، ج، د).</li>
      <li>يمكنك تغيير إجابتك في أي وقت قبل التسليم.</li>
      <li>في أسئلة الاستماع اضغط زر 🔊 لتسمع، ويمكنك أن تعيد الاستماع.</li>
      <li>عندما تنتهي اضغط «تسليم الاختبار». إذا انتهى الوقت يُسلَّم الاختبار وحده.</li>
      <li>بعد التسليم ترى درجتك، وتصحيح كل سؤال مع شرحه.</li></ul></section>
    <section class="box hist"><h2>🏅 نتائجك السابقة</h2>${hist || '<p class="empty">لم تختبر بعد. ابدأ أول اختبار!</p>'}
      ${ST.last ? '<button class="btn w big" id="lastres" style="margin-top:12px">عرض آخر نتيجة</button>' : ''}</section>
  </div>`;
  const begin = () => newTest(draw(ST.set.units, ST.set.listen), ST.set.units.slice());
  $('#go').onclick = () => {
    sfx('pop');
    if (ST.cur) dialog({ ic: '📝', title: 'عندك اختبار لم يكتمل', text: 'إذا بدأت اختبارًا جديدًا يُحذف الاختبار الذي لم تُكمله.', buttons: [{ t: 'أكمل السابق', c: 'w', f: () => go('exam') }, { t: 'اختبار جديد', f: begin }] });
    else begin();
  };
  if ($('#resume')) $('#resume').onclick = () => { sfx('pop'); go('exam'); };
  if ($('#lastres')) $('#lastres').onclick = () => go('result');
  $('#units').onclick = e => {
    const c = e.target.closest('[data-u]'); if (!c) return;
    const u = +c.dataset.u, us = ST.set.units;
    if (us.includes(u)) { if (us.length === 1) { toast('اختر وحدة واحدة على الأقل'); return; } us.splice(us.indexOf(u), 1); } else us.push(u);
    us.sort((a, b) => a - b); save(); sfx('tick'); home();
  };
  $('#all').onclick = () => { ST.set.units = ALL.slice(); save(); sfx('tick'); home(); };
  const segs = { mins: v => { ST.set.mins = +v; }, listen: v => { ST.set.listen = v === '1'; }, sound: v => { ST.set.sound = v === '1'; } };
  for (const id in segs) $('#' + id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; segs[id](b.dataset.v); save(); sfx('tick'); $$('#' + id + ' button').forEach(x => x.classList.toggle('on', x === b)); };
}

function exam() {
  const C = ST.cur;
  if (!C) return go('home');
  const n = C.qs.length;
  app.innerHTML = `<div class="wrap">
    <div class="ebar"><div class="et"><b>اختبار فتري: اللغة الإنجليزية</b><small><span class="en">We Can! 3</span> · ${unitsLabel(C.units)}</small></div><button class="xbtn" id="exit">خروج</button></div>
    <div class="status">
      <div class="st1"><div class="done" id="done"></div><div class="timer" id="timer">⏱ <span></span></div></div>
      <div class="bar"><i id="pbar"></i></div>
      <div class="st2"><span id="unans"></span><span>النقاط الكلية: <b>${n}</b></span></div>
      <div class="dots" id="dots">${C.qs.map((q, i) => `<button class="dot" data-go="${i}">${i + 1}</button>`).join('')}</div>
    </div>
    <div id="qs">${C.qs.map((q, i) => card(q, i, 'exam', C.ans[i])).join('')}</div>
    <section class="submit">
      <div class="note">⚠️ <span><b>قبل الإرسال:</b> تأكد من مراجعة الأسئلة التي ما زالت بدون إجابة.</span></div>
      <div class="miss" id="miss"></div>
      <button class="btn big g" id="send">📤 تسليم الاختبار</button>
    </section></div>`;
  const list = $('#qs');
  cardTools(list, () => ST.cur.qs);
  list.addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    const cardEl = o.closest('.qc'), i = +cardEl.dataset.i, j = +o.dataset.j;
    ST.cur.ans[i] = j; save(); sfx('tick');
    $$('.opt', cardEl).forEach(x => { const on = +x.dataset.j === j; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); });
    if (!cardEl.classList.contains('a')) {
      cardEl.classList.add('a');
      const t = $('.tag.wait', cardEl); if (t) { t.className = 'tag ok'; t.textContent = '✓ تمت الإجابة'; }
    }
    status();
  });
  const jump = i => { const el = $('#q' + i); if (!el) return; el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
  $('#dots').onclick = e => { const d = e.target.closest('[data-go]'); if (d) jump(+d.dataset.go); };
  $('#miss').onclick = e => { const d = e.target.closest('[data-go]'); if (d) jump(+d.dataset.go); };
  $('#exit').onclick = () => dialog({ ic: '🚪', title: 'الخروج من الاختبار؟', text: 'نحفظ إجاباتك والوقت الباقي، ويمكنك أن تُكمل الاختبار من الصفحة الرئيسية.', buttons: [{ t: 'متابعة الاختبار', c: 'w' }, { t: 'خروج', f: () => { save(); go('home'); } }] });
  $('#send').onclick = () => {
    const miss = ST.cur.qs.map((q, i) => ST.cur.ans[i] == null ? i : -1).filter(i => i >= 0);
    sfx('pop');
    if (miss.length) {
      VO.say('unans');
      dialog({ ic: '⚠️', title: 'هل تريد تسليم الاختبار؟', text: `ما زال ${qCount(miss.length)} بدون إجابة (${miss.length === 1 ? 'السؤال' : 'الأسئلة'}: ${miss.map(i => i + 1).join('، ')}). السؤال الذي لا تُجيب عنه درجته صفر.`,
        buttons: [{ t: 'رجوع للأسئلة', c: 'w', f: () => jump(miss[0]) }, { t: 'تسليم الآن', c: 'g', f: () => finish(false) }] });
    } else {
      VO.say('allans');
      dialog({ ic: '📤', title: 'تسليم الاختبار', text: 'أجبت عن كل الأسئلة. هل أنت متأكد؟ بعد التسليم لا يمكنك تغيير إجاباتك.', buttons: [{ t: 'مراجعة إجاباتي', c: 'w' }, { t: 'نعم، سلّم', c: 'g', f: () => finish(false) }] });
    }
  };
  status(); timer();
  TICK.id = setInterval(tick, 1000);
}
function status() {
  const C = ST.cur, n = C.qs.length, a = Object.keys(C.ans).length;
  $('#done').textContent = `${a} من ${n} أسئلة مكتملة`;
  $('#pbar').style.width = (a / n * 100) + '%';
  $('#unans').innerHTML = `غير مجاب: <b>${n - a}</b>`;
  $$('#dots .dot').forEach((d, i) => d.classList.toggle('a', C.ans[i] != null));
  const miss = C.qs.map((q, i) => C.ans[i] == null ? i : -1).filter(i => i >= 0);
  $('#miss').innerHTML = miss.map(i => `<button class="dot" data-go="${i}">${i + 1}</button>`).join('');
}
function timer() {
  const C = ST.cur, el = $('#timer'); if (!el || !C) return;
  const lim = C.left != null;
  $('span', el).textContent = clock(lim ? C.left : C.used);
  el.classList.toggle('up', !lim);
  el.classList.toggle('warn', lim && C.left <= 300 && C.left > 60);
  el.classList.toggle('crit', lim && C.left <= 60);
}
function tick() {
  const C = ST.cur;
  if (!C || screen !== 'exam' || document.hidden) return;
  C.used++;
  if (C.left != null) {
    C.left = Math.max(0, C.left - 1);
    if (C.left <= 300 && C.mins * 60 > 300 && !C.w.five) { C.w.five = 1; VO.say('five'); toast('⏰ بقيت 5 دقائق'); }
    if (C.left <= 60 && !C.w.one) { C.w.one = 1; VO.say('one'); toast('⏰ بقيت دقيقة واحدة'); }
    if (C.left <= 0) { timer(); finish(true); return; }
  }
  timer();
  if (C.used % 5 === 0) save();
}
function finish(timeUp) {
  clearInterval(TICK.id);
  const C = ST.cur; if (!C) return;
  const g = grade(C);
  ST.last = { qs: C.qs, ans: C.ans, used: C.used, d: Date.now(), units: C.units, timeUp: !!timeUp };
  C.qs.forEach(q => { ST.seen[q.id] = (ST.seen[q.id] || 0) + 1; });
  ST.hist.unshift({ d: ST.last.d, s: g.score, n: g.n, u: C.units, t: C.used });
  ST.hist = ST.hist.slice(0, 30);
  ST.cur = null; save();
  sfx('whoosh');
  go('result', { fresh: true, timeUp });
}

function result(arg = {}) {
  const L = ST.last;
  if (!L) return go('home');
  const g = grade(L), p = g.score / g.n, bd = band(g.score, g.n), R = 70, CIRC = 2 * Math.PI * R;
  const rows = (o, name) => Object.keys(o).sort().map(k => { const [a, n] = o[k], q = a / n; return `<div class="r"><span class="nm">${name(k)}</span><span class="bb"><i style="width:${Math.round(q * 100)}%;background:${barColor(q)}"></i></span><span class="sc">${a}/${n}</span></div>`; }).join('');
  app.innerHTML = `<div class="wrap">
    <div class="ebar"><div class="et"><b>نتيجة الاختبار</b><small><span class="en">We Can! 3</span> · ${unitsLabel(L.units)}</small></div><button class="xbtn" id="home">الرئيسية</button></div>
    <section class="box score">
      <div class="ring"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="${R}" fill="none" stroke="#eef0f6" stroke-width="14"/>
        <circle id="arc" cx="80" cy="80" r="${R}" fill="none" stroke="${barColor(p)}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}" style="transition:stroke-dashoffset 1.2s ease-out"/></svg>
        <div class="n">${g.score}<small>/${g.n}</small></div></div>
      <div class="grade">${BAND[bd].e} ${BAND[bd].w}</div>
      <div class="kp"><span>النسبة: <b>${Math.round(p * 100)}%</b></span><span>الوقت: <b>${clock(L.used)}</b></span><span>${fdate(L.d)}</span>${L.timeUp ? '<span>⏰ انتهى الوقت</span>' : ''}</div>
      <div class="said">${ROBO()}<p>${BAND[bd].say}</p></div>
    </section>
    <section class="acts">
      ${g.wrong.length ? `<button class="btn g" id="prac">🎯 تدرّب على أخطائك (${g.wrong.length})</button>` : ''}
      <button class="btn" id="again">🔁 أعد نفس الاختبار</button>
      <button class="btn w" id="new">📝 اختبار جديد</button>
      <button class="btn w ${g.wrong.length ? '' : 'full'}" id="copy">📋 نسخ النتيجة</button>
    </section>
    <textarea id="ctext" hidden readonly></textarea>
    <section class="box"><h2>📚 حسب الوحدة</h2><div class="rows">${rows(g.byU, u => `الوحدة ${u}: ${UNITS[u].ar}`)}</div></section>
    <section class="box"><h2>🧩 حسب المهارة</h2><div class="rows">${rows(g.byK, k => SKILLS[k])}</div></section>
    <section class="box"><h2>✅ تصحيح الإجابات</h2>
      <div class="seg fl" id="flt"><button data-v="all" class="on">كل الأسئلة (${g.n})</button><button data-v="bad">الأخطاء فقط (${g.wrong.length})</button></div></section>
    <div id="rev">${L.qs.map((q, i) => card(q, i, 'review', L.ans[i])).join('')}</div>
  </div>`;
  requestAnimationFrame(() => setTimeout(() => { const a = $('#arc'); if (a) a.style.strokeDashoffset = CIRC * (1 - p); }, 60));
  cardTools($('#rev'), () => ST.last.qs);
  $('#home').onclick = () => go('home');
  $('#again').onclick = () => { sfx('pop'); newTest(L.qs.map(q => q.id), L.units); };
  $('#new').onclick = () => { sfx('pop'); newTest(draw(L.units, ST.set.listen), L.units.slice()); };
  if ($('#prac')) $('#prac').onclick = () => { sfx('pop'); go('practice'); };
  $('#copy').onclick = () => copyText(resultText());
  $('#flt').onclick = e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    $$('#flt button').forEach(x => x.classList.toggle('on', x === b)); sfx('tick');
    const bad = new Set(g.wrong);
    $$('#rev .qc').forEach(c => { c.hidden = b.dataset.v === 'bad' && !bad.has(+c.dataset.i); });
  };
  if (arg.fresh) {
    setTimeout(() => { if (screen !== 'result') return; VO.say(bd); if (p >= .8) { FX.confetti(); sfx('win'); } }, arg.timeUp ? 3600 : 500);
    if (arg.timeUp) { VO.say('timeup'); dialog({ ic: '⏰', title: 'انتهى الوقت', text: `سلّمنا الاختبار بالإجابات التي اخترتها. أجبت عن ${qCount(Object.keys(L.ans).length)} من ${g.n}.`, buttons: [{ t: 'عرض النتيجة', c: 'g' }] }); }
  }
}
function resultText() {
  const L = ST.last, g = grade(L), p = Math.round(g.score / g.n * 100);
  const out = [`📝 نتيجة اختبار We Can! 3`, `الدرجة: ${g.score} من ${g.n} (${p}%): ${BAND[band(g.score, g.n)].w}`, `التاريخ: ${fdate(L.d)}، الوقت: ${clock(L.used)}${L.timeUp ? ' (انتهى الوقت)' : ''}`, `${unitsLabel(L.units)}`, '', 'حسب الوحدة:'];
  Object.keys(g.byU).sort().forEach(u => out.push(`- الوحدة ${u} (${UNITS[u].ar}): ${g.byU[u][0]} من ${g.byU[u][1]}`));
  out.push('', 'حسب المهارة:');
  Object.keys(g.byK).sort().forEach(k => out.push(`- ${SKILLS[k]}: ${g.byK[k][0]} من ${g.byK[k][1]}`));
  if (g.wrong.length) {
    out.push('', 'أسئلة تحتاج مراجعة:');
    g.wrong.forEach(i => {
      const q = L.qs[i], b = QB[q.id], a = L.ans[i], name = o => o.startsWith('pic:') ? o.slice(4).replace(/svg:\w+/, 'صورة') : o;
      out.push(`- (${i + 1}) ${b.q.replace(/_{3,}/g, '___')}${b.t ? ' [نص: ' + TEXTS[b.t].title + ']' : ''}`);
      out.push(`  إجابته: ${a == null ? 'لم يُجب' : name(b.o[q.o[a]])}، والصحيح: ${name(b.o[0])}`);
    });
  }
  return out.join('\n');
}
function copyText(t) {
  const fall = () => { const ta = $('#ctext'); ta.hidden = false; ta.value = t; ta.focus(); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} toast(ok ? '✅ نُسخت النتيجة' : 'انسخ النص من المربع'); };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => toast('✅ نُسخت النتيجة، يمكنك لصقها في رسالة'), fall);
    else fall();
  } catch (e) { fall(); }
}

let PR = null;
function practice() {
  const L = ST.last;
  if (!L) return go('home');
  const g = grade(L);
  if (!g.wrong.length) return go('result');
  PR = { items: g.wrong.map(i => ({ id: L.qs[i].id, o: shuffle([0, 1, 2, 3]) })), ans: {} };
  app.innerHTML = `<div class="wrap">
    <div class="ebar"><div class="et"><b>🎯 تدرّب على أخطائك</b><small id="pcount"></small></div><button class="xbtn" id="back">النتيجة</button></div>
    <section class="box ptop">${ROBO()}<p>هذه الأسئلة التي أخطأت فيها أو تركتها. اختر الإجابة، وسترى التصحيح والشرح مباشرة.</p></section>
    <div id="pq">${PR.items.map((q, i) => card(q, i, 'practice')).join('')}</div>
    <section class="box pend" id="pend" hidden></section>
  </div>`;
  const list = $('#pq');
  cardTools(list, () => PR.items);
  list.addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    const c = o.closest('.qc'), i = +c.dataset.i;
    if (PR.ans[i] != null) return;
    const j = +o.dataset.j; PR.ans[i] = j;
    const ok = PR.items[i].o[j] === 0;
    c.outerHTML = card(PR.items[i], i, 'practice', j);
    sfx(ok ? 'ok' : 'no'); VO.say(ok ? 'right' : 'wrong');
    pstatus();
  });
  $('#back').onclick = () => go('result');
  pstatus();
  VO.say('practice');
}
function pstatus() {
  const n = PR.items.length, a = Object.keys(PR.ans).length, ok = PR.items.filter((q, i) => PR.ans[i] != null && q.o[PR.ans[i]] === 0).length;
  $('#pcount').textContent = `أجبت عن ${a} من ${n}، الصحيح منها ${ok}`;
  if (a < n) return;
  const el = $('#pend');
  el.hidden = false;
  el.innerHTML = `<div class="big">${ok === n ? '🏆' : '💪'}</div><p>أنهيت التدريب! أجبت إجابة صحيحة عن <b>${ok}</b> من <b>${n}</b>.</p>
    <div class="acts" style="grid-template-columns:1fr 1fr"><button class="btn w" id="pres">عودة إلى النتيجة</button><button class="btn" id="pnew">📝 اختبار جديد</button></div>`;
  $('#pres').onclick = () => go('result');
  $('#pnew').onclick = () => { const L = ST.last; newTest(draw(L.units, ST.set.listen), L.units.slice()); };
  setTimeout(() => { el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); if (ok === n) { FX.confetti(); sfx('win'); } }, 900);
  setTimeout(() => { if (screen === 'practice') VO.say('practiceend'); }, 2700);
}

/* ---------- start ---------- */
window.addEventListener('pagehide', save);
go('home');
