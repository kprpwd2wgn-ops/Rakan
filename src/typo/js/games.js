/* The eight games of Typo Hunters. Every game is about writing words right, and its words are the ones he needs today (SV.words).
   GM.play(name, {free}) -> {score, ...} when he goes on. No music: only short noises and the recorded voices. */
(function () {
'use strict';
const GM = window.GM = {}, { $, $$, el } = UI, I = ART.i, esc = TH.esc, shuffle = SV.shuffle, now = () => performance.now(), INK = ART.INK;
GM.LIST = [
  ['invasion', 'Typo Invasion', 'Typos are falling on the city! Write each word before it lands.', '#ff6b57', 'Write before they land'],
  ['snake', 'Word Snake', 'Listen to the word. Eat its letters in the right order.', '#2bb673', 'Eat the letters in order'],
  ['code', 'Code Cracker', 'A secret word locks the safe. Read the clue and find it in 6 tries.', '#a07bff', 'Find the secret word'],
  ['spy', 'Spy Camera', 'Look at the word. Click! It is gone. Write it from memory.', '#2f6bff', 'Look, remember, write'],
  ['bee', 'Spelling Show', 'You are on stage! Write as many words as you can. You have 3 hearts.', '#ff9d3b', 'How many can you write?'],
  ['race', 'Word Race', 'Pick the right word, fast, and win the race.', '#22b8c4', 'Pick the right word, fast'],
  ['cross', 'Crossword', 'Tap a row of boxes, read the clue and write the word.', '#e0568f', 'Clues and crossing words'],
  ['detective', 'Typo Detective', 'Some signs are wrong. Find them and fix them.', '#6a7cff', 'Find the wrong signs'],
];
GM.of = k => GM.LIST.find(x => x[0] === k);
const plain = w => /^[a-z]+$/.test(w.w), usable = w => VO.has(w.w) || w.p !== '📝';
GM.words = (n, a, b, t, o = {}) => SV.words(n, { ...o, test: w => plain(w) && w.w.length >= a && w.w.length <= b && usable(w) && (!t || t(w)) });
const hearts = (n, of) => `<span class="hearts" aria-label="${n} hearts left">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? '' : 'off'}">${I('heart')}</i>`).join('')}</span>`;
const hear = (w, slow) => UI.sayWord(w, null, { slow }), tapped = (w, slow) => UI.sayWord(w, null, { slow, force: true });          // tapped: he pressed a sound button

/* the letters he wrote so far + one wrong letter: which mistake is it? */
const slip = (w, i, k) => { const s = w.w, wrote = s[i + 1] === k ? s.slice(0, i) + s.slice(i + 1) : s.slice(0, i) + k + s.slice(i + 1); return { wrote, sp: TH.look(w, wrote).sp }; };
/* a keyboard for the games that listen to one letter at a time */
GM.keys = (host, on, L) => {
  const rows = UI.ROWS[SV.d.set.abc ? 'abc' : 'qwerty'], del = `<button class="k k2" data-k="del" aria-label="Delete">${I('del')}</button>`;
  host.classList.remove('hide'); host.innerHTML = `<div class="wr"><div class="wr-in"><div class="kb">${rows.map((r, i) => `<div class="kr">${[...r].map(c => `<button class="k" data-k="${c}">${c}</button>`).join('')}${i === 2 ? del : ''}</div>`).join('')}</div></div></div>`;
  const kb = $('.kb', host); kb.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110); if (L.ok()) on(b.dataset.k); });
  const kd = e => { if (!L.ok() || !kb.isConnected) { document.removeEventListener('keydown', kd); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); on(e.key.toLowerCase()); } else if (e.key === 'Backspace') { e.preventDefault(); on('del'); } else if (e.key === 'Enter') { e.preventDefault(); on('enter'); } };
  document.addEventListener('keydown', kd); return { paint: (c, cls) => { const b = $(`[data-k="${c}"]`, kb); if (b) { b.classList.remove('g-y', 'g-n', 'g-g'); b.classList.add(cls); } } };
};
/* the card before a game */
GM.card = async (F, k) => {
  const g = GM.of(k), { L, stage } = F, b = SV.d.bs[k]; F.desk.classList.add('hide'); UI.prog(0);
  stage.innerHTML = `<div class="gcard" style="--c:${g[3]}"><div class="gc-art">${ART.cover(k)}</div><h1>${g[1]}</h1><p>${g[2]}</p>${b ? `<p class="best">${I('medal')} Your best: <b>${b}</b></p>` : ''}<button class="btn next big" data-next>${I('play')} Play</button></div>`; await L.tap('[data-next]', stage); stage.innerHTML = '';
};
/* the card after a game. o: k, score, unit, title, miss: [words], stars */
GM.end = async (F, o) => {
  const { L, stage } = F, best = SV.d.bs[o.k] || 0, rec = o.score > best; if (rec) SV.d.bs[o.k] = o.score; const c = Math.min(60, 8 + Math.round(o.score * (o.per || 3))), D = SV.today(); D.g = (D.g || 0) + 1; SV.coins(c); SV.save(true);
  F.noDesk(); stage.classList.remove('fill', 'wide'); UI.prog(1); stage.onclick = null; const miss = [...new Set(o.miss || [])].slice(0, innerHeight < 560 ? 3 : innerHeight < 700 ? 4 : 6), good = o.stars >= 2;
  stage.innerHTML = `<div class="gend"><div class="ge-a">${ART.agent(Math.random() < 0.5 ? 's' : 'r', good ? 'cheer' : 'point')}</div><h1>${o.title || (good ? 'Great game!' : 'Good try!')}</h1>${UI.stars(o.stars)}<p class="big">${o.score} <small>${o.unit || 'words'}</small></p>${rec && best ? '<p class="rec">New record!</p>' : best ? `<p class="qs">Your best: ${Math.max(best, o.score)}</p>` : ''}<p class="coins">+${c} ${ART.coin}</p>${miss.length ? `<div class="look"><h3>Look at these words again</h3><div class="lw">${miss.map((w, i) => `<button class="wc" data-w="${i}">${UI.pic(w)}<b>${UI.mark(w)}</b></button>`).join('')}</div></div>` : ''}<div class="row"><button class="btn ghost" data-more>Play again</button><button class="btn next" data-next>Next ${I('next')}</button></div></div>`;
  if (good) { SFX.cheer(); UI.burst(36); } UI.fly($('.coins', stage), 5); stage.onclick = e => { const b = e.target.closest('[data-w]'); if (b) tapped(miss[+b.dataset.w]); };
  const b = await L.tap('[data-next],[data-more]', stage); return b.dataset.more !== undefined ? 'again' : { score: o.score, stars: o.stars };
};
GM.play = async (k, o = {}) => { VO.fetch(['core']); for (; ;) { const r = await GM[k](o); if (r !== 'again') return r; } };
const frame = (o, cls = '') => EX.frame({ free: o.free, cls: 'gm ' + cls, r: '<span class="cnt2" id="cnt"></span>' });

/* ---------- 1. Typo Invasion ---------- */
GM.invasion = async o => {
  const F = frame(o), { L, stage, desk } = F; await GM.card(F, 'invasion'); const words = GM.words(12, 3, 10).sort((a, b) => a.w.length - b.w.length); stage.classList.add('fill');
  stage.innerHTML = `<div class="inv"><svg class="inv-ray" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/></svg><div class="inv-base skyr">${ART.skyline.repeat(3)}</div><div class="inv-gun">${ART.gun}</div><p class="inv-say" aria-live="polite"></p></div>`;
  const f = $('.inv', stage), ray = $('.inv-ray', stage), say = $('.inv-say', stage), miss = []; let live = [], n = 0, lives = 3, hit = 0, row = 0, tgt = null, pace = 1, wait = 0, H0 = 0, last = now(), end; const over = new Promise(r => { end = r; });
  const bar = () => { $('#cnt').innerHTML = hearts(lives, 3); UI.prog((hit + miss.length) / words.length); }, lets = x => { $('.lets', x.e).innerHTML = [...x.w.w].map((c, i) => `<i class="${i < x.i ? 'y' : i === x.i && x.hint ? 'h' : ''}">${i < x.i || (i === x.i && x.hint) ? c : ''}</i>`).join(''); };
  const aim = x => { live.forEach(y => y.e.classList.toggle('on', y === x)); tgt = x; UI.want = x ? x.w.w.slice(x.i) : ''; if (x) hear(x.w); };
  const spawn = () => {
    const w = words[n++], x = { w, y: 0, i: 0, err: 0, hint: false, T: (11 + w.w.length * 2.3) * pace }, i = ART.SPECIES.indexOf(w.sp); x.e = el(`<div class="inv-t"><div class="inv-p">${ART.typo(i < 0 ? ART.SPECIES[n % 11] : w.sp, n, 'sly')}</div><div class="inv-w">${UI.pic(w)}<span class="lets"></span></div></div>`); x.x = 4 + Math.random() * 58; if (live.length && Math.abs(live[live.length - 1].x - x.x) < 22) x.x = (x.x + 32) % 62; x.e.style.left = x.x + '%';
    x.e.addEventListener('pointerdown', e => { e.preventDefault(); if (live.includes(x)) aim(x); }); f.insertBefore(x.e, $('.inv-base', f)); lets(x); x.h = x.e.offsetHeight || 110; x.y = 14 - x.h; x.e.style.transform = `translateY(${x.y}px)`; live.push(x); wait = (6 + w.w.length * 1.5) * pace; if (!tgt) aim(x);
  };
  const low = () => live.reduce((a, b) => (!a || b.y > a.y ? b : a), null);
  const gone = x => { live = live.filter(y => y !== x); if (tgt === x) aim(low()); if (!live.length && n < words.length) wait = Math.min(wait, 0.7); if (!lives || (n >= words.length && !live.length)) setTimeout(end, UI.fast ? 10 : 900); };
  const zap = x => {
    hit++; row++; pace *= 0.965; const a = f.getBoundingClientRect(), b = x.e.getBoundingClientRect(), l = $('line', ray); l.setAttribute('x1', a.width / 2); l.setAttribute('y1', a.height - 62); l.setAttribute('x2', b.left - a.left + b.width / 2); l.setAttribute('y2', b.top - a.top + x.h * 0.4); ray.classList.add('on'); setTimeout(() => ray.classList.remove('on'), 170); SFX.zap(); SFX.pop();
    $('.inv-p', x.e).innerHTML = ART.typo(ART.SPECIES.includes(x.w.sp) ? x.w.sp : 'copycat', n, 'shock'); x.e.classList.add('hit'); setTimeout(() => x.e.remove(), 520); SV.mark(x.w.w, !x.err, x.wrote || '', x.bad || '', !x.err); if (x.err) miss.push(x.w); if (row === 5 || row === 10) L.ui('row-' + row, { wait: true }); say.textContent = row > 2 ? `${row} in a row!` : ''; gone(x); bar();
  };
  const land = x => { lives--; row = 0; pace *= 1.14; miss.push(x.w); if (!x.err) SV.mark(x.w.w, false, '', ''); x.e.classList.add('land'); setTimeout(() => x.e.remove(), 700); SFX.no(); say.innerHTML = `<b>${UI.mark(x.w)}</b>`; const was = say.innerHTML; setTimeout(() => { if (say.innerHTML === was) say.textContent = ''; }, 2600); gone(x); bar(); };
  GM.keys(desk, k => {
    if (!tgt || k === 'del' || k === 'enter' || !lives) return; const x = tgt; SV.tick();
    if (k === x.w.w[x.i]) { x.i++; x.hint = false; x.tries = 0; SFX.key(); lets(x); UI.want = x.w.w.slice(x.i); if (x.i === x.w.w.length) zap(x); }
    else { if (!x.err++) { const s = slip(x.w, x.i, k); x.wrote = s.wrote; x.bad = s.sp; } x.tries = (x.tries || 0) + 1; row = 0; if (x.tries >= 2) x.hint = true; SFX.no(); lets(x); x.e.classList.remove('shake'); void x.e.offsetWidth; x.e.classList.add('shake'); }
  }, L); bar();
  const loop = () => { if (!L.ok()) return; const t = now(), dt = Math.min(0.05, (t - last) / 1000) * (UI.fast ? 1.5 : 1); last = t; const H = f.clientHeight; if (H0 && H !== H0) for (const x of live) if (x.y > 0) x.y *= Math.max(0, H - 62 - x.h) / Math.max(1, H0 - 62 - x.h); H0 = H;          // the iPad was turned: every Typo keeps its place on the way down
    if (lives > 0) { wait -= dt; if (n < words.length && live.length < 3 && wait <= 0) spawn(); for (const x of [...live]) { x.y += (H + 6) / x.T * dt; x.e.style.transform = `translateY(${x.y.toFixed(1)}px)`; if (x.y > H - 62 - x.h) land(x); if (!lives) break; } requestAnimationFrame(loop); } };
  requestAnimationFrame(loop); await L.then1(over); VO.stop(); UI.want = '';
  return GM.end(F, { k: 'invasion', score: hit, miss, title: lives ? 'The city is safe!' : 'Good fight!', stars: !lives ? 1 : hit === words.length && miss.length <= 2 ? 3 : 2 });
};

/* ---------- 2. Word Snake ---------- */
GM.snake = async o => {
  const F = frame(o), { L, stage, desk } = F; await GM.card(F, 'snake'); const words = GM.words(5, 4, 8).sort((a, b) => a.w.length - b.w.length); stage.classList.add('fill');
  stage.innerHTML = `<div class="snk"><div class="snk-t"><button class="rb" data-hear aria-label="Hear the word">${I('sound')}</button><span id="spic"></span><div class="slots sm"></div></div><div class="snk-b"><canvas></canvas><p class="snk-go">Swipe to start</p></div></div>`; desk.classList.remove('hide');
  desk.innerHTML = `<div class="arrows"><button data-d="0,-1" aria-label="Up">${I('next')}</button><button data-d="-1,0" aria-label="Left">${I('next')}</button><button data-d="0,1" aria-label="Down">${I('next')}</button><button data-d="1,0" aria-label="Right">${I('next')}</button></div>`;
  const box = $('.snk-b', stage), c = $('canvas', stage), x = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), C = 11; let cell = Math.floor(Math.min((box.clientWidth - 8) / C, 62)); const R = Math.max(7, Math.floor((box.clientHeight - 8) / cell)), size = () => { cell = Math.max(12, Math.floor(Math.min((box.clientWidth - 8) / C, (box.clientHeight - 8) / R, 62))); c.width = C * cell * dpr; c.height = R * cell * dpr; c.style.width = C * cell + 'px'; c.style.height = R * cell + 'px'; };
  size(); if (window.ResizeObserver) new ResizeObserver(size).observe(box);          // the iPad may be turned while he plays
  let body = [], prev = [], dir = [1, 0], turn = [], tiles = [], w = null, i = 0, go = false, wi = 0, lives = 5, miss = [], err = 0, tries = 0, step = 300, acc = 0, last = now(), flash = 0, done = 0, end; const over = new Promise(r => { end = r; });
  const free = (gap) => { for (let k = 0; k < 400; k++) { const p = [Math.floor(Math.random() * C), Math.floor(Math.random() * R)]; if (body.some(b => Math.abs(b[0] - p[0]) + Math.abs(b[1] - p[1]) < 3) || tiles.some(t => Math.max(Math.abs(t.p[0] - p[0]), Math.abs(t.p[1] - p[1])) < (k < 200 ? gap : 1))) continue; return p; } return [0, 0]; };
  const slots = () => { $('.slots', stage).innerHTML = [...w.w].map((q, k) => `<span class="slot ${k < i ? 'has' : k === i ? 'now' : ''}">${k < i ? q : ''}</span>`).join(''); UI.want = w.w.slice(i); };
  const next = () => {
    if (wi >= words.length) { setTimeout(end, 500); return; } w = words[wi++]; i = 0; err = 0; tries = 0; go = false; $('.snk-go', stage).hidden = false; const y = Math.floor(R / 2); body = [[3, y], [2, y], [1, y]]; prev = body.map(p => [...p]); dir = [1, 0]; turn = []; tiles = [];
    const bad = [...new Set(TH.spoil(w, 12).flatMap(s => [...s.w]))].filter(q => !w.w.includes(q)), extra = shuffle([...bad, ...shuffle([...'aeiouc'].filter(q => !w.w.includes(q) && !bad.includes(q)))]).slice(0, 2); for (const q of [...w.w, ...extra]) tiles.push({ c: q, p: free(2) });
    $('#spic').innerHTML = UI.pic(w); $('#cnt').innerHTML = hearts(lives, 5); UI.prog((wi - 1) / words.length); slots(); L.wait(250).then(() => hear(w));
  };
  const aim = (a, b) => { const d = turn.length ? turn[turn.length - 1] : dir; go = true; $('.snk-go', stage).hidden = true; if ((d[0] === a && d[1] === b) || (d[0] === -a && d[1] === -b)) return; if (turn.length < 2) turn.push([a, b]); };
  desk.onpointerdown = e => { const b = e.target.closest('[data-d]'); if (b) { e.preventDefault(); aim(...b.dataset.d.split(',').map(Number)); } }; let s0 = null;
  box.addEventListener('pointerdown', e => { s0 = [e.clientX, e.clientY]; }); box.addEventListener('pointermove', e => { if (!s0) return; const a = e.clientX - s0[0], b = e.clientY - s0[1]; if (Math.hypot(a, b) < 22) return; if (Math.abs(a) > Math.abs(b)) aim(Math.sign(a), 0); else aim(0, Math.sign(b)); s0 = [e.clientX, e.clientY]; }); window.addEventListener('pointerup', () => { s0 = null; });
  const kd = e => { if (!L.ok()) { document.removeEventListener('keydown', kd); return; } const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) { e.preventDefault(); aim(...d); } }; document.addEventListener('keydown', kd); stage.onclick = e => { if (e.target.closest('[data-hear]')) tapped(w); };
  const eat = () => {
    const h = body[0], k = tiles.findIndex(t => t.p[0] === h[0] && t.p[1] === h[1]); if (k < 0) return; const t = tiles[k]; SV.tick();
    if (t.c === w.w[i]) { tiles.splice(k, 1); i++; tries = 0; body.push([...body[body.length - 1]]); prev.push([...body[body.length - 1]]); SFX.pop(); slots(); if (i === w.w.length) { done++; if (err) miss.push(w); SV.mark(w.w, !err, '', '', !err); go = false; SFX.ok(); UI.burst(18); step = Math.max(215, step - 16); hear(w).then(() => L.wait(250)).then(next); } }
    else { flash = 1; lives--; tries++; if (!err++) { const s = slip(w, i, t.c); if (w.w.indexOf(t.c, i) < 0) SV.d.er.push([SV.day(), w.w, s.wrote, s.sp]); } SFX.no(); t.p = free(2); $('#cnt').innerHTML = hearts(lives, 5); if (lives <= 0) { go = false; miss.push(w); setTimeout(end, 800); } }
  };
  const move = () => { if (turn.length) dir = turn.shift(); prev = body.map(p => [...p]); const h = [(body[0][0] + dir[0] + C) % C, (body[0][1] + dir[1] + R) % R]; body.unshift(h); body.pop(); eat(); };
  const draw = q => {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); for (let a = 0; a < C; a++) for (let b = 0; b < R; b++) { x.fillStyle = (a + b) % 2 ? '#b7e59a' : '#c5edab'; x.fillRect(a * cell, b * cell, cell, cell); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; const tip = tries >= 2 ? tiles.find(t => t.c === w.w[i]) : null;
    for (const t of tiles) { const a = (t.p[0] + 0.5) * cell, b = (t.p[1] + 0.5) * cell, r = cell * (t === tip ? 0.44 + Math.sin(now() / 140) * 0.05 : 0.41); x.beginPath(); x.arc(a, b + 2.5, r, 0, 7); x.fillStyle = 'rgba(27,31,59,.25)'; x.fill(); x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = t === tip ? '#ffcf33' : '#fff'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); x.fillStyle = INK; x.font = `700 ${Math.round(cell * 0.56)}px Andika, sans-serif`; x.fillText(t.c, a, b + 1); }
    const at = body.map((p, k) => { const o0 = prev[k] || p; let dx = p[0] - o0[0], dy = p[1] - o0[1]; if (Math.abs(dx) > 1) dx = 0, o0[0] = p[0]; if (Math.abs(dy) > 1) dy = 0, o0[1] = p[1]; return [(o0[0] + dx * q + 0.5) * cell, (o0[1] + dy * q + 0.5) * cell]; });
    for (const [lw, col] of [[cell * 0.82, INK], [cell * 0.82 - 5, flash > 0 ? '#ff6b57' : '#2f6bff']]) { x.lineWidth = lw; x.strokeStyle = col; x.lineCap = x.lineJoin = 'round'; for (let k = 0; k < at.length - 1; k++) { if (Math.hypot(at[k][0] - at[k + 1][0], at[k][1] - at[k + 1][1]) > cell * 1.8) { for (const z of [k, k + 1]) { x.beginPath(); x.moveTo(at[z][0], at[z][1]); x.lineTo(at[z][0] + 0.1, at[z][1]); x.stroke(); } continue; } x.beginPath(); x.moveTo(at[k][0], at[k][1]); x.lineTo(at[k + 1][0], at[k + 1][1]); x.stroke(); } }
    x.font = `700 ${Math.round(cell * 0.5)}px Andika, sans-serif`; x.fillStyle = '#fff'; for (let k = 1; k <= i && k < at.length; k++) x.fillText(w.w[k - 1], at[k][0], at[k][1] + 1);
    const [hx, hy] = at[0], sx = -dir[1], sy = dir[0]; for (const m of [-1, 1]) { const ex = hx + dir[0] * cell * 0.12 + sx * m * cell * 0.2, ey = hy + dir[1] * cell * 0.12 + sy * m * cell * 0.2; x.beginPath(); x.arc(ex, ey, cell * 0.145, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(ex + dir[0] * cell * 0.05, ey + dir[1] * cell * 0.05, cell * 0.07, 0, 7); x.fillStyle = INK; x.fill(); }
  };
  GM.snakeState = () => ({ head: body[0], dir, tiles, want: w && w.w[i], C, R, go });
  const loop = () => { if (!L.ok() || !c.isConnected) return; const t = now(), dt = Math.min(80, t - last) * (UI.fast ? 5 : 1); last = t; if (flash > 0) flash -= dt / 420; if (go && !document.hidden) { acc += dt; if (acc >= step) { acc = Math.min(acc - step, step * 0.5); move(); } } else { acc = step; prev = body.map(p => [...p]); } if (w && body.length) draw(go ? Math.min(1, acc / step) : 1); requestAnimationFrame(loop); };
  next(); requestAnimationFrame(loop); await L.then1(over); VO.stop(); UI.want = ''; return GM.end(F, { k: 'snake', score: done, miss, per: 6, title: done === words.length ? 'Full snake!' : 'Good try!', stars: done < words.length ? 1 : miss.length ? 2 : 3 });
};

/* ---------- 3. Code Cracker ---------- */
GM.code = async o => {
  const F = frame(o), { L, stage, desk } = F; await GM.card(F, 'code'); const words = shuffle(GM.words(8, 4, 6, w => w.clue && w.p !== '📝')).slice(0, 2), miss = []; let score = 0, open = 0;
  for (const [wi, w] of words.entries()) {
    const n = w.w.length, tries = []; let cur = '', won = false; UI.prog(wi / words.length); $('#cnt').textContent = `Safe ${wi + 1} / ${words.length}`; UI.want = w.w;
    stage.innerHTML = `<div class="code"><div class="cd-top"><span class="cd-pic lock">${I('lock')}</span><p class="qs">${esc(w.clue)}</p><button class="rb" data-hear disabled aria-label="Hear the word">${I('sound')}</button></div><div class="cd-g" style="--n:${n}"></div><p class="cd-m" aria-live="polite">${n} letters</p></div>`; const G = $('.cd-g', stage), M = $('.cd-m', stage); stage.onclick = e => { const b = e.target.closest('[data-hear]'); if (b && !b.disabled) tapped(w); };
    const rate = g => { const r = Array(n).fill('n'), left = [...w.w]; [...g].forEach((c, i) => { if (c === w.w[i]) { r[i] = 'g'; left[i] = ''; } }); [...g].forEach((c, i) => { if (r[i] === 'n' && left.includes(c)) { r[i] = 'y'; left[left.indexOf(c)] = ''; } }); return r; };
    const draw = last => { G.innerHTML = Array.from({ length: 6 }, (_, r) => { const g = tries[r], a = g ? g[1] : []; return `<div class="cd-r">${Array.from({ length: n }, (_, i) => `<span class="cd-c ${g ? 'g-' + a[i] : ''} ${g && r === last ? 'flip' : ''}" style="animation-delay:${i * 0.09}s">${g ? g[0][i] : r === tries.length && cur[i] ? cur[i] : ''}</span>`).join('')}</div>`; }).join(''); }; draw(-1);
    let end; const over = new Promise(r => { end = r; });
    const K = GM.keys(desk, k => {
      if (won || tries.length >= 6) return; SV.tick(); if (k === 'del') { cur = cur.slice(0, -1); SFX.back(); draw(-1); return; } if (k !== 'enter') { if (cur.length < n) { cur += k; SFX.key(); draw(-1); } if (cur.length < n) return; if (k !== 'enter' && cur.length === n) { M.innerHTML = '<button class="btn green sm" data-try>Try it</button>'; return; } } if (cur.length === n) attempt();
    }, L);
    const attempt = () => {
      if (won || cur.length !== n) return; if (!TH.known(cur) && !SV.W[cur]) { const near = TH.look(w, cur); SFX.no(); M.textContent = near.cost < 2 && near.sp !== 'far' ? 'Very close! Check your spelling.' : 'I do not know this word. Try another one.'; if (near.cost < 2 && near.sp !== 'far') SV.d.er.push([SV.day(), w.w, cur, near.sp]); return; }
      const a = rate(cur); tries.push([cur, a]); [...cur].forEach((c, i) => { const now1 = { g: 'g-g', y: 'g-y', n: 'g-n' }[a[i]], b = $(`[data-k="${c}"]`, desk); if (b && !b.classList.contains('g-g') && !(b.classList.contains('g-y') && now1 === 'g-n')) K.paint(c, now1); }); const last = tries.length - 1; won = cur === w.w; cur = ''; draw(last); SFX.swish(); const left = 6 - tries.length;
      M.textContent = won ? '' : `${left} ${left === 1 ? 'try' : 'tries'} left`; if (tries.length >= 2) { $('.cd-pic', stage).className = 'cd-pic'; $('.cd-pic', stage).innerHTML = UI.pic(w); } if (tries.length >= 4 || won) { $('[data-hear]', stage).disabled = false; if (tries.length === 4 && !won) hear(w); } if (won || !left) setTimeout(end, UI.fast ? 20 : 900);
    };
    M.addEventListener('click', e => { if (e.target.closest('[data-try]')) attempt(); });
    await L.then1(over); if (won) { open++; score += 7 - tries.length; SFX.light(); UI.burst(24); SV.mark(w.w, true, '', '', true); } else { miss.push(w); SV.touch(w.w); }
    F.noDesk(); stage.innerHTML = `<div class="xray">${UI.pic(w, 'xl')}<p class="aw ok xl">${UI.teams(w)}</p><p class="qs">${won ? 'The safe is open!' : 'This was the word.'}</p><button class="btn next" data-next>${wi < words.length - 1 ? 'Next safe' : 'Next'} ${I('next')}</button></div>`; UI.sayWord(w, stage); await L.tap('[data-next]', stage); F.desk.classList.remove('hide');
  }
  UI.want = ''; return GM.end(F, { k: 'code', score, unit: 'points', miss, title: open === words.length ? 'All safes are open!' : open ? 'One safe is open!' : 'Good try!', stars: open === words.length ? (score >= 8 ? 3 : 2) : 1 });
};

/* ---------- 4. Spy Camera ---------- */
GM.spy = async o => {
  const F = frame(o), { L, stage } = F; await GM.card(F, 'spy'); const words = SV.words(8, { test: w => usable(w) && w.w.length >= 4 }).sort((a, b) => a.w.length - b.w.length), miss = []; let ok = 0, t = 1;
  for (const [n, w] of words.entries()) {
    UI.prog(n / words.length); $('#cnt').textContent = `${n + 1} / ${words.length}`; let first = null, wrote = '';
    for (let k = 0; k < 2; k++) {
      const ms = Math.round((1500 + w.w.length * 190) * t * (k ? 1.5 : 1)); if (F.writer) F.writer.lock();
      stage.innerHTML = `<div class="spy"><div class="cam"><div class="cam-s"><div class="photo">${UI.pic(w, 'xl')}<p class="aw ok xl">${k ? UI.teams(w) : esc(w.w)}</p></div><i class="shut a"></i><i class="shut b"></i></div></div><p class="cam-t">${k ? 'Look once more' : 'Ready?'}</p></div><div class="fb"></div>`; const cam = $('.cam', stage), T = $('.cam-t', stage); if (!F.writer) F.desk.classList.add('hide');
      await L.wait(k ? 300 : 700); cam.classList.add('open'); SFX.swish(); T.innerHTML = `<span class="fuse" style="animation-duration:${ms}ms"></span>`; await L.wait(ms); cam.classList.remove('open'); SFX.light(); T.textContent = 'Write it!';
      const wr = F.write(); F.useDesk(); UI.want = w.w; const got = await L.then1(wr.ask({ target: w.w, like: TH.spoil(w, 14).map(y => y.w) })), r = TH.look(w, got); SV.tick();
      if (r.ok) { if (!k) { ok++; t = Math.max(0.42, t * 0.86); SV.mark(w.w, true, '', '', true); } else SV.fixed(first.sp); SFX.ok(); $('.fb', stage).innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; await UI.sayWord(w, null); await L.wait(300); wrote = ''; break; }
      SFX.no(); if (!k) { first = r; SV.mark(w.w, false, got, r.sp); miss.push(w); t = Math.min(1.3, t * 1.15); $('.fb', stage).innerHTML = UI.bubble('s', UI.line('h-' + r.sp), 'hint'); await L.wait(1700); } else wrote = got;
    }
    if (wrote) { const wr = F.write(); F.useDesk(); await UI.redo({ L, stage, writer: wr, w }); }
  }
  UI.want = ''; return GM.end(F, { k: 'spy', score: ok, miss, per: 4, stars: ok >= words.length - 1 ? 3 : ok >= words.length / 2 ? 2 : 1 });
};

/* ---------- 5. Spelling Show ---------- */
GM.bee = async o => {
  const F = frame(o, 'show'), { L, stage } = F; await GM.card(F, 'bee'); const hard = w => w.w.length + (w.sec ? w.sec.z.i * 0.8 : 3), words = SV.words(20, { test: w => VO.has(w.w) || !VO.idx }).sort((a, b) => hard(a) - hard(b)), miss = []; let ok = 0, lives = 3;
  const crowd = shuffle(ART.SPECIES).slice(0, 7).map((s, i) => `<span style="animation-delay:${(i * 0.13).toFixed(2)}s">${ART.typo(s, i, 'happy')}</span>`).join('');
  for (const [n, w] of words.entries()) {
    UI.prog(n / words.length); $('#cnt').innerHTML = hearts(lives, 3); const who = (w.sec && w.sec.vs) || 'r';
    stage.innerHTML = `<div class="bee"><div class="bee-s">${ART.curtain}<div class="bee-a">${ART.agent('r', 'talk')}</div><p class="bee-n">${ok}</p></div><div class="bee-c">${crowd}</div><div class="row tight"><button class="bigsnd" data-hear aria-label="Hear the word">${I('sound')}</button><button class="rb" data-slow aria-label="Hear it slowly">${I('slow')}</button>${w.s && w.sec ? '<button class="btn ghost sm" data-sent>In a sentence</button>' : ''}<button class="btn ghost sm" data-mean>Meaning</button></div><p class="qs mean"></p></div><div class="fb"></div>`;
    stage.onclick = e => { if (e.target.closest('[data-hear]')) tapped(w); else if (e.target.closest('[data-slow]')) tapped(w, true); else if (e.target.closest('[data-sent]')) VO.say(who, w.s); else if (e.target.closest('[data-mean]')) $('.mean', stage).innerHTML = `${UI.pic(w)} ${esc(w.clue)}`; };
    const wr = F.write(); F.useDesk(); wr.lock(); L.wait(300).then(() => hear(w)); UI.want = w.w; const got = await L.then1(wr.ask({ target: w.w, like: TH.spoil(w, 14).map(y => y.w) })), r = TH.look(w, got); SV.tick();
    if (r.ok) { ok++; SV.mark(w.w, true); SFX.cheer(); $('.bee-n', stage).textContent = ok; $('.bee-c', stage).classList.add('hop'); $('.fb', stage).innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; if (ok === 5 || ok === 10) L.ui('row-' + ok); await L.wait(ok === 5 || ok === 10 ? 1900 : 1000); }
    else { lives--; SV.mark(w.w, false, got, r.sp); miss.push(w); SFX.no(); $('#cnt').innerHTML = hearts(lives, 3); wr.lock(); $('.fb', stage).innerHTML = `<div class="answer"><p class="aw ok">${UI.teams(w)}</p><p class="why">${TH.why(w, r)[0] || ''}</p><button class="btn go2" data-next>${lives ? 'Next word' : 'Finish'} ${I('next')}</button></div>`; UI.sayWord(w, $('.fb', stage), { slow: true }); await L.tap('[data-next]', stage); if (!lives) break; }
  }
  UI.want = ''; return GM.end(F, { k: 'bee', score: ok, miss, title: ok >= 15 ? 'You are a star of the show!' : ok >= 8 ? 'What a show!' : 'Good show!', stars: ok >= 14 ? 3 : ok >= 7 ? 2 : 1 });
};

/* ---------- 6. Word Race ---------- */
GM.race = async o => {
  const F = frame(o), { L, stage } = F; await GM.card(F, 'race'); F.desk.classList.add('hide'); const words = SV.words(16, { test: w => usable(w) && TH.spoil(w, 2).length >= 2 }), need = 12, miss = []; let me = 0, ty = 0, right = 0, qi = 0, on = true, busy = true, last = now(), end; const over = new Promise(r => { end = r; }), sp = ART.SPECIES[SV.d.gm % 11];
  stage.innerHTML = `<div class="race"><div class="rc-l">${ART.strip(F.z)}<div class="rc-r"><i></i></div><span class="rc-f"></span><div class="rc-t">${ART.typo(sp, 1, 'sly')}</div><div class="rc-m">${ART.board('b')}</div></div><div class="rc-q"></div></div>`; const M = $('.rc-m', stage), T = $('.rc-t', stage), Qb = $('.rc-q', stage), lane = $('.rc-l', stage); const pace = 1 / (need * (6.6 - Math.min(2.2, (SV.d.bs.raceW || 0) * 0.35)));
  const put = () => { M.style.left = `${(7 + me * 71).toFixed(2)}%`; T.style.left = `${(Math.min(1, ty) * 78 - 2).toFixed(2)}%`; UI.prog(me); };
  const loop = () => { if (!L.ok() || !on) return; const t = now(), dt = Math.min(0.06, (t - last) / 1000) * (UI.fast ? 1 : 1); last = t; if (!busy && !document.hidden) ty += dt * pace; put(); if (ty >= 1) { on = false; end('lost'); return; } requestAnimationFrame(loop); };
  const ask = async () => {
    const w = words[qi++ % words.length], sps = TH.spoil(w, 8), a = sps.filter(x => x.w.length >= w.w.length - 1).slice(0, 5), bad = shuffle(a.length >= 2 ? a : sps).slice(0, qi > 5 ? 2 : 1), all = shuffle([w.w, ...bad.map(x => x.w)]); UI.want = w.w;
    Qb.innerHTML = `<div class="rc-h"><button class="rb" data-hear aria-label="Hear the word">${I('sound')}</button>${UI.pic(w)}<span class="cnt2">${Math.round(me * need)} / ${need}</span></div><div class="opts col">${all.map(x => `<button class="opt w" data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; busy = false; hear(w); stage.onclick = e => { if (e.target.closest('[data-hear]')) tapped(w); };
    const b = await Promise.race([L.tap('.opt', Qb), over.then(() => null)]); if (!b) return; SV.tick(); $$('.opt', Qb).forEach(x => { x.disabled = true; if (x.dataset.o === w.w) x.classList.add('yes'); });
    if (b.dataset.o === w.w) { right++; me = Math.min(1, me + 1 / need); SFX.swish(); M.classList.add('dash'); setTimeout(() => M.classList.remove('dash'), 450); SV.mark(w.w, true, '', '', true); put(); await L.wait(330); } else { const x = sps.find(q => q.w === b.dataset.o); b.classList.add('off'); SFX.no(); ty += 0.035; busy = true; SV.mark(w.w, false, b.dataset.o, x && x.sp); miss.push(w); await L.wait(1500); }
    if (me >= 0.999) { on = false; end('won'); return; } if (on) ask();
  };
  put(); Qb.innerHTML = '<p class="count">3</p>'; for (const n of ['3', '2', '1', 'Go!']) { $('.count', Qb).textContent = n; SFX.step(); await L.wait(620); } last = now(); requestAnimationFrame(loop); ask(); const res = await L.then1(over), won = res === 'won'; UI.want = ''; VO.stop(); if (won) SV.d.bs.raceW = Math.min(8, (SV.d.bs.raceW || 0) + 1); else SV.d.bs.raceW = Math.max(0, (SV.d.bs.raceW || 0) - 1); lane.classList.add('fin'); await L.wait(500);
  return GM.end(F, { k: 'race', score: right, unit: 'right words', miss, title: won ? 'You won the race!' : 'So close!', stars: won ? (miss.length ? 2 : 3) : 1 });
};

/* ---------- 7. Crossword ---------- */
GM.grid = (words, C, R, want) => {   // words crossing each other; the best of many tries
  let best = null; for (let k = 0; k < 260; k++) {
    const g = {}, way = {}, put = [], key = (x, y) => x + ',' + y, L = shuffle(words); const fits = (w, x, y, d) => { if (x < 0 || y < 0 || (d ? y + w.length > R || x >= C : x + w.length > C || y >= R)) return -1; let cross = 0; if (g[d ? key(x, y - 1) : key(x - 1, y)] || g[d ? key(x, y + w.length) : key(x + w.length, y)]) return -1; for (let i = 0; i < w.length; i++) { const a = d ? x : x + i, b = d ? y + i : y, c = g[key(a, b)]; if (c) { if (c !== w[i] || way[key(a, b)] !== 1 - d) return -1; cross++; } else if (d ? g[key(a - 1, b)] || g[key(a + 1, b)] : g[key(a, b - 1)] || g[key(a, b + 1)]) return -1; } return cross; };
    const lay = (w, x, y, d) => { [...w.w].forEach((c, i) => { const q = d ? key(x, y + i) : key(x + i, y); way[q] = g[q] ? 2 : d; g[q] = c; }); put.push({ w, x, y, d }); }, f = L.find(w => w.w.length <= C && w.w.length >= 5) || L[0]; lay(f, Math.max(0, Math.floor((C - f.w.length) / 2)), Math.floor(R / 2) - 1, 0);
    for (let round = 0; round < 2; round++) for (const w of L) { if (put.length >= want || put.some(p => p.w === w)) continue; let top = null; for (const p of put) for (let i = 0; i < w.w.length; i++) for (let j = 0; j < p.w.w.length; j++) if (w.w[i] === p.w.w[j]) { const d = p.d ? 0 : 1, x = d ? p.x + j : p.x - i, y = d ? p.y - i : p.y + j, n = fits(w.w, x, y, d); if (n > 0 && (!top || n + Math.random() * 0.5 > top.n)) top = { x, y, d, n }; } if (top) lay(w, top.x, top.y, top.d); }
    const s = put.length * 10 + put.reduce((a, p) => a + p.w.w.length, 0) * 0.1; if (!best || s > best.s) best = { s, put, g }; if (put.length >= want && k > 40) break;
  }
  const xs = best.put.flatMap(p => [p.x, p.d ? p.x : p.x + p.w.w.length - 1]), ys = best.put.flatMap(p => [p.y, p.d ? p.y + p.w.w.length - 1 : p.y]), x0 = Math.min(...xs), y0 = Math.min(...ys); best.put.forEach(p => { p.x -= x0; p.y -= y0; }); best.C = Math.max(...xs) - x0 + 1; best.R = Math.max(...ys) - y0 + 1; best.put.sort((a, b) => a.y - b.y || a.x - b.x); return best;
};
GM.cross = async o => {
  const F = frame(o), { L, stage, desk } = F; await GM.card(F, 'cross'); const low = document.body.classList.contains('short') && innerWidth > innerHeight, G = GM.grid(GM.words(16, 3, 8, w => w.clue), low ? 11 : 9, low ? 7 : 9, 6), P = G.put, cells = {}, miss = [], key = (x, y) => x + ',' + y; let sel = 0, at = 0, dir = 0, end, done = 0, clean = 0; const over = new Promise(r => { end = r; });
  P.forEach((p, i) => { p.cells = [...p.w.w].map((c, k) => { const q = key(p.d ? p.x : p.x + k, p.d ? p.y + k : p.y); (cells[q] = cells[q] || { c, v: '', in: [] }).in.push(i); return q; }); });
  stage.innerHTML = `<div class="crs"><div class="cl"></div><div class="cg" style="--c:${G.C};--r:${G.R}">${Array.from({ length: G.R }, (_, y) => Array.from({ length: G.C }, (_, x) => { const q = cells[key(x, y)], n = P.findIndex(p => p.x === x && p.y === y); return q ? `<button class="cc" data-q data-c="${key(x, y)}">${n >= 0 ? `<small>${n + 1}</small>` : ''}<b></b></button>` : '<i></i>'; }).join('')).join('')}</div><div class="fb"></div></div>`; const cl = $('.cl', stage), fb = $('.fb', stage), cellEl = {}; $$('.cc', stage).forEach(b => { cellEl[b.dataset.c] = b; });
  const paint = () => { const p = P[sel]; for (const q in cells) { const b = cellEl[q], c = cells[q]; $('b', b).textContent = c.v; b.classList.toggle('w', p.cells.includes(q)); b.classList.toggle('cur', p.cells[at] === q && !p.ok); b.classList.toggle('ok', !!c.ok); } cl.innerHTML = `<button class="rb" data-hear aria-label="Hear the word">${I('sound')}</button>${UI.pic(p.w)}<p>${esc(p.w.clue)} <small>${p.w.w.length} letters</small></p>`; UI.want = p.ok ? '' : p.w.w; };
  const go = i => { sel = i; const p = P[i]; at = Math.max(0, p.cells.findIndex(q => !cells[q].v)); fb.innerHTML = ''; paint(); }, nextOpen = () => { const k = P.findIndex(p => !p.ok); if (k >= 0) go(k); };
  const check = () => {
    const p = P[sel]; if (p.ok || p.cells.some(q => !cells[q].v)) return; const got = p.cells.map(q => cells[q].v).join('');
    if (got === p.w.w) { p.ok = 1; done++; if (!p.err) clean++; p.cells.forEach(q => { cells[q].ok = 1; }); SV.mark(p.w.w, !p.err, p.err || '', p.sp || '', !p.err); if (p.err) miss.push(p.w); for (const z of P) if (!z.ok && z.cells.every(q => cells[q].v === cells[q].c)) { z.ok = 1; done++; if (!z.err) clean++; z.cells.forEach(q => { cells[q].ok = 1; }); SV.mark(z.w.w, !z.err, z.err || '', z.sp || '', true); }          // the crossing words wrote all of it
      SFX.ok(); hear(p.w); UI.prog(done / P.length); $('#cnt').textContent = `${done} / ${P.length}`; paint(); if (done === P.length) setTimeout(end, UI.fast ? 20 : 1200); else setTimeout(() => { if (L.ok() && P[sel] === p) nextOpen(); }, UI.fast ? 5 : 900); }
    else { SFX.no(); const r = TH.look(p.w, got); if (!p.err) { p.err = got; p.sp = r.sp; } p.n = (p.n || 0) + 1; p.cells.forEach((q, i) => { if (cells[q].v !== p.w.w[i] && !cells[q].ok) { const b = cellEl[q]; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 900); } }); fb.innerHTML = UI.bubble('s', p.n > 1 ? TH.why(p.w, r)[0] || 'Look again.' : UI.line('h-' + r.sp), 'hint'); setTimeout(() => { if (!L.ok() || p.ok) return; p.cells.forEach((q, i) => { if (cells[q].v !== p.w.w[i] && !cells[q].ok) cells[q].v = p.n > 2 ? p.w.w[i] : ''; }); if (P[sel] === p) at = Math.max(0, p.cells.findIndex(q => !cells[q].v)); paint(); if (p.n > 2) check(); }, UI.fast ? 10 : 950); }
  };
  stage.onclick = e => { if (e.target.closest('[data-hear]')) { tapped(P[sel].w); return; } const b = e.target.closest('.cc'); if (!b) return; const q = b.dataset.c, l = cells[q].in, open = l.filter(i => !P[i].ok), pick = open.length ? open : l; const same = pick.includes(sel); if (same && P[sel].cells[at] !== q) { at = P[sel].cells.indexOf(q); SFX.key(); paint(); } else { const i = same && pick.length > 1 ? pick.find(z => z !== sel) : pick[0]; sel = i; at = P[i].cells.indexOf(q); fb.innerHTML = ''; SFX.key(); paint(); if (!P[i].ok) hear(P[i].w); } };
  GM.keys(desk, k => { const p = P[sel]; if (p.ok) { nextOpen(); return; } SV.tick(); const q = p.cells[at];
    { let r = at; while (r > 0 && cells[p.cells[r - 1]].ok) r--; if (p.ovAt !== at) { p.ov = r; p.ovAt = at; } if (k.length === 1 && p.ov < at && k === cells[p.cells[p.ov]].v && k !== p.w.w[at]) { p.ov++; SFX.key(); return; } }          // a green letter written again is not a mistake
    if (k === 'del') { if (cells[q].v && !cells[q].ok) cells[q].v = ''; else { let z = at - 1; while (z >= 0 && cells[p.cells[z]].ok) z--; if (z >= 0) { at = z; cells[p.cells[z]].v = ''; } } SFX.back(); paint(); return; } if (k === 'enter') { check(); return; } if (!cells[q].ok) cells[q].v = k; SFX.key(); let z = at + 1; while (z < p.cells.length && cells[p.cells[z]].ok) z++; if (z < p.cells.length) at = z; paint(); check(); }, L);
  $('#cnt').textContent = `0 / ${P.length}`; go(0); hear(P[0].w); GM.crossState = () => ({ P, sel, cells }); await L.then1(over); UI.want = '';
  return GM.end(F, { k: 'cross', score: clean, unit: `of ${P.length} at the first try`, per: 5, miss, title: 'Crossword done!', stars: clean === P.length ? 3 : clean >= P.length / 2 ? 2 : 1 });
};

/* ---------- 8. Typo Detective ---------- */
GM.detective = async o => {
  const F = frame(o), { L, stage } = F; await GM.card(F, 'detective'); F.desk.classList.add('hide'); const all = SV.words(16, { test: w => usable(w) && w.p !== '📝' && TH.spoil(w, 3).length >= 2 && !/'/.test(w.w) }), miss = []; let found = 0, clean = 0, slips = 0; const total = 8;
  for (let round = 0; round < 2; round++) {
    const set = all.slice(round * 8, round * 8 + 8), badly = new Set(shuffle([...set.keys()]).slice(0, 4)), S = set.map((w, i) => { const s = badly.has(i) ? SV.pick(TH.spoil(w, 5).filter(x => x.w[0] === w.w[0]).slice(0, 4)) || TH.spoil(w, 3)[0] : null; return { w, bad: s, t: s ? s.w : w.w }; }); let left = S.filter(x => x.bad).length, tries = 3;
    const wall = () => { $('#cnt').textContent = `Wall ${round + 1} / 2`; stage.innerHTML = `<div class="det"><h2 class="ask">${left} ${left === 1 ? 'sign is' : 'signs are'} wrong. Find ${left === 1 ? 'it' : 'them'}!</h2><div class="wall">${S.map((x, i) => `<button class="dsign ${x.done ? 'done' : ''} ${x.fine ? 'fine' : ''}" data-i="${i}" data-q style="--c:${['#ffd45e', '#ff9d8f', '#8fd3ff', '#a6e39a', '#d3b8ff'][i % 5]}">${UI.pic(x.w)}<b>${esc(x.done ? x.w.w : x.t)}</b></button>`).join('')}</div><div class="fb"></div></div>`; stage.onclick = null; UI.want = 'find:' + S.map((x, i) => x.bad && !x.done ? i : -1).filter(i => i >= 0).join(','); };
    while (left) {
      F.noDesk(); UI.prog((round * 4 + 4 - left) / total); wall(); let x; for (; ;) { const b = await L.tap('.dsign', stage); x = S[+b.dataset.i]; if (x.done) { hear(x.w); continue; } if (x.bad) { b.classList.add('got'); break; } SFX.back(); b.classList.add('fine'); if (!x.fine) { x.fine = 1; slips++; tries--; } $('.fb', stage).innerHTML = UI.bubble('r', `<b>${esc(x.w.w)}</b> is right.`, 'hint'); hear(x.w); }
      SFX.zap(); await L.wait(260); found++; const w = x.w, wr = F.write(); F.useDesk(); UI.want = w.w; const like = TH.spoil(w, 14).map(y => y.w); let first = true, r;
      stage.innerHTML = `<div class="det"><h2 class="ask">Fix the sign</h2><div class="lensw">${ART.lens}<p class="wrongsign">${esc(x.t)}</p></div><div class="row tight">${UI.pic(w)}<button class="rb" data-hear aria-label="Hear the word">${I('sound')}</button></div></div><div class="fb"></div>`; stage.onclick = e => { if (e.target.closest('[data-hear]')) tapped(w); }; hear(w); let t = x.t, marks = null;
      for (let n = 0; ; n++) { const got = await L.then1(wr.ask({ target: w.w, like, text: wr.w === 'pen' ? '' : t, marks })); r = TH.look(w, got); SV.tick(); if (r.ok) break; SFX.no(); if (first) { SV.mark(w.w, false, got, r.sp); miss.push(w); } first = false; $('.fb', stage).innerHTML = n ? `<div class="answer"><p class="aw ok">${UI.teams(w)}</p>${TH.why(w, r).slice(0, 2).map(q => `<p class="why">${q}</p>`).join('')}</div>` : UI.bubble('s', UI.line('h-' + r.sp), 'hint'); t = got; marks = r.letters; }
      if (first) { clean++; SV.mark(w.w, true, '', '', true); } SV.fixed(x.bad.sp); SFX.ok(); $('.fb', stage).innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; await L.wait(850); x.done = 1; left--;
    }
    F.noDesk(); wall(); $('.ask', stage).textContent = 'The wall is clean!'; UI.burst(20); SFX.light(); await L.wait(1100);
  }
  UI.want = ''; return GM.end(F, { k: 'detective', score: Math.max(0, clean * 2 - slips), unit: 'points', miss, title: 'Case closed!', stars: clean === total && slips <= 1 ? 3 : clean >= 5 ? 2 : 1 });
};
/* the list of games */
GM.menu = () => { UI.show(`${APP.head('Games')}<main class="hub"><div class="cards">${GM.LIST.map(([k, t, , c, d]) => `<button class="mcard g" style="--c:${c}" data-a="game" data-v="${k}"><span class="gc">${ART.cover(k)}</span><b>${t}</b>${SV.d.bs[k] ? `<small>${I('medal')} ${SV.d.bs[k]}</small>` : `<small>${d}</small>`}</button>`).join('')}</div></main>${APP.nav('games')}`, 'hubs'); };
UI.act.game = async k => { APP.push('games'); await GM.play(k, { free: true }); APP.after(() => GM.menu()); };
})();
