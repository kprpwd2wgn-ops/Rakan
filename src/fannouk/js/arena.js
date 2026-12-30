/* arena.js — tonight's stars, and the challenges: one minute, the tower, tug of war, free practice (penalty kicks: goals.js) */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;
const mode = (t, n, w = 9) => ({w, t, n});                              // looks like a stage to the shared frame, but has no key, so it earns no map stars
const BOTH = ['mul', 'div'];

/* ---------- tonight's stars: ten questions chosen for this player light a real constellation ---------- */
/* x and y come from the stars' true places in the sky, north up */
const SKY = [
  {name: 'الثريا', fact: 'عنقود من النجوم، وكان أجدادنا يعرفون من طلوعه بداية الصيف.', s: [[9, 63], [42, 59], [63, 72], [91, 58], [85, 28], [73, 37], [9, 53]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [6, 0]]},
  {name: 'الدب الأكبر', fact: 'النجمان في طرف المغرفة يشيران إلى نجم الشمال، دليل المسافرين في البر والبحر.', s: [[9, 72], [21, 52], [35, 48], [55, 45], [65, 56], [91, 47], [90, 28]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]},
  {name: 'الجبار', fact: 'في وسطه حزام من ثلاثة نجوم مصطفّة. ومن نجومه رِجل الجبار، ومنها جاء اسمه العالمي Rigel.', s: [[50, 9], [29, 20], [60, 24], [44, 59], [49, 56], [53, 52], [37, 91], [71, 85]], l: [[0, 1], [0, 2], [1, 3], [3, 4], [4, 5], [5, 2], [3, 6], [5, 7]]},
  {name: 'ذات الكرسي', fact: 'خمسة نجوم لامعة، نجدها في الجهة المقابلة للدب الأكبر حول نجم الشمال.', s: [[91, 56], [67, 72], [54, 46], [31, 49], [9, 28]], l: [[0, 1], [1, 2], [2, 3], [3, 4]]},
  {name: 'العقرب', fact: 'في وسطه قلب العقرب: نجم أحمر عملاق أكبر من شمسنا بمئات المرات.', s: [[81, 9], [85, 19], [86, 31], [64, 32], [48, 60], [47, 73], [45, 88], [32, 91], [14, 90], [17, 70]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]]},
  {name: 'الدجاجة', fact: 'نجمها الأبيض اللامع هو ذَنَب الدجاجة، ومن اسمه العربي جاء اسمه العالمي Deneb.', s: [[34, 15], [50, 35], [70, 56], [91, 85], [80, 16], [30, 61], [9, 76]], l: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5], [5, 6]]},
  {name: 'الأسد', fact: 'ألمع نجومه قلب الأسد، وقد وصفه الفلكيون العرب في كتبهم قبل ألف سنة.', s: [[76, 70], [77, 56], [68, 48], [70, 38], [86, 30], [91, 37], [32, 46], [9, 62], [32, 60]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 6], [8, 0]]},
];
const TWINKLE = 'M0 -5 Q.8 -.8 5 0 Q.8 .8 0 5 Q-.8 .8 -5 0 Q-.8 -.8 0 -5Z';
const chart = (c, lit, cls = '') => `<svg class="chart ${cls}" viewBox="-4 0 108 100" aria-hidden="true">${c.l.filter(([a, b]) => a < lit && b < lit).map(([a, b]) => `<path class="cl ${lit < 90 && Math.max(a, b) === lit - 1 ? 'new' : ''}" pathLength="1" d="M${c.s[a]} L${c.s[b]}"/>`).join('')}${c.s.map(([x, y], i) => `<g transform="translate(${x} ${y})">${i < lit ? `<circle class="glow" r="6.500"/><path class="on ${i === lit - 1 ? 'new' : ''}" d="${TWINKLE}"/>` : '<circle class="dim" r="1.700"/>'}</g>`).join('')}</svg>`;
const night = () => `<div class="nightsky">${A.svg(1200, 800, `<defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071326"/><stop offset=".62" stop-color="#12365c"/><stop offset="1" stop-color="#2a6a86"/></linearGradient></defs><rect width="1200" height="800" fill="url(#nsky)"/>${F.range(1, 90).map(i => `<circle cx="${(i * 397) % 1200}" cy="${(i * i * 53) % 620}" r="${1 + i % 3 * .7}" fill="#fff" opacity="${.25 + i % 4 * .15}"/>`).join('')}<path d="M0 690 C240 610 420 650 640 690 C840 726 1010 640 1200 676 L1200 800 L0 800 Z" fill="#17304a"/><path d="M0 748 C260 700 520 760 760 736 C960 716 1080 742 1200 730 L1200 800 L0 800 Z" fill="#0f2236"/>`, 'scene', 'preserveAspectRatio="xMidYMax slice"')}</div>`;
const nights = () => F.me.best.nights || 0, doneToday = () => F.me.seen.daily === F.today();
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

F.screens.daily = root => {
  const done = doneToday(), n = nights(), c = SKY[(done ? n - 1 : n) % SKY.length], d = new Date(); d.setDate(d.getDate() - 6);
  const week = F.range(0, 6).map(() => { const k = F.today(d), h = `<span class="${F.me.days[k]?.dl ? 'on' : ''} ${k === F.today() ? 'now' : ''}">${A.star(!!F.me.days[k]?.dl)}<small>${DAYS[d.getDay()]}</small></span>`; d.setDate(d.getDate() + 1); return h; }).join('');
  root.innerHTML = `${night()}<header class="phead"><button class="round" data-back aria-label="رجوع">${A.icon('back')}</button><h1>نجوم اليوم</h1>${F.streak() > 1 ? `<span class="pill">${F.t(`${F.count(F.streak(), {one: 'يوم', two: 'يومان', twog: 'يومان', few: 'أيام', many: 'يومًا', hundred: 'يوم'}, 'n')} متتالية`)}</span>` : ''}</header>
    <div class="dome">${chart(c, done ? 99 : 0, done ? 'full' : '')}${done ? `<b>${c.name}</b>` : ''}</div>
    <div class="card sadu dcard"><div class="week">${week}</div><p>${done ? c.fact : F.t('١٠ أسئلة مختارة لك، وكل إجابة صحيحة تضيء نجمة في السماء.')}</p><div class="sky7" aria-label="سماؤك">${SKY.map((x, i) => `<i class="${i < n ? 'on' : ''}" title="${i < n ? x.name : ''}">${chart(x, i < n ? 99 : 0)}</i>`).join('')}</div><button class="btn sun big wide" data-go>${done ? 'تدريب إضافي' : F.t('{أضئ|أضيئي} السماء')}</button>${done ? '<p class="soft2">أضأت نجوم اليوم. غدًا سماء جديدة!</p>' : ''}</div>`;
  $('[data-back]', root).onclick = () => { F.sfx('tap'); F.show('map'); }; $('[data-go]', root).onclick = () => { F.sfx('good'); F.show('go-night'); };
};
F.screens['go-night'] = root => {
  const sc = F.now, first = !doneToday(), c = SKY[(first ? nights() : nights() - 1) % SKY.length], total = 10;
  const G = F.frame(root, mode('daily', 'نجوم اليوم'), {total, bg: night(), exit: () => F.show('daily')}), line = F.dailyPairs(total), miss = new Map(); let lit = 0;
  G.tick = () => G.bar(lit / total); G.play.innerHTML = '<div class="dome"></div>'; const dome = $('.dome', root), draw = full => { dome.innerHTML = chart(c, full ? 99 : Math.round(lit / total * c.s.length), full ? 'full' : ''); }; draw();
  const next = async () => {
    if (!sc.live) return; if (!line.length) return end();
    const q = line.shift(), again = miss.get(q.key) || 0, r = await G.ask(q); if (!sc.live) return;
    if (again) { G.n--; if (r.ok) G.ok--; }                             // only first tries count towards the result
    if (r.ok || again > 1) { lit++; F.sfx('star'); draw(); G.tick(); await sc.wait(260); } else { miss.set(q.key, again + 1); line.splice(Math.min(2, line.length), 0, F.Q[q.kind](q.a, q.b)); }
    next();
  };
  const end = async () => {
    G.qbox.hidden = true; G.ans.replaceChildren(); draw(true); F.sfx('open'); F.confetti(60); const streak = first ? F.streak() : 0;
    if (first) { F.me.seen.daily = F.today(); F.day().dl = 1; F.me.best.nights = nights() + 1; F.save(); }
    F.audio.after('sky-done', () => sc.live); await sc.wait(900); if (!sc.live) return;
    const l = el(`<div class="card sadu dcard popin"><h2>${c.name}</h2><p>${c.fact}</p><button class="btn sun wide">رائع!</button></div>`); root.append(l);
    $('.btn', l).onclick = () => { l.remove(); G.leave = () => F.show('daily'); G.leaveText = 'سماء اليوم'; G.again = false; G.finish({title: 'أضاءت السماء!', extra: first ? 10 + Math.min(streak, 7) * 2 : 0}); };
  };
  next();
};

/* ---------- the challenges ---------- */
const FLOOR = {one: 'طابق واحد', two: 'طابقان', twog: 'طابقين', few: 'طوابق', many: 'طابقًا', hundred: 'طابق'}, ANS = {one: 'إجابة واحدة', two: 'إجابتان', twog: 'إجابتين', few: 'إجابات', many: 'إجابة', hundred: 'إجابة'};
const MODES = [
  {k: 'minute', ic: 'clock', n: 'تحدي الدقيقة', d: 'كم إجابة صحيحة في ٦٠ ثانية؟', c: '#ff5c4d', best: v => `رقمك القياسي: ${F.count(v, ANS, 'n')}`},
  {k: 'tower', ic: 'grid', n: 'برج الأرقام', d: 'كل إجابة ترفع البرج طابقًا. هل تصل إلى النجوم؟', c: '#12a5b5', best: v => `أعلى برج: ${F.count(v, FLOOR, 'n')}`},
  {k: 'tug', ic: 'duel', n: 'شدّ الحبل', d: 'مع صديق على الجهاز نفسه، أو ضد شاهين.', c: '#e08a1c', duo: true, best: v => `فوز: ${F.num(v)}`},
  {k: 'practice', ic: 'garden', n: 'تدريب حر', d: 'جداول من اختيارك، بلا وقت، وكل إجابة تزرع نخلة.', c: '#2fae6a'},
];
const PIC = {
  minute: () => `<svg viewBox="0 0 120 120"><circle cx="60" cy="66" r="44" fill="#fff"/><path d="M60 22 A44 44 0 0 1 104 66 L60 66 Z" fill="#ffd34d"/><circle cx="60" cy="66" r="44" fill="none" stroke="#123047" stroke-width="8"/><path d="M60 66 L60 36 M60 66 L80 74" stroke="#123047" stroke-width="7" stroke-linecap="round"/><path d="M50 10 L70 10 M60 10 L60 20 M98 28 L106 20" stroke="#123047" stroke-width="8" stroke-linecap="round"/></svg>`,
  tower: () => `<svg viewBox="0 0 120 120">${[['#ff5c4d', 2], ['#ffc93c', -4], ['#fff', 3], ['#2fae6a', -2]].map(([c, x], i) => `<rect x="${32 + x}" y="${90 - i * 24}" width="56" height="23" rx="5" fill="${c}"/><path d="M${36 + x} ${108 - i * 24} l8 -10 l8 10 l8 -10 l8 10 l8 -10 l8 10" fill="none" stroke="#123047" stroke-opacity=".45" stroke-width="4"/>`).join('')}</svg>`,
  tug: () => `<div class="tugpic">${A.fannouk({crop: 'bust', mood: 'joy', wear: {neck: 'scarf'}, fur: 'sand'})}${A.shaheen({mood: 'joy'})}</div>`,
  practice: () => A.prop('palm', '-112 -212 250 220'),
};
F.screens.arena = root => {
  const box = F.page(root, 'arena', 'التحديات', {right: F.pearls(), color: '#fff0d6'});
  box.innerHTML = `<div class="modes">${MODES.map(m => `<button class="mode" data-m="${m.k}" style="--c:${m.c}"><span class="mp">${PIC[m.k]()}</span><span class="mt"><b>${m.n}</b><span>${F.t(m.d)}</span>${m.best && F.me.best[m.k] ? `<small>${m.best(F.me.best[m.k])}</small>` : ''}</span></button>`).join('')}</div>`;
  $$('[data-m]', box).forEach(b => b.onclick = () => { const m = MODES.find(m => m.k === b.dataset.m); F.sfx('tap'); m.open ? m.open() : setup(m); });
};
/* choose the tables and the operation; remembered for next time */
const prefs = () => { const o = F.openTables(), p = {t: o.slice(-4), o: 'both', n: 10, foe: 'shaheen', type: false, ...(F.me.seen.pick || {})}; if (!p.t.length) p.t = [2]; return p; };
const setup = m => {
  const P = prefs(), seg = (k, list) => `<div class="seg" data-k="${k}">${list.map(([v, n]) => `<button data-v="${v}" aria-pressed="${String(P[k]) === String(v)}">${n}</button>`).join('')}</div>`;
  const l = F.layer(`<div class="card sheet pick sadu" role="dialog" aria-label="${m.n}"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button><h2>${m.n}</h2>
    <div><p class="label">أي جداول؟</p><div class="tbs">${F.range(1, 12).map(t => `<button data-t="${t}" aria-pressed="${P.t.includes(t)}">${F.num(t)}</button>`).join('')}</div></div>
    <div>${m.duo ? seg('foe', [['shaheen', 'ضد شاهين'], ['friend', 'لاعبان معًا']]) : ''}${seg('o', [['mul', 'ضرب'], ['div', 'قسمة'], ['both', 'الاثنان']])}${m.k === 'practice' ? seg('n', [[10, F.t('١٠ أسئلة')], [20, F.t('٢٠ سؤالًا')]]) + seg('type', [[false, 'أختار الجواب'], [true, 'أكتب الجواب']]) : ''}<button class="btn big wide" data-go style="margin-top:14px">${F.t('{ابدأ|ابدئي}')}</button></div></div>`, {close: true, cls: 'low'});
  $$('[data-t]', l.el).forEach(b => b.onclick = () => { const t = +b.dataset.t, on = P.t.includes(t); if (on && P.t.length === 1) { F.sfx('bad'); return; } F.sfx('tap'); P.t = on ? P.t.filter(x => x !== t) : [...P.t, t].sort((x, y) => x - y); b.setAttribute('aria-pressed', !on); });
  $$('.seg', l.el).forEach(g => $$('button', g).forEach(b => b.onclick = () => { F.sfx('tap'); const v = b.dataset.v; P[g.dataset.k] = v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? +v : v; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('[data-x]', l.el).onclick = () => { F.sfx('tap'); l.close(); };
  $('[data-go]', l.el).onclick = () => { F.sfx('good'); l.close(); F.me.seen.pick = P; F.save(); F.show('go-' + m.k, P); };
};
const deckOf = P => new F.Deck({tables: P.t, kinds: P.o === 'both' ? BOTH : [P.o], ks: P.t.every(t => t > 10) ? [2, 12] : [1, 10]});
const home = () => F.show('arena');
/* the end of a challenge: a record instead of map stars */
const finish = (G, k, score, title, P, extra = 0) => {
  const old = F.me.best[k] || 0, best = score > old; if (best) { F.me.best[k] = score; F.save(); }
  G.total = Math.max(1, G.n); G.leave = home; G.leaveText = 'التحديات'; G.replay = () => F.show('go-' + k, P);
  G.finish({title, text: best && old ? 'رقم قياسي جديد!' : best ? 'هذا أول رقم قياسي لك!' : F.t(`رقمك القياسي ${F.num(old)}`), extra: extra + (best ? 5 : 0), stars: G.ok ? undefined : 1});
};
F.arena = {MODES, PIC, mode, prefs, deckOf, home};                      // for the challenges that live in files of their own

/* one minute: the clock stops while a mistake is being corrected */
F.screens['go-minute'] = (root, P = prefs()) => {
  const sc = F.now, G = F.frame(root, mode('minute', 'تحدي الدقيقة', 1), {total: 1, hint: false, exit: home}), deck = G.deck = deckOf(P); let left = 60, hold = true, over = false, said = 11;
  G.tick = () => {}; G.pace = 180; G.bar(1);
  G.play.innerHTML = `<div class="jar"><div class="cnt">${F.num(0)}</div><div class="glass"><div class="fill"></div></div><div class="secs">${F.num(60)}</div></div>`;
  const cnt = $('.cnt', root), fill = $('.fill', root), secs = $('.secs', root);
  G.wrong = async (q, v) => { hold = true; F.record(q, false, G.since()); G.run = 0; G.n++; if (!G.missed.some(m => m.key === q.key)) G.missed.push(q); deck.miss(q); F.sfx('bad'); await sc.wait(1500); hold = false; };
  sc.loop(dt => { if (hold || over) return; left = Math.max(0, left - dt); G.bar(left / 60); const s = Math.ceil(left); secs.textContent = F.num(s); if (s <= 10 && s < said) { said = s; F.sfx('tick'); secs.classList.add('hot'); } if (!left) { over = true; end(); } });
  const ask = async () => { if (!sc.live || over) return; const r = await G.ask(deck.next()); if (!sc.live || over) return; if (r.ok) { cnt.textContent = F.num(G.ok); cnt.classList.remove('popin'); void cnt.offsetWidth; cnt.classList.add('popin'); fill.append(el(F.it('pearl', 'popin'))); } ask(); };
  const end = async () => { $$('.opt', root).forEach(b => { b.disabled = true; }); G.board('انتهى الوقت!'); F.sfx('open'); await sc.wait(900); if (sc.live) finish(G, 'minute', G.ok, `${F.count(G.ok, ANS, 'n')} في دقيقة!`, P); };
  const go = el(`<button class="btn big popin">${F.t('{ابدأ|ابدئي}')}</button>`); G.board(F.t('{جاهز|جاهزة}؟ ٦٠ ثانية تبدأ مع أول سؤال')); G.ans.append(go); go.onclick = () => { F.sfx('good'); hold = false; ask(); };
};

/* the tower: three hearts, one floor for each right answer, from the sand to beyond the moon */
const MARK = {10: 'فوق النخيل!', 20: 'فوق الغيوم!', 30: 'وصلنا إلى النجوم!', 40: 'أعلى من القمر!', 50: 'برج أسطوري!'};
F.screens['go-tower'] = (root, P = prefs()) => {
  const sc = F.now, G = F.frame(root, mode('tower', 'برج الأرقام', 1), {total: 50, hearts: 3, exit: home, bg: `<div class="tsky"><div class="tall">${F.range(1, 40).map(i => `<i style="left:${(i * 37) % 100}%;bottom:${62 + (i * 17) % 38}%"></i>`).join('')}<span style="left:8%;bottom:33%">${A.prop('cloud', '-118 -84 232 92')}</span><span style="left:62%;bottom:41%">${A.prop('cloud', '-118 -84 232 92')}</span><span style="left:14%;bottom:49%">${A.prop('cloud', '-118 -84 232 92')}</span><span style="left:70%;bottom:21%;width:15%">${A.prop('balloon', '-82 -176 164 206', '#ff5c4d', '#ffd34d')}</span><span style="left:66%;bottom:76%;width:22%">${A.prop('planet', '-100 -62 200 124', '#ff8f6b', '#d95f47', '#ffbd9e')}</span></div></div>`}), deck = G.deck = deckOf(P);
  let n = 0; const COL = ['#ff5c4d', '#ffc93c', '#12a5b5', '#2fae6a', '#fff3d8', '#ff8fa0'];
  G.play.innerHTML = `<div class="yard"><div class="stack"><div class="ground"></div><div class="climber">${A.fannouk({})}</div></div></div><div class="alt"></div>`;
  const yard = $('.yard', root), stack = $('.stack', root), me = $('.climber', root), alt = $('.alt', root), tall = $('.tall', root), PH = () => G.play.clientHeight, B = () => Math.max(36, Math.min(70, PH() * .14));
  const place = () => { const b = B(); stack.style.setProperty('--b', b + 'px'); me.style.bottom = n * b + 'px'; const up = Math.max(0, n * b - PH() * .36); stack.style.transform = `translateY(${up}px)`; tall.style.transform = `translateY(${Math.min(1, n / 46) * 80}%)`; alt.textContent = F.count(n, FLOOR, 'n'); };
  G.tick = () => G.bar(n / Math.max(20, (F.me.best.tower || 0) + 1)); place(); alt.textContent = ''; sc.on(window, 'resize', place);
  const ask = async () => {
    if (!sc.live) return; const q = deck.next(), r = await G.ask(q); if (!sc.live) return;
    if (r.ok) {
      const x = (Math.random() - .5) * 14, side = n % 2 ? -1 : 1, b = el(`<div class="blk" style="--i:${n};background:${COL[n % COL.length]};margin-left:${x}px"><b>${F.num(q.ans)}</b></div>`); stack.append(b); n++; F.sfx('land');
      F.anim(b, [{transform: `translateX(calc(-50% + ${side * 340}px)) rotate(${side * 8}deg)`}, {transform: 'translateX(-50%)'}], 260, {easing: 'ease-out'}); F.anim(me, [{transform: 'translateX(-50%)'}, {transform: 'translateX(-50%) translateY(-34px) scale(.96,1.06)'}, {transform: 'translateX(-50%)'}], 380); place(); G.tick();
      if (MARK[n]) { F.cheer(root, MARK[n]); F.sfx('great'); F.confetti(40, .5, .5); } await sc.wait(160);
    } else { stack.classList.remove('sway2'); void stack.offsetWidth; stack.classList.add('sway2'); if (!G.loseHeart()) { await sc.wait(600); if (sc.live) finish(G, 'tower', n, `برج من ${F.count(n, FLOOR, 'g')}!`, P); return; } }
    ask();
  };
  G.pace = 200; ask();
};

/* tug of war: two players on one device, or against Shaheen, who keeps the pace of the player */
F.screens['go-tug'] = (root, P = prefs()) => {
  const sc = F.now, duo = P.foe === 'friend', G = F.frame(root, mode('tug', 'شدّ الحبل', 3), {total: 10, hint: false, exit: home}), deck = G.deck = deckOf(P), WIN = 5; let at = 0, over = false, pace = 5200;
  root.classList.toggle('two', duo); G.qbox.hidden = true;
  const half = (k, n) => `<div class="side s-${k}" data-side="${k}"><div class="tq"></div><div class="topts"></div></div>`;
  G.play.innerHTML = `<div class="tug">${half('foe')}<div class="pull"><i class="l1"></i><i class="l0"></i><i class="l2"></i><div class="rope"><span class="p1">${duo ? A.fannouk({fur: 'sky', wear: {}, mood: 'joy'}) : A.shaheen({mood: 'joy'})}</span><b></b><span class="p2">${A.fannouk({mood: 'joy'})}</span></div></div>${half('me')}</div>`;
  const rope = $('.rope', root), move = () => { rope.style.setProperty('--p', at / WIN); }, side = k => $(`.s-${k}`, root); move();
  const pull = k => {
    at += k === 'me' ? 1 : -1; move(); F.sfx(k === 'me' ? 'jump' : 'whoosh'); rope.classList.remove('yank'); void rope.offsetWidth; rope.classList.add('yank');
    if (Math.abs(at) >= WIN && !over) { over = true; end(at > 0); }
  };
  const turn = k => {
    if (!sc.live || over) return; const S = side(k), q = deck.next(), t0 = performance.now(); let lock = false;
    $('.tq', S).innerHTML = F.eq(q.parts);
    if (k === 'foe' && !duo) return think(S, q);
    $('.topts', S).innerHTML = F.choices(q, 3).map(v => `<button class="opt" data-v="${v}">${F.num(v)}</button>`).join(''); $('.topts', S).dir = F.dir(); if (k === 'me') F.asking = q;
    $$('.opt', S).forEach(b => b.onclick = () => {
      if (lock || over || sc.paused) return; lock = true; const ok = +b.dataset.v === q.ans, ms = performance.now() - t0, x = $('.slot', S); x.textContent = F.num(q.ans); x.classList.add(ok ? 'ok' : 'no');
      if (k === 'me') { F.record(q, ok, ms); G.n++; if (ok) G.ok++; else { if (!G.missed.some(m => m.key === q.key)) G.missed.push(q); deck.miss(q); } pace = F.clamp(pace * .65 + ms * .42, 2600, 9500); }
      $$('.opt', S).forEach(o => { o.disabled = true; if (+o.dataset.v === q.ans) o.classList.add('ok'); else o.classList.add(o === b ? 'no' : 'dim'); });
      if (ok) pull(k); else F.sfx('bad'); sc.after(ok ? 260 : 1700, () => turn(k));
    });
  };
  const think = (S, q) => {
    const box = $('.topts', S); box.innerHTML = '<span class="dots3"><i></i><i></i><i></i></span>'; let t = pace * F.between(.95, 1.55) * (at < -1 ? 1.35 : at > 2 ? .85 : 1) / 1000;
    const stop = sc.loop(dt => { if (over) return false; t -= dt; if (t > 0) return; const ok = Math.random() < .86, x = $('.slot', S); x.textContent = F.num(ok ? q.ans : F.choices(q, 2).find(v => v !== q.ans)); x.classList.add(ok ? 'ok' : 'no'); if (ok) pull('foe'); sc.after(ok ? 500 : 1300, () => turn('foe')); return false; }); return stop;
  };
  const end = async win => {
    F.sfx(win || duo ? 'win' : 'lose'); if (win || duo) F.confetti(90, duo ? (win ? .7 : .3) : .5, .5); root.classList.add(win ? 'mewin' : 'foewin'); await sc.wait(1200); if (!sc.live) return;
    const name = duo ? (win ? 'فاز الفريق الأحمر!' : 'فاز الفريق الأزرق!') : win ? 'غلبنا شاهين!' : 'شاهين أقوى هذه المرة!'; if (win && !duo) { F.me.best.tug = (F.me.best.tug || 0) + 1; F.save(); }
    G.total = Math.max(1, G.n); G.leave = home; G.leaveText = 'التحديات'; G.replay = () => F.show('go-tug', P); G.finish({title: name, text: win || duo ? '' : 'جولة أخرى ونغلبه بإذن الله.', extra: win && !duo ? 8 : 0});
  };
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) { root.classList.add('keys'); sc.on(document, 'keydown', e => { const i = ['1', '2', '3'].indexOf(e.key), j = ['8', '9', '0'].indexOf(e.key); if (i >= 0) $$('.opt', side('me'))[i]?.click(); else if (j >= 0 && duo) $$('.opt', side('foe'))[j]?.click(); }); }
  const go = el('<button class="btn big popin tgo">هيا!</button>'); root.append(go); $$('.tq', root).forEach(x => { x.innerHTML = '<span class="ready">استعداد…</span>'; }); go.onclick = () => { go.remove(); F.sfx('good'); turn('me'); turn('foe'); };
};

/* free practice: no clock, a palm tree for each right answer */
F.screens['go-practice'] = (root, P = prefs()) => {
  const sc = F.now, G = F.frame(root, mode('practice', 'تدريب حر', 1), {total: P.n, exit: home}), deck = G.deck = deckOf(P); G.play.innerHTML = `<div class="grove n${P.n}">${F.range(1, P.n).map(() => '<span></span>').join('')}</div>`; F.fit(G.play);
  const spots = $$('.grove span', root), grow = ok => { const x = spots[G.n - 1]; if (x) { x.innerHTML = ok ? A.prop('palm', '-112 -212 250 220') : A.prop('bush', '-64 -62 128 68'); x.classList.add('popin'); if (ok) F.sfx('plant'); } };
  const end = () => { G.leave = home; G.leaveText = 'التحديات'; G.replay = () => F.show('go-practice', P); G.finish({title: 'واحة جديدة!'}); };
  const askPick = async () => { if (!sc.live) return; if (G.n >= G.total) return end(); const r = await G.ask(deck.next()); grow(r.ok); askPick(); };
  if (!P.type) return askPick();
  let busy = false; const ask = () => { if (!sc.live) return; if (G.n >= G.total) return end(); G.board(deck.next()); F.asking = G.q; G.padClear?.(); busy = false; };
  G.keypad(txt => { const x = $('.slot', G.qbox); if (x && !busy) x.textContent = txt ? F.num(txt) : ''; }, async v => {
    if (busy || sc.paused) return; busy = true; const q = G.q, ok = v === q.ans; G.fill(v, ok ? 'ok' : 'no'); if (ok) { G.right(q); grow(true); await sc.wait(700); } else { await G.wrong(q, v); grow(false); } ask();
  });
  ask();
};
})();
