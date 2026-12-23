/* Reads words written with a finger or a pencil (Typo Hunters). Runs in the page, nothing is sent anywhere.
   A small neural net (src/typo/hand.json, trained by tools/typo-hand.py on letters of about 100 handwriting fonts, bent and
   shaken) knows the shape of the 26 letters, small or big, and «not one letter». The strokes of a word are cut into pieces
   from left to right, and the best way to read the pieces as letters is chosen.
   HAND.read(strokes, {target, like}) -> {text, letters: [{c, p, alt: [...]}], sure}
   strokes: [[x0, y0, x1, y1, ...], ...]. The target (the word he was asked to write) and its usual mistakes only give him the benefit of the doubt
   where a letter could be read both ways, such as a u that looks like a v: a real mistake stays a mistake. */
(function (root) {
'use strict';
const S = 28, IN = 22, HAND = root.HAND = { ready: false };
/* what a reading costs: every letter a little; two letters that touch, or that come from one stroke, more; how far the asked word may be behind */
const K = HAND.K = { letter: 0.35, touch: 1.5, same: 1, margin: 2.1, each: 1.9 };
let W = null;
HAND.load = j => {
  const raw = typeof atob === 'function' ? Uint8Array.from(atob(j.d), c => c.charCodeAt(0)) : new Uint8Array(Buffer.from(j.d, 'base64')), q = new Int8Array(raw.buffer, raw.byteOffset, raw.length);
  W = {};
  for (const k in j.k) { const [sh, sc, at] = j.k[k]; if (Array.isArray(sc)) W[k] = Float32Array.from(sc); else { const n = sh.reduce((a, b) => a * b, 1), f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = q[at + i] * sc; W[k] = f; } }
  HAND.ready = true;
};
function conv(x, H, C, w, b, k, s, O) {
  const h = Math.ceil(H / s), tot = Math.max((h - 1) * s + k - H, 0), pad = tot >> 1, out = new Float32Array(h * h * O);
  for (let y = 0; y < h; y++) for (let z = 0; z < h; z++) {
    const o = (y * h + z) * O;
    for (let i = 0; i < O; i++) out[o + i] = b[i];
    for (let ky = 0; ky < k; ky++) {
      const yy = y * s + ky - pad; if (yy < 0 || yy >= H) continue;
      for (let kx = 0; kx < k; kx++) {
        const xx = z * s + kx - pad; if (xx < 0 || xx >= H) continue;
        const p = (yy * H + xx) * C, q = (ky * k + kx) * C * O;
        for (let c = 0; c < C; c++) { const v = x[p + c]; if (v === 0) continue; const r = q + c * O; for (let i = 0; i < O; i++) out[o + i] += v * w[r + i]; }
      }
    }
    for (let i = 0; i < O; i++) if (out[o + i] < 0) out[o + i] = 0;
  }
  return out;
}
function pool(x, H, C) {
  const h = Math.ceil(H / 2), out = new Float32Array(h * h * C).fill(-1e9);
  for (let y = 0; y < H; y++) for (let z = 0; z < H; z++) { const o = ((y >> 1) * h + (z >> 1)) * C, p = (y * H + z) * C; for (let c = 0; c < C; c++) if (x[p + c] > out[o + c]) out[o + c] = x[p + c]; }
  return out;
}
function dense(x, w, b, relu) { const O = b.length, out = Float32Array.from(b); for (let i = 0; i < x.length; i++) { const v = x[i]; if (v === 0) continue; for (let j = 0; j < O; j++) out[j] += v * w[i * O + j]; } if (relu) for (let j = 0; j < O; j++) if (out[j] < 0) out[j] = 0; return out; }
/* a 28 x 28 picture -> log probabilities of a..z and «not one letter» */
HAND.net = img => {
  let x = conv(img, 28, 1, W.c1, W.b1, 5, 2, 16);
  x = pool(conv(x, 14, 16, W.c2, W.b2, 3, 1, 32), 14, 32);
  x = pool(conv(x, 7, 32, W.c3, W.b3, 3, 1, 48), 7, 48);
  x = dense(dense(x, W.d1, W.e1, true), W.d2, W.e2, false);
  let m = -1e9, s = 0; for (const v of x) if (v > m) m = v; for (const v of x) s += Math.exp(v - m); const l = m + Math.log(s);
  return x.map(v => v - l);
};
/* strokes -> picture: the longest side is 22 pixels, the line about one pixel wide on each side */
HAND.draw = (strokes, r = 1.05) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of strokes) for (let i = 0; i < s.length; i += 2) { if (s[i] < x0) x0 = s[i]; if (s[i] > x1) x1 = s[i]; if (s[i + 1] < y0) y0 = s[i + 1]; if (s[i + 1] > y1) y1 = s[i + 1]; }
  const k = IN / Math.max(x1 - x0, y1 - y0, 1e-3), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, mid = (S - 1) / 2, img = new Float32Array(S * S);
  const dab = (ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, R = r + 0.5;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)); y <= Math.min(S - 1, Math.ceil(Math.max(ay, by) + R)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(S - 1, Math.ceil(Math.max(ax, bx) + R)); x++) {
      const t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0, d = Math.hypot(x - ax - t * dx, y - ay - t * dy), v = Math.max(0, Math.min(1, R - d)), i = y * S + x;
      if (v > img[i]) img[i] = v;
    }
  };
  for (const s of strokes) { const p = i => [(s[i] - cx) * k + mid, (s[i + 1] - cy) * k + mid]; if (s.length < 4) { const a = p(0); dab(a[0], a[1], a[0], a[1]); } for (let i = 2; i < s.length; i += 2) { const a = p(i - 2), b = p(i); dab(a[0], a[1], b[0], b[1]); } }
  return img;
};
const box = s => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < s.length; i += 2) { a = Math.min(a, s[i]); c = Math.max(c, s[i]); b = Math.min(b, s[i + 1]); d = Math.max(d, s[i + 1]); } return { x0: a, y0: b, x1: c, y1: d, w: c - a, h: d - b, cx: (a + c) / 2 }; };
const join = L => L.reduce((a, b) => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) }));
const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
/* a stroke that may hold several joined letters is cut where the pen runs along in a thin line */
function pieces(s, H) {
  const b = box(s);
  if (b.w < H * 1.05 || s.length < 24) return [s];
  const n = Math.max(12, Math.round(b.w / (H * 0.06))), lo = new Float32Array(n).fill(1e9), hi = new Float32Array(n).fill(-1e9), cross = new Uint8Array(n);
  const at = x => Math.max(0, Math.min(n - 1, Math.floor((x - b.x0) / b.w * n)));
  for (let i = 2; i < s.length; i += 2) {
    const u = at(s[i - 2]), v = at(s[i]), k = Math.max(1, Math.abs(v - u));
    for (let j = 0; j <= k; j++) { const c = Math.round(u + (v - u) * j / k), y = s[i - 1] + (s[i + 1] - s[i - 1]) * j / k; if (y < lo[c]) lo[c] = y; if (y > hi[c]) hi[c] = y; }
    if (u !== v) for (let c = Math.min(u, v); c < Math.max(u, v); c++) cross[c]++;
  }
  const cuts = [];
  for (let c = 2; c < n - 2;) {
    if (cross[c] === 1 && hi[c] - lo[c] < H * 0.2) { let e = c; while (e < n - 2 && cross[e] === 1 && hi[e] - lo[e] < H * 0.2) e++; const x = b.x0 + (c + e) / 2 / n * b.w; if (!cuts.length || x - cuts[cuts.length - 1] > H * 0.22) cuts.push(x); c = e + 1; } else c++;
  }
  if (!cuts.length) return [s];
  const out = []; let cur = [s[0], s[1]], side = cuts.filter(x => x < s[0]).length;
  for (let i = 2; i < s.length; i += 2) {
    const k = cuts.filter(x => x < s[i]).length;
    if (k !== side) { const x = cuts[Math.min(k, side)], t = (x - s[i - 2]) / ((s[i] - s[i - 2]) || 1), y = s[i - 1] + (s[i + 1] - s[i - 1]) * t; cur.push(x, y); out.push(cur); cur = [x, y]; side = k; }
    cur.push(s[i], s[i + 1]);
  }
  out.push(cur);
  return out.filter(p => p.length >= 4);
}
const ABC = 'abcdefghijklmnopqrstuvwxyz', TALL = 'bdfhklt';
HAND.read = (strokes, opt = {}) => {
  strokes = strokes.filter(s => s && s.length >= 2);
  if (!strokes.length || !W) return { text: '', letters: [], sure: 0 };
  let bs = strokes.map(box); const top = Math.max(...bs.map(b => Math.max(b.h, b.w * 0.6)));
  const H = med(bs.filter(b => b.h > top * 0.35).map(b => b.h).concat(bs.every(b => b.h <= top * 0.35) ? [top] : []));
  let units = strokes.flatMap((s, i) => pieces(s, H).map(p => ({ s: p, b: box(p), of: i })));
  if (units.length > 60) units = units.sort((a, b) => b.s.length - a.s.length).slice(0, 60);      // a scribble
  units.sort((a, b) => a.b.cx - b.b.cx);
  const n = units.length;
  const MAX = 5, seg = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let k = 1; k <= MAX && i + k <= n; k++) {
    const g = units.slice(i, i + k), b = join(g.map(u => u.b)); b.w = b.x1 - b.x0; b.h = b.y1 - b.y0;
    if (k > 1 && b.w > H * 2.1) break;
    // an empty gap inside a letter is unusual; one tiny dot alone is no letter
    let pen = 0; const xs = g.map(u => u.b).sort((a, c) => a.x0 - c.x0); let end = xs[0].x1;
    for (const u of xs.slice(1)) { if (u.x0 > end) pen += 5 * (u.x0 - end) / H; end = Math.max(end, u.x1); }
    if (pen > 3) continue;
    const lp = Array.from(HAND.net(HAND.draw(g.map(u => u.s))));
    if (Math.max(b.w, b.h) < H * 0.22) pen += 6;
    // a straight line as high as a small letter is an i whose dot was forgotten
    if (b.w < b.h * 0.3 && b.h < H * 1.15 && k === 1) { const m = Math.max(lp[8], lp[11]); lp[8] = Math.max(lp[8], m - 0.4); }
    seg[i].push({ k, lp, b, pen, best: Math.max(...lp.slice(0, 26)) });
  }
  // two letters that lie over each other should have been one
  const over = (a, b) => { const o = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), m = Math.max(1, Math.min(a.x1 - a.x0, b.x1 - b.x0)); return o > 0 ? 2.2 * Math.max(0, o / m - 0.3) : 0; };
  const near = (a, b) => {                      // the smallest distance between two strokes
    const g = H * 0.07; if (a.b.x0 > b.b.x1 + g || b.b.x0 > a.b.x1 + g || a.b.y0 > b.b.y1 + g || b.b.y0 > a.b.y1 + g) return 99;
    let m = 1e9; for (let i = 0; i < a.s.length; i += 2) for (let j = 0; j < b.s.length; j += 2) { const d = Math.abs(a.s[i] - b.s[j]) + Math.abs(a.s[i + 1] - b.s[j + 1]); if (d < m) m = d; } return m;
  };
  const cutAt = [0];                            // the price of ending a letter before piece i
  for (let i = 1; i < n; i++) { let v = 0; for (let a = Math.max(0, i - 3); a < i; a++) for (let b = i; b < Math.min(n, i + 3); b++) { if (units[a].of === units[b].of) v = Math.max(v, b === a + 1 ? K.same : K.same + 0.5); else if (near(units[a], units[b]) < H * 0.05) v = Math.max(v, K.touch); } cutAt.push(v); }
  const cost = (sg, c) => -(c < 0 ? sg.best : sg.lp[c]) + sg.pen + K.letter;
  const walk = word => {                       // word: letters to follow, or null to read freely
    const m = word ? word.length : 0, best = new Map([['0,0', { c: 0 }]]);
    for (let i = 0; i < n; i++) for (let j = 0; j <= (word ? m : 0); j++) {
      const here = best.get(i + ',' + j); if (!here) continue;
      if (word && j === m) continue;
      for (const sg of seg[i]) {
        const c = here.c + cutAt[i] + cost(sg, word ? word.charCodeAt(j) - 97 : -1) + (here.sg ? over(here.sg.b, sg.b) : 0), to = (i + sg.k) + ',' + (word ? j + 1 : 0), old = best.get(to);
        if (!old || c < old.c) best.set(to, { c, sg, from: here });
      }
    }
    const end = best.get(n + ',' + (word ? m : 0)); if (!end) return null;
    const path = []; for (let x = end; x.sg; x = x.from) path.unshift(x.sg);
    return { c: end.c, path };
  };
  const free = walk(null); if (!free) return { text: '', letters: [], sure: 0 };
  const tell = p => p.map(sg => { const o = sg.lp.slice(0, 26).map((v, i) => [v, ABC[i]]).sort((a, b) => b[0] - a[0]); return { c: o[0][1], p: Math.exp(o[0][0]), alt: o.slice(1, 5).map(x => x[1]), b: sg.b }; });
  let letters = tell(free.path), text = letters.map(l => l.c).join(''), given = false;
  const seen = text;
  // the asked word and its usual mistakes (opt.like) are read out of doubtful letters first
  const t = (opt.target || '').toLowerCase(), tries = [t, ...(opt.like || []).map(x => x.toLowerCase())].filter((x, i, l) => /^[a-z]+$/.test(x) && l.indexOf(x) === i);
  if (!tries.includes(text)) {
    let pick = null;
    for (const x of tries) { const f = walk(x); if (!f) continue; const c = f.c + (x === t ? 0 : 0.5); if (f.c - free.c < K.margin && f.path.every((sg, i) => sg.best - sg.lp[x.charCodeAt(i) - 97] < K.each) && (!pick || c < pick.c)) pick = { c, x, path: f.path }; }
    if (pick) { letters = tell(pick.path); letters.forEach((l, i) => { if (l.c !== pick.x[i]) { l.alt = [l.c, ...l.alt.filter(y => y !== pick.x[i])].slice(0, 4); l.c = pick.x[i]; } }); text = pick.x; given = true; }
  }
  return { text, letters, sure: Math.min(...letters.map(l => l.p)), given, seen, H };
};
if (typeof module !== 'undefined' && module.exports) module.exports = HAND;
})(typeof window !== 'undefined' ? window : globalThis);
