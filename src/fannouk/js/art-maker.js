/* art-maker.js — monsters put together by the player: a body, a colour, eyes, a mouth, something on the head, arms, and as many marks
   on the belly as the monster's own number. Same space (280 x 260) and moods (mad, hit, friend) as the monsters of the worlds. */
(() => {
'use strict';
const F = window.F, A = F.art, {form, P, line, INK} = A, {eye, mouth, blush, shadow, mir} = A.parts;

/* ey: eyes · mo: mouth · be: belly · ax, ay: shoulder · hx, hy, ha: where a pair of horns or ears sits and leans · top: the crown */
const zig = (cx, cy, r1, r2, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r1 : r2; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r * .97).toFixed(1)} `; } return d + 'Z'; };
const BODY = {
  ball: {n: 'كرة', d: 'M140 60 C84 60 50 102 50 152 C50 204 90 238 140 238 C190 238 230 204 230 152 C230 102 196 60 140 60 Z', ey: 118, mo: 158, be: 204, ax: 60, ay: 160, hx: 46, hy: 80, ha: -30, top: 64, feet: 1},
  egg: {n: 'بيضة', d: 'M140 34 C98 34 72 84 68 142 C64 206 96 240 140 240 C184 240 216 206 212 142 C208 84 182 34 140 34 Z', ey: 102, mo: 146, be: 200, ax: 74, ay: 160, hx: 32, hy: 52, ha: -22, top: 38, feet: 1},
  fuzz: {n: 'منفوش', d: zig(140, 150, 84, 101, 21), ey: 122, mo: 160, be: 202, ax: 60, ay: 164, hx: 46, hy: 74, ha: -30, top: 58, feet: 1},
  block: {n: 'صندوق', d: 'M76 60 L204 60 C222 60 234 72 234 90 L234 208 C234 226 222 238 204 238 L76 238 C58 238 46 226 46 208 L46 90 C46 72 58 60 76 60 Z', ey: 112, mo: 156, be: 206, ax: 52, ay: 158, hx: 58, hy: 66, ha: -6, top: 64, feet: 1},
  peak: {n: 'جبل', d: 'M140 26 C122 26 108 60 88 104 C70 142 46 172 46 200 C46 228 84 240 140 240 C196 240 234 228 234 200 C234 172 210 142 192 104 C172 60 158 26 140 26 Z', ey: 120, mo: 162, be: 208, ax: 66, ay: 170, hx: 34, hy: 76, ha: -46, top: 32, feet: 1},
  octo: {n: 'أخطبوط', d: 'M140 44 C88 44 54 82 54 132 L46 218 C46 238 72 240 78 220 C82 244 108 246 112 224 C118 246 134 248 140 228 C146 248 162 246 168 224 C172 246 198 244 202 220 C208 240 234 238 234 218 L226 132 C226 82 192 44 140 44 Z', ey: 108, mo: 150, be: 192, ax: 58, ay: 158, hx: 46, hy: 62, ha: -28, top: 48},
};
const COLOR = {
  coral: {n: 'مرجاني', c: ['#ff6a4d', '#d0402e', '#ff9c82', '#ffe1d8']}, orange: {n: 'برتقالي', c: ['#ff9f45', '#d5711c', '#ffc78e', '#fff0dc']}, sun: {n: 'شمسي', c: ['#ffcf4a', '#d9981a', '#ffe898', '#fffbe8']}, palm: {n: 'أخضر', c: ['#43b06f', '#2a8652', '#86dba0', '#e2f8e6']},
  sea: {n: 'بحري', c: ['#22a5b4', '#12707d', '#7be0e6', '#dcf7f8']}, sky: {n: 'أزرق', c: ['#5f9df0', '#3a6cc0', '#a9cdfb', '#e8f2ff']}, violet: {n: 'بنفسجي', c: ['#9a6bd0', '#6c449e', '#c9a8ee', '#f2e8fd']}, pink: {n: 'وردي', c: ['#f58bb0', '#cb5782', '#ffc3d8', '#fff0f6']},
};
const EYES = {
  two: {n: 'عينان', d: (x, y, m, c) => eye(x - 34, y, 21, m, c, -1) + eye(x + 34, y, 21, m, c, 1)},
  one: {n: 'عين كبيرة', d: (x, y, m, c) => eye(x, y - 2, 31, m, c, 0)},
  three: {n: 'ثلاث عيون', d: (x, y, m, c) => eye(x - 42, y + 5, 17, m, c, -1) + eye(x, y - 9, 20, m, c, 0) + eye(x + 42, y + 5, 17, m, c, 1)},
  four: {n: 'أربع عيون', d: (x, y, m, c) => eye(x - 20, y - 17, 14, m, c, -1) + eye(x + 20, y - 17, 14, m, c, 1) + eye(x - 34, y + 12, 15, m, c, -1) + eye(x + 34, y + 12, 15, m, c, 1)},
  stalk: {n: 'عيون طائرة', up: 1, d: (x, y, m, c, b) => line(`M${x - 22} ${b.top + 20} C${x - 26} ${b.top} ${x - 32} ${b.top - 10} ${x - 34} ${b.top - 18} M${x + 22} ${b.top + 20} C${x + 26} ${b.top} ${x + 32} ${b.top - 10} ${x + 34} ${b.top - 18}`, c, 12) + eye(x - 35, b.top - 22, 21, m, c, -1) + eye(x + 35, b.top - 22, 21, m, c, 1)},
};
const teeth = (x, y, w, m) => `<path d="M${x - w} ${y - 7} L${x + w} ${y - 7} C${x + w} ${y + 17} ${x - w} ${y + 17} ${x - w} ${y - 7} Z" fill="#7c2433"/><path d="M${x - w + 3} ${y - 7} L${x + w - 3} ${y - 7} L${x + w - 5} ${y + 2} L${x - w + 5} ${y + 2} Z" fill="#fff"/><path d="${[-.5, 0, .5].map(k => `M${x + w * k} ${y - 7} L${x + w * k} ${y + 2}`).join(' ')}" stroke="#d3b9bd" stroke-width="2"/>`;
const MOUTH = {
  fang: {n: 'أنياب', d: (x, y) => mouth(x, y - 4, 32, 'mad')},
  grin: {n: 'أسنان', d: (x, y) => teeth(x, y, 32)},
  zig: {n: 'متعرّج', d: (x, y) => line(`M${x - 32} ${y} l9 -8 l9 12 l9 -12 l9 12 l9 -12 l9 12 l10 -8`, INK, 5)},
  oh: {n: 'مندهش', d: (x, y) => `<ellipse cx="${x}" cy="${y + 1}" rx="13" ry="14" fill="#7c2433"/><path d="M${x - 9} ${y + 9} C${x - 5} ${y + 2} ${x + 5} ${y + 2} ${x + 9} ${y + 9} C${x + 5} ${y + 16} ${x - 5} ${y + 16} ${x - 9} ${y + 9} Z" fill="#ff8a86"/>`},
  tongue: {n: 'لسان', d: (x, y) => line(`M${x - 30} ${y - 5} C${x - 16} ${y + 9} ${x + 16} ${y + 9} ${x + 30} ${y - 5}`, INK, 5) + `<path d="M${x + 1} ${y + 5} L${x + 21} ${y + 1} C${x + 24} ${y + 14} ${x + 20} ${y + 23} ${x + 13} ${y + 23} C${x + 5} ${y + 23} ${x + 1} ${y + 15} ${x + 1} ${y + 5} Z" fill="#ff7f86"/>`},
};
const pair = (b, s) => `<g transform="translate(${140 - b.hx} ${b.hy}) rotate(${b.ha})">${s}</g><g transform="translate(${140 + b.hx} ${b.hy}) scale(-1 1) rotate(${b.ha})">${s}</g>`;
const HEAD = {
  none: {n: 'لا شيء', d: () => ''},
  horns: {n: 'قرنان', d: (b, c) => pair(b, form(P('M-15 12 C-18 -14 -10 -38 14 -50 C8 -30 14 -10 15 12 Z'), '#fff3d8', '<path d="M4 -46 C2 -28 8 -8 6 14 L20 14 L20 -50 Z" fill="#e6cf9f"/><path d="M-18 -6 L18 -10 M-16 -22 L16 -26" stroke="#d9bd86" stroke-width="4"/>'))},
  horn: {n: 'قرن واحد', d: b => `<g transform="translate(140 ${b.top + 8})">${form(P('M-19 6 C-16 -20 -8 -44 0 -58 C8 -44 16 -20 19 6 Z'), '#ffd769', '<path d="M3 -60 C6 -30 8 -10 5 8 L24 8 L24 -60 Z" fill="#e5a722"/><path d="M-22 -4 L20 -14 M-18 -22 L16 -31 M-12 -40 L10 -46" stroke="#fff" stroke-width="5" opacity=".75"/>')}</g>`},
  feeler: {n: 'قرون استشعار', d: (b, c) => { const s = line('M0 8 C-2 -14 -10 -24 -20 -34', c[1], 7) + `<circle cx="-22" cy="-38" r="10" fill="${c[2]}"/><circle cx="-25" cy="-41" r="3.500" fill="#fff" opacity=".8"/>`; return `<g transform="translate(118 ${b.top + 8})">${s}</g><g transform="translate(162 ${b.top + 8}) scale(-1 1)">${s}</g>`; }},
  ears: {n: 'أذنان', d: (b, c) => pair(b, `<circle cy="-8" r="25" fill="${c[0]}"/><circle cy="-6" r="14" fill="${c[3]}"/>`)},
  spikes: {n: 'أشواك', d: (b, c) => `<g transform="translate(140 ${b.top + 12})">${[[-34, -34, 14], [34, 34, 14], [-18, -17, 6], [18, 17, 6], [0, 0, 0]].map(([x, a, y]) => `<path transform="translate(${x} ${y}) rotate(${a * .8})" d="M-12 6 L0 -34 L12 6 Z" fill="${c[1]}"/><path transform="translate(${x} ${y}) rotate(${a * .8})" d="M-12 6 L0 -34 L-1 6 Z" fill="${c[2]}"/>`).join('')}</g>`},
  palm: {n: 'شعر نخلة', d: b => `<g transform="translate(140 ${b.top + 10})">${[-78, 78, -46, 46, -14, 14].map((a, i) => `<g transform="rotate(${a})"><path d="M-7 2 C-14 -20 -8 -46 6 -58 C12 -40 12 -16 7 2 Z" fill="${i % 2 ? '#2a8652' : '#3fae6b'}"/><path d="M0 0 C-2 -20 0 -38 5 -52" stroke="#86dba0" stroke-width="2.500" fill="none"/></g>`).join('')}<circle cx="-9" cy="2" r="7" fill="#b3541f"/><circle cx="8" cy="3" r="7" fill="#8f3f16"/></g>`},
};
const limb = (b, s) => { const g = `<g transform="translate(${b.ax} ${b.ay})"><g class="limb">${s}</g></g>`; return g + mir(280, g); };
const ARM = {
  hands: {n: 'يدان', d: (b, c) => limb(b, line('M6 0 C-18 -4 -30 -20 -32 -40', c[1], 15) + [-32, 0, 32].map(a => `<path d="M-32 -44 l0 -17" transform="rotate(${a} -32 -44)" stroke="${c[2]}" stroke-width="8" stroke-linecap="round"/>`).join('') + `<circle cx="-32" cy="-44" r="12" fill="${c[0]}"/>`)},
  claws: {n: 'مخالب', d: (b, c) => limb(b, line('M6 0 C-16 -4 -26 -18 -28 -34', c[1], 14) + `<g transform="translate(-30 -52) scale(.62)">${form(P('M-32 22 C-42 -16 -18 -48 16 -46 C2 -30 2 -16 8 -4 C14 -16 28 -20 40 -14 C42 16 20 44 -6 44 C-20 44 -29 36 -32 22 Z'), c[0], `<path d="M-32 22 C-20 36 10 34 40 -14 L48 -2 L20 54 L-34 50 Z" fill="${c[1]}"/>`)}</g>`)},
  wings: {n: 'جناحان', back: 1, d: (b, c) => { const g = `<g transform="translate(${b.ax + 14} ${b.ay - 14})"><g class="limb">${form(P('M4 18 C-14 -24 -40 -46 -66 -48 C-62 -30 -66 -18 -72 -8 C-58 -8 -52 -2 -52 10 C-40 6 -32 10 -28 22 C-18 16 -8 18 4 30 Z'), c[2], `<path d="M4 18 C-20 0 -44 -28 -66 -48 L-72 -8 C-58 -8 -52 -2 -52 10 C-40 6 -32 10 -28 22 C-18 16 -8 18 4 30 Z" fill="${c[1]}" opacity=".55"/>`)}</g></g>`; return g + mir(280, g); }},
  tent: {n: 'مجسّات', d: (b, c) => limb(b, line('M8 -4 C-22 6 -46 -8 -40 -30 C-36 -44 -18 -40 -22 -28', c[1], 13) + line('M8 14 C-18 30 -44 26 -50 8', c[0], 13))},
  none: {n: 'لا شيء', d: () => ''},
};
const MARK = {
  dot: {n: 'نقاط', d: '<circle r="6.600"/>'},
  star: {n: 'نجوم', d: '<path d="M0 -9 L2.600 -3.200 L8.800 -2.700 L4 1.300 L5.500 7.400 L0 4.200 L-5.500 7.400 L-4 1.300 L-8.800 -2.700 L-2.600 -3.200 Z"/>'},
  heart: {n: 'قلوب', d: '<path d="M0 7.500 C-10 0 -8.500 -7.500 -4 -7.500 C-1.500 -7.500 0 -5 0 -3.500 C0 -5 1.500 -7.500 4 -7.500 C8.500 -7.500 10 0 0 7.500 Z"/>'},
  gem: {n: 'جواهر', d: '<path d="M0 -8.500 L7.500 0 L0 8.500 L-7.500 0 Z"/>'},
  bolt: {n: 'بروق', d: '<path d="M2 -9 L-6 1.500 L-1 1.500 L-2.500 9 L6 -2.500 L1 -2.500 Z"/>'},
};
/* the marks in one or two rows, so that they can be counted at a glance */
const belly = (n, y, k, c) => {
  const rows = n > 5 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n], g = 18.500, w = Math.max(...rows) * g + 22, h = rows.length * 17 + 13;
  return `<rect x="${140 - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${c[3]}"/><g fill="${c[1]}">${rows.map((m, r) => F.range(0, m - 1).map(i => `<g transform="translate(${(140 + (i - (m - 1) / 2) * g).toFixed(1)} ${(y + (r - (rows.length - 1) / 2) * 17).toFixed(1)})">${MARK[k].d}</g>`).join('')).join('')}</g>`;
};
A.kit = {body: BODY, color: COLOR, eyes: EYES, mouth: MOUTH, head: HEAD, arms: ARM, mark: MARK};
/* o: {body, color, eyes, mouth, head, arms, mark, n}; anything missing or unknown falls back to the first of its kind */
A.made = (o, m = 'mad', cls = '') => {
  const of = k => A.kit[k][o[k]] || Object.values(A.kit[k])[0], b = of('body'), c = of('color').c, e = of('eyes'), a = of('arms'), x = 140;
  const inner = shadow(x, 246, 84) + (a.back ? a.d(b, c) : '') + (b.feet ? `<ellipse cx="108" cy="240" rx="25" ry="11" fill="${c[1]}"/><ellipse cx="172" cy="240" rx="25" ry="11" fill="${c[1]}"/>` : '')
    + of('head').d(b, c) + (e.up ? e.d(x, b.ey, m, c[0], b) : '')
    + form(P(b.d), c[0], `<path d="M178 10 C232 90 220 200 150 256 L262 256 L262 10 Z" fill="${c[1]}" opacity=".8"/><path d="M${b.ax + 16} ${b.ay - 26} C${b.ax + 20} ${b.ay - 56} ${b.ax + 34} ${b.ay - 78} ${b.ax + 48} ${b.ay - 90}" stroke="${c[2]}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>`)
    + (a.back ? '' : a.d(b, c)) + (e.up ? '' : e.d(x, b.ey, m, c[0], b)) + blush(x - 60, x + 60, b.mo - 4, m)
    + (m === 'hit' ? mouth(x, b.mo - 4, 26, 'hit') : m === 'friend' && !['grin', 'tongue'].includes(o.mouth) ? mouth(x, b.mo - 6, 26, 'friend') : of('mouth').d(x, b.mo)) + belly(F.clamp(o.n || 2, 2, 12), b.be, A.kit.mark[o.mark] ? o.mark : 'dot', c);
  return A.svg(280, 260, inner, `boss made is-${m} ${cls}`);
};
})();
