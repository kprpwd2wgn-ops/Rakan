/* ===== مشاهد الدروس =====
   كل مشهد SC.اسم(f, a) يُلعب داخل إطار الدرس (lesson.js): f.view المشهد، f.deck المدخلات، f.talk() كلام سلحوف، f.q() سؤال، f.next() زر.
   المشاهد تُستعمل في سيناريو كل محطة في book.js. */
const DRAW = {
  nest: () => `<svg class="ns" viewBox="0 0 120 58" aria-hidden="true"><path d="M7 15Q8 52 60 53t53-38Q90 27 60 27T7 15Z" fill="#c4884a" stroke="#12332f" stroke-width="3.4" stroke-linejoin="round"/><path d="M12 28Q36 40 60 40t48-12M18 38q20 9 42 9t42-9M26 26l-7 9M44 30l-6 12M64 30l5 13M82 29l8 12M98 24l6 9M34 41l-5 8M54 43l-2 9M76 42l6 8" fill="none" stroke="#7d4a1d" stroke-width="2.8" stroke-linecap="round"/><path d="M4 13q9-1 14 6M116 13q-9 0-13 6" fill="none" stroke="#7d4a1d" stroke-width="3" stroke-linecap="round"/></svg>`,
  box: (n, full) => `<svg class="bx" viewBox="0 0 100 70" aria-hidden="true"><path d="M8 18h84l-6 46H14Z" fill="${full ? '#e0a45b' : '#f0cf9f'}" stroke="#12332f" stroke-width="4" stroke-linejoin="round"/><path d="M12 34h76M14 48h72" stroke="#b9793b" stroke-width="3"/></svg>`,
  /* عشر أصابع من اليسار: down رقم الإصبع المطوية */
  hands(down = 0, o = {}) {
    const HT = [62, 90, 100, 88], c = '#f2bd8e', k = '#12332f', hand = h => {
      let g = ''; for (let i = 0; i < 5; i++) {
        const n = h ? 10 - i : i + 1, dn = down === n, th = i === 4, col = dn ? '#d99a68' : o.col ? o.col(n) || c : c, ht = dn ? 20 : HT[i], x = 14 + i * 29, num = (a, b) => dn ? '' : `<text transform="translate(${a} ${b})${h ? ' scale(-1 1)' : ''}" font-size="16" font-weight="700" text-anchor="middle" fill="${k}">${N(n)}</text>`;
        g += th ? `<g class="fg${dn ? ' dn' : ''}" data-i="${n}"><g transform="rotate(42 134 172)"><rect x="121" y="${dn ? 138 : 92}" width="27" height="${dn ? 44 : 90}" rx="13" fill="${col}" stroke="${k}" stroke-width="4"/></g>${num(184, 124)}</g>` : `<g class="fg${dn ? ' dn' : ''}" data-i="${n}"><rect x="${x}" y="${128 - ht}" width="27" height="${ht + 22}" rx="13" fill="${col}" stroke="${k}" stroke-width="4"/>${num(x + 13.5, 128 - ht + 24)}</g>`;
      }
      return g + `<path d="M12 128q0-7 7-7h106q12 0 14 12l2 16q-4 46-62 46T14 158Z" fill="${c}" stroke="${k}" stroke-width="4" stroke-linejoin="round"/><path d="M34 160q26 12 62-4" fill="none" stroke="#c98a58" stroke-width="3.4" stroke-linecap="round"/>`;
    };
    return `<svg class="hands" viewBox="4 20 424 182" aria-hidden="true">${hand(0)}<g transform="translate(432 0) scale(-1 1)">${hand(1)}</g></svg>`;
  },
  clock(m) {
    let s = ''; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += `<text x="${100 + 72 * Math.sin(a)}" y="${107 - 72 * Math.cos(a)}" font-size="19" font-weight="700" text-anchor="middle" fill="${i === m ? '#ff6b3d' : '#12332f'}">${N(i)}</text>`; }
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 88 : 84; s += `<path d="M${100 + r * Math.sin(a)} ${100 - r * Math.cos(a)}L${100 + 92 * Math.sin(a)} ${100 - 92 * Math.cos(a)}" stroke="#12332f" stroke-width="${i % 5 ? 1.6 : 3}"/>`; }
    return `<svg class="clock" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="95" fill="#fffdf5" stroke="#12332f" stroke-width="6"/>${s}<path d="M100 100L${100 + 34 * Math.sin((m * 5 / 60 + 3) * Math.PI / 6)} ${100 - 34 * Math.cos((m * 5 / 60 + 3) * Math.PI / 6)}" stroke="#12332f" stroke-width="8" stroke-linecap="round"/><g class="mh" style="transform:rotate(${m * 30}deg)"><path d="M100 104V36" stroke="#ff6b3d" stroke-width="6" stroke-linecap="round"/></g><circle cx="100" cy="100" r="7" fill="#12332f"/></svg>`;
  },
  weeks(w, extra = 0) { const D = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']; let s = D.map(d => `<b>${d}</b>`).join(''), n = 1; for (let i = 0; i < w; i++) for (let j = 0; j < 7; j++) s += `<i class="w${i % 4}">${N(n++)}</i>`; for (let i = 0; i < extra; i++) s += `<i class="ex">${N(n++)}</i>`; return `<div class="cal">${s}</div>`; },
};
const EGG = (p, cls = '') => DINO.egg({ pal: p, cls, tight: 1, flat: 1 });
const SC = {
  async talk(f, a) { if (a.pic) f.view.innerHTML = `<div class="pic">${a.pic(f)}</div>`; await f.talk(a.id, a); if (a.next !== 0) await f.next(a.btn); },

  /* أعشاش يملؤها الطفل */
  async nests(f, a) {
    const { g, n } = a, p = a.pal || f.pal || 3; if (a.id) f.talk(a.id); else f.talk(`املأ الأعشاش: في كل عش ${CNT(n, W.egg)}.`);
    f.view.innerHTML = `<div class="nests">${Array.from({ length: g }, (_, i) => `<button class="nest tap" data-i="${i}" style="--es:${n > 9 ? 16 : n > 6 ? 19 : n > 3 ? 23 : 29}%"><span class="eggs"></span>${DRAW.nest()}</button>`).join('')}</div><div class="addl"></div>`; f.deck.innerHTML = '<p class="c dim">المس كل عش</p>';
    let t = 0, k = 0; const add = $('.addl', f.view);
    await f.s.promise(res => f.s.on(f.view, 'click', e => { const b = e.target.closest('.nest.tap'); if (!b) return; b.classList.remove('tap'); k++; t += n; $('.eggs', b).innerHTML = Array.from({ length: n }, (_, i) => EGG(p).replace('<svg ', `<svg style="animation-delay:${i * 35}ms" `)).join(''); b.insertAdjacentHTML('beforeend', `<span class="nb">${N(n)}</span>`); SFX.pop(); f.num(t); add.innerHTML = M(Array(k).fill(n).join('+') + (k > 1 ? '=' + t : '')); if (k === g) res(); }));
    await f.s.wait(500); if (a.ask !== 0) await f.q({ ...MIND.q(KEY(g, n), 'm', 'c', { x: g }), pic: '' }, { top: `${CNT(g, W.nest, 1)}، في كل عش ${N(n)}`, keep: 1, mode: a.mode });
  },
  /* أي صورة تمثل المسألة؟ */
  async pic(f, a) {
    const { g, n } = a, L = mixup([[g, n], ...(a.not || [[g + 1, n], [g, n + 1]])].slice(0, 3)); f.talk(a.id || `أي صورة فيها ${CNT(g, W.group)}، في كل مجموعة ${N(n)}؟`); f.view.innerHTML = `<div class="qcard">${EQ([g, '×', n])}</div>`;
    await f.pick(L, x => x[0] === g && x[1] === n, { html: x => `<div class="gpic">${SC.bags(x[0], x[1])}</div>`, cls: 'pics', why: `${M(`${g}×${n}`)} يعني ${CNT(g, W.group, 1)}، في كل مجموعة ${N(n)}.` });
  },
  bags: (g, n) => `<span class="bags">${Array.from({ length: g }, () => `<i>${'<u></u>'.repeat(n)}</i>`).join('')}</span>`,
  /* قفزات متساوية: يختار الحجر التالي */
  async jump(f, a) {
    const n = a.n, m = a.upto || 10, d = f.pet(n), P0 = i => { const r = Math.floor(i / 6), q = i % 6, x = r % 2 ? 5 - q : q, w = NUM.west ? x : 5 - x; return [8 + w * 16.8, 24 + r * 46]; };
    f.talk(a.id || 'jump'); f.view.innerHTML = `<div class="jpath" style="aspect-ratio:${m > 11 ? 1.5 : 1.75}">${Array.from({ length: m + 1 }, (_, i) => `<span class="jst" data-i="${i}" style="left:${P0(i)[0]}%;top:${P0(i)[1]}%">${i ? '' : N(0)}</span>`).join('')}<div class="jd idle" style="left:${P0(0)[0]}%;top:${P0(0)[1]}%">${d}</div></div>`;
    const go = i => { const D = $('.jd', f.view), b = $(`[data-i="${i}"]`, f.view), dir = P0(i)[0] - P0(i - 1)[0]; D.classList.toggle('flip', dir < 0); D.style.left = P0(i)[0] + '%'; D.style.top = P0(i)[1] + '%'; const v = D.firstElementChild; v.classList.remove('jj'); void v.getBoundingClientRect(); v.classList.add('jj'); SFX.jump(); f.s.after(420, () => { SFX.land(); b.textContent = N(i * n); b.classList.add('on'); f.num(i * n); }); };
    let i = 1; const show = a.show == null ? 2 : a.show; for (; i <= show; i++) { await f.s.wait(500); go(i); await f.s.wait(700); }
    for (; i <= m; i++) { const A = i * n, L = mixup([A, ...mixup([...new Set([A + 1, A - 1, A + n, A + 2, A - 2])].filter(v => v > 0 && v !== A && v !== (i - 1) * n)).slice(0, 2)]).sort((x, y) => x - y); $(`[data-i="${i}"]`, f.view).classList.add('q'); await f.pick(L, x => x === A, { quick: 1, why: `${M(`${A - n}+${n}=${A}`)}` }); $(`[data-i="${i}"]`, f.view).classList.remove('q'); go(i); await f.s.wait(520); }
    f.deck.replaceChildren(); await f.s.wait(700);
  },
  /* الشبكة تدور: ٣×٥ هي ٥×٣ */
  async turn(f, a) {
    const { r, c } = a; f.talk(a.id || 'turn'); f.view.innerHTML = `<div class="qcard">${EQ([r, '×', c, '=', r * c])}</div><div class="spin">${MIND.grid({ r, c, kind: 'egg', split: Array(r).fill(1).map((_, i) => 1) })}</div>`;
    let t = 0; const box = $('.spin', f.view), card = $('.qcard', f.view); f.deck.innerHTML = `<div class="row ce">${UI.btn('أدر الشبكة', 'turn', { c: 'sky', ic: 'turn' })}</div>`;
    await f.s.promise(res => f.s.on(f.deck, 'click', e => { if (!e.target.closest('button')) return; t++; box.style.transform = `rotate(${t * 90}deg)`; SFX.swish(); const o = t % 2; card.innerHTML = EQ(o ? [c, '×', r, '=', r * c] : [r, '×', c, '=', r * c]); FX.burst(card, 10); if (t === 1) f.s.after(1500, res); }));
    await f.q(MIND.q(KEY(r, c), 'm', 'c', { x: c }), { keep: 1, mode: 'pick', top: `تعرف ${M(`${r}×${c}=${r * c}`)}` });
  },
  /* يقص الشبكة عند خط، ثم يجمع القطعتين */
  async cut(f, a) {
    const { r, c } = a, at = a.at || 5; f.talk(a.id || 'cut'); f.view.innerHTML = `<div class="qcard">${EQ([r, '×', c, '=', null])}</div><div class="cutb">${MIND.grid({ r, c })}<div class="cuts">${Array.from({ length: r - 1 }, (_, i) => `<button data-i="${i + 1}" class="${i + 1 === at ? 'hot' : ''}" style="top:${(i + 1) / r * 100}%"></button>`).join('')}</div></div>`;
    f.deck.innerHTML = `<p class="c">المس الخط المضيء لتقص عند الصف ${N(at)}</p>`; let k = at;
    await f.s.promise(res => f.s.on($('.cuts', f.view), 'click', e => { const b = e.target.closest('button'); if (!b) return; k = +b.dataset.i; SFX.zap(); res(); }));
    $('.cutb', f.view).innerHTML = MIND.grid({ r, c, split: [k, r - k] }); $('.cutb', f.view).classList.add('done');
    const s1 = k * c, s2 = (r - k) * c; await f.q(MIND.free([k, '×', c, '=', null], s1, { tip: M(`${k}×${c}=${s1}`) }), { keep: 1 }); await f.q(MIND.free([r - k, '×', c, '=', null], s2, { tip: M(`${r - k}×${c}=${s2}`) }), { keep: 1 });
    await f.q(MIND.free([s1, '+', s2, '=', null], s1 + s2, { tip: M(`${s1}+${s2}=${s1 + s2}`) }), { keep: 1, top: 'اجمع القطعتين' }); await f.done(`${M(`${r}×${c}=${r * c}`)}`, `m-${r}-${c}`);
  },
  /* طرق الضرب السهلة، خطوة خطوة، والشبكة تضيء مع كل خطوة */
  WAY: {
    double: (n, m) => [[1, 1], [[[m, '+', m, '=', null], 2 * m]]],
    dd: (n, m) => [[2, 2], [[[2, '×', m, '=', null], 2 * m], [[2 * m, '+', 2 * m, '=', null], 4 * m]]],
    ddd: (n, m) => [[2, 2, 4], [[[2, '×', m, '=', null], 2 * m], [[2 * m, '+', 2 * m, '=', null], 4 * m], [[4 * m, '+', 4 * m, '=', null], 8 * m]]],
    half10: (n, m) => [[5, 5], [[[10, '×', m, '=', null], 10 * m, 2], [[10 * m, '÷', 2, '=', null], 5 * m, 1, 'والآن النصف فقط']]],
    tens9: (n, m) => [[9, 1], [[[10, '×', m, '=', null], 10 * m, 2], [[10 * m, '-', m, '=', null], 9 * m, 1, `أنقص مجموعة فيها ${N(m)}`]]],
    minus2: (n, m) => [[8, 2], [[[10, '×', m, '=', null], 10 * m, 2], [[10 * m, '-', 2 * m, '=', null], 8 * m, 1, `أنقص مجموعتين، أي ${N(2 * m)}`]]],
    one1: (n, m) => [[2, 1], [[[2, '×', m, '=', null], 2 * m], [[2 * m, '+', m, '=', null], 3 * m, 0, 'زد مجموعة واحدة']]],
    five1: (n, m) => [[5, 1], [[[5, '×', m, '=', null], 5 * m], [[5 * m, '+', m, '=', null], 6 * m, 0, 'زد مجموعة واحدة']]],
    five2: (n, m) => [[5, 2], [[[5, '×', m, '=', null], 5 * m], [[2, '×', m, '=', null], 2 * m], [[5 * m, '+', 2 * m, '=', null], 7 * m]]],
    ten1: (n, m) => [[10, 1], [[[10, '×', m, '=', null], 10 * m], [[10 * m, '+', m, '=', null], 11 * m, 0, 'زد مجموعة واحدة']]],
    ten2: (n, m) => [[10, 2], [[[10, '×', m, '=', null], 10 * m], [[2, '×', m, '=', null], 2 * m], [[10 * m, '+', 2 * m, '=', null], 12 * m]]],
  },
  async way(f, a) {
    const { n, m, by } = a, c = n * m, [sp, st] = SC.WAY[by](n, m); if (a.id) f.talk(a.id); else f.talk(`جرّب السر مع ${M(`${n}×${m}`)}`);
    f.view.innerHTML = `<div class="qcard"></div><div class="wayb">${MIND.grid({ r: sp.reduce((x, y) => x + y, 0), c: m, split: sp })}</div>`; const g = $('.wayb', f.view); let i = 0;
    for (const [p, ans, lit, top] of st) { i++; const L = lit || i, all = sp.length; g.className = 'wayb ' + sp.map((_, j) => j < (lit ? (lit === 2 ? all : 1) : i >= st.length ? all : L) ? '' : 'off' + j).join(' '); await f.q(MIND.free(p.map(x => x === '-' ? '−' : x), ans, { tip: M(p.map(x => x === null ? ans : x).join('')) }), { keep: 1, top: top || `${N(n)} × ${N(m)}: الخطوة ${N(i)}`.replace(/^.*×.*?:/, x => M(`${n}×${m}`) + ' —') }); }
    await f.done(M(`${n}×${m}=${c}`), `m-${n}-${m}`);
  },
  /* رقم ينزلق خانة ويجلس الصفر مكانه */
  async zero(f, a) {
    const n = a.n, d = String(n).split(''); if (a.id) f.talk(a.id); else f.talk(`${M(`${n}×10`)}: ادفع الرقم!`);
    f.view.innerHTML = `<div class="qcard">${EQ([n, '×', 10, '=', null])}</div><div class="pv" dir="ltr"><span>مئات</span><span>عشرات</span><span>آحاد</span>${[0, 1, 2].map(() => '<i></i>').join('')}${d.map((x, i) => `<b class="pd" style="--c:${3 - d.length + i}">${N(x)}</b>`).join('')}<b class="pd z" style="--c:2">${N(0)}</b></div>`;
    f.deck.innerHTML = `<div class="row ce">${UI.btn(`× ${N(10)}`, 'go', { c: 'sky', cls: 'big' })}</div>`; await f.s.promise(res => f.s.on(f.deck, 'click', e => { if (e.target.closest('button')) res(); }));
    $('.pv', f.view).classList.add('go'); SFX.swish(); await f.s.wait(750); SFX.pop(); await f.s.wait(300); await f.q(MIND.q(KEY(n, 10), 'm', 'c', { x: n }), { keep: 1, inplace: 1 });
  },
  /* ١١: الرقم يتكرر */
  async twin(f, a) {
    const m = a.m; if (a.id) f.talk(a.id); else f.talk(`${M(`11×${m}`)}: انسخ الرقم!`); f.view.innerHTML = `<div class="qcard">${EQ([11, '×', m, '=', null])}</div><div class="twin" dir="ltr"><b>${N(m)}</b><b class="t2">${N(m)}</b></div>`;
    f.deck.innerHTML = `<div class="row ce">${UI.btn('انسخ', 'go', { c: 'sky', cls: 'big', ic: 'copy' })}</div>`; await f.s.promise(res => f.s.on(f.deck, 'click', e => { if (e.target.closest('button')) res(); })); $('.twin', f.view).classList.add('go'); SFX.zap(); await f.s.wait(500); await f.q(MIND.q(KEY(11, m), 'm', 'c', { x: 11 }), { keep: 1, inplace: 1 });
  },
  /* مجموع رقمي الناتج */
  async digsum(f, a) {
    const { n, m } = a, c = n * m, [t, o] = [Math.floor(c / 10), c % 10]; if (a.id) f.talk(a.id); else f.talk('اجمع رقمي الناتج');
    f.view.innerHTML = `<div class="qcard"></div><div class="twin go" dir="ltr"><b>${N(t)}</b><b class="t2">${N(o)}</b></div>`; await f.q(MIND.free([t, '+', o, '=', null], t + o, { tip: M(`${t}+${o}=${t + o}`) }), { keep: 1, top: M(`${n}×${m}=${c}`), mode: 'pick' });
  },
  /* من ليس من هذا الجدول؟ */
  async odd(f, a) { const n = a.n, bad = a.bad, L = mixup([bad, ...(a.good || mixup([2, 3, 4, 6, 7, 8, 9]).slice(0, 3).map(x => x * n))]); f.talk(a.id || `أي عدد ليس من جدول ${N(n)}؟`); f.view.innerHTML = `<div class="bign">${N(n)}</div>`; await f.pick(L, x => x === bad, { why: a.why }); },
  /* أصابع التسعة */
  async fingers(f, a) {
    const n = a.n; if (a.id) f.talk(a.id); else f.talk(`${M(`9×${n}`)}: اطوِ الإصبع رقم ${N(n)}`); f.view.innerHTML = `<div class="qcard">${EQ([9, '×', n, '=', null])}</div><div class="hnd">${DRAW.hands()}</div>`; f.deck.innerHTML = `<p class="c">المس الإصبع رقم ${N(n)}</p>`;
    await f.s.promise(res => f.s.on($('.hnd', f.view), 'click', e => { const b = e.target.closest('.fg'); if (!b) return; if (+b.dataset.i !== n) { SFX.no(); return; } SFX.pop(); res(); }));
    $('.hnd', f.view).innerHTML = DRAW.hands(n, { col: i => i < n ? '#ff9b6b' : '#7fd0f3' }) + `<div class="hk" dir="ltr"><span class="t">${CNT(n - 1, ['عشرة', 'عشرتان', 'عشرتان', 'عشرات', 'عشرات'])}</span><span class="o">${N(10 - n)} آحاد</span></div>`; await f.q(MIND.q(KEY(9, n), 'm', 'c', { x: 9 }), { keep: 1, inplace: 1 });
  },
  /* الساعة: كل رقم خمس دقائق */
  async clock(f, a) { const m = a.m; if (a.id) f.talk(a.id); else f.talk(`العقرب الطويل على ${N(m)}. كم دقيقة مرّت؟`); f.view.innerHTML = `<div class="clk">${DRAW.clock(m)}</div><div class="qcard"></div>`; SFX.tick(); await f.q(MIND.q(KEY(5, m), 'm', 'c', { x: m }), { keep: 1, mode: 'pick' }); },
  /* المرآة: ×١ ، والصفر الجائع: ×٠ */
  async mirror(f, a) { const m = a.m; if (a.id) f.talk(a.id); else f.talk('العدد يرى نفسه'); f.view.innerHTML = `<div class="mir"><b>${N(m)}</b><b>${N(m)}</b></div><div class="qcard"></div>`; await f.q(MIND.q(KEY(1, m), 'm', 'c', { x: 1 }), { keep: 1, mode: 'pick' }); },
  async nothing(f, a) { const m = a.m; if (a.id) f.talk(a.id); else f.talk(`${CNT(m, W.nest, 1)}، وفي كل عش ${N(0)} بيضة!`); f.view.innerHTML = `<div class="nests">${Array.from({ length: Math.min(8, m) }, () => `<span class="nest">${DRAW.nest()}</span>`).join('')}</div><div class="qcard"></div>`; await f.q(MIND.free(a.rev ? [0, '×', m, '=', null] : [m, '×', 0, '=', null], 0, { near: [m, 1, 10], tip: `كل الأعشاش فارغة، فالمجموع ${N(0)}.` }), { keep: 1, mode: 'pick', list: [0, 1, m, m * 10].sort((x, y) => x - y) }); },
  /* ٦ في الأعداد الزوجية: الآحاد هو العدد نفسه والعشرات نصفه */
  async same6(f, a) { if (a.id) f.talk(a.id); f.view.innerHTML = `<div class="s6">${[2, 4, 6, 8].map(m => `<div>${M(`6×${m}=`)} <span dir="ltr"><b class="t">${N(m / 2)}</b><b class="o">${N(m)}</b></span></div>`).join('')}</div><p class="note">الآحاد هو العدد نفسه، والعشرات نصفه.</p>`; await f.next('فهمت'); await f.q(MIND.q('6.8', 'm', 'c', { x: 6 }), { mode: 'pick' }); await f.q(MIND.q('4.6', 'm', 'c', { x: 6 }), { mode: 'pick' }); },
  /* ٥ ٦ ٧ ٨ */
  async five678(f, a) { f.talk(a.id); f.view.innerHTML = `<div class="n5678" dir="ltr">${[5, 6, 7, 8].map((x, i) => `<b class="k${i}">${N(x)}</b>`).join('')}</div><div class="n5678b">${EQ([56, '=', 7, '×', 8])}</div>`; $$('.n5678 b', f.view).forEach((b, i) => f.s.after(300 + i * 350, () => { b.classList.add('on'); SFX.pop(); })); await f.next('حفظتها'); await f.q(MIND.q('7.8', 'm', 'c', { x: 7 })); await f.q(MIND.q('7.8', 'd', 'q', { x: 8 })); },
  /* أسابيع */
  async weeks(f, a) {
    const w = a.w; if (a.id) f.talk(a.id); else f.talk(a.div ? `${CNT(w * 7, W.day, 1)}. كم أسبوعًا؟` : `كم يومًا في ${CNT(w, W.week)}؟`); f.view.innerHTML = `<div class="qcard"></div>${DRAW.weeks(w)}`; await f.q(MIND.q(KEY(7, w), a.div ? 'd' : 'm', a.div ? 'q' : 'c', { x: a.div ? 7 : w }), { keep: 1, mode: a.mode || 'pick' });
  },
  /* القسمة توزيع: كل لمسة جولة، بيضة لكل عش */
  async share(f, a) {
    const { c, g } = a, q = c / g, p = a.pal || f.pal || 5; f.talk(a.id || `وزّع ${CNT(c, W.egg)} على ${CNT(g, W.nest)} بالتساوي.`);
    f.view.innerHTML = `<div class="bask"><button class="bk tap"><span class="eggs">${Array.from({ length: Math.min(c, 40) }, () => EGG(p)).join('')}</span><b class="nb">${N(c)}</b></button></div><div class="nests ${g > 6 ? 'many' : ''}">${Array.from({ length: g }, () => `<span class="nest" style="--es:${q > 9 ? 19 : q > 6 ? 23 : 27}%"><span class="eggs"></span>${DRAW.nest()}</span>`).join('')}</div>`; f.deck.innerHTML = '<p class="c dim">المس السلة: كل لمسة تعطي كل عش بيضة</p>';
    let left = c; const b = $('.bk', f.view), ns = $$('.nest', f.view);
    await f.s.promise(res => f.s.on(b, 'click', () => { if (left < g) return; left -= g; ns.forEach((x, i) => { $('.eggs', x).insertAdjacentHTML('beforeend', EGG(p).replace('<svg ', `<svg style="animation-delay:${i * 40}ms" `)); }); SFX.pop(); $('.nb', b).textContent = N(left); const e = $('.eggs', b); for (let i = 0; i < g; i++) if (e.children.length > left) e.lastElementChild.remove(); if (left < g) { b.classList.remove('tap'); res(); } }));
    await f.s.wait(450); $('.bask', f.view).outerHTML = '<div class="qcard"></div>'; await f.q(MIND.q(KEY(g, q), 'd', 'q', { x: g }), { keep: 1, top: 'كم بيضة في كل عش؟', mode: a.mode });
  },
  /* القسمة تجميع: كم صندوقًا؟ */
  async pack(f, a) {
    const { c, n } = a, q = Math.floor(c / n), fr = a.fr == null ? rint(0, 4) : a.fr; f.talk(a.id || `ضع ${CNT(n, W.fruit)} في كل صندوق.`);
    f.view.innerHTML = `<div class="pile">${Array.from({ length: c }, () => ART.fruit(fr)).join('')}</div><div class="boxes"></div>`; f.deck.innerHTML = `<div class="row ce">${UI.btn(`املأ صندوقًا`, 'box', { c: 'sun' })}</div>`; let left = c, k = 0;
    await f.s.promise(res => f.s.on(f.deck, 'click', e => { if (!e.target.closest('button') || left < n) return; left -= n; k++; const p = $('.pile', f.view); for (let i = 0; i < n; i++) p.lastElementChild.remove(); $('.boxes', f.view).insertAdjacentHTML('beforeend', `<span class="bxx">${ART.fruit(fr).repeat(Math.min(n, 3))}${DRAW.box(n, 1)}<b class="nb">${N(n)}</b></span>`); SFX.pop(); f.num(n * k); if (left < n) f.s.after(350, res); }));
    $('.pile', f.view).outerHTML = `<div class="qcard"></div>`; if (c % n === 0) await f.q(MIND.q(KEY(n, q), 'd', 'q', { x: n }), { keep: 1, top: 'كم صندوقًا ملأت؟', mode: a.mode }); return { q, left };
  },
  /* عائلة الأعداد: ثلاثة أعداد وأربع مسائل */
  async family(f, a) {
    const { x, y } = a, c = x * y, E = [[[x, '×', y, '=', null], c], [[y, '×', x, '=', null], c], [[c, '÷', x, '=', null], y], [[c, '÷', y, '=', null], x]]; f.talk(a.id || `${N(x)} و ${N(y)} و ${N(c)}: عائلة واحدة!`);
    f.view.innerHTML = `<div class="tri"><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M100 10L190 140H10Z" fill="#ffe9a8" stroke="#12332f" stroke-width="5" stroke-linejoin="round"/><text x="100" y="64" class="big">${N(c)}</text><text x="${NUM.west ? 48 : 152}" y="126">${N(x)}</text><text x="${NUM.west ? 152 : 48}" y="126">${N(y)}</text><text x="100" y="98" class="op">× ÷</text></svg></div><div class="fam">${E.map((e, i) => `<div data-i="${i}" class="${i ? 'wait' : ''}">${EQ(e[0])}</div>`).join('')}</div>`;
    const T3 = [...new Set([x, y, c])]; for (let i = 0; i < 4; i++) { const h = $(`.fam [data-i="${i}"]`, f.view); h.className = 'now'; await f.pick(T3, v => v === E[i][1], { quick: 1, why: M(E[i][0].map(z => z === null ? E[i][1] : z).join('')) }); h.className = 'ok'; h.innerHTML = EQ(E[i][0], { fill: E[i][1] }); SFX.pop(); }
    if (KEY(x, y) in P.f || ALLK.includes(KEY(x, y))) await f.done(M(`${c}÷${x}=${y}`), `d-${x}-${y}`);
  },
  /* أسرار القسمة */
  DWAY: {
    2: c => [[[c, '÷', 2, '=', null], c / 2, 'خذ النصف']], 10: c => [[[c, '÷', 10, '=', null], c / 10, 'احذف الصفر']],
    5: c => [[[c, '+', c, '=', null], 2 * c, 'ضاعف العدد'], [[2 * c, '÷', 10, '=', null], c / 5, 'احذف الصفر']], 4: c => [[[c, '÷', 2, '=', null], c / 2, 'النصف'], [[c / 2, '÷', 2, '=', null], c / 4, 'ونصف النصف']],
    8: c => [[[c, '÷', 2, '=', null], c / 2, 'نصف'], [[c / 2, '÷', 2, '=', null], c / 4, 'ثم نصف'], [[c / 4, '÷', 2, '=', null], c / 8, 'ثم نصف']], 6: c => [[[c, '÷', 2, '=', null], c / 2, 'خذ النصف'], [[c / 2, '÷', 3, '=', null], c / 6, 'ثم اقسم على ' + N(3)]],
    12: c => [[[c, '÷', 2, '=', null], c / 2, 'خذ النصف'], [[c / 2, '÷', 6, '=', null], c / 12, 'ثم اقسم على ' + N(6)]], 9: c => [[[Math.floor(c / 10), '+', 1, '=', null], c / 9, `رقم العشرات في ${N(c)} هو ${N(Math.floor(c / 10))}، زده واحدًا`]],
    3: c => [[[3, '×', null, '=', c], c / 3, 'فكّر بالضرب']], 7: c => [[[7, '×', null, '=', c], c / 7, 'فكّر بالضرب']], 11: c => [[[c, '÷', 11, '=', null], c / 11, 'الرقم المتكرر']], 1: c => [[[c, '÷', 1, '=', null], c, 'يبقى كما هو']],
  },
  async dway(f, a) {
    const { c, n } = a, st = SC.DWAY[n](c); if (a.id) f.talk(a.id); else f.talk(`جرّب السر مع ${M(`${c}÷${n}`)}`); f.view.innerHTML = `<div class="qcard"></div><div class="wayb">${MIND.grid({ r: n, c: c / n, split: Array(n).fill(1).slice(0, 4).concat(n > 4 ? [n - 4] : []) })}</div>`;
    for (const [p, ans, top] of st) await f.q(MIND.free(p, ans, { tip: M(p.map(x => x === null ? ans : x).join('')) }), { keep: 1, top: `${M(`${c}÷${n}`)} — ${top}` }); await f.done(M(`${c}÷${n}=${c / n}`), `d-${n}-${c / n}`);
  },
  /* صح أم خطأ */
  async tf(f, a) { f.talk(a.id || 'صح أم خطأ؟'); for (const [x, y, z] of a.list) { f.view.innerHTML = `<div class="qcard">${EQ([x, '×', y, '=', z])}</div><div class="pic sml">${MIND.grid({ r: x, c: y })}</div>`; const ok = x * y === z; await f.pick([true, false], v => v === ok, { html: v => v ? `${ART.ic('check')} صح` : `${ART.ic('close')} خطأ`, cls: 'txt', why: M(`${x}×${y}=${x * y}`) }); } },
  /* أسئلة متتالية. list من مفاتيح أو {k, op, form, x} */
  async quiz(f, a) {
    if (a.id) f.talk(a.id); else f.hush(); let i = 0;
    for (const z of typeof a.list === 'function' ? a.list(f) : a.list) { const o = typeof z === 'string' ? { k: z } : z, q = o.ans != null ? o : MIND.q(o.k, o.op || 'm', o.form, o); f.view.innerHTML = `<div class="qcard"></div>${a.grid && q.op === 'm' ? `<div class="pic sml">${MIND.grid({ r: q.x, c: q.y })}</div>` : f.mate(i)}`; await f.q(q, { mode: q.mode || o.mode || a.mode || (f.easy ? 'pick' : 'pad') }); i++; }
  },
};
