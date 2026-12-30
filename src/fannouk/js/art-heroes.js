/* art-heroes.js — drawing helpers, Fannouk the fennec and his outfits, Shaheen the falcon, the racing camel */
(() => {
'use strict';
const F = window.F, A = F.art = {};
let uid = 0;
const id = A.id = () => 'a' + (++uid);
A.svg = (w, h, body, cls = '', attr = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${attr} aria-hidden="true" focusable="false">${body}</svg>`;
/* One solid form: base colour, then shadow planes and lights clipped to it. shape(attrs) returns the element. */
const form = A.form = (shape, fill, inner = '') => { const c = id(); return `<clipPath id="${c}">${shape('')}</clipPath>${shape(`fill="${fill}"`)}<g clip-path="url(#${c})">${inner}</g>`; };
const P = A.P = d => a => `<path d="${d}" ${a}/>`;
const E = A.E = (x, y, rx, ry = rx) => a => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${a}/>`;
const line = A.line = (d, c, w = 4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const INK = A.INK = '#2a2233';

/* ---------- Fannouk ---------- */
A.furs = {
  sand: {n: 'رملي', b: '#f4b45f', s: '#df9440', l: '#ffd08a', c: '#fff4df', i: '#f9a48f', t: '#6b3f2a'},
  snow: {n: 'ثلجي', b: '#f1ede6', s: '#d3cdc6', l: '#ffffff', c: '#ffffff', i: '#f7b5a8', t: '#8f98a8'},
  rose: {n: 'وردي', b: '#f59a86', s: '#dd7564', l: '#ffbfae', c: '#fff1ea', i: '#ffd0c2', t: '#8c3b43'},
  sky: {n: 'سماوي', b: '#7cc6d6', s: '#55a5b9', l: '#aee3ec', c: '#f1fcff', i: '#ffc1b3', t: '#2c5d73'},
};

/* Everything he can wear. slot: head, face, neck, back. Drawn in Fannouk's own 240 x 290 space. */
const wear = A.wear = {
  shemagh: {slot: 'head', n: 'شماغ وعقال', price: 60, d: () => {
    const c = id(), p = 'M50 92 C62 62 92 50 120 50 C148 50 178 62 190 92 C198 116 214 150 206 178 C196 168 188 158 186 140 C172 104 146 92 120 92 C94 92 68 104 54 140 C52 158 44 168 34 178 C26 150 42 116 50 92 Z';
    let dots = ''; for (let y = 44; y < 184; y += 10) for (let x = 24 + (y / 10 % 2) * 6; x < 220; x += 12) dots += `<rect x="${x}" y="${y}" width="6" height="5" fill="#d8322f"/>`;
    return `<clipPath id="${c}"><path d="${p}"/></clipPath><path d="${p}" fill="#fff"/><g clip-path="url(#${c})">${dots}<path d="M186 60 L220 60 L220 190 L190 190 Z" fill="#7a1420" opacity=".22"/></g>`
      + line('M62 82 C80 62 160 62 178 82', '#1d1a22', 9) + line('M65 72 C84 53 156 53 175 72', '#33303b', 7);
  }},
  ghutra: {slot: 'head', n: 'غترة بيضاء', price: 50, d: () => {
    const p = 'M50 92 C62 62 92 50 120 50 C148 50 178 62 190 92 C198 116 214 150 206 178 C196 168 188 158 186 140 C172 104 146 92 120 92 C94 92 68 104 54 140 C52 158 44 168 34 178 C26 150 42 116 50 92 Z';
    return form(P(p), '#ffffff', '<path d="M184 60 L224 60 L224 190 L192 190 Z" fill="#c9d6e2"/><path d="M40 170 C46 140 58 116 70 104" stroke="#dbe5ee" stroke-width="4" fill="none"/>')
      + line('M62 82 C80 62 160 62 178 82', '#1d1a22', 9) + line('M65 72 C84 53 156 53 175 72', '#33303b', 7);
  }},
  straw: {slot: 'head', n: 'قبعة قش', price: 30, d: () => form(E(120, 80, 82, 18), '#f3cf73', '<ellipse cx="136" cy="90" rx="80" ry="14" fill="#cf9d3f"/>')
    + form(P('M80 78 C80 42 98 30 120 30 C142 30 160 42 160 78 C146 84 94 84 80 78 Z'), '#ffe08e', '<path d="M138 20 C160 30 170 60 160 90 L128 90 C144 70 146 40 138 20 Z" fill="#dcb152"/>')
    + form(P('M80 68 C94 76 146 76 160 68 L160 79 C146 86 94 86 80 79 Z'), '#e8473f', '<rect x="136" y="60" width="40" height="30" fill="#b92f2c"/>')},
  crown: {slot: 'head', n: 'تاج الأبطال', price: 200, d: () => form(P('M82 84 L74 36 L98 58 L120 26 L142 58 L166 36 L158 84 C142 92 98 92 82 84 Z'), '#ffcb3d', '<path d="M130 20 L180 30 L160 96 L136 96 Z" fill="#e39a12"/><path d="M84 76 C100 84 140 84 157 76 L157 90 L83 92 Z" fill="#f7b020"/>')
    + '<circle cx="120" cy="66" r="7" fill="#e8384f"/><circle cx="117" cy="63" r="2.4" fill="#ffd3d3"/><circle cx="96" cy="70" r="5" fill="#17b7b0"/><circle cx="144" cy="70" r="5" fill="#17b7b0"/><circle cx="74" cy="35" r="5" fill="#fff1b8"/><circle cx="120" cy="25" r="6" fill="#fff1b8"/><circle cx="166" cy="35" r="5" fill="#fff1b8"/>'},
  flower: {slot: 'head', n: 'إكليل ورد', price: 40, d: () => {
    const fl = (x, y, c, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-8" r="7" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffd34d"/></g>`;
    return line('M62 88 C84 64 156 64 178 88', '#3f9b58', 8) + fl(70, 82, '#ff7f8e', .95) + fl(94, 70, '#ffffff', .9) + fl(120, 65, '#ff5d6c', 1.15) + fl(146, 70, '#ffffff', .9) + fl(170, 82, '#ff7f8e', .95);
  }},
  winter: {slot: 'head', n: 'قبعة صوف', price: 45, d: () => form(P('M66 92 C62 50 92 34 120 34 C148 34 178 50 174 92 Z'), '#2aa7b8', '<path d="M140 26 C172 40 184 70 176 98 L146 98 C160 70 154 44 140 26 Z" fill="#1b7f91"/><path d="M60 62 L180 62 M60 50 L180 50" stroke="#fff" stroke-width="5" opacity=".75"/>')
    + form(P('M60 82 C88 74 152 74 180 82 L178 100 C150 92 90 92 62 100 Z'), '#ffffff', '<path d="M146 70 L186 74 L182 104 L148 100 Z" fill="#cfdde6"/>') + form(E(120, 28, 15), '#ffffff', '<circle cx="127" cy="34" r="13" fill="#d5e2ea"/>')},
  diver: {slot: 'face', n: 'نظارة غوص', price: 35, d: () => line('M42 122 C48 112 58 108 64 108 M198 122 C192 112 182 108 176 108', '#22405a', 9)
    + '<rect x="58" y="100" width="124" height="50" rx="24" fill="#ff6a4d"/><path d="M58 128 C60 146 70 150 82 150 L158 150 C172 150 180 142 182 126 L182 128 C178 142 168 143 156 143 L84 143 C70 143 62 140 58 128 Z" fill="#c9412f"/><rect x="67" y="108" width="106" height="34" rx="17" fill="#bff1f6" opacity=".6"/><path d="M80 134 L96 110 L108 110 L92 138 Z" fill="#fff" opacity=".55"/>'},
  shades: {slot: 'face', n: 'نظارة شمسية', price: 25, d: () => line('M44 116 L70 116 M170 116 L196 116', '#1f1c28', 7) + '<path d="M66 108 L114 108 C116 130 106 146 90 146 C74 146 64 130 66 108 Z" fill="#26222f"/><path d="M126 108 L174 108 C176 130 166 146 150 146 C134 146 124 130 126 108 Z" fill="#26222f"/><rect x="108" y="108" width="24" height="7" rx="3" fill="#26222f"/><path d="M76 132 L92 112 L102 112 L82 140 Z M136 132 L152 112 L162 112 L142 140 Z" fill="#6fd3dc" opacity=".55"/>'},
  mask: {slot: 'face', n: 'قناع البطل', price: 55, d: () => { const m = 'M44 118 C60 96 100 100 120 112 C140 100 180 96 196 118 C190 146 160 152 140 142 C130 136 126 132 120 132 C114 132 110 136 100 142 C80 152 50 146 44 118 Z', c = id();
    return `<mask id="${c}"><rect width="240" height="290" fill="#fff"/><ellipse cx="88" cy="126" rx="17" ry="17" fill="#000"/><ellipse cx="152" cy="126" rx="17" ry="17" fill="#000"/></mask><g mask="url(#${c})">${form(P(m), '#e8384f', '<path d="M150 90 L204 100 L190 156 L136 148 Z" fill="#b4233a"/>')}</g>`; }},
  star: {slot: 'face', n: 'نظارة النجوم', price: 70, d: () => { const s = (x) => `<path transform="translate(${x} 126) scale(1.25)" d="M0 -22 L6 -8 L21 -7 L9 3 L13 18 L0 10 L-13 18 L-9 3 L-21 -7 L-6 -8 Z" fill="#ffcb3d" stroke="#e39a12" stroke-width="3" stroke-linejoin="round"/><circle cx="${x}" cy="126" r="11" fill="#2a2233" opacity=".78"/><circle cx="${x - 4}" cy="122" r="3" fill="#fff"/>`;
    return line('M104 124 L136 124', '#e39a12', 6) + s(86) + s(154); }},
  scarf: {slot: 'neck', n: 'وشاح أحمر', price: 20, d: () => form(P('M150 188 C168 206 170 236 160 252 L138 244 C146 228 144 206 134 194 Z'), '#e8473f', '<path d="M152 200 L176 200 L170 260 L156 254 Z" fill="#b52f2d"/><path d="M136 236 L164 246" stroke="#ffd9b0" stroke-width="5"/>')
    + form(P('M70 176 C90 190 150 190 170 176 C174 188 170 198 160 202 C140 210 100 210 80 202 C70 198 66 188 70 176 Z'), '#f4584d', '<path d="M140 170 L180 170 L170 212 L132 212 Z" fill="#c93a35"/>')},
  medal: {slot: 'neck', n: 'ميدالية ذهبية', price: 80, d: () => line('M88 180 L116 222 M152 180 L124 222', '#17a2b8', 9) + form(E(120, 232, 19), '#ffcb3d', '<circle cx="127" cy="238" r="17" fill="#e8a21b"/>') + '<path transform="translate(120 232) scale(.52)" d="M0 -22 L6 -8 L21 -7 L9 3 L13 18 L0 10 L-13 18 L-9 3 L-21 -7 L-6 -8 Z" fill="#fff4c4"/>'},
  bowtie: {slot: 'neck', n: 'ربطة عنق', price: 25, d: () => form(P('M120 194 C106 180 88 178 84 184 C80 194 80 204 84 212 C92 216 108 208 120 198 C132 208 148 216 156 212 C160 204 160 194 156 184 C152 178 134 180 120 194 Z'), '#17a2b8', '<path d="M130 176 L164 176 L164 218 L126 200 Z" fill="#0f7e91"/>') + '<circle cx="120" cy="196" r="8" fill="#ffc93c"/>'},
  cape: {slot: 'back', n: 'رداء البطل', price: 90, d: () => form(P('M88 176 C60 200 34 244 26 276 C52 270 62 282 84 272 C100 284 140 284 156 272 C178 282 190 268 214 276 C206 244 180 200 152 176 Z'), '#e8384f', '<path d="M150 170 L220 200 L220 290 L160 290 C176 250 170 210 150 170 Z" fill="#b4233a"/>')},
  bisht: {slot: 'back', n: 'بشت ملكي', price: 160, d: () => form(P('M86 176 C54 196 40 238 38 274 C70 282 170 282 202 274 C200 238 186 196 154 176 Z'), '#3b2a2a', '<path d="M156 170 L214 190 L214 290 L168 290 C176 250 172 206 156 170 Z" fill="#261a1c"/>') + line('M86 178 C70 196 62 236 62 274 M154 178 C170 196 178 236 178 274', '#f0bd45', 6)},
  pack: {slot: 'back', n: 'حقيبة المغامر', price: 35, d: () => form(P('M66 186 C62 174 76 166 90 168 L150 168 C164 166 178 174 174 186 L178 240 C178 252 170 256 160 256 L80 256 C70 256 62 252 62 240 Z'), '#3aa06a', '<path d="M150 160 L190 160 L190 262 L156 262 Z" fill="#277a4e"/>')},
  wings: {slot: 'back', n: 'أجنحة الصقر', price: 180, d: () => { const w = 'M92 186 C60 150 24 152 4 168 C14 176 18 182 20 192 C12 194 10 200 10 206 C22 204 30 208 36 214 C32 218 32 224 34 228 C58 228 84 222 98 210 Z';
    return form(P(w), '#eaf3f7', '<path d="M10 206 C40 196 70 196 100 204 L98 230 L20 236 Z" fill="#b7cdd8"/>') + `<g transform="matrix(-1 0 0 1 240 0)">${form(P(w), '#dbe8ee', '<path d="M10 206 C40 196 70 196 100 204 L98 230 L20 236 Z" fill="#a4bdca"/>')}</g>`; }},
  rocket: {slot: 'back', n: 'حقيبة صاروخية', price: 220, d: () => [70, 170].map(x => `<path d="M${x - 11} 250 Q${x} 292 ${x + 11} 250 Z" fill="#ffb22e" class="flame"/><path d="M${x - 6} 250 Q${x} 276 ${x + 6} 250 Z" fill="#fff0a8" class="flame"/>` + form(P(`M${x - 18} 200 C${x - 18} 176 ${x - 8} 164 ${x} 160 C${x + 8} 164 ${x + 18} 176 ${x + 18} 200 L${x + 18} 244 L${x - 18} 244 Z`), '#e9eef2', `<rect x="${x + 5}" y="150" width="20" height="110" fill="#b8c6d0"/><rect x="${x - 20}" y="206" width="40" height="10" fill="#e8473f"/>`) + `<rect x="${x - 14}" y="242" width="28" height="10" rx="3" fill="#5a6b78"/>`).join('')},
  space: {slot: 'head', n: 'خوذة الفضاء', price: 140, over: true, d: () => '<path d="M120 34 C64 34 26 74 26 120 C26 168 66 194 120 194 C174 194 214 168 214 120 C214 74 176 34 120 34 Z" fill="#bfefff" opacity=".28"/>' + line('M120 34 C64 34 26 74 26 120 C26 168 66 194 120 194 C174 194 214 168 214 120 C214 74 176 34 120 34 Z', '#f4f8fa', 9) + line('M50 90 C60 68 78 56 96 52', '#ffffff', 8, 'opacity=".8"') + form(P('M58 178 C90 200 150 200 182 178 L190 194 C156 216 84 216 50 194 Z'), '#e6edf1', '<path d="M150 180 L196 176 L190 214 L144 214 Z" fill="#b4c4ce"/>')},
  phones: {slot: 'head', n: 'غطاء أذنين دافئ', price: 40, d: () => {                    // wool ear covers for the snow
    const wool = (x, y, r, n = 9) => { const at = i => { const a = i / n * Math.PI * 2; return `${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r * 1.15).toFixed(1)}`; }, k = (r * .42).toFixed(1); let d = `M${at(0)}`; for (let i = 1; i <= n; i++) d += ` A${k} ${k} 0 0 1 ${at(i)}`; return P(d + ' Z'); };
    const pad = (x, s) => form(wool(x, 134, 19), '#ff7d6b', `<ellipse cx="${x + s * 9}" cy="146" rx="19" ry="21" fill="#d9574a"/><circle cx="${x - s * 6}" cy="123" r="6" fill="#ffb0a3"/>`);
    return line('M46 124 C42 68 80 48 120 48 C160 48 198 68 194 124', '#a83232', 10) + line('M62 84 C76 62 96 54 114 53', '#d9574a', 4) + pad(45, -1) + pad(195, 1); }},
};

const face = (m, f) => {
  const eye = (x, dx = 0, dy = 0, r = 1) => `<g class="eye"><ellipse cx="${x}" cy="126" rx="${12.5 * r}" ry="${15.5 * r}" fill="${INK}"/><circle cx="${x + 4 + dx}" cy="${120 + dy}" r="5" fill="#fff"/><circle cx="${x - 4 + dx}" cy="${133 + dy}" r="2.4" fill="#fff" opacity=".85"/></g>`;
  const brow = (l, r) => line(l, f.t, 5) + line(r, f.t, 5);
  const nose = `<path d="M110 146 C110 140 130 140 130 146 C130 153 123 157 120 157 C117 157 110 153 110 146 Z" fill="${INK}"/><ellipse cx="116.500" cy="144.500" rx="3.200" ry="1.800" fill="#fff" opacity=".7"/>`;
  const smile = line('M120 157 C120 166 109 169 102 164 M120 157 C120 166 131 169 138 164', INK, 3.6);
  const open = '<path d="M102 161 C104 181 136 181 138 161 C130 166 110 166 102 161 Z" fill="#7c2433"/><path d="M110 173 C114 167 126 167 130 173 C126 178 114 178 110 173 Z" fill="#ff8a86"/>' + line('M120 156 L120 161', INK, 3.6);
  const blush = '<ellipse cx="62" cy="149" rx="11" ry="6.500" fill="#ff7f6a" opacity=".45"/><ellipse cx="178" cy="149" rx="11" ry="6.500" fill="#ff7f6a" opacity=".45"/>';
  return blush + ({
    joy: line('M75 128 C80 114 96 114 101 128 M139 128 C144 114 160 114 165 128', INK, 6) + nose + open + brow('M74 102 C82 95 92 95 98 100', 'M166 102 C158 95 148 95 142 100'),
    sad: eye(88, 0, 4) + eye(152, 0, 4) + nose + line('M106 168 C112 161 128 161 134 168', INK, 3.6) + brow('M74 110 C82 102 90 98 100 98', 'M166 110 C158 102 150 98 140 98'),
    think: eye(88, 1, -3) + eye(152, 1, -3) + nose + line('M112 165 C118 163 124 163 130 166', INK, 3.6) + brow('M74 104 C82 100 92 101 98 105', 'M166 96 C158 90 148 90 142 96'),
    wow: eye(88, 0, 0, 1.15) + eye(152, 0, 0, 1.15) + nose + '<ellipse cx="120" cy="167" rx="7" ry="8" fill="#7c2433"/>' + brow('M72 98 C80 90 92 90 98 95', 'M168 98 C160 90 148 90 142 95'),
    sleep: line('M75 126 C80 134 96 134 101 126 M139 126 C144 134 160 134 165 126', INK, 5) + nose + smile,
    smile: eye(88) + eye(152) + nose + smile + brow('M74 104 C82 97 92 97 98 102', 'M166 104 C158 97 148 97 142 102'),
  }[m] || '');
};

/* o: mood, pose (stand, wave, cheer), fur, wear {head, face, neck, back}, crop:'bust' */
A.fannouk = (o = {}) => {
  const me = F.me || {}, f = A.furs[o.fur || me.fur] || A.furs.sand, w = o.wear || me.wear || {}, g = s => w[s] && wear[w[s]] ? wear[w[s]].d() : '';
  const ear = (flip, k) => `<g ${flip ? 'transform="matrix(-1 0 0 1 240 0)"' : ''}><g class="ear ear-${k}">${form(P('M52 104 C28 74 14 34 22 2 C54 8 92 38 106 76 C88 78 66 88 52 104 Z'), flip ? f.s : f.b, flip ? '' : `<path d="M22 2 C54 8 92 38 106 76 L92 84 C80 50 52 20 22 2 Z" fill="${f.s}"/>`)}<path d="M58 86 C42 64 32 40 33 20 C56 30 78 50 90 74 C78 76 67 80 58 86 Z" fill="${f.i}"/><path d="M58 86 C48 72 40 56 36 40 C48 56 62 70 78 77 C70 79 64 82 58 86 Z" fill="${f.c}" opacity=".7"/></g></g>`;
  const arm = (up, flip) => `<g ${flip ? 'transform="matrix(-1 0 0 1 240 0)"' : ''}><g class="${up ? 'arm-up' : 'arm'}">${up
    ? form(P('M146 210 C176 208 204 178 216 142 C219 128 202 122 196 134 C186 158 168 178 142 188 Z'), f.b, `<path d="M146 214 C184 210 210 178 222 138 L212 136 C198 172 174 194 144 202 Z" fill="${f.s}"/>`) + `<ellipse cx="207" cy="137" rx="14" ry="13" fill="${f.c}"/>` + line('M203 129 L203 134 M210 128 L211 133', f.s, 2.6)
    : form(P('M150 196 C170 202 180 222 174 238 C170 248 156 246 155 235 C154 224 148 216 142 210 Z'), f.b, `<path d="M156 194 C176 204 184 224 176 244 L166 244 C172 224 166 208 150 200 Z" fill="${f.s}"/>`) + `<ellipse cx="164" cy="238" rx="10" ry="9" fill="${f.c}"/>`}</g></g>`;
  const pose = o.pose || 'stand';
  const tail = `<g class="tail">${form(P('M146 246 C184 276 238 250 236 192 C234 160 212 140 194 146 C204 170 192 200 166 208 C148 214 140 230 146 246 Z'), f.b, `<path d="M150 256 C196 262 224 226 222 176 L244 180 L240 270 L160 276 Z" fill="${f.s}"/><path d="M180 130 L250 130 L250 186 C228 170 214 172 200 180 Z" fill="${f.t}"/>`)}</g>`;
  const body = `<g class="body"><ellipse cx="98" cy="270" rx="21" ry="11" fill="${f.s}"/><ellipse cx="142" cy="270" rx="21" ry="11" fill="${f.s}"/><ellipse cx="96" cy="267" rx="20" ry="10" fill="${f.b}"/><ellipse cx="140" cy="267" rx="20" ry="10" fill="${f.b}"/>`
    + form(P('M120 160 C88 160 72 198 72 232 C72 258 92 268 120 268 C148 268 168 258 168 232 C168 198 152 160 120 160 Z'), f.b, `<path d="M136 156 C176 190 172 250 140 272 L180 272 L180 156 Z" fill="${f.s}"/><ellipse cx="118" cy="232" rx="28" ry="38" fill="${f.c}"/><path d="M60 160 L180 160 L180 192 C150 204 90 204 60 190 Z" fill="${f.s}" opacity=".55"/>`) + '</g>';
  const head = `<g class="head">${ear(false, 'l')}${ear(true, 'r')}`
    + form(P('M120 60 C78 60 46 84 39 116 C34 129 25 135 18 142 C32 144 42 147 50 153 C66 174 92 184 120 184 C148 184 174 174 190 153 C198 147 208 144 222 142 C215 135 206 129 201 116 C194 84 162 60 120 60 Z'), f.b,
      `<path d="M168 60 C204 92 206 140 176 190 L240 190 L240 60 Z" fill="${f.s}"/><path d="M62 96 C76 74 96 66 118 66 C98 74 80 84 70 104 Z" fill="${f.l}"/><path d="M18 142 C32 144 42 147 50 153 C66 174 92 186 120 186 C148 186 174 174 190 153 C198 147 208 144 222 142 C206 134 190 134 174 136 C150 138 130 130 120 106 C110 130 90 138 66 136 C50 134 34 134 18 142 Z" fill="${f.c}"/><path d="M178 136 C200 134 214 138 222 142 C208 144 198 147 190 153 C180 166 166 174 150 180 C166 166 176 152 178 136 Z" fill="#000" opacity=".07"/>`)
    + `<g class="face">${face(o.mood || 'smile', f)}</g>${g('face')}${g('head')}</g>`;
  const low = pose === 'cheer' ? '' : pose === 'wave' ? arm(false, true) : arm(false) + arm(false, true), high = pose === 'cheer' ? arm(true) + arm(true, true) : pose === 'wave' ? arm(true) : '';
  const inner = tail + `<g class="back">${g('back')}</g>` + body + low + g('neck') + head + high;
  if (o.raw) return inner;
  return o.crop === 'bust' ? A.svg(240, 200, inner, 'fannouk bust ' + (o.cls || '')) : A.svg(240, 290, `<ellipse cx="120" cy="276" rx="74" ry="9" fill="#000" opacity=".14"/>` + inner, 'fannouk ' + (o.cls || ''));
};

/* Fannouk from behind, for the sled and other rides */
A.fannoukBack = () => {
  const f = A.furs[F.me?.fur] || A.furs.sand;
  const ear = fl => `<g ${fl ? 'transform="matrix(-1 0 0 1 240 0)"' : ''}>${form(P('M52 104 C28 74 14 34 22 2 C54 8 92 38 106 76 C88 78 66 88 52 104 Z'), fl ? f.s : f.b, `<path d="M22 2 C24 40 40 76 64 100 L40 104 L10 20 Z" fill="${f.l}" opacity=".6"/>`)}</g>`;
  return ear(false) + ear(true) + form(P('M120 150 C84 150 66 196 66 240 C66 270 90 280 120 280 C150 280 174 270 174 240 C174 196 156 150 120 150 Z'), f.b, `<path d="M136 150 C176 190 172 250 140 282 L190 282 L190 150 Z" fill="${f.s}"/>`)
    + form(P('M120 60 C78 60 46 84 39 116 C34 129 25 135 18 142 C32 144 42 147 50 153 C66 174 92 184 120 184 C148 184 174 174 190 153 C198 147 208 144 222 142 C215 135 206 129 201 116 C194 84 162 60 120 60 Z'), f.b, `<path d="M168 60 C204 92 206 140 176 190 L240 190 L240 60 Z" fill="${f.s}"/><path d="M62 96 C76 74 96 66 118 66 C98 74 80 84 70 104 Z" fill="${f.l}"/>`)
    + form(P('M66 174 C90 190 150 190 174 174 C178 188 172 200 160 204 C140 212 100 212 80 204 C68 200 62 188 66 174 Z'), '#f4584d', '<path d="M140 170 L184 170 L172 216 L132 214 Z" fill="#c93a35"/>')
    + form(P('M120 214 C150 214 158 246 140 268 C130 280 110 280 100 268 C82 246 90 214 120 214 Z'), f.b, `<path d="M124 200 L170 200 L170 290 L128 290 C146 262 144 232 124 200 Z" fill="${f.s}"/><path d="M80 256 L160 256 L160 290 L80 290 Z" fill="${f.t}"/>`);
};

/* ---------- Shaheen the falcon ---------- */
const S = {b: '#4f6a80', d: '#36495a', c: '#fff6e6', y: '#ffc53a', yd: '#dc9414'};
A.shaheen = (o = {}) => {
  const m = o.mood || 'smile';
  const eye = x => m === 'joy' ? line(`M${x - 11} 84 C${x - 6} 72 ${x + 6} 72 ${x + 11} 84`, INK, 5.500)
    : `<g class="eye"><circle cx="${x}" cy="80" r="15" fill="${S.y}"/><circle cx="${x}" cy="80" r="11.500" fill="${INK}"/><circle cx="${x + 4}" cy="75.500" r="4" fill="#fff"/><circle cx="${x - 4}" cy="85" r="1.900" fill="#fff"/></g>`;
  const wing = fl => `<g ${fl ? 'transform="matrix(-1 0 0 1 200 0)"' : ''}><g class="wing">${form(P('M52 100 C34 112 28 150 44 200 C50 196 53 192 55 187 C59 190 62 189 64 184 C68 158 68 122 52 100 Z'), fl ? '#466074' : '#587690', '<path d="M30 130 C42 128 58 134 68 146 L68 204 L40 204 Z" fill="#46617680"/><path d="M34 158 C46 156 58 162 68 172 L66 206 L40 206 Z" fill="#36495a"/><path d="M50 104 C44 112 41 122 41 132" stroke="#89a5b8" stroke-width="4" fill="none" stroke-linecap="round"/>')}</g></g>`;
  let bars = ''; [[84, 132], [100, 128], [116, 132], [76, 148], [92, 146], [108, 146], [124, 148], [84, 162], [100, 161], [116, 162]].forEach(([x, y]) => bars += line(`M${x - 4} ${y} q4 5 8 0`, '#b59f84', 3));
  const all = A.svg(200, 220, '<ellipse cx="100" cy="210" rx="52" ry="7" fill="#000" opacity=".14"/>' + form(P('M84 180 L78 214 L122 214 L116 180 Z'), '#36495a', '<path d="M76 206 L124 206" stroke="#dfe8ee" stroke-width="5"/>')
    + line('M84 196 L84 206 M84 206 L74 210 M84 206 L85 211 M84 206 L94 210 M116 196 L116 206 M116 206 L106 210 M116 206 L117 211 M116 206 L126 210', S.yd, 6)
    + form(P('M100 26 C64 26 46 54 46 84 C40 122 48 198 100 200 C152 198 160 122 154 84 C154 54 136 26 100 26 Z'), S.b, `<path d="M128 20 C168 60 160 170 120 204 L170 204 L170 20 Z" fill="${S.d}"/><path d="M100 96 C74 96 62 124 64 154 C66 184 84 200 100 202 C116 200 134 184 136 154 C138 124 126 96 100 96 Z" fill="${S.c}"/><path d="M60 78 C60 100 74 112 88 110 C96 108 100 100 100 92 C100 100 104 108 112 110 C126 112 140 100 140 78 C130 62 70 62 60 78 Z" fill="${S.c}"/><path d="M68 92 C70 108 78 118 82 122 C86 112 86 102 84 94 Z M132 92 C130 108 122 118 118 122 C114 112 114 102 116 94 Z" fill="${S.d}"/>${bars}<path d="M66 44 C76 34 90 32 100 32 C84 38 74 46 70 56 Z" fill="#7793a8"/>`)
    + wing(false) + wing(true) + eye(80) + eye(120)
    + (m === 'joy' ? '' : form(P('M57 62 C68 50 86 52 97 65 L94 70 C83 63 70 63 60 71 C55 70 54 66 57 62 Z'), S.d) + form(P('M143 62 C132 50 114 52 103 65 L106 70 C117 63 130 63 140 71 C145 70 146 66 143 62 Z'), S.d))
    + form(P('M89 94 C89 86 111 86 111 94 C111 104 105 112 99 116 C99 110 89 106 89 94 Z'), S.y, `<path d="M103 84 L116 90 L104 118 L99 116 C105 106 106 96 103 84 Z" fill="${S.yd}"/>`) + '<circle cx="96" cy="94" r="1.600" fill="#8a5a10"/><circle cx="104" cy="94" r="1.600" fill="#8a5a10"/>'
    + form(P('M62 118 C80 132 120 132 138 118 C142 128 138 136 130 140 C112 146 88 146 70 140 C62 136 58 128 62 118 Z'), '#f4584d', '<path d="M118 116 L146 114 L138 146 L112 146 Z" fill="#c93a35"/>') + form(P('M74 136 C66 150 64 164 70 176 L86 172 C80 162 82 150 88 142 Z'), '#e8473f', '<path d="M82 136 L92 140 L88 176 L80 176 Z" fill="#b52f2d"/>'), 'shaheen ' + (o.cls || ''));
  return o.crop === 'bust' ? all.replace('viewBox="0 0 200 220"', 'viewBox="40 20 120 120"') : all;
};
/* Seen from behind, wings spread: the player's falcon in the flying game. Drawn as flat strings for canvas use too. */
A.falconBack = () => {
  const w = fl => `<g ${fl ? 'transform="matrix(-1 0 0 1 320 0)"' : ''}>${form(P('M152 74 C120 40 66 30 8 52 C26 58 34 64 40 72 C32 74 28 78 26 84 C42 82 52 86 58 92 C52 95 50 99 50 104 C84 100 124 112 152 118 Z'), fl ? '#466074' : '#587690', '<path d="M8 52 C60 58 110 74 156 96 L156 126 L40 116 L20 80 Z" fill="#36495a"/><path d="M60 44 C96 44 126 56 150 76" stroke="#89a5b8" stroke-width="5" fill="none"/>')}</g>`;
  return w(false) + w(true) + form(P('M160 40 C142 40 136 62 136 88 C136 118 146 140 160 146 C174 140 184 118 184 88 C184 62 178 40 160 40 Z'), '#4f6a80', '<path d="M164 36 L190 40 L190 150 L162 150 C176 120 176 70 164 36 Z" fill="#39505f"/>')
    + form(P('M160 136 L140 186 C150 182 156 184 160 190 C164 184 170 182 180 186 Z'), '#39505f', '<path d="M148 172 L176 172" stroke="#dfe8ee" stroke-width="5"/>')
    + form(E(160, 40, 21, 20), '#4f6a80', '<ellipse cx="170" cy="46" rx="17" ry="20" fill="#39505f"/><ellipse cx="152" cy="32" rx="8" ry="5" fill="#7793a8"/>') + form(P('M140 54 C152 62 168 62 180 54 C184 62 180 70 172 72 C164 75 156 75 148 72 C140 70 136 62 140 54 Z'), '#f4584d', '<path d="M166 52 L188 52 L180 78 L164 78 Z" fill="#c93a35"/>');
};

/* ---------- racing camel, facing left (the way Arabic reads) ---------- */
A.camel = (o = {}) => {
  const c = {tan: ['#e2ab66', '#c4873f', '#f4c98f'], cream: ['#f3e2c2', '#d8bf92', '#fff6e3'], brown: ['#a86e44', '#845030', '#c48d61'], black: ['#6a5148', '#4c3831', '#8b6f63']}[o.coat || 'tan'], cl = o.cloth || '#e8384f';
  const leg = (x, y, far, k) => `<g class="leg leg${k}" style="transform-origin:${x}px ${y}px"><path d="M${x - 10} ${y - 6} C${x - 8} ${y + 20} ${x - 7} ${y + 34} ${x - 6} ${y + 50} L${x - 9} ${y + 66} L${x + 8} ${y + 66} L${x + 6} ${y + 50} C${x + 9} ${y + 32} ${x + 13} ${y + 16} ${x + 13} ${y - 6} Z" fill="${far ? c[1] : c[0]}"/><ellipse cx="${x - 2}" cy="${y + 67}" rx="13" ry="6" fill="${far ? '#7d5230' : c[1]}"/></g>`;
  const rider = o.rider === 'robot'
    ? `<g transform="translate(118 18)"><rect x="4" y="30" width="34" height="34" rx="8" fill="${cl}"/><path d="M26 30 L30 30 C36 30 38 34 38 40 L38 58 C38 62 34 64 30 64 L24 64 Z" fill="#000" opacity=".18"/><rect x="0" y="0" width="42" height="32" rx="12" fill="#dfe7ec"/><path d="M28 0 L30 0 C38 0 42 6 42 12 L42 20 C42 28 38 32 30 32 L24 32 C32 22 32 10 28 0 Z" fill="#aebcc6"/><rect x="4" y="9" width="28" height="13" rx="6" fill="#24323f"/><circle cx="12" cy="15.500" r="3.500" fill="#6ff0e2"/><circle cx="24" cy="15.500" r="3.500" fill="#6ff0e2"/><path d="M21 0 L21 -10" stroke="#8a99a5" stroke-width="4"/><circle cx="21" cy="-12" r="5" fill="#ffc93c"/></g>`
    : o.rider === 'me' ? `<g transform="translate(92 -34) scale(.42)">${A.fannouk({raw: true, mood: o.mood || 'joy'})}</g>` : '';
  let tri = ''; for (let i = 0; i < 6; i++) tri += `<path d="M${104 + i * 14} 118 l7 -11 l7 11 Z" fill="#fff"/>`;
  return A.svg(270, 236, '<ellipse class="cshadow" cx="142" cy="222" rx="92" ry="8" fill="#000" opacity=".16"/>'
    + leg(108, 148, true, 2) + leg(212, 146, true, 3)
    + line('M228 112 C246 118 248 138 242 152', c[1], 6) + `<path d="M236 146 L250 150 L244 168 L238 164 Z" fill="${c[1]}"/>`
    + `<g class="cneck">${form(P('M100 146 C76 150 54 140 46 116 C40 98 46 80 40 66 C36 58 40 46 52 44 L66 50 C70 66 70 82 78 92 C86 100 98 100 108 98 Z'), c[0], `<path d="M46 116 C54 140 76 150 100 146 L104 128 C80 134 62 120 60 96 L40 90 Z" fill="${c[1]}"/>`)}
      ${form(P('M58 28 C70 30 76 42 72 54 C68 64 56 66 46 66 C34 70 16 72 10 64 C6 56 14 48 26 46 C36 42 44 26 58 28 Z'), c[0], `<path d="M8 62 C20 60 40 62 74 52 L72 74 L8 76 Z" fill="${c[1]}"/><path d="M50 32 C58 30 66 34 68 40" stroke="${c[2]}" stroke-width="4" fill="none"/>`)}
      <path d="M62 30 C60 18 66 12 74 12 C76 22 74 30 68 34 Z" fill="${c[1]}"/><ellipse cx="46" cy="44" rx="5.500" ry="6.500" fill="${INK}"/><circle cx="48" cy="41.500" r="2" fill="#fff"/><path d="M38 38 C42 33 50 33 54 38" stroke="${INK}" stroke-width="3" fill="none"/><path d="M15 58 C22 64 32 64 38 60" stroke="${INK}" stroke-width="2.600" fill="none" stroke-linecap="round"/><ellipse cx="14" cy="52" rx="2" ry="1.500" fill="${INK}"/>
      <path d="M30 47 L34 66 M62 34 L64 62" stroke="${cl}" stroke-width="4"/><path d="M34 60 L64 54" stroke="${cl}" stroke-width="4"/></g>`
    + form(P('M88 118 C88 98 104 92 118 94 C126 62 154 48 172 70 C182 84 196 94 214 98 C234 104 238 128 228 146 C214 164 112 166 98 154 C90 146 88 132 88 118 Z'), c[0], `<path d="M92 142 C130 152 200 150 236 120 L240 170 L90 170 Z" fill="${c[1]}"/><path d="M130 82 C138 64 152 60 160 66 C148 70 142 80 140 94 Z" fill="${c[2]}"/>`)
    + rider
    + form(P('M100 100 C118 92 170 92 190 100 L186 140 C164 146 126 146 104 140 Z'), cl, `<path d="M160 84 L200 90 L196 150 L166 150 Z" fill="#000" opacity=".16"/>${tri}<path d="M98 122 L194 122 M98 104 L194 104" stroke="#26222f" stroke-width="3"/><path d="M98 130 L194 130" stroke="#ffc93c" stroke-width="4"/>`)
    + [110, 126, 142, 158, 174].map(x => `<path d="M${x} 141 l0 10" stroke="#ffc93c" stroke-width="4" stroke-linecap="round"/>`).join('')
    + leg(122, 150, false, 1) + leg(198, 148, false, 4), 'camel ' + (o.cls || ''));
};
})();
