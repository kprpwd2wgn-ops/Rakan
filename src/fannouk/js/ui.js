/* ui.js — screens, dialogs, the shared game frame, explanations after a miss, results */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;

/* ---------- screens ---------- */
F.screens = {}; let scope = null;
F.show = (name, arg) => {
  scope?.end(); F.audio.hush(); $('#layer').replaceChildren();
  scope = F.now = F.scope();
  const root = el(`<section class="screen ${name}"></section>`);
  $('#view').replaceChildren(root);
  document.documentElement.dataset.screen = name; F.here = {n: name, a: arg};
  F.screens[name](root, arg, scope);
  return root;
};

/* ---------- layers ---------- */
F.layer = (html, {close = false, cls = ''} = {}) => {
  const v = el(`<div class="veil ${cls}">${html}</div>`), back = document.activeElement;
  const off = () => { v.remove(); back?.isConnected && back.focus?.({preventScroll: true}); };
  $('#layer').append(v);
  if (close) v.addEventListener('pointerdown', e => { if (e.target === v) { off(); close !== true && close(); } });
  (v.querySelector('.btn:not(.plain)') || v.querySelector('button'))?.focus({preventScroll: true});
  return {el: v, close: off};
};
F.confirm = ({title, text = '', yes, no, art = ''}) => new Promise(r => {
  const l = F.layer(`<div class="card dialog sadu" role="dialog" aria-label="${F.esc(title)}">${art}<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}<div class="row"><button class="btn" data-y>${yes}</button><button class="btn plain" data-n>${no}</button></div></div>`);
  $('[data-y]', l.el).onclick = () => { F.sfx('tap'); l.close(); r(true); };
  $('[data-n]', l.el).onclick = () => { F.sfx('tap'); l.close(); r(false); };
});

/* ---------- celebration ---------- */
let bits = [], raf = 0;
F.confetti = (n = 90, x = .5, y = .35) => {
  if (F.calm) return;
  const c = $('#fx'), g = c.getContext('2d'), w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr;
  const cs = ['#ff5c4d', '#ffc93c', '#12a5b5', '#2fae6a', '#ffffff', '#ff8fa0'];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = F.between(140, 620); bits.push({x: w * x, y: h * y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, r: F.between(5, 11), c: F.pick(cs), a: Math.random() * 6, va: F.between(-9, 9), t: F.between(1.5, 2.8), s: i % 3}); }
  let last = performance.now(); cancelAnimationFrame(raf);
  const tick = now => {
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    bits = bits.filter(b => (b.t -= dt) > 0 && b.y < h + 30);
    for (const b of bits) { b.vy += 900 * dt; b.vx *= 1 - 1.4 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = Math.min(1, b.t * 2); g.fillStyle = b.c; if (b.s) g.fillRect(-b.r / 2, -b.r / 2 * Math.abs(Math.cos(b.a)), b.r, b.r * .62); else { g.beginPath(); g.arc(0, 0, b.r * .45, 0, 7); g.fill(); } g.restore(); }
    if (bits.length) raf = requestAnimationFrame(tick); else g.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(tick);
};
F.float = (host, text, x, y) => { const e = el(`<div class="float" style="left:${x}px;top:${y}px">${text}</div>`); host.append(e); setTimeout(() => e.remove(), 1000); };
F.cheer = (host, text) => { $$('.cheer', host).forEach(e => e.remove()); const e = el(`<div class="cheer">${text}</div>`); host.append(e); setTimeout(() => e.remove(), 1200); };

/* ---------- pictures of a fact ---------- */
/* The easy road to a fact as rows of dots (tens and ones for a two-digit number): 6 × 7 is 5 rows and 1 row, 9 × 7 is 10 rows less one. Matches F.tip. */
F.road = (x, y) => {
  if (Math.max(x, y) <= 12) for (const [f, p] of [[1, [1]], [10, [10]], [2, [1, 1]], [5, [5]], [9, [9, -1]], [11, [10, 1]], [4, [2, 2]], [3, [2, 1]], [6, [5, 1]], [8, [4, 4]], [12, [10, 2]], [7, [5, 2]]]) if (x === f || y === f) return {f, o: x === f ? y : x, p};
  const g = Math.max(x, y), s = Math.min(x, y), u = g % 10; return {f: g, o: s, p: u ? [g - u, u] : [g]};
};
F.dots = (rows, cols, kind = () => '', o = {}) => {
  const W = o.w || 200, H = o.h || 190, g = Math.max(rows, cols) > 9 ? 3 : 5, s = F.clamp(Math.floor(Math.min((W + g) / cols, (H + g) / rows) - g), 5, o.max || 30);
  let h = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) h += `<i class="${kind(r, c)}" style="--r:${o.byCol ? c : r}"></i>`;
  return `<span class="arr in" style="--s:${s}px;--g:${g}px;grid-template-columns:repeat(${cols},${s}px)">${h}</span>`;
};
const ROW = {one: 'صف واحد', two: 'صفّان', twog: 'صفّين', few: 'صفوف', many: 'صفًا', hundred: 'صف'};
/* k makes the whole picture larger or smaller than its phone size */
F.picture = (q, k = 1) => {
  const o = {w: 200 * k, h: 190 * k, max: 30 * k};
  if (q.kind === 'rem') return `<div class="arrbox">${F.dots(q.a, q.b, r => (r % 2 ? 'b' : '') + (r ? ' gapt' : ''), {...o, h: 150 * k})}<div class="lab"><span>${F.q(`${q.a} × ${q.b} = ${q.a * q.b}`)}</span><span class="y">الباقي ${F.num(q.r)}</span></div></div>`;
  if (q.kind !== 'mul') {
    const d = q.a, n = q.b;
    return `<div class="arrbox">${F.dots(d, n, r => (r % 2 ? 'b' : '') + (r ? ' gapt' : ''), o)}<div class="lab"><span>${F.count(d, ROW, 'n')}</span><span class="b">في كل صف ${F.num(n)}</span></div></div>`;
  }
  if (!q.a || !q.b) return '';
  if (Math.max(q.a, q.b) > 12) {                                       // tens and ones, side by side
    const g = Math.max(q.a, q.b), s = Math.min(q.a, q.b), u = g % 10, t = g - u;
    return `<div class="arrbox tall">${F.dots(s, g, (r, c) => (c >= t ? 'b' : '') + (c === t ? ' gapc' : ''), {...o, w: 290 * k, byCol: 1})}<div class="lab"><span>${F.q(`${t} × ${s} = ${t * s}`)}</span>${u ? `<span class="b">${F.q(`${u} × ${s} = ${u * s}`)}</span>` : ''}</div></div>`;
  }
  const {f, o: each, p} = F.road(q.a, q.b), minus = p[1] === -1, rows = minus ? f + 1 : f, cut = p[0];
  const kind = r => (r >= cut ? (minus ? 'x' : 'b') : '') + (r === cut && !minus ? ' gapt' : '');
  const lab = minus ? `<span>${F.q(`${rows} × ${each} = ${rows * each}`)}</span><span class="x">ننقص ${F.num(each)}</span>` : p.map((n, i) => `<span class="${i ? 'b' : ''}">${F.q(`${n} × ${each} = ${n * each}`)}</span>`).join('');
  return `<div class="arrbox">${F.dots(rows, each, kind, o)}<div class="lab">${lab}</div></div>`;
};
F.roomy = () => innerHeight < 560 ? .8 : Math.min(innerWidth, innerHeight) >= 700 ? 1.45 : innerHeight < 700 ? .85 : 1;
F.speakBtn = () => `<button class="speak" aria-label="استمع">${A.icon('speak')}</button>`;

/* After a miss: the answer, a picture of why, and the shortest road to it */
F.teach = (q, given) => new Promise(done => {
  const [vid, soft] = F.pick(F.softly);
  const l = F.layer(`<div class="card dialog teach sadu" role="dialog" aria-label="شرح الجواب"><div class="soft">${soft}</div>${F.eq(q.full)}${q.kind === 'rem' ? `<div class="remn">والباقي ${F.num(q.r)}</div>` : ''}${F.picture(q, F.roomy())}<p class="why">${F.t(F.explain(q))}</p><div class="row"><button class="btn palm" data-ok>فهمت</button>${F.speakBtn()}</div></div>`);
  const read = () => F.audio.say(F.voiceOf(q, true), true);
  setTimeout(() => { if (l.el.isConnected) F.audio.say([vid, ...F.voiceOf(q, true)]); }, 350);
  $('.speak', l.el).onclick = read;
  $('[data-ok]', l.el).onclick = () => { F.sfx('tap'); F.audio.hush(); l.close(); done(); };
});

/* ---------- the frame every game shares ---------- */
const heart = on => `<svg class="${on ? '' : 'off'}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C2 14 1.500 8.500 3.500 5.500 C6 2 10.500 3 12 6.500 C13.500 3 18 2 20.500 5.500 C22.500 8.500 22 14 12 21 Z" fill="currentColor"/></svg>`;
F.deckFor = s => {
  const w = F.worlds[s.w], ks = s.kinds || ['mul'];
  if (w.i === 9) {                                                     // among the stars: the hard facts, and two-digit numbers
    const hard = [[6, 7], [6, 8], [7, 8], [8, 9], [7, 9], [6, 9], [4, 8], [4, 7], [3, 9], [8, 8], [7, 7], [9, 9], [6, 6], [4, 9], [3, 8], [12, 6], [12, 7], [11, 8]];
    const big = []; for (let a = 2; a <= 6; a++) for (let b = 13; b <= 24; b++) if (a * b <= 99 && b % 10) big.push([a, b]);
    return new F.Deck({pairs: [...F.shuffle(hard).slice(0, 12), ...F.shuffle(big).slice(0, 8)], kinds: ks});
  }
  return new F.Deck({tables: s.tb || w.t, review: s.t === 'boss' || s.i > 2 ? F.reviewTables(w.i) : [], kinds: ks, ks: s.ks || [1, 10], mix: s.t === 'boss' ? .35 : .25});
};
F.frame = (root, s, {total, hearts = 0, bg, hint = true, exit} = {}) => {
  const w = F.worlds[s.w], sc = F.now, G = {s, w, root, sc, total, hearts, max: hearts, n: 0, ok: 0, run: 0, bestRun: 0, missed: [], q: null, t0: 0}; F.G = G;
  root.classList.add('game', 'g-' + s.t);
  root.innerHTML = `${bg ?? A.scene(w.k)}<header class="hud"><button class="round" data-exit aria-label="خروج">${A.icon('close')}</button><div class="bar"><i></i>${A.fannouk({crop: 'bust'})}</div>${hearts ? `<div class="hearts" aria-label="القلوب"></div>` : ''}${hint ? `<button class="round" data-hint aria-label="تلميح">${A.icon('bulb')}</button>` : ''}</header><div class="qbox" hidden></div><div class="play"></div><div class="ans"></div>`;
  Object.assign(G, {qbox: $('.qbox', root), play: $('.play', root), ans: $('.ans', root)});
  const drawHearts = () => { const h = $('.hearts', root); if (h) h.innerHTML = F.range(1, G.max).map(i => heart(i <= G.hearts)).join(''); };
  drawHearts();
  G.tick = () => G.bar(G.n / G.total);
  G.bar = v => { const p = F.clamp(v, 0, 1) * 100; $('.bar i', root).style.width = p + '%'; $('.bar .fannouk', root).style.insetInlineStart = F.clamp(p, 7, 96) + '%'; };
  G.bar(0);
  $('[data-exit]', root).onclick = async () => {
    F.sfx('tap'); sc.paused = true;
    if (await F.confirm({title: 'نتوقف الآن؟', text: 'نجومك السابقة محفوظة.', yes: 'نكمل اللعب', no: 'خروج'})) sc.paused = false;
    else (exit || (() => F.show('map', {at: s})))();
  };
  if (hint) $('[data-hint]', root).onclick = () => { if (!G.q || $('#layer').firstChild) return; F.sfx('tap'); G.hinted = true; G.tellHint(F.t(F.hint(G.q))); };
  G.tellHint = txt => { $$('.hintsay', root).forEach(e => e.remove()); const e = el(`<div class="say hintsay" role="status">${A.shaheen({crop: 'bust'})}<p>${txt}</p></div>`), b = G.qbox.getBoundingClientRect(); if (b.height) root.style.setProperty('--qb', Math.round(b.bottom - root.getBoundingClientRect().top) + 'px'); root.append(e); e.onclick = () => e.remove(); setTimeout(() => e.remove(), 6500); };
  /* put a question (or any sentence) on the board */
  G.board = (q, slot = '') => {
    if (typeof q === 'string') { G.qbox.innerHTML = `<div class="txt">${q}</div>`; G.qbox.hidden = false; return; }
    G.q = q; G.t0 = performance.now(); G.hinted = false; $$('.hintsay', root).forEach(e => e.remove());
    G.qbox.innerHTML = F.eq(q.parts, '', slot) + F.speakBtn(); G.qbox.hidden = false;
    const b = $('.speak', G.qbox); b.hidden = !F.audio.can(F.voiceOf(q)); b.onclick = () => F.audio.say(F.voiceOf(q), true);
  };
  G.fill = (v, cls = 'ok') => { const x = $('.slot', G.qbox); if (x) { x.innerHTML = F.showAns(v); x.className = 'slot ' + cls; } };
  G.since = () => performance.now() - G.t0;
  /* first answers count; a question that came back after a miss does not lower the score again */
  G.right = (q = G.q, ms = G.since()) => {
    F.record(q, true, ms); G.n++; G.ok++; G.run++; G.bestRun = Math.max(G.bestRun, G.run); G.tick();
    const r = F.streakSay[G.run];
    if (r) { F.sfx('great'); F.cheer(root, r[1]); F.audio.say(r[0]); } else { F.sfx('good'); if (Math.random() < .34) { const c = F.pick(F.cheers); F.cheer(root, c[1]); F.audio.say(c[0]); } }
  };
  G.wrong = async (q = G.q, given, {count = true} = {}) => {
    F.record(q, false, G.since()); G.run = 0; if (count) { G.n++; G.tick(); }
    if (!G.missed.some(m => m.key === q.key)) G.missed.push(q); G.deck?.miss(q);
    F.sfx('bad'); sc.paused = true; await sc.wait(480); if (!sc.live) return; await F.teach(q, given); sc.paused = false;
  };
  G.loseHeart = () => { G.hearts = Math.max(0, G.hearts - 1); drawHearts(); const h = $$('.hearts svg', root)[G.hearts]; h?.classList.add('shake'); return G.hearts; };
  G.heal = () => { G.hearts = G.max; drawHearts(); };
  /* question with four choices; resolves once answered and explained */
  G.ask = (q, {n = 4, board = true} = {}) => new Promise(done => {
    if (board) G.board(q); else { G.q = q; G.t0 = performance.now(); }
    const opts = F.choices(q, n); F.asking = q;
    G.ans.innerHTML = `<div class="opts" style="grid-template-columns:repeat(${n},minmax(0,1fr))" dir="${F.dir()}">${opts.map(v => `<button class="opt ${q.kind === 'rem' ? 'two' : ''}" data-v="${v}">${F.showAns(v)}</button>`).join('')}</div>`;
    let over = false;
    G.pick = async b => {
      if (over || sc.paused || !sc.live) return; over = true;
      const v = b.dataset.v, ok = v === String(q.ans), ms = G.since();
      $$('.opt', G.ans).forEach(x => { x.disabled = true; if (x !== b) x.classList.add(x.dataset.v === String(q.ans) ? 'ok' : 'dim'); });
      b.classList.add(ok ? 'ok' : 'no'); G.fill(q.ans); G.onAnswer?.(ok);
      if (ok) { G.right(q, ms); await sc.wait(G.pace ?? 620); } else await G.wrong(q, v);
      if (sc.live) done({ok, ms});
    };
    $$('.opt', G.ans).forEach(b => b.onclick = () => G.pick(b));
  });
  sc.on(document, 'keydown', e => {                                    // 1-4 choose an answer on a keyboard
    if ($('#layer').firstChild) return;
    const i = {'1': 0, '2': 1, '3': 2, '4': 3, '١': 0, '٢': 1, '٣': 2, '٤': 3}[e.key]; const b = $$('.opt:not(:disabled)', G.ans)[i]; if (b && !$('.pad', root)) b.click();
  });
  /* typed answers: onNumber(value) returns true to clear */
  G.keypad = (onText, onGo) => {
    G.ans.innerHTML = `<div class="pad">${[1, 2, 3, 4, 5, 'del', 6, 7, 8, 9, 0, 'go'].map(k => k === 'del' ? `<button class="del" data-k="del" aria-label="مسح">${A.icon('erase')}</button>` : k === 'go' ? `<button class="go" data-k="go" aria-label="تم">${A.icon('check')}</button>` : `<button data-k="${k}">${F.num(k)}</button>`).join('')}</div>`;
    let txt = '';
    const press = k => { if (sc.paused || !sc.live) return; if (k === 'go') { if (txt) { const v = +txt; txt = ''; onGo(v); } return; } F.sfx('tap'); if (k === 'del') txt = txt.slice(0, -1); else if (txt.length < 3) txt = String(+(txt + k)); onText(txt); };
    G.padClear = () => { txt = ''; onText(''); };
    $$('button', G.ans).forEach(b => b.onclick = () => press(b.dataset.k));
    sc.on(document, 'keydown', e => { if ($('#layer').firstChild || !$('.pad', root)) return; const d = '٠١٢٣٤٥٦٧٨٩'.indexOf(e.key); if (/^\d$/.test(e.key)) press(e.key); else if (e.key.length === 1 && d >= 0) press(String(d)); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter' && document.activeElement?.closest?.('.pad') == null) press('go'); });
  };
  G.finish = o => F.results(G, o);
  return G;
};
F.games = {};
F.screens.game = (root, s) => F.games[s.t](root, s);
F.playStage = s => { F.me.seen.play = 1; s.t === 'lesson' ? F.show('lesson', s) : F.show('game', s); };

/* ---------- results ---------- */
F.award = (s, stars, pearls) => {                                      // returns who joins the album now
  const me = F.me, before = F.totalStars();
  if (s?.key) me.stars[s.key] = Math.max(me.stars[s.key] || 0, stars);
  me.pearls += pearls; F.day().st += stars;
  const after = F.totalStars(), fresh = me.open ? [] : F.animals.filter(a => a.at > before && a.at <= after).map(a => ({...a, type: 'animal'}));
  F.save(); return fresh;
};
F.results = async (G, {title, extra = 0, stars, text = '', newBoss, voice} = {}) => {
  const {s, sc} = G, rate = G.total ? G.ok / Math.max(G.total, G.n) : 1;
  stars ??= rate >= .9 ? 3 : rate >= .7 ? 2 : 1;
  const pearls = G.ok + stars * 5 + extra, fresh = F.award(s, stars, pearls), next = F.nextStage();
  sc.paused = true; F.sfx('win');
  F.confetti(stars * 45);
  const say = stars === 3 ? ['end-3', 'أداء كامل!'] : stars === 2 ? ['end-2', 'عمل جيد جدًا!'] : ['end-1', 'خطوة جيدة!'];
  const l = F.layer(`<div class="card result" role="dialog" aria-label="النتيجة"><div class="hero">${A.fannouk({mood: 'joy', pose: 'cheer'})}</div><h2>${title || say[1]}</h2>${text ? `<p>${text}</p>` : ''}<div class="big3">${[0, 1, 2].map(i => `<span style="--i:${i}" class="${i < stars ? 'on' : ''}">${A.star(i < stars)}</span>`).join('')}</div>
    <div class="got"><span>${A.pearl} ${F.num('+' + pearls)}</span><span>${A.icon('check')} ${F.q(`${G.ok} / ${Math.max(G.total || 0, G.n)}`)}</span></div>
    ${G.missed.length ? `<div class="again">نراجع هذه لاحقًا<div class="chips">${G.missed.slice(0, 6).map(q => `<span class="chip">${F.eq(q.full, 'sm')}</span>`).join('')}</div></div>` : ''}
    <div class="row"><button class="btn" data-next>${G.leaveText || (s?.key && next ? 'التالي' : 'إلى الخريطة')}</button>${G.again === false ? '' : `<button class="btn plain" data-again>${A.icon('redo')} مرة أخرى</button>`}</div></div>`);
  for (let i = 0; i < stars; i++) setTimeout(() => F.sfx('star'), 420 + i * 380);
  const there = () => l.el.isConnected; setTimeout(() => { if (there()) F.audio.after(F.audio.can(voice || '') ? voice : say[0], there); }, 1500);
  const leave = async then => { F.sfx('tap'); l.close(); for (const f of [...(newBoss ? [newBoss] : []), ...fresh]) await F.meetFriend(f); then(); };
  $('[data-next]', l.el).onclick = () => leave(() => G.leave ? G.leave() : F.show('map', {open: true, from: s}));
  const ag = $('[data-again]', l.el); if (ag) ag.onclick = () => leave(() => G.replay ? G.replay() : F.playStage(s));
};
F.meetFriend = f => new Promise(done => {
  F.sfx('open'); F.confetti(70);
  const l = F.layer(`<div class="card newfriend sadu" role="dialog" aria-label="صديق جديد"><p class="kindn">صديق جديد في الألبوم!</p><div class="pic popin">${f.type === 'boss' ? A.boss(f.k, 'friend') : A.animal(f.k)}</div><h2>${f.name}</h2><p class="ftx">${F.t(f.fact)}</p><button class="btn sun wide">أهلًا بك!</button></div>`);
  $('.btn', l.el).onclick = () => { F.sfx('tap'); l.close(); done(); };
});

/* the bar of five pages */
F.tabs = at => `<nav class="tabs" aria-label="الصفحات">${[['map', 'home', 'الرحلة'], ['arena', 'trophy', 'التحديات'], ['table', 'grid', 'الجدول'], ['closet', 'shirt', 'الخزانة'], ['album', 'album', 'الأصدقاء']].map(([k, ic, n]) => `<button data-tab="${k}" ${at === k ? 'aria-current="page"' : ''}>${A.icon(ic)}${n}</button>`).join('')}</nav>`;
F.wireTabs = root => $$('[data-tab]', root).forEach(b => b.onclick = () => { if (b.getAttribute('aria-current')) return; F.sfx('tap'); F.show(b.dataset.tab); });
F.page = (root, tab, title, {right = '', color} = {}) => {
  root.classList.add('page'); if (color) root.style.setProperty('--pg', color);
  root.innerHTML = `<header class="phead"><h1>${title}</h1>${right}</header><main class="pbody"><div class="in"></div></main>${tab ? F.tabs(tab) : ''}`;
  if (tab) F.wireTabs(root);
  return $('.in', root);
};
F.pearls = () => `<span class="pill" aria-label="اللؤلؤ">${A.pearl}<span data-pearls>${F.num(F.me.pearls)}</span></span>`;
})();
