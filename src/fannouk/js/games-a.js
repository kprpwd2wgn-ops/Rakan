/* games-a.js — hopping, catching answers, memory, garden, fair shares, number triangles */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F, Q = F.Q;
/* run an animation and wait for it */
F.anim = (e, frames, ms, o = {}) => new Promise(r => { if (!e) return r(); const a = e.animate(frames, {duration: F.calm ? 1 : ms, easing: 'ease-out', ...o}); a.onfinish = a.oncancel = () => r(); });
const sprite = (name, vb, body) => { const s = document.createElement('style'); s.textContent = `.it-${name}{background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`)}")}`; document.head.append(s); };
sprite('palm', '-112 -212 250 220', A.props.palm()); sprite('tent', '-134 -92 268 100', A.props.tent()); sprite('snowman', '-58 -140 116 144', A.props.snowman()); sprite('flag', '-10 -90 80 96', '<path d="M0 0 L0 -84" stroke="#8a5930" stroke-width="7" stroke-linecap="round"/><path d="M3 -84 L58 -68 L3 -48 Z" fill="#ff5c4d"/>');

/* ---------- hop: climb stones, each the next number of the table ---------- */
const STONE = {oasis: ['#3fbf7d', '#24895a', '#8fe0b2'], souq: ['#e8473f', '#a92e2d', '#ffc93c'], rocks: ['#e08a5b', '#ab5733', '#f5b48c'], cave: ['#58d3cf', '#26808f', '#c4fbf4'], sea: ['#ffb7a1', '#d97f6b', '#ffe0d5'], dunes: ['#f2c06f', '#bd873a', '#ffe2a8']};
F.games.hop = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], t = (s.tb || w.t)[0], back = F.starsOf(s) > 0 && Math.random() < .5, ks = back ? F.range(1, 10).reverse() : F.range(1, 10);
  const G = F.frame(root, s, {total: 10}), [c1, c2, c3] = STONE[w.k] || STONE.rocks; let at = -1, busy = false, me = {x: 50};
  G.play.innerHTML = `<div class="climb"><div class="tower"></div></div>`;
  const tower = $('.tower', root), H = () => Math.max(116, Math.min(210, G.play.clientHeight / 4.5)), pad = v => `<svg viewBox="0 0 120 64" aria-hidden="true"><path d="M4 26 C4 50 28 62 60 62 C92 62 116 50 116 26 Z" fill="${c2}"/><ellipse cx="60" cy="26" rx="56" ry="22" fill="${c1}"/><path d="M12 20 C22 8 44 5 62 6" stroke="${c3}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>${v === null ? '' : `<b>${F.num(v)}</b>`}`;
  const rowY = i => -(i + 1) * H() - 26, scale = () => tower.style.setProperty('--H', H() + 'px'); scale();
  const hero = el(`<div class="climber">${A.fannouk({mood: 'joy'})}</div>`);
  const start = el(`<div class="padw" style="left:50%;top:${-26}px"><span class="pad0">${pad(null)}</span></div>`);
  tower.append(start, hero); hero.style.left = '50%'; hero.style.top = '-26px';
  const row = i => {
    const v = ks[i] * t, step = back ? -t : t, opts = [v]; const near = F.shuffle([v + 1, v - 1, v + step, v + 2, v - 2, v + 10, v + t - 1]).filter(x => x > 0 && x !== v && x !== v - step);
    for (const x of near) { if (opts.length === 3) break; if (!opts.includes(x)) opts.push(x); }
    F.shuffle(opts).forEach((x, j) => { const b = el(`<button class="padw hopb popin" data-r="${i}" data-v="${x}" style="left:${[18, 50, 82][j]}%;top:${rowY(i)}px;animation-delay:${j * 70}ms">${pad(x)}</button>`); b.onclick = () => jump(b, x, [18, 50, 82][j], i); tower.append(b); });
  };
  /* the way ahead: empty stones, and a chest at the top */
  F.range(1, 9).forEach(i => [18, 50, 82].forEach(x => tower.append(el(`<div class="padw blank" data-b="${i}" style="left:${x}%;top:${rowY(i)}px">${pad(null)}</div>`))));
  tower.append(el(`<div class="padw chest" style="left:50%;top:${rowY(10) - 60}px">${A.prop('chest', '-72 -104 144 114')}</div>`));
  const cam = i => { const lift = Math.max(0, (i + 1) * H() - H() * .55); tower.style.transform = `translateY(${lift}px)`; root.style.setProperty('--climb', Math.min(150, (i + 1) * 13) + 'px'); };
  const leap = async (x, y, from) => { hero.style.left = x + '%'; hero.style.top = y + 'px'; const dx = (from.x - x) / 100 * tower.clientWidth, dy = from.y - y; F.sfx('jump'); await F.anim(hero, [{transform: `translate(${dx}px,${dy}px)`}, {transform: `translate(${dx * .5}px,${Math.min(0, dy) - H() * .72}px) rotate(${dx > 0 ? -8 : 8}deg)`, offset: .52}, {transform: 'none'}], 440, {easing: 'ease-in-out'}); };
  const jump = async (b, v, x, i) => {
    if (busy || i !== at + 1 || sc.paused) return; busy = true; const ms = G.since(), from = {x: me.x, y: at < 0 ? -26 : rowY(at)};
    await leap(x, rowY(i), from); if (!sc.live) return;
    if (v === G.q.ans) {
      F.sfx('land'); b.classList.add('good'); $$(`.hopb[data-r="${i}"]`, tower).forEach(o => o !== b && o.classList.add('gone')); me.x = x; at = i; G.fill(v); G.right(G.q, ms); F.anim(b, [{transform: 'translate(-50%,0)'}, {transform: 'translate(-50%,9px)'}, {transform: 'translate(-50%,0)'}], 260);
      cam(at); await sc.wait(560); $$('.hopb.gone', tower).forEach(o => o.remove());
      if (at === 9) { await leap(50, rowY(10), {x: me.x, y: rowY(9)}); $('.chest', tower).innerHTML = A.prop('chest', '-72 -112 144 122', true); F.sfx('open'); F.confetti(50, .5, .4); await sc.wait(900); return G.finish(); }
      ask(at + 1);
    } else {
      b.classList.add('sink'); F.sfx('splash'); await F.anim(hero, [{transform: 'none', opacity: 1}, {transform: 'translateY(70px) rotate(20deg)', opacity: 0}], 420); if (!sc.live) return;
      hero.style.left = from.x + '%'; hero.style.top = from.y + 'px'; F.anim(hero, [{transform: 'translateY(-60px)', opacity: 0}, {transform: 'none', opacity: 1}], 300);
      await G.wrong(G.q, v, {count: false}); G.slip = (G.slip || 0) + 1; if (!sc.live) return; b.remove();
    }
    busy = false;
  };
  const ask = i => { $$(`[data-b="${i}"]`, tower).forEach(b => b.remove()); row(i); const q = Q.mul(ks[i], t); G.board(q); if (i > 1) { const p = ks.slice(Math.max(0, i - 2), i).map(k => F.num(k * t)).join('، '); $('.qbox', root).insertAdjacentHTML('afterbegin', `<span class="soFar" dir="${F.dir()}">${p}، …</span>`); } };
  /* a slip on the climb lowers the stars a little, without lengthening it */
  const fin = G.finish; G.finish = o => { G.ok = Math.max(0, 10 - (G.slip || 0)); G.n = 10; return fin({stars: G.slip ? G.slip < 4 ? 2 : 1 : 3, title: 'وصلنا إلى القمة!', ...o}); };
  F.fit(G.play); sc.on(window, 'resize', () => cam(at)); cam(-1); ask(0);
};

/* ---------- catch the right answer before it drifts away ---------- */
const SKIN = {
  bubble: () => '<span class="orb"></span>', snowball: () => '<span class="orb snow"></span>',
  lantern: i => A.prop('lantern', '-24 -96 48 92', ['#ffc93c', '#ff8f6b', '#7fdfe0', '#ffd96b', '#ff9fb0'][i % 5]),
  butterfly: i => A.prop('butterfly', '-46 -36 92 72', ['#ff9f45', '#ff7f8e', '#59c5d6', '#ffd257', '#9ad97b'][i % 5]),
  balloon: i => A.prop('balloon', '-82 -176 164 206', ...[['#ff5c4d', '#ffd34d'], ['#12a5b5', '#eaf8f9'], ['#2fae6a', '#ffe08e'], ['#e8384f', '#ffffff'], ['#ffb52e', '#ff7f6b']][i % 5]),
  planet: i => A.prop('planet', '-100 -62 200 124', ...[['#ff8f6b', '#d95f47', '#ffbd9e'], ['#7fd6df', '#3f9fb5', '#c3f1f5', '#ffe08e'], ['#ffd257', '#e0a02a', '#fff0b5'], ['#9ad97b', '#5fa84a', '#cdf2b7', '#ffffff'], ['#f59ab0', '#cf6680', '#ffd0dc']][i % 5]),
};
F.games.bubbles = (root, s) => {
  const sc = F.now, G = F.frame(root, s, {total: 12}), deck = G.deck = F.deckFor(s), skin = s.skin || 'bubble', host = G.play; root.classList.add('skin-' + skin);
  let items = [], open = false, t0 = 0;
  const W = () => host.clientWidth, H = () => host.clientHeight, size = () => Math.min(W() / (W() > 640 ? 6.4 : 3.9), H() / 3.6, 150);
  const clear = () => { items.forEach(b => b.e.remove()); items = []; };
  const ask = () => {
    if (!sc.live) return; if (G.n >= G.total) return G.finish({title: 'صيد موفّق!'});
    const q = deck.next(), n = W() > 640 ? 6 : 5, vals = F.choices(q, n), sz = size(); clear(); G.board(q); t0 = performance.now();
    const cols = F.shuffle(F.range(0, n - 1)), lane = (W() - 16) / n;
    vals.forEach((v, i) => {
      const e = el(`<button class="fl" data-v="${v}" style="width:${sz}px;height:${sz}px">${SKIN[skin](i + G.n)}<b>${F.num(v)}</b></button>`), x = F.clamp(8 + lane * (cols[i] + .5), sz / 2 + 4, W() - sz / 2 - 4);
      const b = {e, v, x, y: H() * .84 + (i % 3) * sz * .8 + F.rand(30), sp: H() / F.between(10.5, 13), a: Math.random() * 6, w: F.between(.7, 1.3), sz};
      e.onclick = () => hit(b); items.push(b); host.append(e);
    });
    open = true;
  };
  const burst = (b, c) => { for (let i = 0; i < 9; i++) { const d = el(`<i class="spark" style="left:${b.x}px;top:${b.y}px;background:${c || F.pick(['#fff', '#ffc93c', '#7fe3e8'])}"></i>`), a = i * .7; host.append(d); F.anim(d, [{transform: 'translate(-50%,-50%) scale(1)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * b.sz * .8}px),calc(-50% + ${Math.sin(a) * b.sz * .8}px)) scale(.2)`, opacity: 0}], 480).then(() => d.remove()); } };
  const hit = async b => {
    if (!open || sc.paused) return; open = false; const ms = performance.now() - t0, ok = b.v === G.q.ans;
    if (ok) {
      F.sfx('pop'); burst(b); b.e.classList.add('popped'); F.float(host, F.num('+1'), b.x, b.y); G.fill(b.v); G.right(G.q, ms);
      items.forEach(o => o !== b && o.e.classList.add('fade')); if (G.run && G.run % 4 === 0) gold();
      await sc.wait(640); ask();
    } else {
      b.e.classList.add('bad'); const right = items.find(o => o.v === G.q.ans); right?.e.classList.add('show'); G.fill(G.q.ans); await G.wrong(G.q, b.v); if (sc.live) ask();
    }
  };
  /* four in a row: a golden one crosses the screen */
  const gold = () => { const y = H() * F.between(.25, .6), sz = size() * .8, e = el(`<button class="fl gold" style="width:${sz}px;height:${sz}px" aria-label="كنز">${A.star(1)}</button>`), g = {x: -sz, y, sz}; host.append(e); F.sfx('star'); let got = false; e.onclick = () => { if (got) return; got = true; F.me.pearls += 5; F.save(); F.sfx('coin'); burst(g, '#ffc93c'); F.float(host, `${F.num('+5')} ${A.pearl}`, g.x, g.y); e.remove(); }; const stop = sc.loop(dt => { g.x += dt * (W() + 2 * sz) / 4.5; e.style.transform = `translate(${g.x - sz / 2}px,${g.y + Math.sin(g.x / 60) * 16 - sz / 2}px)`; if (g.x > W() + sz || got) { e.remove(); return false; } }); };
  sc.loop((dt, t) => { for (const b of items) { b.y -= b.sp * dt; if (b.y < -b.sz * .6) b.y = H() + b.sz * .6; const x = b.x + Math.sin(t * b.w + b.a) * b.sz * .16; b.e.style.transform = `translate(${x - b.sz / 2}px,${b.y - b.sz / 2}px) rotate(${Math.sin(t * b.w + b.a) * 4}deg)`; } });
  ask();
};

/* ---------- memory: a question and its answer ---------- */
F.games.memory = (root, s) => {
  const sc = F.now, G = F.frame(root, s, {total: 10, hint: false}), deck = F.deckFor(s); let tries = 0, lock = false, up = [], left = 0, used = new Set();
  const w = F.worlds[s.w];
  const deal = n => {
    const pairs = []; let guard = 0;
    while (pairs.length < n && guard++ < 400) { const q = deck.next(); if (used.has(q.key + q.kind) && guard < 200) continue; if (pairs.some(p => p.ans === q.ans || (p.a === q.a && p.b === q.b))) continue; if (q.kind === 'mul' && (q.a === 1 || q.b === 1)) continue; pairs.push(q); used.add(q.key + q.kind); }
    left = pairs.length; up = [];
    const cards = F.shuffle(pairs.flatMap((q, i) => [{i, q, h: F.eq(q.parts.slice(0, 3), 'md')}, {i, q, h: `<span class="eq md"><b>${F.num(q.ans)}</b></span>`, ans: 1}]));
    G.board(`${F.t('{اقلب|اقلبي} بطاقتين: السؤال وجوابه')}`); G.play.innerHTML = `<div class="cards n${cards.length}">${cards.map((c, j) => `<button class="mcard" data-j="${j}" aria-label="بطاقة"><span class="in"><span class="bk">${A.prop(...({sea: ['shell', '-46 -62 92 70'], oasis: ['date', '-40 -46 80 86'], forest: ['juniper', '-70 -196 140 200'], clouds: ['balloon', '-82 -176 164 206']}[w.k] || ['star', '-44 -44 88 88']))}</span><span class="fr ${c.ans ? 'a' : ''}">${c.h}</span></span></button>`).join('')}</div>`; F.fit(G.play);
    F.grid($('.cards', G.play), cards.length);
    $$('.mcard', root).forEach((b, j) => b.onclick = () => flip(b, cards[j]));
  };
  const flip = async (b, c) => {
    if (lock || sc.paused || b.classList.contains('up')) return; F.sfx('flip'); b.classList.add('up'); up.push({b, c}); if (!G.t0 || up.length === 1) G.t0 = performance.now(); if (up.length < 2) return;
    lock = true; tries++; const [x, y] = up; up = []; await sc.wait(430);
    if (x.c.i === y.c.i) {
      [x, y].forEach(o => o.b.classList.add('won')); G.board(F.eq(x.c.q.full)); G.right(x.c.q, 5000); F.audio.after(F.voiceOf(x.c.q, true), () => sc.live); lock = false;
      if (--left === 0) { lock = true; await sc.wait(1300); if (!sc.live) return; lock = false; if (G.n >= G.total) { const st = tries <= 17 ? 3 : tries <= 25 ? 2 : 1; G.finish({stars: st, title: 'ذاكرة قوية!'}); } else deal(6); }
    } else { G.run = 0; await sc.wait(620); [x, y].forEach(o => o.b.classList.remove('up')); F.sfx('flip'); lock = false; }
  };
  deal(4);
};

/* ---------- garden: rows and columns by drawing them ---------- */
const PLANT = {palm: {it: 'palm', n: {one: 'نخلة', two: 'نخلتان', twog: 'نخلتين', few: 'نخلات', many: 'نخلة', hundred: 'نخلة'}, do: '{ازرع|ازرعي}'}, tent: {it: 'tent', n: {one: 'خيمة', two: 'خيمتان', twog: 'خيمتين', few: 'خيام', many: 'خيمة', hundred: 'خيمة'}, do: '{انصب|انصبي}'}, snowman: {it: 'snowman', n: {one: 'رجل ثلج', two: 'رجلا ثلج', twog: 'رجلي ثلج', few: 'رجال ثلج', many: 'رجل ثلج', hundred: 'رجل ثلج'}, do: '{اصنع|اصنعي}'}};
const ROWS = {one: 'صف واحد', two: 'صفّان', twog: 'صفّين', few: 'صفوف', many: 'صفًا', hundred: 'صف'};
F.games.garden = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], P = PLANT[s.skin || 'palm'], div = (s.kinds || []).includes('div'), plan = div ? ['build', 'rows', 'build', 'free', 'rows', 'build', 'rows', 'free'] : ['build', 'build', 'free', 'build', 'free', 'build', 'build', 'free'];
  const G = F.frame(root, s, {total: plan.length}), deck = G.deck = F.deckFor({...s, kinds: ['mul'], ks: [2, 10]}); let r = 0, c = 0, open = false, i = -1, job = null;
  G.play.innerHTML = `<div class="plotw"><div class="plot" role="img" aria-label="الحديقة">${F.range(0, 99).map(k => `<i data-k="${k}"></i>`).join('')}</div></div>`; F.fit(G.play);
  const plot = $('.plot', root), cells = $$('i', plot);
  const paint = () => { cells.forEach((e, k) => { const R = Math.floor(k / 10), C = k % 10; e.className = R < r && C < c ? 'on' : ''; }); const l = $('.dims', root); if (l) l.innerHTML = r && c ? F.eq([r, '×', c], 'md') : '<span class="eq md">؟</span>'; const g = $('[data-go]', root); if (g) g.disabled = !(r && c); };
  const pos = e => { const b = plot.getBoundingClientRect(), x = F.clamp((b.right - e.clientX) / b.width, 0, .999), y = F.clamp((e.clientY - b.top) / b.height, 0, .999); return [Math.floor(y * 10) + 1, Math.floor(x * 10) + 1]; };
  let drag = false;
  sc.on(plot, 'pointerdown', e => { if (!open || sc.paused) return; drag = true; plot.setPointerCapture?.(e.pointerId); [r, c] = pos(e); F.sfx('tick'); paint(); e.preventDefault(); });
  sc.on(plot, 'pointermove', e => { if (!drag) return; const [a, b] = pos(e); if (a !== r || b !== c) { r = a; c = b; F.sfx('tick'); paint(); } });
  for (const ev of ['pointerup', 'pointercancel']) sc.on(plot, ev, () => { drag = false; });
  const tools = () => {
    G.ans.innerHTML = `<div class="gtools"><div class="step"><button class="round" data-d="r1" aria-label="صف أكثر">+</button><span>صفوف</span><button class="round" data-d="r-1" aria-label="صف أقل">−</button></div><div class="dims"></div><div class="step"><button class="round" data-d="c1" aria-label="أكثر في الصف">+</button><span>في الصف</span><button class="round" data-d="c-1" aria-label="أقل في الصف">−</button></div><button class="btn palm" data-go>${F.t(P.do)}</button></div>`;
    $$('[data-d]', G.ans).forEach(b => b.onclick = () => { if (!open) return; const d = +b.dataset.d.slice(1); if (!r || !c) { r = r || 1; c = c || 1; } else if (b.dataset.d[0] === 'r') r = F.clamp(r + d, 1, 10); else c = F.clamp(c + d, 1, 10); F.sfx('tick'); paint(); });
    $('[data-go]', G.ans).onclick = check; paint();
  };
  const grow = async () => { const on = cells.filter(e => e.className === 'on'); on.forEach((e, k) => { e.className = 'on grown it-' + P.it; e.style.animationDelay = (Math.floor(+e.dataset.k / 10) * 90) + 'ms'; }); F.range(1, r).forEach(k => sc.after(k * 90, () => F.sfx('plant'))); await sc.wait(r * 90 + 450); };
  const check = async () => {
    if (!open || sc.paused) return; const q = job.q, ok = job.t === 'build' ? r === q.a && c === q.b : job.t === 'rows' ? r === q.a && c === q.b : r * c === q.c; open = false;
    if (!ok) {
      F.sfx('bad'); job.miss = (job.miss || 0) + 1; plot.classList.remove('shake'); void plot.offsetWidth; plot.classList.add('shake');
      if (job.miss > 1 && job.t !== 'build') { await G.wrong(job.q, 0); if (!sc.live) return; return next(); }
      G.tellHint(job.t === 'build' ? F.t(`هذه [${r} × ${c}]. نريد ${F.count(q.a, ROWS)}، في كل صف ${F.num(q.b)}.`) : F.t(`هنا [${r} × ${c} = ${r * c}]، ونريد ${F.num(q.c)}.`)); open = true; return;
    }
    await grow(); if (!sc.live) return;
    if (job.t === 'build') { G.board(q); await G.ask(q, {board: false}); if (sc.live) next(); }
    else { const f = Q.mul(r, c); G.board(F.eq(job.t === 'rows' ? q.full.slice() : f.full)); if (job.miss) { G.n++; G.run = 0; G.tick(); F.record(job.q, true, 12000); F.sfx('good'); } else G.right(job.q, G.since()); await sc.wait(1500); next(); }
  };
  const next = () => {
    if (!sc.live) return; i++; if (i >= plan.length) return G.finish({title: 'حديقة رائعة!'});
    let q = deck.next(); const swap = Math.random() < .5; if (swap) [q.a, q.b] = [q.b, q.a]; q = Q.mul(q.a, q.b); r = c = 0; cells.forEach(e => { e.style.animationDelay = ''; });
    const t = plan[i]; job = {t, q};
    if (t === 'build') G.board(F.t(`${P.do} ${F.count(q.a, ROWS)}، في كل صف ${F.num(q.b)}`));
    else if (t === 'rows') { job.q = Q.div(q.a, q.b); G.board(F.t(`${P.do} ${F.count(q.c, P.n)} في ${F.count(q.a, ROWS)}. كم في كل صف؟`)); }
    else G.board(F.t(`${P.do} ${F.count(q.c, P.n)} في مستطيل كما تحب`.replace('كما تحب', '{كما تحب|كما تحبين}')));
    G.q = job.q; G.t0 = performance.now(); open = true; tools();
  };
  next();
};

/* ---------- fair shares, with real things to hand out ---------- */
F.games.share = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], rem = s.kinds[0] === 'rem', G = F.frame(root, s, {total: 8}), it = {sea: 'pearl', souq: 'date', clouds: 'drop'}[w.k] || 'date', deck = rem ? null : (G.deck = F.deckFor({...s, ks: [2, 10]}));
  const N = {pearl: {one: 'لؤلؤة', two: 'لؤلؤتان', twog: 'لؤلؤتين', few: 'لآلئ', many: 'لؤلؤة', hundred: 'لؤلؤة'}, date: {one: 'تمرة', two: 'تمرتان', twog: 'تمرتين', few: 'تمرات', many: 'تمرة', hundred: 'تمرة'}, drop: {one: 'قطرة', two: 'قطرتان', twog: 'قطرتين', few: 'قطرات', many: 'قطرة', hundred: 'قطرة'}}[it];
  const WHO = rem ? {one: 'غيمة', two: 'غيمتان', twog: 'غيمتين', few: 'غيوم', many: 'غيمة'} : {one: 'صديق', two: 'صديقان', twog: 'صديقين', few: 'أصدقاء', many: 'صديقًا'};
  G.play.innerHTML = '<div class="lcard card"><div class="toy"></div></div>'; const toy = F.fit($('.toy', root)), seen = new Set();
  const make = () => { if (!rem) return deck.next(); for (;;) { const d = 2 + F.rand(5), q = 2 + F.rand(6), r = F.rand(d), k = d + '-' + (d * q + r); if (d * q + r <= 32 && !seen.has(k) && (r || Math.random() < .3)) { seen.add(k); return Q.rem(d * q + r, d); } } };
  const ask = async () => {
    if (!sc.live) return; if (G.n >= G.total) return G.finish({title: 'قسمة عادلة!'});
    const q = make(); toy.replaceChildren(); const c = {sc, busy: 0, eq() {}, eqHtml() {}, count() {}, done() {}};
    G.board(F.t(`{وزّع|وزّعي} ${F.count(q.c, N)} على ${F.count(q.a, WHO)}`)); G.pace = 1200;
    const t = F.toys.share(toy, {c: q.c, d: q.a, it, who: rem ? 'cloud' : '', quiet: 1}, c);
    $('.lcard', root).dataset.tip = '';
    G.onAnswer = () => { G.board(q.kind === 'rem' ? `${F.eq(q.full, 'md')} <span class="remn">الباقي ${F.num(q.r)}</span>` : F.eq(q.full)); const go = () => { if (sc.live && $('.heap .it', toy)) { t.deal(); sc.after(420, go); } }; if (!sc.paused) go(); };
    await G.ask(q, {board: false}); G.onAnswer = null; ask();
  };
  ask();
};

/* ---------- number triangles ---------- */
F.games.triangle = (root, s) => {
  const sc = F.now, G = F.frame(root, s, {total: 8}), deck = G.deck = F.deckFor({...s, kinds: ['mul'], ks: [2, 10]}); let i = 0; const order = F.shuffle(['c', 'b', 'a', 'b', 'c', 'a', 'b', 'a']);
  G.play.innerHTML = '<div class="trih"></div>'; const host = F.fit($('.trih', root));
  const ask = async () => {
    if (!sc.live) return; if (G.n >= G.total) return G.finish({title: 'عائلات مكتملة!'});
    const f = deck.next(), hide = order[i++ % order.length], q = hide === 'c' ? Q.mul(f.a, f.b) : hide === 'b' ? Q.miss(f.a, f.b) : Q.miss(f.b, f.a); q.src = f.src;
    host.innerHTML = `<div class="tribox popin">${F.tri(f.a, f.b, f.c, hide)}</div><div class="facts"></div>`; G.board(F.t('ما العدد الناقص؟')); G.pace = 1900;
    G.onAnswer = ok => {
      $('.tribox', host).innerHTML = F.tri(f.a, f.b, f.c); $(`[data-n="${hide}"]`, host)?.classList.add('found'); const list = f.a === f.b ? [[f.a, '×', f.b, '=', f.c], [f.c, '÷', f.a, '=', f.b]] : [[f.a, '×', f.b, '=', f.c], [f.b, '×', f.a, '=', f.c], [f.c, '÷', f.a, '=', f.b], [f.c, '÷', f.b, '=', f.a]];
      if (ok) list.forEach((e, k) => sc.after(200 + k * 230, () => { $('.facts', host)?.append(el(`<span class="popin">${F.eq(e, 'sm')}</span>`)); F.sfx('pop'); }));
    };
    await G.ask(q, {board: false}); G.onAnswer = null; ask();
  };
  ask();
};
})();
