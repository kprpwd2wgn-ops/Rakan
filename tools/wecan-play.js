// Plays روبو يشرح We Can! 3 (we-can-3-explain.html) through in headless Chromium: every lesson of every unit,
// answering each question (right, or wrong with --wrong), then the memory game, the word book, the poems, the
// rules and the sounds pages, then the mistakes review (a lesson answered wrong first, two review rounds a day
// apart) and the parents' report. Timers run 20 times faster. Saves one screenshot of each kind of scene.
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
  await page.click('#start');
  await page.waitForTimeout(200);
  const units = await page.evaluate(() => UNITS.map(u => ({ n: u.n, lessons: u.lessons.map(L => L.id) })));
  const seen = new Set();
  const shot = async name => { if (shots && !seen.has(name)) { seen.add(name); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, `${name}.png`) }); } };
  let scenes = 0, questions = 0;

  // play the lesson on screen to its end; mode says how to answer: 'right', 'wrong', or 'first-wrong' (wrong, then
  // right when the question comes back)
  async function playOn(label, mode) {
    for (let guard = 0; guard < 500; guard++) {
      await page.waitForTimeout(60);
      const st = await page.evaluate(() => SC.name === 'player' ? { i: P.i, n: P.scenes.length, k: P.scenes[P.i].k, t: P.scenes[P.i].t, re: P.scenes[P.i].re || 0 } : { end: SC.name });
      if (st.end) break;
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
    const end = await page.evaluate(() => SC.name);
    if (end !== 'end') errors.push(`${label}: did not reach the end (at ${end})`);
    await shot('end');
  }

  for (const u of units) {
    if (only.length && !only.includes(u.n)) continue;
    for (const id of u.lessons) {
      await page.evaluate(id => go('player', LESSON[id]), id);
      await playOn(id, wrong ? 'wrong' : 'right');
    }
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
  await page.evaluate(id => go('player', LESSON[id]), lid);
  const before = await page.evaluate(() => P.scenes.length);
  await playOn(lid + ' (wrong first)', 'first-wrong');
  const missed = await page.evaluate(() => Object.keys(ST.miss).length);
  const firstQs = await page.evaluate(id => LESSON[id].scenes.filter(s => s.k === 'q').length, lid);
  if (missed !== firstQs) errors.push(`mistakes list has ${missed} questions, expected ${firstQs}`);
  await page.evaluate(() => go('home', null, false)); await page.waitForTimeout(200);
  if (!(await page.$('#rev'))) errors.push('no mistakes card on the home screen');
  await shot('home-review');
  // round 1: every question right, so each comes back the next day
  await page.click('#rev'); await page.waitForTimeout(150);
  const round = await page.evaluate(() => SC.name === 'player' && P.review ? P.scenes.length - 1 : -1);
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
  await page.click('[data-go="report"]'); await page.waitForTimeout(250);
  const rep = await page.evaluate(() => ({ boxes: document.querySelectorAll('.rep .box').length, text: reportText() }));
  if (rep.boxes < 4) errors.push(`report has ${rep.boxes} boxes`);
  if (!/الدروس المنتهية/.test(rep.text)) errors.push('report text is missing its lines');
  await page.click('#rcopy'); await page.waitForTimeout(300);
  if (shots) { await page.screenshot({ path: path.join(shots, 'report.png'), fullPage: true }); fs.writeFileSync(path.join(shots, 'report.txt'), rep.text); }
  await browser.close();
  console.log(`${scenes} scenes, ${questions} questions; review: ${missed} mistakes, ${round} a round, ${after.learned} learned, ${after.left} left`);
  if (errors.length) { console.log('ERRORS:\n' + [...new Set(errors)].map(e => '  ' + e).join('\n')); process.exit(1); }
  console.log('OK: no errors');
})();
