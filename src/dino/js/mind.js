/* ===== العقل: يصنع المسائل، ويعرف لماذا أخطأ الطفل، ويشرح له =====
   MIND.q(k, op, form)   مسألة من بيضة: form للضرب c (الناتج) أو y (العدد الناقص)، وللقسمة q (الناتج) أو n (المقسوم عليه)
   MIND.opts(q, n)       اختيارات تشبه أخطاء الأطفال الحقيقية
   MIND.why(q, given)    نوع الخطأ وشرحه وصورته      MIND.trick(x, y)   أسهل طريق إلى الناتج */
const R = Math.random, rint = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], mixup = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rint(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const MIND = {
  q(k, op = 'm', form, o = {}) {
    const { a, b, c } = FAM(k); let x = a, y = b; if (o.x ? o.x === b : R() < .5) [x, y] = [b, a];
    if (op === 'm') { form = form || 'c'; return form === 'y' ? { k, op, form, x, y, c, ans: y, parts: [x, '×', null, '=', c], say: `m-${x}-${y}` } : { k, op, form, x, y, c, ans: c, parts: [x, '×', y, '=', null], say: `m-${x}-${y}` }; }
    form = form || 'q'; return form === 'n' ? { k, op, form, x, y, c, ans: x, parts: [c, '÷', null, '=', y], say: `d-${x}-${y}` } : { k, op, form, x, y, c, ans: y, parts: [c, '÷', x, '=', null], say: `d-${x}-${y}` };
  },
  /* مسألة لا تخص بيضة: ضرب العشرات، والباقي ... */
  free(parts, ans, o = {}) { return { k: '', op: '', parts, ans, ...o }; },
  opts(q, n = 4) {
    const A = q.ans, s = new Set(), add = v => { if (Number.isInteger(v) && v >= 0 && v !== A && v < 10000) s.add(v); };
    if (q.op === 'm' && q.form === 'c') {
      const { x, y } = q, rev = A > 9 ? +String(A).split('').reverse().join('') : 0;
      mixup([(x + 1) * y, (x - 1) * y, x * (y + 1), x * (y - 1)]).slice(0, 3).forEach(add); if (rev > 9 && R() < .6) add(rev); add(x + y > 5 ? x + y : A + 2); add(A + 10); add(A - 1); add(A + 2);
    } else if (q.op) { mixup([A + 1, A - 1, A + 2, A - 2]).forEach(v => v > 0 && add(v)); add(q.x === A ? q.y : q.x); add(A + 3); }
    else { (q.near || []).forEach(add); const st = A >= 100 ? 10 : 1; mixup([A + st, A - st, A + 2 * st, A - 2 * st, A + 10, A - 10]).forEach(v => v > 0 && add(v)); add(A + 3); add(A + 4); }
    const L = [...s].slice(0, Math.max(n + 1, 5)), out = mixup(L).slice(0, n - 1);
    return [...out, A].sort((a, b) => a - b);
  },
  /* أسهل طريق: العدد الأسهل يحدد السر */
  EASE: [1, 10, 11, 2, 5, 9, 4, 3, 6, 8, 7, 12],
  trick(x, y, prefer) {
    const e = this.EASE; let [n, m] = e.indexOf(x) <= e.indexOf(y) ? [x, y] : [y, x]; if (prefer === x) [n, m] = [x, y]; else if (prefer === y) [n, m] = [y, x]; const c = n * m;
    const t = (split, steps) => ({ n, m, c, split, steps });
    switch (n) {
      case 1: return t([1], [`أي عدد في ${N(1)} يبقى كما هو.`]);
      case 10: return t([10], [`ضع صفرًا على يمين ${N(m)}، فيصير ${N(c)}.`]);
      case 11: return m <= 9 ? t([10, 1], [`في جدول ${N(11)} يتكرر الرقم: ${N(m)} و ${N(m)}، أي ${N(c)}.`]) : t([10, 1], [M(`10×${m}=${10 * m}`), M(`${10 * m}+${m}=${c}`)]);
      case 2: return t([1, 1], [`ضعف ${N(m)}: ${M(`${m}+${m}=${c}`)}`]);
      case 5: return m % 2 ? t([5], [M(`10×${m}=${10 * m}`), `ونصف ${N(10 * m)} هو ${N(c)}.`]) : t([5], [`نصف ${N(m)} هو ${N(m / 2)}، ثم ضع بجانبه صفرًا: ${N(c)}.`]);
      case 9: return t([9, -1], [M(`10×${m}=${10 * m}`), `أنقص مجموعة واحدة: ${M(`${10 * m}-${m}=${c}`)}`]);
      case 4: return t([2, 2], [`ضعف ${N(m)} هو ${N(2 * m)}.`, `وضعف ${N(2 * m)} هو ${N(c)}.`]);
      case 3: return t([2, 1], [M(`2×${m}=${2 * m}`), `زد مجموعة: ${M(`${2 * m}+${m}=${c}`)}`]);
      case 6: return t([5, 1], [M(`5×${m}=${5 * m}`), `زد مجموعة: ${M(`${5 * m}+${m}=${c}`)}`]);
      case 8: return t([4, 4], [M(`4×${m}=${4 * m}`), `وضعفها: ${M(`${4 * m}+${4 * m}=${c}`)}`]);
      case 7: return t([5, 2], [M(`5×${m}=${5 * m}`), M(`2×${m}=${2 * m}`), `المجموع: ${M(`${5 * m}+${2 * m}=${c}`)}`]);
      default: return t([10, 2], [M(`10×${m}=${10 * m}`), M(`2×${m}=${2 * m}`), `المجموع: ${M(`${10 * m}+${2 * m}=${c}`)}`]);
    }
  },
  /* شبكة الصفوف: split ألوان المجموعات، ghost صفوف ناقصة، cross صف مشطوب */
  grid({ r, c, split, ghost = 0, extra = 0, kind = 'dot', w }) {
    const S = 22, all = r + ghost, H = all * S + 4, WW = c * S + 4, col = ['#ff7a45', '#2fa7dc', '#a472e3', '#35b57c'], o = []; let row = 0, g = 0, left = split ? Math.abs(split[0]) : r;
    for (let i = 0; i < all; i++) {
      if (split && row >= left && g < split.length - 1) { g++; left += Math.abs(split[g]); }
      const minus = split && split[g] < 0, gh = i >= r, ex = i >= r - extra && !gh, f = minus || gh ? 'none' : ex ? '#f2495c' : col[g % 4]; o.push(`<g class="g${g}">`);
      for (let j = 0; j < c; j++) { const x = 2 + j * S + S / 2, y = 2 + i * S + S / 2; o.push(kind === 'egg' ? `<ellipse cx="${x}" cy="${y}" rx="7" ry="8.6" fill="${f}" stroke="${gh ? '#f2495c' : '#12332f'}" stroke-width="1.8" ${gh ? 'stroke-dasharray="3 3"' : ''}/>` : `<circle cx="${x}" cy="${y}" r="7.6" fill="${f}" stroke="${gh ? '#f2495c' : minus ? '#8a9a96' : '#12332f'}" stroke-width="1.8" ${gh ? 'stroke-dasharray="3 3"' : ''}/>${minus ? `<path d="M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10" stroke="#f2495c" stroke-width="2.4"/>` : ''}`); }
      o.push('</g>'); row++;
    }
    return `<svg class="grid" viewBox="0 0 ${WW} ${H}" style="aspect-ratio:${WW}/${H};--ar:${(WW / H).toFixed(3)};--gw:${w || Math.round(WW * 1.5)}px" aria-hidden="true">${o.join('')}</svg>`;
  },
  tip(q) {
    const t = this.trick(q.x, q.y, q.prefer), r = t.split.reduce((s, v) => s + Math.abs(v), 0);
    const head = q.op === 'd' || q.form === 'y' ? `<p>فكّر بالضرب: ${M(`${q.form === 'n' ? q.y : q.x}×؟=${q.c}`)}</p>` : '';
    return { t: 'tip', html: head + (head ? '' : `<ol>${t.steps.map(s => `<li>${s}</li>`).join('')}</ol>`), pic: this.grid({ r, c: t.m, split: t.split }), say: q.op === 'd' ? 'think-mul' : '' };
  },
  why(q, g) {
    const { x, y, c } = q, A = q.ans; let html = '', pic = '', t = 'other', say = '';
    if (q.why) { const r = q.why(g); if (r) return r; }
    if (!q.op) return { t, html: q.tip ? `<p>${q.tip}</p>` : `<p>الجواب ${N(A)}.</p>`, pic: q.pic || '', say: '' };
    if (q.op === 'm' && q.form === 'c') {
      const tk = this.trick(x, y, q.prefer), steps = `<ol>${tk.steps.map(s => `<li>${s}</li>`).join('')}</ol>`, base = this.grid({ r: tk.split.reduce((s, v) => s + Math.abs(v), 0), c: tk.m, split: tk.split });
      const by = (p, m) => { const d = g / m; return Number.isInteger(d) && d !== p && Math.abs(d - p) <= 2 && d > 0 ? d : 0; };
      let d;
      if (g === x + y && g !== c) { t = 'add'; say = 'e-add'; html = `<p>${M(`${x}+${y}=${g}`)} هذا جمع. أما ${M(`${x}×${y}`)} فهو ${CNT(x, W.group, 1)}، في كل مجموعة ${N(y)}.</p>`; pic = this.grid({ r: x, c: y }); }
      else if (c > 9 && g === +String(c).split('').reverse().join('') && g !== c && c % 10) { t = 'turn'; say = 'e-turn'; html = `<p>الرقمان صحيحان، لكن مكانهما انقلب: ${N(c)} وليس ${N(g)}.</p>`; pic = base; }
      else if ((d = by(x, y))) { const k = Math.abs(d - x), less = d < x; t = less ? 'less' : 'more'; say = less ? 'e-less' : 'e-more'; html = `<p>قريب! ${N(g)} هو ${M(`${d}×${y}`)}. نريد ${CNT(x, W.group)}، ${less ? 'فزد' : 'فأنقص'} ${N(k * y)}: ${M(less ? `${g}+${k * y}=${c}` : `${g}-${k * y}=${c}`)}</p>`; pic = less ? this.grid({ r: d, c: y, ghost: k }) : this.grid({ r: d, c: y, extra: k }); }
      else if ((d = by(y, x))) { const k = Math.abs(d - y), less = d < y; t = less ? 'less' : 'more'; say = less ? 'e-less' : 'e-more'; html = `<p>قريب! ${N(g)} هو ${M(`${d}×${x}`)}. نريد ${CNT(y, W.group)}، ${less ? 'فزد' : 'فأنقص'} ${N(k * x)}: ${M(less ? `${g}+${k * x}=${c}` : `${g}-${k * x}=${c}`)}</p>`; pic = less ? this.grid({ r: d, c: x, ghost: k }) : this.grid({ r: d, c: x, extra: k }); }
      else if (Math.abs(g - c) <= 3) { t = 'near'; say = 'e-near'; html = `<p>قريب جدًا! الفرق ${N(Math.abs(g - c))} فقط. جرّب هذا الطريق:</p>${steps}`; pic = base; }
      else { html = `<p>طريق أسهل:</p>${steps}`; pic = base; say = 'e-way'; }
      return { t, html, pic, say };
    }
    // القسمة والعدد الناقص: نتحقق بالضرب
    const o = q.form === 'n' ? y : x, got = g * o;
    if (q.op === 'd' && q.form === 'q' && g === c - x) { t = 'sub'; say = 'e-sub'; html = `<p>${M(`${c}-${x}=${g}`)} هذا طرح. القسمة تسأل: كم ${N(x)} في ${N(c)}؟</p>`; }
    else if (got && got < c) { t = 'less'; say = 'e-dless'; html = `<p>تحقق بالضرب: ${M(`${o}×${g}=${got}`)}، ونريد ${N(c)}. بقي ${N(c - got)}${(c - got) % o === 0 ? `، أي ${CNT((c - got) / o, W.group, 1)} من ${N(o)}` : ''}.</p>`; }
    else { t = 'more'; say = 'e-dmore'; html = `<p>تحقق بالضرب: ${M(`${o}×${g}=${got}`)}، وهذا أكثر من ${N(c)}. جرّب عددًا أصغر.</p>`; }
    pic = got && got <= 144 && g <= 14 ? (g < A ? this.grid({ r: g, c: o, ghost: A - g }) : this.grid({ r: g, c: o, extra: g - A })) : this.grid({ r: A, c: o });
    return { t, html, pic, say };
  },
};
