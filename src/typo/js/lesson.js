/* The lessons of Typo Hunters: the story, the agent test, the warm-up, a secret (briefing, sorting, training, chase, catch),
   the bosses. Every function returns a promise that ends when the part is over; leaving the screen simply never ends it. */
(function () {
'use strict';
const EX = window.EX = {}, { $, $$, el } = UI, I = ART.i, esc = TH.esc, shuffle = SV.shuffle;
const LEN = () => [{ t: 4, c: 6, need: 5, warm: 6 }, { t: 5, c: 8, need: 6, warm: 9 }, { t: 6, c: 10, need: 8, warm: 12 }][SV.d.set.len === undefined ? 1 : SV.d.set.len];
EX.typoOf = (s, mood, cls) => ART.typo(s.sp, s.k, mood, cls);
/* the frame of an exercise: bar, stage with the street behind, desk with the writing window */
EX.frame = (o = {}) => {
  const z = o.z || (SV.next() || SV.LIST[0]).z.id, L = UI.show(`${UI.bar({ r: o.r || '' })}<main class="stage" style="--s1:${ART.sky(z)[0]};--s2:${ART.sky(z)[1]}"><div class="scene">${ART.back(z)}</div>${o.top || ''}<div class="st-in" id="st"></div></main><div class="desk" id="desk"></div>`, 'ex ' + (o.cls || ''));
  UI.leave = o.leave || (() => EX.leave(o));
  const F = { L, z, stage: $('#st'), desk: $('#desk'), writer: null, mode: '',
    /* the writing window, made once and kept, so the device's keyboard stays open */
    write(mode = 'word', opt = {}) { if (this.mode !== mode) { this.writer = new UI.Writer(this.desk, { mode, ...opt }); this.mode = mode; } this.desk.classList.remove('hide'); UI.kbd = this.writer; return this.writer; },
    noDesk() { this.desk.classList.add('hide'); this.stage.onclick = null; UI.kbd = null; if (this.writer) this.writer.lock(); }, useDesk() { this.desk.classList.remove('hide'); UI.kbd = this.writer; if (this.writer) this.writer.size(); },
    /* one word in the middle of a sentence exercise */
    one: { ask: x => F.write('word').ask(x), lock() { } } };
  // a new remark or answer is always brought into view, above the keyboard; a new question starts at its top
  new MutationObserver(l => {
    const s = F.stage, f = l.map(m => m.target).filter(t => t.classList && t.classList.contains('fb')).pop();
    if (f && f.childNodes.length) { if (s.scrollHeight > s.clientHeight + 4) s.scrollTo({ top: s.scrollHeight, behavior: UI.fast ? 'auto' : 'smooth' }); } else if ((f || l.some(m => m.target === s)) && !$('.nw', s)) s.scrollTop = 0;
    UI.seek();
  }).observe(F.stage, { childList: true, subtree: true });
  return F;
};
EX.leave = async o => { if (o && o.free) { window.APP.back(); return; } const y = await UI.ask('Leave now?', 'You can go on later from the same step.', 'Leave', 'Stay'); if (y) window.APP.home(); };
/* one big scene with a drawing, a speech bubble and a button */
EX.scene = async (L, root, o) => {
  root.innerHTML = `<div class="scn ${o.cls || ''}"><div class="scn-show">${o.show || ''}</div><div class="scn-talk ${o.who === 'r' ? 'rt' : ''}"><div class="scn-a talking">${ART.agent(o.who, o.pose || 'talk')}</div><div class="bub"><p>${o.html}</p></div></div><div class="scn-b">${o.back ? `<button class="rb" data-prev aria-label="Back">${I('back')}</button>` : ''}<button class="rb" data-again aria-label="Hear it again">${I('sound')}</button><button class="btn next" data-next>${o.btn || 'Next'} ${I('next')}</button></div></div>`;
  const a = $('.scn-a', root), talk = tap => { a.classList.add('talking'); return (o.id ? UI.say(o.id, { force: tap }) : tap || SV.d.set.voice === 1 ? VO.say(o.who, o.text) : Promise.resolve('none')).then(r => { if (r !== 'stop') { a.classList.remove('talking'); const n = $('[data-next]', root); if (n) n.classList.add('pulse'); } }); };
  root.onclick = e => { if (e.target.closest('[data-again]')) talk(true); const c = e.target.closest('[data-say]'); if (c) { VO.say(o.who, c.dataset.say); c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); } };
  talk(); if (o.init) o.init(root);
  const t = await L.tap('[data-next],[data-prev]', root); VO.stop(); return t.dataset.prev !== undefined ? 'back' : 'next';
};

/* ---------- the story of the city ---------- */
EX.intro = async () => {
  const L = UI.show('<main class="stage night"><div class="st-in" id="st"></div></main>', 'ex'), root = $('#st'), S = SV.S;
  const shop = (id, fixed) => { const s = S[id]; return ART.shop({ zone: s.z.id, n: s.i, text: fixed ? s.right : s.wrong, item: ART.GOODS[s.id], fixed }); }, ty = (sp, i, m) => ART.typo(sp, i, m || 'sly', 'bob');
  const show = ['', `<div class="i-city">${shop('th-wh', 1)}${shop('igh-y', 1)}</div>`, `<div class="i-city">${shop('a_e-i_e')}${shop('p-b-f-v')}</div>`, `<div class="i-typos">${ty('copycat', 0)}${ty('nibbler', 1)}${ty('hush', 0)}${ty('wobbler', 0)}${ty('sticky', 0)}</div>`, `<div class="i-typos">${ty('swapper', 1, 'shock')}<span class="i-net">${ART.net}</span></div>`, `<div class="i-city">${shop('a_e-i_e', 1)}${shop('p-b-f-v', 1)}</div>`];
  UI.leave = null;
  for (let i = 0; i < 6;) { const id = 'intro-' + (i + 1), who = SV.book.ui[id].who, r = await EX.scene(L, root, { who, id, html: UI.line(id), show: show[i], pose: ['cheer', 'talk', 'point', 'think', 'point', 'cheer'][i], back: i > 0, btn: i === 5 ? "Let's go" : 'Next' }); i += r === 'back' ? -1 : 1; }
};
EX.NAMES = [['Falcon', '🦅'], ['Rocket', '🚀'], ['Lion', '🦁'], ['Thunder', '⚡'], ['Shark', '🦈'], ['Comet', '☄️'], ['Tiger', '🐯'], ['Star', '⭐']];
EX.name = async () => {
  const L = UI.show(`<main class="stage night"><div class="card-pick"><h1>Choose your agent name</h1><div class="names">${EX.NAMES.map(([n, e], i) => `<button data-n="${i}"><span>${e}</span>${n}</button>`).join('')}</div></div></main>`, 'ex');
  const b = await L.tap('[data-n]'); SV.d.me.name = EX.NAMES[+b.dataset.n][0]; SV.d.me.e = EX.NAMES[+b.dataset.n][1]; SV.save(true); SFX.ok();
};

/* ---------- the agent test: what he can write already ---------- */
EX.test = async () => {
  const F = EX.frame({ z: 'harbor', leave: () => EX.leave({}) }), { L, stage } = F; F.desk.classList.add('hide');
  const one = await EX.scene(L, stage, { who: 'r', id: 'test-1', html: UI.line('test-1'), show: `<div class="i-badge">${ART.badge('<text x="60" y="72" font-size="40" text-anchor="middle">🕵️</text>')}</div>` });
  await EX.scene(L, stage, { who: 's', id: 'test-2', html: UI.line('test-2'), show: `<div class="i-typos">${ART.typo('copycat', 0)}${ART.typo('nibbler', 0)}</div>`, btn: 'Start' });
  const writer = F.write('word', { go: 'Next' }), ans = []; let bad = 0, n = 0; const all = SV.TEST.length * 3;
  for (const ws of SV.TEST) {
    let miss = 0;
    for (const x of ws) {
      const w = SV.W[x]; UI.prog(n++ / all); stage.innerHTML = UI.prompt(w, 'hear', `<p class="cnt">Word ${n}</p>`); stage.onclick = e => { if (e.target.closest('[data-hear]')) UI.sayWord(w, null, { force: true }); else if (e.target.closest('[data-slow]')) UI.sayWord(w, null, { slow: true, force: true }); };
      writer.lock(); L.wait(200).then(() => UI.sayWord(w, null));
      const t = await L.then1(writer.ask({ target: w.w, like: TH.spoil(w, 14).map(y => y.w) })), r = TH.look(w, t); SV.tick(); ans.push([w.w, r.ok, r.ok ? '' : t, r.ok ? '' : r.sp]); if (!r.ok) miss++; SFX.swish();
    }
    if (miss >= 2 && ++bad >= 2) break;
  }
  UI.prog(1); const z = SV.place(ans); F.noDesk(); const s = SV.next(), right = ans.filter(a => a[1]).length;
  await EX.scene(L, stage, { who: 's', id: 'test-end', html: UI.line('test-end'), pose: 'cheer', show: `<div class="res"><p class="big">${right} <small>of ${ans.length} words</small></p><p>${SV.fixedSigns() ? `<b>${SV.fixedSigns()}</b> signs are fixed already!` : 'The hunt starts at the first street.'}</p>${s ? `<p>First stop: <b>${s.z.name}</b></p>` : ''}</div>`, btn: 'Go' });
  return z;
};

/* ---------- quick questions without the keyboard ---------- */
const Q = EX.Q = {};
const wrongs = (w, n) => { const l = TH.spoil(w, n + 3), near = l.filter(x => x.w[0].toLowerCase() === w.w[0].toLowerCase()); return (near.length >= n ? near : l).slice(0, n); };
const praise = async (L, fb, w) => { SFX.ok(); fb.innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; await L.wait(200); await UI.sayWord(w, null); if (!L.ok()) return new Promise(() => { }); await L.wait(250); };
/* which letters are missing? */
Q.team = async (F, w) => {
  const { L, stage } = F, [a, b] = w.m[Math.floor(Math.random() * w.m.length)], right = w.w.slice(a, b), post = w.w.length - b, opts = [];
  for (const x of TH.spoil(w, 16)) { const v = x.w; if (v.slice(0, a) === w.w.slice(0, a) && (post === 0 || v.slice(-post) === w.w.slice(b)) && v.length >= a + post) { const m = v.slice(a, v.length - post); if (m && m !== right && !opts.includes(m)) opts.push(m); } }
  if (opts.length < 2) return Q.right(F, w);
  F.noDesk(); const all = shuffle([right, ...opts.slice(0, 3)]);
  stage.innerHTML = `<h2 class="ask">Which letters are missing?</h2><div class="qcard"><button class="bigsnd" data-hear aria-label="Hear the word">${I('sound')}</button><p class="gapw">${esc(w.w.slice(0, a))}<span class="hole2"></span>${esc(w.w.slice(b))}</p>${UI.pic(w)}</div><div class="opts">${all.map(x => `<button class="opt" data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="fb"></div>`;
  return choose(F, w, right, x => { $('.hole2', stage).textContent = x; });
};
/* which one is spelled right? */
Q.right = async (F, w) => {
  const { L, stage } = F, no = wrongs(w, 2); if (no.length < 2) return Q.tiles(F, w); F.noDesk(); const all = shuffle([w.w, ...no.map(x => x.w)]);
  stage.innerHTML = `<h2 class="ask">Which one is right?</h2><div class="qcard"><button class="bigsnd" data-hear aria-label="Hear the word">${I('sound')}</button><div class="qtext"><p class="qs">${esc(w.clue)}</p></div>${UI.pic(w)}</div><div class="opts col">${all.map(x => `<button class="opt w" data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="fb"></div>`;
  return choose(F, w, w.w, () => { });
};
async function choose(F, w, right, put) {
  UI.want = right; const { L, stage } = F, fb = $('.fb', stage), t0 = Date.now(); let first = true; L.wait(150).then(() => UI.sayWord(w, null)); stage.onclick = e => { if (e.target.closest('[data-hear]')) UI.sayWord(w, null, { force: true }); };
  for (; ;) {
    const b = await L.tap('.opt:not(.off)', stage), v = b.dataset.o; SV.tick();
    if (v === right) { b.classList.add('yes'); put(v); $$('.opt', stage).forEach(x => { x.disabled = true; }); if (first) SV.mark(w.w, true, '', '', true); await praise(L, fb, w); return { ok: first, ms: Date.now() - t0 }; }
    b.classList.add('off'); SFX.no(); const whole = right === w.w ? v : w.w.replace(right, v), r = TH.look(w, whole); if (first) SV.mark(w.w, false, whole, r.sp); first = false; fb.innerHTML = UI.bubble('s', TH.why(w, r)[0] || 'Look again.', 'hint');
  }
}
/* build the word from letter tiles, two of them too many */
Q.tiles = async (F, w) => {
  F.noDesk(); UI.want = w.w; const { L, stage } = F, W = [...w.w], extra = shuffle([...'aeioustnrlch'].filter(c => !w.w.toLowerCase().includes(c))).slice(0, w.w.length > 8 ? 1 : 2), tiles = shuffle([...W, ...extra]).map((c, i) => ({ c, i, at: -1 })), slots = W.map(() => -1); let tries = 0;
  stage.innerHTML = `<h2 class="ask">Build the word</h2><div class="qcard"><button class="bigsnd" data-hear aria-label="Hear the word">${I('sound')}</button><div class="qtext"><p class="qs">${esc(w.clue)}</p></div>${UI.pic(w)}</div><div class="slots"></div><div class="tiles"></div><div class="fb"></div>`;
  const S = $('.slots', stage), T = $('.tiles', stage), fb = $('.fb', stage), draw = bad => { S.innerHTML = slots.map((t, i) => `<button class="slot ${t < 0 ? '' : 'has'} ${bad && bad.includes(i) ? 'bad' : ''}" data-s="${i}" data-q>${t < 0 ? '' : esc(tiles[t].c)}</button>`).join(''); T.innerHTML = tiles.map(t => `<button class="tile ${t.at >= 0 ? 'gone' : ''}" data-t="${t.i}" ${t.at >= 0 ? 'disabled' : ''}>${esc(t.c)}</button>`).join(''); };
  draw(); L.wait(150).then(() => UI.sayWord(w, null));
  return new Promise(done => {
    stage.onclick = async e => {
      if (!L.ok()) return; if (e.target.closest('[data-hear]')) { UI.sayWord(w, null, { force: true }); return; }
      const t = e.target.closest('[data-t]'), s = e.target.closest('[data-s]');
      if (t) { const x = tiles[+t.dataset.t], i = slots.indexOf(-1); if (i < 0 || x.at >= 0) return; slots[i] = x.i; x.at = i; SFX.key(); draw(); }
      else if (s) { const i = +s.dataset.s; if (slots[i] < 0) return; tiles[slots[i]].at = -1; slots[i] = -1; SFX.back(); draw(); return; } else return;
      if (slots.includes(-1)) return;
      const made = slots.map(i => tiles[i].c).join(''); SV.tick();
      if (made === w.w) { stage.onclick = null; if (!tries) SV.mark(w.w, true, '', '', true); await praise(L, fb, w); done({ ok: !tries }); return; }
      SFX.no(); const r = TH.look(w, made); if (!tries++) SV.mark(w.w, false, made, r.sp); const bad = W.map((c, i) => c === tiles[slots[i]].c ? -1 : i).filter(i => i >= 0); draw(bad); fb.innerHTML = UI.bubble('s', tries < 2 ? 'Almost! Change the orange letters.' : TH.why(w, r)[0], 'hint');
      if (tries >= 3) { slots.forEach((q, i) => { if (q >= 0) tiles[q].at = -1; slots[i] = -1; }); W.forEach((c, i) => { const x = tiles.find(y => y.c === c && y.at < 0); x.at = i; slots[i] = x.i; }); draw(); stage.onclick = null; await L.wait(400); await praise(L, fb, w); done({ ok: false }); }
    };
  });
};
/* a spoiled word: he puts it right */
Q.fix = async (F, w) => {
  const v = wrongs(w, 3), bad = v.length ? SV.pick(v) : null; if (!bad) return UI.askWord({ w, L: F.L, stage: F.stage, writer: F.write(), see: 'hear' });
  const { L, stage } = F, writer = F.write(); F.useDesk();
  stage.innerHTML = `<h2 class="ask">Fix the word</h2><div class="qcard"><button class="bigsnd" data-hear aria-label="Hear the word">${I('sound')}</button><p class="wrongsign">${esc(bad.w)}</p>${UI.pic(w)}</div><div class="fb"></div>`;
  stage.onclick = e => { if (e.target.closest('[data-hear]')) UI.sayWord(w, null, { force: true }); }; const fb = $('.fb', stage); L.wait(150).then(() => UI.sayWord(w, null));
  const t = await L.then1(writer.ask({ target: w.w, like: TH.spoil(w, 14).map(x => x.w), text: writer.w === 'pen' ? '' : bad.w })), r = TH.look(w, t); SV.tick();
  if (r.ok) { SV.mark(w.w, true, '', '', true); SV.fixed(bad.sp); await praise(L, fb, w); return { ok: true }; }
  SFX.no(); return UI.askWord({ w, L, stage, writer, see: 'cover' });
};

/* ---------- warm-up: words that are due today ---------- */
EX.warm = async () => {
  const words = SV.words(LEN().warm), F = EX.frame({ r: `<span class="cnt2" id="cnt"></span>` }), { L, stage } = F; F.desk.classList.add('hide');
  await EX.scene(L, stage, { who: 'r', id: 'warm', html: UI.line('warm'), show: `<div class="warmw">${words.slice(0, 5).map(w => UI.pic(w)).join('')}</div>`, btn: 'Start' });
  let ok = 0, n = 0; for (const w of words) {
    UI.prog(n / words.length); $('#cnt').textContent = `${n + 1} / ${words.length}`; n++;
    const b = SV.box(w.w), kind = w.own || b >= 2 || b < 0 ? 'ask' : n % 4 === 0 && w.m.length ? 'team' : n % 4 === 2 ? 'tiles' : 'ask'; let r;
    if (kind === 'team') r = await Q.team(F, w); else if (kind === 'tiles' && w.w.length <= 9 && !/[' ]/.test(w.w)) r = await Q.tiles(F, w);
    else { const wr = F.write(); F.useDesk(); r = await UI.askWord({ w, L, stage, writer: wr, see: b >= 3 && n % 2 ? 'gap' : 'hear' }); }
    if (r.ok) ok++;
  }
  UI.prog(1); F.noDesk(); return { ok, n: words.length };
};

/* ---------- a secret ---------- */
const show = (s, t) => {
  const say = x => esc(x.replace(/[\[\]-]/g, '').trim());
  switch (t.k) {
    case 'sign': return `<div class="b-shop">${ART.shop({ zone: s.z.id, n: s.i, text: s.wrong, item: ART.GOODS[s.id], fixed: false })}<span class="peek">${EX.typoOf(s, 'sly', 'bob')}</span></div>`;
    case 'typo': return `<div class="b-typo">${EX.typoOf(s, 'sly', 'bob')}<p class="tname">${esc(s.typo)}<small>${UI.sp(s.sp)}</small></p></div>`;
    case 'cards': return `<div class="b-cards">${t.a.map(x => { const w = say(x), d = SV.W[w] || SV.W[w.toLowerCase()]; return `<button class="wc" data-say="${w}">${d ? `<span class="pic">${d.p}</span>` : ''}<b>${UI.br(x)}</b></button>`; }).join('')}</div>`;
    case 'big': return `<div class="b-big">${UI.br(t.a[0])}</div>`;
    case 'sum': return `<div class="b-sum"><b>${UI.br(t.a[0])}</b><i>+</i><b>${UI.br(t.a[1])}</b><i>=</i><button class="wc" data-say="${say(t.a[2])}"><b>${UI.br(t.a[2])}</b></button></div>`;
    case 'vs': return `<div class="b-cards vs">${t.a.map(x => { const w = say(x), d = SV.W[w] || SV.W[w.toLowerCase()]; return `<button class="wc" data-say="${w}">${d ? `<span class="pic">${d.p}</span>` : ''}<b>${UI.br(x)}</b></button>`; }).join('<i class="vsx">or</i>')}</div>`;
  }
  return '';
};
EX.brief = async (F, s, skip) => {
  const { L, stage } = F; F.noDesk(); stage.classList.add('wide');
  const sk = skip ? el(`<button class="skip" data-skip>${I('next')} Skip</button>`) : null; if (sk) F.stage.parentElement.appendChild(sk);
  let out = false; const jump = sk ? new Promise(r => sk.addEventListener('click', () => { out = true; SFX.tap(); r('skip'); })) : new Promise(() => { });
  for (let i = 0; i < s.talk.length && !out;) {
    const t = s.talk[i], html = esc(t.t).replace(/\{([^}]*)\}/g, '<b class="lt">$1</b>');
    const r = await Promise.race([EX.scene(L, stage, { who: t.who, text: t.t, html, show: show(s, t), pose: ['point', 'talk', 'think', 'talk', 'cheer'][i % 5], back: i > 0, cls: 'k-' + t.k }), jump]);
    if (r === 'skip') break; i += r === 'back' ? -1 : 1; UI.prog(0.02 + 0.2 * i / s.talk.length);
  }
  if (sk) sk.remove(); VO.stop(); stage.classList.remove('wide'); return !out;
};
/* two groups: he puts each word in its box */
EX.sort = async (F, s) => {
  const { L, stage } = F, [A, B] = s.sort, list = shuffle([...A.w.map(w => [w, 0]), ...B.w.map(w => [w, 1])]); F.noDesk(); let good = 0;
  for (const [i, [w, side]] of list.entries()) {
    const d = SV.W[w] || SV.W[w.toLowerCase()] || { w, p: '', m: [] };
    stage.innerHTML = `<h2 class="ask">Where does it go?</h2><p class="cnt">${i + 1} / ${list.length}</p><div class="sortw"><button class="wc big" data-hear>${d.p && d.p !== '📝' ? `<span class="pic">${d.p}</span>` : I('sound')}<b>${esc(w)}</b></button></div><div class="bins"><button class="bin b0" data-b="0">${UI.br(A.n)}</button><button class="bin b1" data-b="1">${UI.br(B.n)}</button></div><div class="fb"></div>`;
    const hear = () => VO.say(s.vw || 's', w); stage.onclick = e => { if (e.target.closest('[data-hear]')) hear(); }; if (SV.d.set.voice) hear();
    const b = await L.tap('[data-b]', stage), v = +b.dataset.b, c = $('.wc', stage); SV.tick(); $$('.bin', stage).forEach(x => { x.disabled = true; });
    if (v === side) { good++; SFX.ok(); b.classList.add('yes'); c.classList.add(side ? 'toR' : 'toL'); await L.wait(520); } else { SFX.no(); b.classList.add('no'); $$('.bin', stage)[side].classList.add('yes'); $('.fb', stage).innerHTML = UI.bubble('s', `<b>${d.m.length ? UI.mark(d) : esc(w)}</b> goes with <b class="lt">${UI.br([A, B][side].n)}</b>.`, 'hint'); await L.wait(1900); }
  }
  return good;
};
/* the word under the lamp: its letters light up as they are heard */
EX.xray = async (F, s, w, n, of) => {
  const { L, stage } = F; F.noDesk();
  stage.innerHTML = `<p class="cnt">New word ${n} of ${of}</p><div class="xray">${UI.pic(w, 'xl')}<p class="aw ok xl">${UI.teams(w)}</p><div class="claps">${w.c.length > 1 ? w.c.map(c => `<span>${esc(c)}</span>`).join('') : ''}</div><div class="row tight"><button class="rb" data-hear aria-label="Hear the word">${I('sound')}</button><button class="rb" data-slow aria-label="Hear it slowly">${I('slow')}</button><button class="rb" data-spell aria-label="Hear the letters">ABC</button></div><p class="qs">${esc(w.clue)}</p>${w.tip ? `<p class="why tip">${I('bulb')} ${esc(w.tip)}</p>` : ''}<button class="btn next" data-next>${I('eye')} Cover it</button></div>`;
  const root = $('.xray', stage), T = $$('.tm', root), hear = (slow, self) => UI.sayWord(w, root, { slow, force: !self });
  stage.onclick = e => { if (e.target.closest('[data-hear]')) hear(false); else if (e.target.closest('[data-slow]')) hear(true); else if (e.target.closest('[data-spell]')) { const at = []; TH.cut(w.g).forEach((t, i) => [...t.l].forEach(() => at.push(i))); VO.spell(s.vw || 's', w.w, i => T.forEach((x, k) => x.classList.toggle('on', i >= 0 && at[i] === k))); } };
  L.wait(200).then(() => hear(false, true)).then(() => L.wait(300)).then(() => { if (root.isConnected && !VO.job) hear(true, true); });
  await L.tap('[data-next]', stage); VO.stop(); VO.turn = null; SFX.swish();
};
EX.train = async (F, s, words) => {
  const { L, stage } = F; let n = 0; const done = []; await L.wait(10);
  F.noDesk(); await EX.scene(L, stage, { who: 's', id: 'cover', html: UI.line('cover'), show: `<div class="warmw">${words.map(w => UI.pic(w)).join('')}</div>`, btn: 'Start' });
  for (const w of words) {
    UI.prog(0.3 + 0.4 * n / words.length); await EX.xray(F, s, w, ++n, words.length);
    const wr = F.write(); F.useDesk(); await UI.askWord({ w, L, stage, writer: wr, see: 'hear', practice: true, quick: n % 2 === 1, head: '<p class="cnt">From memory</p>' }); done.push(w);
    if (n === 2 || n === 4 || (n === words.length && n % 2)) { const a = shuffle(done.slice(-2)); for (const x of a) { const k = SV.pick(['team', 'fix', 'tiles', 'right']); if (k === 'team' && x.m.length) await Q.team(F, x); else if (k === 'fix') await Q.fix(F, x); else if (k === 'tiles' && x.w.length <= 9 && !/'/.test(x.w)) await Q.tiles(F, x); else await Q.right(F, x); } }
  }
};
/* the hunt: every word written right at the first try brings him nearer to the Typo */
EX.chase = async (F, s, words, need, second) => {
  const { L, stage, z } = F, top = el(`<div class="run"><div class="run-st">${ART.strip(z)}</div><div class="run-me">${ART.board('b')}</div><div class="run-ty">${EX.typoOf(s, 'sly')}</div><div class="pips">${words.map(() => '<i></i>').join('')}</div></div>`);
  stage.parentElement.insertBefore(top, stage); stage.parentElement.classList.add('has-run'); const me = $('.run-me', top), ty = $('.run-ty', top), pips = $$('.pips i', top); let hit = 0, i = 0, gone = 0; const miss = [];
  const place = () => { const k = Math.min(1, hit / need); me.style.left = `calc(4% + ${k * 46}%)`; ty.style.left = `calc(${74 - k * 4}% - 20px)`; }; place();
  for (const w of words) {
    UI.prog(0.72 + 0.26 * i / words.length); const wr = F.write(); F.useDesk();
    const r = await UI.askWord({ w, L, stage, writer: wr, see: i % 3 === 2 && w.s ? 'gap' : 'hear', quick: true });
    pips[i].className = r.ok ? 'y' : 'n'; i++;
    if (r.ok) { hit++; me.classList.add('dash'); SFX.swish(); place(); L.wait(500).then(() => me.classList.remove('dash')); } else { miss.push(w); ty.classList.add('jump'); L.wait(700).then(() => ty.classList.remove('jump')); if (gone++ < 2) UI.typoSay('t-go-' + (1 + (s.n + gone) % 4), s.n); await L.wait(900); }
    if (hit >= need && words.length - i > 2 && second) break;
  }
  top.remove(); stage.parentElement.classList.remove('has-run'); return { hit, n: words.length, miss, won: hit >= need };
};
/* caught: the net falls, and the sign is put right letter by letter */
EX.catch = async (F, s, stars, first) => {
  const { L, stage } = F; F.noDesk(); UI.prog(1); stage.classList.add('wide');
  stage.innerHTML = `<div class="catch"><h1>Caught!</h1><div class="c-t">${EX.typoOf(s, 'shock')}<span class="c-net">${ART.net}</span></div><p class="tname">${esc(s.typo)}</p></div>`; SFX.catch(); UI.burst(50);
  await L.wait(700); await L.then1(UI.typoSay('t-no-' + (1 + s.n % 4), s.n)); await L.wait(300);
  const shop = fixed => ART.shop({ zone: s.z.id, n: s.i, text: fixed ? s.right : s.wrong, item: ART.GOODS[s.id], fixed });
  stage.innerHTML = `<div class="catch"><div class="c-shop">${shop(false)}</div><div class="c-res"></div></div>`; await L.wait(600);
  const c = $('.c-shop', stage); for (let i = 0; i < 3; i++) { c.innerHTML = shop(i % 2 === 0); SFX.light(); await L.wait(130 + i * 90); } c.innerHTML = shop(true); c.classList.add('glow'); UI.burst(30); SFX.cheer();
  $('.c-res', stage).innerHTML = `${UI.stars(stars)}<p class="coins">+${first ? 20 + stars * 10 : 10} ${ART.coin}</p><button class="btn next" data-next>Next ${I('next')}</button>`; UI.fly($('.coins', stage), 6);
  L.ui(s.n % 2 ? 'got-r' : 'got'); await L.tap('[data-next]', stage); stage.classList.remove('wide');
};
EX.trainWords = s => { const n = LEN().t, un = w => !SV.d.w[w.w] || SV.d.w[w.w][0] < 2; const bad = s.words.filter(w => SV.d.w[w.w] && SV.d.w[w.w][3] && SV.d.w[w.w][0] < 3), rest = s.words.filter(w => un(w) && !bad.includes(w)), late = s.words.filter(w => !bad.includes(w) && !rest.includes(w)); return [...bad, ...rest, ...late].slice(0, n); };
/* o: s (secret id), know (try the hunt at once), free (not part of the mission) */
EX.secret = async o => {
  const s = SV.S[o.s], cfg = LEN(), F = EX.frame({ z: s.z.id, free: o.free, leave: () => EX.leave({ free: o.free }) }), { L, stage } = F, st = SV.d.ui.sec || (SV.d.ui.sec = {}), was = st[s.id] || 0;
  VO.fetch([s.id, 'w-' + s.z.id]); F.desk.classList.add('hide'); let trained = [];
  if (!o.know) {
    await EX.brief(F, s, was > 0 || SV.caught(s.id)); st[s.id] = Math.max(1, was); SV.save();
    await EX.sort(F, s); UI.prog(0.3); trained = EX.trainWords(s); await EX.train(F, s, trained); st[s.id] = 2; SV.save(true);
  }
  const rest = shuffle(s.words.filter(w => !trained.includes(w))), words = shuffle([...trained, ...rest.slice(0, Math.max(0, cfg.c - trained.length))]).slice(0, cfg.c), need = o.know ? cfg.c - 1 : cfg.need;
  F.noDesk(); await EX.scene(L, stage, { who: 'r', id: 'chase', html: UI.line('chase'), pose: 'point', show: `<div class="b-typo run-in">${EX.typoOf(s, 'sly', 'bob')}</div>`, btn: 'Hunt!' });
  let r = await EX.chase(F, s, words, need), stars = r.hit >= words.length ? 3 : r.hit === words.length - 1 ? 2 : 1;
  if (!r.won && !o.know) {
    F.noDesk(); await EX.scene(L, stage, { who: 'r', id: 'away', html: UI.line('away'), pose: 'think', show: `<div class="b-typo">${EX.typoOf(s, 'happy', 'bob')}</div>`, btn: 'Practice' });
    for (const w of r.miss.slice(0, 5)) { const wr = F.write(); F.useDesk(); await UI.redo({ L, stage, writer: wr, w, head: '<p class="cnt">Practice</p>' }); }
    const more = shuffle([...r.miss, ...shuffle(words.filter(w => !r.miss.includes(w))).slice(0, Math.max(2, 5 - r.miss.length))]).slice(0, 7);
    r = await EX.chase(F, s, more, Math.max(3, more.length - 2), true); stars = 1;
  }
  F.noDesk();
  if (r.won) { const first = SV.catch(s.id, stars); st[s.id] = 0; await EX.catch(F, s, stars, first); return { won: true, stars, first }; }
  await EX.scene(L, stage, { who: 's', id: o.know ? 'notyet' : 'nexttime', html: UI.line(o.know ? 'notyet' : 'nexttime'), pose: 'cheer', show: `<div class="b-typo">${EX.typoOf(s, 'happy', 'bob')}</div>`, btn: o.know ? 'Learn it' : 'Next' });
  if (o.know) return EX.secret({ ...o, know: false });
  SV.coins(10); return { won: false };
};
/* all secrets known: the hardest words of the whole city */
EX.master = async () => {
  const words = SV.words(LEN().c + 2, { first: SV.hard(6) }), F = EX.frame({ z: 'tower' }), { L, stage } = F; F.desk.classList.add('hide');
  await EX.scene(L, stage, { who: 'r', id: 'master', html: UI.line('master'), show: `<div class="warmw">${words.slice(0, 5).map(w => UI.pic(w)).join('')}</div>`, btn: 'Start' });
  let ok = 0, n = 0; for (const w of words) { UI.prog(n++ / words.length); const wr = F.write(); F.useDesk(); const r = await UI.askWord({ w, L, stage, writer: wr, see: n % 2 ? 'hear' : 'gap', quick: n % 3 > 0 }); if (r.ok) ok++; }
  SV.coins(20 + ok * 2); return { ok, n: words.length };
};

/* ---------- a boss: the spoiled newspaper, then three sentences ---------- */
EX.boss = async o => {
  const zone = SV.Z[o.z], N = SV.book.news[o.z], F = EX.frame({ z: o.z, free: o.free, leave: () => EX.leave({ free: o.free }) }), { L, stage } = F; F.desk.classList.add('hide'); let hp = 11, clean = 0;
  await EX.scene(L, stage, { who: 'r', id: 'boss-in', html: UI.line('boss-in'), pose: 'point', show: `<div class="b-typo">${ART.boss(o.z, 'sly', 'bob')}<p class="tname">${esc(N.boss)}</p></div>`, btn: 'Fight' });
  const parts = []; N.t.split(/(\{[^}]+\})/).forEach(p => { const m = /^\{([^=]+)=([^}]+)\}$/.exec(p); if (m) parts.push({ bad: m[1], ok: m[2] }); else p.split(/([A-Za-z']+)/).forEach(x => { if (x) parts.push(/^[A-Za-z']+$/.test(x) ? { t: x } : { s: x }); }); });
  const paper = () => `<div class="hpbar"><span class="hp-f">${ART.boss(o.z, hp < 5 ? 'shock' : 'sly')}</span><div class="hp"><i style="width:${hp / 11 * 100}%"></i></div></div><article class="news"><h2>${esc(N.head)}</h2><p>${parts.map((p, i) => p.s ? esc(p.s) : `<span class="nw ${p.done ? 'done' : ''} ${p.cur ? 'cur' : ''}" data-i="${i}">${esc(p.done ? p.ok : p.bad || p.t)}</span>`).join('')}</p></article><div class="row"><p class="cnt">Find the wrong words: <b>${parts.filter(p => p.done).length} / 8</b></p><button class="btn ghost sm" data-hint>${I('bulb')} Hint</button></div><div class="fb"></div>`;
  while (parts.some(p => p.bad && !p.done)) {
    UI.prog(0.7 * parts.filter(p => p.done).length / 8); F.noDesk(); stage.innerHTML = paper();
    stage.onclick = e => { if (e.target.closest('[data-hint]')) { const i = parts.findIndex(p => p.bad && !p.done), x = $(`.nw[data-i="${i}"]`, stage); if (x) { x.classList.remove('wink'); void x.offsetWidth; x.classList.add('wink'); clean -= 0.5; } } const g = e.target.closest('.nw'); if (g) { const p = parts[+g.dataset.i]; if (!p.bad && !p.done) { SFX.back(); g.classList.add('fine'); } } };
    let t; for (; ;) { t = await L.tap('.nw', stage); const p = parts[+t.dataset.i]; if (p.bad && !p.done) break; }
    const p = parts[+t.dataset.i], w = SV.W[p.ok] || SV.W[p.ok.toLowerCase()] || { w: p.ok, m: [], c: [p.ok], p: '📰', clue: '', s: '', g: '' }, tgt = w.w === p.ok ? w : { ...w, w: p.ok, m: [], g: '' }; p.cur = 1; SFX.zap();
    stage.innerHTML = paper(); const fb = $('.fb', stage), wr = F.write(); F.useDesk(); stage.onclick = null; $('.nw.cur', stage).scrollIntoView({ block: 'nearest' }); if (SV.d.set.voice && VO.has(w.w)) UI.sayWord(w, null);
    const like = TH.spoil(tgt, 12).map(x => x.w); let a = await L.then1(wr.ask({ target: tgt.w, like, text: wr.w === 'pen' ? '' : p.bad })), r = TH.look(tgt, a), one = r; SV.tick();
    if (r.ok) { clean++; if (!SV.W[tgt.w]) SV.today().n++; else SV.mark(tgt.w, true); }
    else { if (SV.W[tgt.w]) SV.mark(tgt.w, false, a, r.sp); for (let n = 0; !r.ok; n++) { SFX.no(); fb.innerHTML = n < 1 ? UI.bubble('s', UI.line('h-' + r.sp), 'hint') : `<div class="answer"><p class="aw ok">${UI.teams(tgt)}</p>${TH.why(tgt, r).map(x => `<p class="why">${x}</p>`).join('')}</div>`; if (n < 1) L.ui('h-' + r.sp); a = await L.then1(wr.ask({ target: tgt.w, like, text: n < 1 ? a : '', marks: n < 1 ? r.letters : null })); r = TH.look(tgt, a); } SV.fixed(one.sp); }
    p.done = 1; p.cur = 0; hp--; SFX.ok(); UI.fly(t, 1);
  }
  F.noDesk(); stage.innerHTML = paper(); await L.wait(900);
  const pool = zone.secrets.flatMap(s => s.words.filter(w => w.s && w.s.split(' ').length >= 5).map(w => ({ w, who: s.vs }))), pick = shuffle(pool).slice(0, 3); let lines = 0;
  for (const [i, x] of pick.entries()) { UI.prog(0.7 + 0.1 * i); const wr = F.write('text'), r = await UI.askLine({ L, stage, writer: wr, text: x.w.s, who: x.who, word: F.one, head: `<div class="hpbar"><span class="hp-f">${ART.boss(o.z, hp < 5 ? 'shock' : 'sly')}</span><div class="hp"><i style="width:${hp / 11 * 100}%"></i></div></div>` }); hp--; if (r.ok) lines++; }
  const score = clean + lines, stars = score >= 9 ? 3 : score >= 6 ? 2 : 1; SV.beat(o.z, stars); F.noDesk(); UI.prog(1); stage.classList.add('wide');
  stage.innerHTML = `<div class="catch"><h1>${esc(N.boss)} gives up!</h1><div class="c-t">${ART.boss(o.z, 'shock')}<span class="c-net big">${ART.net}</span></div></div>`; SFX.catch(); UI.burst(60); await L.wait(900); await L.ui('boss-out'); await L.wait(200);
  stage.innerHTML = `<div class="catch"><h1>${esc(zone.name)} shines again</h1><div class="c-street" style="--s1:${ART.sky(o.z)[0]};--s2:${ART.sky(o.z)[1]}">${ART.back(o.z)}${zone.secrets.slice(0, 6).map(s => ART.shop({ zone: o.z, n: s.i, text: s.right, item: ART.GOODS[s.id], fixed: true })).join('')}</div><div class="c-res"><span class="won">${EX.zoneBadge(o.z, true)}</span>${UI.stars(stars)}<p class="coins">+80 ${ART.coin}</p><button class="btn next" data-next>Next ${I('next')}</button></div></div>`; SFX.light(); L.ui('zone'); UI.fly($('.coins', stage), 8);
  await L.tap('[data-next]', stage); return { stars };
};
EX.zoneBadge = (z, on) => ART.badge(`<svg x="22" y="20" width="76" height="70" viewBox="-2 -16 168 144">${ART.boss(z, 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`, ART.sky(z)[0], on);
})();
