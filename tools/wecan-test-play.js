// Takes «اختبار We Can! 3» (we-can-3-test.html) like a child in headless Chromium, served over http so the voices load:
// a test of 20 (units and skills spread, at most 2 listening, a listening clip plays and nothing else is said), 17 right,
// 2 wrong and 1 left out,
// the hand-in warning, the result and its corrections, the mistakes round, the same test again, leaving and coming
// back, the time running out, one unit only, and listening switched off. Saves screenshots in the scratch folder given.
// usage: node tools/wecan-test-play.js [out-folder]
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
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

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/we-can-3-test.html`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1 });
  const errors = [], asked = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => asked.push(r.url()));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource.*fonts/.test(m.text())) errors.push(m.text()); });
  const shot = (name, full) => page.screenshot({ path: path.join(OUT, `wtest-${name}.png`), fullPage: !!full });
  const S = () => page.evaluate(() => JSON.parse(JSON.stringify(ST)));
  const clickDlg = t => page.locator('#dlg .btn', { hasText: t }).click();

  await page.goto(url);
  await page.waitForTimeout(800);
  // the page's SHA-1 names the same clips as the recording tool
  const sums = await page.evaluate(() => BANK.filter(b => b.say).map(b => [b.say, sha1(b.say)]));
  for (const [t, h] of sums) ok(h === crypto.createHash('sha1').update(t, 'utf8').digest('hex'), 'sha1 differs for ' + t);
  await shot('home');

  // 1. a test of 20 from the whole book
  await page.click('#go');
  await page.waitForTimeout(600);
  let st = await S();
  ok(st.cur && st.cur.qs.length === 20, 'a test has 20 questions');
  ok(await page.locator('.qc').count() === 20, '20 cards on the page');
  const info = await page.evaluate(() => ST.cur.qs.map(q => ({ u: QB[q.id].u, k: QB[q.id].k, t: QB[q.id].t || '' })));
  const per = {}, kinds = {};
  info.forEach(q => { per[q.u] = (per[q.u] || 0) + 1; kinds[q.k] = (kinds[q.k] || 0) + 1; });
  ok(Object.keys(per).length === 6 && Object.values(per).every(n => n >= 3 && n <= 4), 'units spread: ' + JSON.stringify(per));
  ok((kinds.l || 0) <= 2, 'at most two listening questions');
  const texts = info.filter(q => q.t).map(q => q.t);
  ok(new Set(texts).size === texts.length, 'one question per reading text');
  console.log('test 1: units', JSON.stringify(per), 'skills', JSON.stringify(kinds));
  await shot('exam');

  // a listening question plays its clip
  const li = info.findIndex(q => q.k === 'l');
  if (li >= 0) {
    await page.locator(`#q${li} .listen`).scrollIntoViewIfNeeded();
    await page.click(`#q${li} .listen`);
    await page.waitForTimeout(1500);
    const played = await page.evaluate(async i => { const u = clipUrl(QB[ST.cur.qs[i].id].say); const b = await VO.bufs[u]; return !!(b && b.duration > .3); }, li);
    ok(played, 'the listening clip loaded and decoded');
    await shot('listen');
  }
  // nothing is said but the listening clips (no spoken instructions since 17 Dec 2026)
  const sounds = asked.filter(u => /\.(mp3|json)(\?|$)/.test(u));
  ok(sounds.every(u => /\/ollie\/voices\/[0-9a-f]{12}\.mp3/.test(u)), 'only listening clips are loaded: ' + sounds.join(' '));
  // a picture zooms
  const pi = await page.evaluate(() => ST.cur.qs.findIndex(q => QB[q.id].pic));
  if (pi >= 0) { await page.click(`#q${pi} .qpic`); await page.waitForTimeout(300); ok(await page.locator('#dlg .zbig').isVisible(), 'a picture opens big'); await shot('zoom'); await clickDlg('إغلاق'); }

  // answer: 17 right, 2 wrong, number 7 left out
  const right = await page.evaluate(() => ST.cur.qs.map(q => q.o.indexOf(0)));
  for (let i = 0; i < 20; i++) {
    if (i === 6) continue;
    const j = (i === 2 || i === 11) ? (right[i] + 1) % 4 : right[i];
    await page.locator(`#q${i} .opt[data-j="${j}"]`).click();
  }
  ok((await page.textContent('#done')).includes('19 من 20'), 'the header counts 19 answered');
  ok((await page.locator('#miss .dot').count()) === 1, 'one question listed as unanswered');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await shot('submit-area');
  await page.click('#send');
  await page.waitForTimeout(300);
  ok((await page.textContent('#dlg')).includes('7'), 'the hand-in warning names question 7');
  await shot('confirm');
  await clickDlg('تسليم الآن');
  await page.waitForTimeout(1600);
  st = await S();
  ok(!st.cur && st.last, 'the test was handed in');
  ok((await page.textContent('.ring .n')).replace(/\s/g, '') === '17/20', 'the mark is 17/20');
  ok(await page.locator('#rev .qc').count() === 20, 'all 20 corrected');
  ok(await page.locator('#rev .qc.no').count() === 2 && await page.locator('#rev .qc.skip').count() === 1, 'two wrong and one left out are marked');
  ok(await page.locator('#rev .why').count() === 20, 'every question has its reason');
  await shot('result');
  await shot('result-full', true);
  await page.click('#flt [data-v="bad"]');
  ok(await page.locator('#rev .qc:visible').count() === 3, 'the mistakes filter shows 3');
  await page.click('#flt [data-v="all"]');
  const txt = await page.evaluate(() => resultText());
  ok(txt.includes('17 من 20') && txt.includes('أسئلة تحتاج مراجعة'), 'the result text for the parents');
  fs.writeFileSync(path.join(OUT, 'wtest-result.txt'), txt);
  await page.click('#copy');
  await page.waitForTimeout(300);

  // 2. the mistakes round
  await page.click('#prac');
  await page.waitForTimeout(500);
  ok(await page.locator('#pq .qc').count() === 3, 'three questions to practise');
  const pr = await page.evaluate(() => PR.items.map(q => q.o.indexOf(0)));
  await page.locator('#q0 .opt[data-j="' + ((pr[0] + 1) % 4) + '"]').click();
  await page.waitForTimeout(200);
  ok(await page.locator('#q0 .why').isVisible(), 'a practised question shows its reason');
  for (let i = 1; i < 3; i++) await page.locator(`#q${i} .opt[data-j="${pr[i]}"]`).click();
  await page.waitForTimeout(1200);
  ok(await page.locator('#pend').isVisible() && (await page.textContent('#pend')).includes('2'), 'the round ends with 2 of 3');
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
  ok(await page.locator('#q0 .opt.sel').count() === 1 && (await page.textContent('#done')).includes('1 من 20'), 'the answer was kept');

  // 4. the time runs out
  await page.evaluate(() => { ST.cur.left = 3; });
  await page.waitForTimeout(4500);
  ok(await page.locator('#dlg').isVisible() && (await page.textContent('#dlg')).includes('انتهى الوقت'), 'time up hands the test in');
  await shot('timeup');
  await clickDlg('عرض النتيجة');
  st = await S();
  ok(st.last.timeUp && !st.cur, 'the timed-out test is saved');

  // 5. one unit only, without listening
  await page.click('#home');
  await page.waitForTimeout(300);
  for (const u of [1, 2, 3, 4, 6]) await page.click(`#units [data-u="${u}"]`);
  await page.click('#listen [data-v="0"]');
  await page.click('#go');
  await page.waitForTimeout(500);
  const one = await page.evaluate(() => ST.cur.qs.map(q => QB[q.id]));
  ok(one.length === 20 && one.every(b => b.u === 5), 'a test of unit 5 only');
  ok(one.every(b => b.k !== 'l'), 'no listening when it is off');
  await shot('unit5');
  ok(await page.evaluate(() => ST.hist.length) === 2, 'two results in the history');
  await page.click('#exit'); await clickDlg('خروج');
  await page.waitForTimeout(300);
  await shot('home-after', true);

  await browser.close();
  server.close();
  if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('OK: test, corrections, mistakes round, same test, leave and resume, time up, one unit');
})().catch(e => { console.log('FAILED:', e.message); server.close(); process.exit(1); });
