// Plays روبو يشرح العلوم (science-3-explain.html) through in headless Chromium: every station of every lesson (its
// scenes, each question answered right, or wrong with --wrong: choices, true or false, pictures, the missing word, steps
// put in order, items sorted into two groups), each think card opened, the gift and its sticker, and each chapter
// challenge (with its «what does this term mean» questions); then one station played on its own (auto mode, only the
// questions answered), the lesson map, the album, the library (terms, tables, steps, experiments), the mistakes review (a
// lesson answered wrong first, two review rounds a day apart) and the parents' report.
// It records every line Robo says and checks that none is a verse (verses are shown, never said) and, once the voices
// are packed, that every one has a clip in science-3-explain/voices/packs.json; then it serves the folder over HTTP and
// decodes a clip from every pack. Timers run 20 times faster. Saves one screenshot of each kind of scene with --shots.
// usage: node tools/science-play.js [unit numbers...] [--shots <dir>] [--wrong]
const path = require('path');
const fs = require('fs');
const http = require('http');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
function fnv36(text) { let h = 2166136261; for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }

(async () => {
  const args = process.argv.slice(2);
  const shotsAt = args.indexOf('--shots'), shots = shotsAt >= 0 ? args[shotsAt + 1] : null;
  const wrong = args.includes('--wrong');
  const only = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--shots').map(Number);
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const file = path.join(ROOT, 'science-3-explain.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 20, ...a); });
  await page.goto('file://' + file);
  await page.evaluate(() => { const play = VO.play.bind(VO); window.SAID = []; VO.play = (x, tok) => { if (x && x.k === 'r') SAID.push(x.t); return play(x, tok); }; });
  await page.click('#start');
  await page.waitForTimeout(200);
  await page.evaluate(() => { ST.set.auto = false; save(); });
  const units = await page.evaluate(() => UNITS.map(u => ({ n: u.n, lessons: u.lessons.map(L => ({ id: L.id, parts: L.parts ? L.parts.length : 0 })) })));
  const seen = new Set();
  const shot = async name => { if (shots && !seen.has(name)) { seen.add(name); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, `${name}.png`) }); } };
  let scenes = 0, questions = 0, parts = 0, thinks = 0;

  // answer the question on screen; bad: answer it wrong
  async function answer(label, bad) {
    const st = await page.evaluate(() => ({ t: P.scenes[P.i].t }));
    if (st.t === 'o') {
      const n = await page.$$eval('.tile', ts => ts.length);
      const order = [...Array(n).keys()];
      if (bad) order.reverse();
      for (const i of order) await page.click(`.tile[data-i="${i}"]`);
      return;
    }
    if (st.t === 's') {
      for (let k = 0; k < 40; k++) {
        const gi = await page.evaluate(() => { const c = document.querySelector('#sn .chipbig'); if (!c) return -1; const s = P.scenes[P.i], t = c.textContent.trim(); return s.g.findIndex(g => g.i.some(x => plain(x) === t)); });
        if (gi < 0) break;
        await page.click(`.bin[data-g="${bad ? 1 - gi : gi}"]`);
        await page.waitForTimeout(30);
      }
      return;
    }
    const right = await page.evaluate(() => {
      const s = P.scenes[P.i], bs = [...document.querySelectorAll('.opt')], txt = b => b.textContent.trim();
      if (s.t === 't') return s.ok ? 0 : 1;
      // a drawn picture comes back from innerHTML written the browser's way, so compare it parsed the same way
      if (s.t === 'p') { const d = document.createElement('div'); d.innerHTML = pic(s.ok); return bs.findIndex(b => b.innerHTML === d.innerHTML); }
      let want = null;
      if (s.t === 'c') want = plain(s.ok);
      if (s.t === 'g') want = plain(s.e.match(/\[([^\]]+)\]/)[1]);
      if (s.t === 'm') { const x = termOf(s.e); want = x ? plain(x.a) : null; }
      return bs.findIndex(b => txt(b) === want);
    });
    if (right < 0) { errors.push(`${label}: the right answer is not among the choices`); return; }
    const opts = await page.$$('.opt');
    await opts[bad ? (right + 1) % opts.length : right].click();
  }

  // play the scenes on screen until the player is left; mode: 'right', 'wrong', or 'first-wrong' (wrong, then right
  // when the question comes back)
  async function playOn(label, mode) {
    for (let guard = 0; guard < 600; guard++) {
      await page.waitForTimeout(50);
      const st = await page.evaluate(() => SC.name === 'player' ? { i: P.i, k: P.scenes[P.i].k, t: P.scenes[P.i].t, re: P.scenes[P.i].re || 0 } : { end: SC.name });
      if (st.end) return st.end;
      scenes++;
      await shot(st.k === 'q' ? (st.re ? 'qretry' : 'q' + st.t) : st.k);
      if (st.k === 'q') {
        questions++;
        await page.waitForTimeout(40);
        await answer(label, mode === 'wrong' || (mode === 'first-wrong' && !st.re));
        await page.waitForTimeout(60);
        const fb = await page.evaluate(() => { const f = document.getElementById('fb'); return f ? f.className : ''; });
        if (!/ok|no/.test(fb)) errors.push(`${label}: no result shown after answering a ${st.t} question`);
        await shot('a' + st.t);
      } else if (st.k === 'think') {
        thinks++;
        await page.click('#tshow');
        await page.waitForTimeout(40);
        if (await page.evaluate(() => document.getElementById('ta').hidden)) errors.push(`${label}: the think card did not show its answer`);
      }
      // let the scene say everything it says before going on
      await page.waitForFunction(() => SC.name !== 'player' || P.ran === P.tok, null, { timeout: 15000, polling: 30 }).catch(() => errors.push(`${label}: a ${st.k} scene never finished`));
      await page.evaluate(() => step(1));
    }
    errors.push(`${label}: still in the player after 600 steps`);
    return 'player';
  }

  async function openGift(label) {
    if ((await page.evaluate(() => SC.name)) !== 'reward') { errors.push(`${label}: no gift after the station`); return; }
    await page.waitForTimeout(150);   // it opens by itself
    await shot('reward');
    const ok = await page.evaluate(() => !document.getElementById('stk').hidden && !document.getElementById('rbtns').hidden);
    if (!ok) errors.push(`${label}: the gift did not open`);
  }

  async function playLesson(id, mode) {
    const L = await page.evaluate(id => ({ parts: LESSON[id].parts ? LESSON[id].parts.length : 0, kind: LESSON[id].kind }), id);
    if (!L.parts) {   // the chapter challenge
      await page.evaluate(id => go('player', LESSON[id]), id);
      const n = await page.evaluate(() => P.scenes.length), qm = await page.evaluate(() => P.scenes.filter(s => s.t === 'm').length);
      if (n !== 12 || qm !== 3) errors.push(`${id}: the challenge has ${n} questions, ${qm} on terms`);
      const end = await playOn(id, mode);
      if (end !== 'end') errors.push(`${id}: did not reach the end (at ${end})`);
      await shot('end-quiz');
      return;
    }
    await page.evaluate(id => go('map', LESSON[id]), id);
    await page.waitForTimeout(100);
    await shot('map');
    for (let si = 0; si < L.parts; si++) {
      parts++;
      await page.evaluate(([id, si]) => go('player', { L: LESSON[id], si }), [id, si]);
      const at = await playOn(`${id} part ${si + 1}`, mode);
      if (at !== 'reward') errors.push(`${id} part ${si + 1}: after the scenes came ${at}`);
      await openGift(`${id} part ${si + 1}`);
    }
    const last = await page.evaluate(() => { const b = document.getElementById('rend'); if (b) b.click(); return !!b; });
    await page.waitForTimeout(100);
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

  // one station in auto mode: it goes on by itself; only the questions are answered
  await page.evaluate(() => { ST.set.auto = true; save(); const L = LESSON.u1l1; go('player', { L, si: 0 }); });
  for (let k = 0; k < 400; k++) {
    await page.waitForTimeout(40);
    const st = await page.evaluate(() => SC.name === 'player' ? { k: P.scenes[P.i].k, open: !!document.querySelector('.opt:not(.dim):not(.ok):not(.no), .tile:not(.used), #sn .chipbig') } : { end: SC.name });
    if (st.end) { if (st.end !== 'reward') errors.push(`auto: the station ended at ${st.end}`); break; }
    if (st.k === 'q' && st.open) await answer('auto', false);
  }
  if ((await page.evaluate(() => SC.name)) !== 'reward') errors.push('auto: the station did not end by itself');
  await page.evaluate(() => { ST.set.auto = false; save(); });

  // the map of a finished lesson, and the album
  const firstL = units.find(u => !only.length || only.includes(u.n)).lessons[0].id;
  await page.evaluate(id => go('map', LESSON[id]), firstL); await page.waitForTimeout(300);
  const mapOk = await page.evaluate(() => ({ rows: document.querySelectorAll('.mrow').length, path: (document.querySelector('#mpath path') || { getAttribute: () => '' }).getAttribute('d').length }));
  if (!mapOk.rows || !mapOk.path) errors.push(`map: ${JSON.stringify(mapOk)}`);
  if (shots) await page.screenshot({ path: path.join(shots, 'map-done.png'), fullPage: true });
  await page.evaluate(() => go('album')); await page.waitForTimeout(250);
  const alb = await page.evaluate(() => ({ got: document.querySelectorAll('.astk:not(.off)').length, all: document.querySelectorAll('.astk').length }));
  if (!only.length && alb.got !== alb.all) errors.push(`album: ${alb.got} of ${alb.all} stickers after every lesson`);
  if (!alb.got) errors.push('album: no stickers');
  if (!wrong && !(await page.evaluate(() => document.querySelectorAll('.astk.gold').length))) errors.push('album: no gold sticker after a run with every answer right');
  await page.click('.astk:not(.off)'); await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'album.png'), fullPage: true });
  // the library: every page, and one of each kind opened
  for (const name of ['home', 'terms', 'tables', 'steps', 'exps']) {
    await page.evaluate(n => go(n), name);
    await page.waitForTimeout(200);
    if (shots) await page.screenshot({ path: path.join(shots, `lib-${name}.png`), fullPage: name !== 'home' });
    if (name === 'terms') { await page.click('.wt'); await page.waitForTimeout(100); const tabs = await page.$$('[data-t]'); if (tabs.length < 7) errors.push(`terms: ${tabs.length} tabs`); await tabs[tabs.length - 1].click(); await page.waitForTimeout(100); }
    if (['tables', 'steps', 'exps'].includes(name)) {
      const n = await page.$$eval('[data-r]', x => x.length);
      if (!n) errors.push(`library ${name}: empty`);
      await page.click('[data-r="0"]'); await page.waitForTimeout(300);
      if (shots) await page.screenshot({ path: path.join(shots, `lib-${name}-open.png`) });
      if (!(await page.$('#stage .card'))) errors.push(`library ${name}: the first one did not open`);
      await page.click('#lb'); await page.waitForTimeout(100);
    }
  }

  // mistakes come back: a lesson answered wrong first, then right when each question returns
  const lid = only.length ? `u${only[0] || 1}l2` : 'u3l2';
  await page.evaluate(() => { ST.miss = {}; ST.learned = 0; ST.won = []; save(); });
  await playLesson(lid, 'first-wrong');
  const missed = await page.evaluate(() => Object.keys(ST.miss).length);
  const firstQs = await page.evaluate(id => new Set(LESSON[id].scenes.filter(s => s.k === 'q').map(qkey)).size, lid);
  if (missed !== firstQs) errors.push(`mistakes list has ${missed} questions, expected ${firstQs}`);
  await page.evaluate(() => go('home', null, false)); await page.waitForTimeout(200);
  if (!(await page.$('#rev'))) errors.push('no mistakes card on the home screen');
  await shot('home-review');
  await page.click('#rev'); await page.waitForTimeout(150);
  const round = await page.evaluate(() => SC.name === 'player' && P.review ? P.scenes.length : -1);
  if (round !== Math.min(10, missed)) errors.push(`review round has ${round} questions, expected ${Math.min(10, missed)}`);
  await playOn('review 1', 'right');
  await shot('review-end');
  const waiting = await page.evaluate(() => Object.values(ST.miss).filter(m => m.r === 1).length);
  if (waiting !== round) errors.push(`after round 1: ${waiting} questions answered once, expected ${round}`);
  await page.evaluate(() => { Object.values(ST.miss).forEach(m => { if (m.due) m.due = Date.now() - 1000; }); save(); go('home', null, false); });
  await page.waitForTimeout(150);
  await page.click('#rev'); await page.waitForTimeout(150);
  await playOn('review 2', 'right');
  const after = await page.evaluate(() => ({ learned: ST.learned, left: Object.keys(ST.miss).length }));
  if (after.learned !== round) errors.push(`after round 2: ${after.learned} learned, expected ${round}`);
  // the parents' report and its copy button
  await page.evaluate(() => go('home', null, false)); await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'home.png'), fullPage: true });
  await page.click('[data-go="report"]'); await page.waitForTimeout(250);
  const rep = await page.evaluate(() => ({ boxes: document.querySelectorAll('.rep .box').length, text: reportText() }));
  if (rep.boxes < 4) errors.push(`report has ${rep.boxes} boxes`);
  if (!/الدروس المنتهية/.test(rep.text) || !/المحطات/.test(rep.text)) errors.push('report text is missing its lines');
  await page.click('#rcopy'); await page.waitForTimeout(300);
  if (shots) { await page.screenshot({ path: path.join(shots, 'report.png'), fullPage: true }); fs.writeFileSync(path.join(shots, 'report.txt'), rep.text); }

  // what Robo said: never a verse; every line has a clip once the voices are packed
  const said = await page.evaluate(() => {
    const verses = new Set(); UNITS.forEach(u => u.lessons.forEach(L => L.scenes.forEach(s => { if (s.k === 'v') verses.add(s.a); })));
    return { all: [...new Set(SAID)], verses: SAID.filter(t => verses.has(t) || /﴿|﴾/.test(t)) };
  });
  if (!said.all.length) errors.push('Robo said nothing at all');
  if (said.verses.length) errors.push('a verse was said: ' + said.verses[0]);
  const pj = path.join(ROOT, 'science-3-explain/voices/packs.json');
  let idx = null;
  try { idx = JSON.parse(fs.readFileSync(pj, 'utf8')); } catch (e) { errors.push('the voices are not packed yet (science-3-explain/voices/packs.json)'); }
  if (idx) {
    const none = said.all.filter(t => !idx.c['r' + fnv36(t.trim())]);
    if (none.length) errors.push(`${none.length} lines Robo says have no clip, e.g. ${none[0]}`);
    if (!idx.done) errors.push('packs.json is not done: some lines are not recorded');
  }
  await browser.close();

  // over HTTP, as on GitHub Pages: the page finds packs.json and decodes a clip from every pack
  let decoded = 0;
  if (idx) {
    const types = { '.html': 'text/html', '.json': 'application/json', '.mp3': 'audio/mpeg' };
    const server = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const b2 = await chromium.launch();
    const p2 = await b2.newPage();
    p2.on('pageerror', e => errors.push('http: ' + e.message));
    await p2.goto(`http://127.0.0.1:${server.address().port}/science-3-explain.html`);
    await p2.click('#start');
    const res = await p2.evaluate(async () => {
      await VO.ready;
      if (!VO.idx) return { err: 'no packs.json' };
      const first = {};
      Object.entries(VO.idx.c).forEach(([k, e]) => { if (!(e[0] in first)) first[e[0]] = k; });
      const out = [];
      for (const [name, k] of Object.entries(first)) { const b = await VO.clip(k); out.push([name, b ? b.duration : 0]); }
      return { packs: Object.keys(VO.idx.packs).length, out };
    });
    await b2.close(); server.close();
    if (res.err) errors.push('http: ' + res.err);
    else {
      const bad = res.out.filter(([, d]) => !(d > 0.3));
      decoded = res.out.length - bad.length;
      if (bad.length) errors.push(`http: ${bad.length} packs whose first clip did not decode: ${bad.map(x => x[0]).join(', ')}`);
      if (res.out.length !== res.packs) errors.push(`http: ${res.out.length} packs with clips, ${res.packs} listed`);
    }
  }
  console.log(`${parts} stations, ${scenes} scenes, ${questions} questions, ${thinks} think cards; Robo said ${said.all.length} lines; ` +
              `review: ${missed} mistakes, ${round} a round, ${after.learned} learned; ${decoded} packs decoded over HTTP`);
  if (errors.length) { console.log('ERRORS:\n' + [...new Set(errors)].map(e => '  ' + e).join('\n')); process.exit(1); }
  console.log('OK: no errors');
})();
