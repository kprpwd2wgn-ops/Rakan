/* engine.js — what the child knows, which question comes next, wrong answers worth choosing between, and how to explain a fact */
(() => {
'use strict';
const F = window.F;
const DAY = 864e5, REST = [0, 6e5, DAY, 3 * DAY, 7 * DAY, 16 * DAY];   // how long a fact rests before it is due again, by box

/* ---------- memory of facts: box 0..5 ---------- */
F.mkey = (a, b) => 'm' + Math.min(a, b) + 'x' + Math.max(a, b);      // 3 × 4 and 4 × 3 are one fact
F.dkey = (d, q) => 'd' + d + 'x' + q;                                 // 12 ÷ 3 = 4 is d3x4
F.box = k => F.me?.facts[k]?.b || 0;
F.tried = k => !!F.me?.facts[k];
F.due = k => { const f = F.me?.facts[k]; return !!f && Date.now() - f.s >= REST[f.b]; };
F.level = k => { const f = F.me?.facts[k]; return !f ? 'new' : f.b >= 4 ? 'gold' : f.b >= 2 ? 'grow' : 'weak'; };

F.record = (q, ok, ms) => {
  if (!F.me) return;
  const f = F.me.facts[q.key] ||= {b: 0, n: 0, k: 0, t: 0, s: 0}, day = F.day();
  f.n++; f.s = Date.now(); day.q++; day.ms += Math.min(ms, 60000);
  if (ok) {
    f.k++; day.ok++; f.t = f.t ? Math.round(f.t * .7 + ms * .3) : Math.round(ms);
    if (f.b < 3 || ms < 9000) f.b = Math.min(5, f.b + 1);             // slow and right: known, but not yet at the fingertips
  } else f.b = Math.max(0, f.b - 2);
  F.save();
};

/* ---------- questions ---------- */
const Q = F.Q = {
  mul: (a, b) => ({kind: 'mul', a, b, c: a * b, ans: a * b, parts: [a, '×', b, '=', null], full: [a, '×', b, '=', a * b], key: F.mkey(a, b)}),
  div: (d, q) => ({kind: 'div', a: d, b: q, c: d * q, ans: q, parts: [d * q, '÷', d, '=', null], full: [d * q, '÷', d, '=', q], key: F.dkey(d, q)}),
  miss: (a, b) => ({kind: 'miss', a, b, c: a * b, ans: b, parts: [a, '×', null, '=', a * b], full: [a, '×', b, '=', a * b], key: F.dkey(a, b)}),
  missd: (d, q) => ({kind: 'missd', a: d, b: q, c: d * q, ans: d, parts: [d * q, '÷', null, '=', q], full: [d * q, '÷', d, '=', q], key: F.dkey(d, q)}),
};
Q.rem = (c, d) => { const q = Math.floor(c / d), r = c % d; return {kind: 'rem', a: d, b: q, c, r, ans: q + 'r' + r, parts: [c, '÷', d, '=', null], full: [c, '÷', d, '=', q], key: F.dkey(d, q)}; };
F.showAns = v => { const m = /^(\d+)r(\d+)$/.exec(v); return m ? F.remText(+m[1], +m[2]) : F.num(v); };
F.remText = (q, r) => r ? `${F.num(q)} <small>والباقي</small> ${F.num(r)}` : F.num(q);
/* clips that read a question aloud, and the ones that read the whole fact */
F.voiceOf = (q, whole) => q.kind === 'rem' ? [`q-d-${q.c}-${q.a}`] : q.kind === 'mul' ? [`q-m-${q.a}-${q.b}`, ...(whole ? [`eq-${q.c}`] : [])] : q.kind === 'div' ? [`q-d-${q.c}-${q.a}`, ...(whole ? [`eq-${q.b}`] : [])]
  : whole ? (q.kind === 'miss' ? [`q-m-${q.a}-${q.b}`, `eq-${q.c}`] : [`q-d-${q.c}-${q.a}`, `eq-${q.b}`]) : q.kind === 'miss' ? [`x-m-${q.a}`, `eq-${q.c}`] : [`x-d-${q.c}`, `eq-${q.b}`];

/* Wrong choices that come from real slips: one group too many or too few, adding instead, swapped digits */
F.choices = (q, n = 4) => {
  const {a, b, c, ans} = q, near = [], far = [];
  if (q.kind === 'rem') {                                             // quotient and remainder together
    const all = [[b, q.r + 1], [b, q.r - 1], [b - 1, q.r + a], [b + 1, q.r], [b - 1, q.r], [b + 1, 0], [b, 0], [b, q.r + 2]].filter(([x, r]) => x > 0 && r >= 0 && !(x === b && r === q.r));
    return F.shuffle([ans, ...F.shuffle(all).slice(0, n - 1).map(([x, r]) => x + 'r' + r)]);
  }
  if (q.kind === 'mul') {
    near.push(c + a, c - a, c + b, c - b); if (a + b !== c) near.push(a + b);
    if (c > 9) { const s = +String(c).split('').reverse().join(''); if (s !== c && s > 0) far.push(s); }
    far.push(c + 1, c - 1, c + 10, c - 10, c + 2, c - 2);
  } else { near.push(ans + 1, ans - 1, ans + 2, ans - 2); far.push(ans + 3, ans - 3, ans === a ? b : a, ans + 4, ans + 5); }
  const good = x => x !== ans && x > 0 && Number.isInteger(x), out = [];
  for (const x of [...F.shuffle(near).filter(good).slice(0, n - 2), ...F.shuffle(far).filter(good), ...near.filter(good), ans + 6, ans + 7, ans + 8]) { if (out.length === n - 1) break; if (good(x) && !out.includes(x)) out.push(x); }
  return F.shuffle([ans, ...out]);
};

/* The next question for a stage. Weak and new facts come up most, known ones rarely; a miss returns two or three questions later. */
F.Deck = class {
  /* tables: main tables; review: older tables mixed in; kinds: any of mul, div, miss, missd; ks: the other factor's range */
  constructor({tables, review = [], kinds = ['mul'], ks = [1, 10], pairs = null, mix = .28}) {
    this.kinds = kinds; this.pool = []; this.back = []; this.n = 0; this.last = [];
    const add = (t, k, w) => { for (const kind of kinds) this.pool.push({kind, a: t, b: k, w, seen: 0}); };
    if (pairs) pairs.forEach(([a, b]) => add(a, b, 1));
    else {
      tables.forEach(t => F.range(...ks).forEach(k => add(t, k, k === 1 || k === 10 ? .55 : 1)));
      const share = review.length ? mix * tables.length / ((1 - mix) * review.length) : 0;
      review.forEach(t => F.range(2, 10).forEach(k => add(t, k, share)));
    }
  }
  make(p) { const flip = p.kind === 'mul' && Math.random() < .4; const q = flip ? Q.mul(p.b, p.a) : Q[p.kind](p.a, p.b); q.src = p; return q; }
  next() {
    this.n++;
    const i = this.back.findIndex(r => r.at <= this.n);
    if (i >= 0) { const r = this.back.splice(i, 1)[0]; const q = Q[r.q.kind](r.q.a, r.q.b); q.src = r.q.src; q.again = true; this.note(q); return q; }
    let sum = 0;
    const ws = this.pool.map(p => {
      const k = p.kind === 'mul' ? F.mkey(p.a, p.b) : F.dkey(p.a, p.b), b = F.box(k);
      let w = p.w * [2.6, 2.2, 1.6, 1.1, .6, .4][b] * (F.due(k) && b > 1 ? 1.7 : 1) * Math.pow(.12, p.seen);
      if (this.last.includes(k)) w *= .02;
      sum += w; return w;
    });
    let r = Math.random() * sum, j = 0;
    while (j < ws.length - 1 && (r -= ws[j]) > 0) j++;
    const p = this.pool[j]; p.seen++;
    const q = this.make(p); this.note(q); return q;
  }
  note(q) { this.last.push(q.key); if (this.last.length > 3) this.last.shift(); }
  miss(q) { if (!this.back.some(r => r.q.key === q.key)) this.back.push({q, at: this.n + 2 + F.rand(2)}); }
};

/* The day's review: whatever is due or weak first, then something fresh from the open worlds */
F.dailyPairs = n => {
  const open = F.openTables(), all = [];
  open.forEach(t => F.range(2, 10).forEach(k => { all.push({kind: 'mul', a: t, b: k, key: F.mkey(t, k)}, {kind: 'div', a: t, b: k, key: F.dkey(t, k)}); }));
  const seen = new Set(), uniq = F.shuffle(all).filter(x => !seen.has(x.key) && seen.add(x.key));
  const rank = x => { const f = F.me.facts[x.key]; return !f ? 2 : F.due(x.key) ? f.b * .3 : f.b < 2 ? 1 : 4 + f.b; };
  return F.shuffle(uniq.sort((x, y) => rank(x) - rank(y)).slice(0, n)).map(x => Q[x.kind](x.a, x.b));
};

/* ---------- explaining ---------- */
const split = (s, b) => { const u = b % 10, t = b - u; return u ? `نقسم ${F.num(b)}: [${s} × ${t} = ${s * t}] و[${s} × ${u} = ${s * u}] والمجموع [${s * b}]` : `[${s} × ${b / 10} = ${s * b / 10}] ثم نضع صفرًا: [${s * b}]`; };
/* The easiest road to a × b, in one line. Returns text with [equations]. */
F.tip = (x, y) => {
  const has = n => x === n || y === n, o = n => x === n ? y : x, c = x * y;
  if (Math.max(x, y) > 12) return split(Math.min(x, y), Math.max(x, y));
  if (has(0)) return 'لا توجد مجموعات، فالناتج صفر دائمًا.';
  if (has(1)) return `مجموعة واحدة فقط: العدد يبقى كما هو. [1 × ${o(1)} = ${o(1)}]`;
  if (has(10)) { const n = o(10); return n === 10 ? 'عشر عشرات هي مئة. [10 × 10 = 100]' : `نكتب ${F.num(n)} ونضع صفرًا على يمينه. [10 × ${n} = ${c}]`; }
  if (has(2)) { const n = o(2); return `الضِّعف: العدد مرتين. [${n} + ${n} = ${c}]`; }
  if (has(5)) { const n = o(5); return `نصف العشرة: [10 × ${n} = ${10 * n}] ونصفها [${c}]`; }
  if (has(9)) { const n = o(9); return `عشر مرات ناقص مرة: [${10 * n} − ${n} = ${c}]`; }
  if (has(11)) { const n = o(11); return n < 10 ? `نكرر الرقم مرتين: [11 × ${n} = ${c}]` : `عشر مرات ثم مرة: [${10 * n} + ${n} = ${c}]`; }
  if (has(4)) { const n = o(4); return `الضعف ثم الضعف: [${n} + ${n} = ${2 * n}] ثم [${2 * n} + ${2 * n} = ${c}]`; }
  if (has(3)) { const n = o(3); return `الضعف ثم مرة أخرى: [${2 * n} + ${n} = ${c}]`; }
  if (has(6)) { const n = o(6); return `خمس مرات ثم مرة: [${5 * n} + ${n} = ${c}]`; }
  if (has(8)) { const n = o(8); return `أربع مرات ثم الضعف: [${4 * n} + ${4 * n} = ${c}]`; }
  if (has(12)) { const n = o(12); return `عشر مرات ثم مرتين: [${10 * n} + ${2 * n} = ${c}]`; }
  if (has(7)) { const n = o(7); return `خمس مرات ثم مرتين: [${5 * n} + ${2 * n} = ${c}]`; }
  return `[${x} × ${y} = ${c}]`;
};
F.divTip = (d, q) => {
  const c = d * q;
  if (q > 12 && d < 10) { const u = q % 10, t = q - u; return u ? `نقسم ${F.num(c)}: [${d * t} ÷ ${d} = ${t}] و[${d * u} ÷ ${d} = ${u}] والمجموع ${F.num(q)}.` : `[${c / 10} ÷ ${d} = ${q / 10}] ثم نضع صفرًا: ${F.num(q)}.`; }
  if (d === 1) return `القسمة على واحد لا تغيّر العدد. [${c} ÷ 1 = ${c}]`;
  if (d === 2) return `نصف ${F.num(c)} هو ${F.num(q)}، لأن [2 × ${q} = ${c}]`;
  if (d === 10) return `نحذف الصفر من ${F.num(c)}. [${c} ÷ 10 = ${q}]`;
  if (d === 4) return `النصف ثم النصف: نصف ${F.num(c)} هو ${F.num(c / 2)}، ونصفها ${F.num(q)}.`;
  if (d === 5) return `نعدّ بالخمسات حتى نصل إلى ${F.num(c)}: [5 × ${q} = ${c}]`;
  return `نفكر في الضرب: ${F.num(d)} في كم يساوي ${F.num(c)}؟ [${d} × ${q} = ${c}]`;
};
F.explain = q => q.kind === 'rem' ? (q.r ? `[${q.a} × ${q.b} = ${q.a * q.b}] هو أكبر عدد في جدول ${F.num(q.a)} لا يزيد على ${F.num(q.c)}، فيبقى ${F.num(q.r)}.` : `[${q.a} × ${q.b} = ${q.c}] تمامًا، فلا يبقى شيء.`) : q.kind === 'mul' ? F.tip(q.a, q.b) : q.kind === 'missd' ? `نفكر في الضرب: كم في ${F.num(q.b)} يساوي ${F.num(q.c)}؟ [${q.a} × ${q.b} = ${q.c}]` : F.divTip(q.a, q.b);
/* A hint leads to the answer without saying it */
F.hint = q => {
  const {a, b, c} = q;
  if (q.kind === 'rem') return `ما أكبر عدد في جدول ${F.num(a)} لا يزيد على ${F.num(c)}؟`;
  if (q.kind !== 'mul' && q.b > 12 && a < 10) return `نبدأ بالعشرات: كم [${a * (b - b % 10)} ÷ ${a}]؟`;
  if (q.kind !== 'mul') return q.kind === 'missd' ? `كم مجموعة من ${F.num(b)} في ${F.num(c)}؟` : a === 2 ? `كم نصف ${F.num(c)}؟` : a === 10 ? 'ماذا يبقى إذا حذفنا الصفر؟' : a === 4 ? `نأخذ النصف، ثم نأخذ النصف مرة أخرى.` : `كم مرة نعدّ بـ${F.num(a)} حتى نصل إلى ${F.num(c)}؟`;
  const has = n => a === n || b === n, o = n => a === n ? b : a;
  if (Math.max(a, b) > 12) { const s = Math.min(a, b), g = Math.max(a, b), u = g % 10; return u ? `كم [${s * (g - u)} + ${s * u}]؟` : `كم [${s} × ${g / 10}]؟ ثم نضع صفرًا.`; }
  if (has(0)) return 'صفر مجموعات… كم فيها؟'; if (has(1)) return 'مجموعة واحدة فقط!';
  if (has(10)) return `نضع صفرًا على يمين ${F.num(o(10))}.`; if (has(2)) return `كم [${o(2)} + ${o(2)}]؟`; if (has(5)) return `نعدّ بالخمسات ${F.num(o(5))} ${o(5) < 11 ? 'مرات' : 'مرة'}.`;
  if (has(9)) return `نبدأ من [${10 * o(9)}] وننقص ${F.num(o(9))}.`; if (has(11)) return o(11) < 10 ? 'نكتب الرقم نفسه مرتين.' : `كم [${10 * o(11)} + ${o(11)}]؟`;
  if (has(4)) return `ضعف ${F.num(o(4))} هو ${F.num(2 * o(4))}، ونضاعفه مرة أخرى.`; if (has(3)) return `كم [${2 * o(3)} + ${o(3)}]؟`; if (has(6)) return `كم [${5 * o(6)} + ${o(6)}]؟`;
  if (has(8)) return `كم ضعف ${F.num(4 * o(8))}؟`; if (has(12)) return `كم [${10 * o(12)} + ${2 * o(12)}]؟`; if (has(7)) return `كم [${5 * o(7)} + ${2 * o(7)}]؟`;
  return `كم مجموعة؟ وكم في كل مجموعة؟`;
};
})();
