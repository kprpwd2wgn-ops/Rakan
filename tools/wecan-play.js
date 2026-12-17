// Plays روبو يشرح We Can! 3 (we-can-3-explain.html) through in headless Chromium: every station of every lesson
// (its scenes, answering each question right, or wrong with --wrong), the game after it (played by a bot that taps
// what a child would), the gift and its sticker, and each unit challenge; then the lesson map, the album, the games
// room (every game on a unit), the memory game, the word book, the poems, the rules and the sounds pages, then the
// mistakes review (a lesson answered wrong first, two review rounds a day apart) and the parents' report.
// Timers run 20 times faster. Saves one screenshot of each kind of scene and game.
// usage: node tools/wecan-play.js [unit numbers...] [--shots <dir>] [--wrong]
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const args = process.argv.slice(2);
  const shotsAt = args.indexOf('--shots'), shots = shotsAt >= 0 ? args[shotsAt + 1] : null;
  const wrong = args.includes('--wrong');
  const only = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--shots').map(Number);
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const file = path.resolve(__dirname, '..', 'we-can-3-explain.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 20, ...a); });
  await page.goto('file://' + file);
  // every Arabic line Hamed says, to check that none is an instruction (since 17 Dec 2026 he says only translations and explanations)
  await page.evaluate(() => { const play = VO.play.bind(VO); window.SAID = []; VO.play = (x, tok) => { if (x && x.k === 'r') SAID.push(x.t); return play(x, tok); }; });
  await page.click('#start');
  await page.waitForTimeout(200);
  const units = await page.evaluate(() => UNITS.map(u => ({ n: u.n, lessons: u.lessons.map(L => ({ id: L.id, parts: L.parts ? L.parts.length : 0 })) })));
  const seen = new Set();
  const shot = async name => { if (shots && !seen.has(name)) { seen.add(name); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, `${name}.png`) }); } };
  let scenes = 0, questions = 0, games = 0, parts = 0;
  const gameStats = {};

  // play the scenes on screen until the player is left; mode says how to answer: 'right', 'wrong', or 'first-wrong'
  // (wrong, then right when the question comes back)
  async function playOn(label, mode) {
    for (let guard = 0; guard < 500; guard++) {
      await page.waitForTimeout(60);
      const st = await page.evaluate(() => SC.name === 'player' ? { i: P.i, n: P.scenes.length, k: P.scenes[P.i].k, t: P.scenes[P.i].t, re: P.scenes[P.i].re || 0 } : { end: SC.name });
      if (st.end) return st.end;
      scenes++;
      await shot(st.k === 'q' ? (st.re ? 'qretry' : 'q' + st.t) : st.k);
      if (st.k === 'q') {
        questions++;
        await page.waitForTimeout(80);
        const bad = mode === 'wrong' || (mode === 'first-wrong' && !st.re);
        if (await page.$('.tile')) {
          // build questions: tap the tiles in the right order (tile data-i is the place in the answer)
          const n = await page.$$eval('.tile', ts => ts.length);
          const order = [...Array(n).keys()];
          if (bad) order.reverse();
          for (const i of order) await page.click(`.tile[data-i="${i}"]`);
        } else if (await page.$('.opt')) {
          const right = await page.evaluate(() => {
            // find the right option the way a careful child would: by trying the stored answer
            const s = P.scenes[P.i]; const bs = [...document.querySelectorAll('.opt')];
            const txt = b => b.textContent.trim();
            let want = null;
            if (s.t === 'p') { const w = WORDS[s.e.toLowerCase()]; return bs.findIndex(b => b.innerHTML.includes(w.p.startsWith('svg:') ? 'svg' : w.p)); }
            if (s.t === 'g') want = s.e.match(/\[([^\]]+)\]/)[1];
            if (s.t === 'l') want = s.e.match(/\[([^\]]+)\]/g).map(x => x.slice(1, -1)).join('_');
            if (s.t === 'a') want = s.ok;
            if (s.t === 't') return s.ok ? 0 : 1;
            if (s.t === 'm') { const w = WORDS[s.e.toLowerCase()]; want = w ? w.a.replace(/[\u064B-\u0652\u0670]/g, '') : null; }
            if (s.t === 'c') { const q = chantGap(s.c, s.n); want = q ? q.ans : null; }
            return want == null ? 0 : Math.max(0, bs.findIndex(b => txt(b) === want));
          });
          const opts = await page.$$('.opt');
          await opts[bad ? (right + 1) % opts.length : right].click();
        }
        await page.waitForTimeout(80);
        await page.evaluate(() => step(1));
      } else if (st.k === 'you') {
        await page.click('#said');
        await page.waitForTimeout(150);
        const still = await page.evaluate(i => SC.name === 'player' && P.i === i, st.i);
        if (still) await page.evaluate(() => step(1));
      } else {
        await page.evaluate(() => step(1));
      }
    }
    errors.push(`${label}: still in the player after 500 steps`);
    return 'player';
  }

  // the game after a part: a bot taps what a child would (one wrong tap a round with --wrong)
  async function playGame(label, bad) {
    const kind = await page.evaluate(() => SC.arg.free != null ? SC.arg.kind : SC.arg.L.parts[SC.arg.si].g);
    let shotDone = false;
    for (let guard = 0; guard < 900; guard++) {
      await page.waitForTimeout(40);
      const r = await page.evaluate(bad => {
        if (SC.name !== 'game') return { left: SC.name };
        const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
        const click = el => { el.click(); return true; };
        const b1 = q('#gstart'); if (b1) return { did: click(b1) && 'start' };
        const b2 = q('#gnext') || q('#gagain'); if (b2) return { over: true };
        window.__slip = window.__slip || new Set();
        const once = key => { if (!bad || window.__slip.has(key)) return false; window.__slip.add(key); return true; };
        // balloons, the hidden picture, what did you hear, fish
        const rnd = (q('.gdots i.cur') ? qa('.gdots i').indexOf(q('.gdots i.cur')) : 0) + ':' + (q('.mys .mp, .hear .hopt, .sky .bal') || {}).innerHTML;
        for (const [sel, wsel] of [['.bal[data-ok="1"]:not(.pop)', '.bal[data-ok="0"]:not(.fall)'], ['.mys ~ .opts .opt[data-ok="1"]:not(:disabled):not(.ok)', '.mys ~ .opts .opt[data-ok="0"]:not(:disabled)'],
          ['.hopt[data-ok="1"]:not(.ok)', '.hopt[data-ok="0"]:not(:disabled)'], ['.fish[data-ok="1"]:not(.caught)', '.fish[data-ok="0"]:not(.gone)']]) {
          const right = q(sel);
          if (!right) continue;
          const w = q(wsel);
          if (w && once(sel + rnd)) return { did: click(w) && 'wrong' };
          return { did: click(right) && 'right' };
        }
        // the rocket: the button that tells the truth
        const yes = q('#ryes');
        if (yes) { const card = q('#rcard').innerHTML; const good = q('.rbtns [data-ok="1"]'), badB = q('.rbtns [data-ok="0"]'); if (once('rk' + card)) return { did: click(badB) && 'wrong' }; return { did: click(good) && 'right' }; }
        // the train: the next word, or another one first
        const tiles = qa('.trn ~ .tiles .tile:not(.used)');
        if (tiles.length) {
          const k = qa('.wag.on').length, want = tiles.reduce((a, t) => +t.dataset.i < +a.dataset.i ? t : a);
          const w = tiles.find(t => t.textContent !== want.textContent);
          if (w && once('tr' + q('.trn').innerHTML.length + ':' + k)) return { did: click(w) && 'wrong' };
          return { did: click(want) && 'right' };
        }
        // memory: a wrong pair once, then each pair
        const cards = qa('.mem .mc');
        if (cards.length) {
          const open = cards.filter(c => c.classList.contains('open') && !c.classList.contains('done'));
          if (open.length >= 2) return { did: 'wait' };
          const closed = cards.filter(c => !c.classList.contains('open'));
          if (!closed.length) return { did: 'wait' };
          if (open.length === 1) {
            const mate = closed.find(c => c.dataset.i === open[0].dataset.i), other = closed.find(c => c.dataset.i !== open[0].dataset.i);
            if (other && once('mem')) return { did: click(other) && 'wrong' };
            return { did: mate ? click(mate) && 'right' : 'wait' };
          }
          return { did: click(closed[0]) && 'flip' };
        }
        return { did: 'wait' };
      }, bad);
      if (r.left) return { kind, left: r.left };
      if (!shotDone && r.did && r.did !== 'start' && r.did !== 'wait') { shotDone = true; await shot('game-' + kind); }
      if (r.over) {
        await shot('gameover');
        const res = await page.evaluate(() => (document.querySelector('.gbig') || {}).textContent || '');
        gameStats[kind] = (gameStats[kind] || 0) + 1;
        await page.evaluate(() => { const b = document.getElementById('gnext'); if (b) b.click(); });   // it goes on by itself too
        await page.waitForTimeout(80);
        return { kind, res, left: await page.evaluate(() => SC.name) };
      }
    }
    errors.push(`${label}: game ${kind} did not end`);
    return { kind, left: 'game' };
  }

  async function openGift(label) {
    if ((await page.evaluate(() => SC.name)) !== 'reward') { errors.push(`${label}: no gift after the game`); return; }
    await page.evaluate(() => { const g = document.getElementById('gift'); if (g && !g.hidden) g.click(); });   // it opens by itself after a while
    await page.waitForTimeout(150);
    await shot('reward');
    const ok = await page.evaluate(() => !document.getElementById('stk').hidden && !document.getElementById('rbtns').hidden);
    if (!ok) errors.push(`${label}: the gift did not open`);
  }

  // a lesson: each part in turn (scenes, game, gift), or the unit challenge
  async function playLesson(id, mode) {
    const L = await page.evaluate(id => ({ parts: LESSON[id].parts ? LESSON[id].parts.length : 0, kind: LESSON[id].kind }), id);
    if (!L.parts) {
      await page.evaluate(id => go('player', LESSON[id]), id);
      const end = await playOn(id, mode);
      if (end !== 'end') errors.push(`${id}: did not reach the end (at ${end})`);
      return;
    }
    await page.evaluate(id => go('map', LESSON[id]), id);
    await page.waitForTimeout(120);
    await shot('map');
    for (let si = 0; si < L.parts; si++) {
      parts++;
      await page.evaluate(([id, si]) => go('player', { L: LESSON[id], si }), [id, si]);
      const at = await playOn(`${id} part ${si + 1}`, mode);
      if (at === 'game') {
        games++;
        const g = await playGame(`${id} part ${si + 1}`, mode !== 'right');
        if (g.left !== 'reward') errors.push(`${id} part ${si + 1}: after the ${g.kind} game came ${g.left}`);
      } else if (at !== 'reward') errors.push(`${id} part ${si + 1}: after the scenes came ${at}`);
      await openGift(`${id} part ${si + 1}`);
    }
    const last = await page.evaluate(() => { const b = document.getElementById('rend'); if (b) b.click(); return !!b; });
    await page.waitForTimeout(120);
    const end = await page.evaluate(() => SC.name);
    if (!last || end !== 'end') errors.push(`${id}: no lesson end after its last part (at ${end})`);
    await shot('end');
    const done = await page.evaluate(id => lsOf(id).d && partsGot(LESSON[id]) === LESSON[id].parts.length, id);
    if (!done) errors.push(`${id}: not marked done`);
  }

  for (const u of units) {
    if (only.length && !only.includes(u.n)) continue;
    for (const L of u.lessons) await playLesson(L.id, wrong ? 'wrong' : 'right');
  }
  // the map of a finished lesson, the album and the games room
  const firstL = units.find(u => !only.length || only.includes(u.n)).lessons[0].id;
  await page.evaluate(id => go('map', LESSON[id]), firstL); await page.waitForTimeout(300);
  const mapOk = await page.evaluate(() => ({ rows: document.querySelectorAll('.mrow').length, path: (document.querySelector('#mpath path') || { getAttribute: () => '' }).getAttribute('d').length }));
  if (!mapOk.rows || !mapOk.path) errors.push(`map: ${JSON.stringify(mapOk)}`);
  if (shots) await page.screenshot({ path: path.join(shots, 'map-done.png'), fullPage: true });
  await page.evaluate(() => go('album')); await page.waitForTimeout(250);
  const alb = await page.evaluate(() => ({ got: document.querySelectorAll('.astk:not(.off)').length, all: document.querySelectorAll('.astk').length }));
  if (!only.length && alb.got !== alb.all) errors.push(`album: ${alb.got} of ${alb.all} stickers after every lesson`);
  if (!alb.got) errors.push('album: no stickers');
  await page.click('.astk:not(.off)'); await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'album.png'), fullPage: true });
  await page.evaluate(() => go('games')); await page.waitForTimeout(200);
  if (shots) await page.screenshot({ path: path.join(shots, 'games-room.png') });
  for (const [kind, un] of [['balloon', 2], ['mystery', 3], ['memory', 4], ['rocket', 5], ['train', 6], ['hear', 1], ['fish', 2]]) {
    await page.evaluate(([kind, un]) => { ROOM_U = un; go('games', null, false); go('game', { free: un, kind }); }, [kind, un]);
    await page.waitForTimeout(100);
    const g = await playGame(`room ${kind} unit ${un}`, false);
    if (g.left !== 'game' || !/من/.test(g.res || '')) errors.push(`room ${kind}: ${JSON.stringify(g)}`);
    await shot('room-over');
  }
  // the library pages and the memory game
  for (const [name, arg] of [['home'], ['words', 1], ['chants'], ['rules'], ['sounds'], ['memory', 1]]) {
    await page.evaluate(([n, a]) => go(n, n === 'memory' ? UNITS.find(u => u.n === a) : a), [name, arg]);
    await page.waitForTimeout(250);
    if (name === 'memory') {
      const n = await page.$$eval('.mc', x => x.length);
      for (let k = 0; k < n; k++) { await page.click(`.mc[data-k="${k}"]`).catch(() => {}); await page.waitForTimeout(80); }
    }
    if (shots) await page.screenshot({ path: path.join(shots, `lib-${name}.png`) });
  }
  // open one chant, one rule and one sound
  await page.evaluate(() => go('reader', CHANTS[0])); await page.waitForTimeout(200);
  await page.click('#rall'); await page.waitForTimeout(400);
  if (shots) await page.screenshot({ path: path.join(shots, 'lib-reader.png') });
  await page.evaluate(() => go('rules')); await page.waitForTimeout(150); await page.click('[data-r="0"]'); await page.waitForTimeout(400);
  await page.evaluate(() => go('sounds')); await page.waitForTimeout(150); await page.click('[data-r="0"]'); await page.waitForTimeout(400);

  // mistakes come back: a lesson answered wrong first, then right when each question returns
  const lid = only.length ? `u${only[0] || 1}l2` : 'u2l2';
  await page.evaluate(() => { ST.miss = {}; ST.learned = 0; ST.won = []; save(); });
  await playLesson(lid + '', 'first-wrong');
  const missed = await page.evaluate(() => Object.keys(ST.miss).length);
  const firstQs = await page.evaluate(id => LESSON[id].scenes.filter(s => s.k === 'q').length, lid);
  if (missed !== firstQs) errors.push(`mistakes list has ${missed} questions, expected ${firstQs}`);
  await page.evaluate(() => go('home', null, false)); await page.waitForTimeout(200);
  if (!(await page.$('#rev'))) errors.push('no mistakes card on the home screen');
  await shot('home-review');
  // round 1: every question right, so each comes back the next day
  await page.click('#rev'); await page.waitForTimeout(150);
  const round = await page.evaluate(() => SC.name === 'player' && P.review ? P.scenes.length : -1);   // questions only: no start card
  if (round !== Math.min(10, missed)) errors.push(`review round has ${round} questions, expected ${Math.min(10, missed)}`);
  await playOn('review 1', 'right');
  await shot('review-end');
  const waiting = await page.evaluate(() => ({ due: dueMiss().length, all: Object.keys(ST.miss).length, r1: Object.values(ST.miss).filter(m => m.r === 1).length }));
  if (waiting.r1 !== round) errors.push(`after round 1: ${waiting.r1} questions answered once, expected ${round}`);
  // the next day: the same questions are ready again; right once more and they are learned
  await page.evaluate(() => { Object.values(ST.miss).forEach(m => { if (m.due) m.due = Date.now() - 1000; }); save(); go('home', null, false); });
  await page.waitForTimeout(150);
  await page.click('#rev'); await page.waitForTimeout(150);
  await playOn('review 2', 'right');
  const after = await page.evaluate(() => ({ learned: ST.learned, left: Object.keys(ST.miss).length, won: ST.won.length }));
  if (after.learned !== round) errors.push(`after round 2: ${after.learned} learned, expected ${round}`);
  // the parents' report and its copy button
  await page.evaluate(() => { go('home', null, false); });
  await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'home.png'), fullPage: true });
  await page.click('[data-go="report"]'); await page.waitForTimeout(250);
  const rep = await page.evaluate(() => ({ boxes: document.querySelectorAll('.rep .box').length, text: reportText() }));
  if (rep.boxes < 4) errors.push(`report has ${rep.boxes} boxes`);
  if (!/الدروس المنتهية/.test(rep.text) || !/المحطات/.test(rep.text)) errors.push('report text is missing its lines');
  await page.click('#rcopy'); await page.waitForTimeout(300);
  if (shots) { await page.screenshot({ path: path.join(shots, 'report.png'), fullPage: true }); fs.writeFileSync(path.join(shots, 'report.txt'), rep.text); }
  // progress from before the stations: a finished lesson keeps its stickers
  await page.evaluate(() => { ST.ls = { u1l1: { s: 2, d: true, at: 0, t: Date.now() }, u1l2: { s: 0, d: false, at: 30 } }; migrate(); });
  const mig = await page.evaluate(() => ({ a: partsGot(LESSON.u1l1), an: LESSON.u1l1.parts.length, b: partsGot(LESSON.u1l2), bn: LESSON.u1l2.parts.filter(p => p.b < 30).length }));
  if (mig.a !== mig.an || mig.b !== mig.bn) errors.push(`old progress: ${JSON.stringify(mig)}`);
  const said = await page.evaluate(() => { const shown = new Set(Object.values(CORE).flatMap(t => pieces(t).filter(x => x.k === 'r').map(x => x.t)));
    return { n: SAID.length, bad: [...new Set(SAID.filter(t => shown.has(t) || /الْمَحَطَّةُ|اِضْغَطْ/.test(t)))] }; });
  if (!said.n) errors.push('Hamed said nothing at all');
  if (said.bad.length) errors.push('Hamed said an instruction: ' + said.bad.join(' | '));
  await browser.close();
  console.log(`${parts} stations, ${scenes} scenes, ${questions} questions, ${games} games ${JSON.stringify(gameStats)}; review: ${missed} mistakes, ${round} a round, ${after.learned} learned, ${after.left} left`);
  if (errors.length) { console.log('ERRORS:\n' + [...new Set(errors)].map(e => '  ' + e).join('\n')); process.exit(1); }
  console.log('OK: no errors');
})();
