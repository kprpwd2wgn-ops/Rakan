/* ===== الرسم: الأدوات، وألوان أوقات اليوم، ورسوم الطبيعة والبيوت والإبل والخيل =====
   كل رسمة: P.name(c, o, t) تُرسم عند (٠،٠) والأرض عند y=0 والأعلى سالب. لا يُرسم هنا إنسان من ذلك الزمن أبدًا. */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, easeOut = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const MIXES = new Map();
const mix = (a, b, t) => { const k = a + b + (t * 64 | 0); let v = MIXES.get(k); if (!v) { const x = hex(a), y = hex(b); v = '#' + x.map((n, i) => Math.round(lerp(n, y[i], t)).toString(16).padStart(2, '0')).join(''); MIXES.set(k, v); } return v; };
const fade = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// أوقات اليوم: السماء من أعلى إلى الأفق، والقرص، ولون الضباب البعيد، والرمل، والصخر، ولون يغمر المشهد كله
const TIMES = {
  night: { sky: ['#0b1730', '#16294a', '#2b4a6b', '#5b7f8c'], orb: ['moon', .24, .17], haze: '#4d7387', sand: ['#7f7a72', '#3d4350'], rock: '#3a4a63', lit: '#a9c3d6', shade: '#152238', wash: ['#1b3a6b', .30], stars: 1, dark: 1 },
  dawn: { sky: ['#27406e', '#7a6c9a', '#ee9c7c', '#ffdc9d'], orb: ['sun', .74, .56], haze: '#f2b08a', sand: ['#eab481', '#a8643f'], rock: '#94607a', lit: '#ffd3a0', shade: '#4c3660', wash: ['#ff9d6e', .12], stars: .35, dark: .35 },
  day: { sky: ['#2f86b8', '#6cb7d3', '#bfe3dc', '#f6edcd'], orb: ['sun', .78, .16], haze: '#cfe0d3', sand: ['#f3d49a', '#cf9a5b'], rock: '#a8765a', lit: '#ffe2b0', shade: '#6b4a4a', wash: ['#fff2c9', .04], stars: 0, dark: 0 },
  noon: { sky: ['#3f8fb0', '#8cc3c9', '#f0dfae', '#ffd68a'], orb: ['sun', .5, .1], haze: '#f7d596', sand: ['#ffdc93', '#e0a14f'], rock: '#b97d52', lit: '#fff0c4', shade: '#7f4f3d', wash: ['#ffcf6e', .12], stars: 0, dark: 0 },
  dusk: { sky: ['#2a2f5e', '#7d4a78', '#d9695c', '#ffb765'], orb: ['sun', .28, .58], haze: '#d9806a', sand: ['#d68d63', '#7a4048'], rock: '#75465c', lit: '#ffb984', shade: '#3a2647', wash: ['#d8495a', .13], stars: .3, dark: .45 },
  deep: { sky: ['#081229', '#10203f', '#1c3557', '#3a5f7a'], orb: null, haze: '#3f6479', sand: ['#6f6b69', '#2c3345'], rock: '#33435c', lit: '#9fb9cf', shade: '#111d33', wash: ['#14305e', .26], stars: 1, dark: 1 },
  storm: { sky: ['#39454f', '#66737a', '#96938a', '#c2ae8c'], orb: null, haze: '#a89c86', sand: ['#b9a079', '#7a6650'], rock: '#6c665f', lit: '#c9bfa5', shade: '#3b3a3c', wash: ['#6d6a5a', .18], stars: 0, dark: .4 },
};

const P = {};
const poly = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
const blob = (c, x, y, rx, ry, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = f; c.fill(); };
const rbox = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } };
const vgrad = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), s)); return g; };

/* جبل من وجوه صخرية: صف القمم ثم صفوف تحته، ولون كل وجه حسب ميله عن الضوء */
P.mount = (c, { w = 400, h = 160, seed = 1, col = '#a8765a', lit = '#ffe2b0', shade = '#6b4a4a', haze = '#cfe0d3', far = 0, peaks = 3, flat = 0, sun = 1, mesa = 0 }) => {
  const r = rng(seed * 977 + 13), n = Math.max(8, Math.round(w / Math.max(16, h * .15))), rows = 5, g = [], base = Array.from({ length: peaks }, () => [r(), .55 + r() * .45, .13 + r() * .16]);
  base[0] = [.3 + r() * .4, 1, .22 + r() * .1];
  const top = u => { let v = 0; for (const [m, a, s] of base) v = Math.max(v, a * Math.exp(-(((u - m) / s) ** 2))); v = flat ? Math.min(v, 1 - flat + (v - (1 - flat)) * .12) : v; if (mesa) return clamp(Math.min(u, 1 - u) / .2, 0, 1) ** .8; return v * Math.min(1, Math.sin(Math.PI * clamp(u, 0, 1)) * 2.4); };
  for (let j = 0; j <= rows; j++) { const row = []; for (let i = 0; i <= n; i++) { const u = i / n, y = top(u) * h * (1 - j / rows) + (j < rows && i && i < n ? (r() - .5) * h * .085 : 0), x = (u - .5) * w + (i && i < n ? (r() - .5) * w / n * .7 : 0); row.push([x, -Math.max(0, y)]); } g.push(row); }
  const face = (a, b, d) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - a[0], vy = d[1] - a[1], area = Math.abs(ux * vy - uy * vx); if (area < 1) return;
    const slope = clamp((uy * .9 - vx * .7) / Math.sqrt(area) * sun, -1, 1), k = clamp(.5 - slope * .42 + (r() - .5) * .2, 0, 1), hgt = clamp(-(a[1] + b[1] + d[1]) / 3 / h, 0, 1);
    let f = k > .5 ? mix(col, lit, (k - .5) * 1.05) : mix(shade, col, k * 2); f = mix(f, haze, clamp(far * (1.05 - hgt * .45), 0, .92)); c.fillStyle = f; c.strokeStyle = f; c.lineWidth = .8; poly(c, [a, b, d]); c.fill(); c.stroke();
  };
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = g[j][i], b = g[j][i + 1], d = g[j + 1][i], e = g[j + 1][i + 1]; if (r() < .5) { face(a, b, d); face(b, e, d); } else { face(a, e, d); face(a, b, e); } }
};

/* كثيب: سطح مضيء وظهر في الظل وخطوط الريح */
P.dune = (c, { w = 500, h = 70, a = '#f3d49a', b = '#cf9a5b', k = .4, deep = 200, lines = 4 }) => {
  const x0 = -w / 2, xp = x0 + w * k, x1 = w / 2;
  // الكثيب الكبير أرض المشهد كلها؛ والصغير يذوب أسفله في الرمل فلا تظهر له حافة
  const flat = w >= 1200; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 + w * .16, -h * .1, xp - w * .1, -h, xp, -h); c.bezierCurveTo(xp + w * .12, -h, x1 - w * .2, -h * .08, x1, 0); if (flat) { c.lineTo(x1, deep); c.lineTo(x0, deep); } else { c.quadraticCurveTo(x1 - w * .22, h * .5 + 12, xp, h * .55 + 14); c.quadraticCurveTo(x0 + w * .2, h * .5 + 12, x0, 0); } c.closePath(); c.fillStyle = flat ? vgrad(c, -h, h * .9 + 20, [a, mix(a, b, .55), b]) : vgrad(c, -h, h * .55 + 14, [a, mix(a, b, .5), fade(b, 0)]); c.fill();
  c.beginPath(); c.moveTo(xp, -h); c.bezierCurveTo(xp + w * .12, -h, x1 - w * .2, -h * .08, x1, 0); c.quadraticCurveTo(xp + w * .16, h * .42, xp - w * .03, -h * .2); c.bezierCurveTo(xp - w * .03, -h * .7, xp, -h, xp, -h); c.fillStyle = fade(mix(b, '#5a3344', .35), .3); c.fill();
  c.lineWidth = 1.3; c.lineCap = 'round'; for (let i = 0; i < lines; i++) { const y = -h * .55 + i * h * .3; c.strokeStyle = fade(b, .4); c.beginPath(); c.moveTo(xp - w * (.05 + i * .055), y); c.quadraticCurveTo(xp - w * (.11 + i * .06), y + 3, xp - w * (.17 + i * .06), y + h * .13); c.stroke(); }
};

P.palm = (c, { h = 120, seed = 1, dates = 1, lean = .1, dim = 0, tone = '#14233f' }) => {
  const r = rng(seed * 31 + 7), q = x => dim ? mix(x, tone, dim) : x, tx = h * lean, ty = -h, cx = tx * .1, cy = -h * .6;
  const at = u => [2 * (1 - u) * u * cx + u * u * tx, 2 * (1 - u) * u * cy + u * u * ty];
  for (let i = 0; i < 15; i++) { const u = i / 15, p = at(u), n = at(u + 1 / 15), w = lerp(h * .062, h * .036, u); c.fillStyle = q(i % 2 ? '#8a5a3b' : '#a4714a'); poly(c, [[p[0] - w, p[1]], [p[0] + w, p[1]], [n[0] + w * 1.12, n[1]], [n[0] - w * 1.12, n[1]]]); c.fill(); }
  const frond = (ang, len, col) => {
    const ex = tx + Math.cos(ang) * len, ey = ty + Math.sin(ang) * len * .72 + len * .34, mx = tx + Math.cos(ang) * len * .55, my = ty + Math.sin(ang) * len * .95 - len * .16, L = [], R = [];
    for (let i = 0; i <= 15; i++) { const u = i / 15, x = (1 - u) ** 2 * tx + 2 * (1 - u) * u * mx + u * u * ex, y = (1 - u) ** 2 * ty + 2 * (1 - u) * u * my + u * u * ey, k = Math.sin(Math.PI * Math.min(1, u * .93 + .08)) * len * .17, dx = 2 * (1 - u) * (mx - tx) + 2 * u * (ex - mx), dy = 2 * (1 - u) * (my - ty) + 2 * u * (ey - my), d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; L.push([x + nx * k * .55 - dx / d * k * .2, y + ny * k * .55], [x, y]); R.push([x - nx * k * .55 - dx / d * k * .2, y - ny * k * .55 + k * .3], [x, y]); }
    c.fillStyle = col; poly(c, L); c.fill(); poly(c, R); c.fill(); c.strokeStyle = fade(q('#c9d27a'), .55); c.lineWidth = h * .009; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
  };
  const A = [-2.9, -.24, -2.45, -.7, 2.9, .28, -2.05, -1.1, -1.57]; A.forEach((a, i) => frond(a + (r() - .5) * .16, h * (.47 + r() * .09), q(i < 4 ? '#24613f' : i < 7 ? '#2f7d4a' : '#4c9a55')));
  if (dates) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) blob(c, tx + s * h * .055 + (r() - .5) * h * .055, ty + h * .05 + r() * h * .09, h * .014, h * .018, q(i % 3 ? '#d9822b' : '#8f3f1f'));
};
P.acacia = (c, { h = 130, seed = 3, dim = 0, tone = '#14233f' }) => {
  const r = rng(seed * 57), q = x => dim ? mix(x, tone, dim) : x; c.strokeStyle = q('#6d4630'); c.lineCap = 'round'; const br = (x, y, a, l, w, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .2) * l * .5, y + Math.sin(a + .2) * l * .5, X, Y); c.stroke(); if (d) { br(X, Y, a - .42 - r() * .25, l * .72, w * .62, d - 1); br(X, Y, a + .42 + r() * .25, l * .72, w * .62, d - 1); } };
  br(0, 0, -Math.PI / 2 + .08, h * .36, h * .075, 3);
  for (let i = 0; i < 46; i++) { const u = r() * 2 - 1, y = -h * (.78 + r() * .2 * (1 - u * u)) + Math.abs(u) * h * .07, R = h * (.055 + r() * .06); blob(c, u * h * .66, y, R * 1.7, R * .8, q(['#3c6f3f', '#4f8747', '#6a9c50', '#2f5c3a'][i % 4])); }
};
P.bush = (c, { s = 14, seed = 1, col = '#7d8a4c' }) => { const r = rng(seed * 91); c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const a = -Math.PI * (.12 + .76 * r()), l = s * (.6 + r() * .6); c.strokeStyle = mix(col, '#3c4a2c', r() * .7); c.lineWidth = s * .09; c.beginPath(); c.moveTo((r() - .5) * s * .3, 0); c.quadraticCurveTo(Math.cos(a) * l * .4, Math.sin(a) * l * .8, Math.cos(a) * l, Math.sin(a) * l); c.stroke(); } };
P.stone = (c, { s = 12, seed = 1, col = '#a8765a', lit = '#ffe2b0' }) => { const r = rng(seed * 71), n = 7, p = Array.from({ length: n }, (_, i) => { const a = Math.PI + i / (n - 1) * Math.PI; return [Math.cos(a) * s * (.8 + r() * .35), Math.sin(a) * s * (.5 + r() * .3)]; }); blob(c, 0, 1, s * 1.15, s * .2, 'rgba(40,20,30,.22)'); c.fillStyle = col; poly(c, p); c.fill(); c.fillStyle = mix(col, lit, .5); poly(c, [p[1], p[2], p[3], [0, -s * .22]]); c.fill(); };

/* بيت الشَّعر: خيمة البادية السوداء بشريط السدو */
P.tent = (c, { w = 120, col = '#3a2a2c', dim = 0, glow = 0 }) => {
  const h = w * .36, x = w / 2; c.strokeStyle = fade('#e9d3a6', .55); c.lineWidth = w * .008; for (const [a, b] of [[-x * .98, -x * 1.3], [x * .98, x * 1.3], [-x * .6, -x * .95], [x * .6, x * .95]]) { c.beginPath(); c.moveTo(a, -h * .62); c.lineTo(b, 0); c.stroke(); }
  c.beginPath(); c.moveTo(-x, 0); c.lineTo(-x * .98, -h * .6); c.quadraticCurveTo(-x * .8, -h * .78, -x * .55, -h); c.quadraticCurveTo(-x * .3, -h * .78, 0, -h * .98); c.quadraticCurveTo(x * .3, -h * .78, x * .55, -h); c.quadraticCurveTo(x * .8, -h * .78, x * .98, -h * .6); c.lineTo(x, 0); c.closePath(); c.fillStyle = mix(col, '#14233f', dim); c.fill();
  c.save(); c.clip(); c.fillStyle = mix('#241a20', '#0b1730', dim); c.fillRect(-x * .84, -h * .56, w * .84, h); if (glow) { const g = c.createRadialGradient(0, -h * .1, 2, 0, -h * .1, w * .42); g.addColorStop(0, `rgba(255,190,90,${.9 * glow})`); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(-x * .84, -h * .56, w * .84, h); }
  c.fillStyle = mix('#f4e7cf', '#14233f', dim * .7); c.fillRect(-x, -h * .66, w, h * .05); c.fillRect(-x, -h * .5, w, h * .03); c.fillStyle = mix('#b3262e', '#14233f', dim * .6); c.fillRect(-x, -h * .61, w, h * .11); c.fillStyle = mix('#f2a21b', '#14233f', dim * .5); for (let i = 0; i < 26; i++) { const X = -x + i * w / 26; poly(c, [[X, -h * .5], [X + w / 52, -h * .61], [X + w / 26, -h * .5]]); c.fill(); } c.restore();
  c.strokeStyle = mix('#a4714a', '#14233f', dim); c.lineWidth = w * .016; for (const p of [-x * .55, 0, x * .55]) { c.beginPath(); c.moveTo(p, 0); c.lineTo(p, -h * 1.02); c.stroke(); }
};
/* خيمة المعسكر البيضاء */
P.cone = (c, { w = 60, col = '#f7ecd6', trim = '#1f7a54', dim = 0, glow = 0 }) => {
  const h = w * .95, D = x => mix(x, '#14233f', dim); c.strokeStyle = fade('#f0dcb0', .5); c.lineWidth = w * .012; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * .38, -h * .42); c.lineTo(s * w * .8, 0); c.stroke(); }
  c.fillStyle = D(col); poly(c, [[-w * .5, 0], [-w * .43, -h * .4], [0, -h], [w * .43, -h * .4], [w * .5, 0]]); c.fill(); c.fillStyle = fade(D('#8b6b6b'), .32); poly(c, [[0, -h], [w * .43, -h * .4], [w * .5, 0], [w * .12, 0], [w * .08, -h * .4]]); c.fill();
  c.fillStyle = D(trim); poly(c, [[-w * .45, -h * .37], [-w * .43, -h * .44], [0, -h * .46], [w * .43, -h * .44], [w * .45, -h * .37], [0, -h * .38]]); c.fill(); for (let i = 0; i < 8; i++) { const X = -w * .42 + i * w * .105; poly(c, [[X, -h * .385], [X + w * .105, -h * .385], [X + w * .052, -h * .31]]); c.fill(); }
  c.fillStyle = glow ? `rgba(255,${180 + 20 * glow | 0},90,.95)` : D('#4a2f2f'); poly(c, [[-w * .1, 0], [0, -h * .3], [w * .1, 0]]); c.fill(); c.strokeStyle = D('#a4714a'); c.lineWidth = w * .03; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -h * 1.1); c.stroke();
};

/* راية ترفرف: قماش من شرائح تتموّج */
P.flag = (c, { h = 110, w = 62, col = '#1f7a54', edge = '#ffffff', pole = '#7b5136', wind = 1, dir = 1, k = 0 }, t = 0) => {
  c.strokeStyle = pole; c.lineWidth = h * .035; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.stroke(); blob(c, 0, -h * 1.015, h * .03, h * .045, '#f2c14e');
  const n = 14, H = h * .36, y0 = -h * .97, wy = i => Math.sin(i * .55 - t * 5.2 * wind + k) * (i / n) * H * .16 * (.5 + wind * .5) + (i / n) ** 2 * H * .25 * (1.2 - wind), X = i => dir * i / n * w * (.92 + .04 * Math.sin(t * 3 + k));
  for (let i = 0; i < n; i++) { const a = wy(i), b = wy(i + 1), s = clamp((b - a) * .11, -.4, .4); c.fillStyle = s > 0 ? mix(col, '#0c1a26', s) : mix(col, '#ffffff', -s * .8); poly(c, [[X(i), y0 + a], [X(i + 1) + dir * .7, y0 + b], [X(i + 1) + dir * .7, y0 + H + b], [X(i), y0 + H + a]]); c.fill(); if (edge) { c.fillStyle = edge; poly(c, [[X(i), y0 + a + H * .8], [X(i + 1) + dir * .7, y0 + b + H * .8], [X(i + 1) + dir * .7, y0 + b + H * .9], [X(i), y0 + a + H * .9]]); c.fill(); } }
};

P.fire = (c, { s = 24 }, t = 0) => {
  c.strokeStyle = '#5b3726'; c.lineCap = 'round'; c.lineWidth = s * .17; for (const [a, b] of [[-.6, .4], [.6, -.4], [-.25, .6]]) { c.beginPath(); c.moveTo(a * s, -1); c.lineTo(b * s, -s * .17); c.stroke(); }
  const fl = (w, h, col, p) => { const q = Math.sin(t * 9 + p) * .13, k = 1 + Math.sin(t * 13 + p * 2) * .08; c.fillStyle = col; c.beginPath(); c.moveTo(-w, -s * .08); c.bezierCurveTo(-w * 1.25, -h * .45, -w * .2 + q * s, -h * .55, q * s * 1.6, -h * k); c.bezierCurveTo(w * .35 + q * s, -h * .55, w * 1.25, -h * .4, w, -s * .08); c.closePath(); c.fill(); };
  fl(s * .46, s * 1.35, '#e2502a', 0); fl(s * .33, s * .98, '#f79a2b', 1.7); fl(s * .19, s * .6, '#ffe08a', 3.1);
};
P.glow = (c, { r = 90, col = '#ffb457', a = .5 }, t = 0) => { const k = a * (1 + Math.sin(t * 8.3) * .06 + Math.sin(t * 5.1) * .05), g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, fade(col, clamp(k, 0, 1))); g.addColorStop(.45, fade(col, clamp(k * .38, 0, 1))); g.addColorStop(1, fade(col, 0)); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); };

/* بيت من الطين */
P.house = (c, { w = 70, h = 52, seed = 1, col = '#d9a878', dim = 0, lamp = 0, tone = '#14233f' }) => {
  const r = rng(seed * 43 + 5), D = x => mix(x, tone, dim), f = D(mix(col, ['#c98f62', '#e6bf92', '#b98060'][seed % 3], .4)); c.fillStyle = vgrad(c, -h, 0, [mix(f, '#fff3d8', .16), f, mix(f, '#6b4038', .22)]); c.fillRect(-w / 2, -h, w, h); c.fillStyle = fade('#3b2030', .2); c.fillRect(w * .28, -h, w * .22, h);
  c.fillStyle = f; for (let i = 0; i < 5; i++) c.fillRect(-w / 2 + i * w * .215, -h - h * .07, w * .13, h * .08); c.fillStyle = D('#7b5136'); for (let i = 0; i < 5; i++) c.fillRect(-w * .42 + i * w * .2, -h * .86, w * .035, h * .05);
  const door = r() < .5 ? -w * .22 : w * .02; c.fillStyle = D('#5f3b2a'); rbox(c, door, -h * .5, w * .2, h * .5, [w * .1, w * .1, 0, 0]); c.fill(); c.strokeStyle = D('#a4714a'); c.lineWidth = w * .015; c.stroke();
  for (const x of [-w * .38, w * .3]) if (Math.abs(x - door) > w * .16) { c.fillStyle = lamp && r() < .75 ? '#ffc766' : D('#4a2f33'); rbox(c, x - w * .045, -h * .64, w * .09, h * .2, [w * .045, w * .045, 0, 0]); c.fill(); }
};
/* المسجد النبوي الأول: لبن وجذوع نخل وسقف من الجريد */
P.mosque = (c, { w = 230, dim = 0, lamp = 0, tone = '#14233f' }) => {
  const h = w * .27, D = x => mix(x, tone, dim); c.fillStyle = vgrad(c, -h, 0, [D('#e3b888'), D('#c48f62')]); c.fillRect(-w / 2, -h * .86, w, h * .86); c.strokeStyle = fade(D('#8d5c40'), .35); c.lineWidth = 1; for (let j = 0; j < 6; j++) for (let i = 0; i < 15; i++) c.strokeRect(-w / 2 + (i + (j % 2) / 2) * w / 15, -h * .86 + j * h * .143, w / 15, h * .143);
  c.fillStyle = D('#4d3029'); c.fillRect(-w * .36, -h * .7, w * .72, h * .7); if (lamp) { const g = c.createRadialGradient(0, -h * .3, 4, 0, -h * .3, w * .36); g.addColorStop(0, 'rgba(255,205,120,.95)'); g.addColorStop(1, 'rgba(255,150,60,.05)'); c.fillStyle = g; c.fillRect(-w * .36, -h * .7, w * .72, h * .7); }
  for (let i = 0; i < 7; i++) { const x = -w * .36 + i * w * .12; for (let k = 0; k < 6; k++) { c.fillStyle = D(k % 2 ? '#8a5a3b' : '#a4714a'); c.fillRect(x - w * .013, -h * .72 + k * h * .12, w * .026, h * .12); } }
  c.fillStyle = D('#5f7d3f'); for (let i = 0; i < 46; i++) { const x = -w * .53 + i * w * 1.06 / 46; poly(c, [[x, -h * .98], [x + w * .03, -h * .98], [x + w * .024 + (i % 3) * 1.5, -h * .72 + (i % 4) * h * .03]]); c.fill(); } c.fillStyle = D('#86a052'); c.fillRect(-w * .53, -h * 1.02, w * 1.06, h * .08);
};
P.kaaba = (c, { w = 90, dim = 0 }) => {
  const h = w * 1.02, D = x => mix(x, '#0b1730', dim); c.fillStyle = fade('#2b1b2a', .2); blob(c, w * .12, 0, w * .8, w * .1, fade('#2b1b2a', .25)); c.fillStyle = D('#26222b'); poly(c, [[-w * .5, 0], [-w * .5, -h], [w * .18, -h * 1.04], [w * .18, 0]]); c.fill(); c.fillStyle = D('#15131a'); poly(c, [[w * .18, 0], [w * .18, -h * 1.04], [w * .52, -h * .97], [w * .52, -w * .03]]); c.fill();
  c.fillStyle = D('#d9a93c'); poly(c, [[-w * .5, -h * .77], [-w * .5, -h * .69], [w * .18, -h * .71], [w * .18, -h * .8]]); c.fill(); c.fillStyle = D('#a87f2b'); poly(c, [[w * .18, -h * .8], [w * .18, -h * .71], [w * .52, -h * .67], [w * .52, -h * .75]]); c.fill(); c.fillStyle = D('#c9962f'); c.fillRect(-w * .1, -h * .5, w * .18, h * .36); c.fillStyle = D('#b98060'); poly(c, [[-w * .54, 0], [-w * .5, -h * .05], [w * .18, -h * .05], [w * .18, 0]]); c.fill();
};
/* حصن خيبر على صخرة */
P.fort = (c, { w = 170, seed = 1, dim = 0, col = '#b98a63', flag = 0 }) => {
  const h = w * .5, r = rng(seed * 19), D = x => mix(x, '#14233f', dim), wall = (x, y, W, H) => { c.fillStyle = vgrad(c, y - H, y, [D(mix(col, '#ffe9c2', .25)), D(col), D(mix(col, '#5b3440', .3))]); c.fillRect(x, y - H, W, H); c.fillStyle = D(mix(col, '#ffe9c2', .18)); for (let i = 0; i < W / (w * .045); i++) if (i % 2 === 0) c.fillRect(x + i * w * .045, y - H - h * .06, w * .045, h * .07); c.strokeStyle = fade(D('#5b3440'), .22); c.lineWidth = 1; for (let j = 1; j < H / (h * .1); j++) { c.beginPath(); c.moveTo(x, y - H + j * h * .1); c.lineTo(x + W, y - H + j * h * .1); c.stroke(); } };
  wall(-w * .42, 0, w * .84, h * .55); wall(-w * .16, 0, w * .32, h * .86); wall(-w * .5, 0, w * .15, h * .8); wall(w * .35, 0, w * .15, h * .8); c.fillStyle = D('#4a2c26'); rbox(c, -w * .065, -h * .34, w * .13, h * .34, [w * .065, w * .065, 0, 0]); c.fill(); c.strokeStyle = D('#d9a93c'); c.lineWidth = w * .008; c.stroke();
  c.fillStyle = D('#3a2430'); for (const [x, y] of [[-.44, .6], [.41, .6], [-.08, .64], [.06, .64], [-.27, .34], [.25, .34]]) c.fillRect(x * w, -y * h, w * .018, h * .1);
};
P.well = (c, { s = 34, dim = 0 }) => {
  const D = x => mix(x, '#14233f', dim); c.strokeStyle = D('#7b5136'); c.lineWidth = s * .12; c.lineCap = 'round'; for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * s * .82, -s * .3); c.lineTo(x * s * .7, -s * 1.7); c.stroke(); } c.beginPath(); c.moveTo(-s * .95, -s * 1.62); c.lineTo(s * .95, -s * 1.62); c.stroke(); c.strokeStyle = D('#d9b98a'); c.lineWidth = s * .05; c.beginPath(); c.moveTo(0, -s * 1.6); c.lineTo(0, -s * .85); c.stroke(); c.fillStyle = D('#8a5a3b'); poly(c, [[-s * .16, -s * .95], [s * .16, -s * .95], [s * .12, -s * .68], [-s * .12, -s * .68]]); c.fill();
  blob(c, 0, -s * .5, s, s * .3, D('#2e2430')); blob(c, 0, -s * .44, s * .82, s * .2, D('#3d86a8')); blob(c, -s * .2, -s * .46, s * .3, s * .05, fade('#dff3f5', .7)); c.fillStyle = D('#b08a6d'); c.beginPath(); c.ellipse(0, -s * .5, s, s * .3, 0, 0, Math.PI); c.lineTo(-s, 0); c.ellipse(0, 0, s, s * .3, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.strokeStyle = fade(D('#5f4038'), .55); c.lineWidth = s * .035; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(0, -s * .34 + j * s * .17, s, s * .3, 0, 0, Math.PI); c.stroke(); } for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9, x = Math.cos(a) * s, y = Math.sin(a) * s * .3; c.beginPath(); c.moveTo(x, y - s * .5 + (i % 2) * s * .17); c.lineTo(x, y - s * .33 + (i % 2) * s * .17); c.stroke(); }
};
P.cloud = (c, { s = 60, col = '#ffffff', a = .85, seed = 1 }) => { const r = rng(seed * 11), f = fade(col, a); for (let i = 0; i < 6; i++) blob(c, (i - 2.5) * s * .36, -Math.sin((i + .5) / 6 * Math.PI) * s * .2, s * (.26 + r() * .12), s * (.15 + r() * .09), f); blob(c, 0, s * .04, s * 1.05, s * .12, f); };
P.bird = (c, { s = 9, col = '#2b2a3f' }, t = 0) => { const f = Math.sin(t * 8) * .7; c.strokeStyle = col; c.lineWidth = s * .2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-s, -f * s * .7); c.quadraticCurveTo(-s * .45, -s * .35 - f * s * .3, 0, 0); c.quadraticCurveTo(s * .45, -s * .35 - f * s * .3, s, -f * s * .7); c.stroke(); };
/* سفينة شراعية */
P.ship = (c, { s = 100 }, t = 0) => {
  c.save(); c.rotate(Math.sin(t * 1.1) * .03); c.strokeStyle = '#6d4630'; c.lineWidth = s * .035; c.beginPath(); c.moveTo(-s * .05, -s * .2); c.lineTo(-s * .02, -s * 1.15); c.stroke(); c.fillStyle = '#fbf0da'; c.beginPath(); c.moveTo(-s * .55, -s * .42); c.quadraticCurveTo(-s * .1, -s * .75, s * .3, -s * 1.22); c.quadraticCurveTo(s * .62, -s * .75, s * .42, -s * .3); c.quadraticCurveTo(0, -s * .22, -s * .55, -s * .42); c.fill(); c.strokeStyle = '#b3262e'; c.lineWidth = s * .035; c.beginPath(); c.moveTo(-s * .33, -s * .5); c.quadraticCurveTo(s * .08, -s * .52, s * .5, -s * .62); c.stroke();
  c.fillStyle = '#8a5a3b'; c.beginPath(); c.moveTo(-s * .82, -s * .34); c.quadraticCurveTo(-s * .3, -s * .16, s * .3, -s * .18); c.quadraticCurveTo(s * .62, -s * .2, s * .8, -s * .42); c.quadraticCurveTo(s * .66, s * .06, s * .3, s * .1); c.lineTo(-s * .4, s * .1); c.quadraticCurveTo(-s * .7, s * .04, -s * .82, -s * .34); c.fill(); c.strokeStyle = '#d9a93c'; c.lineWidth = s * .022; c.beginPath(); c.moveTo(-s * .76, -s * .22); c.quadraticCurveTo(-s * .1, -s * .02, s * .7, -s * .24); c.stroke(); c.restore();
};

/* ---------- الإبل والخيل (تنظر إلى اليسار، ومشيها من gait: 0 واقفة، 1 تمشي، 2 تركض) ---------- */
const limb = (c, x, y, a, b, l1, l2, w, col, hoof) => { const kx = x + Math.sin(a) * l1, ky = y + Math.cos(a) * l1, fx = kx + Math.sin(b) * l2, fy = ky + Math.cos(b) * l2; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.stroke(); c.lineWidth = w * .66; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke(); c.strokeStyle = hoof; c.lineWidth = w * .8; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx - w * .22, fy + w * .12); c.stroke(); };
P.camel = (c, { s = 1, col = '#c98f57', load = 1, gait = 0, ph = 0, dim = 0, blanket = '#b3262e' }, t = 0) => {
  c.save(); c.scale(s, s); const D = x => mix(x, '#14233f', dim), A = D(col), B = D(mix(col, '#5a3528', .35)), L = D(mix(col, '#fff0cf', .35)), p = t * (gait === 2 ? 11 : 4.2) + ph, w = gait ? Math.sin(p * 2) * 1.6 : 0; c.translate(0, w * .6);
  const leg = (x, y, k, col2, back) => { const q = gait ? Math.sin(p + k) * (gait === 2 ? .62 : .32) : (back ? .04 : -.02), bend = gait ? Math.max(0, Math.cos(p + k)) * (gait === 2 ? .9 : .55) : 0; limb(c, x, y, q, q + (back ? bend * .8 : bend * .9) * (back ? 1 : 1), 24, 24, 7.4, col2, D('#5a3528')); };
  leg(-25, -47, .5, B, 0); leg(30, -47, .9, B, 1);
  c.strokeStyle = B; c.lineWidth = 2.6; c.beginPath(); c.moveTo(41, -66); c.quadraticCurveTo(50, -56 + Math.sin(t * 3) * 2, 46, -42); c.stroke();
  c.fillStyle = A; c.beginPath(); c.moveTo(-36, -58); c.bezierCurveTo(-36, -72, -26, -78, -16, -80); c.bezierCurveTo(-8, -82, -6, -103, 5, -104); c.bezierCurveTo(16, -104, 18, -84, 28, -80); c.bezierCurveTo(42, -76, 46, -62, 40, -50); c.bezierCurveTo(30, -44, 18, -42, 4, -41); c.bezierCurveTo(-14, -40, -34, -44, -36, -58); c.fill();
  const nod = gait ? Math.sin(p) * 2.4 : Math.sin(t * 1.3 + ph) * 1.2; c.lineCap = 'round'; c.strokeStyle = A; c.lineWidth = 15; c.beginPath(); c.moveTo(-28, -61); c.bezierCurveTo(-52, -47, -60, -58, -60 + nod * .3, -88 + nod); c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(-59, -80 + nod); c.lineTo(-60 + nod * .3, -98 + nod); c.stroke();
  c.save(); c.translate(-60 + nod * .3, -100 + nod); c.fillStyle = A; c.beginPath(); c.moveTo(6, -4); c.bezierCurveTo(4, -10, -6, -11, -13, -7); c.bezierCurveTo(-21, -5, -27, -2, -27, 3); c.bezierCurveTo(-26, 8, -16, 8, -9, 7); c.bezierCurveTo(0, 9, 8, 6, 6, -4); c.fill(); c.fillStyle = L; blob(c, -22, 4, 5, 3, L); c.fillStyle = B; poly(c, [[2, -8], [6, -16], [7, -6]]); c.fill(); blob(c, -9, -3, 1.8, 2, '#22151a'); c.strokeStyle = D('#22151a'); c.lineWidth = 1; c.beginPath(); c.moveTo(-25, 3.4); c.lineTo(-17, 4.6); c.stroke(); c.strokeStyle = D('#b3262e'); c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -7); c.lineTo(-13, 7); c.moveTo(-14, -2); c.lineTo(3, -5); c.stroke(); c.restore();
  c.fillStyle = fade('#3b2030', .16); c.beginPath(); c.moveTo(-34, -52); c.bezierCurveTo(-14, -44, 20, -46, 41, -56); c.bezierCurveTo(40, -48, 20, -42, 4, -41); c.bezierCurveTo(-14, -40, -30, -44, -34, -52); c.fill();
  leg(-20, -47, 3.6, A, 0); leg(35, -47, 4, A, 1);
  if (load) { c.fillStyle = D(blanket); c.beginPath(); c.moveTo(-13, -82); c.bezierCurveTo(-6, -84, -5, -106, 5, -107); c.bezierCurveTo(16, -107, 17, -86, 25, -83); c.lineTo(27, -55); c.lineTo(-15, -55); c.closePath(); c.fill(); c.fillStyle = D('#f4e7cf'); c.fillRect(-15, -61, 42, 2.2); c.fillRect(-14, -74, 40, 1.8); c.fillStyle = D('#f2a21b'); for (let i = 0; i < 7; i++) { poly(c, [[-15 + i * 6, -62], [-12 + i * 6, -72], [-9 + i * 6, -62]]); c.fill(); } c.fillStyle = D('#2b1b17'); for (let i = 0; i < 10; i++) c.fillRect(-14.5 + i * 4.3, -55, 1.4, 5); if (load > 1) { c.fillStyle = D('#d9b98a'); rbox(c, -17, -78, 15, 21, 5); c.fill(); c.fillStyle = D('#a4714a'); rbox(c, 13, -79, 16, 22, 5); c.fill(); c.strokeStyle = D('#5a3528'); c.lineWidth = 1.4; c.beginPath(); c.moveTo(-17, -70); c.lineTo(-2, -70); c.moveTo(13, -71); c.lineTo(29, -71); c.stroke(); } }
  c.restore();
};
P.horse = (c, { s = 1, col = '#8a4b2c', mane = '#2b1b17', gait = 0, ph = 0, saddle = '#b3262e', dim = 0 }, t = 0) => {
  c.save(); c.scale(s, s); const D = x => mix(x, '#14233f', dim), A = D(col), B = D(mix(col, '#1d1018', .38)), M = D(mane), sp = gait === 2 ? 13 : 5, p = t * sp + ph; c.translate(0, gait === 2 ? -Math.abs(Math.sin(p * .5)) * 7 : 0); if (gait === 2) c.rotate(Math.sin(p) * .035);
  const G = gait === 2, leg = (x, y, k, f, bk) => { const q = gait ? Math.sin(p + k) * (G ? .85 : .34) : 0, b = gait ? Math.max(0, Math.sin(p + k + (bk ? 1.3 : 1.7))) * (G ? 1.35 : .7) : 0; limb(c, x, y, q, q + b, 23, 24, 7, f, D('#1d1216')); };
  leg(-24, -48, G ? .7 : 0, B, 0); leg(29, -49, G ? 3.6 : 3.1, B, 1);
  c.strokeStyle = M; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.lineWidth = 4 - i * .4; c.beginPath(); c.moveTo(37, -66); c.bezierCurveTo(48 + i * 2, -70 + (G ? -4 : 8), 52 + (G ? 14 : 0) + i, -58 + Math.sin(t * 6 + i) * 4 + (G ? -6 : 8), 48 + (G ? 24 : 0), (G ? -52 : -26) + i * 4 + Math.sin(t * 7 + i) * 3); c.stroke(); }
  c.fillStyle = A; c.beginPath(); c.moveTo(-36, -54); c.bezierCurveTo(-38, -68, -28, -74, -18, -74); c.bezierCurveTo(-6, -73, 4, -69, 14, -72); c.bezierCurveTo(26, -77, 40, -72, 40, -60); c.bezierCurveTo(40, -50, 34, -46, 26, -45); c.bezierCurveTo(8, -40, -10, -40, -24, -43); c.bezierCurveTo(-32, -45, -35, -48, -36, -54); c.fill();
  const nod = Math.sin(gait ? p : t * 1.4 + ph) * (G ? 4 : 1.6); c.save(); c.translate(-26, -62); c.rotate((G ? -.32 : 0) + nod * .012); c.fillStyle = A; c.beginPath(); c.moveTo(-10, 10); c.bezierCurveTo(-20, -2, -26, -20, -26, -34); c.bezierCurveTo(-24, -42, -14, -44, -10, -38); c.bezierCurveTo(-4, -26, 4, -16, 14, -10); c.closePath(); c.fill();
  c.fillStyle = M; c.beginPath(); c.moveTo(-14, -44); c.bezierCurveTo(-4, -42, 8, -24, 16, -10); c.bezierCurveTo(10 + (G ? 8 : 0), -8, 2 + (G ? 10 : 0), -18, -3, -26); c.bezierCurveTo(-6, -32, -12, -36, -14, -44); c.fill();
  c.translate(-19, -37); c.rotate(G ? .22 : 0); c.fillStyle = A; c.beginPath(); c.moveTo(8, -5); c.bezierCurveTo(2, -12, -6, -10, -11, -4); c.bezierCurveTo(-17, 4, -23, 13, -24, 18); c.bezierCurveTo(-23, 23, -17, 23, -13, 20); c.bezierCurveTo(-6, 16, 2, 13, 7, 8); c.closePath(); c.fill(); c.fillStyle = B; poly(c, [[0, -8], [3, -18], [7, -6]]); c.fill(); c.fillStyle = A; poly(c, [[-4, -8], [-3, -17], [2, -7]]); c.fill(); blob(c, -7, 1, 1.9, 2.1, '#160d10'); blob(c, -21, 17.4, 1.3, 1, '#160d10'); c.strokeStyle = D('#f2c14e'); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-17, 8); c.lineTo(-9, 16); c.moveTo(-13, 11); c.lineTo(4, -4); c.stroke(); c.fillStyle = fade('#ffffff', .85); poly(c, [[-9, -4], [-11, -1], [-17, 9], [-15, 9.4], [-8, -1]]); if (col !== '#efe6da') c.fill(); c.restore();
  leg(-29, -48, G ? 0 : 3.1, A, 0); leg(32, -50, G ? 2.9 : 0, A, 1);
  if (saddle) { c.fillStyle = D(saddle); c.beginPath(); c.moveTo(-14, -75); c.bezierCurveTo(-4, -75, 6, -71, 15, -74); c.lineTo(17, -54); c.lineTo(-13, -53); c.closePath(); c.fill(); c.fillStyle = D('#f2a21b'); for (let i = 0; i < 5; i++) { poly(c, [[-13 + i * 6, -56], [-10 + i * 6, -63], [-7 + i * 6, -56]]); c.fill(); } c.fillStyle = D('#f4e7cf'); c.fillRect(-13.5, -67, 30, 1.8); c.fillStyle = D('#4a2a20'); c.beginPath(); c.moveTo(-10, -75); c.quadraticCurveTo(0, -82, 11, -75); c.quadraticCurveTo(2, -72, -10, -75); c.fill(); }
  c.restore();
};
P.sheep = (c, { s = 1, col = '#fbf3e4', gait = 1, ph = 0, face = '#4a3438' }, t = 0) => {
  c.save(); c.scale(s, s); const p = t * 9 + ph; c.strokeStyle = face; c.lineWidth = 3; c.lineCap = 'round'; [-8, -4, 6, 10].forEach((x, i) => { const q = gait ? Math.sin(p + i * 1.7) * 3 : 0; c.beginPath(); c.moveTo(x, -9); c.lineTo(x + q, 0); c.stroke(); }); const by = gait ? Math.abs(Math.sin(p)) * -1.4 : 0; c.translate(0, by);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; blob(c, Math.cos(a) * 9 + 1, -16 + Math.sin(a) * 5, 5.6, 5.4, col); } blob(c, 1, -16, 11, 7, col); blob(c, -13, -20, 5.4, 4.4, face, .5); blob(c, -9, -24, 4, 3, col); blob(c, -8.4, -20.4, 3.4, 1.7, face, -.4); blob(c, -14.6, -21, 1, 1.2, '#fff'); blob(c, -14.9, -21, .55, .7, '#111'); c.restore();
};
