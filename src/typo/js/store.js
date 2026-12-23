/* What Typo Hunters remembers, and what it decides from that: the entry test, spaced review, the daily mission, stars, coins,
   ranks and badges. Kept in this browser only (rakan-typo-v1). No page needed: tools/typo-check.js runs it with a pretend clock. */
(function (root) {
'use strict';
const SV = root.SV = {}, KEY = 'rakan-typo-v1';
let BOOK = null, W = {}, S = {}, Z = {}, LIST = [];
SV.now = () => new Date();
const two = n => (n < 10 ? '0' : '') + n;
SV.date = (d = SV.now()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
/* days since 2026-01-01, by the clock on his wall */
SV.day = (s = SV.date()) => { const [y, m, d] = s.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 864e5); };

SV.load = book => {
  BOOK = SV.book = book; W = SV.W = {}; S = SV.S = {}; Z = SV.Z = {}; LIST = SV.LIST = [];
  book.zones.forEach((z, zi) => { Z[z.id] = z; z.i = zi; z.secrets.forEach((s, si) => { S[s.id] = s; s.z = z; s.i = si; s.n = LIST.length; LIST.push(s); s.words.forEach(w => { w.sp = s.sp; w.sec = s; W[w.w] = w; }); }); });
  // the same kind of Typo comes in several colours: number them
  const count = {}; LIST.forEach(s => { s.k = count[s.sp] = (count[s.sp] === undefined ? 0 : count[s.sp] + 1); });
  let d = null; seen = kept(); try { d = JSON.parse(seen || 'null'); } catch (e) { }
  SV.d = Object.assign(SV.fresh(), d || {}); SV.d.set = Object.assign(SV.fresh().set, SV.d.set);
  for (const w of SV.d.my) own(w);
  return SV.d;
};
SV.fresh = () => ({ v: 1, born: SV.date(), me: { name: '', col: 0 }, set: { voice: 1, sfx: 1, pad: 'keys', abc: 0, len: 1, auto: 1 }, t: null, w: {}, s: {}, b: {}, co: 0, pk: {}, day: null, log: [], er: [], sp: {}, nb: [], bs: {}, bg: {}, my: [], ui: {}, wr: 0, gm: 0 });
/* The program can be open in two tabs (every link he taps opens a new one). The tab that wrote last is right: a tab that finds something
   other than what it read or wrote itself saves nothing, and starts again from what is there (onstale), so an old tab never wipes out a
   new day. must: his own wish to put something else in its place (start all over, or the game he brings) */
let timer = 0, seen = null;
const kept = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
SV.stale = () => { const s = kept(); return s !== null && s !== seen; };
SV.save = (now, must) => { clearTimeout(timer); const go = () => { if (!must && SV.stale()) { if (SV.onstale) SV.onstale(); return; } try { const s = JSON.stringify(SV.d); localStorage.setItem(KEY, s); seen = s; } catch (e) { } }; if (now) go(); else timer = setTimeout(go, 150); };
SV.wipe = () => { SV.d = SV.fresh(); SV.save(true, true); };

/* a word of his own, from school or from his writing: no clip, no lesson */
function own(w) { if (!W[w]) W[w] = { w, m: [], c: [w], p: '📝', clue: '', s: '', g: root.TH ? root.TH.sounds(w) : '', own: true, sec: null }; return W[w]; }
SV.addOwn = w => { w = String(w).trim(); if (!/^[A-Za-z][A-Za-z']{1,17}$/.test(w)) return null; const have = W[w] || W[w.toLowerCase()]; if (have && !have.own) { SV.touch(have.w); return have; } if (!SV.d.my.includes(w)) SV.d.my.push(w); const o = own(w); SV.touch(w); SV.save(); return o; };
SV.dropOwn = w => { SV.d.my = SV.d.my.filter(x => x !== w); delete SV.d.w[w]; SV.save(); };
/* a word he should meet soon */
SV.touch = w => { const r = SV.d.w[w]; if (!r) SV.d.w[w] = [0, SV.day(), 0, 0]; else if (r[1] > SV.day()) r[1] = SV.day(); };

/* ---------- spaced review: box 0-7, back after so many days ---------- */
const GAP = SV.GAP = [0, 1, 2, 4, 8, 16, 35, 70];
SV.box = w => (SV.d.w[w] || [-1])[0];
/* one written word: right at the first try or not; wrote: what he wrote. A word he has never missed climbs two steps at a time: it is
   easy for him, and should not take the place of the others. practice (a game): the word does not climb, it only waits until tomorrow */
SV.mark = (w, ok, wrote, sp, practice) => {
  const t = SV.day(), r = SV.d.w[w] || (SV.d.w[w] = [0, t, 0, 0]), D = SV.today();
  r[2]++; D.n++; if (ok) D.r++;
  if (ok) { if (practice) { r[0] = Math.max(1, r[0]); if (r[1] <= t) r[1] = t + 1; } else if (r[1] <= t || r[2] === 1) { r[0] = Math.min(7, r[0] + (r[3] ? 1 : 2)); r[1] = t + GAP[r[0]]; } }
  else {
    r[3]++; r[0] = Math.max(0, r[0] - 2); r[1] = t + 1;
    if (wrote) { SV.d.er.push([t, w, wrote, sp || 'far']); if (SV.d.er.length > 500) SV.d.er.splice(0, 100); }
    if (sp) { const k = SV.d.sp[sp] || (SV.d.sp[sp] = [0, 0]); k[0]++; }
  }
  SV.save();
};
SV.fixed = sp => { if (sp) { const k = SV.d.sp[sp] || (SV.d.sp[sp] = [0, 0]); k[1]++; SV.save(); } };
SV.caught = id => !!(SV.d.s[id] && SV.d.s[id].st);
SV.stars = id => (SV.d.s[id] && SV.d.s[id].st) || 0;
SV.known = () => LIST.filter(s => SV.caught(s.id));
const shuffle = SV.shuffle = (a, rnd = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
SV.pick = a => a[Math.floor(Math.random() * a.length)];
/* words due today: those that have waited longest for their size of gap come first, and a word he has missed counts double */
const late = w => { const r = SV.d.w[w]; return (SV.day() - r[1] + 1) / GAP[Math.max(1, r[0])] * (r[3] ? 2 : 1); };
SV.due = () => { const t = SV.day(); return Object.keys(SV.d.w).filter(w => W[w] && SV.d.w[w][1] <= t && SV.d.w[w][2] > 0).sort((a, b) => late(b) - late(a) || SV.d.w[a][0] - SV.d.w[b][0]); };
SV.hard = (n = 20) => Object.keys(SV.d.w).filter(w => W[w] && SV.d.w[w][3] > 0 && SV.d.w[w][0] < 5).sort((a, b) => (SV.d.w[b][3] - SV.d.w[b][0] * 0.7) - (SV.d.w[a][3] - SV.d.w[a][0] * 0.7)).slice(0, n);
/* the kinds of mistakes he makes most, lately */
SV.weak = () => { const n = {}, from = SV.day() - 21; for (const e of SV.d.er) if (e[0] >= from && e[3] !== 'far') n[e[3]] = (n[e[3]] || 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a]).map(k => [k, n[k]]); };
/* words for a warm-up or a game: due and hard words first, then unseen words of rules he knows (does he use the rule on a new word?) */
SV.words = (n, opt = {}) => {
  const ok = w => W[w] && (!opt.test || opt.test(W[w])) && !(opt.not || []).includes(w), out = [], add = l => { for (const w of l) if (out.length < n && ok(w) && !out.includes(w)) out.push(w); };
  const weak = SV.weak().slice(0, 2).map(x => x[0]), seen = w => SV.d.w[w] && SV.d.w[w][2] > 0;
  if (opt.first) add(opt.first);
  const due = SV.due(); add(due.slice(0, Math.ceil(n * 0.65)));
  const fresh = shuffle(SV.known().flatMap(s => s.words.map(w => w.w)).filter(w => !seen(w)));
  add([...fresh.filter(w => weak.includes(W[w].sp)), ...fresh].slice(0, Math.max(2, Math.ceil(n * 0.35))));
  add(due); add(shuffle(SV.hard(12))); add(fresh);
  add(shuffle(Object.keys(SV.d.w).filter(seen)));
  if (out.length < n) { const z = LIST.filter(s => s.z.i <= Math.max(0, SV.level())); add(shuffle(z.flatMap(s => s.words.map(w => w.w)))); }
  if (out.length < n) add(shuffle(Object.keys(W).filter(w => !W[w].own)));
  return out.map(w => W[w]);
};

/* ---------- the entry test: three words a zone, easy to hard ---------- */
SV.TEST = [['fish', 'clock', 'friend'], ['cake', 'train', 'boat'], ['rabbit', 'kitchen', 'picnic'], ['night', 'nurse', 'flower'], ['stopped', 'babies', 'making'], ['knee', 'photo', 'giant'], ["don't", 'table', 'noise'], ['beautiful', 'station', 'neighbor']];
/* ans: [[word, right?], ...]. The first zone with two mistakes is where he starts; before it, only the secrets he missed are left */
SV.place = ans => {
  const right = Object.fromEntries(ans.map(a => [a[0], a[1]]));
  let z = SV.TEST.findIndex(ws => ws.some(w => w in right) && ws.filter(w => right[w]).length <= 1);
  if (z < 0) z = SV.TEST.findIndex(ws => !ws.some(w => w in right)); if (z < 0) z = 8;
  const day = SV.day(), missed = new Set(ans.filter(a => !a[1]).map(a => W[a[0]].sec.id));
  LIST.forEach(s => { if (s.z.i < z && !missed.has(s.id) && !SV.d.s[s.id]) SV.d.s[s.id] = { st: 1, by: 'test', d: day }; });
  SV.d.t = { d: day, z, ans: ans.map(a => [a[0], a[1] ? 1 : 0, a[2] || '']) };
  ans.forEach(([w, ok, wrote, sp]) => { const r = SV.d.w[w] = [ok ? 3 : 0, day + (ok ? 4 : 1), 1, ok ? 0 : 1]; if (!ok && wrote) SV.d.er.push([day, w, wrote, sp || 'far']); if (!ok && sp) { const k = SV.d.sp[sp] || (SV.d.sp[sp] = [0, 0]); k[0]++; } });
  SV.save(true); return z;
};
/* the zone he works in now */
SV.level = () => { const s = SV.next(); return s ? s.z.i : 7; };
SV.next = () => LIST.find(s => !SV.caught(s.id)) || null;
SV.zoneDone = z => Z[z].secrets.every(s => SV.caught(s.id));
SV.zoneWork = z => Z[z].secrets.some(s => SV.d.s[s.id] && SV.d.s[s.id].by !== 'test');
SV.bossDue = () => { const z = BOOK.zones.find(z => SV.zoneDone(z.id) && SV.zoneWork(z.id) && !SV.d.b[z.id]); return z ? z.id : null; };
/* a Typo the test let go, or one caught long ago, comes back when two of its words go wrong in one week */
SV.back = () => { const from = SV.day() - 7, n = {}; for (const e of SV.d.er) if (e[0] >= from && W[e[1]] && W[e[1]].sec) { const s = W[e[1]].sec.id; (n[s] = n[s] || new Set()).add(e[1]); } return LIST.filter(s => SV.caught(s.id) && n[s.id] && n[s.id].size >= 2 && SV.day() - (SV.d.s[s.id].d || 0) > 6 && (SV.d.s[s.id].re || 0) < SV.day() - 7); };

/* ---------- days and the mission ---------- */
SV.today = () => {
  const d = SV.date();
  if (!SV.d.day || SV.d.day.d !== d) { if (SV.d.day && (SV.d.day.n || SV.d.day.m)) { SV.d.log.push(SV.d.day); if (SV.d.log.length > 400) SV.d.log.shift(); } SV.d.day = { d, n: 0, r: 0, m: 0, c: [], w: 0, st: null, ms: null, end: 0 }; }
  return SV.d.day;
};
SV.days = () => [...SV.d.log, SV.d.day].filter(Boolean);
SV.missionDays = () => SV.days().filter(x => x.end).length;
SV.streak = () => { const s = new Set(SV.days().filter(x => x.end || x.n >= 10).map(x => SV.day(x.d))); let t = SV.day(), n = 0; if (!s.has(t)) t--; while (s.has(t)) { n++; t--; } return n; };
const WRITE = ['sent', 'own', 'story', 'free', 'sent', 'paper', 'own', 'story'], GAMES = SV.GAMES = ['invasion', 'snake', 'code', 'spy', 'bee', 'race', 'cross', 'detective'];
/* today's steps; made once a day: a short warm-up, a secret (or a boss), writing, a game */
SV.mission = () => {
  const D = SV.today(); if (D.st) return D.st;
  const st = [], boss = SV.bossDue(), next = SV.next(), back = SV.back()[0], wr = WRITE[SV.d.wr % WRITE.length], gm = GAMES[SV.d.gm % GAMES.length];
  if (!SV.d.t) st.push({ k: 'test' });
  else if (Object.keys(SV.d.w).length >= 6) st.push({ k: 'warm' });
  if (boss) st.push({ k: 'boss', z: boss });
  else if (back && SV.missionDays() % 3 === 2) st.push({ k: 'secret', s: back.id, back: 1 });
  else if (next || !SV.d.t) st.push({ k: 'secret', s: SV.d.t ? next.id : '' });
  else st.push({ k: 'master' });
  if (SV.d.t) st.push({ k: 'write', a: wr });
  st.push({ k: 'game', g: gm });
  if (SV.d.set.len === 0 && st.length > 3) st.splice(st.findIndex(x => x.k === (SV.missionDays() % 2 ? 'game' : 'write')), 1);
  D.st = st; SV.save(); return st;
};
/* the secret of the first day is known only after the test */
SV.fill = () => { const st = SV.mission(), s = st.find(x => x.k === 'secret' && !x.s); if (s) { const n = SV.next(); if (n) s.s = n.id; else s.k = 'master'; } SV.save(); };
SV.step = () => SV.mission().find(x => !x.ok) || null;
SV.stepDone = k => { const st = SV.mission(), x = st.find(q => !q.ok && (!k || q.k === k)); if (!x) return false; x.ok = 1; if (x.k === 'write') SV.d.wr++; if (x.k === 'game') SV.d.gm++; if (st.every(q => q.ok)) { SV.today().end = 1; SV.coins(20); } SV.save(true); return true; };
/* minutes at work: a pause of more than two minutes is not counted */
let last = 0; SV.tick = () => { const t = SV.now().getTime(), d = t - last; last = t; if (d > 0 && d < 120000) { SV.today().m += d / 60000; SV.save(); } };
SV.coins = n => { SV.d.co = Math.max(0, SV.d.co + n); if (n > 0) SV.today().co = (SV.today().co || 0) + n; SV.save(); };

/* a secret's Typo is caught */
SV.catch = (id, stars) => { const o = SV.d.s[id] || {}, first = !o.st || o.by === 'test'; SV.d.s[id] = { st: Math.max(o.st || 0, stars), d: SV.day(), n: (o.n || 0) + 1, re: o.st ? SV.day() : 0 }; const D = SV.today(); if (!D.c.includes(id)) D.c.push(id); SV.coins(first ? 20 + stars * 10 : 10); SV.save(true); return first; };
SV.beat = (z, stars) => { SV.d.b[z] = { st: Math.max((SV.d.b[z] || {}).st || 0, stars), d: SV.day() }; SV.today().c.push('boss-' + z); SV.coins(80); SV.save(true); };
const RANKS = SV.RANKS = [[0, 'Rookie'], [2, 'Agent'], [6, 'Super Agent'], [12, 'Detective'], [18, 'Chief Detective'], [24, 'Inspector'], [32, 'Chief Inspector'], [40, 'Captain'], [48, 'Master of Words']];
SV.count = () => LIST.filter(s => SV.d.s[s.id] && SV.d.s[s.id].by !== 'test' && SV.d.s[s.id].st).length;
SV.fixedSigns = () => LIST.filter(s => SV.caught(s.id)).length;
SV.rank = (n = SV.fixedSigns()) => { let r = 0; RANKS.forEach((x, i) => { if (n >= x[0]) r = i; }); return r; };
const learned = SV.learned = () => Object.keys(SV.d.w).filter(w => SV.d.w[w][0] >= 3).length;
const BADGES = SV.BADGES = [
  ['first', 'First catch', 'Catch your first Typo', '🎯', () => SV.count() >= 1], ['ten', 'Typo hunter', 'Catch 10 Typos', '🕵️', () => SV.count() >= 10], ['all', 'City of light', 'Fix all 48 signs', '🌆', () => SV.fixedSigns() >= 48],
  ['s3', 'Three days', '3 days in a row', '🔥', () => SV.streak() >= 3], ['s7', 'One week', '7 days in a row', '📅', () => SV.streak() >= 7], ['s14', 'Two weeks', '14 days in a row', '⚡', () => SV.streak() >= 14], ['s30', 'One month', '30 days in a row', '🏆', () => SV.streak() >= 30],
  ['w50', '50 words', '50 words you know well', '📗', () => learned() >= 50], ['w150', '150 words', '150 words you know well', '📘', () => learned() >= 150], ['w300', '300 words', '300 words you know well', '📙', () => learned() >= 300], ['w500', '500 words', '500 words you know well', '📕', () => learned() >= 500],
  ['wr1', 'Writer', 'Save your first writing', '✏️', () => SV.d.nb.length >= 1], ['wr10', 'Author', 'Save 10 writings', '📝', () => SV.d.nb.length >= 10], ['wr25', 'Book writer', 'Save 25 writings', '📚', () => SV.d.nb.length >= 25],
  ['fix', 'Self fixer', 'Fix 25 mistakes by yourself', '🛠️', () => Object.values(SV.d.sp).reduce((a, x) => a + x[1], 0) >= 25], ['three', 'Triple star', '3 stars on 5 signs', '🌟', () => LIST.filter(s => SV.stars(s.id) >= 3).length >= 5], ['bee', 'Show star', '15 words in the Spelling Show', '🎤', () => (SV.d.bs.bee || 0) >= 15],
  ['park', 'Park builder', 'Put 6 things in the park', '🎡', () => Object.keys(SV.d.pk).length >= 6],
];
/* badges won just now */
SV.newBadges = () => { const out = BADGES.filter(b => !SV.d.bg[b[0]] && b[4]()); out.forEach(b => { SV.d.bg[b[0]] = SV.day(); }); if (out.length) SV.save(); return out; };

/* ---------- moving progress to another device ---------- */
SV.pack = () => 'TYPO1:' + btoa(unescape(encodeURIComponent(JSON.stringify(SV.d))));
/* A code can come from anywhere, in a link too, so only what this program itself would write is taken from it: the parts it knows, each of
   its own kind, and no < > & " in them, except in his own texts, which are always shown through esc() */
const HIS = /^\.(nb\.\d+\.[xt]|er\.\d+\.2|t\.ans\.\d+\.2|ui\.draft)$/;
const clean = (v, at) => typeof v === 'string' ? (HIS.test(at) ? v : v.replace(/[<>&"]/g, '')) : Array.isArray(v) ? v.map((x, i) => clean(x, at + '.' + i)) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter(k => !/[<>&"]|^__proto__$/.test(k)).map(k => [k, clean(v[k], at + '.' + k)])) : v;
SV.read = s => {
  try {
    const obj = x => !!x && typeof x === 'object', j = JSON.parse(decodeURIComponent(escape(atob(String(s).trim().replace(/^TYPO1:/, ''))))), d = SV.fresh(); if (!obj(j) || !obj(j.w) || !obj(j.s) || !obj(j.set)) return null;
    for (const k in d) if (d[k] === null ? obj(j[k]) : typeof j[k] === typeof d[k] && j[k] !== null && Array.isArray(j[k]) === Array.isArray(d[k])) d[k] = clean(j[k], '.' + k);
    d.set = Object.assign(SV.fresh().set, d.set); d.my = d.my.filter(x => typeof x === 'string'); for (const k of ['nb', 'log', 'er']) d[k] = d[k].filter(obj); for (const k of ['w', 's', 'b', 'sp']) for (const x in d[k]) if (!obj(d[k][x])) delete d[k][x];
    return d;
  } catch (e) { return null; }
};
/* a game in a few numbers, to choose between two */
SV.tell = d => ({ name: d.me.name || '', signs: LIST.filter(s => d.s[s.id] && d.s[s.id].st).length, coins: Math.round(+d.co) || 0, words: Object.keys(d.w).filter(w => d.w[w][0] >= 3).length, any: Object.keys(d.w).length + d.nb.length + d.my.length > 0 });
SV.take = d => { SV.d = d; for (const w of d.my) own(w); SV.save(true, true); };
SV.unpack = s => { const d = SV.read(s); if (d) SV.take(d); return !!d; };
if (typeof module !== 'undefined' && module.exports) module.exports = SV;
})(typeof window !== 'undefined' ? window : globalThis);
