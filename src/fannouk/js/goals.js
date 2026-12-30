/* goals.js — penalty kicks: the player shoots at the right answer, then keeps the goal. Five kicks each, then deciding pairs after a draw.
   The ball always tells the truth: a right shot goes in, and the rival always shoots at the right answer. No clock. */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F, R = F.arena;
const ROUNDS = 5, EXTRA = 3;
const SPOTS = [[15.5, 25], [84.5, 25], [15.5, 74], [84.5, 74]];         // the middle of each target, in percent of the goal

/* ---------- the ground ---------- */
const fan = (x, y, c, skin, hat) => `<g transform="translate(${x} ${y})"><path d="M-17 48 L-17 33 C-17 21 -9 16 0 16 C9 16 17 21 17 33 L17 48 Z" fill="${c}"/>${hat === 'h' ? `<path d="M-13 24 C-17 0 -8 -11 0 -11 C8 -11 17 0 13 24 Z" fill="${c}"/><ellipse cy="4" rx="7.500" ry="8.500" fill="${skin}"/>`
  : `<circle cy="4" r="10" fill="${skin}"/>${hat === 'g' || hat === 's' ? `<path d="M-13 15 C-16 -4 -8 -10 0 -10 C8 -10 16 -4 13 15 L8 15 C9 5 6 0 0 0 C-6 0 -9 5 -8 15 Z" fill="${hat === 'g' ? '#fff' : '#e0605a'}"/><path d="M-10 -3 C-6 -7 6 -7 10 -3" stroke="#1d1a22" stroke-width="2.600" fill="none"/>` : `<path d="M-10 3 C-11 -8 -5 -9 0 -9 C5 -9 11 -8 10 3 C6 -3 -6 -3 -10 3 Z" fill="#33262a"/>`}`}</g>`;
const ROWS = [[['#fff', '#e7b98c', 'g'], ['#ff5c4d', '#c98d5e'], ['#1d3b52', '#f1cda6', 'h'], ['#ffc93c', '#8d5a3a'], ['#fff', '#d9a06c', 's'], ['#12a5b5', '#f1cda6']],
  [['#2fae6a', '#d9a06c'], ['#fff', '#c98d5e', 's'], ['#ff8fa0', '#f1cda6', 'h'], ['#fff', '#8d5a3a', 'g'], ['#5676d6', '#e7b98c'], ['#ff9f45', '#d9a06c']],
  [['#f4f1ea', '#d9a06c', 'g'], ['#12a5b5', '#8d5a3a'], ['#ffc93c', '#e7b98c'], ['#1d3b52', '#d9a06c', 'h'], ['#ff5c4d', '#f1cda6'], ['#fff', '#c98d5e', 'g']]];
const crowd = () => ROWS.map((r, j) => r.map(([c, s, h], i) => fan(26 + i * 46 + (j % 2 ? 23 : 0), 16 + j * 46, c, s, h)).join('') + (j % 2 ? fan(26 - 23, 16 + j * 46, ...r[5]) : '')).join('');
const stadium = () => `<div class="stadium">${A.svg(1200, 800, `<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a93c9"/><stop offset="1" stop-color="#c4ecf0"/></linearGradient><pattern id="gfans" width="276" height="138" patternUnits="userSpaceOnUse" y="170">${crowd()}</pattern></defs>
  <rect width="1200" height="800" fill="url(#gsky)"/><path d="M0 128 C300 96 900 96 1200 128 L1200 800 L0 800 Z" fill="#23415a"/><rect y="160" width="1200" height="640" fill="url(#gfans)"/><rect y="160" width="1200" height="640" fill="#17364e" opacity=".38"/>
  <path d="M0 116 C300 84 900 84 1200 116 L1200 150 C900 118 300 118 0 150 Z" fill="#fff"/>${F.range(0, 23).map(i => { const x = i * 52 + 4, y = 150 - 32 * (1 - ((x - 600) / 600) ** 2); return `<path d="M${x} ${y} l44 0 l-22 34 Z" fill="${['#ff5c4d', '#ffc93c', '#fff', '#12a5b5', '#2fae6a'][i % 5]}"/>`; }).join('')}`, 'scene', 'preserveAspectRatio="xMidYMid slice"')}</div>`;
const ball = () => { const c = A.id(); return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><clipPath id="${c}"><circle r="46"/></clipPath><circle r="46" fill="#fff"/><g clip-path="url(#${c})">${[0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})"><path d="M0 -17 L0 -31" stroke="#22303f" stroke-width="4"/><path d="M0 -31 L13 -39 L13 -54 L-13 -54 L-13 -39 Z" fill="#22303f"/></g>`).join('')}<path d="M0 -18 L17 -5.500 L10.500 14.500 L-10.500 14.500 L-17 -5.500 Z" fill="#22303f"/><path d="M16 -50 C50 -18 40 34 -8 48 L52 52 L52 -50 Z" fill="#0b2a3f" opacity=".14"/></g><circle r="46" fill="none" stroke="#22303f" stroke-width="3" opacity=".4"/></svg>`; };
const glove = '<g transform="translate(208 128) rotate(12)"><path d="M-20 6 C-32 -4 -34 8 -26 15 L-14 20 Z" fill="#e9a90f"/><rect x="-18" y="-34" width="9" height="30" rx="4.500" fill="#ffc93c"/><rect x="-8" y="-38" width="9" height="32" rx="4.500" fill="#ffd769"/><rect x="2" y="-36" width="9" height="32" rx="4.500" fill="#ffc93c"/><rect x="12" y="-30" width="8.500" height="26" rx="4.200" fill="#f2b41c"/><path d="M-19 -12 L20 -12 L20 10 C20 18 14 22 8 22 L-7 22 C-14 22 -19 18 -19 10 Z" fill="#ffc93c"/><rect x="-15" y="19" width="31" height="10" rx="5" fill="#ff5c4d"/></g>';
const keeperFox = mood => `<span class="gfox">${A.fannouk({mood, pose: 'cheer'})}${A.svg(240, 290, glove + `<g transform="matrix(-1 0 0 1 240 0)">${glove}</g>`)}</span>`;

R.MODES.unshift({k: 'goals', ic: 'trophy', n: 'ركلات الترجيح', d: '{سدّد|سدّدي} الكرة على الجواب الصحيح، ثم {احرس|احرسي} المرمى.', c: '#1c8a56', duo: true, best: v => `فوز: ${F.num(v)}`});
R.PIC.goals = () => `<svg viewBox="0 0 120 120"><path d="M8 100 L8 26 L112 26 L112 100" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>${F.range(1, 5).map(i => `<path d="M${8 + i * 17.300} 30 L${8 + i * 17.300} 98 M12 ${26 + i * 12.500} L108 ${26 + i * 12.500}" stroke="#fff" stroke-width="2" opacity=".55"/>`).join('')}<svg x="34" y="46" width="62" height="62" viewBox="-50 -50 100 100">${ball().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></svg>`;

F.screens['go-goals'] = (root, P = R.prefs()) => {
  const sc = F.now, duo = P.foe === 'friend', G = F.frame(root, R.mode('goals', 'ركلات الترجيح', 1), {total: ROUNDS * 2, exit: R.home, bg: stadium()}), deck = G.deck = R.deckOf(P);
  const told = {}, once = id => { if (!told[id]) { told[id] = 1; F.audio.after(id, () => sc.live); } };      // how to play is said once
  const got = {me: 0, he: 0}, marks = {me: [], he: []}, blue = {fur: 'sky', wear: {}};
  G.tick = () => G.bar((marks.me.length + marks.he.length) / (ROUNDS * 2));
  G.play.innerHTML = `<div class="pitch"><div class="turf"></div><div class="goalbox"><div class="net"></div>${SPOTS.map(([x, y]) => `<button class="aim" style="left:${x}%;top:${y}%" hidden></button>`).join('')}<div class="gk"></div></div><p class="gturn" hidden></p><div class="kk"></div><div class="ball">${ball()}</div></div>`;
  F.fit(G.play);
  const pitch = $('.pitch', root), net = $('.net', root), aims = $$('.aim', root), gk = $('.gk', root), kk = $('.kk', root), bl = $('.ball', root), say = $('.gturn', root);
  const cell = v => `<i class="${v === undefined ? '' : v ? 'in' : 'out'}">${v === undefined ? '' : A.icon(v ? 'check' : 'close')}</i>`;
  const score = () => {
    G.ans.innerHTML = `<div class="gscore">${[['me', A.fannouk({crop: 'bust', mood: 'joy'})], ['he', duo ? A.fannouk({crop: 'bust', mood: 'joy', ...blue}) : A.shaheen({crop: 'bust', mood: 'joy'})]].map(([k, pic]) => { const m = marks[k].slice(-ROUNDS); return `<div class="gs">${pic}<span class="gdots">${F.range(0, ROUNDS - 1).map(i => cell(m[i])).join('')}</span><b>${F.num(got[k])}</b></div>`; }).join('')}</div>`;
  };
  const mid = (e, h = pitch.getBoundingClientRect()) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top]; };
  const still = () => { [gk, kk, bl, net].forEach(e => e.getAnimations().forEach(a => a.cancel())); bl.classList.remove('fly'); };
  const pick = q => new Promise(done => {
    const vals = F.choices(q, 4); let over = false; F.asking = q;
    aims.forEach((b, i) => {
      b.dataset.v = vals[i]; b.textContent = F.num(vals[i]); b.className = 'aim'; void b.offsetWidth; b.classList.add('show'); b.style.setProperty('--i', i); b.hidden = false; b.disabled = false;
      b.onclick = () => { if (over || sc.paused || !sc.live) return; over = true; aims.forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); }); done({v: vals[i], i, ms: G.since()}); };
    });
  });
  /* one kick. mine: the player shoots; otherwise the rival shoots and the player keeps the goal, or the second player shoots */
  const turn = async mine => {
    const saves = !mine && !duo, q = deck.next(), who = mine ? 'me' : 'he';
    still(); root.classList.toggle('saving', saves); root.classList.toggle('blue', duo && !mine);
    gk.innerHTML = saves ? keeperFox('smile') : A.shaheen({}); kk.innerHTML = mine ? A.fannouk({}) : duo ? A.fannouk(blue) : A.shaheen({mood: 'joy'});
    say.innerHTML = F.t(duo ? (mine ? 'دور الفريق الأحمر' : 'دور الفريق الأزرق') : mine ? 'لنسدّد الكرة على الجواب!' : 'لنلمس الجواب ونصدّ الكرة!'); once(duo ? (mine ? 'g-red' : 'g-blue') : mine ? 'g-shoot' : 'g-save'); say.hidden = false; say.classList.remove('popin'); void say.offsetWidth; say.classList.add('popin');
    G.board(q); const {v, i, ms} = await pick(q); if (!sc.live) return;
    const ok = v === q.ans, right = aims.findIndex(b => +b.dataset.v === q.ans), goal = saves ? !ok : ok, to = saves ? right : i, dive = saves || !ok ? i : i ^ 1;
    G.fill(q.ans, ok ? 'ok' : 'no'); say.hidden = true;
    const [bx, by] = mid(bl), [tx, ty] = mid(aims[to]), [kx, ky] = mid(gk), [dx, dy] = mid(aims[dive]), side = dive % 2 ? 1 : -1, small = Math.min(.8, aims[0].offsetWidth * .62 / bl.offsetWidth);
    F.anim(kk, [{transform: 'none'}, {transform: 'translateX(-12%) rotate(-7deg)', offset: .3}, {transform: 'translate(34%,-5%) rotate(9deg)', offset: .62}, {transform: 'none'}], 620); await sc.wait(230); if (!sc.live) return;
    F.sfx('hit'); F.sfx('whoosh'); bl.classList.add('fly');
    F.anim(gk, [{transform: 'translateX(-50%)'}, {transform: `translate(calc(-50% + ${(dx - kx) * .78}px),${(dy - ky) * .72}px) rotate(${side * (dy < ky ? 34 : 62)}deg)`}], 430, {fill: 'forwards', easing: 'cubic-bezier(.3,.7,.4,1)'});
    await F.anim(bl, [{transform: 'translateX(-50%)'}, {transform: `translate(calc(-50% + ${(tx - bx) * .6}px),${(ty - by) * .74 - 26}px) scale(${(1 + small) / 2}) rotate(320deg)`, offset: .55}, {transform: `translate(calc(-50% + ${tx - bx}px),${ty - by}px) scale(${small}) rotate(560deg)`}], 470, {fill: 'forwards', easing: 'linear'}); if (!sc.live) return;
    marks[who].push(goal ? 1 : 0); if (goal) got[who]++; score(); G.tick();
    if (goal) { F.anim(net, [{transform: 'none'}, {transform: 'scale(1.025,1.035)'}, {transform: 'none'}], 300); F.sfx('land'); } else F.sfx('land');
    aims.forEach((b, j) => { b.classList.toggle('ok', j === right); b.classList.toggle('no', !ok && j === i); if (j === right) b.classList.remove('dim'); });
    if (ok) {
      F.sfx('crowd'); if (mine || !duo) G.right(q, ms); else F.sfx('good');
      if (!$('.cheer', root)) { F.cheer(root, saves ? 'صدّة رائعة!' : 'هدف!'); F.audio.say(saves ? 'g-stop' : 'g-goal'); }
      if (saves) gk.innerHTML = keeperFox('joy'); else kk.innerHTML = mine ? A.fannouk({mood: 'joy', pose: 'cheer'}) : A.fannouk({...blue, mood: 'joy', pose: 'cheer'});
      if (goal) F.confetti(26, (tx + pitch.getBoundingClientRect().left) / innerWidth, (ty + pitch.getBoundingClientRect().top) / innerHeight);
      await sc.wait(1050);
    } else {
      if (saves) gk.innerHTML = keeperFox('sad');
      if (mine || !duo) await G.wrong(q, v); else { F.sfx('bad'); sc.paused = true; await sc.wait(480); if (!sc.live) return; await F.teach(q, v); sc.paused = false; }
      if (sc.live) await sc.wait(260);
    }
    aims.forEach(b => { b.hidden = true; });
  };
  const play = async () => {
    for (let r = 0; r < ROUNDS + EXTRA; r++) {
      if (r >= ROUNDS) { if (got.me !== got.he) break; F.cheer(root, 'ركلة حاسمة!'); F.audio.say('g-last'); F.sfx('great'); await sc.wait(1000); }
      for (const mine of [true, false]) { if (!sc.live) return; await turn(mine); }
    }
    if (sc.live) end();
  };
  const end = async () => {
    const {me, he} = got, win = me > he, draw = me === he, line = `${F.num(Math.max(me, he))} مقابل ${Math.min(me, he) ? F.num(Math.min(me, he)) : 'صفر'}`; G.qbox.hidden = true;
    F.sfx(win || draw || duo ? 'win' : 'lose'); await sc.wait(500); if (!sc.live) return;
    if (win && !duo) { F.me.best.goals = (F.me.best.goals || 0) + 1; F.save(); }
    G.total = Math.max(1, G.n); G.leave = R.home; G.leaveText = 'التحديات'; G.replay = () => F.show('go-goals', P);
    G.finish({title: draw ? `تعادل جميل، ${line}` : duo ? `فاز الفريق ${win ? 'الأحمر' : 'الأزرق'} ${line}!` : win ? `فزنا ${line}!` : `فاز شاهين ${line}`, text: win || draw || duo ? '' : 'جولة أخرى ونغلبه بإذن الله.', extra: win && !duo ? 8 : draw ? 4 : 0, voice: draw ? 'g-even' : duo ? (win ? 'g-won-red' : 'g-won-blue') : win ? 'g-won' : 'g-lost'});
  };
  sc.on(document, 'keydown', e => { if ($('#layer').firstChild) return; const i = {'1': 0, '2': 1, '3': 2, '4': 3, '١': 0, '٢': 1, '٣': 2, '٤': 3}[e.key]; if (i !== undefined && !aims[i].disabled && !aims[i].hidden) aims[i].click(); });
  score(); gk.innerHTML = A.shaheen({}); kk.innerHTML = A.fannouk({mood: 'joy'});
  G.board('خمس ركلات لكل فريق!'); sc.after(500, () => F.audio.say('g-start'));
  const go = el('<button class="btn big ggo">هيا!</button>'); pitch.append(go); go.onclick = () => { go.remove(); F.sfx('good'); play(); }; go.focus({preventScroll: true});
};
})();
