/* ===== جزر الأبطال: الأصفار، ضرب الأعداد الكبيرة، الباقي، القسمة الطويلة، أسرار الأعداد، ألغاز بخطوتين =====
   SKILL[الجزيرة]()   سؤال عشوائي من مهارتها: للمعركة واختبار الإتقان والمراجعة. HARDBOOK محطاتها. */
const fr_ = (parts, ans, o) => MIND.free(parts, ans, o), dig = n => String(n).split('').map(Number);
const clickB = (f, sel, fn) => f.s.promise(res => f.s.on(f.view, 'click', e => { const b = e.target.closest(sel); if (b && !b.disabled) fn(b, res); }));
Object.assign(SC, {
  /* يخبئ الأصفار في الجيب، ويضرب، ثم يعيدها */
  async zeros(f, a) {
    const { x, y } = a, c = x * y, zx = /0*$/.exec(String(x))[0].length, zy = /0*$/.exec(String(y))[0].length, z = zx + zy, p = x / 10 ** zx, q = y / 10 ** zy, tok = (n, k) => `<span class="zt" dir="ltr"><b>${N(n / 10 ** k)}</b>${Array(k).fill(`<button class="z0">${N(0)}</button>`).join('')}</span>`;
    if (a.id) f.talk(a.id); else f.talk('خبّئ الأصفار أولًا'); f.view.innerHTML = `<div class="qcard"><div class="eq zq" dir="${NUM.west ? 'ltr' : 'rtl'}">${tok(x, zx)}<i>×</i>${tok(y, zy)}</div></div><div class="pocket"><span></span><small>الجيب</small></div>`; f.deck.innerHTML = '<p class="c dim">المس كل صفر ليدخل الجيب</p>'; let k = 0;
    await clickB(f, '.z0', (b, res) => { b.disabled = true; b.classList.add('gone'); k++; SFX.pop(); $('.pocket span', f.view).textContent = N('0'.repeat(k)); if (k === z) res(); }); await f.s.wait(300);
    const pk = $('.pocket', f.view); await f.q(fr_([p, '×', q, '=', null], p * q, { tip: M(`${p}×${q}=${p * q}`) }), { keep: 1 }); $('.qcard', f.view).innerHTML = EQ([x, '×', y, '=', null]); pk.classList.add('hot');
    await f.pick([...new Set([p * q, p * q * 10, p * q * 100, p * q * 1000])], v => v === c, { why: `في الجيب ${CNT(z, ['صفر', 'صفران', 'صفرين', 'أصفار', 'صفرًا', 1], 1)}: ضعها بجانب ${N(p * q)}.` }); await f.done(M(`${x}×${y}=${c}`));
  },
  async zdiv(f, a) {
    const { c, n } = a, both = n % 10 === 0, p = c / 10, m = both ? n / 10 : n, A = c / n; if (a.id) f.talk(a.id); else f.talk(both ? 'صفر هنا وصفر هناك: يختفيان معًا' : 'خبّئ الصفر');
    f.view.innerHTML = `<div class="qcard"><div class="eq zq" dir="${NUM.west ? 'ltr' : 'rtl'}"><span class="zt" dir="ltr"><b>${N(p)}</b><button class="z0">${N(0)}</button></span><i>÷</i><span class="zt" dir="ltr"><b>${N(m)}</b>${both ? `<button class="z0">${N(0)}</button>` : ''}</span></div></div>`; f.deck.innerHTML = '<p class="c dim">المس الصفر</p>'; let k = 0;
    await clickB(f, '.z0', (b, res) => { b.disabled = true; b.classList.add('gone'); SFX.pop(); if (++k === (both ? 2 : 1)) res(); }); await f.s.wait(250); await f.q(fr_([p, '÷', m, '=', null], p / m, { tip: M(`${m}×${p / m}=${p}`) }), { keep: 1 });
    if (!both) { $('.qcard', f.view).innerHTML = EQ([c, '÷', n, '=', null]); await f.pick([p / m, A, A * 10], v => v === A, { why: 'أعد الصفر الذي خبأته.' }); } await f.done(M(`${c}÷${n}=${A}`));
  },
  /* نموذج المساحة: العشرات والآحاد */
  async area(f, a) {
    const { x, y } = a, sp = n => n < 20 && n > 10 ? [10, n - 10] : n > 10 ? [n - n % 10, n % 10].filter(Boolean) : [n], X = sp(x), Y = sp(y), cw = v => v >= 10 ? 1.9 : 1, cells = [];
    if (a.id) f.talk(a.id); else f.talk(`قُصّ ${N(x)}${Y.length > 1 ? ` و ${N(y)}` : ''} إلى عشرات وآحاد`); f.view.innerHTML = `<div class="qcard sm2">${EQ([x, '×', y, '=', null])}</div><div class="area" style="grid-template-columns:auto ${X.map(v => cw(v) + 'fr').join(' ')}"><span></span>${X.map(v => `<b class="ax">${N(v)}</b>`).join('')}${Y.map((w, j) => `<b class="ay">${N(w)}</b>${X.map((v, i) => { cells.push([v, w]); return `<div class="cell c${(i + j * 2) % 4}" style="min-height:${Y.length > 1 ? 62 : 92}px" data-i="${cells.length - 1}">${M(`${v}×${w}`)}</div>`; }).join('')}`).join('')}</div>`; const S = [];
    for (let i = 0; i < cells.length; i++) { const [v, w] = cells[i], h = $(`.cell[data-i="${i}"]`, f.view); h.classList.add('now'); await f.q(fr_([v, '×', w, '=', null], v * w, { tip: v >= 10 && v % 10 === 0 ? `${M(`${v / 10}×${w}=${v / 10 * w}`)} ثم أعد الصفر.` : M(`${v}×${w}=${v * w}`) }), { keep: 1 }); h.classList.remove('now'); h.classList.add('ok'); h.innerHTML = `<b>${N(v * w)}</b>`; S.push(v * w); }
    await f.q(fr_(S.flatMap((v, i) => i ? ['+', v] : [v]).concat('=', null), x * y, { tip: M(S.join('+') + '=' + x * y) }), { keep: 1, top: 'اجمع القطع' }); await f.done(M(`${x}×${y}=${x * y}`));
  },
  /* الضرب العمودي مع الحمل */
  colHtml(x, y, o = {}) { const w = String(x * y).length, pad = n => { const d = dig(n); return Array(w - d.length).fill('').concat(d); }, res = o.res || []; return `<div class="col" dir="ltr" style="--w:${w + 1}"><i></i>${Array.from({ length: w }, (_, i) => `<small>${o.carry && o.carry[w - 1 - i] ? N(o.carry[w - 1 - i]) : ''}</small>`).join('')}<i></i>${pad(x).map((d, i) => `<b class="${o.on === w - 1 - i ? 'on' : ''}">${d === '' ? '' : N(d)}</b>`).join('')}<i>×</i>${pad(y).map((d, i) => `<b class="${i === w - 1 ? 'on2' : ''}">${d === '' ? '' : N(d)}</b>`).join('')}<hr>${o.lines || ''}<i></i>${Array.from({ length: w }, (_, i) => { const v = res[w - 1 - i]; return `<b class="r">${v == null ? '' : N(v)}</b>`; }).join('')}</div>`; },
  async column(f, a) {
    const { x, y } = a, D = dig(x).reverse(), res = [], carry = []; let c = 0; if (a.id) f.talk(a.id); else f.talk('ابدأ بالآحاد');
    const PL = ['الآحاد', 'العشرات', 'المئات', 'الألوف']; f.view.innerHTML = '<div class="colb"></div><div class="qcard sm2"></div>'; const B = $('.colb', f.view);
    for (let i = 0; i < D.length; i++) {
      B.innerHTML = SC.colHtml(x, y, { res, carry, on: i }); const v = D[i] * y + c; await f.q(fr_(c ? [y, '×', D[i], '+', c, '=', null] : [y, '×', D[i], '=', null], v, { tip: c ? `${M(`${y}×${D[i]}=${y * D[i]}`)}، ثم زد المحمول ${N(c)}.` : M(`${y}×${D[i]}=${v}`) }), { keep: 1, top: PL[i] });
      const last = i === D.length - 1; if (last) { dig(v).reverse().forEach((d, j) => res[i + j] = d); c = 0; } else { res[i] = v % 10; c = Math.floor(v / 10); if (c) carry[i + 1] = c; } B.innerHTML = SC.colHtml(x, y, { res, carry }); SFX.pop(); if (c) { const r = B.getBoundingClientRect(); FX.text([r.left + r.width / 2, r.top - 6], `احمل ${N(c)}`, '#ffcf3a', 26); } await f.s.wait(350);
    }
    await f.done(M(`${x}×${y}=${x * y}`));
  },
  async column2(f, a) {
    const { x, y } = a, o = y % 10, t = y - o, L = [], h = () => `<div class="lines" dir="ltr"><p>${N(x)}</p><p><i>×</i> ${N(y)}</p><hr>${L.map((v, i) => `<p class="${i > 1 ? 'tot' : ''}">${i === 1 ? '<i>+</i> ' : ''}${N(v)}</p>${i === 1 ? '<hr>' : ''}`).join('')}</div>`;
    if (a.id) f.talk(a.id); else f.talk(`${N(y)} هي ${N(t)} و ${N(o)}: سطران ثم اجمع`); f.view.innerHTML = '<div class="colb"></div><div class="qcard sm2"></div>'; const B = $('.colb', f.view); B.innerHTML = h();
    for (const [p, v, tip] of [[[x, '×', o, '=', null], x * o, `${M(`${x - x % 10}×${o}=${(x - x % 10) * o}`)} و ${M(`${x % 10}×${o}=${x % 10 * o}`)}`], [[x, '×', t, '=', null], x * t, `${M(`${x}×${t / 10}=${x * t / 10}`)}، ثم ضع الصفر.`], [[x * o, '+', x * t, '=', null], x * y, M(`${x * o}+${x * t}=${x * y}`)]]) { await f.q(fr_(p, v, { tip }), { keep: 1 }); L.push(v); B.innerHTML = h(); SFX.pop(); }
    await f.done(M(`${x}×${y}=${x * y}`));
  },
  /* الباقي */
  async remain(f, a) {
    const { c, n } = a, q = Math.floor(c / n), r = c % n, fr = rint(0, 4); await SC.pack(f, { c, n, id: a.id, fr }); $('.boxes', f.view).insertAdjacentHTML('beforebegin', `<div class="pile left">${Array.from({ length: r }, () => ART.fruit(fr)).join('')}</div>`);
    await f.q(fr_([c, '÷', n, '=', null], q, { near: [q + 1, q - 1], tip: `${M(`${n}×${q}=${n * q}`)}، و ${M(`${n}×${q + 1}=${n * q + n}`)} أكثر من ${N(c)}.` }), { keep: 1, top: 'كم صندوقًا امتلأ؟' }); await f.q(fr_([c, '÷', n, '=', q, 'والباقي', null], r, { tip: M(`${c}-${n * q}=${r}`) }), { keep: 1, top: 'كم بقي؟' }); await f.done(`${M(`${c}÷${n}=${q}`)} والباقي ${N(r)}`);
  },
  async near(f, a) {
    const { c, n } = a, q = Math.floor(c / n); if (a.id) f.talk(a.id); else f.talk(`أقرب ناتج في جدول ${N(n)} لا يزيد على ${N(c)}`); f.view.innerHTML = `<div class="qcard">${EQ([c, '÷', n])}</div><div class="strip mark">${[q - 1, q, q + 1, q + 2].filter(v => v > 0).map(v => `<b>${N(v * n)}</b>`).join('')}</div>`;
    await f.pick([q - 1, q, q + 1].filter(v => v > 0).map(v => v * n), v => v === q * n, { why: `نريد أكبر ناتج لا يزيد على ${N(c)}.` }); await f.q(fr_([c, '−', q * n, '=', null], c - q * n, { tip: `من ${N(q * n)} إلى ${N(c)} كم خطوة؟` }), { keep: 1, top: `${M(`${n}×${q}=${q * n}`)}، والباقي:` }); await f.done(`${M(`${c}÷${n}=${q}`)} والباقي ${N(c - q * n)}`);
  },
  /* القسمة الطويلة: اقسم، اضرب، اطرح، أنزل */
  async longdiv(f, a) {
    const { c, n } = a, D = dig(c), w = D.length, Q = [], rows = []; let cur = 0, i = 0; if (a.id) f.talk(a.id); else f.talk('اقسم، ثم اضرب، ثم اطرح، ثم أنزل');
    f.view.innerHTML = '<div class="ldb"></div><div class="qcard sm2"></div>'; const B = $('.ldb', f.view), cells = (v, end, cl = '') => { const s = dig(v), o = Array(w).fill(''); s.forEach((d, j) => o[end - s.length + 1 + j] = d); return o.map(d => `<b class="${cl}">${d === '' ? '' : N(d)}</b>`).join(''); };
    const draw = on => { B.innerHTML = `<div class="ld" dir="ltr" style="--w:${w}"><i></i>${Array.from({ length: w }, (_, j) => `<b class="q">${Q[j] == null ? '' : N(Q[j])}</b>`).join('')}<i class="dv">${N(n)}</i>${D.map((d, j) => `<b class="top d${j ? '' : ' f'} ${j === on ? 'on' : ''}">${N(d)}</b>`).join('')}${rows.map(r => `<i>${r.m ? '−' : ''}</i>${cells(r.v, r.e, r.m ? 'mn' : 'df')}`).join('')}</div>`; B.scrollTop = 999; };
    while (i < w && cur * 10 + D[i] < n) { cur = cur * 10 + D[i]; i++; } draw(i);
    for (; i < w; i++) {
      cur = cur * 10 + D[i]; const q = Math.floor(cur / n), m = q * n, r = cur - m; draw(i); await f.q(fr_([cur, '÷', n, '=', null], q, { near: [q + 1, q - 1], tip: q ? `${M(`${n}×${q}=${m}`)}، و ${M(`${n}×${q + 1}=${m + n}`)} كبير.` : `${N(cur)} أصغر من ${N(n)}، فاكتب ${N(0)}.` }), { keep: 1, top: `كم مرة ${N(n)} في ${N(cur)}؟` }); Q[i] = q; draw(i); SFX.pop();
      if (q) { await f.q(fr_([q, '×', n, '=', null], m, { tip: M(`${q}×${n}=${m}`) }), { keep: 1, top: 'اضرب' }); rows.push({ v: m, e: i, m: 1 }); draw(i); }
      if (m !== cur || i === w - 1) { if (q) await f.q(fr_([cur, '−', m, '=', null], r, { tip: M(`${cur}-${m}=${r}`) }), { keep: 1, top: 'اطرح' }); }
      cur = r; if (i < w - 1) { rows.push({ v: r * 10 + D[i + 1], e: i + 1 }); draw(i + 1); SFX.swish(); { const r = B.getBoundingClientRect(); FX.text([r.left + r.width / 2, r.top - 6], `أنزل ${N(D[i + 1])}`, '#ffcf3a', 26); } await f.s.wait(450); } else { rows.push({ v: r, e: i }); draw(-1); }
    }
    const A = Math.floor(c / n); await f.done(cur ? `${M(`${c}÷${n}=${A}`)} والباقي ${N(cur)}` : M(`${c}÷${n}=${A}`)); if (a.check) { f.talk(a.check === 1 ? 'hd-3' : 'تحقق بالضرب'); await f.q(fr_([A, '×', n, cur ? '+' : '', ...(cur ? [cur] : []), '=', null].filter(x => x !== ''), c, { tip: `يجب أن نعود إلى ${N(c)}.` }), { keep: 1, mode: 'pick', list: [...new Set([c, c + n, c - n, c + 10])].sort((p, q) => p - q) }); }
  },
  /* العوامل: كل مستطيل يصنعه العدد */
  async factors(f, a) {
    const n = a.n, all = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) all.push(i); if (a.id) f.talk(a.id); else f.talk(`ما المستطيلات التي يصنعها ${N(n)}؟`); const got = new Set();
    f.view.innerHTML = `<div class="bign">${N(n)}</div><div class="rects"></div><p class="note"></p>`; const top = Math.min(n, 12); f.deck.innerHTML = `<div class="chips ce">${Array.from({ length: top }, (_, i) => `<button class="chip" data-i="${i + 1}">${N(i + 1)}</button>`).join('')}</div>`; let miss = 0;
    await f.s.promise(res => f.s.on(f.deck, 'click', e => {
      const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; const v = +b.dataset.i, note = $('.note', f.view); if (n % v) { miss++; SFX.no(); b.disabled = true; note.innerHTML = `${N(v)} لا يصلح: يبقى ${N(n % v)}.`; return; }
      const lo = Math.min(v, n / v), hi = n / v === lo ? v : Math.max(v, n / v); b.classList.add('on'); if (got.has(lo)) { note.innerHTML = `${M(`${lo}×${hi}=${n}`)} وجدته من قبل.`; return; } got.add(lo); $$('.chip', f.deck).forEach(x => { if (+x.dataset.i === lo || +x.dataset.i === hi) x.classList.add('on'); }); SFX.ok(); tally(true); FX.burst(b, 10);
      $('.rects', f.view).insertAdjacentHTML('beforeend', `<figure>${MIND.grid({ r: lo, c: hi, split: [lo] })}<figcaption>${M(`${lo}×${hi}`)}</figcaption></figure>`); note.innerHTML = all.length - got.size ? `بقي ${CNT(all.length - got.size, ['مستطيل', 'مستطيلان', 'مستطيلين', 'مستطيلات', 'مستطيلًا', 1], 1)}` : 'وجدتها كلها!'; if (got.size === all.length) res();
    })); f.total += all.length; f.right += Math.max(0, all.length - Math.floor(miss / 2)); const F = [...new Set(all.flatMap(i => [i, n / i]))].sort((x, y) => x - y); $('.note', f.view).innerHTML = `عوامل ${N(n)}: ${F.map(N).join('، ')}`; await f.next();
  },
  /* غربال الأعداد الأولية */
  async sieve(f, a) {
    f.talk(a.id); const P0 = [2, 3, 5, 7]; f.view.innerHTML = `<div class="sieve">${Array.from({ length: 49 }, (_, i) => `<b data-n="${i + 2}">${N(i + 2)}</b>`).join('')}</div>`;
    for (const p of P0) { f.deck.innerHTML = `<div class="row ce">${UI.btn(`احذف مضاعفات ${N(p)}`, 'x', { c: 'lava' })}</div>`; await f.s.promise(res => f.s.on(f.deck, 'click', e => { if (e.target.closest('button')) res(); })); $(`[data-n="${p}"]`, f.view).classList.add('pr'); f.deck.innerHTML = ''; for (let m = p * 2; m <= 50; m += p) { const b = $(`[data-n="${m}"]`, f.view); if (!b.classList.contains('no')) { b.classList.add('no'); SFX.tick(); await f.s.wait(45); } } }
    $$('.sieve b:not(.no)', f.view).forEach(b => b.classList.add('pr')); f.talk('الأعداد الباقية كلها أولية'); await f.next();
  },
  async square(f, a) { const n = a.n; if (a.id) f.talk(a.id); else f.talk(`مربع ضلعه ${N(n)}`); f.view.innerHTML = `<div class="qcard"></div><div class="pic">${MIND.grid({ r: n, c: n, split: Array.from({ length: Math.min(n, 4) }, (_, i) => i < 3 ? 1 : n - 3) })}</div>`; const k = KEY(n, n); await f.q(MIND.q(k, 'm', 'c'), { keep: 1 }); },
  /* ينقسم أم لا ينقسم؟ */
  async divis(f, a) {
    if (a.id) f.talk(a.id); else f.hush(); const RL = { 2: 'آخر رقم زوجي', 5: `آخر رقم ${N(0)} أو ${N(5)}`, 10: `آخر رقم ${N(0)}`, 3: `مجموع الأرقام من جدول ${N(3)}`, 9: `مجموع الأرقام من جدول ${N(9)}` };
    for (const v of a.list) { f.view.innerHTML = `<div class="qcard"><div class="qtop">هل ينقسم على ${N(a.n)}؟</div><div class="bign2" dir="ltr">${N(v)}</div></div><p class="note">${RL[a.n]}</p>`; await f.pick([true, false], z => z === (v % a.n === 0), { html: z => z ? `${ART.ic('check')} نعم` : `${ART.ic('close')} لا`, cls: 'txt', quick: 1, why: v % a.n ? `${N(v)} لا ينقسم: ${RL[a.n]}؟ لا.` : `${N(v)} ينقسم: ${M(`${v}÷${a.n}=${v / a.n}`)}` }); }
  },
  /* ترتيب العمليات: المس العملية التي نبدأ بها */
  opsOk(t) {
    let a = 0, b = t.length; const o = t.lastIndexOf('('); if (o >= 0) { a = o + 1; b = t.indexOf(')', o); } const ix = []; for (let i = a; i < b; i++) if ('×÷+−'.includes(t[i]) && typeof t[i] === 'string') ix.push(i); const hi = ix.filter(i => '×÷'.includes(t[i]));
    if (!hi.length) return ix.slice(0, 1); return hi.filter(i => !hi.includes(i - 2));
  },
  calc: (x, o, y) => o === '×' ? x * y : o === '÷' ? x / y : o === '+' ? x + y : x - y,
  evalT(t) { t = t.slice(); while (t.length > 1) { const i = SC.opsOk(t)[0]; t.splice(i - 1, 3, SC.calc(t[i - 1], t[i], t[i + 1])); const o = t.indexOf('('); for (let j = 0; j < t.length; j++) if (t[j] === '(' && t[j + 2] === ')') t.splice(j, 3, t[j + 1]); } return t[0]; },
  async order(f, a) {
    let t = a.t.slice(); if (a.id) f.talk(a.id); else f.talk('المس العملية التي نبدأ بها'); f.view.innerHTML = '<div class="qcard"></div><div class="ohist"></div>'; const H = $('.ohist', f.view);
    while (t.length > 1) {
      const ok = SC.opsOk(t), C = $('.qcard', f.view); C.innerHTML = `<div class="eq oq" dir="${NUM.west ? 'ltr' : 'rtl'}">${t.map((x, i) => typeof x === 'number' ? `<b class="n">${N(x)}</b>` : '()'.includes(x) ? `<i class="pr">${x}</i>` : `<button class="op" data-i="${i}">${x}</button>`).join('')}</div>`; f.deck.innerHTML = '<p class="c dim whyo">المس × أو ÷ أو + أو −</p>'; let first = true; let at = 0;
      if ($$('.op', C).length === 1) at = +$('.op', C).dataset.i; else await clickB(f, '.op', (b, res) => { const i = +b.dataset.i; if (!ok.includes(i)) { if (first) { first = false; f.total++; tally(false); f.combo = 0; } SFX.no(); b.classList.add('shk'); setTimeout(() => b.classList.remove('shk'), 400); $('.whyo', f.deck).textContent = t.includes('(') ? 'ما بين القوسين أولًا.' : 'الضرب والقسمة قبل الجمع والطرح.'; return; } if (first) { f.total++; f.right++; tally(true); } SFX.pop(); at = i; res(); });
      const [x, o, y] = [t[at - 1], t[at], t[at + 1]], v = SC.calc(x, o, y); H.insertAdjacentHTML('beforeend', `<p>${M(t.join(''))}</p>`); await f.q(fr_([x, o, y, '=', null], v, { tip: M(`${x}${o}${y}=${v}`), ...(ALLK.includes(KEY(x, y)) && o === '×' ? { k: KEY(x, y), op: 'm', form: 'c', x, y, c: v } : {}) }), { keep: 1 }); t.splice(at - 1, 3, v); for (let j = 0; j < t.length; j++) if (t[j] === '(' && t[j + 2] === ')') t.splice(j, 3, t[j + 1]);
    }
    await f.done(M(a.t.join('') + '=' + t[0]));
  },
  /* حكاية بخطوتين */
  async two(f, a) {
    const z = a.z || TWO.make(a.i); if (a.id) f.talk(a.id); else f.hush(); f.view.innerHTML = `<div class="tale"><p>${z.text}</p></div><div class="qcard sm2" hidden></div>`; await f.pick(mixup([z.s1[0], z.s1[1]]), v => v === z.s1[0], { html: v => v, cls: 'txt col', why: 'فكّر: ماذا تحتاج قبل الجواب؟' }); $('.qcard', f.view).hidden = false;
    await f.q(fr_(z.p1, z.a1, { tip: M(z.p1.map(x => x === null ? z.a1 : x).join('')) }), { keep: 1, top: z.s1[0] }); await f.q(fr_(z.p2, z.a2, { tip: M(z.p2.map(x => x === null ? z.a2 : x).join('')) }), { keep: 1, top: z.last }); await f.done(`<b class="unit">${C_(z.a2, z.unit, 1)}</b>`);
  },
  /* حكايات الباقي: نتركه، أو نحتاج واحدًا زيادة، أو نسأل عنه */
  async rstory(f, a) {
    const z = RST.make(a.i); if (a.id) f.talk(a.id); else f.hush(); f.view.innerHTML = `<div class="tale"><p>${z.text}</p></div><div class="qcard sm2">${EQ([z.c, '÷', z.n, '=', z.q, 'والباقي', z.r])}</div>`; await f.pick([...new Set([z.q, z.q + 1, z.r])], v => v === z.ans, { why: z.why }); await f.done(`<b class="unit">${C_(z.ans, z.unit, 1)}</b>`);
  },
});
const RST = { make(i = rint(0, 2)) { const n = rint(3, 8), q = rint(3, 9), r = rint(1, n - 1) === q ? 1 : rint(1, n - 1), rr = r === q || r === q + 1 ? 1 : r, c = n * q + rr, b = { c, n, q, r: rr }; return [
  { ...b, text: `يملأ الحارس صناديق البيض، في كل صندوق ${C_(n, W.egg, 1)}. عنده ${C_(c, W.egg, 1)}. كم صندوقًا يمتلئ كاملًا؟`, ans: q, unit: W.box, why: 'نريد الصناديق الممتلئة فقط، فنترك الباقي.' },
  { ...b, text: `يذهب ${C_(c, W.kid)} إلى المحمية بالسيارات، في كل سيارة ${C_(n, W.kid, 1)}. كم سيارة يحتاجون؟`, ans: q + 1, unit: W.car, why: `بعد ${C_(q, W.car)} يبقى ${C_(rr, W.kid, 1)}، ولهم سيارة أخرى.` },
  { ...b, text: `وزّع سلحوف ${C_(c, W.date)} على ${C_(n, W.kid)} بالتساوي. كم تمرة بقيت معه؟`, ans: rr, unit: W.date, why: 'السؤال عما بقي، وهو الباقي.' }][i % 3]; } };
/* حكايات بخطوتين. s1: [السؤال الأول الصحيح، سؤال آخر لا ينفع أولًا] */
const TWO = {
  L: [
    () => { const a = rint(3, 7), b = rint(4, 9), d = rint(3, 9); return { text: `اشترى سلحوف ${C_(a, W.pack)}، في كل علبة ${C_(b, W.pen, 1)}، ثم أعطى ليثًا ${C_(d, W.pen)}. كم قلمًا بقي معه؟`, s1: ['كم قلمًا اشترى؟', 'كم علبة بقيت؟'], p1: [a, '×', b, '=', null], a1: a * b, p2: [a * b, '−', d, '=', null], a2: a * b - d, last: 'كم بقي؟', unit: W.pen }; },
    () => { const a = rint(3, 8), q = rint(4, 9), d = rint(2, 3); return { text: `وزّع الحارس ${C_(a * q, W.egg)} على ${C_(a, W.nest)} بالتساوي، ثم فقست ${C_(d, W.egg, 1)} في كل عش. كم بيضة بقيت في كل عش؟`, s1: ['كم بيضة وضع في كل عش؟', 'كم عشًا بقي؟'], p1: [a * q, '÷', a, '=', null], a1: q, p2: [q, '−', d, '=', null], a2: q - d, last: 'كم بقي في كل عش؟', unit: W.egg }; },
    () => { const a = rint(3, 6), b = rint(6, 9), t = Math.ceil((a * b + 4) / 10) * 10; return { text: `ثمن تذكرة المحمية ${C_(b, W.riyal, 1)}. اشترى راشد ${C_(a, ['تذكرة', 'تذكرتان', 'تذكرتين', 'تذاكر', 'تذكرة'])}، ودفع ${C_(t, W.riyal)}. كم ريالًا يعود إليه؟`, s1: ['كم ثمن التذاكر كلها؟', 'كم تذكرة بقيت؟'], p1: [a, '×', b, '=', null], a1: a * b, p2: [t, '−', a * b, '=', null], a2: t - a * b, last: 'كم يعود إليه؟', unit: W.riyal }; },
    () => { const a = rint(5, 9), b = rint(4, 7), d = rint(11, 19); return { text: `قرأ ليث ${C_(a, W.page)} كل يوم مدة ${C_(b, W.day)}، وبقي من الكتاب ${C_(d, W.page, 1)}. كم صفحة في الكتاب؟`, s1: ['كم صفحة قرأ؟', 'كم يومًا بقي؟'], p1: [a, '×', b, '=', null], a1: a * b, p2: [a * b, '+', d, '=', null], a2: a * b + d, last: 'كم صفحة في الكتاب كله؟', unit: W.page }; },
    () => { const n = rint(4, 9), q = rint(3, 8), c = n * q, a = rint(Math.ceil(c / 3), Math.floor(c * 2 / 3)); return { text: `جمعت نورة ${C_(a, W.shell)}، وجمع سعد ${C_(c - a, W.shell)}، ثم وضعا الصدفات في ${C_(n, W.bag)} بالتساوي. كم صدفة في كل كيس؟`, s1: ['كم صدفة معهما معًا؟', 'كم كيسًا لكل واحد؟'], p1: [a, '+', c - a, '=', null], a1: c, p2: [c, '÷', n, '=', null], a2: q, last: 'كم في كل كيس؟', unit: W.shell }; },
    () => { const a = rint(6, 9), b = rint(4, 6), e = rint(3, 9); return { text: `في الحافلة ${C_(a, W.row, 1)}، في كل صف ${C_(b, W.seat, 1)}. جلس ${C_(a * b - e, W.kid)}. كم مقعدًا فارغًا؟`, s1: ['كم مقعدًا في الحافلة؟', 'كم صفًا فارغًا؟'], p1: [a, '×', b, '=', null], a1: a * b, p2: [a * b, '−', a * b - e, '=', null], a2: e, last: 'كم مقعدًا فارغًا؟', unit: W.seat }; },
    () => { const a = rint(3, 5), b = rint(2, 3), d = rint(4, 9); return { text: `يأكل الديناصور ${C_(a, W.fruit)} في الوجبة، وله ${C_(b, ['وجبة', 'وجبتان', 'وجبتين', 'وجبات', 'وجبة'], 1)} في اليوم. كم ثمرة يأكل في ${C_(d, W.day)}؟`, s1: ['كم ثمرة يأكل في اليوم؟', 'كم وجبة بقيت؟'], p1: [a, '×', b, '=', null], a1: a * b, p2: [a * b, '×', d, '=', null], a2: a * b * d, last: `كم ثمرة في ${C_(d, W.day)}؟`, unit: W.fruit }; },
    () => { const n = rint(3, 8), p = rint(4, 9), k = rint(2, 6); return { text: `ثمن ${C_(n, W.ball)} ${C_(n * p, W.riyal, 1)}. كم ريالًا ثمن ${C_(k === n ? k + 1 : k, W.ball)} من النوع نفسه؟`, s1: ['كم ثمن الكرة الواحدة؟', 'كم كرة بقيت؟'], p1: [n * p, '÷', n, '=', null], a1: p, p2: [k === n ? k + 1 : k, '×', p, '=', null], a2: (k === n ? k + 1 : k) * p, last: 'والآن الثمن المطلوب:', unit: W.riyal }; },
  ], bag: [], make(i) { if (i == null) { if (!this.bag.length) this.bag = mixup(this.L.map((_, j) => j)); i = this.bag.pop(); } return this.L[i % this.L.length](); },
};
const ORDQ = () => { const a = rint(2, 9), b = rint(2, 9), c = rint(2, 9), d = rint(2, 6); return pick([() => [a, '+', b, '×', c], () => [b * c + a, '−', b, '×', c], () => [a, '+', b * c, '÷', b], () => [a + 12, '−', b * c, '÷', c], () => ['(', a, '+', b, ')', '×', d], () => ['(', a + b, '−', b, ')', '×', c], () => [a, '×', b, '+', c, '×', d]])(); };
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
/* سؤال عشوائي من كل مهارة */
const SKILL = {
  a: () => { const x = rint(2, 9), y = rint(2, 9); return pick([() => fr_([x * 10, '×', y, '=', null], x * y * 10, { tip: `${M(`${x}×${y}=${x * y}`)} ثم أعد الصفر.` }), () => fr_([x * 10, '×', y * 10, '=', null], x * y * 100, { tip: `${M(`${x}×${y}=${x * y}`)} ثم أعد الصفرين.` }), () => fr_([x * y * 10, '÷', x, '=', null], y * 10, { tip: `${M(`${x * y}÷${x}=${y}`)} ثم أعد الصفر.` }), () => fr_([x * y * 10, '÷', x * 10, '=', null], y, { tip: `احذف صفرًا من كل عدد: ${M(`${x * y}÷${x}=${y}`)}` })])(); },
  b: () => { const x = rint(12, 49), y = rint(3, 9), t = x - x % 10; return x % 10 ? fr_([x, '×', y, '=', null], x * y, { slow: 1, tip: `${M(`${t}×${y}=${t * y}`)} و ${M(`${x % 10}×${y}=${x % 10 * y}`)}، ثم اجمع.` }) : SKILL.b(); },
  b2: () => { const x = rint(12, 35), y = rint(11, 25); return x % 10 && y % 10 ? fr_([x, '×', y, '=', null], x * y, { slow: 2, tip: `${M(`${x}×${y % 10}=${x * (y % 10)}`)} و ${M(`${x}×${y - y % 10}=${x * (y - y % 10)}`)}، ثم اجمع.` }) : SKILL.b2(); },
  c: () => { const n = rint(3, 9), q = rint(2, 9), r = rint(1, n - 1), c = n * q + r; return R() < .5 ? fr_([c, '÷', n, '=', null, 'والباقي', r], q, { near: [q + 1, q - 1], tip: `${M(`${n}×${q}=${n * q}`)}` }) : fr_([c, '÷', n, '=', q, 'والباقي', null], r, { tip: M(`${c}-${n * q}=${r}`) }); },
  d: () => { const n = rint(3, 8), q = R() < .6 ? rint(12, 29) : rint(104, 160), c = n * q; return fr_([c, '÷', n, '=', null], q, { slow: 2, tip: `تحقق: ${M(`${q}×${n}=${c}`)}` }); },
  e: () => pick([() => { const n = pick([12, 18, 24, 36, 48, 28, 32, 45, 60]), F = []; for (let i = 2; i <= 9; i++) if (n % i === 0 && n / i < 13) F.push(i); const x = pick(F); return fr_([x, '×', null, '=', n], n / x, { tip: M(`${n}÷${x}=${n / x}`) }); }, () => { const n = rint(5, 12); return MIND.q(KEY(n, n), 'm', 'c'); }, () => { const p = pick(PRIMES.slice(3)), L = mixup([9, 15, 21, 25, 27, 33, 35, 39, 45, 49]).slice(0, 3); return fr_(null, p, { mode: 'pick', list: mixup([p, ...L]), html: '<p class="qtxt">أي عدد أولي؟</p>', tip: `${N(p)} لا ينقسم إلا على ${N(1)} وعلى نفسه.` }); }, () => { const d = pick([3, 5, 9, 2, 10]), g = d * rint(11, 30); return fr_(null, g, { mode: 'pick', list: mixup([g, ...[1, -1, d === 2 ? 3 : 2].map(z => g + z)]), html: `<p class="qtxt">أي عدد ينقسم على ${N(d)}؟</p>`, tip: `${M(`${g}÷${d}=${g / d}`)}` }); }])(),
  f: () => { if (R() < .5) { const t = ORDQ(), A = SC.evalT(t); return fr_([...t, '=', null], A, { slow: 1, tip: t.includes('(') ? 'ما بين القوسين أولًا.' : 'الضرب والقسمة أولًا، ثم الجمع والطرح.' }); } const z = TWO.make(); return fr_(null, z.a2, { slow: 2, html: `<p class="qtxt sm3">${z.text}</p><div class="eq"><b class="slot" data-slot>؟</b></div>`, tip: `${z.s1[0]} ${M(z.p1.map(x => x === null ? z.a1 : x).join(''))} ثم ${M(z.p2.map(x => x === null ? z.a2 : x).join(''))}` }); },
};
const hq = (id, n, o = {}) => ['quiz', { list: () => Array.from({ length: n }, () => SKILL[id]()), ...o }];
const HB = (name, L, o = {}) => ({ name, ...o, play: f => LESSON.steps(f, typeof L === 'function' ? L() : L) }), HBOSS = (id, look, gen, o = {}) => ({ name: 'معركة نسّاي', scratch: o.scratch, play: f => BOSS.play(f, { look, hp: o.hp || 16, lim: o.lim || 14000, qs: gen }) });
const HARDBOOK = {
  a: [
    HB('صفر واحد', [['talk', { id: 'ha-1', pic: () => `<div class="qcard">${EQ([30, '×', 4])}</div>` }], ['zeros', { x: 30, y: 4, id: 'ha-2' }], ['zeros', { x: 60, y: 7 }], ['zeros', { x: 8, y: 50 }], ['zeros', { x: 300, y: 3 }], ['quiz', { list: () => [[40, 6], [7, 80], [90, 3]].map(([x, y]) => fr_([x, '×', y, '=', null], x * y, { tip: 'خبّئ الصفر، واضرب، ثم أعده.' })) }]]),
    HB('صفران', [['zeros', { x: 20, y: 30, id: 'ha-3' }], ['zeros', { x: 40, y: 50 }], ['zeros', { x: 70, y: 80 }], ['quiz', { list: () => [[30, 30], [60, 20], [90, 70], [50, 60]].map(([x, y]) => fr_([x, '×', y, '=', null], x * y, { tip: 'صفر من هنا، وصفر من هناك.' })) }]]),
    HB('القسمة والأصفار', [['zdiv', { c: 120, n: 4, id: 'ha-4' }], ['zdiv', { c: 350, n: 7 }], ['zdiv', { c: 540, n: 60 }], ['zdiv', { c: 240, n: 80 }], ['quiz', { list: () => [[180, 3], [420, 6], [630, 90], [200, 50]].map(([c, n]) => fr_([c, '÷', n, '=', null], c / n, { tip: n % 10 ? `${M(`${c / 10}÷${n}=${c / 10 / n}`)} ثم أعد الصفر.` : `احذف صفرًا من كل عدد: ${M(`${c / 10}÷${n / 10}=${c / n}`)}` })) }]]),
    HB('تدريب الجليد', () => [hq('a', 12)]), { name: 'سباق الأصفار', play: f => GAMES.station(f, 'race', { skill: 'a' }) }, HBOSS('a', 13, () => SKILL.a()),
  ],
  b: [
    HB('مستطيل الضرب', [['talk', { id: 'hb-1', pic: () => `<div class="qcard">${EQ([23, '×', 4])}</div>` }], ['area', { x: 23, y: 4, id: 'hb-2' }], ['area', { x: 14, y: 6 }], ['area', { x: 35, y: 3 }], ['area', { x: 47, y: 5 }]], { scratch: 1 }),
    HB('أربع قطع', [['area', { x: 12, y: 13 }], ['area', { x: 21, y: 14 }], ['area', { x: 25, y: 16 }]], { scratch: 1 }),
    HB('الطريقة المختصرة', [['column', { x: 23, y: 4, id: 'hb-3' }], ['column', { x: 36, y: 5 }], ['column', { x: 47, y: 6 }], ['column', { x: 124, y: 3 }], ['column', { x: 256, y: 4 }]], { scratch: 1 }),
    HB('رقمان في رقمين', [['column2', { x: 23, y: 14 }], ['column2', { x: 34, y: 21 }], ['column2', { x: 45, y: 32 }]], { scratch: 1 }),
    HB('تدريب الحمم', () => [hq('b', 6), ['quiz', { list: () => [SKILL.b2(), SKILL.b2()] }]], { scratch: 1 }), HBOSS('b', 14, i => i % 5 === 4 ? SKILL.b2() : SKILL.b(), { scratch: 1, hp: 9, lim: 60000 }),
  ],
  c: [
    HB('ما الباقي؟', [['remain', { c: 14, n: 4, id: 'hc-1' }], ['remain', { c: 17, n: 5 }], ['remain', { c: 20, n: 6 }]]), HB('أقرب ناتج', [['near', { c: 17, n: 5, id: 'hc-2' }], ['near', { c: 26, n: 4 }], ['near', { c: 38, n: 6 }], ['near', { c: 59, n: 8 }], ['near', { c: 66, n: 7 }]]),
    HB('تدريب الألوان', () => [hq('c', 12)]), HB('ماذا نفعل بالباقي؟', [['rstory', { i: 0, id: 'hc-3' }], ['rstory', { i: 1 }], ['rstory', { i: 2 }], ['rstory', { i: 1 }], ['rstory', { i: 0 }], ['rstory', { i: 2 }]]), { name: 'مصنع الصناديق', play: f => GAMES.station(f, 'pack', {}) }, HBOSS('c', 15, () => SKILL.c()),
  ],
  d: [
    HB('أربع خطوات', [['talk', { id: 'hd-1', pic: () => `<div class="qcard">${EQ([84, '÷', 4])}</div>` }], ['longdiv', { c: 84, n: 4, id: 'hd-2' }], ['longdiv', { c: 96, n: 3 }], ['longdiv', { c: 72, n: 3, check: 1 }]], { scratch: 1 }), HB('عندما يبقى شيء', [['longdiv', { c: 75, n: 5 }], ['longdiv', { c: 92, n: 4 }], ['longdiv', { c: 98, n: 7, check: 2 }]], { scratch: 1 }),
    HB('ثلاثة أرقام', [['longdiv', { c: 456, n: 3 }], ['longdiv', { c: 612, n: 4 }], ['longdiv', { c: 236, n: 4 }]], { scratch: 1 }), HB('قسمة وباقٍ', [['longdiv', { c: 95, n: 4 }], ['longdiv', { c: 157, n: 6 }], ['longdiv', { c: 250, n: 7, check: 2 }]], { scratch: 1 }),
    HB('الصفر في الوسط', [['longdiv', { c: 412, n: 4 }], ['longdiv', { c: 615, n: 3 }], hq('d', 3)], { scratch: 1 }), HBOSS('d', 16, () => SKILL.d(), { scratch: 1, hp: 8, lim: 70000 }),
  ],
  e: [
    HB('العوامل', [['talk', { id: 'he-1', pic: () => `<div class="bign">${N(12)}</div>` }], ['factors', { n: 12, id: 'he-2' }], ['factors', { n: 18 }], ['factors', { n: 24 }]]), HB('الأعداد الأولية', [['factors', { n: 7, id: 'he-3' }], ['sieve', { id: 'he-3' }], ['quiz', { list: () => [29, 17, 41, 13].map((p, i) => fr_(null, p, { mode: 'pick', list: mixup([p, ...[[21, 27, 33], [15, 9, 49], [39, 35, 45], [25, 51, 57]][i]]), html: '<p class="qtxt">أي عدد أولي؟</p>', tip: `${N(p)} لا ينقسم إلا على ${N(1)} وعلى نفسه.` })) }]]),
    HB('المربعات', [['square', { n: 3, id: 'he-4' }], ['square', { n: 5 }], ['square', { n: 7 }], ['square', { n: 9 }], ['square', { n: 12 }], ['quiz', { list: () => mixup([4, 6, 8, 11]).map(n => ({ k: KEY(n, n) })) }]]), HB('هل ينقسم؟', () => [['divis', { n: 2, id: 'he-5', list: [38, 57] }], ['divis', { n: 5, list: [85, 52, 140] }], ['divis', { n: 10, list: [230, 305] }], ['divis', { n: 3, list: [57, 46, 81], id: 'i3-d' }], ['divis', { n: 9, list: [72, 64, 117] }]]),
    { name: 'من أنا؟', play: f => GAMES.station(f, 'who', {}) }, HBOSS('e', 17, () => SKILL.e()),
  ],
  f: [
    HB('من أين نبدأ؟', [['talk', { id: 'hf-1', pic: () => `<div class="qcard">${EQ([3, '+', 4, '×', 5])}</div>` }], ['order', { t: [3, '+', 4, '×', 5], id: 'hf-2' }], ['order', { t: [20, '−', 12, '÷', 4] }], ['order', { t: [6, '×', 3, '+', 2, '×', 5] }], ['order', { t: [18, '÷', 3, '+', 7] }]]), HB('حكايات بخطوتين', () => [['two', { id: 'hf-3', i: 0 }], ['two', { i: 2 }], ['two', { i: 3 }], ['two', { i: 5 }]]),
    HB('القوسان', [['order', { t: ['(', 3, '+', 4, ')', '×', 5] }], ['order', { t: ['(', 12, '−', 4, ')', '÷', 2] }], ['order', { t: [2, '×', '(', 9, '−', 3, ')'] }], ['order', { t: ['(', 8, '+', 7, ')', '÷', 3] }]]), HB('ألغاز أصعب', () => [['two', { i: 1 }], ['two', { i: 4 }], ['two', { i: 6 }], ['two', { i: 7 }]]),
    { name: 'مربع الضرب', play: f => GAMES.station(f, 'square', {}) }, HBOSS('f', 0, i => SKILL[pick(['a', 'c', 'e', 'f', 'f'])](), { lim: 45000, hp: 18 }),
  ],
};
