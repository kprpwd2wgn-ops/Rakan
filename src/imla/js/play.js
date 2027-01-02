/* ===== مشغّل المحطة: الشرح مشهدًا مشهدًا، ثم التدريب، ثم النجوم وقطعة الروبوت ===== */
/* ---------- اختيار الأسئلة ---------- */
/* كلمات من القوائم: لا تتكرر، والحروف موزّعة، والتي أخطأ فيها أو لم يرها أولًا. vo كم نقدّم ما له صوت (both: هو ودليله): كثيرًا في الكتابة، وقليلًا في غيرها */
const pickWords = (pools, n, used, vo = .6, both = 0) => {
  const by = {}, W = new Map(); for (const k of pools) for (const o of POOL[k]) if (!used.has(o.id)) { (by[o.c] = by[o.c] || []).push(o); W.set(o, (ST.q[o.id] ? -2 : 0) + (ST.seen[fnv(o.id)] ? 1.2 : 0) + o.n / POOL[k].length * .5 - (VO.has(o.w) && (!both || VO.has(o.ev)) ? vo : 0) + Math.random()); }
  Object.values(by).forEach(L => L.sort((a, b) => W.get(a) - W.get(b))); const K = mixUp(Object.keys(by)), R = []; if (vo > 1) K.sort((a, b) => W.get(by[a][0]) - W.get(by[b][0])); let i = 0;
  while (R.length < n && K.some(k => by[k].length)) { const L = by[K[i++ % K.length]]; if (L.length) { const o = L.shift(); R.push(o); used.add(o.id); } } return mixUp(R);
};
/* جمل: ما أخطأ فيه أولًا، ثم ما له صوت ولم يره */
const pickLines = (A, n, vo = .6) => { const W = new Map(A.map(x => [x, (ST.q[x.id] ? -4 : 0) - (VO.has(x.z || x.w) ? vo : 0) + (ST.seen[fnv(x.id)] ? 1 : 0) + Math.random()])); return [...A].sort((a, b) => W.get(a) - W.get(b)).slice(0, n); };
/* جملة للإملاء: ست كلمات على الأكثر */
const SHORT = x => x.w.split(' ').length <= 6;
const tasksOf = l => {
  const used = new Set(), usedL = new Set(), R = [], some = (A, n, vo) => { const L = pickLines(A.filter(x => !usedL.has(x.id)), n, vo); L.forEach(x => usedL.add(x.id)); return L; };
  const make = ([k, p, n]) => k === 'find' ? [p] : k === 'fix' ? some(LINES.filter(x => x.st.startsWith(p)), n) : k === 'writeS' ? some(LINES.filter(x => x.st.startsWith(p) && SHORT(x)), n, 2.5) : k === 'gap' ? some(GAPS.filter(x => x.st === p), n) : k === 'build' || k === 'writex' ? some(JOINS, n) : k === 'stop' ? pickWords(p, n, used, 1, 1) : pickWords(p, n, used, k === 'write' ? 1.5 : .6);
  /* الكتابة تختار كلماتها أولًا لأنها تحتاج إلى الصوت، وترتيب الأسئلة كما هو في الدرس */
  const isW = t => t[0] === 'write' || t[0] === 'writeS'; [...l.tk.keys()].sort((a, b) => isW(l.tk[b]) - isW(l.tk[a])).forEach(i => { R[i] = make(l.tk[i]).map(x => [l.tk[i][0], x]); }); return R.flat();
};
/* مفتاح العنصر في المراجعة، والقاعدة التي يُحسب فيها */
const keyOf = (k, x) => typeof x === 'string' ? null : x.id;
const ruleFor = (k, x) => typeof x === 'string' ? (x === 'wasl' ? 'bw' : x === 'mem' ? 'am' : 'ya') : k === 'fix' || k === 'writeS' ? RULEOF[(wordIn(x, parts(x.txt).find(q => q.on).w).why || []).filter(y => y !== 'ev').pop()] || null : k === 'gap' ? (x.t === 'B' ? 'bw' : { 'ة': 'ct', 'ت': 'cf', 'ه': 'ch' }[chop(x.op[0]).pop().c]) : k === 'build' || k === 'writex' ? 'ct' : k === 'ya' ? 'ya' : ruleOf(x);

/* ---------- مشغّل الأسئلة: قائمة أسئلة، وشريط تقدّم، والخطأ يعود مرة في آخرها ---------- */
class Run {
  /* o: {st, hint, back: يعيد الخطأ, bar: عنصر الشريط, fin(نتيجة)} */
  constructor(host, L, o) { Object.assign(this, { host, o, L: L.map(([k, x]) => ({ k, x })), i: -1, ok: 0, all: L.length, miss: [] }); this.next(); }
  bar() { const b = this.o.bar; if (!b) return; b.innerHTML = this.L.map((q, j) => `<i class="${j === this.i ? 'n' : q.r === 1 ? 'ok' : q.r === 0 ? 'no' : ''}"></i>`).join(''); }
  next() {
    this.i++; VO.stop(); if (this.i >= this.L.length) return this.end(); const q = this.L[this.i], h = el('<section class="qhost"></section>'); this.q = q; this.bar(); this.host.replaceChildren(h); scrollTo(0, 0);
    if (q.x && q.x.id && ITEM[q.x.id]) ST.seen[fnv(q.x.id)] = 1;
    Q[q.k](q.x, h, { st: this.o.st, hint: this.o.hint, word: (o, ok) => { if (!ok) note(o.id, false, null); }, first: ok => { if (q.r !== undefined) return; q.r = ok ? 1 : 0; if (!q.again) { note(keyOf(q.k, q.x), ok, ruleFor(q.k, q.x)); if (ok) this.ok++; else { this.miss.push(q.x); if (this.o.back !== 0 && q.k !== 'writeS') this.L.push({ k: q.k, x: q.x, again: 1 }); } } else if (ok && q.x.id && ST.q[q.x.id]) { const m = ST.q[q.x.id]; m.b = 1; m.d = later(1); } SV.save(); this.bar(); }, done: auto => this.done(h, auto) });
    if (q.again) $('.qt', h).insertAdjacentHTML('beforebegin', '<span class="tag rt1">عاد إليك</span>');
  }
  done(h, auto) {
    if (!h.isConnected || this.host.firstChild !== h || h._ended) return; h._ended = true; const last = this.i + 1 >= this.L.length, b = el(`<div class="nxt"><button class="bt g" data-a="rn">${`<span>${last ? 'تمّت!' : 'التالي'}</span>`}${ico('next')}</button></div>`); h.append(b); h._next = () => { if (h._gone) return; h._gone = true; this.next(); };
    requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); if (auto) setTimeout(() => { if (h.isConnected && !$('.veil')) h._next(); }, 1150 / FAST); else { const x = $('button', b); if (x) x.focus({ preventScroll: true }); }
  }
  end() { this.o.fin({ ok: this.ok, all: this.all, p: Math.round(this.ok / Math.max(1, this.all) * 100), miss: this.miss }); }
}
ACT.rn = (a, b) => { const h = b.closest('.qhost'); if (h && h._next) h._next(); };

/* ---------- الشرح ---------- */
const DEVK = ['mach', 'waw', 'light', 'scale', 'count'], isLab = k => k.endsWith('lab'), devK = k => k.replace(/lab$/, '');
/* المشهد يكبر أو يصغر حتى يملأ المكان الخالي ولا يُحتاج إلى التمرير */
const FITK = [1.5, 1.38, 1.26, 1.15, 1.07, 1, .94, .88, .82, .76, .7, .64, .58, .52];
const wordsIn = n => { for (const w of n.querySelectorAll('.plt .pw > .wd, .plt .pw > .cells')) { const p = w.closest('.plt').getBoundingClientRect(), r = w.getBoundingClientRect(); if (p.width > 40 && r.width > p.width * .93) return false; } return true; };
const fitIn = (box, n) => { const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; n.classList.add('fitb'); for (const k of FITK) { n.style.width = (W / k).toFixed(1) + 'px'; if (n.offsetHeight * k <= H + 1 && n.scrollWidth <= W / k + 2 && (k <= 1 || wordsIn(n)) || k === FITK[FITK.length - 1]) { n.style.transform = `translate(-50%,-50%) scale(${k})`; n.dataset.k = k; break; } } };
/* كلمات المشهد التي تُسمع حين يصل إليها السطر المكتوب: كلمات الرسم، ومن الجملة ما بين قوسيها */
const exOf = v => { const R = new Set(), f = x => { if (Array.isArray(x)) return x.forEach(f); const t = String(x), B = t.match(/\{[^}]*\}/g); (B ? B.join(' ') : t).replace(/[{}.،؟!:؛«»]/g, '').split(/[ |]+/).forEach(w => { if (/[\u064b-\u0652]/.test(w)) R.add(w); }); }; f(v.slice(1)); return R; };
class Show {
  constructor(root, l, i, fin) {
    Object.assign(this, { root, l, fin, tok: 0, L: l.sc }); root.innerHTML = `<div class="bench"><div class="bin"></div></div><div class="labr"></div><section class="say1"><div class="rb">${ROBO('')}</div><div class="lns" aria-live="polite"></div></section><nav class="ctl"><button class="rnd" data-a="sh:-1" aria-label="السابق">${ico('right1')}</button><button class="rnd" data-a="sh:0" aria-label="أعد الشرح">${ico('again')}</button><button class="bt" data-a="sh:1"><span>التالي</span>${ico('next')}</button></nav>`;
    this.b = $('.bin', root); this.lns = $('.lns', root); this.lr = $('.labr', root); this.ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (this.b.isConnected) fitIn(this.b.parentNode, this.b); }) : null; if (this.ro) this.ro.observe(this.b.parentNode); this.key = e => { if ($('.veil')) return; if (e.key === 'ArrowLeft') this.act(1); else if (e.key === 'ArrowRight') this.act(-1); }; document.addEventListener('keydown', this.key); SHOW = this; this.to(clamp(i, 0, this.L.length - 1));
  }
  off() { this.tok++; TOK++; if (this.ro) this.ro.disconnect(); document.removeEventListener('keydown', this.key); if (SHOW === this) SHOW = null; }
  act(d) { if (d === 1) { if (this.i + 1 >= this.L.length) { this.off(); this.fin(); } else this.to(this.i + 1); } else if (d === -1) { if (this.i) this.to(this.i - 1); } else this.to(this.i); }
  lines(L) { this.lns.innerHTML = L.map(t => `<p class="ln">${lineHTML(t).html}</p>`).join(''); this.root.classList.toggle('mute1', !L.length); this.small(); }
  /* الكلام الطويل يصغر خطه درجة أو درجتين حتى تبقى الشاشة كلها أمامه بلا تمرير، ويبقى الرسم كبيرًا */
  small() { for (const t of [0, 1, 2]) { this.lns.dataset.t = t; this.fit(); if (document.documentElement.scrollHeight <= innerHeight + 2 && +this.b.dataset.k >= .82) return; } }
  fit() { fitIn(this.b.parentNode, this.b); }
  beat(on) { $('.ctl .bt', this.root).classList.toggle('beat', on); $('.rb', this.root).classList.toggle('talk', !on); }
  async to(i) {
    const my = ++this.tok, s = this.L[i], k = s.v[0], alive = () => my === this.tok && this.root.isConnected; VO.stop(); TOK++; this.i = i; if (this.onAt) this.onAt(i); $('[data-a="sh:-1"]', this.root).disabled = !i; $('.ctl .bt span', this.root).textContent = i + 1 >= this.L.length ? 'إلى التدريب' : 'التالي'; this.beat(false); this.lab = null; this.b.className = 'bin in2'; this.b.innerHTML = ''; this.lr.innerHTML = ''; this.root.classList.toggle('labs', isLab(k)); void this.b.offsetWidth; scrollTo(0, 0);
    const S = s.s || [], ex = exOf(s.v);
    if (DEVK.includes(devK(k))) {
      const W = s.v.slice(1).map(w => word(w, this.l.t)), lab = isLab(k), box = el('<div class="dbox"></div>'); this.b.append(box); if (lab) this.lr.append(el(`<div class="lab">${W.map((o, j) => `<button class="chip" data-a="lb:${j}" aria-label="${esc(o.w)}">${o.e ? emo(o.e) : ''}${HOLE(o)}</button>`).join('')}</div>`));
      const put = (o, first) => { const d = device(o, box); this.dev = d; this.fit(); const lev = $('.lev', box); if (lev && first) lev.classList.add('call'); return d; }; let ran = 0;
      this.run = async j => { if (j != null && W[j]) { put(W[j]); this.cur = j; $$('.lab .chip', this.lr).forEach((c, q) => c.classList.toggle('on', q === j)); } const d = this.dev, me = ++ran; const lev = $('.lev', box); if (lev) lev.classList.remove('call'); if (lab || !S.length || ran > 1) this.lines([]); if (!await d.run() || !alive() || me !== ran) return; const o = W[this.cur || 0]; if (lab) { const c = $$('.lab .chip', this.lr)[this.cur || 0]; if (c) { c.classList.add('done'); c.innerHTML = (o.e ? emo(o.e) : '') + WD(o); } } this.lines(lab || !S.length || ran > 1 ? d.why : [...S, ...d.why]); const P = $$('.ln', this.lns).slice(-d.why.length); for (let q = 0; q < d.why.length; q++) if (!await sayLine(P[q], d.why[q], ex) || !alive() || me !== ran) return; this.beat(true); const nx = $$('.lab .chip:not(.done)', this.lr)[0]; if (lab && nx) nx.classList.add('call1'); };
      this.cur = 0; put(W[0], true); if (lab) $('.lab .chip', this.lr).classList.add('on'); this.lines(S); for (const [j, t] of S.entries()) { if (!await sayLine($$('.ln', this.lns)[j], t, ex) || !alive()) return; await wait(180); } if (lab) { this.beat(true); return; } await wait(S.length ? 250 : 700); if (alive() && !ran) this.run(); return;
    }
    const v = VW[k](s.v, this.b, s, this.l); this.lines(S); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (alive()) this.fit(); }); for (let j = 0; j < S.length; j++) { v.hl(s.at ? s.at[j] : -1); const n = $$('.ln', this.lns)[j]; if (v.word) this.follow(n, v.word); if (!await sayLine(n, S[j], ex) || !alive()) return; await wait(260); if (!alive()) return; } v.hl(99); this.beat(true);
  }
  /* الكلمة التي تُقال الآن تضيء في الرسم أيضًا */
  follow(n, f) { const mo = new MutationObserver(() => { const x = $('.on', n); f(x ? bare(x.textContent).replace(/[^\u0621-\u064a]/g, '') : ''); }); mo.observe(n, { subtree: true, attributes: true, attributeFilter: ['class'] }); setTimeout(() => mo.disconnect(), 30000); }
}
let SHOW = null; ICO.right1 = 'M9 5l7 7-7 7';
ACT.sh = a => { if (SHOW) SHOW.act(+a); }; ACT.dv = () => { if (SHOW && SHOW.run) SHOW.run(); }; ACT.lb = (a, b) => { if (SHOW && SHOW.run) { b.classList.remove('call1'); SHOW.run(+a); } };

/* ---------- شاشة المحطة ---------- */
SCR.st = (root, id, o) => {
  const l = LS[id], d = DR[l.t]; root.style.setProperty('--dc', `var(--d${l.t})`); VO.want(l.sc.flatMap(s => [...(s.s || []), ...exOf(s.v)])); const hasS = l.sc.length, from = ST.at && ST.at.st === id ? ST.at.i : 0; let sh = null, dead = false;
  root.innerHTML = top1(l.n, { x: (hasS ? `<button class="bt s w skip" data-a="stgo">${'تدرّب'}</button>` : '') + voBt() }) + `<div class="bar" aria-hidden="true"></div><div class="stage"></div>`; const bar = $('.bar', root), stg = $('.stage', root);
  const dots = i => { bar.innerHTML = l.sc.map((_, j) => `<i class="${j === i ? 'n' : j < i ? 'ok' : ''}"></i>`).join(''); };
  const train = () => { if (dead) return; if (sh) { sh.off(); sh = null; } const sk = $('.skip', root); if (sk) sk.outerHTML = `<button class="bt s w skip" data-a="stsh">الشرح</button>`; ST.at = { st: id, i: 90 }; SV.save(); stg.className = 'stage qs'; if (o.train !== 0) VO.ready(() => { if (dead || sh || !root.isConnected) return; const T = tasksOf(l); VO.want(T.map(([k, x]) => [x.w, x.ev, x.z])); new Run(stg, T, { st: id, hint: !l.top, bar, fin: r => finish(l, r) }); }); };
  const show = i => { stg.className = 'stage show'; const sk = $('.skip', root); if (sk) { sk.outerHTML = `<button class="bt s w skip" data-a="stgo">تدرّب</button>`; } sh = new Show(stg, l, i, train); sh.onAt = j => { dots(j); ST.at = { st: id, i: j }; SV.save(); }; dots(i); };
  root._train = train; root._show = () => show(0); if (!hasS || from >= 90) train(); else show(from); return () => { dead = true; if (sh) sh.off(); TOK++; };
};
ACT.stgo = (a, b) => b.closest('.scr')._train(); ACT.stsh = (a, b) => b.closest('.scr')._show();
/* نهاية المحطة: النجوم تُحفظ إذا زادت، وقطعة جديدة للروبوت أول مرة */
const finish = (l, r) => { const st = r.p >= 90 ? 3 : r.p >= 70 ? 2 : 1, was = ST.s[l.id], first = !was; ST.s[l.id] = { st: Math.max(st, was ? was.st : 0), p: Math.max(r.p, was ? was.p : 0), n: (was ? was.n : 0) + 1, d: day() }; ST.at = null; const pt = partOf(l); if (first && pt && !ST.bot[pt[0]]) ST.bot[pt[0]] = pt[1]; SV.save(); go('fin', l.id, { swap: 1, r, st, first }); };
SCR.fin = (root, id, o) => {
  const l = LS[id], d = DR[l.t], st = o.st || stOf(l) || 1, nx = d.st[d.st.indexOf(l) + 1] || null, r = o.r, ms = r ? [...new Set(r.miss.filter(x => x && x.id))].slice(0, 6) : [], part = partOf(l); root.style.setProperty('--dc', `var(--d${l.t})`);
  root.innerHTML = `${top1(l.n, { back: 'go:door:' + l.t })}<section class="finb"><div class="fr">${ROBO('jump', { arm: 'up', mood: 'ok' })}</div><div class="bigst">${starRow(st)}</div>${r ? `<p class="cen big1">أجبتَ ${AR(r.ok)} من ${AR(r.all)} من أول مرة</p>` : ''}${o.first && part ? `<button class="plt gift" data-a="go:bot:${part[0]}"><i class="scw a"></i><i class="scw b"></i><span class="gp">${BOTPART(part[0], part[1])}</span><b>قطعة جديدة لروبوتك</b><small>${part[2]}</small></button>` : ''}${ms.length ? `<div class="plt mis"><small>كلمات ستعود إليك في المراجعة</small><div class="ex">${ms.map(missChip).join('')}</div></div>` : ''}<div class="bts">${nx ? `<button class="bt" data-a="go:st:${nx.id}"><span>المحطة التالية: ${nx.n}</span>${ico('next')}</button>` : `<button class="bt" data-a="go:home"><span>إلى الورشة</span></button>`}<button class="bt w" data-a="go:st:${id}">${ico('again')}<span>مرة أخرى</span></button></div></section>`;
  setTimeout(() => { if (root.isConnected) { SFX.big(); FX.rain(st === 3 ? 150 : 80); } }, 250);
};
const missChip = x => x.z ? `<button class="wb1" data-a="say:${x.z}">${hiAt(x.z, chop(x.z).map(y => y.c).lastIndexOf('ت'), colOf('ت', 'C'))}</button>` : x.op ? `<button class="wb1" data-a="say:${x.w}"><span class="wd">${x.op[0]}</span></button>` : x.txt ? parts(x.txt).filter(q => q.on).slice(0, 1).map(q => `<button class="wb1" data-a="say:${x.w}">${WD(wordIn(x, q.w))}</button>`).join('') : `<button class="wb1" data-a="say:${x.id}">${WD(x)}</button>`;

/* ---------- المراجعة: ما أخطأ فيه ---------- */
SCR.rev = root => {
  const D = due().slice(0, 12); root.innerHTML = top1('المراجعة', { x: voBt() }) + `<div class="bar" aria-hidden="true"></div><div class="stage qs"></div>`; const stg = $('.stage', root);
  if (!D.length) { const n = Object.keys(ST.q).length; stg.innerHTML = `<section class="finb">${ROBO('', { arm: 'up', mood: 'ok' })}<p class="cen big1">لا شيء للمراجعة اليوم</p><p class="cen mut">${n ? cnt(n, 'كلمة تنتظر', 'كلمتان تنتظران', 'كلمات تنتظر', 'كلمة تنتظر') + ' يومها لتعود إليك.' : 'كل كلمة تخطئ فيها ستعود إليك هنا بعد يوم، ثم بعد أيام، حتى تثبت.'}</p><div class="bts"><button class="bt" data-a="go:home">إلى الورشة</button></div></section>`; return; }
  const T = D.map(id => { const it = ITEM[id], o = it.o, m = ST.q[id]; return it.k === 'w' ? [o.L === 'yy' ? 'ya' : m.b >= 2 || m.n > 1 ? 'write' : one(['pick', 'spell']), o] : it.k === 'l' ? ['fix', o] : it.k === 'g' ? ['gap', o] : ['build', o]; });
  new Run(stg, T, { hint: 1, bar: $('.bar', root), fin: r => { stg.innerHTML = `<section class="finb"><div class="fr">${ROBO('jump', { arm: 'up', mood: 'ok' })}</div><p class="cen big1">راجعتَ ${cnt(r.all, 'كلمة', 'كلمتين', 'كلمات')}، وثبتت ${AR(r.ok)}</p><p class="cen mut">ما أخطأتَ فيه يعود غدًا.</p><div class="bts">${due().length ? `<button class="bt" data-a="go:rev">أكمل المراجعة</button>` : ''}<button class="bt ${due().length ? 'w' : ''}" data-a="go:home">إلى الورشة</button></div></section>`; $('.bar', root).innerHTML = ''; SFX.big(); FX.rain(90); } });
};
