/* ===== الألعاب =====
   GAMES[اسم] = {t اسمها، sub سطر قصير، how كيف نلعب (يُكتب ولا يُقال)، need الدرس الذي يسبقها في رحلة اليوم، ears لعبة تُسمع فلا تظهر بلا صوت، play(G)}.
   G اللعبة الجارية: area مكانها، st شريط حالها، ok وno ما أصابه من أول مرة وما أخطأ فيه، hint() ما الذي يُضغط الآن (للتجربة الآلية).
   النجوم من صحة الجواب لا من السرعة، إلا سباق الدقيقة */
let GM = null;
/* الأنواع التي تدخل في الألعاب: ما تعلّمه، ومعه السهل دائمًا */
const GKIN = () => [...new Set([...KNOWK(), 'sal', 'fa3', 'faa'])];
const GDIR = () => { const K = KNOWN(); return K.length ? K : ['pm']; };
const gdots = (G, n, of) => { G.st.innerHTML = of > 10 ? `<b class="gnum">${AR(n)}<small>/${AR(of)}</small></b>` : `<span class="gdt" role="img" aria-label="${AR(n)} من ${AR(of)}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; };
const still = G => !G.over && G.area.isConnected;
/* اختيارات تحت المسرح [[ما يُكتب، سبب الخطأ أو لا شيء للصحيح]]: الخطأ يُشطب ويُكتب سببه، وتنتهي بالصحيح. F سطر السبب، d الاتجاه الذي يُحسب له */
const gpick = (G, S, O, F, L, v, d = null) => new Promise(done => {
  let miss = 0; O.className = 'qo ' + (L.length === 4 ? 'g2' : 'col3'); O.replaceChildren(); F.textContent = '';
  mixUp(L).forEach(([h, why]) => {
    const b = el(`<button class="qb">${h}</button>`); O.append(b); if (!why) G.hint = () => b.disabled ? null : b;
    b.onclick = () => {
      if (why) { SFX.no(); b.disabled = true; b.classList.add('no'); S.cls('no', 600); if (!miss++) { G.no++; note(v, d, false, why); } const l = whyLine(why); F.textContent = tk(l); tell(l); return; }
      G.hint = () => null; SFX.ok(); $$('.qb', O).forEach(x => { x.disabled = true; }); b.classList.add('ok'); F.textContent = ''; if (!miss) { G.ok++; note(v, d, true); } done();
    };
  });
});

/* ---------- الرسوم ---------- */
const MINI = (t, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${CHAM({ t, skin: ST.skin })}</g>`;
const gsvg = s => `<svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
const BOUGH = '<path d="M-6 116Q90 104 206 116v12Q90 116-6 126Z" fill="#8A5A3B" class="ln"/>';
const BUG = c => `<svg class="bugs" viewBox="-36 -28 72 54" aria-hidden="true"><g class="wn"><ellipse class="ln" cx="-17" cy="-11" rx="17" ry="9" transform="rotate(28 -17 -11)" fill="#E3F5FF"/><ellipse class="ln" cx="17" cy="-11" rx="17" ry="9" transform="rotate(-28 17 -11)" fill="#E3F5FF"/></g><ellipse class="ln" cy="7" rx="16" ry="14" fill="${c}"/><circle class="ln" cx="-8" cy="-2" r="8" fill="#fff"/><circle class="ln" cx="8" cy="-2" r="8" fill="#fff"/><circle cx="-7" cy="-1" r="3.500" fill="#12352B"/><circle cx="7" cy="-1" r="3.500" fill="#12352B"/><path class="ln" d="M-5 13q5 4 10 0" fill="none"/></svg>`;
const WORM = '<g class="worm"><path class="ln" d="M-34 34Q-40 4-18 2-2 0-2 16-2 30 12 28 26 26 24 2 22-26 0-26-20-26-20-8" fill="none" style="stroke-width:26"/><path d="M-34 34Q-40 4-18 2-2 0-2 16-2 30 12 28 26 26 24 2 22-26 0-26-20-26-20-8" fill="none" stroke="#FF9BB3" stroke-width="17" stroke-linecap="round"/><circle class="ln" cx="-7" cy="-31" r="9" fill="#fff"/><circle class="ln" cx="11" cy="-31" r="9" fill="#fff"/><circle cx="-7" cy="-30" r="4" fill="#12352B"/><circle cx="11" cy="-30" r="4" fill="#12352B"/></g>';
const ENG = '<svg class="eng" viewBox="0 0 96 132" aria-hidden="true"><g class="puf"><circle cx="24" cy="18" r="10"/><circle cx="40" cy="6" r="8"/><circle cx="12" cy="4" r="6"/></g><path class="ln" d="M16 56V34h18v22Z" fill="#E4577A"/><path class="ln" d="M52 100V28h40v72Z" fill="#E4577A"/><path class="ln" d="M60 38h24v24H60Z" fill="#CDEBFF"/><rect class="ln" x="8" y="54" width="54" height="46" rx="14" fill="#FFC62E"/><circle class="ln" cx="22" cy="72" r="6" fill="#fff"/><circle class="ln" cx="42" cy="72" r="6" fill="#fff"/><circle cx="21" cy="73" r="2.500" fill="#12352B"/><circle cx="41" cy="73" r="2.500" fill="#12352B"/><path class="ln" d="M24 86q8 7 16 0" fill="none"/><circle class="ln wh" cx="26" cy="112" r="15" fill="#8FA79A"/><circle class="ln wh" cx="74" cy="112" r="15" fill="#8FA79A"/><circle cx="26" cy="112" r="4" fill="#12352B"/><circle cx="74" cy="112" r="4" fill="#12352B"/></svg>';
/* عين فعلول على ظهر البطاقة */
const EYE = '<svg viewBox="-34 -34 68 68" aria-hidden="true"><circle class="ln" r="29" fill="#8CCB3F"/><circle r="21" fill="#5E9E22"/><circle r="16" fill="#fff"/><circle cx="-3" r="9" fill="#12352B"/><circle cx="-6" cy="-3" r="3" fill="#fff"/></svg>';
const TXT = (s, x, y, z, c = '#12352B') => `<text x="${x}" y="${y}" text-anchor="middle" class="nskt" style="font-size:${z}px;fill:${c}">${s}</text>`;
const GART = {
  cmd: () => gsvg(BOUGH + MINI('a', 74, 18, .5) + '<path class="ln" d="M6 12h82v42H56L44 68V54H6Z" fill="#fff"/>' + TXT('اِقْفِزْ!', 47, 43, 27)),
  tel: () => gsvg(BOUGH + MINI('p', 106, 43, .37) + `<g class="talk" transform="translate(2 0) scale(.6)">${FONE.replace(/<\/?svg[^>]*>/g, '')}</g>`),
  fly: () => gsvg(BOUGH + MINI('m', 84, 30, .44) + '<path d="M96 76Q70 60 44 38" stroke="#E4577A" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(36 32) scale(.8)">' + BUG('#8AB6F9').replace(/<\/?svg[^>]*>/g, '') + '</g>'),
  train: () => gsvg(`<path class="ln" d="M0 121h200" fill="none"/><g transform="translate(4 38) scale(.62)">${ENG.replace(/<\/?svg[^>]*>/g, '')}</g>` + [['#F28C28', 68], ['#27B583', 112], ['#9464DB', 156]].map(([c, x]) => `<rect class="ln" x="${x}" y="58" width="38" height="46" rx="6" fill="${c}"/><rect class="ln" x="${x + 6}" y="48" width="26" height="16" rx="4" fill="#F3DDB3"/><circle class="ln" cx="${x + 10}" cy="110" r="8" fill="#8FA79A"/><circle class="ln" cx="${x + 28}" cy="110" r="8" fill="#8FA79A"/>`).join('')),
  fix: () => gsvg('<rect class="ln" x="14" y="26" width="172" height="86" rx="18" fill="#fff"/>' + TXT('يَكْتُبْ', 92, 84, 50) + `<g transform="translate(146 42) scale(.72)">${WORM}</g>`),
  mem: () => gsvg([['#F28C28', 'كَتَبَ', -9, 40], ['#27B583', 'يَكْتُبُ', 0, 100], ['#9464DB', 'اُكْتُبْ', 9, 160]].map(([c, w, r, x]) => `<g transform="translate(${x} 68) rotate(${r})"><rect class="ln" x="-28" y="-42" width="56" height="84" rx="10" fill="${c}"/><rect x="-21" y="-24" width="42" height="48" rx="6" fill="#fff"/>${TXT(w, 0, 9, 21)}</g>`).join('')),
  race: () => gsvg(BOUGH + MINI('n', 92, 34, .42) + '<g transform="translate(52 62)"><path class="ln" d="M-8-50H8v12H-8Z" fill="#E4577A"/><circle class="ln" r="38" fill="#fff"/><path d="M0 0V-38A38 38 0 0 1 36 12Z" fill="#FFC62E"/><path class="ln" d="M0-24V0L16 10" fill="none"/></g>'),
};

/* ---------- إطار اللعبة ---------- */
/* لعبة السمع تظهر حيث توجد الجمل المسجّلة؛ وإذا أطفأ الطفل الصوت بقيت، وزرها يشغّله */
const GALL = () => Object.keys(GAMES).filter(k => !GAMES[k].ears || canHear());
SCR.games = root => { root.innerHTML = `${top1('الألعاب')}<div class="gms">${GALL().map(k => { const g = GAMES[k], r = ST.G[k]; return `<button class="gm" data-a="go:game:${k}"><span class="gart">${GART[k]()}</span><b>${g.t}</b><small>${g.sub}</small>${r && r.n ? `<span class="gsr">${starRow(r.st)}${r.hi ? `<em>أفضل عدد: ${AR(r.hi)}</em>` : ''}</span>` : '<span class="nw">جديدة</span>'}</button>`; }).join('')}</div>`; if (!VO.idx) VO.ready(() => { if (root.isConnected) SCR.games(root); }); };
SCR.game = (root, arg) => {
  const [a, j] = String(arg || 'fly').split(':'), id = GAMES[a] && (!VO.idx || GALL().includes(a)) ? a : 'fly', g = GAMES[id], mute = g.ears && !ST.set.vo;
  root.innerHTML = `<header class="top play"><button class="rnd" data-a="gquit" aria-label="خروج">${ico('close')}</button><h1>${g.t}</h1><div class="gst" aria-live="polite"></div></header><div class="gmr" data-g="${id}"><section class="gin"><div class="gart">${GART[id]()}</div><p class="rl">${g.how}</p><button class="bt g big puls" data-k>${ico(mute ? 'say' : 'play')}<span>${mute ? 'شغّل الصوت والعب' : 'العب'}</span></button></section></div>`;
  const G = GM = { id, g, day: j === 'day', root, area: $('.gmr', root), st: $('.gst', root), ok: 0, no: 0, over: false, off: [] }, b = $('[data-k]', root);
  G.hint = () => b; b.onclick = async () => { if (g.ears && !canHear()) { await VO.load(); if (G.over || G.on) return; if (!canHear()) return void toast('الأصوات لم تصل بعد', 'mute'); } if (mute) { ST.set.vo = 1; SV.save(); } SFX.whoosh(); G.hint = () => null; G.area.replaceChildren(); G.on = true; g.play(G); };
  return () => { G.over = true; G.off.forEach(f => f()); G.off = []; if (GM === G) GM = null; };
};
ACT.gquit = async () => { const G = GM; if (G && G.on && !G.over && G.ok + G.no > 2 && !(await ask('نوقف اللعبة؟', 'لن تُحسب هذه الجولة.', 'نعم', 'أكمل اللعب'))) return; back1(); };
const gEnd = (G, o = {}) => {
  if (G.over) return; G.over = true; G.off.forEach(f => f()); G.off = []; ALIVE.forEach(s => s.end()); ALIVE = []; const r = G.ok + G.no ? G.ok / (G.ok + G.no) : 1, st = o.st || (r >= .88 ? 3 : r >= .65 ? 2 : 1), was = (ST.G[G.id] || {}).hi || 0; starsUp('G', G.id, st); if (G.day) stepDone();
  if (o.score) { ST.G[G.id].hi = Math.max(was, o.score); SV.save(); }
  endScreen(G.root, { t: G.g.t, st, sub: (o.sub || '') + (o.score && o.score > was && was ? ' رقم جديد لك!' : ''), more: G.day ? `<button class="bt g big" data-a="dnext">${ico('next')}<span>أكمل الرحلة</span></button>` : `<button class="bt g big" data-a="swap:game:${G.id}">${ico('again')}<span>مرة أخرى</span></button>` });
};

const GAMES = {
  /* ---------- مُرْ فعلول: أمر، ثم «ماذا يفعل الآن؟»، ثم «ماذا فعل؟» ---------- */
  cmd: {
    t: 'مُرْ فعلول', sub: 'قل له «اِقْفِزْ» فيقفز', how: 'اختر فعل الأمر ليفعل فعلول ما تطلبه. ثم قل: ماذا يفعل الآن؟ وماذا فعل؟', need: '',
    play: async G => {
      G.area.innerHTML = '<div class="cst stg" data-t="a"></div><section class="cbox"><p class="qp"></p><p class="sen bub"></p><div class="qo"></div><p class="rw" aria-live="polite"></p></section>';
      const S = stageIn($('.cst', G.area), { solo: 1, side: 2, sc: [.8, .7], t: 'a' }), P = mixUp(Object.keys(ACTS)).slice(0, 5), Q = $('.qp', G.area), B = $('.bub', G.area), O = $('.qo', G.area), F = $('.rw', G.area), hard = !!ST.L.ma1;
      const ASKS = { a: 'مُرْ فعلول! أيّ فعل يأمره؟', m: 'ماذا يفعل فعلول الآن؟', p: 'توقّف. ماذا فعل فعلول؟' };
      const step = async (p, t) => {
        const v = VB[p], w = t === 'p' ? v.p.replace(/^اِ/, 'ا') : v[t], full = actSay(p, t); S.tense(t); $('.cst', G.area).dataset.t = t; Q.textContent = ASKS[t];
        const put = x => { B.innerHTML = full.split(w).map(tk).join(x ? `<b class="vb" data-t="${t}">${tk(w)}</b>` : `<span class="gap" data-t="${t}"><i></i></span>`); }; put(0);
        const L = [[w, ''], ...['p', 'm', 'a'].filter(x => x !== t).map(x => [v[x], ISW[x]])]; if (hard) L.push(...wrongs(v, t, 1, 2.6));
        await gpick(G, S, O, F, L.map(([h, why]) => [wd(h), why]), v); put(1); return full;
      };
      for (let i = 0; i < P.length && still(G); i++) {
        gdots(G, i, P.length); const say = async s => { const r = await tell(s); if (still(G)) await wait(r === 'end' ? 500 : 1700); };
        const f = await step(P[i], 'a'); if (!still(G)) return; const stop = doAct(S, ACTS[P[i]][0]); G.off = [stop]; await say(f); if (!still(G)) return;
        const m = await step(P[i], 'm'); await say(m); if (!still(G)) return; stop(); S.cls('hop', 700); const d = await step(P[i], 'p'); burstAt($('.cst', G.area), 22); await say(d);
      }
      if (still(G)) { gdots(G, P.length, P.length); gEnd(G, { sub: 'أمرته، ورأيته، وحكيت عنه.' }); }
    },
  },
  /* ---------- هاتف الغابة: جمل كاملة بصوت حامد (ears.js) ---------- */
  tel: { t: 'هاتف الغابة', sub: 'اسمع الجملة والتقط فعلها', how: 'ترنّ زهرة الهاتف. المسها واسمع الجملة، ثم اختر الفعل الذي سمعته، وحوّله.', need: 'pm1', ears: 1, play: G => TEL(G) },
  /* ---------- لسان فعلول: ذباب عليه أفعال، ونأكل زمنًا واحدًا ---------- */
  fly: {
    t: 'لسان فعلول', sub: 'كُل الزمن المطلوب وحده', how: 'الذباب يحمل أفعالًا. المس كل ذبابة عليها الزمن المطلوب، واترك الباقي يطير.', need: 'kin4',
    play: G => {
      G.area.innerHTML = '<p class="ftop"></p><div class="fst stg"></div>'; const H = $('.fst', G.area), N = $('.ftop', G.area), OR = mixUp(['p', 'm', 'a']), S = stageIn(H, { solo: 1, side: 1, sc: [.4, .6], t: OR[0] }); let T = OR[0], r = 0, got = 0, L = [], last = performance.now(), gap = 0, busy = false, queue = null, msg = 0; const LH = (() => { const b = el(`<button class="bug">${BUG('#fff')}<span class="nsk">كَتَبَ</span></button>`); H.append(b); const n = b.offsetHeight; b.remove(); return Math.min(innerWidth > 759 ? 124 : 94, Math.max(60, H.clientHeight - n - 20)); })(), COL = ['#8AB6F9', '#FF9BB3', '#FFD35C', '#B9C6BF', '#7FD6D0'];
      const head = () => { N.className = 'ftop'; N.innerHTML = `<span>المس كل فعل</span>${chip(T)}`; gdots(G, r * 5 + got, 15); };
      const put = (b, k = 1) => { b.n.style.transform = `translate(${b.x.toFixed(1)}px,${(b.y + (b.eat ? 0 : Math.sin(b.a) * 7)).toFixed(1)}px)${k === 1 ? '' : ` scale(${k.toFixed(3)})`}`; };
      const spawn = () => {
        const W = H.clientWidth, lanes = Math.max(2, Math.floor(H.clientHeight * .7 / LH)), max = lanes * Math.max(1, Math.round(W / 430)); if (L.length >= max) return false;
        const free = Array.from({ length: lanes }, (_, i) => i).filter(i => !L.some(b => b.lane === i && (b.dir > 0 ? b.x < 170 : b.x > W - 170 - b.w))); if (!free.length) return false; const lane = one(free), dir = lane % 2 ? -1 : 1, need = !L.some(b => b.t === T && !b.eat && !b.gone), t = need || Math.random() < .42 ? T : one(['p', 'm', 'a'].filter(x => x !== T)); let v, k = 0; do v = pickV({ k: G.lv || (G.lv = [...new Set([...EASY, ...KNOWK()])]) }); while (L.some(b => b.v === v) && k++ < 9);
        const n = el(`<button class="bug">${BUG(one(COL))}${wd(v[t])}</button>`), b = { n, v, t, lane, dir, a: Math.random() * TAU, sp: clamp(W / 9, 38, 84) * (.85 + Math.random() * .35) * (1 + r * .12) }; H.append(n); b.w = n.offsetWidth; b.x = dir > 0 ? -b.w : W; b.y = 10 + lane * LH; put(b); L.push(b); const f = () => hit(b); n.onpointerdown = f; n.onclick = f; return true;
      };
      const kill = b => { b.n.remove(); L = L.filter(x => x !== b); };
      const hit = async b => {
        if (b.eat || b.gone || G.over) return; if (busy) { queue = b; return; }
        if (b.t !== T) { b.gone = true; G.no++; note(b.v, null, false); SFX.no(); S.cls('no', 600); b.n.classList.add('gone'); b.n.insertAdjacentHTML('beforeend', chip(b.t)); const l = whyLine(ISW[b.t]); N.className = 'ftop rw'; N.textContent = tk(l); clearTimeout(msg); msg = setTimeout(() => { if (still(G)) head(); }, 2400 * SPEED); tell(l); return; }
        b.eat = true; busy = true; got++; G.ok++; note(b.v, null, true); const t = b.t; await S.lick({ x: b.x + b.w / 2, y: b.y + 24 }, () => { SFX.pop(); b.n.classList.add('cau'); }, (q, out, k) => { if (!out) { b.x = q.x - b.w / 2; b.y = q.y - 24; put(b, 1 - k * .8); } });
        kill(b); busy = false; if (!still(G)) return; SFX.gulp(); S.cls('gulp', 420); tell(b.v[t]); if (got === 5) { got = 0; r++; if (r === 3) { gdots(G, 15, 15); G.hint = () => null; await wait(900); return gEnd(G, { sub: 'أكل فعلول ١٥ ذبابة.' }); } T = OR[r]; clearTimeout(msg); S.tense(T); H.dataset.t = T; S.cls('hop', 700); SFX.swish(); toast(`الآن: ${TNA[T]}`, 'leaf', 1500); } head(); const q = queue; queue = null; if (q && !q.gone && L.includes(q) && q.t === T) hit(q);
      };
      const tick = ms => {
        if (!still(G)) return; requestAnimationFrame(tick); const dt = Math.min(.05, Math.max(0, ms - last) / 1000) * Math.min(4, 1 / SPEED), W = H.clientWidth; last = ms; if (document.hidden || $('.veil')) return; gap -= dt; if (gap <= 0) gap = spawn() ? .95 : .25;
        [...L].forEach(b => { if (b.eat) return; b.a += dt * 2.6; b.x += b.dir * b.sp * dt; if (b.gone) b.y -= 190 * dt; put(b); if (b.x < -b.w - 8 || b.x > W + 8 || b.y < -130) kill(b); });
      };
      H.dataset.t = T; head(); G.hint = () => { const b = !busy && L.find(x => x.t === T && !x.eat && !x.gone && x.x > 0 && x.x < H.clientWidth - x.w); return b ? b.n : null; }; requestAnimationFrame(tick);
    },
  },
  /* ---------- قطار الأزمنة: كل حقيبة إلى عربتها ---------- */
  train: {
    t: 'قطار الأزمنة', sub: 'كل حقيبة إلى عربتها', how: 'على كل حقيبة فعل. ضعها في عربتها: ماضٍ، أو مضارع، أو أمر. وحين يمتلئ القطار يمشي.', need: 'kin4',
    play: G => {
      G.area.innerHTML = `<div class="tq"><div class="tnx" aria-hidden="true"></div><div class="tcur"></div></div><p class="rw" aria-live="polite"></p><div class="rail"><div class="train">${['p', 'm', 'a'].map(t => `<button class="wag" data-t="${t}" aria-label="عربة ${TNA[t]}"><span class="sl"><i></i><i></i><i></i></span><b>${TN[t]}</b><u></u><u></u></button>`).join('')}${ENG}</div></div>`;
      const C = $('.tcur', G.area), X = $('.tnx', G.area), F = $('.rw', G.area), TR = $('.train', G.area), W = $$('.wag', G.area), box = (x, c = '') => `<div class="box ${c}"><i></i>${wd(x.v[x.t])}</div>`; let q = [], n = 0, fill, cur, busy = false, miss = 0, trip = 0; const K = [...new Set([...EASY, ...KNOWK()])];
      const load = () => { fill = { p: 0, m: 0, a: 0 }; $$('.sl i', TR).forEach(i => { i.innerHTML = ''; i.className = ''; }); q = mixUp(['p', 'p', 'p', 'm', 'm', 'm', 'a', 'a', 'a']).map(t => ({ t, v: pickV({ k: K, l: trip ? 2 : 1, f: v => v.p !== v.a }) })); }; /* شَمَّ ماضٍ وأمر معًا: لا يُسأل عن زمنه وحده */
      const next = () => {
        cur = q.shift(); miss = 0; gdots(G, n, 18); if (!cur) return leave1(); C.innerHTML = box(cur, 'in'); X.innerHTML = q.slice(0, 2).map(x => box(x, 'sm')).join(''); busy = false; const b = C.firstElementChild; let p0 = null;
        b.onpointerdown = e => { if (busy) return; p0 = [e.clientX, e.clientY]; try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add('drag'); };
        b.onpointermove = e => { if (p0) b.style.transform = `translate(${e.clientX - p0[0]}px,${e.clientY - p0[1]}px)`; };
        b.onpointerup = b.onpointercancel = e => { if (!p0) return; p0 = null; b.classList.remove('drag'); const w = W.find(x => { const r = x.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 30 && e.clientY < r.bottom + 30; }); if (w && e.type === 'pointerup') { put(w, 1); if (b.isConnected && !busy) b.style.transform = ''; } else b.style.transform = ''; };
      };
      const leave1 = async () => { busy = true; await wait(350); if (!still(G)) return; TR.classList.add('go'); SFX.whoosh(); for (let i = 0; i < 5; i++) setTimeout(() => SFX.hit({ f: 700, f2: 260, l: .13, v: .16 }), i * 150); await tween(1100, t => { TR.style.transform = `translateX(${-(innerWidth + 120) * t * t}px)`; }, 'lin'); if (!still(G)) return; if (++trip === 2) return gEnd(G, { sub: 'مشى قطاران ممتلئان.' }); load(); await tween(800, t => { TR.style.transform = `translateX(${(innerWidth + 60) * (1 - t)}px)`; }); TR.style.transform = ''; TR.classList.remove('go'); if (still(G)) next(); };
      const put = async w => {
        if (busy || !cur) return; const t = w.dataset.t, b = C.firstElementChild; if (t !== cur.t) { SFX.no(); w.classList.remove('bad'); void w.offsetWidth; w.classList.add('bad'); if (!miss++) { G.no++; note(cur.v, null, false); } const l = whyLine(ISW[cur.t]); F.textContent = tk(l); tell(l); return; }
        busy = true; F.textContent = ''; if (!miss) { G.ok++; note(cur.v, null, true); } n++; const s = $$('.sl i', w)[fill[t]++], a = b.getBoundingClientRect(), z = s.getBoundingClientRect(), m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(b.style.transform), ox = m ? +m[1] : 0, oy = m ? +m[2] : 0, dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2; SFX.swish(); tell(cur.v[t]);
        await tween(300, k => { b.style.transform = `translate(${ox + dx * k}px,${oy + dy * k}px) scale(${1 - .62 * k})`; }, 'io'); if (!still(G)) return; b.remove(); s.innerHTML = wd(cur.v[t]); s.className = 'on'; SFX.knock(); next();
      };
      W.forEach(w => { w.onclick = () => put(w); }); load(); next(); G.hint = () => busy || !cur ? null : W.find(w => w.dataset.t === cur.t);
    },
  },
  /* ---------- دودة الأخطاء: المس الحرف الذي اختبأت فيه ---------- */
  fix: {
    t: 'دودة الأخطاء', sub: 'أين الحرف الخطأ؟', how: 'اختبأت دودة في حرف وغيّرته. المس الحرف الخطأ، فيأكلها فعلول ويعود الفعل صحيحًا.', need: 'pm1',
    play: async G => {
      G.area.innerHTML = '<div class="fxs stg"></div><section class="rcard fxc" aria-live="polite"></section>'; const H = $('.fxs', G.area), S = stageIn(H, {}), C = $('.fxc', G.area), N = 8, D = GDIR(), K = GKIN();
      for (let i = 0; i < N && still(G); i++) {
        gdots(G, i, N); let v, d, x, k = 0; do { d = one(D); v = pickV({ k: K, l: ST.L.pm6 ? 2 : 1 }); x = one(DIFF(v, d[1])); } while (!x && k++ < 40); if (!x) break; const t = d[1], f = d[0]; H.dataset.t = t; S.tense('n'); S.hue(t, true); S.word.draw(x.W); S.word.g.classList.add('can');
        const q = `<p class="rl q">${wd(v[f], 'tc" data-t="' + f)} ${ico('back').replace('class="ic"', 'class="ic arw"')} <b class="tc" data-t="${t}">${TNA[t]}</b></p>`; C.className = 'rcard fxc'; C.innerHTML = q + '<p>المس الحرف الخطأ</p>';
        await new Promise(done => {
          let miss = 0, over = false; const tap = async e => {
            if (over) return; const r = S.svg.getBoundingClientRect(), id = S.word.near((e.clientX - r.left) * S.w / r.width); if (!id) return;
            if (!x.at.includes(+id.slice(1))) { SFX.no(); S.word.shake(); S.cls('no', 600); if (!miss++) G.no++; C.innerHTML = q + `<p class="rw">هذا الحرف صحيح.</p>`; if (miss > 1) S.word.tint(x.at.map(n => 'l' + n)); return; }
            over = true; G.hint = () => null; S.svg.removeEventListener('click', tap); S.word.g.classList.remove('can'); SFX.ok(); if (!miss) G.ok++; note(v, d, !miss, x.why); S.word.clear(); const p = S.word.spot(id), w = sv('g', { transform: `translate(${p.x} ${p.y})` }), g = sv('g'); g.innerHTML = WORM; w.append(g); S.fly.append(w); const z = S.k * 1.15;
            await tween(260, k => g.setAttribute('transform', `translate(0 ${-26 * k}) scale(${(z * k).toFixed(3)})`), 'back'); await wait(260); if (!still(G)) return done(); await S.lick({ x: p.x, y: p.y - 26 }, () => { SFX.pop(); }, (m, out, k) => { if (!out) { w.setAttribute('transform', `translate(${m.x} ${m.y})`); g.setAttribute('transform', `scale(${(z * (1 - .75 * k)).toFixed(3)})`); } }); w.remove(); SFX.gulp(); S.cls('gulp', 420);
            S.tense(t); C.className = 'rcard fxc yes'; const l = whyLine(x.why); C.innerHTML = q.replace(/<b class="tc"[^>]*>[^<]*<\/b>/, wd(v[t], 'tc" data-t="' + t)) + `<p class="rl">${tk(l)}</p>`; await S.word.to(x.R, { ms: 420 }); const a = await tell(l); if (still(G)) await wait(a === 'end' ? 450 : 2100); done();
          };
          S.svg.addEventListener('click', tap); G.hint = () => { const p = S.word.spot('l' + x.at[0]), r = S.svg.getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.y + 10 }; };
        });
      }
      if (still(G)) { gdots(G, N, N); gEnd(G, { sub: 'أكل فعلول ثماني دودات.' }); }
    },
  },
  /* ---------- عائلة الفعل: ثلاث بطاقات من فعل واحد ---------- */
  mem: {
    t: 'عائلة الفعل', sub: 'اجمع كل ثلاثة إخوة', how: 'اقلب البطاقات، واجمع عائلة كل فعل: الماضي والمضارع والأمر. إذا قلبت بطاقة من عائلة أخرى عادت البطاقات.', need: 'pm1',
    play: G => {
      const V = [], K = GKIN(); let g = 0; while (V.length < 4 && g++ < 300) { const v = pickV({ k: K }); if (!V.some(u => bare(u.p)[0] === bare(v.p)[0])) V.push(v); }
      const C = mixUp(V.flatMap(v => ['p', 'm', 'a'].map(t => ({ v, t })))); G.area.innerHTML = `<div class="mem">${C.map((c, i) => `<button class="mc" data-i="${i}" aria-label="بطاقة ${AR(i + 1)}"><span class="mbk">${EYE}</span><span class="mfr" data-t="${c.t}"><small>${TN[c.t]}</small>${wd(c.v[c.t])}</span></button>`).join('')}</div>`; const B = $$('.mc', G.area); let open = [], busy = false, found = 0, tries = 0; gdots(G, 0, 4); const seen = new Set();
      const flip = (i, on) => { B[i].classList.toggle('up', on); C[i].up = on; B[i].setAttribute('aria-label', on ? C[i].v[C[i].t] : `بطاقة ${AR(i + 1)}`); };
      B.forEach((b, i) => { b.onclick = async () => {
        if (busy || C[i].up) return; SFX.page(); flip(i, true); open.push(i); if (open.length === 1) tries++; tell(C[i].v[C[i].t]); const v = C[open[0]].v;
        if (C[i].v !== v) { busy = true; if (seen.has(i)) G.no++; open.forEach(x => seen.add(x)); await wait(1150); if (!still(G)) return; SFX.page(); open.forEach(x => flip(x, false)); open = []; busy = false; return; }
        if (open.length === 3) { busy = true; G.ok += 3; found++; SFX.ok(); open.forEach(x => { B[x].classList.add('done'); burstAt(B[x], 9, { v: 260 }); }); open = []; gdots(G, found, 4); for (const t of ['p', 'm', 'a']) { const r = await tell(v[t]); if (!still(G)) return; await wait(r === 'end' ? 160 : 260); } if (found === 4) { await wait(500); return gEnd(G, { st: tries <= 13 ? 3 : tries <= 20 ? 2 : 1, sub: `أربع عائلات في ${cnt(tries, 'محاولة', 'محاولتين', 'محاولات', 'محاولة')}.` }); } busy = false; }
      }; });
      G.hint = () => { if (busy) return null; const v = open.length ? C[open[0]].v : (C.find(c => !c.up) || {}).v, i = C.findIndex(c => c.v === v && !c.up); return i < 0 ? null : B[i]; };
    },
  },
  /* ---------- سباق الدقيقة ---------- */
  race: {
    t: 'سباق الدقيقة', sub: 'كم فعلًا تحوّل؟', how: 'أمامك دقيقة واحدة. حوّل أكبر عدد من الأفعال، وفعلول يمشي خطوة مع كل جواب صحيح.', need: 'pm3',
    play: G => {
      G.area.innerHTML = `<div class="rtm"><i></i></div><div class="rtr">${chSvg({ t: 'n', skin: ST.skin, wrap: 'mini' })}<u></u>${BUG('#8AB6F9')}</div><div class="rq"></div>`; const T = $('.rtm i', G.area), H = $('.rtr .chs', G.area), Q = $('.rq', G.area), D = GDIR(), K = GKIN(); let left = 60, last = performance.now(), hold = false; const pos = () => { const k = G.ok % 10; H.style.setProperty('--k', (k || (G.ok ? 10 : 0)) / 10); };
      const ask1 = () => {
        if (!still(G)) return; const q = ASK.conv({ k: K, l: 1, d: one(D), lv: 2.3 }), t = q.dir[1]; hold = false; H.firstElementChild.dataset.t = q.dir[0]; Q.innerHTML = `<p class="qp cen">${q.p}</p><div class="qbig">${q.big}</div><div class="qo g2">${q.o.map(x => `<button class="qb">${x.h}</button>`).join('')}</div><p class="rw" aria-live="polite"></p>`; const B = $$('.qb', Q), g = q.o.findIndex(x => x.ok); G.hint = () => hold ? null : B[g];
        B.forEach((b, i) => { b.onclick = async () => { if (hold) return; hold = true; const ok = i === g; note(q.v, q.dir, ok, q.o[i].why); B[g].classList.add('ok'); B.forEach(x => { x.disabled = true; }); H.firstElementChild.dataset.t = t; if (ok) { G.ok++; SFX.ok(); pos(); if (G.ok % 10 === 0) { SFX.gulp(); burstAt(H, 20); } await wait(380); } else { G.no++; SFX.no(); b.classList.add('no'); $('.rw', Q).textContent = tk(whyLine(q.o[i].why)); await wait(2300); } ask1(); }; });
      };
      gdots(G, 0, 99); G.st.innerHTML = ''; const tick = ms => { if (!still(G)) return; requestAnimationFrame(tick); const dt = Math.min(.1, Math.max(0, ms - last) / 1000) * Math.min(16, 1 / SPEED); last = ms; if (document.hidden || hold || $('.veil')) return; left -= dt; T.style.width = Math.max(0, left / 60 * 100) + '%'; T.classList.toggle('low', left < 12); G.st.innerHTML = `<b class="gnum">${AR(G.ok)}</b>`; if (left <= 0) { VO.stop(); gEnd(G, { st: G.ok >= 10 ? 3 : G.ok >= 5 ? 2 : 1, score: G.ok, sub: `حوّلت ${cnt(G.ok, 'فعلًا', 'فعلين', 'أفعال', 'فعلًا')} في دقيقة.` }); } }; ask1(); requestAnimationFrame(tick);
    },
  },
};
/* الأخطاء التي تقع في حرف واحد (أو حرف زائد): W الكلمة الخطأ، at أرقام الحرف الخطأ، R الكلمة الصحيحة بأسماء الحروف نفسها */
const DIFF = (v, to) => {
  const R = cut(v[to]), eq = (a, b) => a.c === b.c && a.m === b.m && !a.s === !b.s;
  return WRONG(v, to).filter(w => w[2] > 1).map(([w, why]) => {
    const W = cut(w), n = W.length - R.length; if (!n) { const at = W.map((l, i) => eq(l, R[i]) ? -1 : i).filter(i => i >= 0); return at.length && at.length < 3 ? { W, why, at, R: R.map((l, i) => ({ ...l, id: 'l' + i })) } : null; }
    if (n === 1) for (let k = 0; k < W.length; k++) if (R.every((l, i) => eq(l, W[i < k ? i : i + 1]))) return { W, why, at: [k], R: R.map((l, i) => ({ ...l, id: 'l' + (i < k ? i : i + 1) })) }; return null;
  }).filter(Boolean);
};
