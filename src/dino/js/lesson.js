/* ===== إطار الدرس، والتفقيس، ومعركة نسّاي =====
   frame(name, o)  شاشة فيها شريط تقدم، ومشهد، ومدخلات. تعود بـ f:
     f.s الزمن، f.view المشهد، f.deck المدخلات، f.talk() سلحوف، f.q() سؤال، f.pick() اختيار، f.next() زر، f.done() خلاصة، f.prog(n, m)
   LESSON.run(الجزيرة, المحطة, o)   يلعب محطة من book.js، ثم يعرض النجوم */
function frame(name, o = {}) {
  const f = { right: 0, total: 0, combo: 0, pal: 3, easy: false, bad: [] };
  f.s = UI.open(name, root => {
    root.innerHTML = `<header class="bar"><button class="rb" data-a="quit" aria-label="خروج">${ART.ic('close')}</button><div class="pbar prog"><i></i></div><button class="rb hintb" data-a="hint" aria-label="تلميح" hidden>${ART.ic('bulb')}</button>${o.right || ''}</header><div class="body"><div class="stage">${o.bare ? '' : ART.scene(o.scene || 2, { ground: o.ground || 430 })}<div class="bub"></div><div class="view"></div></div><div class="deck"></div></div>`;
  }, { cls: 'play' });
  const r = f.root = f.s.root; f.view = $('.view', r); f.deck = $('.deck', r); f.bub = $('.bub', r); f.stage = $('.stage', r);
  f.s.acts({ quit: () => f.quit(), hint: () => f.hint && f.hint() });
  f.quit = async () => { if (o.ask !== false && f.total > 2 && await UI.modal(`<h2>تخرج الآن؟</h2><p>ما تعلمته محفوظ، لكن هذه المرحلة تبدأ من جديد.</p><div class="row ce" style="margin-top:14px">${'<button class="btn leaf" data-m="n"><span>أكمل اللعب</span></button><button class="btn paper" data-m="y"><span>خروج</span></button>'}</div>`) !== 'y') return; (o.quit || APP.back)(); };
  f.prog = (n, m) => $('.prog', r).style.setProperty('--p', Math.min(100, n / m * 100) + '%');
  f.talk = (id, x = {}) => { const p = UI.bubble(f.bub, id, x); return x.wait ? f.s.until(p) : Promise.resolve(); };
  f.hush = () => { f.bub.innerHTML = ''; };
  f.num = n => VO.say('n-' + n, { need: 1 });
  f.next = (t, x) => UI.next(f.s, f.deck, t || 'التالي', x);
  f.pet = n => DINO.svg({ sp: n >= 1 && n <= 12 ? n : 2, pal: n >= 1 && n <= 12 ? n % 12 + 1 : 4, stage: 2, flat: 1 });
  f.mate = i => { const L = herd(), k = P.pet || L[0]; return `<div class="mate idle">${k ? UI.dinoCard(L.length > 3 && i % 3 === 2 ? pick(L) : k) : ART.turtle('happy')}</div>`; };
  f.cheer = q => { const m = $('.mate', f.view); if (m) { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); } if (f.combo && f.combo % 5 === 0) { FX.text([innerWidth / 2, 96], `${N(f.combo)} متتالية!`, '#ffcf3a', 30); coin(1); } };
  /* سؤال، ويُحسب للنجوم إذا صح من أول مرة */
  f.q = async (q, x = {}) => {
    if (!x.keep || !$('.qcard', f.view)) { if (!$('.qcard', f.view)) f.view.innerHTML = '<div class="qcard"></div>'; } if (x.top) q.top = x.top; const card = $('.qcard', f.view), hb = $('.hintb', r);
    hb.hidden = !(q.op || q.tip); const res = await UI.ask(f.s, q, { card, pad: f.deck, ...x, hint: fn => f.hint = fn, onres: (ok, first) => { if (ok && first) { f.combo++; FX.burst($('.slot', card) || card, 12); f.cheer(q); } else if (!ok && first) f.combo = 0; if (x.onres) x.onres(ok, first); } });
    hb.hidden = true; f.hint = null; f.total++; if (res.ok) f.right++; else if (q.k) f.bad.push(q.k); return res;
  };
  /* اختيار من قائمة: يعاد حتى يصح، وتحت الخطأ سببه */
  f.pick = (L, test, x = {}) => f.s.promise(res => {
    let first = true, over = false; const w = el('<div class="whyl"></div>'), h = el('<div></div>'); f.deck.replaceChildren(w, h); UI.now = { t: 'pick', L, test, el: f.deck };
    UI.picks(h, f.s, L, async (v, b) => {
      if (over) return; if (test(v)) { over = true; b.classList.add('good'); b.parentNode.classList.add('off'); SFX.ok(); f.total++; tally(first); if (first) { f.right++; f.combo++; FX.burst(b, 9); f.cheer(); } else f.combo = 0; await f.s.wait(x.quick ? 240 : 520); f.deck.replaceChildren(); return res({ ok: first, v }); }
      first = false; b.classList.add('bad'); b.disabled = true; SFX.no(); if (x.why) w.innerHTML = `<p>${x.why}</p>`;
    }, { html: x.html, cls: x.cls });
  });
  f.done = async (html, say) => { const c = $('.qcard', f.view); if (c) { c.innerHTML = `<div class="fin">${html}</div>`; c.classList.add('won'); } f.deck.innerHTML = ''; FX.burst(c || f.view, 14); const t = f.s.wait(700); if (say) await f.s.until(VO.say(say, { need: 1 })); await t; if (c) c.classList.remove('won'); };
  return f;
}
const starFor = f => !f.total ? 3 : f.right / f.total >= .9 ? 3 : f.right / f.total >= .7 ? 2 : 1;

/* ---------- التفقيس: يرى الرقم السري، ثم يُسأل عنه بعد فواصل تطول ---------- */
const HATCH = {
  easeSort: (n, L) => { const o = k => { const { a, b } = FAM(k); return MIND.EASE.indexOf(a === n ? b : a); }; return L.slice().sort((x, y) => o(x) - o(y)); },
  async play(f, n, half) {
    const fresh = this.easeSort(n, factsOf(n).filter(k => !hatched(k))), nw = (half === 1 ? fresh.slice(0, Math.ceil(fresh.length / 2)) : fresh).slice(0, 6);
    const old = factsOf(n).filter(hatched).sort((x, y) => lev(x, 'm') + lev(x, 'd') - lev(y, 'm') - lev(y, 'd') + R() - .5).slice(0, Math.max(0, 6 - nw.length));
    const E = [...nw.map(k => ({ k, st: 0, at: 0, nw: 1 })), ...old.map(k => ({ k, st: 1, at: 1 + rint(0, 5) }))], tot = nw.length * 3 + old.length * 2; let t = 0, done = 0, q = nw.slice();
    if (!nw.length) await f.talk('grow'); else if (nw.length < 4 && old.length) await f.talk('egg-3'); else await f.talk('egg-1');
    const row = () => `<div class="erow">${E.map(e => `<span class="${e.st >= 3 ? 'out' : ''} ${e.now ? 'now' : ''}">${e.nw && e.st < 3 ? DINO.egg({ pal: dinoOf(e.k).pal, crack: e.st }) : UI.dinoCard(e.k, { stage: Math.max(1, stageOf(e.k)), mood: e.st >= 3 ? 'happy' : '' })}</span>`).join('')}</div>`;
    const draw = (h = '') => { f.view.innerHTML = `${row()}<div class="qcard"></div>${h}`; };
    draw(); if (nw.length) await f.next(nw.length === 1 ? 'أرني البيضة' : `هيا إلى ${CNT(nw.length, W.egg)}`); else await f.next('هيا');
    while (E.some(e => e.st < 3)) {
      t++; let e = E.filter(x => x.st < 3 && x.at && x.at <= t).sort((a, b) => a.at - b.at)[0];
      if (!e && q.length) { e = E.find(x => x.k === q[0]); q.shift(); E.forEach(x => x.now = x === e); await this.intro(f, e.k, n, row); e.at = t; }
      if (!e) e = E.filter(x => x.st < 3).sort((a, b) => (a.at || 99) - (b.at || 99))[0];
      E.forEach(x => x.now = x === e); f.hush(); draw(); const { a, b } = FAM(e.k), other = a === n ? b : a;
      const form = e.nw ? [['m', 'c', n], ['m', 'c', other], half === 1 ? ['m', 'y', n] : ['d', 'q', n]][e.st] : e.st === 1 ? ['m', 'c', R() < .5 ? n : other] : ['d', 'q', R() < .5 ? n : other];
      const r = await f.q({ ...MIND.q(e.k, form[0], form[1], { x: form[2] }), prefer: n }, { keep: 1, mode: e.st === 0 && f.easy ? 'pick' : 'pad', n: 3 });
      if (r.ok) { e.st++; e.at = t + [0, 2, 3][e.st] || t + 3; if (e.st < 3) { SFX.crack(); } } else e.at = t + 2;
      if (r.ok) { done++; f.prog(done, tot); } if (e.st >= 3 && e.nw) { await this.out(f, e.k, row); e.nw = 0; }
      else if (e.st >= 3) { SFX.chomp(); coin(1); }
    }
    return { nw };
  },
  /* البيضة ورقمها السري وأسهل طريق إليه */
  async intro(f, k, n, row) {
    const { a, b, c } = FAM(k), other = a === n ? b : a, tk = MIND.trick(n, other, n), d = dinoOf(k); f.hush();
    f.view.innerHTML = `${row()}<div class="qcard intro"><div class="ie wob">${DINO.egg({ pal: d.pal })}</div><div>${EQ([n, '×', other, '=', c])}<ol class="tk">${tk.steps.map(x => `<li>${x}</li>`).join('')}</ol></div></div>`; VO.say(`m-${n}-${other}`, { need: 1 }); SFX.pop(); await f.next('حفظت الرقم');
  },
  /* تفقس البيضة */
  async out(f, k, row) {
    const d = dinoOf(k), first = hatch(k), { a, b, c } = FAM(k); f.deck.innerHTML = '';
    f.view.innerHTML = `<div class="hat"><div class="hs"><div class="hd">${UI.dinoCard(k, { stage: 1, mood: 'happy' })}</div><div class="hb">${DINO.shell(d.pal, 'bot')}</div><div class="ht wob">${DINO.shell(d.pal, 'top')}</div></div><div class="hn"><h2>${d.name}</h2><p>${d.kind}</p>${EQ([Math.min(a, b), '×', Math.max(a, b), '=', c])}</div></div>`;
    SFX.crack(); await f.s.wait(650); $('.hat', f.view).classList.add('go'); SFX.hatch(); FX.burst($('.hs', f.view), 26, { v: 380 }); if (first) coin(3); VO.say(`m-${a}-${b}`, { need: 1 }); await f.s.wait(500); await f.next(`أهلًا يا ${d.name}!`);
  },
};

/* ---------- المعركة: كل جواب صحيح يُضعف نسّاي، والسريع ضربتان ---------- */
const BOSS = {
  HP: 20,
  /* qs(i) يعطي السؤال رقم i */
  async play(f, o) {
    const HP = o.hp || this.HP; let hp = HP, i = 0, foul = 0; const mate = P.pet || herd()[0], again = [];
    f.view.innerHTML = `<div class="boss"><div class="bn"><div class="bhp"><i></i></div><div class="bnn">${ART.nassay({ look: o.look || 0 })}</div></div><div class="qcard"></div><div class="tbar"><i></i></div><div class="bd idle">${mate ? UI.dinoCard(mate) : f.pet(o.n)}</div></div>`;
    const N0 = $('.bnn', f.view), bar = $('.bhp i', f.view), set = () => { bar.style.width = hp / HP * 100 + '%'; f.root.style.setProperty('--fog', hp / HP); f.prog(HP - hp, HP); }, face = (m, ms) => { N0.innerHTML = ART.nassay({ mood: m, look: o.look || 0 }); if (ms) f.s.after(ms, () => { if (hp > 0) N0.innerHTML = ART.nassay({ look: o.look || 0 }); }); }; set();
    f.stage.insertAdjacentHTML('afterbegin', '<div class="fog"></div>'); f.talk(o.first ? 'na-1' : 'na-2', { who: 'nassay', look: o.look }); await f.next('أنا لا أنسى!', { c: 'lava' }); f.hush();
    while (hp > 0) {
      const back = again.length && i >= again[0].at ? again.shift().q : null, q = back || o.qs(i); i++; const lim = P.base + (o.lim || 8500), tb = $('.tbar', f.view); let late = false, off = null; tb.hidden = !P.set.timer;
      if (P.set.timer && !UI.fast) { const b = tb.firstElementChild; b.style.transition = 'none'; b.style.width = '100%'; void b.offsetWidth; b.style.transition = `width ${lim}ms linear`; b.style.width = '0%'; const id = f.s.after(lim, () => { late = true; hp = Math.min(HP, hp + 1); set(); face('', 0); N0.classList.add('laugh'); f.s.after(700, () => N0.classList.remove('laugh')); SFX.wind(); }); off = () => { clearTimeout(id); b.style.transition = 'none'; b.style.width = '0%'; }; }
      const r = await f.q({ ...q }, { keep: 1, say: false, onres: (ok, first) => { if (off) { off(); off = null; } if (!ok && first) { face('', 0); N0.classList.add('laugh'); f.s.after(800, () => N0.classList.remove('laugh')); } } });
      if (r.ok) { const big = !late && r.ms < P.base + 3200, d = big ? 2 : 1; await this.shot(f, big); hp = Math.max(0, hp - d); set(); face('hurt', 900); N0.classList.remove('hit'); void N0.offsetWidth; N0.classList.add('hit'); if (big) FX.text(N0, 'ضربة قوية!'); if (i % 5 === 2 && hp > 3) VO.say(pick(['na-3', 'na-4']), { need: 2, rate: .8 }); }
      else { hp = Math.min(HP, hp + 1); foul++; set(); again.push({ q: { ...q }, at: i + 2 }); if (foul === 1) VO.say('na-6', { need: 2, rate: .8 }); }
      if (i > 60) break;
    }
    face('dizzy'); $('.fog', f.stage).remove(); f.deck.innerHTML = ''; f.view.classList.add('win'); SFX.boom(); FX.rain(110); SFX.cheer(.2); await f.talk('na-5', { who: 'nassay', look: o.look }); N0.classList.add('fly'); await f.s.wait(1700); f.view.classList.remove('win');
    return { n: i, foul };
  },
  /* ثمرة تطير من الديناصور إلى نسّاي */
  shot(f, big) {
    const a = $('.bd', f.view), b = $('.bnn', f.view); if (!a || !b || UI.fast) return f.s.wait(10); const [x0, y0] = FX.at(a), [x1, y1] = FX.at(b), im = el(`<div class="shot">${ART.fruit(rint(0, 4))}</div>`); $('#over').append(im); SFX.swish(); a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop');
    const an = im.animate([{ transform: `translate(${x0}px,${y0}px) scale(.7)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 50}px) scale(${big ? 1.7 : 1.1}) rotate(260deg)`, offset: .55 }, { transform: `translate(${x1}px,${y1}px) scale(${big ? 1.5 : .9}) rotate(520deg)` }], { duration: 420, easing: 'ease-in' });
    f.s.off.push(() => im.remove()); return f.s.wait(410).then(() => { im.remove(); an.cancel(); SFX.boom(); FX.burst([x1, y1], big ? 22 : 12, { c: ['#fff', '#cfe0ff', '#ffcf3a'], sh: 'o' }); });
  },
};

/* ---------- المحطة كاملة ---------- */
const LESSON = {
  async steps(f, L) { let i = 0; for (const [k, a = {}] of L) { f.prog(i++, L.length); f.deck.innerHTML = ''; if (!SC[k]) throw Error('no scene ' + k); await SC[k](f, a); } f.prog(1, 1); },
  /* ورقة مسودة يكتب عليها بإصبعه أو بالقلم */
  scratch(f) {
    const b = el(`<button class="rb penb" aria-label="مسودة">${ART.ic('pen')}</button>`); $('.hintb', f.root).after(b); let box = null;
    b.addEventListener('click', () => {
      SFX.tap(); if (box) { box.hidden = !box.hidden; b.classList.toggle('on', !box.hidden); return; }
      box = el(`<div class="scrt"><canvas></canvas><div class="row"><button class="btn paper sml" data-x="c"><span>امسح</span></button><button class="btn leaf sml" data-x="h"><span>إخفاء</span></button></div></div>`); f.stage.append(box); b.classList.add('on'); const c = $('canvas', box), q = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect(); c.width = r.width * q; c.height = r.height * q; const x = c.getContext('2d'); x.scale(q, q); x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#1c4f8a'; let on = false;
      c.addEventListener('pointerdown', e => { on = true; c.setPointerCapture(e.pointerId); const k = c.getBoundingClientRect(); x.beginPath(); x.moveTo(e.clientX - k.left, e.clientY - k.top); x.lineTo(e.clientX - k.left + .1, e.clientY - k.top); x.stroke(); }); c.addEventListener('pointermove', e => { if (!on) return; const k = c.getBoundingClientRect(); x.lineTo(e.clientX - k.left, e.clientY - k.top); x.stroke(); }); ['pointerup', 'pointercancel'].forEach(t => c.addEventListener(t, () => on = false));
      box.addEventListener('click', e => { const z = e.target.closest('[data-x]'); if (!z) return; SFX.tap(); if (z.dataset.x === 'c') x.clearRect(0, 0, 4000, 4000); else { box.hidden = true; b.classList.remove('on'); } });
    });
  },
  run(id, st, o = {}) {
    const B = BOOK.station(id, st), f = frame('lesson', { scene: id, quit: o.quit || (() => APP.isle(id)) }); f.easy = !!B.easy; f.id = id; f.st = st; f.pal = typeof id === 'number' ? id : 5; P.seen['s' + id + '.' + st] = today(); if (B.scratch) this.scratch(f);
    f.s.run(async () => { VO.warm(B.warm || []); await B.play(f); await this.finish(f, id, st, o); }); return f;
  },
  async finish(f, id, st, o) {
    const n = starFor(f), was = star(id, st, n), B = BOOK.station(id, st), gain = Math.max(0, n - was), fr = 4 + gain * 4; P.play['st'] = (P.play['st'] || 0) + 1; coin(fr); SV.soon(); f.prog(1, 1); f.hush(); $('.bar', f.root).hidden = false;
    const bossN = st === BOOK.count(id) && !P.cert['b' + id]; if (bossN) { P.cert['b' + id] = today(); SV.save(); }
    await this.result(f, { title: bossN ? 'انتصرت على نسّاي!' : pick(['أحسنت!', 'رائع!', 'ممتاز!', 'يا بطل!']), sub: B.name, n, fr, line: `${N(f.right)} من ${N(f.total)} من أول مرة` });
    if (o.done) return o.done({ n }); if (bossN) return APP.freed(id); const nx = st < BOOK.count(id) ? st + 1 : 0; const go = await f.choice([nx && ['next', 'المحطة التالية', 'leaf'], ['isle', 'الجزيرة', 'paper']].filter(Boolean)); if (go === 'next') this.run(id, nx); else APP.isle(id);
  },
  /* لوحة النتيجة، مشتركة مع الألعاب والاختبارات */
  async result(f, o) {
    f.choice = L => f.s.promise(res => { f.deck.innerHTML = `<div class="row ce">${L.map(x => UI.btn(x[1], 'pickd', { c: x[2], v: x[0], cls: 'big' })).join('')}</div>`; f.s.on(f.deck, 'click', e => { const b = e.target.closest('[data-v]'); if (b) { SFX.tap(); res(b.dataset.v); } }); });
    const mate = P.pet || herd()[0]; f.deck.innerHTML = ''; f.view.innerHTML = `<div class="res"><div class="rm idle hop">${mate ? UI.dinoCard(mate, { mood: 'happy' }) : ART.turtle('happy')}</div><h1>${o.title}</h1>${o.sub ? `<p class="dim">${o.sub}</p>` : ''}${o.n ? `<div class="bst">${[0, 1, 2].map(i => `<i class="${i < o.n ? 'on' : ''}" style="animation-delay:${.15 + i * .22}s">${ART.ic('star')}</i>`).join('')}</div>` : ''}<p>${o.line || ''}</p>${o.html || ''}${o.fr ? `<div class="gain">${ART.fruit(0)}<b>+${N(o.fr)}</b></div>` : ''}</div>`;
    SFX.cheer(.15); FX.rain(o.n === 3 ? 90 : 40); await f.s.wait(700);
  },
};
