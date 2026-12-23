// يجرّب صفحة الحمام الثاني في متصفح: node tools/bathroom-2-check.js [مجلد اللقطات]
// على خمسة مقاسات، فاتحًا وليليًا، والمخطط صورة وخطوطًا: لا أخطاء، ولا تمرير أفقي، وكل الصور محمّلة، ولا كتابة فوق كتابة أو خارج الرسم، والأزرار تكفي للإصبع؛
// ثم سلاسل المقاسات تساوي طول الحمام وعرضه، وقائمة الشراء كاملة، وإخفاء المقاسات، والصورة الدائرية بالأزرار والسحب ولوحة المفاتيح، وداخل إطار معزول مثل رابط التشغيل.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), { serve, inspect } = require('./room-inspect');
const out = process.argv[2], bad = [], server = serve('bathroom-2.html'), G = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/bathroom2/geom.json'), 'utf8'));
// مقاس كل صورة هو المكتوب لها في الصفحة، فلا تقفز الصفحة وهي تُفتح
const shapes = () => [...document.images].filter(i => i.offsetParent && i.naturalWidth && Math.abs(i.naturalWidth / i.naturalHeight - i.getAttribute('width') / i.getAttribute('height')) > .01).map(i => 'مقاس الصورة لا يطابق المكتوب ' + i.getAttribute('src'));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/bathroom-2.html`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); let n = 0;
  const open = async (w, h, o = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o }), at = `${w}${o.colorScheme === 'dark' ? ' ليلي' : ''}`;
    page.on('pageerror', e => bad.push(`${at}: ${e.message}`)); page.on('console', m => m.type() === 'error' && bad.push(`${at}: ${m.text()}`));
    await page.goto(url); await page.evaluate(() => document.fonts.ready); return page;
  };
  const ok = (v, s) => { n++; if (!v) bad.push(s); };
  const scrollAll = async p => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 50)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 250)); });
  await Promise.all([[360, 740], [390, 844, 'dark'], [820, 1180], [1180, 820, 'dark'], [1440, 900]].map(async ([w, h, dark]) => {
    const p = await open(w, h, { colorScheme: dark || 'light' });
    for (const lines of [false, true]) {
      await p.click(lines ? '#asLines' : '#asPhoto'); await scrollAll(p);
      for (const e of [...await p.evaluate(inspect), ...await p.evaluate(shapes)]) bad.push(`${w}${lines ? ' خطوط' : ''}: ${e}`); n++;
      if (out) await p.screenshot({ path: path.join(out, `bath2-${w}${lines ? '-lines' : ''}.png`), fullPage: true });
    }
    await p.close();
  }));
  // المقاسات: كل سلسلة تجمع إلى طول الحمام أو عرضه
  const p = await open(390, 844, { hasTouch: true });
  const sums = await p.evaluate(() => {
    const o = {}; for (const id of ['plan', 'wallW', 'wallS']) { const rows = {}; for (const g of document.querySelectorAll(`#${id} .dim`)) { const l = g.querySelector('line'), v = (a) => +l.getAttribute(a), hz = Math.abs(v('y1') - v('y2')) < 1; (rows[(hz ? 'h' : 'v') + Math.round(hz ? v('y1') : v('x1'))] ||= []).push(+g.querySelector('text').textContent); } o[id] = rows; } return o;
  });
  const add = r => Math.round(r.reduce((a, b) => a + b, 0) * 10) / 10, has = (id, len, k) => Object.values(sums[id]).filter(r => r.length === k && Math.abs(add(r) - len) < .15).length;
  ok(has('plan', G.L, 1) === 1 && has('plan', G.L, 6) === 1, 'سلسلة الطول في المخطط لا تساوي طول الحمام'); ok(has('plan', G.W, 1) === 1 && has('plan', G.W, 2) === 1, 'سلسلة العرض في المخطط');
  ok(has('wallW', G.L, 5) === 2, 'سلسلتا جدار الشباكين لا تساويان طول الحمام ' + JSON.stringify(sums.wallW)); ok(has('wallS', G.W, 2) === 2, 'سلسلتا جدار المروش لا تساويان عرض الحمام');
  // التصرف: على مقاس الجوال
  ok(await p.locator('#items tr').count() === 17 && !(await p.locator('#items').innerText()).includes('undefined') && G.lamps_wet === 2, 'قائمة الشراء 17 قطعة، واثنان من السبوتات فوق المروش'); ok(await p.locator('.mats img').count() === 4, 'صور الخامات');
  ok(await p.locator('#plan image').count() === 1, 'المخطط صورة'); await p.click('#asLines'); ok(await p.locator('#plan image').count() === 0, 'المخطط خطوط'); await p.click('#asPhoto');
  await p.locator('.nums').first().click(); ok(await p.locator('.over text').count() === 0, 'إخفاء المقاسات'); await p.locator('.nums').last().click(); ok(await p.locator('#longDims text').count() === 6 && await p.locator('#heroDims text').count() === 6, 'إظهار المقاسات');
  await p.locator('#view').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 });
  const shot = async () => (await p.locator('#view').screenshot()).toString('base64');
  await p.waitForTimeout(300); let was = await shot(); ok(was.length > 20000, 'الصورة الدائرية تُرسم');
  for (const name of ['الباب', 'الشباك', 'الكرسي', 'المغسلة', 'المروش']) { await p.click(`#spots >> text=${name}`); await p.waitForTimeout(900); const now = await shot(); ok(now !== was, 'زر ' + name + ' يدير الصورة'); was = now; if (out) await p.locator('#view').screenshot({ path: path.join(out, `look2-${name}.png`) }); }
  const b = await p.locator('#view').boundingBox(); await p.mouse.move(b.x + 250, b.y + 200); await p.mouse.down(); await p.mouse.move(b.x + 90, b.y + 210, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
  let now = await shot(); ok(now !== was, 'السحب يدير الصورة'); was = now; await p.focus('#pano'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(500); now = await shot(); ok(now !== was, 'الأسهم تدير الصورة');
  await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height >= innerHeight - 1), 'التكبير يملأ الشاشة'); await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height < innerHeight), 'والتصغير يعيدها');
  // الصفحة في رابط التشغيل: داخل إطار معزول
  const q = await browser.newPage({ viewport: { width: 390, height: 844 } }); q.on('pageerror', e => bad.push('في الإطار: ' + e.message)); await q.goto(url.replace('bathroom-2.html', 'frame'));
  const f = q.frames()[1]; await f.waitForLoadState(); ok(await f.evaluate(() => !performance.getEntriesByType('resource').some(e => /pano\.jpg/.test(e.name))), 'الصورة الدائرية لا تُطلب قبل الاقتراب منها');
  await f.evaluate(() => document.getElementById('view').scrollIntoView({ behavior: 'instant' })); ok(await f.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 }).then(() => true, () => false), 'الصورة الدائرية تعمل داخل الإطار');
  await browser.close(); server.close();
  if (bad.length) { console.log(`أخطاء (${bad.length}):\n  ` + [...new Set(bad)].join('\n  ')); process.exit(1); }
  console.log(`لا أخطاء (${n} فحصًا)`);
})();
