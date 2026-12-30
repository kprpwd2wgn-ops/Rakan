/* core.js — helpers, saved players, Arabic numbers and grammar. Loaded first; everything hangs off window.F */
(() => {
'use strict';
const F = window.F = {};

/* ---------- small helpers ---------- */
F.$ = (s, r = document) => r.querySelector(s);
F.$$ = (s, r = document) => [...r.querySelectorAll(s)];
F.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
F.esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
F.rand = n => Math.floor(Math.random() * n);
F.between = (a, b) => a + Math.random() * (b - a);
F.range = (a, b) => Array.from({length: Math.max(0, b - a + 1)}, (_, i) => a + i);
F.pick = a => a[F.rand(a.length)];
F.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = F.rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
F.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
F.wait = ms => new Promise(r => setTimeout(r, ms));
F.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
F.today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* A scope collects timers, listeners and frame loops, so that leaving a screen stops all of them at once. */
F.scope = () => {
  const off = []; let live = true;
  const s = {
    get live() { return live; },
    on(t, ev, fn, o) { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); return s; },
    after(ms, fn) { const h = setTimeout(() => live && fn(), ms); off.push(() => clearTimeout(h)); return h; },
    every(ms, fn) { const h = setInterval(() => live && fn(), ms); off.push(() => clearInterval(h)); return h; },
    wait(ms) { return new Promise(r => s.after(ms, r)); },
    /* fn(dt seconds, elapsed seconds); return false to stop */
    loop(fn) {
      let h, last = 0, run = true, t = 0;
      const tick = now => {
        if (!live || !run) return;
        const dt = last ? Math.min(F.step || .05, (now - last) / 1000) : 0; last = now;
        if (!s.paused) { t += dt; if (fn(dt, t) === false) { run = false; return; } }
        h = requestAnimationFrame(tick);
      };
      h = requestAnimationFrame(tick);
      const stop = () => { run = false; cancelAnimationFrame(h); };
      off.push(stop); return stop;
    },
    add(fn) { off.push(fn); },
    paused: false,
    end() { if (!live) return; live = false; off.splice(0).forEach(fn => { try { fn(); } catch (e) { console.warn(e); } }); },
  };
  return s;
};

/* ---------- players and saving ---------- */
const KEY = 'fannouk.v1';
const newPlayer = () => ({
  id: 'p' + Date.now().toString(36) + F.rand(1296).toString(36), name: '', g: 'm', fur: 'sand', digits: 'ar',
  wear: {}, own: [], pearls: 0, stars: {}, facts: {}, friends: [], best: {}, days: {}, seen: {}, mons: [], open: false, made: Date.now(), at: 0,
});
F.newPlayer = newPlayer;
F.root = {v: 1, cur: null, players: [], sfx: true, voice: true};
F.me = null;

F.load = data => {
  let r = data;
  if (!r) { try { r = JSON.parse(localStorage.getItem(KEY)); } catch (e) { r = null; } }
  if (r && Array.isArray(r.players)) {
    F.root = Object.assign({}, F.root, r); delete F.root.music;           // a setting of the first version
    F.root.players = r.players.map(p => Object.assign(newPlayer(), p));
  }
  F.me = F.root.players.find(p => p.id === F.root.cur) || null;
};
let saveT = 0;
F.save = () => {
  if (F.me) F.me.at = Date.now();
  clearTimeout(saveT);
  saveT = setTimeout(F.flush, 250);
};
F.keep = () => { try { localStorage.setItem(KEY, JSON.stringify(F.root)); } catch (e) { /* private mode: play on without saving here */ } };
F.flush = () => { clearTimeout(saveT); F.keep(); F.cloud?.push(); };
F.usePlayer = p => { F.root.cur = p ? p.id : null; F.me = p; F.save(); };

/* Two copies of one player (this device, another device): keep the best of both. */
F.merge = (a, b) => {
  if ((a.made || 0) !== (b.made || 0)) return (a.made || 0) > (b.made || 0) ? a : b;   // one of them was started again from the beginning
  const [n, o] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a];
  const max = (x = {}, y = {}) => { const r = {...x}; for (const k in y) r[k] = Math.max(r[k] || 0, y[k]); return r; };
  const most = (x = {}, y = {}, f) => { const r = {...x}; for (const k in y) if (!r[k] || (y[k][f] || 0) > (r[k][f] || 0)) r[k] = y[k]; return r; };
  const union = (x = [], y = []) => [...new Set([...x, ...y])];
  const each = (x = [], y = []) => { const m = new Map(); for (const v of [...x, ...y]) if ((v.at || 0) > (m.get(v.id)?.at ?? -1)) m.set(v.id, v); return [...m.values()].sort((p, q) => p.id < q.id ? -1 : 1); };   // things with an id: the later version of each
  return {...o, ...n, stars: max(n.stars, o.stars), best: max(n.best, o.best), facts: most(n.facts, o.facts, 'n'),
    days: most(n.days, o.days, 'q'), own: union(n.own, o.own), friends: union(n.friends, o.friends), mons: each(n.mons, o.mons), seen: {...o.seen, ...n.seen}};
};

/* Today's row in the play diary, for the streak and for the parents' corner */
F.day = () => {
  const d = F.me.days, k = F.today();
  if (!d[k]) { d[k] = {q: 0, ok: 0, ms: 0, st: 0}; const ks = Object.keys(d).sort(); while (ks.length > 90) delete d[ks.shift()]; }
  return d[k];
};
F.streak = () => {
  let n = 0; const d = new Date();
  const played = x => F.me.days[F.today(x)]?.q > 0;
  if (!played(d)) d.setDate(d.getDate() - 1);
  while (played(d)) { n++; d.setDate(d.getDate() - 1); }
  return n;
};

/* ---------- numbers ---------- */
const DIG = '٠١٢٣٤٥٦٧٨٩';
F.isAr = () => (F.me ? F.me.digits : 'ar') !== 'en';
F.num = n => F.isAr() ? String(n).replace(/\d/g, d => DIG[d]) : String(n);
F.toInt = s => parseInt(String(s).replace(/[٠-٩]/g, d => DIG.indexOf(d)).replace(/\D/g, ''), 10);
/* Arabic digits read right to left (١٢ ÷ ٣ = ٤), Western digits left to right (12 ÷ 3 = 4) */
F.dir = () => F.isAr() ? 'rtl' : 'ltr';

/* Big equation: numbers, operator strings, and null for the empty slot */
F.eq = (parts, cls = '', slot = '') =>
  `<span class="eq ${cls}" dir="${F.dir()}">${parts.map(p => p === null ? `<b class="slot">${slot}</b>` : typeof p === 'number' ? `<b>${F.num(p)}</b>` : `<i>${p}</i>`).join('')}</span>`;
/* Equation inside a sentence */
F.q = s => `<bdi class="q" dir="${F.dir()}">${F.num(s)}</bdi>`;

/* ---------- Arabic text ---------- */
/* {masculine|feminine} by the player's choice; {n:12} a number; [3 × 4 = 12] an inline equation; {name} */
F.t = s => {
  const h = String(s)
    .replace(/\{name\}/g, () => F.esc(F.me?.name || 'البطل'))
    .replace(/\{n:(\d+)\}/g, (_, n) => F.num(n))
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => F.me?.g === 'f' ? f : m)
    .replace(/\[([^\]]+)\]/g, (_, e) => F.q(e));
  return F.isAr() ? h : h.replace(/[٠-٩]/g, d => DIG.indexOf(d));     // sentences are written with ٣; players who chose 3 see 3
};
/* --cw and --ch on el: one percent of its width and height, kept up to date. Pictures size themselves from them. */
/* columns for n square tiles so that they come out as large as possible; --z is the tile's side */
F.grid = (host, n, max = 170, sc = F.now) => {
  const fit = () => {
    const W = host.clientWidth, H = host.clientHeight, gap = Math.max(6, Math.min(16, Math.min(W, H) * .022)); let best = [0, 1];
    for (let k = 2; k <= n; k++) { const r = Math.ceil(n / k), z = Math.min((W - gap * (k - 1)) / k, (H - gap * (r - 1)) / r, max) * (n % k ? .74 : 1); if (z > best[0] + .5) best = [z, k]; }
    const k = best[1], r = Math.ceil(n / k); host.style.setProperty('--k', k); host.style.setProperty('--gap', gap + 'px'); host.style.setProperty('--z', Math.floor(Math.min((W - gap * (k - 1)) / k, (H - gap * (r - 1)) / r, max)) + 'px');
  };
  fit(); const o = new ResizeObserver(fit); o.observe(host); sc?.add?.(() => o.disconnect()); return host;
};
F.fit = (el, sc = F.now) => {
  const set = () => { el.style.setProperty('--cw', el.clientWidth / 100 + 'px'); el.style.setProperty('--ch', el.clientHeight / 100 + 'px'); };
  set(); if (window.ResizeObserver) { const o = new ResizeObserver(set); o.observe(el); sc?.add(() => o.disconnect()); }
  return el;
};

/* Counted nouns. forms: one, two (nominative), twog (accusative/genitive), few (3-10), many (11-99), hundred */
F.count = (n, w, kase = 'g') => {
  if (n === 0) return `${F.num(0)} ${w.few}`;
  if (n === 1) return w.one;
  if (n === 2) return kase === 'n' ? w.two : w.twog;
  const r = n % 100;
  if (r >= 3 && r <= 10) return `${F.num(n)} ${w.few}`;
  if (r >= 11) return `${F.num(n)} ${w.many}`;
  return `${F.num(n)} ${w.hundred || w.many}`;
};

/* Numbers as words, for screen readers */
const ONES = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
F.words = n => n < 20 ? ONES[n] : n < 100 ? (n % 10 ? ONES[n % 10] + ' و' : '') + TENS[n / 10 | 0] : n < 200 ? 'مئة' + (n % 100 ? ' و' + F.words(n % 100) : '') : String(n);
F.say = parts => parts.map(p => p === null ? 'كم' : typeof p === 'number' ? F.words(p) : {'×': 'ضرب', '÷': 'على', '=': 'يساوي', '+': 'زائد', '−': 'ناقص'}[p] || p).join(' ');
})();
