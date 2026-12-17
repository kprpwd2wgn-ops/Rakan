// Plays روبو يشرح We Can! 3 (we-can-3-explain.html) through in headless Chromium: every lesson of every unit,
// answering each question (right, or wrong with --wrong), then the memory game, the word book, the poems, the
// rules and the sounds pages. Timers run 20 times faster. Saves one screenshot of each kind of scene.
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
  let scenes = 0, questions = 0;
  for (const u of units) {
    if (only.length && !only.includes(u.n)) continue;
    for (const id of u.lessons) {
      await page.evaluate(id => go('player', LESSON[id]), id);
      for (let guard = 0; guard < 400; guard++) {
        await page.waitForTimeout(60);
        const st = await page.evaluate(() => SC.name === 'player' ? { i: P.i, n: P.scenes.length, k: P.scenes[P.i].k, t: P.scenes[P.i].t } : { end: SC.name });
        if (st.end) break;
        scenes++;
        const kind = st.k === 'q' ? 'q' + st.t : st.k;
        if (shots && !seen.has(kind)) { seen.add(kind); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, `${kind}.png`) }); }
        if (st.k === 'q') {
          questions++;
          await page.waitForTimeout(80);
          if (await page.$('.tile')) {
            // build questions: tap the tiles in the right order (tile data-i is the place in the answer)
            const n = await page.$$eval('.tile', ts => ts.length);
            const order = [...Array(n).keys()];
            if (wrong) order.reverse();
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
              return want == null ? 0 : Math.max(0, bs.findIndex(b => txt(b) === want));
            });
            const opts = await page.$$('.opt');
            const k = wrong ? (right + 1) % opts.length : right;
            await opts[k].click();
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
      if (end !== 'end') errors.push(`${id}: did not reach the end (at ${end})`);
      if (shots && !seen.has('end')) { seen.add('end'); await page.screenshot({ path: path.join(shots, 'end.png') }); }
    }
  }
  // the library pages and the memory game
  for (const [name, arg] of [['home'], ['words', 1], ['chants'], ['rules'], ['sounds'], ['memory', 1]]) {
    await page.evaluate(([n, a]) => go(n, n === 'memory' ? UNITS.find(u => u.n === a) : a), [name, arg]);
    await page.waitForTimeout(250);
    if (name === 'memory') {
      // open every pair
      const pairs = await page.evaluate(() => { const m = {}; document.querySelectorAll('.mc').forEach((el, k) => { const t = el.querySelector('.f').innerHTML; }); return null; });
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
  await browser.close();
  console.log(`${scenes} scenes, ${questions} questions`);
  if (errors.length) { console.log('ERRORS:\n' + [...new Set(errors)].map(e => '  ' + e).join('\n')); process.exit(1); }
  console.log('OK: no errors');
})();
