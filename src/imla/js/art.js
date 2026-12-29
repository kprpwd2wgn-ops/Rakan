/* ===== الرسوم =====
   ROBO روبو بخوذة الورشة، وCHR الحروف شخصيات (العيون في نقط التاء، والهاء نائمة لأنها بلا نقط)، وSEAT_ART كراسي الهمزة، وأدوات الورشة، وICO أيقونات الأزرار. */
const COL = {
  /* لون كل حرف لا يتغيّر في البرنامج كله */
  'ا': '#1C6FD6', 'ى': '#DD5208', 'ي': '#DD5208', 'و': '#1C6FD6',
  'أ': '#D02F45', 'إ': '#D02F45', 'و0': '#3F7383',
  'ت': '#1C6FD6', 'ة': '#C0308F', 'ه': '#087F55',
  'ئ': '#C0308F', 'ؤ': '#087F55', 'أd': '#1C6FD6', 'ء': '#51626C', 'آ': '#1C6FD6',
};
/* لون الحرف في بابه: ا في باب الهمزة وصل، وأ في باب الوسط أزرق كالفتحة */
const colOf = (c, t) => t === 'B' ? ('أإ'.includes(c) ? COL['أ'] : COL['و0']) : t === 'D' ? (c === 'أ' ? COL['أd'] : COL[c] || COL['ء']) : COL[c] || '#22313A';
const dark = (h, k = .68) => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); };
const lite = (h, k = .82) => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join(''); };

/* ---------- الحروف شخصيات ---------- */
const eye = (x, y, r = 7, dx = 0) => `<g class="ey"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + r * .12}" r="${r * .56}" fill="#1B262D"/><circle cx="${x + dx - r * .2}" cy="${y - r * .16}" r="${r * .2}" fill="#fff"/></g>`;
const shutEye = (x, y, r = 6) => `<path d="M${x - r} ${y}q${r} ${r * 1.1} ${r * 2} 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`;
const smile = (x, y, w = 8, c = '#fff') => `<path d="M${x - w} ${y}q${w} ${w * 1.15} ${w * 2} 0" fill="none" stroke="${c}" stroke-width="3.400" stroke-linecap="round"/>`;
/* الوجه لكل حرف: دالة تأخذ شكله وترجع رسم وجهه ورجليه */
const FACE = {
  'ا': g => eye(8, 26, 7.500, -1) + eye(20, 26, 7.500, -1) + smile(13.500, 41, 5),
  'أ': g => eye(16.700, 76, 7.500, -1) + eye(28.700, 76, 7.500, -1) + smile(22.700, 91, 5),
  'إ': g => eye(13.200, 26, 7.500, -1) + eye(25.200, 26, 7.500, -1) + smile(19.200, 41, 5),
  'آ': g => eye(21.500, 62, 7.500, -1) + eye(33.500, 62, 7.500, -1) + smile(27.500, 77, 5),
  'ى': g => eye(60, 15, 8, -1.500) + eye(76, 13, 8, -1.500) + smile(60, 100, 9),
  'ي': g => eye(60, 15, 8, -1.500) + eye(76, 13, 8, -1.500) + smile(60, 100, 9),
  'ت': g => g.d.map(([x, y, r]) => eye(x, y, r * .74, -1)).join('') + smile(64, 80, 11),
  'ة': g => g.d.map(([x, y, r]) => eye(x, y, r * .74, -1)).join('') + smile(38, 104, 7),
  'ه': g => shutEye(25, 14) + shutEye(50, 14) + smile(38, 69, 6),
  'و': g => eye(37.500, 33.500, 11.500, -1.500) + smile(36, 58, 6),
  'ء': g => eye(35, 22, 8.500, -1.500) + eye(54, 20, 8.500, -1.500) + smile(43, 72, 7),
};
/* حرف كامل: col لونه، p هامش حوله، face وجهه */
const CHR = (c, col = COL[c], o = {}) => {
  const g = GLY[c], p = o.p == null ? 9 : o.p, W = g.w + p * 2, H = g.h + p * 2, z = o.zc || dark(col, .8), st = `stroke="${dark(col)}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"`;
  return `<svg class="chr ${o.cls || ''}" viewBox="${-p} ${-p} ${W.toFixed(1)} ${H.toFixed(1)}" style="--w:${(W / 130).toFixed(3)};--h:${(H / 130).toFixed(3)}" aria-hidden="true"><g class="bd"><path d="${g.p}" fill="${col}" fill-rule="nonzero" ${st}/>${(g.d || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${st}/>`).join('')}${o.face === 0 ? '' : (FACE[c] || (() => ''))(g)}</g>${g.z ? `<path class="hz" d="${g.z}" fill="${z}" stroke="${dark(z)}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>` : ''}</svg>`;
};
/* الهمزة شخصية تجلس على كرسي: seat = 'أ' ألف، 'ؤ' واو، 'ئ' نبرة، 'ء' وحدها على السطر. o.empty الكرسي وحده */
const HZ = (k = 1, c = '#FFC531') => `<g transform="scale(${k})"><path d="${GLY['ء'].p}" fill="${c}" stroke="${dark(c, .58)}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/>${FACE['ء']().replace(/stroke="#fff"/g, 'stroke="#5A3D00"')}</g>`;
const SEAT_ART = (seat, o = {}) => {
  const col = colOf(seat, 'D'), st = `fill="${col}" stroke="${dark(col)}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"`, k = .6;
  const S = { 'أ': [62, `<g transform="translate(46.400 62)"><path d="${GLY['ا'].p}" ${st}/></g>`], 'ؤ': [62, `<g transform="translate(23 62)"><path d="${GLY['و'].p}" ${st}/></g>`], 'ئ': [94, `<path d="M8 172v-22q0-4 4-4h30q5 0 5-6v-38q0-8 8-8h12q8 0 8 8v38q0 6 5 6h28q4 0 4 4v22q0 4-4 4H12q-4 0-4-4Z" ${st}/>`], 'ء': [172, ''] }[seat];
  return `<svg class="seat ${o.cls || ''}" viewBox="0 0 120 182" aria-hidden="true"><path d="M6 178H114" stroke="#22313A" stroke-width="3" stroke-linecap="round" opacity=".28"/>${S[1]}${o.empty ? '' : `<g class="hzc"><g transform="translate(${60 - GLY['ء'].w * k / 2} ${S[0] - GLY['ء'].h * k + 3})">${HZ(k)}</g></g>`}</svg>`;
};

/* ---------- روبو بخوذة الورشة ---------- */
/* o.arm: 'down' 'up' 'point' 'wrench'؛ o.mood: 'ok' 'think' */
const ROBO = (cls = '', o = {}) => {
  const A = { down: ['M36 96 22 112', 'M84 96 98 112', [20, 114], [100, 114]], up: ['M36 96 18 78', 'M84 96 102 78', [16, 75], [104, 75]], point: ['M36 96 22 112', 'M84 96 108 84', [20, 114], [111, 82]], wrench: ['M36 96 14 90', 'M84 96 98 112', [11, 88], [100, 114]] }[o.arm || 'down'];
  const eyes = o.mood === 'ok' ? '<path d="M42 57q6-8 12 0M66 57q6-8 12 0" fill="none" stroke="#7df9ff" stroke-width="4" stroke-linecap="round"/>' : '<ellipse cx="48" cy="55" rx="5" ry="6.500" fill="#7df9ff"/><ellipse cx="72" cy="55" rx="5" ry="6.500" fill="#7df9ff"/><circle cx="49.600" cy="52.800" r="1.900" fill="#fff"/><circle cx="73.600" cy="52.800" r="1.900" fill="#fff"/>';
  return `<svg class="robo ${cls}" viewBox="0 0 120 134" aria-hidden="true">
<rect x="20" y="48" width="10" height="19" rx="4.500" fill="#5b4bdb"/><rect x="90" y="48" width="10" height="19" rx="4.500" fill="#5b4bdb"/>
${o.arm === 'wrench' ? '<g class="wr" transform="translate(11 88) rotate(-28)"><path d="M-4 6V-34a11 11 0 1 1 8 0V6a4 4 0 0 1-8 0Z" fill="#9FB2BC" stroke="#51626C" stroke-width="2.500"/><path d="M-4.500-54v11l4.500 3 4.500-3v-11" fill="#CDE7E1" stroke="#51626C" stroke-width="2.500" stroke-linejoin="round"/></g>' : ''}
<path d="${A[0]}" stroke="#7c6cf2" stroke-width="9" stroke-linecap="round"/><path class="ra" d="${A[1]}" stroke="#7c6cf2" stroke-width="9" stroke-linecap="round"/><circle cx="${A[2][0]}" cy="${A[2][1]}" r="6.500" fill="#5b4bdb"/><circle class="ra" cx="${A[3][0]}" cy="${A[3][1]}" r="6.500" fill="#5b4bdb"/>
<rect x="35" y="88" width="50" height="36" rx="14" fill="#7c6cf2" stroke="#5b4bdb" stroke-width="3"/><path d="M60 114l-8-8a5 5 0 0 1 8-6 5 5 0 0 1 8 6z" fill="#ffc93c"/><rect x="42" y="122" width="13" height="8" rx="4" fill="#5b4bdb"/><rect x="65" y="122" width="13" height="8" rx="4" fill="#5b4bdb"/>
<rect x="25" y="28" width="70" height="56" rx="21" fill="#d7ecff" stroke="#5b4bdb" stroke-width="3"/><rect x="33" y="38" width="54" height="37" rx="14" fill="#23214a"/>
<g class="eyes">${eyes}</g><circle cx="40" cy="66" r="3.200" fill="#ff7aa8" opacity=".7"/><circle cx="80" cy="66" r="3.200" fill="#ff7aa8" opacity=".7"/>${o.mood === 'ok' ? '<path d="M53 64q7 7 14 0" fill="none" stroke="#7df9ff" stroke-width="3.600" stroke-linecap="round"/>' : '<rect class="mouth" x="53" y="65" width="14" height="5" rx="2.500" fill="#7df9ff"/>'}
<path d="M28 33Q26 5 60 5T92 33Z" fill="#FFC531" stroke="#B37A00" stroke-width="3" stroke-linejoin="round"/><path d="M52 6v18M68 6v18" stroke="#E39A00" stroke-width="4" stroke-linecap="round"/><rect x="18" y="29" width="84" height="9" rx="4.500" fill="#FFC531" stroke="#B37A00" stroke-width="3"/><circle cx="60" cy="22" r="7" fill="#fff" stroke="#B37A00" stroke-width="3"/>
</svg>`;
};

/* ---------- الأدوات ---------- */
const gear = (x, y, r, n, c, cls = '') => { let d = ''; for (let i = 0; i < n * 2; i++) { const a0 = (i - .5) / (n * 2) * Math.PI * 2, a1 = (i + .5) / (n * 2) * Math.PI * 2, R = i % 2 ? r : r * .78; [a0 + (i % 2 ? .04 : 0), a1 - (i % 2 ? .04 : 0)].forEach((a, k) => { d += (d ? 'L' : 'M') + (Math.cos(a) * R).toFixed(1) + ' ' + (Math.sin(a) * R).toFixed(1); }); } return `<g transform="translate(${x} ${y})"><g class="gear ${cls}"><path d="${d}Z" fill="${c}" stroke="${dark(c)}" stroke-width="2.500" stroke-linejoin="round"/><circle r="${r * .3}" fill="#fff" stroke="${dark(c)}" stroke-width="2.500"/></g></g>`; };
/* وزن عليه حركة: كلما قويت الحركة كبر الوزن. v: i كسرة، u ضمة، a فتحة، s سكون، Y ياء ساكنة، A وW حرف مدّ */
const VC = { i: '#C0308F', u: '#087F55', a: '#1C6FD6', s: '#7D8F99', Y: '#C0308F', A: '#7D8F99', W: '#7D8F99' }, VN = { i: 'كسرة', u: 'ضمة', a: 'فتحة', s: 'سكون', Y: 'ياء ساكنة', A: 'ألف مدّ', W: 'واو ساكنة' }, VR = { i: 38, u: 32, a: 27, s: 22, Y: 38, A: 22, W: 22 };
const vsign = (v, x = 0, y = 0, k = 1, c = '#fff') => ({ i: `<path d="M${x - 11 * k} ${y + 5 * k}l${22 * k} ${-9 * k}"/>`, u: `<path d="M${x + 6 * k} ${y - 1 * k}a${6.500 * k} ${6.500 * k} 0 1 1 ${-8 * k}-6.500q${4 * k} ${12 * k} ${-8 * k} ${17 * k}"/>`, a: `<path d="M${x - 11 * k} ${y + 5 * k}l${22 * k} ${-9 * k}"/>`, s: `<circle cx="${x}" cy="${y}" r="${7 * k}"/>` })[v] || '';
const WEIGHT = (v, o = {}) => {
  const r = VR[v], c = VC[v], cy = 92 - r, base = { i: 1, u: 1, a: 1, s: 1 }[v];
  /* العلامة مع خط الحرف: الكسرة تحته، والبقية فوقه */
  const line = `<path d="M44 ${cy + (v === 'i' ? -6 : 9)}h12" stroke-width="5"/>`, sg = v === 'i' ? vsign('i', 50, cy + 9, r / 38) : v === 'a' ? vsign('a', 50, cy - 6, r / 34) : v === 'u' ? `<path d="M56 ${cy - 6}a6 6 0 1 1-6-6q5 0 6 6-1 9-14 11"/>` : `<circle cx="50" cy="${cy - 7}" r="6"/>`;
  return `<svg class="wt ${o.cls || ''}" viewBox="0 0 100 100" aria-hidden="true"><path d="M${50 - r * .45} ${cy - r * .7}q0-${r * .8} ${r * .45}-${r * .8}t${r * .45} ${r * .8}" fill="none" stroke="${dark(c)}" stroke-width="${Math.max(6, r * .24)}"/><circle cx="50" cy="${cy}" r="${r}" fill="${c}" stroke="${dark(c)}" stroke-width="3"/><path d="M${50 - r * .6} ${cy - r * .45}q${r * .2}-${r * .3} ${r * .5}-${r * .34}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>${base ? `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round">${line}${sg}</g>` : `<text x="50" y="${cy + (v === 'Y' ? 4 : 9)}" text-anchor="middle" font-family="Naskh" font-weight="700" font-size="${v === 'Y' ? 40 : 28}" fill="#fff">${{ Y: 'ي', A: 'ا', W: 'و' }[v]}</text>`}</svg>`;
};
