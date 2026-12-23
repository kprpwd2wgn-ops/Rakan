/* A new address. Every web address keeps its own copy of his progress, so when the program got a new one (Cloudflare,
   23 Dec 2026: «انقله الى كلودفلير») his stars could not follow by themselves. A link carries them: his progress, made
   small, stands behind the # of the address (#take=…), the part a browser keeps to itself and sends to no server.
   The page that opens such a link joins what it holds with what he has there, so nothing earned in either place is lost.
   Anyone can write a link, so only what a progress may hold is taken from it: a new thing saved in RS.P or RS.S must be
   added to clean() and join() too, or it stays behind (tools/read-move-check.js says so).
   The strip on the home screen, the parents' card and the messages are in app.js, under "a new address". */
window.RS = window.RS || {};
(function () {
'use strict';
const HOME = 'https://read.almuhimma.workers.dev/', OLD = 'https://kprpwd2wgn-ops.github.io/Rakan/read-with-sara-brian.html';
const keys = Object.keys;

/* ---------------- only what a progress may hold ---------------- */
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const int = (x, hi, lo) => Math.min(hi, Math.max(lo || 0, typeof x === 'number' && isFinite(x) ? Math.round(x) : 0));
const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
const like = re => x => typeof x === 'string' && re.test(x);
const isDay = like(/^20\d\d-[01]\d-[0-3]\d$/), isId = like(/^[a-z0-9][\w-]{0,39}$/i), isWord = like(/^[a-z][a-z' -]{0,39}$/i), isName = like(/^[a-z0-9][\w ]{0,29}$/i), isColor = like(/^#[0-9a-f]{6}$/i);
/* the last n good ones of a list; the good ones among {name: value} */
const list = (x, n, f) => (Array.isArray(x) ? x : []).map(f).filter(v => v != null).slice(-n);
const dict = (x, ok, f) => { const o = {}; if (isObj(x)) keys(x).slice(0, 5000).forEach(k => { const v = ok(k) ? f(x[k]) : null; if (v != null) o[k] = v; }); return o; };
const one = v => v ? 1 : null;

const run = r => isObj(r) && isDay(r.d) ? { d: r.d, s: int(r.s, 99999), w: int(r.w, 999), c: int(r.c, 999), a: int(r.a, 100), e: int(r.e, 999) } : null;
const reading = x => {                                             // what is kept for one story, or for one of his own texts
  if (!isObj(x)) return null;
  const o = { runs: list(x.runs, 30, run) };
  ['listen', 'echo', 'turns', 'solo'].forEach(k => { if (x[k]) o[k] = 1; });
  if (x.q != null) o.q = int(x.q, 9);
  if (x.pb) o.pb = int(x.pb, 999);
  return o;
};
const word = x => { if (!isObj(x)) return null; const o = { box: int(x.box, 3), seen: int(x.seen, 99999) }; if (x.add != null) o.add = x.add ? 1 : 0; return o; };
const meaning = x => { if (!isObj(x) || !str(x.w, 30)) return null; const o = { w: str(x.w, 30), d: str(x.d, 160), x: str(x.x, 160), p: str(x.p, 8) }; if (x.ar != null) o.ar = str(x.ar, 40); return o; };
const question = q => isObj(q) && str(q.q, 160) && str(q.a, 120) ? { q: str(q.q, 160), a: str(q.a, 120), o: list(q.o, 3, x => str(x, 120) || null) } : null;
const newStory = s => {                                            // a story Claude wrote for him
  if (!isObj(s) || !isId(s.id) || s.id[0] !== 'g') return null;
  const lines = list(s.lines, 20, l => Array.isArray(l) && (l[0] === 'sara' || l[0] === 'ryan') && str(l[1], 300) ? [l[0], str(l[1], 300)] : null);
  if (lines.length < 4) return null;
  return { id: s.id, t: str(s.t, 60), lv: int(s.lv, 4, 1), c: isColor(s.c) ? s.c : '#6b4fd8', blurb: str(s.blurb, 200), lines, words: list(s.words, 10, meaning), qs: list(s.qs, 4, question), build: [], gen: 1 };
};
const cert = c => isObj(c) && isId(c.sid) && isDay(c.d) ? { id: c.sid + '@' + c.d, sid: c.sid, t: str(c.t, 60), lv: int(c.lv, 4, 1), col: isColor(c.col) ? c.col : '#6b4fd8', d: c.d, show: int(c.show, 3), wpm: int(c.wpm, 999) } : null;
const plan = g => {                                                // P.go, the daily practice (app.js says what each part is)
  if (!isObj(g)) return null;
  const o = { sid: isId(g.sid) ? g.sid : '', sd: int(g.sd, 5, 1), d: isDay(g.d) ? g.d : '', done: {}, n: int(g.n, 9999) };
  if (isObj(g.done)) ['secret', 'words', 'story', 'sent', 'speed'].forEach(k => { if (g.done[k]) o.done[k] = g.done[k] === 's' ? 's' : 1; });
  o.hist = list(g.hist, 120, h => isObj(h) && isDay(h.d) ? { d: h.d, s: isId(h.s) ? h.s : '', sd: int(h.sd, 5, 1), k: int(h.k, 5), st: int(h.st, 999) } : null);
  ['sec', 'tip', 'drill'].forEach(k => { if (isId(g[k])) o[k] = g[k]; });
  if (g.secRv != null) o.secRv = !!g.secRv;
  if (g.words) o.words = list(g.words, 8, w => isWord(w) ? w : null);
  if (g.bt) o.bt = list(g.bt, 9, x => isId(x) ? x : null);
  if (isDay(g.fin)) o.fin = g.fin;
  ['s0', 'tries', 'show', 'rv', 'ri', 'past', 'lv', 'jm'].forEach(k => { if (g[k] != null) o[k] = int(g[k], 99999); });
  if (g.tk !== undefined) o.tk = isObj(g.tk) && isId(g.tk.sid) ? { sid: g.tk.sid, sd: int(g.tk.sd, 5, 1), done: list(g.tk.done, 3, x => x ? 1 : 0) } : null;
  return o;
};
/* {v: 1, p: a progress, s: settings} from anywhere → the same with only good parts, or null */
function clean(x) {
  if (!isObj(x) || !isObj(x.p)) return null;
  const p = x.p, o = RS.fresh(), my = isObj(p.my) ? p.my : {}, s = isObj(x.s) ? x.s : {}, set = {};
  o.stars = int(p.stars, 999999);
  o.days = [...new Set(list(p.days, 400, d => isDay(d) ? d : null))].sort();
  o.sec = dict(p.sec, isId, one); o.bld = dict(p.bld, isId, one); o.tips = dict(p.tips, isId, one); o.bg = dict(p.bg, isName, one);
  o.st = dict(p.st, isId, reading);
  o.drills = dict(p.drills, isId, d => { if (!isObj(d)) return null; const r = { n: int(d.n, 99999) }; if (d.best) r.best = int(d.best, 9999); return r; });
  o.words = dict(p.words, isWord, word);
  o.seen = dict(p.seen, isId, w => dict(w, isWord, one));
  o.dict = dict(p.dict, isWord, meaning);
  o.my = { text: str(my.text, 6000), runs: list(my.runs, 30, run) }; if (isObj(my.by)) o.my.by = dict(my.by, isId, reading);
  o.texts = list(p.texts, 6, t => isObj(t) && str(t.x, 6000) ? { t: str(t.t, 40), x: str(t.x, 6000) } : null);
  o.gen = list(p.gen, 20, newStory); o.certs = list(p.certs, 400, cert); o.go = plan(p.go);
  ['ar', 'colors', 'chunks', 'phr', 'mute'].forEach(k => { if (typeof s[k] === 'boolean') set[k] = s[k]; });
  if (s.size != null) set.size = int(s.size, 4, 1);
  ['rate', 'r0'].forEach(k => { if (s[k] >= 0.7 && s[k] <= 1.2) set[k] = +s[k]; });
  return { p: o, s: set };
}

/* ---------------- two progresses become one ---------------- */
const blank = p => !p.stars && !p.days.length && !keys(p.st).length && !keys(p.words).length && !p.certs.length && !p.gen.length && !p.texts.length && !(p.go && p.go.n);
const once = (L, id) => { const seen = new Set(); return L.filter(x => { const k = id(x); return seen.has(k) ? false : seen.add(k); }); };
const byDay = (a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0;
const each = (a, b, f) => { const o = Object.assign({}, b, a); keys(a).forEach(k => { if (b[k]) o[k] = f(a[k], b[k]); }); return o; };
const joinRuns = (a, b) => once((a.runs || []).concat(b.runs || []), JSON.stringify).sort(byDay).slice(-30);
const joinReading = (a, b) => { const o = Object.assign({}, b, a, { runs: joinRuns(a, b) }); ['q', 'pb'].forEach(k => { if (a[k] != null && b[k] != null) o[k] = Math.max(a[k], b[k]); }); return o; };
/* Both are clean. A day that is in both means that one began as a copy of the other, so its stars are not counted twice. */
function join(a, b) {
  const far = p => (p.go ? p.go.n : 0) * 1e6 + p.stars;
  if (far(b) > far(a)) [a, b] = [b, a];                            // the plan that goes on is the one with more finished days
  const o = RS.fresh();
  o.stars = a.days.some(d => b.days.includes(d)) ? Math.max(a.stars, b.stars) : a.stars + b.stars;
  o.days = [...new Set(a.days.concat(b.days))].sort().slice(-400);
  ['sec', 'bld', 'tips', 'bg', 'dict'].forEach(k => { o[k] = Object.assign({}, b[k], a[k]); });
  o.st = each(a.st, b.st, joinReading);
  o.drills = each(a.drills, b.drills, (x, y) => { const r = { n: Math.max(x.n, y.n) }, t = [x.best, y.best].filter(Boolean); if (t.length) r.best = Math.min(...t); return r; });
  o.words = each(a.words, b.words, (x, y) => { const r = { box: Math.max(x.box, y.box), seen: Math.max(x.seen, y.seen) }; if (x.add != null || y.add != null) r.add = x.add || y.add ? 1 : 0; return r; });
  o.seen = each(a.seen, b.seen, (x, y) => Object.assign({}, y, x));
  o.my = { text: a.my.text || b.my.text, runs: joinRuns(a.my, b.my) }; if (a.my.by || b.my.by) o.my.by = each(a.my.by || {}, b.my.by || {}, joinReading);
  o.texts = once(a.texts.concat(b.texts), t => t.x).slice(0, 6);
  o.gen = once(a.gen.concat(b.gen), s => s.id).slice(0, 20);
  o.certs = once(a.certs.concat(b.certs), c => c.id).sort(byDay);
  o.go = a.go || b.go;
  if (a.go && b.go) { const h = once(a.go.hist.concat(b.go.hist), x => x.d).sort(byDay); o.go = Object.assign({}, a.go, { hist: h.slice(-120), n: Math.max(a.go.n, b.go.n, h.length) }); }
  return o;
}

const flat = x => JSON.stringify(x, (k, v) => isObj(v) ? keys(v).sort().reduce((o, i) => { o[i] = v[i]; return o; }, {}) : v);
const same = (a, b) => flat(a) === flat(b);

/* ---------------- the link ---------------- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const through = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
/* z… is packed small, p… is plain (a browser from before 2023 cannot pack) */
async function link() {
  const u = new TextEncoder().encode(JSON.stringify({ v: 1, p: RS.P, s: RS.S }));
  let c; try { c = 'z' + b64(await through(u, new CompressionStream('deflate-raw'))); } catch (e) { c = 'p' + b64(u); }
  return HOME + '#take=' + c;
}
/* the code in a link, in the page's own # or in what a parent pasted ('' when there is none) */
const code = t => { const m = /(?:^|[#&?\s]|%23)take=([\w-]+)/.exec(t) || /^\s*([zp][\w-]{40,})\s*$/.exec(t); return m ? m[1] : ''; };
/* what a code holds: {p, s}, or null when it is not whole */
async function open(c) {
  if (!/^[zp][\w-]{8,400000}$/.test(c)) return null;
  try { const u = un64(c.slice(1)); return clean(JSON.parse(new TextDecoder().decode(c[0] === 'z' ? await through(u, new DecompressionStream('deflate-raw')) : u))); } catch (e) { return null; }
}
RS.move = { HOME, OLD, at: location.origin + '/' === HOME ? 'new' : OLD.startsWith(location.origin + '/') ? 'old' : '', clean, blank, join, same, link, code, open };
})();
