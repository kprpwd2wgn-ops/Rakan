// يجرّب صفحة «حمام بعرض متر» في متصفح: node tools/small-bathroom-check.js [مجلد اللقطات]
// على خمسة مقاسات، فاتحًا وليليًا: لا أخطاء، ولا تمرير أفقي، وكل الصور محمّلة، ولا كتابة فوق كتابة أو خارج الرسم، والأزرار تكفي للإصبع؛
// ثم كل اختيارات المتر (سماكة البلك، وعدد جدرانه، ونوع الكرسي) وأن حكمها يوافق الأرقام، وإخفاء المقاسات، والصورة الدائرية، والصفحة داخل إطار معزول.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), { serve, inspect } = require('./room-inspect');
const out = process.argv[2], bad = [], server = serve('small-bathroom.html'), G = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/small-bathroom/geom.json'), 'utf8'));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/small-bathroom.html`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); let n = 0;
  const open = async (w, h, o = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o }), at = `${w}${o.colorScheme === 'dark' ? ' ليلي' : ''}`;
    page.on('pageerror', e => bad.push(`${at}: ${e.message}`)); page.on('console', m => m.type() === 'error' && bad.push(`${at}: ${m.text()}`));
    await page.goto(url); await page.evaluate(() => document.fonts.ready); return page;
  };
  const ok = (v, s) => { n++; if (!v) bad.push(s); };
  const all = p => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 50)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 250)); });
  const sizes = Promise.all([[360, 740], [390, 844, 'dark'], [820, 1180], [1180, 820, 'dark'], [1440, 900]].map(async ([w, h, dark]) => {
    const p = await open(w, h, { colorScheme: dark || 'light' });
    for (const lines of [false, true]) {
      await p.click(lines ? '#asLines' : '#asPhoto'); await all(p); for (const e of await p.evaluate(inspect)) bad.push(`${w}${lines ? ' خطوط' : ''}: ${e}`); n++;
      if (out && !lines) await p.screenshot({ path: path.join(out, `small-${w}.png`), fullPage: true });
    }
    if (out) await p.locator('#plan').screenshot({ path: path.join(out, `small-${w}-lines.png`) });
    // كل اختيارات المتر: الرسم سليم، والأرقام المكتوبة هي المحسوبة، والحكم يوافقها
    for (const std of [true, false]) for (const block of [20, 15, 10]) for (const sides of [2, 1]) {
      for (const s of [`std:${std}`, `block:${block}`, `sides:${sides}`]) await p.click(`[data-set="${s}"]`);
      for (const e of await p.evaluate(inspect)) if (/meter/.test(e) || !/رسم|كتابة فوق/.test(e)) bad.push(`${w} بلك ${block}×${sides}${std ? ' عادي' : ''}: ${e}`);
      const wide = G.OUT_W - block * sides - 2 * G.FIN, front = wide - (std ? G.wc.d : G.hung.d), t = await p.evaluate(() => [document.getElementById('why').textContent, [...document.querySelectorAll('#meter .n')].map(e => e.textContent), document.getElementById('judge').textContent]);
      ok(front > 0 ? t[0].includes(`أمام الكرسي ${front} سم`) && t[1].includes(String(front)) && t[1].includes(String(wide)) : t[0].includes('أطول من العرض الصافي') && !/-\d/.test(t[0] + t[1]), `${w} بلك ${block}×${sides}${std ? ' عادي' : ''}: الأرقام ${front} و${wide} لا تظهر: ${t[0]} / ${t[1]}`);
      ok((front >= 30) === /^يكفي/.test(t[2]), `${w} بلك ${block}×${sides}${std ? ' عادي' : ''}: الحكم «${t[2]}» وأمام الكرسي ${front}`);
      if (out && (w === 360 || w === 1180)) await p.locator('.metre').screenshot({ path: path.join(out, `metre-${w}-${block}x${sides}${std ? '-std' : ''}.png`) });
    }
    await p.close();
  }));
  // التصرف: على مقاس الجوال
  const acts = (async () => {
    const p = await open(390, 844, { hasTouch: true });
    await p.click('#nums'); ok(await p.locator('#heroDims text').count() === 0, 'إخفاء المقاسات'); await p.click('#nums'); ok(await p.locator('#heroDims text').count() > 6, 'إظهار المقاسات');
    ok(await p.locator('.pts tbody tr').count() === G.points.length && await p.locator('#pts .pn').count() === G.points.length, 'كل نقاط السباكة في الجدول وعلى المخطط');
    ok(await p.evaluate(() => !performance.getEntriesByType('resource').some(e => /pano/.test(e.name))), 'الصورة الدائرية لا تُطلب قبل الاقتراب منها');
    await p.locator('#view').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 30000 });
    const shot = async () => (await p.locator('#view').screenshot()).toString('base64');
    await p.waitForTimeout(300); let was = await shot(); ok(was.length > 20000, 'الصورة الدائرية تُرسم'); if (out) await p.locator('#view').screenshot({ path: path.join(out, 'look-start.png') });
    for (const name of ['الباب', 'الشباك', 'المغسلة', 'الكرسي', 'المروش']) { await p.click(`#spots >> text=${name}`); await p.waitForTimeout(900); const now = await shot(); ok(now !== was, 'زر ' + name + ' يدير الصورة'); was = now; if (out) await p.locator('#view').screenshot({ path: path.join(out, `look-${name}.png`) }); }
    const b = await p.locator('#view').boundingBox(); await p.mouse.move(b.x + 250, b.y + 200); await p.mouse.down(); await p.mouse.move(b.x + 90, b.y + 210, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
    let now = await shot(); ok(now !== was, 'السحب يدير الصورة'); was = now; await p.focus('#pano'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(500); now = await shot(); ok(now !== was, 'الأسهم تدير الصورة');
    await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height >= innerHeight - 1), 'التكبير يملأ الشاشة'); await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height < innerHeight), 'والتصغير يعيدها');
  })();
  // الصفحة في رابط التشغيل: داخل إطار معزول
  const framed = (async () => {
    const q = await browser.newPage({ viewport: { width: 390, height: 844 } }); q.on('pageerror', e => bad.push('في الإطار: ' + e.message)); await q.goto(url.replace('small-bathroom.html', 'frame'));
    const f = q.frames()[1]; await f.waitForLoadState(); await f.evaluate(() => document.getElementById('view').scrollIntoView({ behavior: 'instant' }));
    ok(await f.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 30000 }).then(() => true, () => false), 'الصورة الدائرية تعمل داخل الإطار');
  })();
  await Promise.all([sizes, acts, framed]);
  await browser.close(); server.close();
  if (bad.length) { console.log(`أخطاء (${bad.length}):\n  ` + [...new Set(bad)].join('\n  ')); process.exit(1); }
  console.log(`لا أخطاء (${n} فحصًا)`);
})();
