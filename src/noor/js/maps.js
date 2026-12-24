/* ===== خرائط الغزوات =====
   خريطة تُرى من فوق: كل نقطة جنود، والرايات تتحرك من حال إلى حال مع الحكاية.
   'map:badr 2' الحال الثانية من خريطة بدر، و'land:makkah,thawr,coast,quba,madinah' طريق على خريطة الجزيرة.
   المسلمون راية خضراء، وقريش حمراء، وغيرهم بلون العنبر. ولا يُرسم على الخريطة مكان النبي ﷺ بعلامة. */
const SIDE = { m: ['#1f7a54', '#e9fff2', '#0f4a32'], q: ['#a3272d', '#ffe3d6', '#5e1418'], x: ['#c9782e', '#fff0d2', '#6d3b10'], r: ['#5b4a86', '#efe6ff', '#2f2450'] };
const F = {}; // الخرائط
const DOT = {}; // صورة كل تشكيل
class Field {
  constructor(name, i) { this.name = name; this.spec = 'map:' + name; this.M = F[name]; this.key = ''; this.set(i, true); this.taps = []; }
  set(i, cut) {
    this.i = clamp(i | 0, 0, this.M.states.length - 1); const S = this.M.states[this.i]; this.from = cut ? null : this.snap(); this.S = S; this.t0 = null; return this;
  }
  snap() { const o = {}; for (const k in this.pos || {}) o[k] = { ...this.pos[k] }; return { u: o, v: this.view && [...this.view] }; }
  /* الموضع الآن بين الحال السابقة والتالية */
  tween(t) {
    const S = this.S, k = this.from ? ease(clamp((t - .15) / 1.9, 0, 1)) : 1, pos = {}, A = this.from ? this.from.u : {};
    for (const id in S.u) { const b = S.u[id], a = A[id]; pos[id] = { x: a ? lerp(a.x, b[0], k) : b[0], y: a ? lerp(a.y, b[1], k) : b[1], a: a ? 1 : this.from ? k : 1, mv: a && k < 1 && Math.hypot(a.x - b[0], a.y - b[1]) > 4 ? 1 : 0, o: b[2] || {} }; }
    for (const id in A) if (!S.u[id] && k < 1) pos[id] = { ...A[id], a: (1 - k) * A[id].a, mv: 0 };
    this.pos = pos; const V = S.view || this.M.view, B = this.from && this.from.v || V; this.view = V.map((v, j) => lerp(B[j], v, k)); return k;
  }
  build(W, H, dpr) { this.key = W + 'x' + H + 'x' + dpr; const [w, h] = this.M.size, q = Math.min(2.2, Math.max(1, Math.max(W / 560, H / 460) * dpr * .8)); this.q = q; const img = this.img = canvas(w * q, h * q), c = img.getContext('2d'); c.scale(q, q); parch(c, w, h, this.M.tone); this.M.paint(c); }
  draw(c, W, H, dpr, now) {
    if (this.key !== W + 'x' + H + 'x' + dpr) this.build(W, H, dpr); if (this.t0 === null) this.t0 = now; const t = now - this.t0, k = this.tween(t), [x0, y0, x1, y1] = this.view, s = Math.min(W / (x1 - x0), H / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, [w, h] = this.M.size; this.sc = s;
    c.fillStyle = this.M.edge || '#d9b27c'; c.fillRect(0, 0, W * dpr, H * dpr); c.save(); c.translate(W * dpr / 2, H * dpr / 2); c.scale(s * dpr, s * dpr); c.translate(-cx, -cy); c.drawImage(this.img, 0, 0, w, h);
    const z = clamp(1.15 / s, .55, 2.3); LBL = []; if (this.M.live) this.M.live(c, now, this.i, z); const own = LBL; LBL = [];
    for (const a of this.S.arrows || []) arrow(c, a, clamp((t - .5) / 1.2, 0, 1), now, z);
    const ids = Object.keys(this.pos).sort((a, b) => this.pos[a].y - this.pos[b].y); for (const id of ids) unit(c, this.M.units[id], this.pos[id], now, z);
    for (const L of [...(this.S.labels || []), ...(this.M.labels || [])]) lab(L[0], L[1], L[2], z, L[3]); this.names(c, [...LBL, ...own], W / s, H / s, cx, cy, s);
    for (const o of this.zone || []) { c.strokeStyle = '#fff'; c.lineWidth = 3 * z; c.setLineDash([9 * z, 7 * z]); c.lineDashOffset = -now * 20; c.beginPath(); c.arc(...o, 0, TAU); c.stroke(); c.setLineDash([]); }
    this.taps = this.taps.filter(p => now - p[4] < .7); for (const p of this.taps) { const u = (now - p[4]) / .7; c.globalAlpha = 1 - u; blob(c, p[0] + p[2] * easeOut(u) / s, p[1] + p[3] * easeOut(u) / s, 3 * z, 3 * z, '#fff6d6'); } c.globalAlpha = 1; c.restore(); this.inv = [s, W, H, cx, cy];
  }
  /* الأسماء آخرًا: كل اسم داخل الصورة وتحت العنوان، ولا يركب اسم على اسم */
  names(c, L, w, h, cx, cy, s) {
    const x0 = cx - w / 2 + 6 / s, x1 = cx + w / 2 - 6 / s, y0 = cy - h / 2 + (this.free ? 4 : Math.min(66, h * s * .2)) / s, y1 = cy + h / 2 - 5 / s, D = [];
    for (const [t, X, Y, z, o, a] of L) {
      const f = Math.max((o.f || 21) * z, 14 / s), hw = wide(c, t) * f / 2, hh = f * .5; if (X + hw < x0 || X - hw > x1 || Y + hh < cy - h / 2 - 10 / s || Y - hh > y1 + 5 / s) continue; const x = clamp(X, x0 + hw, Math.max(x0 + hw, x1 - hw)); let y = clamp(Y, y0 + hh, y1 - hh), up = 0;
      for (let i = 0; i < 8; i++) { const q = D.find(d => Math.abs(d[0] - x) < d[2] + hw - 2 / s && Math.abs(d[1] - y) < d[3] + hh - 1 / s); if (!q) break; const dn = q[1] + q[3] + hh, u = q[1] - q[3] - hh; up = up || (y < q[1] ? -1 : 1); if (up < 0 && u - hh < y0) up = 1; if (up > 0 && dn + hh > y1) up = -1; y = up < 0 ? u : dn; }
      D.push([x, y, hw, hh]); c.globalAlpha = a; label(c, t, x, y, 1, { ...o, f }); c.globalAlpha = 1;
    }
  }
  /* من نقطة على الشاشة إلى نقطة على الخريطة */
  un(px, py) { const [s, W, H, cx, cy] = this.inv; return [(px - W / 2) / s + cx, (py - H / 2) / s + cy]; }
  px(x, y) { const [s, W, H, cx, cy] = this.inv; return [(x - cx) * s + W / 2, (y - cy) * s + H / 2]; }
}
const parch = (c, w, h, tone = ['#f0d7a2', '#dcb67c']) => {
  const g = c.createRadialGradient(w * .5, h * .45, 40, w * .5, h * .5, Math.max(w, h) * .7); g.addColorStop(0, tone[0]); g.addColorStop(1, tone[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = rng(w + h); c.lineWidth = 1.1;
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 120; c.strokeStyle = fade('#a87846', .16); for (let j = 0; j < 4; j++) { c.beginPath(); for (let a = 0; a <= 22; a++) { const q = a / 22 * TAU, rr = (R - j * R * .2) * (1 + .16 * Math.sin(q * 3 + i) + .08 * Math.sin(q * 5 + i * 2)); a ? c.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * .62) : c.moveTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * .62); } c.closePath(); c.stroke(); } }
  for (let i = 0; i < 150; i++) { c.fillStyle = fade(i % 2 ? '#8d5c40' : '#fff3d8', .22); c.fillRect(r() * w, r() * h, 1.6 + r() * 2, 1.6); }
};
const on = (c, n, x, y, o, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); P[n](c, o); c.restore(); };
const hill = (c, x, y, w, h, seed, o = {}) => { blob(c, x + w * .03, y, w * .52, h * .16, 'rgba(90,50,40,.18)'); on(c, 'mount', x, y, { w, h, seed, peaks: 3, col: '#a8765a', lit: '#ffe2b0', shade: '#6b4a4a', haze: '#f0d7a2', far: .04, ...o }); };
const grove = (c, x, y, w, h, n, seed = 1, s = 34) => { const r = rng(seed * 13), L = Array.from({ length: n }, () => [x + (r() - .5) * w, y + (r() - .5) * h, s * (.8 + r() * .5)]).sort((a, b) => a[1] - b[1]); blob(c, x, y, w * .56, h * .62, 'rgba(95,140,70,.3)'); L.forEach((p, i) => on(c, 'palm', p[0], p[1], { h: p[2], seed: i + seed, dates: 0, lean: (r() - .5) * .2 })); };
const lava = (c, x, y, w, h, seed) => { const r = rng(seed * 7); c.fillStyle = 'rgba(70,52,56,.34)'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, k = 1 + (r() - .5) * .16; c.lineTo(x + Math.cos(a) * w / 2 * k, y + Math.sin(a) * h / 2 * k); } c.fill(); for (let i = 0; i < w * h / 520; i++) { const a = r() * TAU, k = Math.sqrt(r()) * .94, X = x + Math.cos(a) * w / 2 * k, Y = y + Math.sin(a) * h / 2 * k; on(c, 'stone', X, Y, { s: 6 + r() * 7, seed: i + 1, col: '#5b4a4e', lit: '#a89a9a' }); } };
const town = (c, x, y, n, seed = 1, s = 26) => { const r = rng(seed * 17); Array.from({ length: n }, () => [x + (r() - .5) * s * 4.6, y + (r() - .5) * s * 2.1]).sort((a, b) => a[1] - b[1]).forEach((p, i) => on(c, 'house', p[0], p[1], { w: s * (1 + r() * .3), h: s * .75, seed: i + seed })); };
const path = (c, pts, w = 4, col = 'rgba(255,248,226,.75)', dash = [10, 9]) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.restore(); };
const FONT = "'Rakkas',serif";
let LBL = []; const lab = (t, x, y, z = 1, o = {}, a = 1) => LBL.push([t, x, y, z, o, a]), WID = {}, wide = (c, t) => { if (WID[t]) return WID[t]; c.save(); c.font = `100px ${FONT}`; const w = c.measureText(t).width / 100; c.restore(); if (document.fonts.status === 'loaded') WID[t] = w; return w; };
const label = (c, s, x, y, z = 1, o = {}) => { const f = (o.f || 21) * z; c.save(); c.font = `${f}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = f * .3; c.strokeStyle = o.dark ? 'rgba(20,20,40,.75)' : 'rgba(255,246,222,.94)'; c.fillStyle = o.col || (o.dark ? '#fff3d8' : '#4a2c26'); c.direction = 'rtl'; c.strokeText(s, x, y); c.fillText(s, x, y); c.restore(); };
const arrow = (c, [x1, y1, x2, y2, side = 'm', bend = 0], k, now, z) => {
  if (k <= 0) return; const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend, q = u => [(1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2], e = easeOut(k), n = 24, col = SIDE[side][0];
  c.save(); c.lineCap = 'round'; for (const [w, f] of [[13, 'rgba(255,246,222,.9)'], [7.5, col]]) { c.strokeStyle = f; c.lineWidth = w * z; if (f === col) { c.setLineDash([15 * z, 11 * z]); c.lineDashOffset = -now * 34 * z; } c.beginPath(); for (let i = 0; i <= n; i++) { const p = q(i / n * e * .95); i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.setLineDash([]); } const a = q(e), b = q(Math.max(0, e - .06)), an = Math.atan2(a[1] - b[1], a[0] - b[0]); c.translate(...a); c.rotate(an); for (const [s, f] of [[19, 'rgba(255,246,222,.95)'], [13.5, col]]) { c.fillStyle = f; poly(c, [[s * z * .95, 0], [-s * z * .7, -s * z * .85], [-s * z * .35, 0], [-s * z * .7, s * z * .85]]); c.fill(); } c.restore();
};
/* كتيبة: مربع من النقاط وراية وعدد. each: كم رجلًا في النقطة */
const troop = u => { const k = u.k + u.n + u.side; if (DOT[k]) return DOT[k]; const N = Math.round(u.n / (u.each || 1)), cols = u.cols || Math.ceil(Math.sqrt(N * 2.2)), rows = Math.ceil(N / cols), g = u.gap || 5.4, q = 3, i = canvas((cols + 1) * g * q, (rows + 1) * g * q), c = i.getContext('2d'), S = SIDE[u.side]; c.scale(q, q); for (let j = 0; j < N; j++) { const x = (j % cols + 1) * g + (Math.floor(j / cols) % 2 ? g * .25 : 0), y = (Math.floor(j / cols) + 1) * g; blob(c, x + .4, y + .7, g * .4, g * .36, 'rgba(50,20,20,.35)'); blob(c, x, y, g * .4, g * .4, S[0]); blob(c, x - g * .1, y - g * .12, g * .15, g * .15, S[1]); } return DOT[k] = { i, w: (cols + 1) * g, h: (rows + 1) * g }; };
const unit = (c, u, p, now, z) => {
  c.save(); c.globalAlpha = p.a; c.translate(p.x, p.y); const S = SIDE[u.side], b = p.mv ? Math.sin(now * 15) * 1.6 : 0;
  if (u.kind === 'cav') { const n = u.show || 5, s = .3 * (u.s || 1); for (let i = 0; i < n; i++) { c.save(); c.translate(((i % 3) - 1) * 30 * (u.s || 1) + (i > 2 ? 14 : 0), Math.floor(i / 3) * 17 * (u.s || 1)); if (p.o.flip) c.scale(-1, 1); P.horse(c, { s, col: ['#8a4b2c', '#2f2228', '#a8703f'][i % 3], saddle: S[0], gait: p.mv ? 2 : 0, ph: i }, now); c.restore(); } }
  else if (u.kind === 'caravan') { for (let i = 0; i < 4; i++) { c.save(); c.translate((i - 1.5) * 31, (i % 2) * 5); if (p.o.flip) c.scale(-1, 1); P.camel(c, { s: .3, load: 2, gait: 1, ph: i, blanket: S[0] }, now); c.restore(); } }
  else if (u.kind === 'camp') { for (let i = 0; i < (u.show || 5); i++) { c.save(); c.translate(((i % 3) - 1) * 32 + (i > 2 ? 16 : 0), Math.floor(i / 3) * 17); P.cone(c, { w: 28, trim: S[0], col: u.side === 'm' ? '#f7ecd6' : '#d9c6b0' }); c.restore(); } }
  else { const T = troop(u); c.fillStyle = 'rgba(80,40,30,.13)'; rbox(c, -T.w / 2 - 3, -T.h / 2 - 2 + b, T.w + 6, T.h + 6, 7); c.fill(); c.drawImage(T.i, -T.w / 2, -T.h / 2 + b, T.w, T.h); }
  const top = u.kind ? -14 : -troop(u).h / 2; if (u.flag !== 0) { c.save(); c.translate(0, top + 5); P.flag(c, { h: 44 * z, w: 27 * z, col: S[0], edge: u.side === 'q' ? '#2a2430' : '#fff', k: p.x }, now); c.restore(); }
  const y = u.kind ? (u.kind === 'cav' ? 22 : 28) * (u.s || 1) + 12 * z : troop(u).h / 2 + 15 * z; if (p.a > .5 && (u.t || p.o.t)) lab(p.o.t || u.t, p.x, p.y + y, z, { f: 17, col: S[2] }, p.a); c.restore();
};
/* ---------- خريطة غرب الجزيرة والشام: الشمال فوق ---------- */
const LAND = { makkah: [39.83, 21.42, 'مكة', 'kaaba'], madinah: [39.61, 24.47, 'المدينة', 'palm'], badr: [38.79, 23.78, 'بدر', 'well'], thawr: [40.02, 21.12, 'غار ثور', 'cave'], coast: [39.0, 22.35, '', ''], coast2: [39.0, 23.1, '', ''], quba: [39.66, 24.24, 'قباء', ''], uhud: [39.72, 24.75, 'أُحُد', 'mount'], khaybar: [39.35, 25.75, 'خيبر', 'gate'], hudaybiyah: [39.42, 21.5, 'الحديبية', 'tree'], hunayn: [40.42, 21.62, 'حُنين', ''], taif: [40.62, 21.12, 'الطائف', 'wall'], tabuk: [36.57, 28.38, 'تبوك', 'tent'], mutah: [35.7, 31.1, 'مؤتة', 'banner'], sham: [36.3, 33.2, 'الشام', ''], hijr: [37.95, 26.8, 'الحِجْر', 'cave'], najd: [42.3, 25.0, 'نجد', ''], habasha: [38.4, 15.6, 'الحبشة', ''], jeddah: [39.2, 21.5, '', ''], hamra: [39.45, 24.27, 'حمراء الأسد', 'fire'], riqa: [40.6, 25.0, 'ذات الرقاع', 'rock'], marr: [39.72, 21.68, 'مَرّ الظهران', 'fire'], yemen: [43.5, 15.8, 'اليمن', ''] };
const geo = (lon, lat) => [(lon - 33.4) * 100, (34.4 - lat) * 100];
F.land = {
  size: [1120, 2000], view: [420, 880, 980, 1440], tone: ['#efd39c', '#d9ae74'], edge: '#d9ae74', units: {}, states: [{ u: {} }],
  paint(c) {
    const S = [[34.9, 29.5], [35.1, 28.1], [35.6, 27.3], [36.5, 26.0], [37.2, 25.0], [38.05, 24.1], [38.5, 23.4], [38.95, 22.6], [39.1, 21.7], [39.35, 20.8], [40.1, 19.9], [40.8, 19.0], [41.4, 17.8], [42.3, 16.4], [42.7, 15.0], [42.7, 14.2]].map(p => geo(...p)), g = c.createLinearGradient(0, 400, 700, 1900); g.addColorStop(0, '#3f93ab'); g.addColorStop(1, '#2a6f8f'); c.fillStyle = g; c.beginPath(); c.moveTo(-20, 480); c.lineTo(...S[0]); for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.lineTo(930, 2010); c.lineTo(560, 2010); const W = [[39.3, 15.8], [38.0, 18.0], [37.2, 19.8], [36.9, 21.2], [35.6, 23.0], [34.9, 24.8], [34.0, 26.6], [33.3, 28.2]].map(p => geo(...p)); W.forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,248,226,.65)'; c.lineWidth = 5; c.stroke(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; const r = rng(6); for (let i = 0; i < 120; i++) { const x = r() * 900, y = 400 + r() * 1600; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 5, x + 26, y); c.stroke(); } c.restore(); c.fillStyle = '#3f93ab'; c.beginPath(); c.ellipse(90, 90, 120, 200, .3, 0, TAU); c.fill();
    [[560, 760, 150, 60, 3], [470, 640, 170, 70, 5], [420, 520, 150, 56, 7], [640, 860, 150, 52, 9], [735, 1105, 130, 44, 11], [762, 1240, 120, 42, 13], [820, 1420, 150, 60, 15], [860, 1560, 180, 72, 17], [900, 1700, 190, 78, 19], [1000, 1840, 190, 80, 21], [330, 380, 130, 46, 23], [820, 760, 140, 44, 25]].forEach(m => hill(c, ...m, { far: .12 }));
    label(c, 'البحر الأحمر', 318, 1130, 1, { f: 27, dark: 1, col: '#e6f6f8' });
  },
  live(c, now, i, z) { const R = this.route; if (!R) return; const pts = R.map(k => geo(...LAND[k])), cum = [0]; for (let j = 1; j < pts.length; j++) cum[j] = cum[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); const L = cum[cum.length - 1], t = now - this.t, k = L ? clamp((t - .7) / clamp(L / 130, 1.6, 4.5), 0, 1) : 1, D = L * ease(k), at = d => { let j = 1; while (j < cum.length - 1 && cum[j] < d) j++; const u = cum[j] - cum[j - 1] ? (d - cum[j - 1]) / (cum[j] - cum[j - 1]) : 0; return [lerp(pts[j - 1][0], pts[j][0], u), lerp(pts[j - 1][1], pts[j][1], u), pts[j][0] - pts[j - 1][0]]; };
    if (L) { for (const [w, col, da] of [[11, 'rgba(255,248,226,.9)', []], [6, '#b3262e', [12 * z, 9 * z]]]) { c.save(); c.strokeStyle = col; c.lineWidth = w * z; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(da); c.beginPath(); c.moveTo(...pts[0]); for (let j = 1; j < pts.length && cum[j - 1] < D; j++) cum[j] <= D ? c.lineTo(...pts[j]) : c.lineTo(...at(D).slice(0, 2)); c.stroke(); c.restore(); } }
    [...new Set([...R, ...(this.also || [])])].forEach(k2 => { const [lo, la, n, o] = LAND[k2]; if (!n) return; const [x, y] = geo(lo, la); c.save(); c.translate(x, y); blob(c, 0, 0, 11 * z, 8 * z, '#fff6de'); blob(c, 0, 0, 6.5 * z, 4.6 * z, '#b3262e'); if (o && P[o]) { c.save(); c.translate(0, -5 * z); c.scale(z, z); o === 'kaaba' ? P.kaaba(c, { w: 36 }) : o === 'palm' ? (P.palm(c, { h: 44, seed: 2 }), c.translate(20, 2), P.palm(c, { h: 34, seed: 4, lean: -.1 })) : o === 'mount' ? P.mount(c, { w: 66, h: 26, seed: 112, peaks: 4, col: '#a4513d', lit: '#f0b27e', shade: '#5b2c33' }) : o === 'well' ? P.well(c, { s: 13 }) : 0; c.restore(); } else if (o) OBJ.put(c, o, 0, -27 * z, 44 * z); c.restore(); if (k2 !== this.hide) lab(n, x, y + 20 * z, z, { f: 21 }); });
    if (L && !this.plain) { const p = at(D); c.save(); c.translate(p[0], p[1] - 4 * z); c.scale(p[2] > 0 ? -z : z, z); P.camel(c, { s: .42, load: 2, gait: k < 1 ? 1 : 0 }, now); c.restore(); } },
};
class Land extends Field {
  constructor(spec) { super('land', 0); this.spec = spec; const [r, also] = spec.slice(5).split('+'), R = r.split(','), A = (also || '').split(',').filter(Boolean), P0 = [...R, ...A].map(k => geo(...LAND[k])), xs = P0.map(p => p[0]), ys = P0.map(p => p[1]), pad = 95, x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad * .8, w = Math.max(320, x1 - x0), h = Math.max(300, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; this.M = Object.assign(Object.create(F.land), { route: R, also: A, view: [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2] }); this.S = { u: {} }; }
  draw(c, W, H, dpr, now) { if (this.M.t === undefined) this.M.t = now; const [x0, y0, x1, y1] = this.M.view, w = x1 - x0, h = y1 - y0, a = W / H; /* لا نخرج عن حدود الخريطة */ const vw = Math.max(w, h * a), vh = vw / a; let cx = clamp((x0 + x1) / 2, vw / 2, 1120 - vw / 2), cy = clamp((y0 + y1) / 2, vh / 2, 2000 - vh / 2); if (vw > 1120) cx = 560; if (this.free) { cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; } this.S = { u: {}, view: [cx - vw / 2, cy - vh / 2, cx + vw / 2, cy + vh / 2] }; super.draw(c, W, H, dpr, now); }
}
/* ---------- بدر ---------- */
F.badr = {
  size: [1000, 800], view: [170, 90, 830, 710], edge: '#dcb67c',
  units: { m: { side: 'm', n: 313, cols: 29, t: 'المسلمون ٣١٣' }, q: { side: 'q', n: 1000, cols: 45, gap: 5, t: 'قريش نحو ١٠٠٠', k: 'q' }, k: { side: 'x', kind: 'caravan', t: 'القافلة', flag: 0 }, h: { side: 'q', kind: 'cav', t: 'خيل قريش', flag: 0 } },
  paint(c) { c.fillStyle = '#3f93ab'; c.beginPath(); c.moveTo(0, 60); c.bezierCurveTo(120, 200, 60, 420, 110, 560); c.bezierCurveTo(140, 680, 90, 760, 130, 800); c.lineTo(0, 800); c.fill(); c.strokeStyle = 'rgba(255,248,226,.7)'; c.lineWidth = 5; c.stroke(); hill(c, 520, 130, 420, 100, 101, { peaks: 4 }); hill(c, 850, 250, 260, 110, 103); hill(c, 860, 700, 300, 110, 105); on(c, 'dune', 420, 330, { w: 330, h: 40, deep: 26, a: '#f7e0ae', b: '#d9ab6c' }); on(c, 'dune', 500, 640, { w: 420, h: 52, deep: 26, a: '#f7e0ae', b: '#d9ab6c' }); path(c, [[780, 0], [700, 140], [610, 260]]); path(c, [[640, 800], [600, 680], [560, 600]]); path(c, [[170, 800], [180, 560], [200, 300], [250, 0]]); for (const [x, y] of [[430, 430], [520, 410], [600, 436], [500, 470]]) on(c, 'well', x, y, { s: 15 }); grove(c, 700, 420, 90, 40, 6, 3, 40); },
  labels: [['إلى المدينة ↗', 712, 70, { f: 17 }], ['إلى مكة ↓', 706, 742, { f: 17 }], ['ساحل البحر', 118, 330, { f: 17, dark: 1 }], ['آبار بدر', 520, 496, { f: 18 }]],
  states: [
    { u: { k: [230, 260, { flip: 0 }], m: [650, 250] }, arrows: [[585, 285, 535, 365, 'm', .1]] },
    { u: { k: [190, 640], m: [540, 330], q: [560, 660] }, arrows: [[226, 330, 196, 560, 'x', .1], [600, 780, 566, 712, 'q', 0]] },
    { u: { m: [520, 386], q: [540, 650] } },
    { u: { m: [500, 356], q: [510, 560] }, arrows: [[440, 520, 440, 440, 'q', 0], [570, 390, 570, 486, 'm', 0]] },
    { u: { m: [510, 520], q: [610, 740] }, arrows: [[540, 590, 600, 690, 'm', -.1]] },
  ],
};
/* ---------- أُحُد ---------- */
F.uhud = {
  size: [1000, 800], view: [150, 60, 850, 720], edge: '#dcb67c',
  units: { m: { side: 'm', n: 650, each: 5, cols: 19, t: 'المسلمون ٧٠٠' }, a: { side: 'm', n: 50, each: 1, cols: 10, gap: 6, t: 'الرماة ٥٠', k: 'a' }, q: { side: 'q', n: 2800, each: 10, cols: 28, t: 'قريش ٣٠٠٠', k: 'q' }, h: { side: 'q', kind: 'cav', show: 6, s: 1.15, t: 'خيل قريش ٢٠٠' }, a1: { side: 'm', n: 10, cols: 5, gap: 6, t: 'بقي نحو ١٠', k: 'a1' } },
  paint(c) { hill(c, 500, 214, 900, 190, 112, { peaks: 6, flat: .2, col: '#a4513d', lit: '#f0b27e', shade: '#5b2c33' }); c.strokeStyle = '#8fb7c0'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 520); c.bezierCurveTo(240, 480, 330, 560, 560, 530); c.bezierCurveTo(760, 500, 860, 560, 1000, 530); c.stroke(); c.strokeStyle = '#c6dfe2'; c.lineWidth = 5; c.stroke(); hill(c, 600, 486, 150, 62, 8, { peaks: 2, col: '#b0694c', lit: '#ffd9a8', shade: '#6a3a3c' }); grove(c, 280, 700, 240, 70, 14, 5, 38); grove(c, 800, 690, 200, 70, 10, 7, 38); town(c, 520, 730, 9, 3, 24); },
  labels: [['جبل أُحُد', 470, 96, { f: 27, col: '#5e2a22' }], ['جبل الرماة', 600, 506, { f: 17 }], ['المدينة ↓', 520, 770, { f: 19 }]],
  states: [
    { u: { q: [300, 440], m: [470, 300] } },
    { u: { q: [300, 440], m: [460, 306], a: [600, 416], h: [210, 330] } },
    { u: { q: [220, 560], m: [330, 420], a: [600, 416], h: [170, 420] }, arrows: [[410, 330, 300, 470, 'm', .1]] },
    { u: { q: [200, 560], m: [330, 430], a1: [600, 414], a: [450, 470, { t: 'نزلوا للغنائم' }], h: [220, 640] }, arrows: [[570, 430, 490, 462, 'm', .1]] },
    { u: { q: [240, 520], m: [380, 400], h: [560, 330] }, arrows: [[250, 650, 700, 380, 'q', .42], [720, 370, 610, 330, 'q', .1]] },
    { u: { m: [520, 236], q: [320, 520], h: [230, 420] }, arrows: [[420, 380, 500, 270, 'm', .1]] },
    { u: { q: [150, 720], m: [520, 300] }, arrows: [[300, 560, 190, 670, 'q', 0]] },
  ],
};
/* ---------- الخندق ---------- */
F.khandaq = {
  size: [1000, 860], view: [130, 60, 870, 800], edge: '#dcb67c',
  units: { m: { side: 'm', n: 3000, each: 10, cols: 30, t: 'المسلمون ٣٠٠٠' }, q: { side: 'q', n: 4000, each: 10, cols: 27, t: 'قريش وحلفاؤها', k: 'q' }, g: { side: 'x', n: 6000, each: 10, cols: 33, t: 'غطفان ومن معها', k: 'g' }, h: { side: 'q', kind: 'cav', flag: 0 } },
  paint(c) { hill(c, 560, 96, 760, 86, 112, { peaks: 6, flat: .2, col: '#a4513d', lit: '#f0b27e', shade: '#5b2c33' }); lava(c, 120, 520, 210, 470, 3); lava(c, 890, 500, 200, 500, 5); hill(c, 430, 500, 170, 74, 17, { peaks: 2 }); grove(c, 500, 760, 560, 110, 34, 9, 40); town(c, 520, 610, 13, 5, 25); on(c, 'mosque', 520, 570, { w: 86 }); },
  live(c, now, i, z) { if (i < 1) return; const k = i === 1 ? .55 : 1, A = [[205, 420], [290, 352], [400, 330], [520, 322], [640, 330], [740, 352], [812, 396]], n = Math.round((A.length - 1) * k * 10); const pt = u => { const j = Math.min(A.length - 2, Math.floor(u)), f = u - j; return [lerp(A[j][0], A[j + 1][0], f), lerp(A[j][1], A[j + 1][1], f)]; }; for (const [w, col] of [[30, '#c98f62'], [22, '#4a2c30'], [12, '#2c1a26']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let q = 0; q <= n; q++) { const p = pt(q / 10); q ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); } if (i === 1) { const p = pt(n / 10); OBJ.put(c, 'spade', p[0] + 6, p[1] - 22 + Math.sin(now * 6) * 5, 52 * z); } },
  labels: [['جبل أُحُد', 570, 120, { f: 20 }], ['حَرّة واقم', 892, 500, { f: 18, dark: 1 }], ['حَرّة الوَبَرة', 116, 520, { f: 18, dark: 1 }], ['جبل سَلْع', 420, 518, { f: 17 }], ['نخيل المدينة', 500, 800, { f: 19 }]],
  states: [
    { u: { m: [540, 440] } },
    { u: { m: [540, 440] }, labels: [['حفر الخندق', 420, 292, { f: 20, col: '#5e2a22' }]] },
    { u: { m: [530, 424], q: [350, 210], g: [690, 200] }, labels: [['الخندق', 520, 362, { f: 20, dark: 1 }]], arrows: [[350, 250, 380, 306, 'q', 0], [690, 246, 670, 306, 'x', 0]] },
    { u: { m: [530, 424], q: [350, 200], g: [690, 190], h: [520, 270] }, labels: [['الخندق', 520, 362, { f: 20, dark: 1 }]] },
    { u: { m: [530, 424], q: [230, 90], g: [860, 90] }, labels: [['الخندق', 520, 362, { f: 20, dark: 1 }]], arrows: [[350, 230, 250, 130, 'q', 0], [690, 230, 830, 130, 'x', 0]] },
  ],
};
/* ---------- خيبر ---------- */
F.khaybar = {
  size: [1000, 800], view: [130, 60, 870, 740], edge: '#c9b272', tone: ['#ead69a', '#c9b272'],
  units: { m: { side: 'm', n: 1400, each: 10, cols: 20, t: 'المسلمون نحو ١٤٠٠' }, r: { side: 'm', kind: 'cav', show: 3, t: 'حامل الراية' } },
  paint(c) { lava(c, 60, 300, 180, 520, 3); lava(c, 950, 420, 170, 560, 5); for (const [x, y, w, h, s] of [[330, 300, 230, 60, 3], [560, 230, 220, 60, 5], [760, 300, 210, 56, 7], [320, 520, 220, 54, 9], [620, 500, 250, 66, 11]]) on(c, 'mount', x, y, { w, h, seed: s, mesa: 1, col: '#a8765a', lit: '#ffe2b0', shade: '#6b4a4a' }); for (const [x, y, w] of [[330, 246, 110], [560, 176, 110], [760, 250, 100], [320, 472, 104], [620, 440, 140]]) on(c, 'fort', x, y, { w }); grove(c, 450, 390, 190, 60, 12, 3, 40); grove(c, 720, 400, 170, 60, 11, 5, 40); grove(c, 200, 400, 120, 110, 9, 7, 40); grove(c, 480, 610, 330, 60, 16, 11, 42); path(c, [[560, 800], [540, 700], [500, 640]]); },
  labels: [['حصن ناعم', 330, 322, { f: 18 }], ['حصن الصَّعْب', 560, 252, { f: 18 }], ['حصن القَموص', 620, 524, { f: 20 }], ['حصن الوَطيح', 320, 544, { f: 18 }], ['حصن السُّلالم', 760, 322, { f: 18 }], ['إلى المدينة ↓', 640, 724, { f: 18 }]],
  states: [{ u: { m: [500, 690] } }, { u: { m: [450, 400] }, arrows: [[420, 370, 360, 300, 'm', .1]] }, { u: { m: [470, 590], r: [560, 560] }, arrows: [[566, 540, 610, 470, 'm', .1]] }, { u: { m: [520, 420] } }],
};
/* ---------- مؤتة ---------- */
F.mutah = {
  size: [1000, 800], view: [120, 60, 880, 740], edge: '#a9a45c', tone: ['#d3cd86', '#a9a45c'],
  units: { l: { side: 'm', n: 800, each: 10, cols: 8, t: 'الميسرة', flag: 0, k: 'l' }, c: { side: 'm', n: 1400, each: 10, cols: 14, t: 'المسلمون ٣٠٠٠', k: 'c' }, w: { side: 'm', n: 800, each: 10, cols: 8, t: 'الميمنة', flag: 0, k: 'w' }, b1: { side: 'r', n: 60000, each: 100, cols: 40, gap: 5, k: 'b1', t: '' }, b2: { side: 'r', n: 60000, each: 100, cols: 40, gap: 5, k: 'b2', t: 'الروم ومن معهم: ٢٠٠ ألف في كتب السيرة' }, b3: { side: 'r', n: 60000, each: 100, cols: 40, gap: 5, k: 'b3', t: '' }, d: { side: 'm', kind: 'cav', show: 6, t: 'غبار خلف الجيش', flag: 0 } },
  paint(c) { hill(c, 160, 170, 260, 80, 3, { col: '#8f8a58' }); hill(c, 860, 190, 260, 90, 5, { col: '#8f8a58' }); hill(c, 850, 760, 280, 80, 7, { col: '#a8765a' }); grove(c, 180, 620, 120, 70, 8, 3, 34); town(c, 800, 560, 6, 3, 22); path(c, [[520, 800], [510, 690]]); },
  labels: [['قرية مؤتة', 800, 610, { f: 18 }], ['إلى المدينة ↓', 620, 716, { f: 18 }]],
  states: [
    { u: { l: [370, 520], c: [500, 530], w: [630, 520], b1: [280, 220], b2: [500, 190], b3: [720, 220] } },
    { u: { l: [380, 440], c: [500, 450], w: [620, 440], b1: [290, 270], b2: [500, 250], b3: [710, 270] }, arrows: [[500, 410, 500, 320, 'm', 0]] },
    { u: { w: [370, 470, { t: 'الميمنة' }], c: [500, 480], l: [630, 470, { t: 'الميسرة' }], b1: [290, 240], b2: [500, 220], b3: [710, 240], d: [500, 620] }, arrows: [[620, 520, 400, 520, 'm', .22], [390, 420, 610, 420, 'm', .22]] },
    { u: { w: [420, 680], c: [520, 690], l: [620, 680], b1: [290, 230], b2: [500, 210], b3: [710, 230] }, arrows: [[520, 520, 520, 630, 'm', 0]] },
  ],
};
/* ---------- فتح مكة ---------- */
F.fath = {
  size: [1000, 860], view: [130, 70, 870, 800], edge: '#dcb67c',
  units: { a: { side: 'm', n: 3000, each: 10, cols: 22, t: 'من أعلى مكة', k: 'a' }, z: { side: 'm', n: 2500, each: 10, cols: 20, t: 'الزُّبير', k: 'z' }, k: { side: 'm', n: 2500, each: 10, cols: 20, t: 'خالد', k: 'k' }, s: { side: 'm', n: 2000, each: 10, cols: 18, t: 'الأنصار', k: 's' } },
  paint(c) { hill(c, 230, 330, 300, 150, 3); hill(c, 780, 350, 320, 160, 5); hill(c, 240, 660, 320, 130, 7); hill(c, 790, 690, 320, 140, 9); town(c, 420, 400, 6, 3, 25); town(c, 600, 410, 6, 5, 25); town(c, 430, 560, 6, 7, 25); town(c, 600, 570, 6, 9, 25); on(c, 'kaaba', 512, 498, { w: 66 }); },
  labels: [['مكة', 512, 330, { f: 27, col: '#5e2a22' }]],
  states: [{ u: { a: [540, 130], z: [400, 130], s: [270, 170], k: [690, 150] } }, { u: { a: [560, 230], z: [440, 220], s: [200, 480], k: [512, 730] }, arrows: [[560, 270, 530, 410, 'm', 0], [430, 260, 480, 420, 'm', 0], [250, 480, 440, 490, 'm', -.1], [512, 690, 512, 560, 'm', 0]] }, { u: { a: [590, 420], z: [430, 420], s: [400, 540], k: [620, 560] } }],
};
/* ---------- حنين ---------- */
F.hunayn = {
  size: [1000, 860], view: [150, 70, 850, 780], edge: '#cda475', tone: ['#ecd0a0', '#cda475'],
  units: { m: { side: 'm', n: 12000, each: 40, cols: 14, t: 'المسلمون ١٢ ألفًا' }, f: { side: 'm', n: 100, each: 1, cols: 12, t: 'الثابتون', k: 'f' }, s1: { side: 'm', n: 3000, each: 40, cols: 10, k: 's1', flag: 0 }, s2: { side: 'm', n: 3000, each: 40, cols: 10, k: 's2', flag: 0 }, h1: { side: 'x', n: 1600, each: 20, cols: 8, k: 'h1', t: 'كمين هوازن' }, h2: { side: 'x', n: 1600, each: 20, cols: 8, k: 'h2', t: 'كمين هوازن' }, h3: { side: 'x', n: 2400, each: 20, cols: 14, k: 'h3', t: 'هوازن وثقيف' } },
  paint(c) { hill(c, 190, 420, 360, 230, 181, { peaks: 2 }); hill(c, 830, 430, 360, 240, 182, { peaks: 2 }); hill(c, 200, 690, 330, 190, 183, { peaks: 2 }); hill(c, 820, 700, 330, 200, 184, { peaks: 2 }); path(c, [[500, 840], [510, 600], [480, 400], [510, 200], [500, 60]], 26, 'rgba(255,244,214,.5)', []); },
  labels: [['وادي حُنين', 505, 420, { f: 22, col: '#5e2a22' }], ['إلى مكة ↓', 500, 800, { f: 17 }]],
  states: [{ u: { m: [505, 700], h3: [505, 130] } }, { u: { m: [500, 500], h1: [285, 330], h2: [720, 330], h3: [505, 130] } }, { u: { f: [505, 440], s1: [420, 660], s2: [610, 680], h1: [350, 340], h2: [650, 340], h3: [505, 200] }, arrows: [[330, 340, 440, 420, 'x', 0], [680, 340, 570, 420, 'x', 0], [470, 480, 430, 610, 'm', 0], [540, 480, 600, 620, 'm', 0]] }, { u: { m: [505, 470], h1: [330, 260], h2: [690, 260], h3: [505, 170] }, arrows: [[430, 640, 470, 540, 'm', 0], [600, 650, 545, 540, 'm', 0]] }, { u: { m: [505, 330], h3: [560, 90] }, arrows: [[505, 260, 530, 130, 'm', 0]] }],
};
/* ---------- الحديبية ---------- */
const view = spec => { const s = spec.trim(); if (s.startsWith('map:')) { const [n, i] = s.slice(4).split(' '); return new Field(n, +i || 0); } if (s.startsWith('land:')) return new Land(s); return new Scene(s); };
