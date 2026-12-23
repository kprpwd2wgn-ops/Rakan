// «اقرأ مع سارا ورايان»: today's practice played through in a browser with a faked clock. Five days of the first story
// (every step of every day: the secret, the word cards, the story day's tasks, the sentences or the sentence secret, the
// speed challenge, then the end of the day), a reload in the middle of a step, the next story, a secret failed twice that
// comes back, a skipped story step that repeats its day, the parents' log, and what comes after the six stories: a story
// Claude writes (with a stand-in Claude), or the six again where there is no Claude. Also the certificate after the show
// day, the journey map (its stations, the pin walking on, a finished station opening its certificate) and the Arabic of a
// word, hidden until the word is tapped (word cards, the word sheet, a secret's words). Speech is a stand-in that ends at
// once, and the reading timer is moved on by hand.
// usage: python3 src/build.py read && node tools/read-plan-check.js
const os = require('os'), path = require('path');
const { chromium } = require('playwright');
const FILE = 'file://' + path.resolve(__dirname, '..', 'read-with-sara-brian.html');
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const errs = [];

// speech ends at once (lines in order, then onDone), and performance.now can be moved on for the timers
const STUB = () => {
  window.__said = [];
  let cur = null;
  RS.sp.can = () => true;
  RS.sp.play = (lines, cb) => {
    window.__said.push(lines.map(l => l.who + ':' + l.text));
    if (cur) { const c = cur; cur = null; c.dead = true; if (c.cb.onDone) try { c.cb.onDone('replaced'); } catch (e) { } }
    const me = cur = { cb: cb || {}, dead: false }; let i = 0;
    const next = () => {
      if (me.dead) return;
      if (i >= lines.length) { if (cur === me) cur = null; me.dead = true; if (me.cb.onDone) me.cb.onDone('completed'); return; }
      if (me.cb.onLine) me.cb.onLine(i); i++; setTimeout(next, 4);
    };
    setTimeout(next, 4);
  };
  RS.sp.stop = () => { const c = cur; cur = null; if (c) { c.dead = true; if (c.cb.onDone) try { c.cb.onDone('stopped'); } catch (e) { } } };
  const real = performance.now.bind(performance); let off = 0;
  performance.now = () => real() + off; window.__skip = ms => { off += ms; };
};

(async () => {
  const browser = await chromium.launch();
  async function open(init) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    if (init) await ctx.addInitScript(init.fn, init.arg);
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    return pg;
  }
  const pg = await open();
  const shot = n => pg.screenshot({ path: path.join(os.tmpdir(), 'read-plan-' + n + '.png') });
  const ev = (f, a) => pg.evaluate(f, a);
  const waitFor = async (f, a, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(f, a)) return true; await pg.waitForTimeout(40); } return false; };
  const celeUp = () => ev(() => !document.querySelector('#cele').hidden);
  async function closeCele(expect, what) {
    const up = await waitFor(() => !document.querySelector('#cele').hidden);
    const lab = up ? (await pg.textContent('#ceOk')).trim() : '(no celebration)';
    if (expect) ok(expect.test(lab), (what || 'celebration') + ': button "' + lab + '"');
    if (up) { await pg.click('#ceOk'); await pg.waitForTimeout(300); }
    return lab;
  }
  async function day(n) { // the morning of day n: a new date, the page opened afresh
    await pg.clock.setFixedTime(new Date(2027, 0, n, 9, 0, 0));
    if (/^file/.test(pg.url())) await moves(pg);
    await pg.goto('about:blank'); await pg.goto(FILE + '#home'); await pg.waitForTimeout(600);
    await ev(STUB);
  }
  // whatever is saved must pass a move to another address unchanged (src/read/js/move.js knows every part of it)
  let moved = 0; const lost = new Set();
  const moves = async p => { moved++; (await p.evaluate(() => { const n = RS.move.clean({ p: RS.P }).p, L = []; const go = (a, b, at) => { if (RS.move.same(a, b)) return; if (a && b && typeof a === 'object' && typeof b === 'object') new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => go(a[k], b[k], at + '.' + k)); else L.push(at + ': ' + JSON.stringify(a) + ' → ' + JSON.stringify(b)); }; go(JSON.parse(JSON.stringify(RS.P)), n, 'P'); return L; })).forEach(x => lost.add(x)); };
  const go = () => ev(() => JSON.parse(JSON.stringify(RS.P.go)));

  // ---- the steps ----
  async function doSecret(pass) {
    for (let q = 0; q < 4; q++) {
      await pg.waitForSelector('#quizBox [data-qs]');
      await ev(() => { window.__said = []; });
      await pg.click('#quizBox [data-qs]'); await pg.waitForTimeout(80);
      const w = await ev(() => { const s = window.__said.flat().pop(); return s ? s.slice(s.indexOf(':') + 1) : ''; });
      if (!pass && q < 2) { await ev(t => { const b = [...document.querySelectorAll('.qopt')].find(x => x.dataset.o !== t); b.click(); }, w); await pg.waitForTimeout(80); }
      await ev(t => [...document.querySelectorAll('.qopt')].find(x => x.dataset.o === t).click(), w);
      await pg.waitForTimeout(1000);
    }
  }
  async function doWords() {
    let n = 0;
    while (n < 12 && await pg.$('#fcFlip')) { await pg.click('#fcFlip'); await pg.click('#fcYes'); await pg.waitForTimeout(60); n++; }
    return n;
  }
  async function readLines() { // tap "I read it" / "Done" / "Next line" until the reading ends
    for (let i = 0; i < 300; i++) {
      if (await celeUp() || await pg.$('#ctl [data-c=clap3]')) return true;
      const b = await pg.$('#ctl [data-c=next]'); if (b) await b.click().catch(() => { });
      await pg.waitForTimeout(30);
    }
    return false;
  }
  async function timerRun() {
    await pg.click('#ctl [data-c=tstart]'); await pg.waitForTimeout(120);
    await ev(() => window.__skip(150000));
    await pg.click('#ctl [data-c=tstop]'); await pg.waitForTimeout(250);
  }
  async function doSent() {
    const g = await go();
    if (await pg.isVisible('#bld')) {
      for (let k = 0; k < 4; k++) {
        const n = await pg.$$eval('#bPoolEl [data-in]', b => b.length);
        for (let i = 0; i < n; i++) await pg.click('#bPoolEl [data-in="' + i + '"]');
        await pg.click('#bCheck'); await pg.waitForTimeout(250);
        if (await celeUp()) return 'build';
        await pg.click('#bNext'); await pg.waitForTimeout(120);
      }
      return 'build?';
    }
    const ans = await ev(id => RS.tips.find(t => t.id === id).q.map(q => q[0]), g.tip);
    for (const a of ans) { await ev(a => [...document.querySelectorAll('.which button')].find(x => x.dataset.wo === a).click(), a); await pg.waitForTimeout(1000); }
    return 'tip';
  }
  async function doSpeed() {
    await pg.click('#drStart'); await pg.waitForTimeout(100);
    for (let i = 0; i < 80 && !(await celeUp()); i++) {
      const m = /(\d+) of (\d+)/.exec(await pg.textContent('#drCount') || '');
      if (m && +m[1] === +m[2]) await ev(() => window.__skip(90000));
      await pg.click('#drCard'); await pg.waitForTimeout(30);
    }
  }
  const stepName = () => pg.textContent('#goName');
  // the journey map: each station's kind, the stones done, the one glowing today, where the pin stands and the saved spot
  const jm = () => ev(() => {
    const me = document.querySelector('#jme'), r = me && me.getBoundingClientRect(), t = document.querySelector('#jmap .today');
    const at = [...document.querySelectorAll('#jmap [data-j], #jmap .jstart')].map(b => { const q = b.getBoundingClientRect(); return { j: b.dataset.j || 'start', x: q.left + q.width / 2 }; });
    const near = r ? at.reduce((m, a) => Math.abs(a.x - (r.left + r.width / 2)) < Math.abs(m.x - (r.left + r.width / 2)) ? a : m, { x: 1e9 }).j : '';
    return { st: [...document.querySelectorAll('#jmap .jst')].map(b => (b.className.match(/k-\w+/) || [''])[0]), ok: document.querySelectorAll('#jmap .jstone.ok').length,
      today: t ? t.dataset.j : '', pin: near, jm: RS.P.go.jm, medals: document.querySelectorAll('#jmap .jmd').length };
  });
  const ARAB = /[\u0600-\u06FF]/;

  // ================= day 1: a new profile =================
  await day(1);
  let g = await go();
  ok(g && g.sid === 'ball' && g.sd === 1, 'a new profile starts with "A New Ball", day 1 of 5: ' + JSON.stringify(g && { sid: g.sid, sd: g.sd }));
  ok(/Day 1 of 5/.test(await pg.textContent('#goHead')) && /Start today's practice/.test(await pg.textContent('#startToday')), 'home shows day 1 and the start button');
  ok((await pg.$$('#planList .pl')).length === 5, 'five steps on the home page');
  let J = await jm();
  ok(J.st.join(',') === 'k-now,k-soon,k-soon,k-soon,k-soon,k-soon,k-more' && J.ok === 0 && J.today === 's1' && J.pin === 'start' && J.jm === 0 && J.medals === 0,
    'journey map, day 1: this story now, five to come, the first stone glows: ' + JSON.stringify(J));
  await pg.locator('#jmap').scrollIntoViewIfNeeded(); await shot('01b-journey-start'); await ev(() => window.scrollTo(0, 0));
  await shot('01-home');
  await pg.click('#startToday'); await pg.waitForTimeout(400);
  ok(await pg.isVisible('#gobar') && !(await pg.isVisible('.tabs')) && /Step 1 of 5/.test(await stepName()), 'the session bar replaces the tabs: ' + await stepName());
  ok(/Skip/.test(await pg.textContent('#goNext')), 'before the step is done, the bar offers only Skip');
  ok(!(await pg.isVisible('#secBody [data-back]')), 'no way back to the secrets list during the step');
  ok((await pg.$$('#secBody .wa')).length === 0, 'secret: no Arabic on the words before a tap');
  const sw = await pg.$('#secBody [data-w]'); await sw.click(); await pg.waitForTimeout(100);
  const swa = await sw.evaluate(b => { const a = b.querySelector('.wa'); return a ? b.dataset.w + ' = ' + a.textContent : ''; });
  ok(ARAB.test(swa) && (await pg.$$('#secBody .wa')).length === 1, 'secret: a tapped word shows its Arabic: ' + swa);
  await shot('01c-secret-arabic');
  await doSecret(true);
  await shot('02-secret-done');
  await closeCele(/Next: Word cards/, 'day 1 secret');
  ok(/Step 2 of 5/.test(await stepName()) && await pg.isVisible('#fcBox'), 'step 2 opens: the word cards');
  ok(await pg.$eval('#fcAr', e => e.hidden) && await pg.isVisible('#fcArH'), 'word card: the Arabic is hidden, with "Tap the word to see it in Arabic."');
  await pg.click('#fcBox [data-fcw]'); await pg.waitForTimeout(100);
  const fca = (await pg.textContent('#fcAr')).trim();
  ok(await pg.isVisible('#fcAr') && ARAB.test(fca) && !(await pg.$('#fcArH')), 'word card: tapping the word shows its Arabic: ' + (await pg.textContent('#fcBox .fw')).trim() + ' = ' + fca);
  await shot('02b-card-arabic');
  await pg.click('#fcFlip'); await pg.click('#fcYes'); await pg.waitForTimeout(80);
  ok(await pg.$eval('#fcAr', e => e.hidden) && await pg.isVisible('#fcArH'), 'the next card hides its Arabic again');
  const nw = 1 + await doWords();
  ok(nw === 6, 'day 1 word cards are the story\'s 6 words: ' + nw);
  await closeCele(/Next: Story/, 'word cards');
  ok(/Day 1 of 5/.test(await pg.textContent('.gotag')) && (await pg.$$eval('.gotasks button', b => b.map(x => x.textContent))).join('|') === '1. Listen|2. Echo', 'story day 1: Listen, then Echo');
  ok(!(await pg.isVisible('#sqw')), 'questions are hidden on day 1');
  await ev(() => [...document.querySelectorAll('.rlines .w')].find(w => /^ball\b/i.test(w.textContent.trim())).click()); await pg.waitForTimeout(150);
  const sha = (await pg.textContent('#shAr')).trim();
  ok(await pg.isVisible('#sheet') && await pg.isVisible('#shAr') && ARAB.test(sha), 'story: a tapped word opens its sheet with the Arabic: ball = ' + sha);
  await shot('02c-sheet-arabic');
  await pg.click('#shX'); await pg.waitForTimeout(100);
  await pg.click('#ctl [data-c=play]');
  await closeCele(/Yay/, 'after Listen');
  ok(/Echo/.test(await pg.textContent('.gotasks button.on')), 'Echo is next');
  await pg.click('#ctl [data-c=start]'); await readLines();
  await closeCele(/Next: Sentences/, 'after Echo (story step done)');
  ok(await pg.isVisible('#bld') && !(await pg.isVisible('#tipsSec')) && !(await pg.$('#bStory')), 'day 1 sentences: the builder only, with the story\'s sentences');
  ok(/Sentence 1 of 2/.test(await pg.textContent('#bld')), 'two sentences to build on day 1');
  ok(await doSent() === 'build', 'built both sentences');
  await closeCele(/Next: Speed challenge/, 'sentences');
  ok(await pg.isVisible('#drCard') && !(await pg.isVisible('[data-dback]')), 'the speed challenge opens, with no way back to the list');
  await doSpeed();
  await closeCele(/Finish/, 'speed (last step)');
  await waitFor(() => /All done for today/.test(document.querySelector('#ceT').textContent));
  ok(/All done for today/.test(await pg.textContent('#ceT')) && /Tomorrow: day 2 of 5, Take turns/.test(await pg.textContent('#ceP')), 'end of day 1: ' + (await pg.textContent('#ceP')));
  ok(await ev(() => window.__said.flat().some(s => /All done for today!/.test(s))), '"All done for today!" is said');
  await shot('03-day-done');
  J = await jm();
  ok(J.pin === 'start' && J.jm === 1, 'while the celebration is up the pin waits at the start (the new spot is saved): ' + JSON.stringify(J));
  await closeCele(/Yay/, 'end of day');
  await pg.waitForTimeout(1900);
  J = await jm();
  ok(J.ok === 1 && J.today === '' && J.jm === 1 && J.pin === 's1', 'journey map after day 1: one stone done, the pin walked to it: ' + JSON.stringify(J));
  ok(/All done for today/.test(await pg.textContent('#startToday')) && await pg.isVisible('.godone') && await pg.isVisible('.tabs') && !(await pg.isVisible('#gobar')), 'home: done for today, tabs back');
  ok((await pg.$$('#planList .pl.done')).length === 5, 'all five steps marked done');
  await shot('04-home-done');
  // the same day again: the plan does not move on
  await day(1);
  g = await go();
  ok(g.sd === 1 && g.fin === g.d && /All done/.test(await pg.textContent('#startToday')), 'opened again the same day: still day 1, done');

  // ================= day 2: take turns, a secret failed twice =================
  await day(2); g = await go();
  ok(g.sd === 2 && /Day 2 of 5/.test(await pg.textContent('#goHead')), 'next day: day 2 of 5');
  const sec2 = g.sec;
  await pg.click('#startToday'); await pg.waitForTimeout(400);
  await doSecret(false);
  ok(/Try again to learn/.test(await pg.textContent('#quizBox')) && !(await celeUp()), 'first failed try: not done yet, try again');
  await pg.click('#quizBox [data-again]'); await pg.waitForTimeout(300);
  await doSecret(false);
  ok(/again tomorrow/.test(await pg.textContent('#ceP')), 'second failed try: the step ends, the secret comes back tomorrow');
  await closeCele(/Next: Word cards/, 'failed secret');
  ok(await doWords() === 6, 'day 2: six word cards');
  await closeCele(/Next: Story/);
  ok((await pg.$$eval('.gotasks button', b => b.map(x => x.textContent))).join('|') === '1. You are Ryan|2. You are Sara', 'story day 2: Ryan, then Sara');
  ok(!(await pg.$('#ctl [data-c=role-sara]')), 'no role picker: today\'s role is set');
  await pg.click('#ctl [data-c=start]'); await pg.waitForTimeout(200);
  ok(/You \(Ryan\)/.test(await pg.textContent('.rlines')), 'he reads Ryan\'s lines');
  await readLines(); await closeCele(/Yay/, 'after Ryan\'s part');
  await pg.click('#ctl [data-c=start]'); await pg.waitForTimeout(200);
  ok(/You \(Sara\)/.test(await pg.textContent('.rlines')), 'then Sara\'s lines');
  await readLines(); await closeCele(/Next: Sentence secret/, 'after Sara\'s part');
  ok(!(await pg.isVisible('#bld')) && (await pg.$$('#tips .tipc')).length === 1, 'day 2 sentences: one sentence secret only');
  ok(await doSent() === 'tip', 'answered the sentence secret');
  await closeCele(/Next: Speed challenge/);
  await doSpeed(); await closeCele(/Finish/); await closeCele(/Yay/);

  // ================= day 3: read alone, the same secret again =================
  await day(3); g = await go();
  ok(g.sd === 3 && g.sec === sec2, 'day 3: the secret he missed comes back (' + g.sec + ')');
  J = await jm();
  ok(J.ok === 2 && J.today === 's3' && J.pin === 's2', 'journey map, day 3: two stones done, the third glows: ' + JSON.stringify(J));
  await ev(() => { RS.S.ar = true; RS.saveS(); });
  await pg.click('#startToday'); await pg.waitForTimeout(400);
  await doSecret(true); await closeCele(/Next: Word cards/);
  ok(await pg.isVisible('#fcAr') && !(await pg.$('#fcArH')), 'Arabic hints on: the word card shows the Arabic at once');
  await ev(() => { RS.S.ar = false; RS.saveS(); });
  await doWords(); await closeCele(/Next: Story/);
  ok((await pg.$$eval('.gotasks button', b => b.map(x => x.textContent))).join('|') === '1. You read|2. Timer', 'story day 3: You read, then Timer');
  ok(await pg.$eval('.gotasks [data-gt="1"]', b => b.disabled), 'the timer waits until he has read it alone');
  await pg.click('#ctl [data-c=start]'); await readLines(); await closeCele(/Yay/);
  await timerRun();
  await closeCele(/Next: Sentences/, 'after the timer (story step done)');
  ok(/Sentence 1 of 2/.test(await pg.textContent('#bld')) && await doSent() === 'build', 'day 3: the next two sentences');
  await closeCele(/Next: Speed/); await doSpeed(); await closeCele(/Finish/); await closeCele(/Yay/);

  // ================= day 4: beat the clock, a reload in the middle =================
  await day(4); g = await go();
  ok(g.sd === 4, 'day 4');
  await pg.click('#planList [data-pl="2"]'); await pg.waitForTimeout(500);
  ok(/Step 3 of 5/.test(await stepName()), 'a step can be opened from the home list');
  ok((await pg.$$eval('.gotasks button', b => b.map(x => x.textContent))).join('|') === '1. Timer|2. Beat it|3. Questions', 'story day 4: Timer, Beat it, Questions');
  ok(await pg.$$eval('.rlines .ph', e => e.length) === 0 && !(await pg.$eval('[data-tg=colors]', b => b.classList.contains('on'))), 'no secret colors today, like a real book');
  ok(await ev(() => RS.S.colors === true), 'his own colors setting is kept for other days');
  await timerRun(); await closeCele(/Yay/, 'first timer run');
  ok(/Beat your time/.test(await pg.textContent('#ctl')), 'then: Beat your time!');
  await day(4); // the page is opened again in the middle of the step
  ok(/Go on: Reading secret/.test(await pg.textContent('#startToday')), 'after a reload the home says Go on');
  await pg.click('#planList [data-pl="2"]'); await pg.waitForTimeout(500);
  ok(/Beat it/.test(await pg.textContent('.gotasks button.on')), 'the story step goes on from "Beat it"');
  await timerRun(); await closeCele(/Yay/, 'second timer run');
  ok(/Next: Questions/.test(await pg.textContent('#ctl')), 'the timer results stay, with Next: Questions');
  await shot('05-day4-timer');
  await pg.click('#ctl [data-c=gonext]'); await pg.waitForTimeout(400);
  ok(await pg.isVisible('#sqw'), 'the questions open');
  const ans = await ev(() => RS.stories.find(s => s.id === 'ball').qs.map(q => q.a));
  for (let i = 0; i < ans.length; i++) { await ev(([i, a]) => [...document.querySelectorAll('#sq .qq[data-q="' + i + '"] button')].find(x => x.dataset.o === a).click(), [i, ans[i]]); await pg.waitForTimeout(80); }
  ok(/All correct/.test(await pg.textContent('#ceT')), 'questions answered');
  await closeCele(/Next: Sentence secret/, 'after the questions (story step done)');
  await doSent(); await closeCele(/Next: Speed/);
  await doSpeed(); await closeCele(/Next: Reading secret/, 'speed done, the secret was left for last');
  await doSecret(true); await closeCele(/Next: Word cards/);
  await doWords(); await closeCele(/Finish/); await closeCele(/Yay/);

  // ================= day 5: show day =================
  await day(5); g = await go();
  ok(g.sd === 5 && /Show/.test(await pg.textContent('#goHead .now')), 'day 5: show day');
  await pg.click('#planList [data-pl="2"]'); await pg.waitForTimeout(500);
  ok(await pg.$('#ctl [data-c=role-sara]') !== null, 'show day: he chooses his part');
  await pg.click('#ctl [data-c=role-sara]'); await pg.click('#ctl [data-c=start]'); await readLines();
  ok(/how was the show/.test(await pg.textContent('#ctl')), 'at the end, the grown-up is asked how the show was');
  await shot('06-show-clap');
  const s0 = await ev(() => RS.P.stars);
  await pg.click('#ctl [data-c=clap3]'); await pg.waitForTimeout(200);
  ok(/What a show/.test(await pg.textContent('#ceT')) && (await ev(() => RS.P.stars)) - s0 >= 3, 'three stars: "What a show!"');
  await ev(() => { window.__said = []; });
  await closeCele(/See my certificate/, 'after the show');
  ok(await waitFor(() => !document.querySelector('#cert').hidden), 'the certificate opens');
  const C = await ev(() => JSON.parse(JSON.stringify(RS.P.certs)));
  ok(C.length === 1 && C[0].sid === 'ball' && C[0].show === 3 && C[0].d === '2027-01-05' && C[0].wpm > 0, 'the certificate is kept: ' + JSON.stringify(C[0]));
  const ctt = (await pg.textContent('#ctPaper')).replace(/\s+/g, ' ');
  ok(/“A New Ball”/.test(ctt) && /5 January 2027/.test(ctt) && /Certificate 1/.test(ctt) && /words a minute/.test(ctt) && (await pg.$$('#ctPaper .ct-stars svg.on')).length === 3 && (await pg.$$('#ctPaper .ct-days span')).length === 5,
    'it shows the story, the five days, three stars, the speed, the date and its number: ' + ctt.slice(0, 160));
  await pg.waitForTimeout(500);
  ok(await ev(() => window.__said.flat().includes('sara:Here is your certificate!')), 'Sara says "Here is your certificate!"');
  ok(/Next: Sentences/.test(await pg.textContent('#ctOk')), 'its button leads on: ' + (await pg.textContent('#ctOk')).trim());
  await pg.waitForTimeout(800); await shot('06b-certificate');
  await pg.click('#ctOk'); await pg.waitForTimeout(400);
  ok(await pg.$eval('#cert', e => e.hidden) && /Step 4 of 5/.test(await stepName()), 'then the next step opens: ' + await stepName());
  ok(/Sentence 1 of 1/.test(await pg.textContent('#bld')) && await doSent() === 'build', 'day 5: the last sentence');
  await closeCele(/Next: Speed/); await doSpeed(); await closeCele(/Next: Reading secret/);
  await doSecret(true); await closeCele(/Next: Word cards/); await doWords(); await closeCele(/Finish/);
  ok(/You finished “A New Ball”! Its certificate is on your journey map\. Tomorrow: a new story, “Lunch at School”/.test(await pg.textContent('#ceP')), 'end of the story: ' + await pg.textContent('#ceP'));
  await closeCele(/Yay/);
  await pg.waitForTimeout(1900);
  J = await jm();
  ok(J.st.join(',') === 'k-done,k-soon,k-soon,k-soon,k-soon,k-soon,k-more' && J.ok === 4 && J.medals === 1 && J.pin === 't0' && J.jm === 5 && J.today === '',
    'journey map after the story: its station is done, with a medal, and the pin stands on it: ' + JSON.stringify(J));
  await pg.locator('#jmap').scrollIntoViewIfNeeded(); await shot('06c-journey-station');
  await pg.click('#jmap .jst.k-done'); await pg.waitForTimeout(300);
  ok(!(await pg.$eval('#cert', e => e.hidden)) && /Close/.test(await pg.textContent('#ctOk')) && /A New Ball/.test(await pg.textContent('#ctPaper')), 'tapping the station opens its certificate, with Close');
  await pg.click('#ctOk'); await pg.waitForTimeout(300);
  ok(await pg.$eval('#cert', e => e.hidden) && !(await pg.isVisible('#gobar')) && await pg.isVisible('#v-home'), 'Close goes back to the home page');
  // the same day again: one certificate only
  await day(5);
  ok((await ev(() => RS.P.certs.length)) === 1, 'opened again the same day: still one certificate');

  // ================= day 6: the next story; leaving half way =================
  await day(6); g = await go();
  ok(g.sid === 'lunch' && g.sd === 1, 'day 6: "Lunch at School", day 1');
  J = await jm();
  ok(J.st.join(',') === 'k-done,k-now,k-soon,k-soon,k-soon,k-soon,k-more' && J.pin === 't0' && J.today === 's6', 'journey map, day 6: the next station is now, its first stone glows: ' + JSON.stringify(J));
  const lw = await ev(() => RS.stories.find(s => s.id === 'lunch').words.map(w => w.w.toLowerCase()));
  ok(JSON.stringify(g.words.slice().sort()) === JSON.stringify(lw.slice().sort()), 'its word cards are its own words (' + g.words.length + ')');
  await pg.click('#startToday'); await pg.waitForTimeout(400);
  await doSecret(true); await closeCele(/Next: Word cards/);
  await pg.click('#goX'); await pg.waitForTimeout(400);
  ok(/Go on: Word cards/.test(await pg.textContent('#startToday')) && await pg.isVisible('.tabs'), 'left after one step: home says Go on: Word cards');
  // ================= day 7: the story step was not done, so the same day comes again; skipping it =================
  await day(7); g = await go();
  ok(g.sid === 'lunch' && g.sd === 1, 'day 7: still day 1 of "Lunch at School"');
  await pg.click('#planList [data-pl="2"]'); await pg.waitForTimeout(400);
  await pg.click('#goNext'); await pg.waitForTimeout(200);
  ok(/Skip this step/.test(await pg.textContent('#mIn')), 'Skip asks first');
  await pg.click('#goSkip'); await pg.waitForTimeout(400);
  ok(/Step 4 of 5/.test(await stepName()), 'skipped: the next step opens');
  await pg.click('#goX'); await pg.waitForTimeout(300);
  ok(/Skipped/.test(await pg.textContent('#planList [data-pl="2"]')), 'home marks the story step as skipped');
  await day(8); g = await go();
  ok(g.sid === 'lunch' && g.sd === 1, 'day 8: a skipped story step repeats its day');

  // ================= the parents' log =================
  await pg.goto(FILE + '#parents'); await pg.waitForTimeout(500);
  const log = await pg.textContent('#goLog');
  ok(/Lunch at School/.test(log) && (await pg.$$('#goLog li')).length === 5 && /٥ من ٥ خطوات/.test(log), 'parents\' log: ' + log.replace(/\s+/g, ' ').slice(0, 120));
  ok(/الشهادات: ١\./.test(log), 'the parents\' log counts the certificates');
  await pg.locator('#goLog').scrollIntoViewIfNeeded(); await shot('07-parents');

  // ================= after the six stories =================
  const after6 = { fn: ([withClaude, story]) => {
    if (!localStorage.getItem('rs-p')) localStorage.setItem('rs-p', JSON.stringify({ stars: 40, go: { sid: 'map', sd: 5, d: '2027-01-19', done: { story: 1 }, n: 30, hist: [] } }));
    if (withClaude) window.claude = { use: cap => Promise.resolve(cap === 'sample' ? { limits: async () => ({}), json: async () => story } : null) };
  } };
  const STORY = { title: 'The Space Trip', lines: [['sara', 'Ryan, look at the rocket!'], ['ryan', 'Wow! | It is so big.'], ['sara', 'Do you want to go to space?'], ['ryan', 'Yes! | I want to see the moon.'], ['sara', 'We can wear space suits.'], ['ryan', 'And float like fish!'], ['sara', 'Look, | the stars are shining.'], ['ryan', 'Space is cool!']].map(([who, text]) => ({ who, text })),
    words: [{ w: 'rocket', d: 'a ship that flies to space', x: 'The rocket goes up.', p: '🚀' }, { w: 'float', d: 'to stay up in the air or water', x: 'Leaves float on water.', p: '🍃' }],
    qs: [{ q: 'What do they look at?', a: 'A rocket', o: ['A boat', 'A car'] }] };
  const pa = await open({ fn: after6.fn, arg: [false, null] });
  await pa.clock.setFixedTime(new Date(2027, 0, 20, 9)); await pa.goto(FILE + '#home'); await pa.waitForTimeout(600);
  const ga = await pa.evaluate(() => RS.P.go);
  ok(ga.sid === 'ball' && ga.past === 1 && ga.sd === 1 && /A New Ball/.test(await pa.textContent('#goHead')), 'no Claude (GitHub Pages): after the six, "A New Ball" again');
  const pb = await open({ fn: after6.fn, arg: [true, STORY] });
  await pb.clock.setFixedTime(new Date(2027, 0, 20, 9)); await pb.goto(FILE + '#home'); await pb.waitForTimeout(600);
  ok(/A new story/.test(await pb.textContent('#goHead')), 'with Claude: home shows "A new story"');
  await pb.click('#planList [data-pl="2"]'); await pb.waitForTimeout(500);
  ok(await pb.isVisible('#mkGo') && /A new story/.test(await pb.textContent('#storyIn h1')), 'the story step asks what the new story is about');
  await pb.screenshot({ path: path.join(os.tmpdir(), 'read-plan-08-maker.png') });
  await pb.click('[data-tp="space"]'); await pb.click('#mkGo'); await pb.waitForTimeout(600);
  const gb = await pb.evaluate(() => RS.P.go);
  ok(/The Space Trip/.test(await pb.textContent('#storyIn h1')) && /^g/.test(gb.sid) && (await pb.$$eval('.gotasks button', b => b.length)) === 2, 'Claude\'s story opens on day 1 with Listen and Echo');
  await pb.screenshot({ path: path.join(os.tmpdir(), 'read-plan-09-new-story.png') });

  await moves(pg); await moves(pa); await moves(pb);
  ok(moved > 8 && !lost.size, 'all that is saved, looked at ' + moved + ' times over these days, passes a move to another address unchanged ' + [...lost].slice(0, 5).join('; '));

  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors');
  if (errs.length) process.exitCode = 1;
  await browser.close();
})();
