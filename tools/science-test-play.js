// Takes «اختبار العلوم» (science-3-test.html) like a child in headless Chromium, served over http:
//   - every question of the bank drawn as a card on a phone-wide page: pictures, drawings, tables and choices fit
//   - a test of 20 from the whole book: every part 2-3 questions, in the book's order, at most 4 «صواب أو خطأ»,
//     one question at most from a group or a table, nothing loaded but the page (it speaks nothing)
//   - a picture opens big; 17 right, 2 wrong and number 7 left out; the hand-in warning; the mark ١٧/٢٠ in
//     Arabic-Indic digits, the corrections with a reason each, the mistakes filter and the text for the parents
//   - the mistakes round, the same test again, leaving and coming back, the time running out, one part only
// Saves screenshots (stest-*.png) in the folder given.
// usage: node tools/science-test-play.js [out-folder]
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || require('os').tmpdir());
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const fail = m => { throw new Error(m); };
const ok = (c, m) => { if (!c) fail(m); };
const AD = '٠١٢٣٤٥٦٧٨٩', num = n => String(n).replace(/\d/g, d => AD[d]);

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/science-3-test.html`;
  const browser = await chromium.launch();
  const errors = [], asked = [];
  const watch = p => {
    p.on('pageerror', e => errors.push(e.message));
    p.on('request', r => asked.push(r.url()));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource.*fonts/.test(m.text())) errors.push(m.text()); });
  };

  // 0. every question as a corrected card on a phone-wide page
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  watch(phone);
  await phone.goto(url);
  await phone.waitForTimeout(600);
  const all = await phone.evaluate(() => {
    const box = document.createElement('div');
    box.className = 'wrap'; box.id = 'gal';
    box.innerHTML = BANK.map((b, i) => card({ id: b.id, o: b.o.map((_, k) => k) }, i, 'review', 0)).join('');
    document.querySelector('#app').replaceChildren(box);
    const bad = [];
    [...box.querySelectorAll('.qc')].forEach((c, i) => {
      const b = BANK[i], r = c.getBoundingClientRect();
      if (c.scrollWidth > c.clientWidth + 1) bad.push(`#${i} is wider than the card: ${b.q}`);
      c.querySelectorAll('.art svg, .emo, .tb').forEach(e => { const q = e.getBoundingClientRect(); if (q.width < 8 || q.height < 8) bad.push(`#${i} a picture of no size: ${b.q}`); if (q.right > r.right + 1 || q.left < r.left - 1) bad.push(`#${i} a picture or table sticks out: ${b.q}`); });
      c.querySelectorAll('.opt').forEach(o => { if (o.scrollWidth > o.clientWidth + 1) bad.push(`#${i} a choice is cut: ${b.q}`); });
      if (!c.querySelector('.why')) bad.push(`#${i} no reason`);
    });
    return { n: box.querySelectorAll('.qc').length, bad };
  });
  ok(all.n > 300, 'the whole bank drawn: ' + all.n);
  ok(!all.bad.length, 'cards that do not fit a phone:\n  ' + all.bad.join('\n  '));
  // a few cards of each kind, as the child sees them
  const kinds = await phone.evaluate(() => {
    const f = (t, k) => BANK.findIndex(t);
    return {
      table: f(b => b.tb === 'quakes'), plants: f(b => b.tb === 'plants'), labelled: f(b => (b.pic || '') === 'svg:plantlab'),
      earth: f(b => (b.pic || '').includes('svg:earthlab')), seq: f(b => (b.pic || '').includes('>') && (b.pic || '').includes('svg:')),
      seq2: f(b => (b.pic || '').startsWith('🥚|>')), tf: f(b => b.tf != null), picks: f(b => b.o && b.o[0].startsWith('pic:')),
    };
  });
  for (const [k, i] of Object.entries(kinds)) {
    ok(i >= 0, 'no card of the kind ' + k);
    await phone.locator(`#gal .qc[data-i="${i}"]`).screenshot({ path: path.join(OUT, `stest-card-${k}.png`) });
  }
  await phone.close();

  // the test itself, on an iPad-sized page
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1 });
  watch(page);
  const shot = (name, full) => page.screenshot({ path: path.join(OUT, `stest-${name}.png`), fullPage: !!full });
  const S = () => page.evaluate(() => JSON.parse(JSON.stringify(ST)));
  const clickDlg = t => page.locator('#dlg .btn', { hasText: t }).click();
  await page.goto(url);
  await page.waitForTimeout(800);
  await shot('home', true);

  // 1. a test of 20 from the whole book
  await page.click('#go');
  await page.waitForTimeout(600);
  let st = await S();
  ok(st.cur && st.cur.qs.length === 20, 'a test has 20 questions');
  ok(await page.locator('.qc').count() === 20, '20 cards on the page');
  const info = await page.evaluate(() => ST.cur.qs.map(q => { const b = QB[q.id]; return { u: b.u, k: b.k, tf: b.tf != null, g: b.g || (b.tb ? 'tb:' + b.tb : '') }; }));
  const per = {}, skills = {};
  info.forEach(q => { per[q.u] = (per[q.u] || 0) + 1; skills[q.k] = (skills[q.k] || 0) + 1; });
  ok(Object.keys(per).length === 7 && Object.values(per).every(n => n >= 2 && n <= 3), 'parts spread: ' + JSON.stringify(per));
  ok(info.every((q, i) => !i || info[i - 1].u <= q.u), 'the questions follow the book');
  ok(info.filter(q => q.tf).length <= 4, 'at most four «صواب أو خطأ»');
  const gs = info.filter(q => q.g).map(q => q.g);
  ok(new Set(gs).size === gs.length, 'one question per group or table');
  ok((await page.textContent('#done')).includes(num(0) + ' من ' + num(20)), 'the header counts in Arabic-Indic digits');
  console.log('test 1: parts', JSON.stringify(per), 'skills', JSON.stringify(skills), '«صواب أو خطأ»', info.filter(q => q.tf).length);
  await shot('exam');
  // a picture zooms
  const pi = await page.evaluate(() => ST.cur.qs.findIndex(q => QB[q.id].pic));
  if (pi >= 0) { await page.click(`#q${pi} .qpic`); await page.waitForTimeout(300); ok(await page.locator('#dlg .zbig').isVisible(), 'a picture opens big'); await shot('zoom'); await clickDlg('إغلاق'); }

  // answer: 17 right, 2 wrong, number 7 left out
  const right = await page.evaluate(() => ST.cur.qs.map(q => [q.o.indexOf(0), q.o.length]));
  for (let i = 0; i < 20; i++) {
    if (i === 6) continue;
    const [r, n] = right[i], j = (i === 2 || i === 11) ? (r + 1) % n : r;
    await page.locator(`#q${i} .opt[data-j="${j}"]`).click();
  }
  ok((await page.textContent('#done')).includes(num(19) + ' من ' + num(20)), 'the header counts 19 answered');
  ok((await page.locator('#miss .dot').count()) === 1, 'one question listed as unanswered');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await shot('submit-area');
  await page.click('#send');
  await page.waitForTimeout(300);
  ok((await page.textContent('#dlg')).includes(num(7)), 'the hand-in warning names question 7');
  await shot('confirm');
  await clickDlg('تسليم الآن');
  await page.waitForTimeout(1600);
  st = await S();
  ok(!st.cur && st.last, 'the test was handed in');
  ok((await page.textContent('.ring .n')).replace(/\s/g, '') === num(17) + '/' + num(20), 'the mark is ١٧/٢٠');
  ok(await page.locator('#rev .qc').count() === 20, 'all 20 corrected');
  ok(await page.locator('#rev .qc.no').count() === 2 && await page.locator('#rev .qc.skip').count() === 1, 'two wrong and one left out are marked');
  ok(await page.locator('#rev .why').count() === 20, 'every question has its reason');
  ok(await page.locator('.rows .r').count() >= 7 + 3, 'the marks by part and by skill');
  await shot('result');
  await shot('result-full', true);
  await page.click('#flt [data-v="bad"]');
  ok(await page.locator('#rev .qc:visible').count() === 3, 'the mistakes filter shows 3');
  await page.click('#flt [data-v="all"]');
  const txt = await page.evaluate(() => resultText());
  ok(txt.includes(num(17) + ' من ' + num(20)) && txt.includes('أسئلة تحتاج مراجعة') && txt.includes('حسب أجزاء الكتاب'), 'the result text for the parents');
  fs.writeFileSync(path.join(OUT, 'stest-result.txt'), txt);
  await page.click('#copy');
  await page.waitForTimeout(300);

  // 2. the mistakes round
  await page.click('#prac');
  await page.waitForTimeout(500);
  ok(await page.locator('#pq .qc').count() === 3, 'three questions to practise');
  const pr = await page.evaluate(() => PR.items.map(q => [q.o.indexOf(0), q.o.length]));
  await page.locator('#q0 .opt[data-j="' + ((pr[0][0] + 1) % pr[0][1]) + '"]').click();
  await page.waitForTimeout(200);
  ok(await page.locator('#q0 .why').isVisible(), 'a practised question shows its reason');
  for (let i = 1; i < 3; i++) await page.locator(`#q${i} .opt[data-j="${pr[i][0]}"]`).click();
  await page.waitForTimeout(1200);
  ok(await page.locator('#pend').isVisible() && (await page.textContent('#pend')).includes(num(2)), 'the round ends with 2 of 3');
  await shot('practice', true);
  await page.click('#pres');
  await page.waitForTimeout(400);

  // 3. the same test again, then leave and come back
  const ids = st.last.qs.map(q => q.id).join();
  await page.click('#again');
  await page.waitForTimeout(500);
  st = await S();
  ok(st.cur.qs.map(q => q.id).join() === ids, 'the same questions again');
  await page.locator('#q0 .opt').first().click();
  await page.click('#exit');
  await clickDlg('خروج');
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForTimeout(600);
  ok(await page.locator('#resume').isVisible(), 'the home page offers to go on');
  await page.click('#resume');
  await page.waitForTimeout(400);
  ok(await page.locator('#q0 .opt.sel').count() === 1 && (await page.textContent('#done')).includes(num(1) + ' من ' + num(20)), 'the answer was kept');

  // 4. the time runs out
  await page.evaluate(() => { ST.cur.left = 3; });
  await page.waitForTimeout(4500);
  ok(await page.locator('#dlg').isVisible() && (await page.textContent('#dlg')).includes('انتهى الوقت'), 'time up hands the test in');
  await shot('timeup');
  await clickDlg('عرض النتيجة');
  st = await S();
  ok(st.last.timeUp && !st.cur, 'the timed-out test is saved');

  // 5. one part only: chapter 5
  await page.click('#home');
  await page.waitForTimeout(300);
  for (const u of [0, 1, 2, 3, 4, 6]) await page.click(`#units [data-u="${u}"]`);
  await page.click('#go');
  await page.waitForTimeout(500);
  const one = await page.evaluate(() => ST.cur.qs.map(q => QB[q.id]));
  ok(one.length === 20 && one.every(b => b.u === 5), 'a test of chapter 5 only');
  ok(one.filter(b => b.tf != null).length <= 4, 'still at most four «صواب أو خطأ»');
  await shot('part5');
  ok(await page.evaluate(() => ST.hist.length) === 2, 'two results in the history');
  await page.click('#exit'); await clickDlg('خروج');
  await page.waitForTimeout(300);
  await shot('home-after', true);

  // it speaks nothing and loads nothing but the page
  const other = asked.filter(u => !u.startsWith(url.split('?')[0]) && !/^(data|blob):|fonts\.(googleapis|gstatic)\.com/.test(u));
  ok(!other.length, 'only the page is loaded: ' + other.join(' '));

  await browser.close();
  server.close();
  if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('OK: every card fits a phone; test, corrections, mistakes round, same test, leave and resume, time up, one part');
})().catch(e => { console.log('FAILED:', e.message); server.close(); process.exit(1); });
