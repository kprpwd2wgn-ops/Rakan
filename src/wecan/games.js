/* روبو يشرح We Can! 3 — stations, games and stickers.
   Each lesson is cut into short parts (L.parts, made by src/wecan/content.py). A part is played in the player, then
   comes one of seven short games made from the words, sentences and sounds just learned, then a gift with a sticker
   for the album. The games say only recorded lines: the lesson's own English words and sentences (Ollie) and
   Hamed's CORE lines. The games room plays the same games with any unit's words. */

const hasPic = p => !!p && (p.startsWith('svg:') || isPic(p));
const SENT_OK = /^[A-Za-z0-9',.?!\- ]+$/;
// a table row of single words ("I, my", "clean, cleans") is no sentence: it is heard only among rows like it
const listy = e => { const ps = e.split(',').map(x => x.trim()).filter(Boolean); return ps.length > 1 && ps.every(x => !/\s/.test(x)); };
const EMPTY = { words: [], pics: [], sents: [], rows: [], teams: [] };
const uniqPics = ws => { const seen = new Set(); return ws.filter(w => hasPic(w.p) && !seen.has(w.p) && seen.add(w.p)); };
// words whose meaning can be shown without giving the English away
const meanWords = ws => { const seen = new Set(); return ws.filter(w => !w.a.includes('‹') && !seen.has(plain(w.a)) && seen.add(plain(w.a))); };
const enWords = ws => ws.filter(w => /^[A-Za-z' -]+$/.test(w.e));
// what a list of scenes teaches: words {e, a, p}, sentences, rows of single words, letter teams
function mat(scenes) {
  const words = [], seenW = new Set(), sents = [], rows = [], seenS = new Set(), teams = [];
  const addS = e => { e = String(e || '').trim(); const n = e.split(/\s+/).length; if (n >= 2 && n <= 11 && SENT_OK.test(e) && !seenS.has(e.toLowerCase())) { seenS.add(e.toLowerCase()); (listy(e) ? rows : sents).push(e); } };
  for (const s of scenes) {
    if (s.k === 'w') { const k = s.e.toLowerCase(); if (!seenW.has(k)) { seenW.add(k); words.push({ e: s.e, a: s.a, p: s.p || '' }); } }
    else if (s.k === 's') addS(s.e);
    else if (s.k === 'tab') s.rows.forEach(r => addS(r[0]));
    else if (s.k === 'chl') addS(CHANTS[s.c].lines[s.i][0]);
    else if (s.k === 'snd') teams.push({ l: s.l, w: s.w });
  }
  return { words, pics: uniqPics(words), sents, rows, teams };
}
const UMAT = {};
const unitMat = u => UMAT[u.n] || (UMAT[u.n] = mat(u.lessons.flatMap(L => L.scenes)));
let BOOKTEAMS = null;
const bookTeams = () => BOOKTEAMS || (BOOKTEAMS = mat(UNITS.flatMap(u => u.lessons.flatMap(L => L.scenes))).teams);
// a part's material: its own first, then what the parts before it taught; the unit's words only as wrong choices
function partMat(L, si) { const p = L.parts[si]; return { own: mat(L.scenes.slice(p.a, p.b)), old: mat(L.scenes.slice(0, p.a)), unit: unitMat(L.u), L }; }
const freeMat = n => { const u = UNITS.find(x => x.n === n); return { own: unitMat(u), old: EMPTY, unit: unitMat(u), u }; };
// own first (in a random order), then old; strict: at least two of its own
const enough = (own, old, n, relax) => (relax || own.length >= 2) && own.length + old.length >= n;
const take = (own, old, n) => mix(own).concat(mix(old)).slice(0, n);
const others = (list, not, n) => mix(list.filter(not)).slice(0, n);
// a word has the letter team (i_e: an i, consonants, then an e)
function hasTeam(w, l) { w = w.toLowerCase(); if (l.includes('_')) { const [a, b] = l.split('_'); return new RegExp(a + '[^aeiou]+' + b).test(w); } return w.includes(l.toLowerCase()); }
const FISHY = l => l.replace('_', '').length >= 2 && l !== 'es';

const GAMES = {
  balloon: { icon: '🎈', name: 'بالونات أولي', desc: 'اسمع الكلمة، ثم فرقع البالون الصحيح!',
    fit(m, relax) {
      if (enough(m.own.pics, m.old.pics, 3, relax)) return { pics: true, t: take(m.own.pics, m.old.pics, 5) };
      const ow = meanWords(m.own.words), ol = meanWords(m.old.words);
      if (enough(ow, ol, 3, relax)) return { pics: false, t: take(ow, ol, 5) };
      return null;
    },
    line: s => s.pics ? 'g_balloon' : 'g_balloonm',
    run: runBalloon },
  mystery: { icon: '🔦', name: 'الصورة المخفية', desc: 'صورة تختبئ خلف المربعات. اعرف كلمتها قبل أن تظهر كلها!',
    fit(m, relax) { const o = m.own.pics.filter(w => /^[A-Za-z' -]+$/.test(w.e)), d = m.old.pics.filter(w => /^[A-Za-z' -]+$/.test(w.e));
      return enough(o, d, 3, relax) ? { t: take(o, d, 4) } : null; },
    line: () => 'g_mystery', run: runMystery },
  memory: { icon: '🃏', name: 'ذاكرة سريعة', desc: 'اقلب البطاقات، وجد كل زوجين معًا.',
    fit(m, relax) {
      if (enough(m.own.pics, m.old.pics, 4, relax)) return { pics: true, t: take(m.own.pics, m.old.pics, 4) };
      const ow = meanWords(m.own.words), ol = meanWords(m.old.words);
      if (enough(ow, ol, 4, relax)) return { pics: false, t: take(ow, ol, 4) };
      return null;
    },
    line: s => s.pics ? 'memory' : 'g_memorym', run: runMemory },
  rocket: { icon: '🚀', name: 'سباق الصاروخ', desc: 'صح أم خطأ؟ أجب بسرعة، واصعد بالصاروخ إلى القمر!',
    fit(m, relax) { const o = m.own.words.filter(w => hasPic(w.p) || !w.a.includes('‹')), d = m.old.words.filter(w => hasPic(w.p) || !w.a.includes('‹'));
      return enough(o, d, 4, relax) ? { t: take(o, d, 8), all: o.concat(d) } : null; },
    line: () => 'g_rocket', run: runRocket },
  train: { icon: '🚂', name: 'قطار الكلمات', desc: 'اضغط الكلمات بالترتيب لتصنع الجملة، فينطلق القطار!',
    fit(m, relax) { const ok = e => { const n = e.split(/\s+/).length; return n >= 3 && n <= 7; }, o = m.own.sents.filter(ok), d = m.old.sents.filter(ok);
      return (relax ? o.length + d.length >= 2 : o.length >= 2 || (o.length >= 1 && d.length >= 1)) ? { t: take(o, d, 3) } : null; },
    line: () => 'g_train', run: runTrain },
  hear: { icon: '👂', name: 'ماذا سمعت؟', desc: 'استمع إلى أولي، ثم اختر الجملة التي قالها.',
    fit(m, relax) {
      if (enough(m.own.sents, m.old.sents, 3, relax)) return { t: take(m.own.sents, m.old.sents, 4) };
      return enough(m.own.rows, m.old.rows, 3, relax) ? { rows: true, t: take(m.own.rows, m.old.rows, 4) } : null;
    },
    line: () => 'g_hear', run: runHear },
  fish: { icon: '🐟', name: 'صيد الأصوات', desc: 'اصطد كل سمكة كلمتها فيها هذه الحروف.',
    fit(m) {
      const book = bookTeams(), near = m.own.teams.concat(m.old.teams, m.unit.teams, book);
      let best = null;
      for (const T of m.own.teams.filter(t => FISHY(t.l))) {
        const tw = [...new Set(near.filter(x => x.l === T.l).flatMap(x => x.w))];
        const dw = [...new Set(near.filter(x => x.l !== T.l).flatMap(x => x.w).filter(w => !hasTeam(w, T.l)))];
        if (tw.length >= 3 && dw.length >= 4 && (!best || tw.length > best.tw.length)) best = { l: T.l, tw, dw: dw.slice(0, 24) };
      }
      return best;
    },
    line: () => 'g_fish', run: runFish },
};
// which games suit a part best, by what it teaches; a lesson's parts get different games
const PREF = { words: ['balloon', 'mystery', 'memory', 'rocket'], sound: ['fish', 'balloon', 'memory', 'rocket', 'mystery'],
  chant: ['hear', 'train'], rule: ['train', 'hear'], talk: ['hear', 'train'], sent: ['train', 'hear'],
  title: ['rocket', 'hear', 'balloon', 'train'], quiz: ['rocket', 'memory', 'balloon', 'mystery'] };
function planGames() {
  UNITS.forEach(u => u.lessons.forEach(L => {
    if (!L.parts) return;
    let prev = null; const used = new Set();
    L.parts.forEach((p, si) => {
      const m = partMat(L, si), all = [...new Set((PREF[p.k] || PREF.quiz).concat(Object.keys(GAMES)))];
      const ok = (g, relax) => !!GAMES[g].fit(m, relax);
      p.g = all.find(g => g !== prev && !used.has(g) && ok(g)) || all.find(g => g !== prev && ok(g)) || all.find(g => g !== prev && ok(g, true)) || all.find(g => ok(g, true)) || null;
      if (p.g) { used.add(p.g); prev = p.g; }
    });
  }));
}

/* ---------- a part's progress: sv.p[part] = {ok, qs, t} once its scenes are done, got: 1 once its sticker is won ---------- */
const partRec = (L, i) => { const sv = lsOf(L.id); return sv.p && sv.p[i]; };
const partGot = (L, i) => { const r = partRec(L, i); return !!(r && r.got); };
const partsGot = L => L.parts ? L.parts.filter((_, i) => partGot(L, i)).length : 0;
const nextPart = L => { const i = L.parts.findIndex((_, k) => !partGot(L, k)); return i; };
// progress kept before the lessons had parts: a finished lesson has all its stickers, a started one those it passed
function migrate() {
  UNITS.forEach(u => u.lessons.forEach(L => {
    const sv = ST.ls[L.id];
    if (!L.parts || !sv || sv.p) return;
    sv.p = {};
    L.parts.forEach((p, i) => { if (sv.d || (sv.at && p.b < sv.at)) sv.p[i] = { ok: 0, qs: 0, got: 1, old: 1, t: sv.t || Date.now() }; });
  }));
  save();
}
const PART_ICON = { words: '🖼️', talk: '💬', sent: '📝', rule: '🧠', chant: '📜', sound: '🔤', you: '🗣️', act: '🎭', advice: '💡', quiz: '🎯' };
const partIcon = p => p.i ? p.i : p.k === 'title' ? ({ 'Challenge Time!': '🏁', 'Small Talk': '🗣️' }[p.e] || '🏅') : PART_ICON[p.k] || '📘';
const stickerHTML = s => pic(s);
// the word a sticker shows, to say it in the album
const stickerWord = (L, p) => { const s = L.scenes.find(x => x.k === 'w' && x.p === p.s); return s ? { e: s.e, a: s.a } : null; };
function lessonDone(L) {
  const sv = lsOf(L.id), ps = L.parts.map((_, i) => sv.p[i] || {});
  const ok = ps.reduce((a, r) => a + (r.ok || 0), 0), qs = ps.reduce((a, r) => a + (r.qs || 0), 0);
  const stars = qs ? (ok / qs >= .85 ? 3 : ok / qs >= .6 ? 2 : 1) : 3;
  sv.s = Math.max(sv.s || 0, stars); sv.d = true; sv.t = Date.now(); sv.q = [ok, qs]; sv.at = 0;
  return { stars, ok, qs };
}

/* ---------- the lesson map: its parts on a winding path ---------- */
const DECO = { 0: '📚✏️📖🗝️', 1: '🤝🏫👋🌍', 2: '🐚🌊🐠🐬', 3: '⚽🏀🏅🎾', 4: '🧹🧺🧽🍽️', 5: '🕰️📻⏰☀️', 6: '🚀🔭🧑‍🚒🩺' };
const emojis = s => s.match(/(?:\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu) || [];
function lessonMap(L) {
  const u = L.u, sv = lsOf(L.id), parts = L.parts, n = parts.length, nx = nextPart(L), done = partsGot(L);
  const deco = emojis(DECO[u.n] || '⭐');
  const rows = parts.map((p, i) => {
    const r = partRec(L, i), got = partGot(L, i), waiting = r && !got && p.g, G = GAMES[p.g];
    const st = got ? 'done' : i === nx ? 'next' : 'todo';
    return `<div class="mrow ${st}${i % 2 ? ' alt' : ''}">
      <div class="mnode">${i === nx ? `<div class="mhere">${ROBO()}</div>` : ''}<button class="mbtn" data-p="${i}" aria-label="المحطة ${i + 1}">${waiting ? '🎁' : partIcon(p)}</button><span class="mnum">${num(i + 1)}</span>
        ${G ? `<span class="mgame" title="${esc(G.name)}">${G.icon}</span>` : ''}${got ? `<span class="mstk${r.gold ? ' gold' : ''}">${stickerHTML(p.s)}</span>` : ''}</div>
      <button class="mlab" data-p="${i}"><b>${seg(p.t)}</b>${p.e ? `<span class="en">${esc(p.e)}</span>` : ''}
        <small>${got ? '✔ تمّت' + (r.g ? ` · ${G ? G.icon : '🎮'} ${num(r.g[0])} من ${num(r.g[1])}` : '') : waiting ? '🎁 لعبتك وملصقك ينتظرانك' : i === nx ? '▶ ابدأ من هنا' : G ? 'ثم ' + G.icon + ' ' + esc(G.name) : ''}</small></button></div>`;
  }).join('');
  const allDone = done === n;
  app.innerHTML = topBar(u.n ? '<span class="en">Unit ' + u.n + '</span>' : 'مفتاح الكتاب', 'خريطة الدرس') + `
    <div class="lhead" style="background:${u.color}"><span class="li">${KIND_ICON[L.kind] || '📘'}</span><div><div class="len">${esc(L.en)}</div><div class="lar">${seg(L.a)}</div>
      <div class="lmeta">${pages(L.page) ? '📖 ' + pages(L.page) + ' · ' : ''}🚩 ${num(done)} من ${num(n)} محطات</div></div></div>
    <div class="lmap" id="lmap"><svg id="mpath" aria-hidden="true"></svg>
      ${deco.map((d, i) => `<span class="deco" style="top:${8 + i * 23}%;${i % 2 ? 'left' : 'right'}:${2 + (i * 7) % 9}px">${d}</span>`).join('')}
      ${rows}
      <div class="mrow mend ${allDone ? 'done' : ''}"><div class="mnode"><button class="mbtn" id="mend" aria-label="نهاية الدرس">🏆</button></div>
        <div class="mlab"><b>نهاية الدرس</b><small>${allDone ? starRow(sv.s) : 'أنهِ كل المحطات لتجمع النجوم'}</small></div></div>
    </div>`;
  const path = () => {
    const box = document.getElementById('lmap'), svg = document.getElementById('mpath');
    if (!box || !svg) return;
    const b = box.getBoundingClientRect(), pts = [...box.querySelectorAll('.mbtn')].map(el => { const r = el.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    let d = '', dd = '';
    pts.forEach((q, i) => { if (!i) return; const p0 = pts[i - 1], my = (p0[1] + q[1]) / 2, seg2 = `M${p0[0]} ${p0[1]}C${p0[0]} ${my} ${q[0]} ${my} ${q[0]} ${q[1]}`; d += seg2; if (i - 1 < n && partGot(L, i - 1) && (i >= n || partGot(L, i))) dd += seg2; });
    svg.innerHTML = `<path d="${d}" class="pbase"/><path d="${dd}" class="pdone"/><path d="${d}" class="pdots"/>`;
  };
  requestAnimationFrame(path);
  window.onresize = () => { if (SC.name === 'map') path(); };
  const open = i => {
    sfx('tap');
    const r = partRec(L, i);
    if (r && !r.got && L.parts[i].g) go('game', { L, si: i, ok: r.ok || 0, qs: r.qs || 0 });
    else go('player', { L, si: i });
  };
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => open(+b.dataset.p));
  document.getElementById('mend').onclick = () => { sfx('tap'); if (allDone) go('end', Object.assign({ L }, { stars: sv.s, ok: sv.q ? sv.q[0] : 0, qs: sv.q ? sv.q[1] : 0 })); else toast('🚩 أكمل المحطات أولًا'); };
  const here = app.querySelector('.mrow.next');
  if (here) setTimeout(() => { if (SC.name === 'map') here.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); }, 350);
  if (!done && !partRec(L, 0)) VO.say(C('map'));
  if (VO.idx) VO.pack(L.id);
}

/* ---------- a game after a part, or in the games room ---------- */
let GT = 0;   // the game being played: a new game, or leaving the screen, ends the old one
function react(k) { document.querySelectorAll('.gfoot .robo, .cast .robo').forEach(r => { r.classList.remove('yay', 'oops'); void r.getBoundingClientRect(); r.classList.add(k); setTimeout(() => r.classList.remove(k), 800); }); }
function gameApi(root, onEnd) {
  const tok = ++GT;
  const api = {
    root, score: 0, max: 0, slips: 0, streak: 0, over: false,
    live: () => GT === tok && SC.name === 'game' && !api.over,
    later(f, ms) { setTimeout(() => { if (api.live()) f(); }, ms); },
    hit(el) { api.score++; api.streak++; sfx('ok'); if (el) burstAt(el); react('yay'); if (api.streak === 3 || api.streak === 6) { toast('🔥 ' + num(api.streak) + ' صحيحة متتالية!'); } api.draw(); },
    slip(el) { api.slips++; api.streak = 0; sfx('no'); react('oops'); if (el) { el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); } },
    draw() { const e = document.getElementById('gsc'); if (e) e.textContent = '⭐ ' + num(api.score); },
    dots(n) { return `<div class="gdots">${Array.from({ length: n }, () => '<i></i>').join('')}</div>`; },
    dot(i, k) { const d = root.querySelectorAll('.gdots i'); d.forEach((x, j) => x.classList.toggle('cur', j === i && !k)); if (k && d[i]) d[i].classList.add(k); },
    end(timeUp) { if (GT !== tok || SC.name !== 'game' || api.over) return; api.over = true; onEnd(api, !!timeUp); },
  };
  return api;
}
function gameScreen(g) {   // g: {L, si, ok, qs} after a part, or {free: unit number, kind} in the games room
  const free = g.free != null, L = g.L, kind = free ? g.kind : L.parts[g.si].g, G = GAMES[kind];
  const m = free ? freeMat(g.free) : partMat(L, g.si), setup = G && G.fit(m, true);
  if (!setup) { if (free) { toast('هذه اللعبة لا تناسب هذه الوحدة'); return go('games', null, false); } return go('reward', Object.assign({}, g, { score: 0, max: 0 }), false); }
  GT++;
  app.innerHTML = `<div class="gscreen">
    <div class="ghead"><button class="icon-btn" data-act="back" aria-label="خروج">✖️</button><h2>${G.icon} ${G.name}</h2><span class="starcount" id="gsc">⭐ ${num(0)}</span></div>
    <div class="garea" id="garea"><div class="card gintro"><div class="gi">${G.icon}</div><h3>${free ? esc(G.name) : 'أنهيت المحطة! وقت اللعب 🎉'}</h3><p>${esc(G.desc)}</p>
      ${free ? `<p class="gu"><span class="en">${UNITS.find(u => u.n === g.free).n ? 'Unit ' + g.free : 'Start here'}</span></p>` : ''}<button class="big-btn" id="gstart">ابدأ اللعب ▶</button></div></div>
    <div class="gfoot">${ROBO()}${free ? '' : '<button class="small-btn" id="gskip">تخطَّ اللعبة ⏭</button>'}${OLLIE()}</div></div>`;
  let started = false;
  const area = document.getElementById('garea');
  const start = () => {
    if (started || SC.name !== 'game') return;
    started = true; VO.stop();
    area.innerHTML = '';
    const api = gameApi(area, (api, timeUp) => gameOver(g, G, api, timeUp));
    G.run(api, setup, m);
  };
  document.getElementById('gstart').onclick = () => { sfx('tap'); start(); };
  const sk = document.getElementById('gskip');
  if (sk) sk.onclick = () => { sfx('tap'); GT++; VO.stop(); go('reward', Object.assign({}, g, { score: 0, max: 0, skipped: true }), false); };
  VO.say([free ? [] : [C('gametime'), 250], C(G.line(setup))]).then(ok => { if (ok) start(); });
}
function gameOver(g, G, api, timeUp) {
  const free = g.free != null, max = api.max, score = Math.min(api.score, max), gold = max > 0 && score >= max && api.slips === 0;
  const area = document.getElementById('garea');
  if (free) {
    const k = g.kind + ':' + g.free; ST.best = ST.best || {}; const best = ST.best[k] || 0, rec = score > best;
    if (rec) ST.best[k] = score;
    tick(); save();
    area.innerHTML = `<div class="card gover"><div class="gi">${gold ? '🏆' : timeUp ? '⏰' : '⭐'}</div><h3>${timeUp ? 'انتهى الوقت!' : gold ? 'بلا أي خطأ!' : 'انتهت اللعبة!'}</h3>
      <div class="gbig">⭐ ${num(score)} من ${num(max)}</div>${rec && best ? '<div class="grec">🎉 رقم قياسي جديد!</div>' : best ? `<div class="grec off">أفضل نتيجة: ${num(best)}</div>` : ''}
      <div class="btns"><button class="big-btn" id="gagain">🔁 العب مرة أخرى</button><button class="small-btn" id="groom">🎮 ساحة الألعاب</button></div></div>`;
    FX.confetti(); sfx('win');
    VO.say([timeUp ? [C('timeup'), 250] : [], score >= max * .6 ? E(pick(PRAISE)) : C('ok1')]);
    document.getElementById('gagain').onclick = () => { sfx('tap'); go('game', g, false); };
    document.getElementById('groom').onclick = () => { sfx('tap'); back(); };
    return;
  }
  area.innerHTML = `<div class="card gover"><div class="gi">${gold ? '🏆' : timeUp ? '⏰' : '⭐'}</div><h3>${timeUp ? 'انتهى الوقت!' : gold ? 'بلا أي خطأ!' : 'انتهت اللعبة!'}</h3>
    <div class="gbig">⭐ ${num(score)} من ${num(max)}</div><button class="big-btn" id="gnext">افتح هديتك 🎁</button></div>`;
  sfx('win');
  const nxt = () => { if (SC.name === 'game') go('reward', Object.assign({}, g, { score, max, gold }), false); };
  document.getElementById('gnext').onclick = () => { sfx('tap'); VO.stop(); nxt(); };
  VO.say([timeUp ? [C('timeup'), 250] : [], gold ? E(pick(PRAISE)) : score >= max * .6 ? C('ok' + (1 + Math.floor(Math.random() * 4))) : []]).then(ok => { if (ok) setTimeout(nxt, 900); });
}

/* the gift and its sticker */
function reward(g) {
  const L = g.L, p = L.parts[g.si], sv = lsOf(L.id), n = L.parts.length;
  sv.p = sv.p || {};
  const r = sv.p[g.si] || (sv.p[g.si] = { ok: g.ok || 0, qs: g.qs || 0 });
  r.got = 1; r.t = Date.now(); if (g.max) r.g = [g.score, g.max]; if (g.gold) r.gold = 1;
  const all = L.parts.every((_, i) => partGot(L, i)), res = all ? lessonDone(L) : null;
  tick(); save();
  const nx = nextPart(L), w = stickerWord(L, p), gold = !!r.gold;
  app.innerHTML = `<div class="stage full"><div class="card rewc">
    <h2>🎉 أنهيت المحطة ${num(g.si + 1)}!</h2><div class="rsub">${all ? 'وأنهيت كل محطات الدرس! 🏆' : `بقي ${num(n - partsGot(L))} من ${num(n)} محطات`}</div>
    <button class="gift" id="gift" aria-label="افتح الهدية">🎁</button>
    <div class="stkbig${gold ? ' gold' : ''}" id="stk" hidden><div class="s">${stickerHTML(p.s)}</div></div>
    <div class="rword" id="rword" hidden>${w ? `<b class="en">${esc(w.e)}</b> · ${seg(w.a)}` : ''}${gold ? '<div class="rgold">✨ ملصق ذهبي ✨</div>' : ''}</div>
    <div class="btns" id="rbtns" hidden>${all ? `<button class="big-btn" id="rend">🏆 نتيجة الدرس</button>` : nx >= 0 ? `<button class="big-btn" id="rnext">المحطة التالية ⬅</button>` : ''}
      <button class="small-btn" id="rmap">🗺️ خريطة الدرس</button></div></div></div>`;
  let opened = false;
  const open = () => {
    if (opened || SC.name !== 'reward') return; opened = true;
    const gift = document.getElementById('gift'); gift.classList.add('open'); sfx('pop');
    setTimeout(() => { if (SC.name !== 'reward') return; gift.hidden = true; document.getElementById('stk').hidden = false; document.getElementById('rword').hidden = false; document.getElementById('rbtns').hidden = false; FX.confetti(); sfx('win'); }, 380);
    VO.say([400, C(gold ? 'gold' : 'sticker'), w ? [250, E(w.e)] : []]);
  };
  document.getElementById('gift').onclick = () => open();
  VO.say(C('gift')).then(ok => { if (ok) setTimeout(open, 2500); });
  const b = id => document.getElementById(id);
  if (b('rnext')) b('rnext').onclick = () => { sfx('tap'); go('player', { L, si: nx }, false); };
  if (b('rend')) b('rend').onclick = () => { sfx('tap'); go('end', Object.assign({ L }, res), false); };
  b('rmap').onclick = () => { sfx('tap'); back(); };
}

/* ---------- the album ---------- */
function album() {
  const all = UNITS.flatMap(u => u.lessons.filter(L => L.parts).flatMap(L => L.parts.map((p, i) => ({ u, L, p, i }))));
  const got = all.filter(x => partGot(x.L, x.i)), golds = got.filter(x => partRec(x.L, x.i).gold).length;
  app.innerHTML = topBar('🎖️ ملصقاتي', 'كل محطة تنهيها تعطيك ملصقًا') + `<div class="alb">
    <div class="acount"><b>${num(got.length)}</b> من ${num(all.length)} ملصقًا${golds ? ` · ✨ ${num(golds)} ذهبي` : ''}<div class="bar"><i style="width:${Math.round(100 * got.length / all.length)}%"></i></div></div>
    ${UNITS.map(u => { const xs = all.filter(x => x.u === u); return `<h3><span class="ab" style="background:${u.color}">${u.icon}</span>${u.n ? '<span class="en">Unit ' + u.n + '</span> · ' : ''}${seg(u.a)}<small>${num(xs.filter(x => partGot(x.L, x.i)).length)} / ${num(xs.length)}</small></h3>
      <div class="agrid">${xs.map(x => partGot(x.L, x.i) ? `<button class="astk${partRec(x.L, x.i).gold ? ' gold' : ''}" data-k="${all.indexOf(x)}">${stickerHTML(x.p.s)}</button>` : '<span class="astk off">?</span>').join('')}</div>`; }).join('')}
  </div>`;
  app.querySelectorAll('.astk[data-k]').forEach(b => b.onclick = () => {
    const x = all[+b.dataset.k], w = stickerWord(x.L, x.p);
    b.classList.remove('yay'); void b.offsetWidth; b.classList.add('yay'); burstAt(b);
    if (w) VO.say([E(w.e), 200, R(w.a)]); else sfx('pop');
  });
  VO.say(C('album'));
}

/* ---------- the games room: any game with any unit's words ---------- */
let ROOM_U = 1;
function gamesRoom() {
  const fits = k => !!GAMES[k].fit(freeMat(ROOM_U), true);
  app.innerHTML = topBar('🎮 ساحة الألعاب', 'العب بكلمات أي وحدة') + `
    <div class="tabs">${UNITS.map(u => `<button class="chip ${u.n === ROOM_U ? 'on' : ''}" data-u="${u.n}">${u.n ? '<span class="en">Unit ' + u.n + '</span>' : '🗝️'}</button>`).join('')}</div>
    <div class="groom">${Object.entries(GAMES).map(([k, G]) => { const ok = fits(k), best = ST.best && ST.best[k + ':' + ROOM_U];
      return `<button class="gtile${ok ? '' : ' off'}" data-g="${k}"><span class="gi">${G.icon}</span><b>${G.name}</b><small>${ok ? esc(G.desc) : 'لا تناسب هذه الوحدة'}</small>${best ? `<em>🏆 ${num(best)}</em>` : ''}</button>`; }).join('')}</div>`;
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { sfx('tap'); ROOM_U = +b.dataset.u; VO.stop(); gamesRoom(); });
  app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sfx('tap'); if (b.classList.contains('off')) return toast('اختر وحدة أخرى لهذه اللعبة'); go('game', { free: ROOM_U, kind: b.dataset.g }); });
  if (!gamesRoom.said) { gamesRoom.said = true; VO.say(C('games')); }
}

/* ---------- the seven games. run(api, setup, material): set api.max, call api.hit / api.slip, then api.end() ---------- */
const BCOL = ['#ff6b6b', '#4fb8ff', '#ffc93c', '#9b7bff', '#22c38e', '#ff8fd0'];
function runBalloon(api, s, m) {
  const T = s.t, pool = s.pics ? uniqPics(m.own.words.concat(m.old.words, m.unit.words)) : meanWords(m.own.words.concat(m.old.words, m.unit.words));
  api.max = T.length;
  api.root.innerHTML = api.dots(T.length) + `<div class="sky" id="sky"><span class="cl c1">☁️</span><span class="cl c2">☁️</span><span class="cl c3">☁️</span><button class="gsay" id="gsay" aria-label="اسمع">🔊</button></div>`;
  const sky = api.root.querySelector('#sky');
  let r = -1, cur = null;
  api.root.querySelector('#gsay').onclick = () => { if (cur) VO.say(E(cur.e)); };
  const next = () => {
    sky.querySelectorAll('.bal').forEach(b => b.remove());
    if (++r >= T.length) return api.end();
    cur = T[r]; api.dot(r);
    const items = mix([cur].concat(others(pool, w => s.pics ? w.p !== cur.p : plain(w.a) !== plain(cur.a), 2))), xs = mix([18, 50, 82]), cols = mix(BCOL);
    let missed = false, done = false;
    items.forEach((w, i) => {
      const b = document.createElement('button');
      b.className = 'bal'; b.dataset.ok = w === cur ? 1 : 0;
      b.style.cssText = `--x:${xs[i]}%;--c:${cols[i]};--y:${16 + Math.random() * 28}%;--d:${(i * .18).toFixed(2)}s;--s:${(2 + Math.random()).toFixed(2)}s`;
      b.innerHTML = `<span class="bb"><span class="bin${s.pics ? '' : ' t'}">${s.pics ? pic(w.p) : seg(w.a)}</span></span><span class="str"></span>`;
      b.onclick = () => {
        if (done || b.classList.contains('fall')) return;
        if (w === cur) {
          done = true; b.classList.add('pop'); sfx('pop');
          if (!missed) { api.hit(b); api.dot(r, 'ok'); } else api.dot(r, 'no');
          sky.querySelectorAll('.bal').forEach(x => { if (x !== b) x.classList.add('away'); });
          api.later(next, 950);
        } else { missed = true; api.slip(b); b.classList.add('fall'); }
      };
      sky.appendChild(b);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => sky.querySelectorAll('.bal').forEach(b => b.classList.add('up'))));
    api.later(() => VO.say(E(cur.e)), 450);
  };
  next();
}
function runMystery(api, s, m) {
  const T = s.t, pool = enWords(m.own.words.concat(m.old.words, m.unit.words));
  api.max = T.length;
  api.root.innerHTML = api.dots(T.length) + `<div class="mys" id="mys"></div><div class="opts one" id="mo"></div>`;
  const box = api.root.querySelector('#mys'), mo = api.root.querySelector('#mo');
  let r = -1;
  const next = () => {
    if (++r >= T.length) return api.end();
    const t = T[r]; api.dot(r);
    const opts = mix([t].concat(others(pool, w => w.e.toLowerCase() !== t.e.toLowerCase() && w.p !== t.p, 2)));
    box.innerHTML = `<div class="mp">${pic(t.p)}</div><div class="cov">${Array.from({ length: 9 }, () => '<i>❓</i>').join('')}</div>`;
    mo.innerHTML = opts.map(w => `<button class="opt en" data-ok="${w === t ? 1 : 0}">${esc(w.e)}</button>`).join('');
    const tiles = mix([...box.querySelectorAll('.cov i')]), bs = [...mo.querySelectorAll('.opt')];
    let k = 0, done = false, missed = false;
    const reveal = (ok, el) => {
      done = true; tiles.forEach(x => x.classList.add('off'));
      bs.forEach(b => { b.disabled = true; if (b.dataset.ok === '1') b.classList.add('ok'); else if (!b.classList.contains('no')) b.classList.add('dim'); });
      if (ok && !missed) { api.hit(el); api.dot(r, 'ok'); if (tiles.length - k >= 5) toast('⚡ سريع جدًا!'); } else api.dot(r, 'no');
      VO.say([E(t.e), 200, R(t.a)]).then(() => api.later(next, 500));
    };
    const tick2 = () => { if (done) return; if (k < tiles.length) { tiles[k++].classList.add('off'); sfx('tick'); api.later(tick2, 1000); } else reveal(false); };
    bs.forEach(b => b.onclick = () => { if (done || b.disabled) return; if (b.dataset.ok === '1') reveal(true, b); else { missed = true; api.slip(b); b.classList.add('no'); b.disabled = true; } });
    api.later(tick2, 1100);
  };
  next();
}
function runMemory(api, s) {
  const ws = s.t.slice(0, 4), cards = mix(ws.flatMap((w, i) => [{ i, t: 'a' }, { i, t: 'b' }]));
  api.max = ws.length;
  const face = c => { const w = ws[c.i]; return s.pics ? (c.t === 'a' ? pic(w.p) : esc(w.e)) : (c.t === 'a' ? esc(w.e) : seg(w.a)); };
  const isText = c => s.pics ? c.t === 'b' : true, isEn = c => s.pics ? c.t === 'b' : c.t === 'a';
  api.root.innerHTML = `<div class="memhead"><span>🔁 المحاولات: <b id="mv">${num(0)}</b></span><span>✔ <b id="fd">${num(0)}</b> / ${num(ws.length)}</span></div>
    <div class="mem m4">${cards.map((c, k) => `<button class="mc" data-k="${k}" data-i="${c.i}"><span class="b">❓</span><span class="f${isText(c) ? ' t' : ''}${isEn(c) ? '' : ' ar'}">${face(c)}</span></button>`).join('')}</div>`;
  const els = [...api.root.querySelectorAll('.mc')];
  let open = [], found = 0, moves = 0, lock = false;
  els.forEach((el, k) => el.onclick = () => {
    if (lock || el.classList.contains('open')) return;
    el.classList.add('open'); sfx('flip'); open.push(k);
    if (isEn(cards[k])) VO.say(E(ws[cards[k].i].e));
    if (open.length < 2) return;
    moves++; api.root.querySelector('#mv').textContent = num(moves);
    const [a, b] = open; open = [];
    if (cards[a].i === cards[b].i) {
      found++; api.root.querySelector('#fd').textContent = num(found);
      api.later(() => { els[a].classList.add('done'); els[b].classList.add('done'); api.hit(els[b]); }, 300);
      if (found === ws.length) { api.slips = Math.max(0, moves - ws.length - 2); api.later(() => api.end(), 1500); }
    } else { lock = true; api.streak = 0; setTimeout(() => { els[a].classList.remove('open'); els[b].classList.remove('open'); lock = false; }, 950); }
  });
}
function runRocket(api, s) {
  const pool = s.all, cards = s.t.map(w => {
    const alt = pool.filter(x => x.e.toLowerCase() !== w.e.toLowerCase() && (hasPic(w.p) ? x.p !== w.p : plain(x.a) !== plain(w.a) && !x.a.includes('‹')));
    const o = Math.random() < .5 || !alt.length ? w : pick(alt);
    return { w, o, right: o === w, pic: hasPic(w.p) };
  });
  api.max = cards.length;
  const SECS = 45;
  api.root.innerHTML = `<div class="rk"><div class="rtrack"><span class="moon">🌕</span><span class="rocket" id="rkt">🚀</span></div>
    <div class="rmain"><div class="rtime"><i id="rti"></i></div><div class="rcard" id="rcard"></div>
      <div class="rbtns"><button class="yes" id="ryes">✔ صح</button><button class="no" id="rno">✘ خطأ</button></div></div></div>`;
  const rc = api.root.querySelector('#rcard'), yes = api.root.querySelector('#ryes'), no = api.root.querySelector('#rno'), rkt = api.root.querySelector('#rkt'), ti = api.root.querySelector('#rti');
  let r = -1, busy = false, left = SECS;
  const t0 = setInterval(() => {
    if (!api.live()) return clearInterval(t0);
    left--; ti.style.width = (100 * left / SECS) + '%';
    if (left === 10) sfx('tick');
    if (left <= 0) { clearInterval(t0); api.end(true); }
  }, 1000);
  ti.style.width = '100%';
  const next = () => {
    if (++r >= cards.length) { clearInterval(t0); return api.end(); }
    const c = cards[r]; busy = false;
    yes.dataset.ok = c.right ? 1 : 0; no.dataset.ok = c.right ? 0 : 1;
    rc.innerHTML = c.pic ? `<div class="rp">${pic(c.w.p)}</div><div class="rw">${esc(c.o.e)}</div>` : `<div class="rw">${esc(c.w.e)}</div><div class="ra">${seg(c.o.a)}</div>`;
    rc.classList.remove('in'); void rc.offsetWidth; rc.classList.add('in');
    VO.say(E(c.pic ? c.o.e : c.w.e));
  };
  const answer = (say, el) => {
    if (busy) return; busy = true;
    const c = cards[r];
    if (say === c.right) { api.hit(el); rkt.style.bottom = (6 + 74 * api.score / cards.length) + '%'; }
    else { api.slip(el); rc.classList.add('shk'); if (!c.right) rc.insertAdjacentHTML('beforeend', `<div class="rfix">✔ ${c.pic ? esc(c.w.e) : seg(c.w.a)}</div>`); }
    api.later(next, say === c.right ? 450 : 1300);
  };
  yes.onclick = () => answer(true, yes);
  no.onclick = () => answer(false, no);
  next();
}
function runTrain(api, s) {
  const T = s.t;
  api.max = T.length;
  let r = -1;
  const next = () => {
    if (++r >= T.length) return api.end();
    const e = T[r], ws = e.split(/\s+/);
    let order = mix(ws.map((_, i) => i)); if (ws.length > 1 && order.every((x, i) => x === i)) order = order.reverse();
    const cols = mix(BCOL);
    api.root.innerHTML = api.dots(T.length) + `<div class="trn" id="trn"><div class="rail" id="rail"><span class="eng">🚂</span>${ws.map((w, i) => `<span class="wag" style="--c:${cols[i % cols.length]}"></span>`).join('')}</div><div class="track"></div></div>
      <div class="tiles" id="tt">${order.map(i => `<button class="tile" data-i="${i}">${esc(ws[i])}</button>`).join('')}</div>`;
    api.dot(r);
    const wags = [...api.root.querySelectorAll('.wag')], tiles = [...api.root.querySelectorAll('.tile')];
    let k = 0, missed = false;
    tiles.forEach(t => t.onclick = () => {
      if (k >= ws.length || t.classList.contains('used')) return;
      if (t.textContent === ws[k]) {
        t.classList.add('used'); wags[k].textContent = ws[k]; wags[k].classList.add('on'); sfx('tap'); k++;
        if (k === ws.length) {
          if (!missed) { api.hit(wags[k - 1]); api.dot(r, 'ok'); } else api.dot(r, 'no');
          api.later(() => { api.root.querySelector('#trn').classList.add('go'); sfx('whoosh'); }, 350);
          VO.say([500, E(e)]).then(() => api.later(next, 700));
        }
      } else { missed = true; api.slip(t); }
    });
  };
  next();
}
function runHear(api, s, m) {
  const k = s.rows ? 'rows' : 'sents', T = s.t, pool = [...new Set(m.own[k].concat(m.old[k], m.unit[k]))];
  api.max = T.length;
  let r = -1, cur = null;
  api.root.innerHTML = api.dots(T.length) + `<div class="hear"><button class="hbig" id="hbig" aria-label="اسمع مرة أخرى">🔊</button><div id="ho"></div></div>`;
  const ho = api.root.querySelector('#ho');
  api.root.querySelector('#hbig').onclick = () => { if (cur) VO.say(E(cur)); };
  const next = () => {
    if (++r >= T.length) return api.end();
    cur = T[r]; api.dot(r);
    const n = cur.split(/\s+/).length, near = pool.filter(x => x !== cur && Math.abs(x.split(/\s+/).length - n) <= 2);
    const wrong = others(near.length >= 2 ? near : pool, x => x !== cur, 2);
    const opts = mix([cur].concat(wrong));
    ho.innerHTML = opts.map(x => `<button class="hopt" data-ok="${x === cur ? 1 : 0}">${kwords(x)}</button>`).join('');
    const bs = [...ho.querySelectorAll('.hopt')];
    let missed = false, done = false;
    bs.forEach(b => b.onclick = () => {
      if (done || b.disabled) return;
      if (b.dataset.ok === '1') {
        done = true; b.classList.add('ok'); bs.forEach(x => { if (x !== b) x.classList.add('dim'); });
        if (!missed) { api.hit(b); api.dot(r, 'ok'); } else api.dot(r, 'no');
        VO.say([300, EK(cur, b)]).then(() => api.later(next, 500));
      } else { missed = true; api.slip(b); b.classList.add('no'); b.disabled = true; }
    });
    VO.say([250, E(cur)]);
  };
  next();
}
function runFish(api, s) {
  const GOAL = 5, SECS = 50;
  api.max = GOAL;
  api.root.innerHTML = `<div class="sea" id="sea"><div class="teamb en">${esc(s.l.replace('_', ' _ '))}</div><div class="net" id="net">🪣 ${num(0)} / ${num(GOAL)}</div>
    <div class="rtime sea-t"><i id="fti" style="width:100%"></i></div><span class="weed w1">🌿</span><span class="weed w2">🪸</span><span class="weed w3">🌿</span></div>`;
  const sea = api.root.querySelector('#sea'), net = api.root.querySelector('#net'), ti = api.root.querySelector('#fti');
  let left = SECS, n = 0, lastT = 0;
  const t0 = setInterval(() => { if (!api.live()) return clearInterval(t0); left--; ti.style.width = (100 * left / SECS) + '%'; if (left <= 0) { clearInterval(t0); api.end(true); } }, 1000);
  const spawn = () => {
    if (!api.live()) return;
    n++;
    const good = n - lastT >= 2 || Math.random() < .5;
    if (good) lastT = n;
    const word = good ? pick(s.tw) : pick(s.dw), fromL = Math.random() < .5, dur = 5200 + Math.random() * 2200;
    const f = document.createElement('button');
    f.className = 'fish' + (fromL ? ' r' : ''); f.dataset.ok = good ? 1 : 0;
    f.style.top = (20 + Math.random() * 54) + '%'; f.style.left = fromL ? '-40%' : '105%'; f.style.transitionDuration = dur + 'ms';
    f.innerHTML = `<span class="fe">${pick(['🐟', '🐠', '🐡'])}</span><span class="fw">${esc(word)}</span>`;
    f.onclick = () => {
      if (f.classList.contains('caught') || f.classList.contains('gone')) return;
      if (good) {
        f.classList.add('caught'); api.hit(f); net.textContent = `🪣 ${num(Math.min(api.score, GOAL))} / ${num(GOAL)}`; VO.say(E(word));
        if (api.score >= GOAL) { clearInterval(t0); api.later(() => api.end(), 900); }
      } else { api.slip(f); f.classList.add('gone'); f.style.transitionDuration = '700ms'; f.style.left = fromL ? '110%' : '-45%'; }
    };
    sea.appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = fromL ? '105%' : '-40%'; }));
    setTimeout(() => f.remove(), dur + 400);
    api.later(spawn, 1250);
  };
  spawn();
}
