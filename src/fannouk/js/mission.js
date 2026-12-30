/* mission.js — a mission at home: the player leaves the screen, counts or shares out real things, comes back with the numbers found and solves
   with them one multiplication and the division that undoes it. A new mission each day; every finished one lights a window of the house. */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F, R = F.arena, Q = F.Q;

/* ---------- counted words: sg after «كل», the rest as in F.count ---------- */
const W = (sg, one, two, twog, few, many) => ({sg, one, two, twog, few, many, hundred: sg});
const N = {
  chair: W('كرسي', 'كرسي واحد', 'كرسيان', 'كرسيين', 'كراسٍ', 'كرسيًا'), leg: W('رِجل', 'رِجل واحدة', 'رِجلان', 'رِجلين', 'أرجل', 'رِجلًا'), pair: W('زوج', 'زوج واحد', 'زوجان', 'زوجين', 'أزواج', 'زوجًا'),
  shoe: W('فردة', 'فردة واحدة', 'فردتان', 'فردتين', 'فردات', 'فردة'), sock: W('جورب', 'جورب واحد', 'جوربان', 'جوربين', 'جوارب', 'جوربًا'), cup: W('كوب', 'كوب واحد', 'كوبان', 'كوبين', 'أكواب', 'كوبًا'),
  spoon: W('ملعقة', 'ملعقة واحدة', 'ملعقتان', 'ملعقتين', 'ملاعق', 'ملعقة'), round: W('جولة', 'جولة واحدة', 'جولتان', 'جولتين', 'جولات', 'جولة'), jump: W('قفزة', 'قفزة واحدة', 'قفزتان', 'قفزتين', 'قفزات', 'قفزة'),
  piece: W('قطعة', 'قطعة واحدة', 'قطعتان', 'قطعتين', 'قطع', 'قطعة'), pillow: W('وسادة', 'وسادة واحدة', 'وسادتان', 'وسادتين', 'وسائد', 'وسادة'), corner: W('زاوية', 'زاوية واحدة', 'زاويتان', 'زاويتين', 'زوايا', 'زاوية'),
  group: W('مجموعة', 'مجموعة واحدة', 'مجموعتان', 'مجموعتين', 'مجموعات', 'مجموعة'), circle: W('دائرة', 'دائرة واحدة', 'دائرتان', 'دائرتين', 'دوائر', 'دائرة'), star: W('نجمة', 'نجمة واحدة', 'نجمتان', 'نجمتين', 'نجوم', 'نجمة'),
  tower: W('برج', 'برج واحد', 'برجان', 'برجين', 'أبراج', 'برجًا'), book: W('كتاب', 'كتاب واحد', 'كتابان', 'كتابين', 'كتب', 'كتابًا'), tile: W('بلاطة', 'بلاطة واحدة', 'بلاطتان', 'بلاطتين', 'بلاطات', 'بلاطة'),
  plate: W('صحن', 'صحن واحد', 'صحنان', 'صحنين', 'صحون', 'صحنًا'), date: W('تمرة', 'تمرة واحدة', 'تمرتان', 'تمرتين', 'تمرات', 'تمرة'), car: W('سيارة', 'سيارة واحدة', 'سيارتان', 'سيارتين', 'سيارات', 'سيارة'),
  wheel: W('عجلة', 'عجلة واحدة', 'عجلتان', 'عجلتين', 'عجلات', 'عجلة'), minute: W('دقيقة', 'دقيقة واحدة', 'دقيقتان', 'دقيقتين', 'دقائق', 'دقيقة'), key: W('زر', 'زر واحد', 'زرّان', 'زرّين', 'أزرار', 'زرًا'),
  palm: W('كفّ', 'كفّ واحدة', 'كفّان', 'كفّين', 'كفوف', 'كفًّا'), finger: W('إصبع', 'إصبع واحدة', 'إصبعان', 'إصبعين', 'أصابع', 'إصبعًا'), pencil: W('قلم', 'قلم واحد', 'قلمان', 'قلمين', 'أقلام', 'قلمًا'),
  step: W('خطوة', 'خطوة واحدة', 'خطوتان', 'خطوتين', 'خطوات', 'خطوة'), animal: W('حيوان', 'حيوان واحد', 'حيوانان', 'حيوانين', 'حيوانات', 'حيوانًا'), row: W('صف', 'صف واحد', 'صفّان', 'صفّين', 'صفوف', 'صفًا'),
};
const cnt = (n, w, k = 'n') => F.count(n, w, k), num = F.num;

/* ---------- small pictures, 100 x 100 ---------- */
const pic = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
const STAR = 'M0 -9 L2.600 -3.200 L8.800 -2.700 L4 1.300 L5.500 7.400 L0 4.200 L-5.500 7.400 L-4 1.300 L-8.800 -2.700 L-2.600 -3.200 Z';
const P = {
  chair: pic('<path d="M34 62 L34 82 M66 62 L66 82" stroke="#8a3d1c" stroke-width="7" stroke-linecap="round"/><path d="M28 8 L72 8 C76 8 78 10 78 14 L78 54 L22 54 L22 14 C22 10 24 8 28 8 Z" fill="#ff8a5c"/><path d="M33 19 L67 19 L67 43 L33 43 Z" fill="#ffd9a8"/><rect x="14" y="51" width="72" height="14" rx="6" fill="#e2683a"/><path d="M20 65 L20 93 M80 65 L80 93" stroke="#a84d24" stroke-width="8" stroke-linecap="round"/>'),
  shoes: pic(['translate(12 -14) scale(.86)', 'translate(0 14) scale(.92)'].map((t, i) => `<g transform="${t}"><path d="M8 38 C20 44 30 40 35 28 L52 32 C58 48 74 52 88 57 C95 60 95 68 93 74 L8 74 Z" fill="${i ? '#12a5b5' : '#0d8a98'}"/><path d="M6 72 L94 72 L94 78 C94 83 91 86 86 86 L14 86 C9 86 6 83 6 78 Z" fill="#dce8ee"/><path d="M40 40 l11 -4 M47 48 l11 -4 M56 54 l10 -4" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/></g>`).join('')),
  socks: pic(['translate(-8 0)', 'translate(24 2)'].map((t, i) => `<g transform="${t}"><path d="M26 12 L52 12 L52 48 C52 56 56 60 64 66 C74 74 70 90 56 90 C48 90 42 86 34 78 C26 70 26 62 26 52 Z" fill="${i ? '#ff8fa0' : '#f0708a'}"/><rect x="23" y="8" width="32" height="13" rx="5" fill="#fff" stroke="#f3c2cd" stroke-width="2"/><path d="M26 32 L52 32 M26 44 L52 44" stroke="#fff" stroke-width="5"/></g>`).join('')),
  cup: pic('<g fill="#aebdca"><ellipse cx="34" cy="16" rx="8" ry="11"/><rect x="31.500" y="24" width="5" height="26"/><ellipse cx="52" cy="11" rx="8" ry="10"/><rect x="49.500" y="18" width="5" height="32"/><ellipse cx="69" cy="17" rx="8" ry="11"/><rect x="66.500" y="25" width="5" height="26"/></g><path d="M22 42 L80 42 L74 88 C73 92 70 94 66 94 L36 94 C32 94 29 92 28 88 Z" fill="#2fae6a"/><path d="M62 42 L80 42 L74 88 C73 92 70 94 66 94 L58 94 Z" fill="#1f8c51"/><path d="M27 60 L75 60 M29 72 L74 72" stroke="#fff" stroke-width="4" opacity=".7"/>'),
  glass: pic('<path d="M22 10 L78 10 L71 86 C70 91 67 93 63 93 L37 93 C33 93 30 91 29 86 Z" fill="#e4f5fb" stroke="#9fd0e2" stroke-width="4"/><path d="M25.500 36 C34 30 42 42 50 36 C58 30 66 42 74.500 36 L69.500 85 C69 88 67 90 63 90 L37 90 C33 90 31 88 30.500 85 Z" fill="#3aa6e0"/><path d="M36 48 L39 78" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'),
  peg: pic('<path d="M36 8 L48 8 L48 92 L41 92 L32 46 Z" fill="#eab672"/><path d="M64 8 L52 8 L52 92 L59 92 L68 46 Z" fill="#cf9145"/><path d="M38 40 C44 34 56 34 62 40 M38 48 C44 42 56 42 62 48" stroke="#8697a5" stroke-width="5" fill="none"/>'),
  pillow: pic('<path d="M10 20 C34 12 66 12 90 20 C84 40 84 60 90 80 C66 88 34 88 10 80 C16 60 16 40 10 20 Z" fill="#9a6bd0"/><path d="M64 14.500 C74 15 82 17 90 20 C84 40 84 60 90 80 C82 83 74 85 64 85.500 C72 62 72 38 64 14.500 Z" fill="#7d50b4"/><path d="M50 32 L56 45 L70 50 L56 55 L50 68 L44 55 L30 50 L44 45 Z" fill="#ffe08e"/>'),
  books: pic([['#12a5b5', 16, 66], ['#ff5c4d', 24, 45], ['#ffc93c', 14, 24]].map(([c, x, y]) => `<path d="M${x + 5} ${y} L${x + 66} ${y} L${x + 66} ${y + 20} L${x + 5} ${y + 20} C${x - 2} ${y + 20} ${x - 2} ${y} ${x + 5} ${y} Z" fill="${c}"/><rect x="${x + 6}" y="${y + 4.500}" width="60" height="11" fill="#fff"/><path d="M${x + 9} ${y + 8.500} h54 M${x + 9} ${y + 12} h54" stroke="#cfdbe2" stroke-width="1.500"/>`).join('')),
  car: pic('<path d="M6 64 C6 52 14 50 23 48 L33 29 C35 25 39 23 43 23 L62 23 C68 23 71 26 74 31 L82 48 C92 50 95 56 95 64 L95 73 L6 73 Z" fill="#ff5c4d"/><path d="M41 32 L52 32 L52 47 L33 47 Z M58 32 L63 32 C66 32 67 33 68 35 L74 47 L58 47 Z" fill="#cdeef5"/><rect x="6" y="60" width="89" height="5" fill="#c9392c"/><g fill="#22303f"><circle cx="28" cy="74" r="13"/><circle cx="74" cy="74" r="13"/></g><g fill="#dce8ee"><circle cx="28" cy="74" r="5.500"/><circle cx="74" cy="74" r="5.500"/></g>'),
  palm: pic('<rect x="8" y="4" width="84" height="92" rx="8" fill="#fff" stroke="#d5e3e9" stroke-width="3"/><path d="M34 60 L34 34 a5.500 5.500 0 0 1 11 0 L45 22 a5.500 5.500 0 0 1 11 0 L56 27 a5.500 5.500 0 0 1 11 0 L67 38 a5.200 5.200 0 0 1 10.400 0 L77.400 66 C77.400 80 69 88 56 88 C44 88 38 82 32 73 L21 58 C17 51 25 46 30 52 Z" fill="#ffd9b8" stroke="#ff8a5c" stroke-width="4" stroke-linejoin="round"/>'),
  feet: pic([['translate(32 60) rotate(-10)', '#ff8a5c'], ['translate(68 38) rotate(10)', '#e2683a']].map(([t, c]) => `<g transform="${t}" fill="${c}"><path d="M-12 -8 C-13 -24 13 -24 12 -8 C11 2 8 6 9 16 C10 32 -10 32 -9 16 C-8 6 -11 2 -12 -8 Z"/><circle cx="-10" cy="-25" r="4"/><circle cx="-3" cy="-29" r="4.200"/><circle cx="5" cy="-28.500" r="4"/><circle cx="11" cy="-24" r="3.600"/></g>`).join('')),
  dates: pic('<ellipse cx="50" cy="62" rx="44" ry="25" fill="#cfe3ea"/><ellipse cx="50" cy="57" rx="44" ry="24" fill="#fff" stroke="#d5e3e9" stroke-width="3"/><ellipse cx="50" cy="57" rx="30" ry="14" fill="#e9f5f7"/><g fill="#8f3f16"><ellipse cx="38" cy="53" rx="13" ry="7.500" transform="rotate(-18 38 53)"/><ellipse cx="62" cy="52" rx="13" ry="7.500" transform="rotate(14 62 52)"/><ellipse cx="50" cy="61" rx="13" ry="7.500" fill="#a8501f"/></g><path d="M44 58 q6 -3 11 0 M32 51 q5 -4 10 -3 M57 49 q6 -1 10 2" stroke="#d98a52" stroke-width="2.500" fill="none" stroke-linecap="round"/>'),
  cube: pic('<path d="M50 8 L88 28 L50 48 L12 28 Z" fill="#ffe08e"/><path d="M12 28 L50 48 L50 92 L12 72 Z" fill="#ffc93c"/><path d="M88 28 L50 48 L50 92 L88 72 Z" fill="#e0a01e"/>'),
  pencils: pic([['#ff5c4d', -24], ['#ffc93c', -8], ['#2fae6a', 8], ['#5f9df0', 24]].map(([c, a]) => `<g transform="rotate(${a} 50 96)"><rect x="44" y="24" width="12" height="60" fill="${c}"/><path d="M44 24 L50 8 L56 24 Z" fill="#ffe3bd"/><path d="M47.600 14.500 L50 8 L52.400 14.500 Z" fill="${c}"/></g>`).join('') + '<path d="M26 66 L74 66 L70 96 L30 96 Z" fill="#7a56c9"/><path d="M28 76 L72 76" stroke="#fff" stroke-width="5" opacity=".75"/>'),
  brush: pic('<g transform="rotate(-38 50 50)"><rect x="4" y="46" width="92" height="12" rx="6" fill="#12a5b5"/><rect x="8" y="50" width="50" height="4" rx="2" fill="#7be0e6"/><g fill="#fff" stroke="#c9dde4" stroke-width="1.500"><rect x="66" y="28" width="6" height="19" rx="2"/><rect x="73" y="28" width="6" height="19" rx="2"/><rect x="80" y="28" width="6" height="19" rx="2"/><rect x="87" y="28" width="6" height="19" rx="2"/></g><path d="M66 27 C70 18 78 26 82 20 C88 16 94 20 93 28 L66 28 Z" fill="#ff8fa0"/></g>'),
  paper: pic(`<rect x="8" y="14" width="84" height="72" rx="3" fill="#fff"/>${F.range(0, 7).map(i => `<rect x="${8 + (i % 4) * 21}" y="${14 + (i >> 2) * 36}" width="21" height="36" fill="${(i + (i >> 2)) % 2 ? '#ffe9a8' : '#fff8e4'}"/>`).join('')}<path d="M8 50 L92 50 M29 14 L29 86 M50 14 L50 86 M71 14 L71 86" stroke="#d9a53a" stroke-width="2.500" stroke-dasharray="5 4"/><rect x="8" y="14" width="84" height="72" rx="3" fill="none" stroke="#e5c069" stroke-width="3"/>`),
  zoo: pic('<path d="M4 22 C20 14 38 16 50 26 C62 16 80 14 96 22 L96 84 C80 76 62 78 50 88 C38 78 20 76 4 84 Z" fill="#fff" stroke="#c98d3c" stroke-width="4" stroke-linejoin="round"/><path d="M50 26 L50 88" stroke="#c98d3c" stroke-width="3"/><g fill="#d9a066"><path d="M56 64 L56 46 C58 40 62 40 64 44 C66 38 72 38 75 45 L78 38 C79 33 88 34 88 39 L83 43 L80 54 L80 72 L76 72 L75 60 L62 60 L61 72 L57 72 Z"/></g><g fill="#8fb7a4"><path d="M14 58 C14 46 38 44 40 56 L44 52 L46 56 L41 62 L38 62 L38 69 L34 69 L33 62 L21 62 L20 69 L16 69 L16 62 Z"/></g>'),
  hop: () => A.fannouk({mood: 'joy', pose: 'cheer'}),
  ring: k => pic(`<circle cx="50" cy="50" r="44" fill="#fff" stroke="#12a5b5" stroke-width="6"/>${(r => F.range(0, k - 1).map(i => { const c = Math.min(r, k - Math.floor(i / r) * r), rows = Math.ceil(k / r), z = 56 / Math.max(r, 2); return `<path transform="translate(${(50 + ((i % r) - (c - 1) / 2) * z).toFixed(1)} ${(50 + (Math.floor(i / r) - (rows - 1) / 2) * z).toFixed(1)}) scale(${(z / 22).toFixed(2)})" d="${STAR}" fill="#ffc93c"/>`; }).join(''))(Math.ceil(Math.sqrt(k)))}`),
  clock: n => pic(`<circle cx="50" cy="50" r="46" fill="#fff" stroke="#ff5c4d" stroke-width="7"/>${F.range(1, 12).map(i => { const a = i * Math.PI / 6; return `<text x="${(50 + Math.sin(a) * 34).toFixed(1)}" y="${(54.300 - Math.cos(a) * 34).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#123047">${num(i)}</text>`; }).join('')}<path d="M50 50 L${(50 + Math.sin(n * Math.PI / 6) * 25).toFixed(1)} ${(50 - Math.cos(n * Math.PI / 6) * 25).toFixed(1)}" stroke="#12a5b5" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#123047"/>`),
  grid: (r, c, col = '#12a5b5', edge = '#0a7382') => pic(`<rect x="6" y="${50 - r * 11 - 5}" width="88" height="${r * 22 + 10}" rx="8" fill="${edge}"/>${F.range(0, r * c - 1).map(i => { const w = 80 / c; return `<rect x="${(10 + (i % c) * w + 2).toFixed(1)}" y="${50 - r * 11 + Math.floor(i / c) * 22 + 2}" width="${(w - 4).toFixed(1)}" height="18" rx="4" fill="${col}"/>`; }).join('')}`),
  remote: pic(`<rect x="28" y="3" width="44" height="94" rx="11" fill="#33475b"/><circle cx="50" cy="16" r="6" fill="#ff5c4d"/>${F.range(0, 11).map(i => `<circle cx="${38 + (i % 3) * 12}" cy="${36 + Math.floor(i / 3) * 15}" r="4.800" fill="#e4eef3"/>`).join('')}`),
};

/* ---------- what is on the table while a question is asked ---------- */
const groups = (n, p, badge) => ({n, h: F.range(1, n).map(i => `<span class="hit popin" style="animation-delay:${i * 35}ms">${p}${badge === undefined ? '' : `<b>${typeof badge === 'number' ? num(badge) : badge}</b>`}</span>`).join('')});
const rows = (r, c) => ({h: `<div class="hdots">${F.dots(r, c, y => y % 2 ? 'b' : '', {w: 270 * F.roomy(), h: 190 * F.roomy(), max: 34 * F.roomy()})}</div>`});
const bars = (r, v) => ({h: `<div class="hbars" style="--r:${r}">${F.range(1, r).map(() => `<span><b>${v}</b></span>`).join('')}</div>`});

/* the four shapes of a mission; each gives a multiplication and the division that undoes it */
const times = (a, b, k, p, each = 'ولكل') => n => [
  {q: Q.mul(n, k), t: `${cnt(n, a)}، ${each} ${a.sg} ${cnt(k, b)}. كم ${b.many}؟`, p: groups(n, p, k)}, {q: Q.div(k, n), t: `${cnt(n * k, b)}، ${each} ${a.sg} ${cnt(k, b)}. كم ${a.many}؟`, p: groups(1, p, k)}];
const even = r => `${cnt(r, N.row, 'g')} ${r === 2 ? 'متساويين' : 'متساوية'}`;
const area = b => (r, c) => [
  {q: Q.mul(r, c), t: `${cnt(r, N.row)}، وفي كل صف ${cnt(c, b)}. كم ${b.many}؟`, p: rows(r, c)}, {q: Q.div(r, c), t: `${cnt(r * c, b)} في ${even(r)}. كم ${b.many} في كل صف؟`, p: bars(r, '؟')}];
const share = (T, g, a, b, p) => () => [
  {q: Q.div(g, T / g), t: `${a === N.row ? `رتّبنا ${cnt(T, b, 'g')} في ${even(g)}` : `وزّعنا ${cnt(T, b, 'g')} على ${cnt(g, a, 'g')} بالتساوي`}. كم ${b.many} في كل ${a.sg}؟`, p: p ? groups(g, p, '؟') : bars(g, '؟')}, {q: Q.mul(g, T / g), t: `${cnt(g, a)}، وفي كل ${a.sg} ${cnt(T / g, b)}. كم ${b.many}؟`, p: p ? groups(g, p, T / g) : rows(g, T / g)}];
const bunch = (T, k, a, b, p) => () => [
  {q: Q.div(k, T / k), t: `${cnt(T, b)}، وفي كل ${a.sg} ${cnt(k, b)}. كم ${a.many}؟`, p: groups(1, p, k)}, {q: Q.mul(T / k, k), t: `${cnt(T / k, a)}، وفي كل ${a.sg} ${cnt(k, b)}. كم ${b.many}؟`, p: groups(T / k, p, k)}];
/* the table the player is learning now, for missions that work with any number */
const own = () => F.clamp(F.openTables().filter(t => t < 10).pop() || 3, 3, 9);
const some = (ask, lo = 2, hi = 10, at = 4) => [{ask, lo, hi, at}], R2 = (a, b) => [{ask: 'كم صفًا؟', lo: 2, hi: 10, at: a}, {ask: 'كم في كل صف؟', lo: 2, hi: 10, at: b}];

/* k: its name in the voice lines · n: name · p: picture · go: what to do · put: the numbers brought back · run: the two questions · safe: things from the kitchen */
const LIST = [
  {k: 'chairs', n: 'أرجل الكراسي', p: P.chair, go: ['لنعدّ الكراسي التي لها ٤ أرجل في البيت.', 'نلمس أرجل كل كرسي، ونعدّ: ٤،\u00a0٨،\u00a0١٢…'], put: some('كم كرسيًا وجدنا؟'), run: times(N.chair, N.leg, 4, P.chair)},
  {k: 'spoons', n: 'ملاعق وأكواب', p: P.cup, safe: 1, go: ['نحضر ١٢ ملعقة و٣ أكواب.', 'نوزّع الملاعق على الأكواب، واحدة واحدة، حتى تنتهي.'], run: share(12, 3, N.cup, N.spoon, P.cup)},
  {k: 'stars', n: 'دوائر ونجوم', p: () => P.ring(own()), go: () => ['نرسم دوائر كبيرة على ورقة.', `نرسم في كل دائرة ${cnt(own(), N.star, 'g')}.`], put: some('كم دائرة رسمنا؟'), run: n => times(N.circle, N.star, own(), P.ring(own()), 'وفي كل')(n)},
  {k: 'shoes', n: 'أزواج الأحذية', p: P.shoes, go: ['نرتّب الأحذية عند الباب: كل زوج معًا.', 'ثم نعدّ الأزواج.'], put: some('كم زوجًا رتّبنا؟'), run: times(N.pair, N.shoe, 2, P.shoes, 'وفي كل')},
  {k: 'rows', n: 'صيد الصفوف', p: P.grid(3, 4, '#8a4a24', '#5f2f14'), safe: 1, go: ['نبحث عن شيء فيه صفوف متساوية: نافذة، أو طبق بيض، أو لوح شوكولاتة.', 'نعدّ الصفوف، ثم نعدّ ما في الصف الواحد.'], put: R2(3, 4), run: area(N.piece)},
  {k: 'jumps', n: 'قفزات قوية', p: P.hop, go: () => [`نقفز ${cnt(own(), N.jump, 'g')}، ثم نأخذ نفسًا عميقًا. هذه جولة واحدة.`, 'نعيدها عدة مرات، ونعدّ الجولات.'], put: some('كم جولة قفزنا؟', 2, 10, 3), run: n => times(N.round, N.jump, own(), P.hop(), 'وفي كل')(n)},
  {k: 'dates', n: 'ضيافة التمر', p: P.dates, safe: 1, go: ['نحضر ١٥ تمرة و٥ صحون صغيرة.', 'نوزّع التمر بالتساوي، ثم نقدّمه للعائلة.'], run: share(15, 5, N.plate, N.date, P.dates)},
  {k: 'clock', n: 'ساعة بعقارب', p: () => P.clock(4), go: ['ننظر إلى ساعة لها عقارب، أو نرسمها.', 'من كل رقم إلى الرقم الذي بعده ٥ دقائق. لنختر رقمًا!'], put: some('أي رقم اخترنا؟', 2, 11, 3), run: n => [{q: Q.mul(n, 5), t: `مشى العقرب الطويل من ${num(12)} إلى ${num(n)}. كم دقيقة مرّت؟`, p: groups(1, P.clock(n))}, {q: Q.div(5, n), t: `بدأ العقرب الطويل من ${num(12)}، ومرّت ${cnt(5 * n, N.minute)}. إلى أي رقم وصل؟`, p: groups(1, P.clock(12))}]},
  {k: 'tiles', n: 'مستطيل البلاط', p: P.grid(4, 4, '#ffe3b0', '#d9a35e'), go: ['نختار مستطيلًا من بلاط الأرض.', 'نعدّ الصفوف، ثم نعدّ البلاط في الصف الواحد.'], put: R2(3, 5), run: area(N.tile)},
  {k: 'socks', n: 'أزواج الجوارب', p: P.socks, go: ['نجمع ١٦ جوربًا نظيفًا.', 'نضع كل جوربين متشابهين معًا.'], run: bunch(16, 2, N.pair, N.sock, P.socks)},
  {k: 'books', n: 'أبراج الكتب', p: P.books, go: ['نبني أبراجًا من الكتب، وفي كل برج ٣ كتب.', 'نعدّ الأبراج، ثم نعيد الكتب إلى مكانها.'], put: some('كم برجًا بنينا؟', 2, 10, 3), run: n => bunch(3 * n, 3, N.tower, N.book, P.books)().reverse()},
  {k: 'water', n: 'أكواب الماء', p: P.glass, go: ['كل كوب ماء نشربه اليوم، نرسم له خطًا على ورقة.', 'في آخر اليوم نعدّ الخطوط. كم كوبًا في أسبوع كامل؟'], put: some('كم كوبًا في اليوم؟', 2, 10, 6), run: n => [{q: Q.mul(7, n), t: `${num(7)} أيام، وفي كل يوم ${cnt(n, N.cup)}. كم كوبًا في الأسبوع؟`, p: groups(7, P.glass, n)}, {q: Q.div(7, n), t: `${cnt(7 * n, N.cup)} في ${num(7)} أيام. كم كوبًا في اليوم؟`, p: groups(7, P.glass, '؟')}]},
  {k: 'pegs', n: 'مجموعات الخمسة', p: P.peg, go: ['نحضر ٢٠ مشبك غسيل، أو ٢٠ مكعبًا.', 'نجعلها مجموعات، وفي كل مجموعة ٥.'], run: bunch(20, 5, N.group, N.piece, P.peg)},
  {k: 'cars', n: 'موقف السيارات', p: P.car, go: ['نصفّ سيارات الألعاب في موقف واحد.', 'لا توجد سيارات؟ نرسمها على ورقة.'], put: some('كم سيارة في الموقف؟', 2, 10, 5), run: times(N.car, N.wheel, 4, P.car)},
  {k: 'keys', n: 'أزرار في صفوف', p: P.remote, go: ['نحضر جهاز التحكم بالتلفاز، أو آلة حاسبة.', 'نعدّ صفوف أزرار الأرقام، ثم نعدّ الأزرار في الصف الواحد.'], put: R2(4, 3), run: area(N.key)},
  {k: 'steps', n: 'ذهاب ورجوع', p: P.feet, go: ['نمشي من السرير إلى باب الغرفة، ونعدّ الخطوات.', 'ثم نرجع بالعدد نفسه.'], put: some('كم خطوة إلى الباب؟', 2, 12, 6), run: n => [{q: Q.mul(2, n), t: `مشينا ${cnt(n, N.step, 'g')} في الذهاب، ومثل ذلك في الرجوع. كم خطوة مشينا؟`, p: groups(2, P.feet, n)}, {q: Q.div(2, n), t: `${cnt(2 * n, N.step)} في الذهاب والرجوع. كم خطوة في الذهاب وحده؟`, p: groups(2, P.feet, '؟')}]},
  {k: 'cubes', n: 'صفوف المكعبات', p: P.cube, go: ['نحضر ١٨ مكعبًا، أو ١٨ قطعة صغيرة.', 'نرتّبها في ٣ صفوف متساوية.'], run: share(18, 3, N.row, N.piece)},
  {k: 'palms', n: 'كفوف على ورقة', p: P.palm, go: ['نضع الكفّ على ورقة، ونرسم حولها بالقلم.', 'نرسم عدة كفوف، ونعدّ الأصابع: ٥،\u00a0١٠،\u00a0١٥…'], put: some('كم كفًّا رسمنا؟', 2, 10, 3), run: times(N.palm, N.finger, 5, P.palm, 'وفي كل')},
  {k: 'twelve', n: 'كم صفًا من ١٢؟', p: () => P.grid(3, 4, '#ffc93c', '#c98a12'), go: ['نحضر ١٢ مكعبًا، أو ١٢ قطعة صغيرة.', 'نرتّبها في صفوف متساوية، بأي طريقة تعجبنا.'], put: some('كم صفًا صنعنا؟', 2, 6, 2), no: r => 12 % r ? `مع ${num(r)} صفوف لا تتساوى الصفوف. لنجرّب عددًا آخر.` : '', run: r => share(12, r, N.row, N.piece)()},
  {k: 'pillows', n: 'زوايا الوسائد', p: P.pillow, go: ['نجمع الوسائد في مكان واحد.', 'نلمس زوايا كل وسادة: هل هي ٤؟'], put: some('كم وسادة جمعنا؟'), run: times(N.pillow, N.corner, 4, P.pillow)},
  {k: 'pencils', n: 'أقلام التلوين', p: P.pencils, go: ['نحضر ٢٤ قلم تلوين.', 'نوزّعها على ٤ مجموعات متساوية.'], run: share(24, 4, N.group, N.pencil, P.pencils)},
  {k: 'fold', n: 'طيّات الورقة', p: P.paper, go: ['نطوي ورقة من النصف ٣ مرات.', 'ثم نفتحها، ونعدّ المستطيلات.'], run: () => [{q: Q.mul(2, 4), t: 'بعد طيّتين ٤ مستطيلات، والطيّة الثالثة تضاعفها. كم مستطيلًا؟', p: groups(1, P.paper)}, {q: Q.div(2, 4), t: 'في الورقة ٨ مستطيلات. نطويها من النصف. كم مستطيلًا نرى؟', p: groups(1, P.paper)}]},
  {k: 'animals', n: 'حيوانات الكتاب', p: P.zoo, go: ['نفتح كتابًا فيه صور حيوانات.', 'نعدّ الحيوانات التي لها ٤ أرجل.'], put: some('كم حيوانًا وجدنا؟', 2, 10, 6), run: times(N.animal, N.leg, 4, P.zoo)},
  {k: 'brush', n: 'فرشاة الأسنان', p: P.brush, go: ['نغسل أسناننا في الصباح وقبل النوم.', 'نرسم علامة على ورقة بعد كل مرة، أسبوعًا كاملًا.'], run: () => [{q: Q.mul(7, 2), t: `${num(7)} أيام، وفي كل يوم مرتان. كم مرة في الأسبوع؟`, p: groups(7, P.brush, 2)}, {q: Q.div(2, 7), t: `${num(14)} مرة، وفي كل يوم مرتان. كم يومًا؟`, p: groups(1, P.brush, 2)}]},
];
F.missions = LIST;
const art = m => typeof m.p === 'function' ? m.p() : m.p, steps = m => typeof m.go === 'function' ? m.go() : m.go;

/* ---------- the house: 3 rows of 4 windows, one lit by each mission ---------- */
const WIN = 12, lit = n => n ? (n - 1) % WIN + 1 : 0;
const inset = (s, x, y, w, h) => s.replace('<svg', `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);
const house = (n, fresh) => `<svg class="house" viewBox="0 0 360 262" aria-hidden="true"><ellipse cx="180" cy="248" rx="172" ry="13" fill="#e8c88e"/>${inset(A.prop('palm', '-112 -212 250 220'), -14, 112, 112, 138)}${inset(A.prop('palm', '-112 -212 250 220'), 268, 98, 112, 152)}
  <path d="M62 46 L298 46 L304 248 L56 248 Z" fill="#dcab6e"/><path d="M262 46 L298 46 L304 248 L258 248 Z" fill="#c48f52"/>${F.range(0, 9).map(i => `<path d="M${62 + i * 23.600} 47 l11.800 -24 l11.800 24 Z" fill="${i > 7 ? '#c48f52' : '#dcab6e'}"/><path d="M${69.600 + i * 23.600} 31.500 l4.200 -8.500 l4.200 8.500 Z" fill="#fff"/>`).join('')}
  ${F.range(0, 18).map(i => `<path d="M${68 + i * 12} 62 l5 -8 l5 8 Z" fill="#a8743a"/>`).join('')}
  ${F.range(0, WIN - 1).map(i => { const x = 78 + (3 - i % 4) * 54, y = 72 + Math.floor(i / 4) * 38, on = i < n, arch = `M${x} ${y + 28} L${x} ${y + 13} C${x} ${y - 4} ${x + 32} ${y - 4} ${x + 32} ${y + 13} L${x + 32} ${y + 28} Z`; return `<g class="hwin ${on ? 'on' : ''} ${on && fresh && i === n - 1 ? 'new' : ''}"><path class="hgl" d="${arch}" fill="none" stroke="#fff3b8" stroke-width="7" stroke-linejoin="round"/><path class="hpn" d="${arch}"/><path d="M${x + 16} ${y} L${x + 16} ${y + 28} M${x} ${y + 14} L${x + 32} ${y + 14}" stroke="#8a5a2c" stroke-width="2.600"/><path d="${arch}" fill="none" stroke="#8a5a2c" stroke-width="3"/></g>`; }).join('')}
  <path d="M154 248 L154 196 L206 196 L206 248 Z" fill="#7b4a24"/><path d="M180 196 L180 248" stroke="#5c3416" stroke-width="3"/><path d="M158 206 l5 -5 l5 5 l-5 5 Z M170 206 l4 -4 l4 4 l-4 4 Z M192 206 l5 -5 l5 5 l-5 5 Z M182 206 l4 -4 l4 4 l-4 4 Z" fill="#ffc93c"/><path d="M158 222 h18 M184 222 h18" stroke="#ff5c4d" stroke-width="4"/><path d="M158 233 h18 M184 233 h18" stroke="#2fae6a" stroke-width="4"/><circle cx="175" cy="228" r="2.400" fill="#ffe08e"/><circle cx="185" cy="228" r="2.400" fill="#ffe08e"/></svg>`;
const room = () => `<div class="hroombg">${A.svg(1200, 800, `<rect width="1200" height="800" fill="#ffe9c7"/><path d="M0 560 L1200 560 L1200 800 L0 800 Z" fill="#d79a5e"/><path d="M0 640 H1200 M0 720 H1200" stroke="#c4864b" stroke-width="4"/><rect y="546" width="1200" height="18" fill="#fff6e4"/>
  <g class="hwall"><g transform="translate(110 150)"><rect x="-14" y="-14" width="248" height="268" rx="16" fill="#fff"/><rect width="220" height="240" rx="6" fill="#aee3f2"/><circle cx="168" cy="54" r="26" fill="#ffe08e"/><path d="M0 178 C60 150 150 170 220 150 L220 240 L0 240 Z" fill="#f0cf90"/>${inset(A.prop('palm', '-112 -212 250 220'), 10, 60, 150, 150)}<path d="M110 0 V240 M0 120 H220" stroke="#fff" stroke-width="9"/></g>
  <g transform="translate(866 190)"><rect width="250" height="16" y="150" rx="6" fill="#b87a42"/>${[['#ff5c4d', 0, 96], ['#ffc93c', 32, 110], ['#12a5b5', 64, 88], ['#2fae6a', 96, 104], ['#7a56c9', 128, 92]].map(([c, x, h]) => `<rect x="${14 + x}" y="${150 - h}" width="28" height="${h}" rx="4" fill="${c}"/><path d="M${19 + x} ${164 - h} h18 M${19 + x} ${171 - h} h18" stroke="#fff" stroke-width="3" opacity=".8"/>`).join('')}<path d="M190 150 L186 104 L232 104 L228 150 Z" fill="#e2683a"/><path d="M209 104 C190 80 186 60 196 40 C206 56 210 76 209 104 C214 76 226 58 240 56 C240 76 226 96 209 104 Z" fill="#3fae6b"/></g></g>
  <g transform="translate(230 640)"><path d="M40 0 H700 L760 120 H-20 Z" fill="#b8323f"/><path d="M29 22 H711 M8 64 H732 M-10 100 H750" stroke="#1d1a22" stroke-width="9"/><path d="M20 42 H720" stroke="#fff" stroke-width="13" stroke-dasharray="24 15"/><path d="M0 82 H742" stroke="#ffc93c" stroke-width="13" stroke-dasharray="26 17"/></g>`, 'scene', 'preserveAspectRatio="xMidYMax slice"')}</div>`;

/* ---------- the page of the day ---------- */
const now = () => { const h = F.me.seen.home, d = F.today(); return h?.d === d && LIST[h.i] ? h : (F.me.seen.home = {d, i: h ? (h.i + 1) % LIST.length : 0, done: 0}); };
const DONE = {one: 'مهمة واحدة', two: 'مهمتان', twog: 'مهمتين', few: 'مهمات', many: 'مهمة', hundred: 'مهمة'};
R.MODES.splice(2, 0, {k: 'home', ic: 'home', n: 'مهمة في البيت', d: 'بلا شاشة! نعدّ ونوزّع أشياء من البيت.', c: '#3b7dd1', open: () => F.show('mission'), best: v => `أنجزنا ${F.count(v, DONE, 'g')}`});
R.PIC.home = () => house(lit(F.me.best.home || 0) || 5);

F.screens.mission = (root, {fresh} = {}) => {
  const h = now(), m = LIST[h.i], total = F.me.best.home || 0, n = lit(total), box = F.page(root, '', 'مهمة في البيت', {color: '#cfe6f7', right: `<button class="round" data-back aria-label="رجوع">${A.icon('back')}</button>`}); F.save();
  box.innerHTML = `<div class="hday"><div class="hside">${house(n, fresh)}<p>${F.t(n === WIN ? `أضاءت النوافذ كلها! [3 × 4 = 12] نافذة` : `كل مهمة تضيء نافذة. أضأنا ${F.num(n)} من ${F.num(WIN)}.`)}</p></div>
    <div class="card sadu hcard"><div class="hart">${art(m)}</div><div class="hname"><h2>${F.t(m.n)}</h2>${F.speakBtn()}</div><ol>${steps(m).map((s, i) => `<li><b>${F.num(i + 1)}</b><span>${F.t(s)}</span></li>`).join('')}</ol>${m.safe ? `<p class="hsafe">نستأذن أولًا قبل أخذ شيء من المطبخ.</p>` : ''}${h.done ? '<p class="hdone">أنجزنا مهمة اليوم! وغدًا مهمة جديدة.</p>' : ''}
    <div class="hbtn">${h.done ? '' : `<button class="btn big" data-go>${A.icon('check')} انتهيت!</button>`}<button class="btn ${h.done ? 'big' : 'plain'}" data-more>مهمة أخرى</button></div></div></div>`;
  $('[data-back]', root).onclick = () => { F.sfx('tap'); F.show('arena'); };
  const lines = [`h-${m.k}`, ...(m.safe ? ['h-safe'] : [])], ear = $('.speak', box); ear.hidden = !F.audio.can(lines); ear.onclick = () => F.audio.say(lines, true);
  F.audio.warm(lines); if (fresh || !h.done) F.now.after(500, () => F.audio.say(fresh ? (n === WIN ? 'h-full' : 'h-light') : lines));
  const go = $('[data-go]', box); if (go) go.onclick = () => { F.sfx('good'); F.show('go-home', {i: h.i}); };
  $('[data-more]', box).onclick = () => { F.sfx('flip'); F.me.seen.home = {d: h.d, i: (h.i + 1) % LIST.length, done: 0, paid: h.paid}; F.save(); F.show('mission'); };
  if (fresh) { F.sfx('open'); F.confetti(40, .5, .25); }
};

/* ---------- back from the mission: the numbers found, then the two questions ---------- */
F.screens['go-home'] = (root, {i = 0} = {}) => {
  const m = LIST[i] || LIST[0], sc = F.now, G = F.frame(root, R.mode('home', m.n, 2), {total: 2, bg: room(), exit: () => F.show('mission')});
  G.play.innerHTML = '<div class="htable"><p class="say hcap" hidden></p><div class="hgrid"></div></div>'; const cap = $('.hcap', root); let grid = $('.hgrid', root);
  const put = p => { const g = el('<div class="hgrid"></div>'); grid.replaceWith(g); grid = g; g.innerHTML = p.h; F.fit(g); if (p.n) { g.classList.add('many'); F.grid(g, p.n, 230); } };
  const numbers = () => new Promise(done => {
    const v = m.put.map(x => x.at); put(groups(1, art(m))); G.board(m.put.length > 1 ? 'ماذا وجدنا؟' : m.put[0].ask);
    G.ans.innerHTML = `<div class="hput">${m.put.map((x, j) => `<div class="hstep">${m.put.length > 1 ? `<span>${x.ask}</span>` : ''}<div><button class="round" data-j="${j}" data-s="1" aria-label="أكثر">+</button><b></b><button class="round" data-j="${j}" data-s="-1" aria-label="أقل">−</button></div></div>`).join('')}<button class="btn big palm" data-ok2>تم!</button></div>`;
    const show = () => $$('.hstep b', G.ans).forEach((b, j) => { b.textContent = F.num(v[j]); $$('button', b.parentNode).forEach(x => { x.disabled = +x.dataset.s > 0 ? v[j] >= m.put[j].hi : v[j] <= m.put[j].lo; }); });
    $$('[data-j]', G.ans).forEach(b => b.onclick = () => { const j = +b.dataset.j; v[j] = F.clamp(v[j] + +b.dataset.s, m.put[j].lo, m.put[j].hi); F.sfx('pop'); show(); }); show();
    sc.after(400, () => F.audio.say(m.put.length > 1 ? 'h-found' : `h-${m.k}-n`));
    $('[data-ok2]', G.ans).onclick = () => { const no = m.no?.(...v); if (no) { F.sfx('bad'); F.audio.say('h-uneven'); F.toast(root, F.t(no)); return; } F.sfx('good'); done(v); };
  });
  const play = async () => {
    const v = m.put ? await numbers() : []; if (!sc.live) return;
    for (const s of m.run(...v)) { cap.innerHTML = F.t(s.t); cap.hidden = false; put(s.p); await G.ask(s.q); if (!sc.live) return; await sc.wait(250); }
    if (sc.live) end();
  };
  const end = () => {
    const h = now(), first = !h.paid; F.me.seen.home = {...h, i, done: 1, paid: 1}; F.me.best.home = (F.me.best.home || 0) + 1; F.save();
    G.leave = () => F.show('mission', {fresh: 1}); G.leaveText = 'إلى البيت'; G.again = false; G.qbox.hidden = true; G.finish({title: 'مهمة ناجحة!', extra: first ? 10 : 2});
  };
  play();
};
})();
