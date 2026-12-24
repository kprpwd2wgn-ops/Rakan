/* ===== رحلة اليوم: خطوات قليلة تبدأ وتنتهي، ثم سمر حول النار، ومهمة ليوم غد ===== */
const goDay = () => ST.go && ST.go.d === day() ? ST.go : null;
const DAY = {
  make() {
    const L = []; if (due().length) L.push(['q', '']); const U = STN.filter(s => !doneSt(s)), c0 = U[0] && U[0].ch, S = c0 ? U.filter(s => s.ch === c0).slice(0, 2) : []; S.forEach(s => L.push(['s', s.key]));
    if (!S.length) { const w = STN.filter(s => s.k !== 'game').sort((a, b) => (ST.s[a.key].st - ST.s[b.key].st) || (ST.s[a.key].d < ST.s[b.key].d ? -1 : 1))[0]; L.push(['s', w.key]); }
    const c = c0 || CH[CH.length - 1], h = [...c.heroes, ...GR.flatMap(g => g.h)].find(x => !ST.h[x]) || Object.keys(ST.h).sort((a, b) => ST.h[a].d < ST.h[b].d ? -1 : 1)[0]; L.push(['h', h]);
    if (!S.some(s => s.k === 'game')) { const G = GAMES().filter(g => !GM[g].ch); L.push(['g', G.sort((a, b) => ((ST.g[a] || {}).n || 0) - ((ST.g[b] || {}).n || 0))[0]]); }
    L.push(['f', '']); ST.go = { d: day(), i: 0, L, m: '' }; SV.save(); return ST.go;
  },
  get() { return goDay() || this.make(); }, on() { const g = goDay(); return g && g.i > 0 && g.i < g.L.length ? g : null; },
  cur() { const g = goDay(); return g && g.L[g.i]; }, is(k, a) { const c = this.cur(); return !!c && this.live && c[0] === k && (k === 'q' || k === 'f' || c[1] === a); }, next() { const g = goDay(); if (g) { g.i++; SV.save(); } },
};
const STEP = ([k, a]) => k === 'q' ? ['openbook', 'أسئلة عائدة', 'لتثبت في ذاكرتك'] : k === 's' ? (s => [s.ic, s.t, s.ch.t])(STN.find(s => s.key === a)) : k === 'h' ? [HE[a].ic, HE[a].t, 'نجم اليوم'] : k === 'g' ? [GM[a].ic, GM[a].t, 'لعبة اليوم'] : ['fire', 'سمر حول النار', 'نهاية رحلة اليوم'];
SCR.day = root => {
  const G = DAY.get(), end = G.i >= G.L.length, ms = ST.ms && ST.ms.d < day() && HE[ST.ms.h]; DAY.live = true; CUR.amb = 'wind';
  root.innerHTML = `<div class="dayv"><canvas></canvas>${top1('رحلة اليوم')}</div><div class="wool dayb"><div class="scroll"><div class="cw">${ms && !G.i ? `<div class="oath">${HUDA('up')}<div><p>مهمة أمس من قصة <b>${ms.t}</b>:</p><p class="q">${ms.mission}</p><div class="row wrap">${bt('نعم، أنجزتُها', 'ms:1', 'g sm', 'check')}${bt('ليس بعد', 'ms:0', 'w sm')}</div></div></div>` : ''}
  <ol class="steps">${G.L.map((x, i) => { const [ic, t, s] = STEP(x); return `<li class="${i < G.i ? 'done' : i === G.i ? 'cur' : ''}"><span class="nd">${i < G.i ? ico('check') : ob(ic)}</span><span class="nt"><b>${t}</b><small>${s}</small></span></li>`; }).join('')}</ol></div></div><div class="stick2">${end ? bt('إلى المخيّم', 'go:camp', 'big g', 'home') : bt(G.i ? 'الخطوة التالية: ' + STEP(G.L[G.i])[1] : 'هيا بنا!', 'step', 'big beat', 'next')}</div></div>`;
  stage($('canvas', root), `road:${HOUR()}`); setTimeout(() => { const c = $('.steps .cur', root); if (c && G.i > 2) c.scrollIntoView({ block: 'center' }); }, 30);
};
ACT.step = () => { const c = DAY.cur(); if (!c) return go('camp'); const [k, a] = c; if (k === 'q') go('rev', 'day'); else if (k === 's') go('st', a); else if (k === 'h') go('he', a); else if (k === 'g') go('game', a); else go('fire'); };
ACT.ms = (a, b) => { const h = ST.ms.h, box = b.closest('.oath'); if (+a) { ST.h[h] && (ST.h[h].m = 2); earn(5); SFX.ok(); burstAt(b, 40); toast('أحسنت! +٥ تمرات', 'dates'); box.remove(); } else { toast('لا بأس، حاول اليوم!', 'hands'); box.remove(); } delete ST.ms; SV.save(); refresh(); badges(900); };
/* الأسئلة العائدة: ما أخطأ فيه يعود بعد أيام حتى يثبت */
SCR.rev = (root, mode) => {
  const D = mode === 'day', Q = due().slice(0, D ? 5 : 10); if (!Q.length) { if (D && DAY.is('q')) DAY.next(); return go(D ? 'day' : 'lib', null, { swap: 1 }); }
  const p = new Player(root, Q.map(q => { const { from, he, ...x } = q; return { ...x, v: x.v || (from ? from.ch.v : he.b[0].v) }; }), { t: 'أسئلة عائدة', fin: r => { const n = earn(r.ok + 1); if (D && DAY.is('q')) DAY.next(); SV.save(); prize(root, { h: 'راجعتَ وثبّتّ!', t: `${AR(r.ok)} من ${AR(r.all)} من أول مرة`, ic: 'openbook', n, bts: D ? bt('أكمل رحلة اليوم', 'go:day', 'big', 'next') : bt('مكتبتي', 'go:lib', 'big', 'book') }); } }); return () => p.off();
};
/* سمر حول النار */
SCR.fire = root => {
  const G = DAY.get(), t = day(), S = Object.keys(ST.s).filter(k => ST.s[k].d === t).map(k => STN.find(s => s.key === k)), H = Object.keys(ST.h).filter(k => ST.h[k].d === t), first = G.i < G.L.length; if (first) { G.i = G.L.length; today().go = 1; } const k = streak(), n = first ? earn(15 + Math.min(k, 7) * 2) : 0, m = ST.ms && HE[ST.ms.h], nx = STN.find(s => !doneSt(s)); SV.save(); CUR.amb = 'fire';
  root.innerHTML = `<canvas class="bg"></canvas><div class="scroll"><div class="fir"><h1>سمر حول النار</h1><div class="hrow">${HUDA('up')}<div class="say"><p>${S.length || H.length ? `اليوم مشينا مع ${[...S.map(s => `«${s.t}»`), ...H.map(h => HE[h].t)].join('، و')}.` : 'كان يومًا جميلًا في القافلة.'}</p></div></div><canvas class="bf" aria-hidden="true"></canvas><p class="stk big1">${cnt(k || 1, 'يوم', 'يومان', 'أيام', 'يومًا')} والنار مشتعلة${k > 1 ? ' متتالية' : ''}</p>${n ? `<p class="dt">${ob('dates')}<b>+${AR(n)}</b> تمرة</p>` : ''}${m ? `<div class="card oathc"><b>${ob('hands')}مهمة الغد من قصة ${m.t}</b><p>${m.mission}</p><button class="bt g" data-a="vow">أعدك!</button></div>` : ''}${nx ? `<p class="tz"><b>غدًا في الرحلة:</b> «${nx.t}»</p>` : ''}<div class="bts">${bt('إلى اللقاء غدًا', 'go:camp', 'big', 'home')}</div></div></div>`; stage($('canvas.bg', root), 'hub:deep'); fireOn($('.bf', root), 1.1); if (first) setTimeout(() => { if (!root.isConnected) return; SFX.flame(); FX.rain(130); const d = $('.dt', root); if (d) flyDates(d, n); }, 700); badges(2600);
};
ACT.vow = (a, b) => { ST.go.m = '1'; SV.save(); b.outerHTML = `<p class="gold">${ico('check')} وعدتَ هُدى، وستسألك غدًا</p>`; SFX.ok(); };

/* ---------- الأوسمة الصغيرة ---------- */
const cntM = () => Object.values(ST.h).filter(x => x.m === 2).length, gDone = () => GR.filter(g => nLit(g) === g.h.length).length;
const BADGE = [
  ['first', 'أول خطوة', 'prints', 'أكمل محطة واحدة', () => Object.keys(ST.s).length >= 1], ['ch1', 'أول قفل', 'key', 'أكمل رحلة كاملة', () => letters() >= 1], ['ch4', 'نصف الطريق إلا قليلًا', 'compass', 'أكمل أربع رحلات', () => letters() >= 4], ['ch8', 'رحّالة', 'camel', 'أكمل ثماني رحلات', () => letters() >= 8], ['ch12', 'حامل السرّ', 'lantern', 'أكمل الرحلات كلها', () => letters() >= CH.length],
  ['gold', 'رحلة من ذهب', 'medal', 'ثلاث نجوم في كل محطات رحلة', () => CH.some(c => c.st.every(s => (ST.s[s.key] || {}).st === 3))], ['h5', 'خمسة نجوم', 'star', 'أضئ خمسة نجوم في السماء', () => Object.keys(ST.h).length >= 5], ['h20', 'عشرون نجمًا', 'crescent', 'أضئ عشرين نجمًا', () => Object.keys(ST.h).length >= 20], ['g1', 'أول كوكبة', 'kite', 'أكمل كوكبة كاملة', () => gDone() >= 1], ['g5', 'خمس كوكبات', 'lamps', 'أكمل خمس كوكبات', () => gDone() >= 5], ['h72', 'السماء كلها', 'sun', 'أضئ كل النجوم', () => Object.keys(ST.h).length >= DATA.he.length],
  ['d3', 'ثلاثة أيام', 'candle', 'أكمل رحلة اليوم ثلاثة أيام متتالية', () => streak() >= 3], ['d7', 'أسبوع كامل', 'fire', 'سبعة أيام متتالية', () => streak() >= 7], ['d30', 'شهر من نور', 'lamps', 'ثلاثون يومًا متتالية', () => streak() >= 30], ['vow1', 'وعد ووفى', 'hands', 'أنجز مهمة من مهمات الصحابة', () => cntM() >= 1], ['vow10', 'صاحب الهمّة', 'heart', 'أنجز عشر مهمات', () => cntM() >= 10],
  ['eye', 'صاحب الفراسة', 'falcons', 'خمسة عشر توقّعًا صحيحًا', () => ST.fr >= 15], ['play', 'لاعب ماهر', 'horse', 'العب خمس ألعاب مختلفة', () => Object.keys(ST.g).length >= 5], ['g3', 'بطل الميدان', 'target', 'ثلاث نجوم في خمس ألعاب', () => Object.values(ST.g).filter(x => x.st === 3).length >= 5], ['oas', 'صاحب الواحة', 'palm', 'ازرع عشرة أشياء في واحتك', () => Object.keys(ST.own).length >= 10],
];
const badges = (ms = 0) => { const N = BADGE.filter(b => !ST.b[b[0]] && b[4]()); if (!N.length) return; N.forEach(b => { ST.b[b[0]] = day(); }); SV.save(); setTimeout(() => N.forEach(b => toast(`وسام جديد: ${b[1]}`, b[2], 2400)), ms); };
