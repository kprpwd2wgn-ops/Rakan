/* ===== الكلمة المتحركة =====
   كل حرف وكل حركة قطعة وحدها (رسومها في glyphs.json من tools/verbs-glyphs.py)، فتدخل الياء وتنزل الضمة ولا تتفكك الكلمة.
   shape(حروف) يحسب مكان كل قطعة؛ Word يرسمها ويحركها؛ wsvg(نص) صورة ثابتة لكلمة. الوحدة: ألف في ارتفاع السطر، والأعلى سالب */
const JOIN = 'بتثجحخسشصضطظعغفقكلمنهيئ';
/* حركته فوقه A أو كسرة تحته K أو بلا حركة N: المسافة بين الحروف تتبعها */
const side = l => l.m === KS && !l.s ? 'K' : l.m || l.s ? 'A' : 'N';
/* أعلى نقطة في الرسم وأدناها، تُقرأ من مساره مرة واحدة */
const INKS = new Map(), ink = d => { let r = INKS.get(d); if (r) return r; let a = 0, b = 0; d.replace(/([MLQVH])([^MLQVHZ]*)/g, (_, c, n) => { (n.match(/-?[\d.]+/g) || []).forEach((v, i) => { if (c === 'V' || (c !== 'H' && i % 2)) { a = Math.min(a, +v); b = Math.max(b, +v); } }); }); INKS.set(d, r = [a, b]); return r; };
const shape = L => {
  const n = L.length, F = L.map((l, i) => { const pre = i > 0 && JOIN.includes(L[i - 1].c) && l.c !== 'ء', post = i < n - 1 && JOIN.includes(l.c) && L[i + 1].c !== 'ء'; return pre ? (post ? 2 : 3) : post ? 1 : 0; });
  const P = []; let x = 0, W = 0; const mk = l => (l.s ? SHD : '') + l.m;
  for (let i = 0; i < n; i++) {
    const l = L[i], nx = L[i + 1];
    if (l.c === 'ل' && nx && 'اأإآ'.includes(nx.c)) {
      const [dl, da, adv, ml, ma] = GLYPHS.LA[nx.c][F[i] >= 2 ? 1 : 0]; x += adv; W = Math.max(W, x);
      P.push({ l, i, f: F[i], d: dl, x, a: adv * .52, h0: adv * .48, mk: ml[mk(l)] || [] }, { l: nx, i: i + 1, f: 3, d: da, x, a: adv * .48, h0: 0, mk: ma[mk(nx)] || [] }); i++; continue;
    }
    const [d, adv, mm] = GLYPHS.L[l.c][F[i]] || GLYPHS.L[l.c][0]; x += adv; W = Math.max(W, x); P.push({ l, i, f: F[i], d, x, a: adv, h0: 0, mk: mm[mk(l)] || [] });
    if (!nx) continue; const K = (GLYPHS.K[l.c] || 0)[F[i]], hit = k => k.slice(-2)[F[i + 1] === 1 || F[i + 1] === 2 ? 1 : 0].includes(nx.c), r = K && ((K[side(l) + side(nx)] || []).find(hit) || (K.x || []).find(hit)); if (r) x += r[0];
    if (l.m === KS && !l.s) { const y = (GLYPHS.Y[l.c] || []).find(hit); if (y) { const p = P[P.length - 1]; p.mk = p.mk.map(m => [m[0], m[1] + y[0], m[2] + y[1]]); } }
  }
  let hi = 0, lo = 0; const see = (d, y) => { const [a, b] = ink(d); hi = Math.max(hi, -a - y); lo = Math.max(lo, b + y); }; P.forEach(p => { p.x = W - p.x; see(p.d, 0); p.mk.forEach(m => see(GLYPHS.M[m[0]][0], m[2])); }); return { P, W, hi, lo };
};
const TOP = -1330, BOT = 430;
/* صورة ثابتة: wsvg('كَتَبَ', {on: [أرقام حروف ملوّنة]}) */
const wsvg = (t, o = {}) => {
  const L = typeof t === 'string' ? cut(t) : t, { P, W, lo } = shape(L), pad = 60, dn = Math.max(0, lo - BOT) / (BOT - TOP); /* حرف نازل تحته كسرة: فراغ تحت الكلمة */
  return `<svg class="ws ${o.cls || ''}" viewBox="${-pad} ${TOP} ${W + pad * 2} ${BOT - TOP}" style="--r:${((W + pad * 2) / (BOT - TOP)).toFixed(3)}${dn ? `;margin-bottom:calc(var(--h,2.2em)*${dn.toFixed(3)})` : ''}" role="img" aria-label="${esc(typeof t === 'string' ? t : glue(t))}">${P.map(p => `<g class="lt${(o.on || []).includes(p.i) ? ' on' : ''}${(o.dim || []).includes(p.i) ? ' dim' : ''}" transform="translate(${p.x} 0)"><path d="${p.d}"/>${p.mk.map(m => `<path class="hr${(o.hr || []).includes(p.i) ? ' on' : ''}" transform="translate(${m[1]} ${m[2]})" d="${GLYPHS.M[m[0]][0]}"/>`).join('')}</g>`).join('')}</svg>`;
};
/* حركة وحدها على دائرة منقطة، لأزرار الحركات */
const HNAME = { [FT]: 'فتحة', [DM]: 'ضمة', [KS]: 'كسرة', [SK]: 'سكون' };
const hsvg = h => { const m = GLYPHS.M[h], y = h === KS ? 330 : -330; return `<svg class="hsvg" viewBox="-330 -560 660 1120" aria-hidden="true"><circle class="hole" r="150"/><path class="hr" transform="translate(0 ${y}) scale(1.25)" d="${m[0]}"/></svg>`; };

class Word {
  constructor(parent) { this.g = sv('g', { class: 'wd' }); parent.append(this.g); this.N = new Map(); this.L = []; this.pos = { x: 0, y: 0, k: .1 }; this.box = { cx: 0, y: 0, fs: 100, max: 300, top: -1e4, bot: 1e4 }; this.low = [0, 0]; }
  /* مكان الكلمة على المسرح: وسطها، وسطرها، وحجمها، وأقصى عرضها */
  fit(box) { Object.assign(this.box, box); if (this.L.length) this.draw(this.L); }
  goal({ W, hi, lo }) { const b = this.box, h = Math.max(hi, this.low[0]), l = Math.max(lo, this.low[1]), k = Math.min(b.fs / 1000, b.max / Math.max(1, W), (b.bot - b.top) / (h + l)); return { x: b.cx - W * k / 2, y: clamp(b.y, b.top + h * k, b.bot - l * k), k }; }
  /* كل أشكال الكلمة في التحويل: سطر واحد لها كلها، حتى لا تصعد وتنزل بين خطوة وأخرى */
  plan(A) { this.low = [0, 0]; A.forEach(t => { const s = shape(typeof t === 'string' ? cut(t) : t); this.low = [Math.max(this.low[0], s.hi), Math.max(this.low[1], s.lo)]; }); if (this.L.length) this.draw(this.L); return this; }
  setPos(p) { this.pos = p; this.g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.k.toFixed(5)})`); }
  static put(n, x, y = 0, s = 1) { n.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})` + (s === 1 ? '' : ` scale(${s.toFixed(3)})`)); }
  node(p) {
    const body = sv('path', { class: 'bd', d: p.d }), hit = sv('rect', { class: 'hit', x: p.h0, y: -900, width: p.a, height: 1300 }), g = sv('g', { class: 'lt', 'data-id': p.l.id || '' }, body, hit), N = { g, body, hit, x: p.x, d: p.d, M: new Map(), p };
    p.mk.forEach(m => this.mark(N, m)); return N;
  }
  mark(N, m) { const g = sv('g', { class: 'hr' }, sv('path', { d: GLYPHS.M[m[0]][0] })); N.g.append(g); const o = { g, x: m[1], y: m[2], k: m[0] }; Word.put(g, o.x, o.y); N.M.set(m[0], o); return o; }
  /* يرسمها فورًا */
  draw(L) {
    this.L = L.map((l, i) => ({ ...l, id: l.id || 'l' + i })); const S = shape(this.L), { P, W } = S; this.W = W; this.P = P; this.g.replaceChildren(); this.N.clear();
    P.forEach(p => { const N = this.node(p); Word.put(N.g, p.x); this.g.append(N.g); this.N.set(p.l.id, N); }); this.setPos(this.goal(S)); return this;
  }
  /* تتحول إلى كلمة أخرى: الحرف الباقي ينزلق، والجديد يكبر في مكانه، والمحذوف يختفي (إلا إذا أخذه اللسان قبلها) */
  async to(L, o = {}) {
    L = L.map((l, i) => ({ ...l, id: l.id || 'l' + i })); const S = shape(L), { P, W } = S, ms = o.ms || 420, g0 = this.pos, g1 = this.goal(S), moves = [], keep = new Set(P.map(p => p.l.id)); this.L = L; this.W = W; this.P = P;
    for (const [id, N] of [...this.N]) if (!keep.has(id)) { this.N.delete(id); const x = N.x; moves.push(t => { Word.put(N.g, x + N.p.a / 2 * t, 0, 1 - t); N.g.style.opacity = 1 - t; if (t === 1) N.g.remove(); }); }
    P.forEach(p => {
      let N = this.N.get(p.l.id);
      if (!N && p.l.id === o.skip) return;
      if (!N) { N = this.node(p); this.N.set(p.l.id, N); this.g.append(N.g); N.g.classList.add('new'); const x = p.x, c = p.h0 + p.a / 2; moves.push(t => { const s = Math.max(.01, EASE.back(t)); Word.put(N.g, x + c * (1 - s), -260 * (1 - s), s); }); return; }
      const x0 = N.x, x1 = p.x, flip = N.p.l.c !== p.l.c && N.d !== p.d; N.x = x1; N.p = p;
      if (N.d !== p.d) { N.d = p.d; if (!flip) N.body.setAttribute('d', p.d); else moves.push(t => { const s = Math.abs(1 - 2 * t); if (t >= .5) N.body.setAttribute('d', p.d); N.body.setAttribute('transform', t === 1 ? '' : `translate(0 ${-230 * (1 - s)}) scale(1 ${Math.max(.02, s).toFixed(3)})`); }); } N.hit.setAttribute('x', p.h0); N.hit.setAttribute('width', p.a);
      moves.push(t => Word.put(N.g, x0 + (x1 - x0) * t));
      const want = new Map(p.mk.map(m => [m[0], m]));
      for (const [k, m] of [...N.M]) if (!want.has(k)) { N.M.delete(k); moves.push(t => { Word.put(m.g, m.x, m.y - 160 * t, 1 + t * .5); m.g.style.opacity = 1 - t; if (t === 1) m.g.remove(); }); }
      want.forEach((m, k) => {
        const h = N.M.get(k); if (h) { const a = h.x, b = h.y; h.x = m[1]; h.y = m[2]; moves.push(t => Word.put(h.g, a + (m[1] - a) * t, b + (m[2] - b) * t)); return; }
        const q = this.mark(N, m); q.g.classList.add('new'); const from = m[0] === KS ? 420 : -420; moves.push(t => { const s = Math.max(.01, EASE.back(Math.min(1, t * 1.15))); Word.put(q.g, m[1], m[2] + from * (1 - t) * (1 - t), s); });
      });
    });
    await tween(ms, t => { moves.forEach(f => f(t)); this.setPos({ x: g0.x + (g1.x - g0.x) * t, y: g0.y + (g1.y - g0.y) * t, k: g0.k + (g1.k - g0.k) * t }); });
  }
  /* الحرف الجديد في مكانه فورًا (بعد to مع skip) */
  drop(id) { const p = this.P.find(q => q.l.id === id); if (!p || this.N.has(id)) return; const N = this.node(p); N.g.classList.add('new'); Word.put(N.g, p.x); this.g.append(N.g); this.N.set(id, N); }
  /* أقرب حرف إلى نقطة على المسرح */
  near(x) { let b = null, d = 1e9; this.N.forEach((N, id) => { const c = this.pos.x + (N.x + N.p.h0 + N.p.a / 2) * this.pos.k, q = Math.abs(c - x); if (q < d) { d = q; b = id; } }); return d < 70 ? b : null; }
  /* وسط حرف أو حركته بمقياس المسرح */
  spot(id, mark) { const N = this.N.get(id), p = this.pos; if (!N) return { x: p.x, y: p.y }; const m = mark && [...N.M.values()].pop(); return m ? { x: p.x + (N.x + m.x) * p.k, y: p.y + m.y * p.k } : { x: p.x + (N.x + N.p.h0 + N.p.a / 2) * p.k, y: p.y - 230 * p.k }; }
  /* مكان الحرف الجديد قبل أن يدخل */
  ahead(L, id) { const S = shape(L), p = S.P.find(q => q.l.id === id), g = this.goal(S); return { x: g.x + (p.x + p.h0 + p.a / 2) * g.k, y: g.y - 230 * g.k, k: g.k, p }; }
  tint(ids, cls = 'on') { this.N.forEach((N, id) => N.g.classList.toggle(cls, !!ids && ids.includes(id))); }
  clear() { this.N.forEach(N => { N.g.classList.remove('on', 'new', 'dim', 'bad'); N.M.forEach(m => m.g.classList.remove('new', 'on')); }); }
  /* تهتز حين يخطئ */
  async shake() { const p = { ...this.pos }; await tween(360, t => this.setPos({ ...p, x: p.x + Math.sin(t * 18) * 9 * (1 - t) }), 'lin'); this.setPos(p); }
}
