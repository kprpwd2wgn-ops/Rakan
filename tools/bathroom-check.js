// يجرّب صفحة تصميم الحمام في متصفح: node tools/bathroom-check.js [مجلد اللقطات]
// لكل نموذج، على خمسة مقاسات، فاتحًا وليليًا: لا أخطاء، ولا تمرير أفقي، وكل الصور محمّلة، ولا كتابة فوق كتابة أو خارج الرسم،
// والأزرار تكفي للإصبع؛ ثم اختيار النموذج، وإخفاء المقاسات، وشكل المخطط، والصورة الدائرية بالأزرار والسحب ولوحة المفاتيح.
const path = require('path');
const { chromium } = require('playwright'), { serve, inspect } = require('./room-inspect');
const out = process.argv[2], bad = [], server = serve('bathroom.html');

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/bathroom.html`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); let n = 0;
  const open = async (w, h, o = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o }), at = `${w}${o.colorScheme === 'dark' ? ' ليلي' : ''}`;
    page.on('pageerror', e => bad.push(`${at}: ${e.message}`)); page.on('console', m => m.type() === 'error' && bad.push(`${at}: ${m.text()}`));
    await page.goto(url + (o.hash || '')); await page.evaluate(() => document.fonts.ready); return page;
  };
  const ok = (v, s) => { n++; if (!v) bad.push(s); };
  const all = async p => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 50)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 250)); });
  await Promise.all([[360, 740], [390, 844, 'dark'], [820, 1180], [1180, 820, 'dark'], [1440, 900]].map(async ([w, h, dark]) => {
    const p = await open(w, h, { colorScheme: dark || 'light' });
    for (const m of ['c', 'b', 'a']) for (const lines of [false, true]) {
      await p.click(`.tabs [data-pick="${m}"]`); await p.click(lines ? '#asLines' : '#asPhoto'); await all(p);
      for (const e of await p.evaluate(inspect)) bad.push(`${w} ${m}${lines ? ' خطوط' : ''}: ${e}`); n++;
      if (out && !lines) await p.screenshot({ path: path.join(out, `bath-${w}-${m}.png`), fullPage: true });
    }
    await p.close();
  }));
  // التصرف: على مقاس الجوال
  const p = await open(390, 844, { hasTouch: true });
  ok(await p.evaluate(() => document.body.className) === 'c', 'الصفحة تبدأ بنموذج الباب من الغرفة');
  ok(await p.locator('h2:text-is("الباب من الغرفة")').isVisible() && !await p.locator('h2:text-is("المغسلة فوق الجهاز")').isVisible() && !await p.locator('h2:text-is("المغسلة خلف الباب")').isVisible(), 'نموذج واحد فقط يظهر');
  await p.click('.pair [data-pick="a"]'); ok(await p.evaluate(() => document.body.className) === 'a', 'لمس الصورة العليا يختار نموذجها');
  await p.waitForTimeout(700); ok(await p.evaluate(() => Math.abs(document.getElementById('model').getBoundingClientRect().top)) < 90, 'لمس الصورة العليا ينزل إلى المقاسات');
  ok((await p.getAttribute('#heroPic', 'src')).includes('hero-a'), 'صورة المجسّم تتبع النموذج');
  await p.click('#nums'); ok(await p.locator('#heroDims text').count() === 0, 'إخفاء المقاسات'); await p.click('#nums'); ok(await p.locator('#heroDims text').count() > 6, 'إظهار المقاسات');
  ok((await p.getAttribute('.go:visible', 'href')).endsWith('plan-a.pdf'), 'ملف الطباعة يتبع النموذج');
  await p.locator('#view').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 });
  const shot = async () => (await p.locator('#view').screenshot()).toString('base64');
  await p.waitForTimeout(300); let was = await shot(); ok(was.length > 20000, 'الصورة الدائرية تُرسم');
  for (const name of ['الباب', 'الشباك', 'المغسلة', 'الكرسي', 'الجاكوزي']) { await p.click(`#spots >> text=${name}`); await p.waitForTimeout(900); const now = await shot(); ok(now !== was, 'زر ' + name + ' يدير الصورة'); was = now; if (out) await p.locator('#view').screenshot({ path: path.join(out, `look-${name}.png`) }); }
  const b = await p.locator('#view').boundingBox(); await p.mouse.move(b.x + 250, b.y + 200); await p.mouse.down(); await p.mouse.move(b.x + 90, b.y + 210, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
  let now = await shot(); ok(now !== was, 'السحب يدير الصورة'); was = now; await p.focus('#pano'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(500); now = await shot(); ok(now !== was, 'الأسهم تدير الصورة');
  await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height >= innerHeight - 1), 'التكبير يملأ الشاشة'); await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height < innerHeight), 'والتصغير يعيدها');
  // نموذج باب الغرفة: رسومه وملفه، والصورة الدائرية من مكان عينه
  const c = await open(390, 844, { hash: '#a' }); await c.click('.tabs [data-pick="c"]');
  ok((await c.getAttribute('.go:visible', 'href')).endsWith('plan-c.pdf'), 'ملف الطباعة يتبع باب الغرفة');
  for (const id of ['wallL', 'wallF', 'wayAlt', 'way3', 'way4']) ok(await c.locator('#' + id + ' text').count() > 1, 'رسم فارغ مع باب الغرفة: ' + id);
  await c.locator('#view').scrollIntoViewIfNeeded(); await c.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 }); await c.waitForTimeout(400);
  let old = await c.locator('#view').screenshot(); for (const name of ['المغسلة', 'الباب']) { await c.click(`#spots >> text=${name}`); await c.waitForTimeout(900); const s = await c.locator('#view').screenshot(out ? { path: path.join(out, `look-c-${name}.png`) } : {}); ok(!s.equals(old), 'مع باب الغرفة، زر ' + name + ' يدير الصورة'); old = s; }
  // الصفحة في رابط التشغيل: داخل إطار معزول
  const q = await browser.newPage({ viewport: { width: 390, height: 844 } }); q.on('pageerror', e => bad.push('في الإطار: ' + e.message)); await q.goto(url.replace('bathroom.html', 'frame'));
  const f = q.frames()[1]; await f.waitForLoadState(); ok(await f.evaluate(() => !performance.getEntriesByType('resource').some(e => /pano-/.test(e.name))), 'الصورة الدائرية لا تُطلب قبل الاقتراب منها');
  await f.evaluate(() => document.getElementById('view').scrollIntoView({ behavior: 'instant' })); ok(await f.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 }).then(() => true, () => false), 'الصورة الدائرية تعمل داخل الإطار');
  await browser.close(); server.close();
  if (bad.length) { console.log(`أخطاء (${bad.length}):\n  ` + [...new Set(bad)].join('\n  ')); process.exit(1); }
  console.log(`لا أخطاء (${n} فحصًا)`);
})();
