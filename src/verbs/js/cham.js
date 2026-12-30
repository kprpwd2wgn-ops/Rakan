/* ===== فعلول الحرباء =====
   يتلوّن بلون الزمن (data-t: p ماضٍ، m مضارع، a أمر، n بلا زمن)، ولسانه يأخذ الحروف ويضعها.
   CHAM(خيارات) رسمه (260×216، ينظر إلى اليسار، وقدماه على خط y=176)؛ وStage مسرح فيه الغصن وفعلول والكلمة واللسان */
const taper = (pts, w) => { const A = [], B = []; pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, h = w(i / (pts.length - 1)) / 2; A.push([p[0] - dy / d * h, p[1] + dx / d * h]); B.push([p[0] + dy / d * h, p[1] - dx / d * h]); }); const e = pts[pts.length - 1], f = B[B.length - 1], g = A[A.length - 1], r = Math.hypot(f[0] - g[0], f[1] - g[1]) / 2; return 'M' + A.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${f.map(v => v.toFixed(1)).join(' ')}L` + B.reverse().slice(1).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'; };
const TAIL = (() => { const P = []; for (let i = 0; i <= 64; i++) { const u = i / 64, a = (-112 + u * 590) * Math.PI / 180, r = 39 * Math.pow(1 - u, .82) + 5; P.push([214 + Math.cos(a) * r * 1.04, 154 + Math.sin(a) * r]); } return taper([[176, 104], [188, 107], ...P], u => 25 - 18 * Math.pow(u, .7)); })();
/* نقوش الجلد: تُكسب بالنجوم */
const SKINS = {
  bands: '<path d="M120 24q-22 50-4 116M151 22q-20 56-2 118M181 34q-14 50-2 96" fill="none" stroke-width="13" stroke-linecap="round"/>',
  dots: [[112, 62, 8], [136, 46, 9], [164, 50, 8], [186, 74, 7], [122, 92, 10], [150, 80, 11], [176, 104, 8], [140, 116, 8], [108, 118, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(''),
  zig: '<path d="M96 74l12-14 12 14 12-14 12 14 12-14 12 14 12-14 12 14 12-14M92 102l12-14 12 14 12-14 12 14 12-14 12 14 12-14 12 14 12-14" fill="none" stroke-width="9" stroke-linejoin="round"/>',
  stars: [[116, 60, 12], [150, 48, 13], [182, 72, 11], [134, 92, 14], [168, 104, 11], [106, 104, 9]].map(([x, y, r]) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }).join('')}Z"/>`).join(''),
  leaf: [[112, 62, 20], [146, 50, -10], [178, 72, 40], [128, 96, -30], [162, 100, 15]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-15 0Q0-13 15 0 0 13-15 0Z"/>`).join(''),
  sadu: '<path d="M100 84l14-16 14 16-14 16ZM132 78l14-16 14 16-14 16ZM164 84l14-16 14 16-14 16Z"/><path d="M96 112h100M104 48h84" fill="none" stroke-width="7" stroke-dasharray="9 7"/>',
  sun: '<circle cx="146" cy="78" r="17"/>' + Array.from({ length: 10 }, (_, i) => `<path d="M146 50v-15" fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(${i * 36} 146 78)"/>`).join(''),
};
let CID = 0;
const limb = (d, c) => `<path d="${d}" class="limb out"/><path d="${d}" class="limb ${c}"/>`;
const HEAD = 'M20 100Q18 86 34 78 48 72 54 58 66 30 104 14 116 40 112 76 110 116 78 128 44 138 27 122 19 112 20 100Z';
const CHAM = (o = {}) => {
  const id = 'ch' + ++CID, sk = SKINS[o.skin || 'bands'];
  return `<g class="cham ${o.cls || ''}" data-t="${o.t || 'n'}">
<g class="tail"><path d="${TAIL}" class="c1 ln"/></g>
<g class="far"><g class="lg b">${limb('M128 128q12 18 6 40', 'c2')}</g><g class="lg a">${limb('M186 116q20 20 12 50', 'c2')}</g></g>
<g class="trunk"><g class="crest c2 ln">${[[106, 40], [120, 30], [135, 24], [151, 22], [167, 25], [181, 34], [192, 48], [199, 64]].map(([x, y], i) => `<path d="M-9 6L0-10 9 6Z" transform="translate(${x} ${y}) rotate(${-34 + i * 15})"/>`).join('')}</g>
<path id="${id}b" d="M84 74Q100 30 148 25 196 26 206 82 212 122 184 134 150 148 112 140 78 130 78 104Z" class="c1 ln"/><clipPath id="${id}"><path d="M84 74Q100 30 148 25 196 26 206 82 212 122 184 134 150 148 112 140 78 130 78 104Z"/></clipPath>
<g clip-path="url(#${id})"><g class="skin">${sk}</g><path d="M74 118q60 26 128 0v40H74Z" class="c3"/></g><path d="M84 74Q100 30 148 25 196 26 206 82 212 122 184 134 150 148 112 140 78 130 78 104Z" fill="none" class="ln"/></g>
<g class="near"><g class="lg a">${limb('M110 124q-2 20-10 40', 'c1')}<path d="M85 172q2-13 15-13 14 0 15 14-7 6-14 2-8 5-16-3Z" class="c1 ln"/></g><g class="lg b">${limb('M168 118q18 18 4 46', 'c1')}<path d="M157 172q2-13 15-13 14 0 15 14-7 6-14 2-8 5-16-3Z" class="c1 ln"/></g></g>
<g class="head"><path d="${HEAD}" class="c1 ln"/><clipPath id="${id}h"><path d="${HEAD}"/></clipPath><path clip-path="url(#${id}h)" d="M14 110q40 22 74 0 18-14 26-30v60H14Z" class="c3"/><path d="M104 16Q92 40 100 72" class="c2 rib"/><path d="M86 26Q78 42 84 58" class="c2 rib"/>
<path d="${HEAD}" fill="none" class="ln"/><path class="lips" d="M21 104q26 16 62 3 8-3 12-11"/><path class="gape" d="M22 100q30 10 64 0-4 26-34 27-26 0-30-27Z"/><circle cx="29" cy="90" r="2.600" class="ink"/><circle cx="88" cy="106" r="7" class="blush"/>
<g class="eye"><circle cx="65" cy="79" r="22" class="c1 ln"/><circle cx="65" cy="79" r="16.500" class="c2"/><circle cx="64" cy="79" r="13" fill="#fff"/><g class="pupil"><circle cx="61" cy="79" r="7" class="ink"/><circle cx="58.500" cy="76" r="2.300" fill="#fff"/></g><path class="lid" d="M50 79a15 15 0 0 1 30 0q-15 6-30 0Z"/><path class="lid2" d="M50 81q15 8 30 0" fill="none"/></g></g></g>`;
};
/* فعلول وحده صورةً */
const chSvg = (o = {}) => `<svg class="chs ${o.wrap || ''}" viewBox="8 4 268 206" aria-hidden="true">${CHAM(o)}</svg>`;

/* المسرح: مكانه من عرض الشاشة، ووحدته نقطة الشاشة */
class Stage {
  constructor(host, o = {}) {
    this.host = host; this.o = o; this.svg = sv('svg', { class: 'stage', role: 'img', 'aria-label': 'الكلمة' }); host.append(this.svg); this.back = sv('g', { class: 'bough' }); this.ch = sv('g'); this.tg = sv('g', { class: 'tongue' }); this.svg.append(this.back, this.ch); this.word = new Word(this.svg); this.svg.append(this.tg); this.fly = sv('g', { class: 'fly' }); this.svg.append(this.fly);
    this.skin = o.skin || (typeof ST !== 'undefined' && ST.skin) || 'bands'; this.t = o.t || 'n'; this.dress(this.skin); this.busy = 0; this.size(); this.ro = new ResizeObserver(() => { if (!this.busy) this.size(); }); this.ro.observe(host); this.blink = setInterval(() => { if (!document.hidden) this.cls('wink', 170); }, 3700);
  }
  end() { this.dead = true; this.ro.disconnect(); clearInterval(this.blink); }
  dress(k) { this.ch.innerHTML = CHAM({ t: this.t, skin: k, cls: 'live' }); this.c = this.ch.firstElementChild; }
  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const wide = !this.o.solo && w > h * 1.75, Q = this.o.sc || [1, 1], k = this.o.solo ? Math.min(h * Q[0] / (this.o.side ? 214 : 232), w * Q[1] / 280) : wide ? Math.min(h * .82 / 214, w * .3 / 260) : Math.min(h * .43 / 214, w * .46 / 260), x = this.o.solo && !this.o.side ? w / 2 - 134 * k : w - 262 * k - Math.min(14, w * .02), y = this.o.solo ? h - (this.o.side ? 206 : 224) * k : wide ? h * .5 - 176 * k + h * .3 : 2;
    this.k = k; this.cx = x; this.cy = y; this.ch.setAttribute('transform', `translate(${x} ${y}) scale(${k})`); const by = y + 179 * k, x0 = this.o.solo && !this.o.side ? -20 : this.o.side === 2 ? -20 : x - 34 * k;
    this.back.innerHTML = `<path class="wood" d="M${w + 20} ${by + 13 * k}Q${(x0 + w) / 2} ${by - 5 * k} ${x0} ${by + 3 * k}q${-12 * k} ${5 * k} ${-4 * k} ${11 * k}Q${(x0 + w) / 2} ${by + 14 * k} ${w + 20} ${by + 38 * k}Z"/>` + [[.18, -1, 1], [.02, 1, .8]].map(([f, d, s]) => { const lx = x0 + (w - x0) * f, ly = by + (d > 0 ? 9 : 3) * k; return `<path class="lf" transform="translate(${lx} ${ly}) rotate(${d > 0 ? 122 : -142}) scale(${s * k * 1.3})" d="M0 0Q16-20 44-8 34 18 0 0Z"/>`; }).join('');
    /* أوراق تتدلى من أعلى المسرح حين يكون فوق فعلول فراغ */
    if (this.o.side && y > h * .16) { const u = clamp(Math.min(w / 360, y / 190), .55, 1.7); this.back.insertAdjacentHTML('afterbegin', `<g class="cano" transform="translate(0 0) scale(${u.toFixed(3)})">${[[-6, 30, 38, 1.5, 0], [34, 6, 62, 1.7, 1], [78, -4, 96, 1.35, 0], [8, 62, 84, 1.1, 1], [118, -10, 58, 1.2, 1], [58, 22, 118, 1, 1]].map(([a, b, r, z, c]) => `<path class="lf${c ? ' lg1' : ''}" transform="translate(${a} ${b}) rotate(${r}) scale(${z})" d="M0 0Q16-20 44-8 34 18 0 0Z"/>`).join('')}</g><g class="cano" transform="translate(${w} 0) scale(${(-u * .8).toFixed(3)} ${(u * .8).toFixed(3)})">${[[-4, 20, 48, 1.3, 1], [30, -4, 78, 1.4, 0], [66, -8, 104, 1.1, 1]].map(([a, b, r, z, c]) => `<path class="lf${c ? ' lg1' : ''}" transform="translate(${a} ${b}) rotate(${r}) scale(${z})" d="M0 0Q16-20 44-8 34 18 0 0Z"/>`).join('')}</g>`); }
    const wx = wide ? { cx: (w - 262 * k) / 2 + 8, max: w - 262 * k - 34 } : { cx: w / 2, max: w - 30 }; this.word.fit({ ...wx, top: wide || this.o.side ? 3 : h * .27, bot: h - 4, y: wide ? h * .72 : h * .8, fs: this.o.fs ? Math.min(this.o.fs, h * .5) : Math.min(h * (wide ? .5 : .37), 170) });
  }
  tense(t) { this.t = t; this.c.dataset.t = t; this.svg.dataset.t = t; }
  cls(c, ms) { this.c.classList.add(c); clearTimeout(this['_' + c]); this['_' + c] = setTimeout(() => this.c.classList.remove(c), ms * SPEED); }
  mouth() { return { x: this.cx + 24 * this.k, y: this.cy + 106 * this.k }; }
  look(p) { const m = { x: this.cx + 64 * this.k, y: this.cy + 79 * this.k }, dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1, g = $('.pupil', this.c); if (g) g.style.transform = `translate(${(dx / d * 4.5).toFixed(1)}px,${(dy / d * 4.5).toFixed(1)}px)`; }
  tongue(p, t) { const m = this.mouth(), x = m.x + (p.x - m.x) * t, y = m.y + (p.y - m.y) * t, qx = (m.x + x) / 2 - (y - m.y) * .12, qy = (m.y + y) / 2 + (x - m.x) * .1; if (!this.tp) { this.tp = sv('path', { class: 'tl' }); this.tb = sv('circle', { class: 'tb' }); this.tg.append(this.tp, this.tb); } this.tp.setAttribute('d', `M${m.x} ${m.y}Q${qx} ${qy} ${x} ${y}`); this.tp.style.strokeWidth = Math.max(5, 15 * this.k); this.tb.setAttribute('cx', x); this.tb.setAttribute('cy', y); this.tb.setAttribute('r', Math.max(6, 14 * this.k)); this.tg.style.display = t > .01 ? '' : 'none'; return { x, y }; }
  /* اللسان يذهب إلى نقطة، ويفعل شيئًا، ويعود. carry(مكان الطرف، 1 ذهاب 0 عودة) */
  async lick(p, hit, carry) { this.busy++; this.look(p); this.c.classList.add('open'); SFX.lick(); await tween(190, t => { const q = this.tongue(p, t); if (carry) carry(q, 1, t); }, 'out'); if (hit) hit(); await wait(70); await tween(230, t => { const q = this.tongue(p, 1 - t); if (carry) carry(q, 0, t); }, 'io'); this.tongue(p, 0); this.c.classList.remove('open'); this.busy--; }
  /* يأكل حرفًا: اللسان يأخذه إلى الفم */
  async eat(id) {
    const N = this.word.N.get(id); if (!N) return; const p = this.word.spot(id), k = this.word.pos.k, c = N.p.h0 + N.p.a / 2, m = this.mouth(); this.word.N.delete(id); let g;
    await this.lick(p, () => { g = N.g; g.classList.add('gone'); this.fly.append(g); g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${k}) translate(${-c} 230)`); }, (q, out, t) => { if (!out && g) g.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${(k * (1 - t * .8)).toFixed(4)}) translate(${-c} 230)`); });
    if (g) g.remove(); SFX.gulp(); this.cls('gulp', 420); return m;
  }
  /* يضع حرفًا جديدًا: يخرج على طرف اللسان */
  async place(L, id) {
    const a = this.word.ahead(L, id), N = this.word.node(a.p), c = a.p.h0 + a.p.a / 2; N.g.classList.add('new', 'gone'); this.fly.append(N.g); N.g.setAttribute('transform', 'scale(0)'); await this.word.to(L, { ms: 200, skip: id });
    await this.lick(a, () => { N.g.remove(); this.word.drop(id); SFX.pop(); this.ring(a); }, (q, out, t) => { if (out) N.g.setAttribute('transform', `translate(${q.x} ${q.y}) scale(${(a.k * (.3 + .7 * t)).toFixed(4)}) translate(${-c} 230)`); });
  }
  /* لون الكلمة وما يدخل فيها: لون الزمن الذي نذهب إليه. fin: الكلمة كاملة بلون زمنها */
  hue(t, fin) { this.word.g.dataset.t = this.fly.dataset.t = t; this.word.g.classList.toggle('fin', !!fin); }
  ring(p) { const r = sv('circle', { class: 'ring', cx: p.x, cy: p.y, r: 10 }); this.fly.append(r); tween(420, t => { r.setAttribute('r', 10 + 46 * t); r.style.opacity = 1 - t; }).then(() => r.remove()); }
}
