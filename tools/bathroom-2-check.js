// يجرّب صفحة الحمام الثاني في متصفح: node tools/bathroom-2-check.js [مجلد اللقطات]
// لكل لون، على خمسة مقاسات، فاتحًا وليليًا: لا أخطاء، ولا تمرير أفقي، وكل الصور محمّلة، ولا كتابة فوق كتابة أو خارج الرسم، والأزرار تكفي للإصبع؛
// ثم سلاسل المقاسات تساوي طول الحمام وعرضه، واختيار اللون يغيّر كل الصور، وإخفاء المقاسات، وشكل المخطط، والصورة الدائرية بالأزرار والسحب ولوحة المفاتيح.
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), out = process.argv[2], bad = [], T = { html: 'text/html; charset=utf-8', jpg: 'image/jpeg', webp: 'image/webp' };
const server = http.createServer((q, r) => {
  if (q.url === '/frame') { r.writeHead(200, { 'content-type': T.html }); return r.end('<body style="margin:0"><iframe sandbox="allow-scripts" src="/bathroom-2.html" style="border:0;width:390px;height:840px"></iframe>'); }      // إطار معزول مثل رابط التشغيل
  const f = path.join(root, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'access-control-allow-origin': '*' }); fs.createReadStream(f).pipe(r);
});

const inspect = () => {
  const err = [], W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W) err.push('تمرير أفقي ' + document.documentElement.scrollWidth);
  for (const i of document.images) if (i.offsetParent && !i.naturalWidth) err.push('صورة لم تُحمّل ' + i.getAttribute('src'));
  for (const i of document.images) if (i.offsetParent && i.naturalWidth && Math.abs(i.naturalWidth / i.naturalHeight - i.getAttribute('width') / i.getAttribute('height')) > .01) err.push('مقاس الصورة لا يطابق المكتوب ' + i.getAttribute('src'));
  for (const b of document.querySelectorAll('button,.go')) { const r = b.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) err.push('زر صغير ' + b.textContent.trim()); }
  for (const e of document.querySelectorAll('body *')) if (!e.closest('svg') && e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13) err.push('كتابة صغيرة ' + e.textContent.trim().slice(0, 20));
  if (/undefined|NaN|\{\{/.test(document.body.innerText)) err.push('قيمة ناقصة في النص');
  // زوايا كل كتابة في الرسوم كما تظهر على الشاشة (حتى المائلة)، ثم هل تتقاطع اثنتان
  const quad = t => { const b = t.getBBox(), m = t.getScreenCTM(), p = 1.5; return [[b.x + p, b.y + p * 2], [b.x + b.width - p, b.y + p * 2], [b.x + b.width - p, b.y + b.height - p * 2], [b.x + p, b.y + b.height - p * 2]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); };
  const cross = (a, b) => { for (const q of [a, b]) for (let i = 0; i < 2; i++) { const n = [q[i + 1][1] - q[i][1], q[i][0] - q[i + 1][0]], s = z => z.map(v => v[0] * n[0] + v[1] * n[1]), A = s(a), B = s(b); if (Math.max(...A) <= Math.min(...B) || Math.max(...B) <= Math.min(...A)) return false; } return true; };
  for (const g of document.querySelectorAll('svg')) {
    const r = g.getBoundingClientRect(); if (!r.width) continue; const over = g.classList.contains('over'), q = [...g.querySelectorAll('text')].map(t => [t.textContent, quad(t)]);
    if (!q.length) err.push('رسم فارغ ' + g.id);
    if (/undefined|NaN/.test(g.innerHTML)) err.push('قيمة ناقصة في ' + g.id);
    q.forEach(([s, a], i) => {
      if (a.some(([x, y]) => x < (over ? 0 : r.left) - 1 || x > (over ? W : r.right) + 1 || y < r.top - 2 || y > r.bottom + 2)) err.push(`خارج الرسم ${g.id}: ${s}`);
      for (const [s2, b] of q.slice(i + 1)) if (cross(a, b)) err.push(`كتابة فوق كتابة ${g.id}: ${s} / ${s2}`);
    });
  }
  return err;
};

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/bathroom-2.html`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); let n = 0;
  const open = async (w, h, o = {}) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...o }), at = `${w}${o.colorScheme === 'dark' ? ' ليلي' : ''}`;
    page.on('pageerror', e => bad.push(`${at}: ${e.message}`)); page.on('console', m => m.type() === 'error' && bad.push(`${at}: ${m.text()}`));
    await page.goto(url + (o.hash || '')); await page.evaluate(() => document.fonts.ready); return page;
  };
  const ok = (v, s) => { n++; if (!v) bad.push(s); };
  const scrollAll = async p => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 50)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 250)); });
  await Promise.all([[360, 740], [390, 844, 'dark'], [820, 1180], [1180, 820, 'dark'], [1440, 900]].map(async ([w, h, dark]) => {
    const p = await open(w, h, { colorScheme: dark || 'light' });
    for (const [c, lines] of [['w', false], ['b', true], ['g', false]]) {
      await p.click(`.tabs [data-pick="${c}"]`); await p.click(lines ? '#asLines' : '#asPhoto'); await scrollAll(p);
      for (const e of await p.evaluate(inspect)) bad.push(`${w} ${c}${lines ? ' خطوط' : ''}: ${e}`); n++;
      if (out) await p.screenshot({ path: path.join(out, `bath2-${w}-${c}.png`), fullPage: true });
    }
    await p.close();
  }));
  // المقاسات: كل سلسلة تجمع إلى طول الحمام أو عرضه
  const p = await open(390, 844, { hasTouch: true }), G = JSON.parse(fs.readFileSync(path.join(root, 'src/bathroom2/geom.json')));
  const sums = await p.evaluate(() => {
    const o = {}; for (const id of ['plan', 'wallW', 'wallS']) { const rows = {}; for (const g of document.querySelectorAll(`#${id} .dim`)) { const l = g.querySelector('line'), v = (a) => +l.getAttribute(a), hz = Math.abs(v('y1') - v('y2')) < 1; (rows[(hz ? 'h' : 'v') + Math.round(hz ? v('y1') : v('x1'))] ||= []).push(+g.querySelector('text').textContent); } o[id] = rows; } return o;
  });
  const add = r => Math.round(r.reduce((a, b) => a + b, 0) * 10) / 10, has = (id, len, k) => Object.values(sums[id]).filter(r => r.length === k && Math.abs(add(r) - len) < .15).length;
  ok(has('plan', G.L, 1) === 1 && has('plan', G.L, 6) === 1, 'سلسلة الطول في المخطط لا تساوي طول الحمام'); ok(has('plan', G.W, 1) === 1 && has('plan', G.W, 2) === 1, 'سلسلة العرض في المخطط');
  ok(has('wallW', G.L, 5) === 2, 'سلسلتا جدار الشباكين لا تساويان طول الحمام ' + JSON.stringify(sums.wallW)); ok(has('wallS', G.W, 2) === 2, 'سلسلتا جدار المروش لا تساويان عرض الحمام');
  // التصرف: على مقاس الجوال
  ok(await p.getAttribute('.tabs [data-pick="w"]', 'aria-pressed') === 'true', 'الصفحة تبدأ بالأبيض');
  await p.click('[data-pick="g"]'); ok(await p.evaluate(() => [...document.querySelectorAll('[data-pic]')].every(i => i.getAttribute('src').endsWith('-g.webp'))), 'اللون يغيّر كل الصور');
  ok((await p.getAttribute('#plan image', 'href')).endsWith('plan-g.webp'), 'المخطط يتبع اللون'); ok(await p.locator('[data-c]:visible').count() === 1, 'وصف لون واحد يظهر');
  await p.locator('.nums').first().click(); ok(await p.locator('.over text').count() === 0, 'إخفاء المقاسات'); await p.locator('.nums').last().click(); ok(await p.locator('#longDims text').count() === 6 && await p.locator('#heroDims text').count() === 6, 'إظهار المقاسات');
  await p.reload(); ok(await p.getAttribute('.tabs [data-pick="g"]', 'aria-pressed') === 'true', 'اللون يبقى بعد إعادة التحميل');
  await p.locator('#view').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 });
  const shot = async () => (await p.locator('#view').screenshot()).toString('base64');
  await p.waitForTimeout(300); let was = await shot(); ok(was.length > 20000, 'الصورة الدائرية تُرسم');
  for (const name of ['الباب', 'الشباك', 'الكرسي', 'المغسلة', 'المروش']) { await p.click(`#spots >> text=${name}`); await p.waitForTimeout(900); const now = await shot(); ok(now !== was, 'زر ' + name + ' يدير الصورة'); was = now; if (out) await p.locator('#view').screenshot({ path: path.join(out, `look2-${name}.png`) }); }
  const b = await p.locator('#view').boundingBox(); await p.mouse.move(b.x + 250, b.y + 200); await p.mouse.down(); await p.mouse.move(b.x + 90, b.y + 210, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
  let now = await shot(); ok(now !== was, 'السحب يدير الصورة'); was = now; await p.focus('#pano'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(500); now = await shot(); ok(now !== was, 'الأسهم تدير الصورة');
  was = now; await p.click('.tabs [data-pick="b"]'); await p.waitForTimeout(1500); await p.locator('#view').scrollIntoViewIfNeeded(); now = await shot(); ok(now !== was, 'الصورة الدائرية تتبع اللون');
  await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height >= innerHeight - 1), 'التكبير يملأ الشاشة'); await p.click('#big'); await p.waitForTimeout(300); ok(await p.evaluate(() => document.getElementById('view').getBoundingClientRect().height < innerHeight), 'والتصغير يعيدها');
  // الصفحة في رابط التشغيل: داخل إطار معزول
  const q = await browser.newPage({ viewport: { width: 390, height: 844 } }); q.on('pageerror', e => bad.push('في الإطار: ' + e.message)); await q.goto(url.replace('bathroom-2.html', 'frame'));
  const f = q.frames()[1]; await f.waitForLoadState(); ok(await f.evaluate(() => !performance.getEntriesByType('resource').some(e => /pano-/.test(e.name))), 'الصورة الدائرية لا تُطلب قبل الاقتراب منها');
  await f.evaluate(() => document.getElementById('view').scrollIntoView({ behavior: 'instant' })); ok(await f.waitForFunction(() => document.getElementById('wait').hidden, null, { timeout: 15000 }).then(() => true, () => false), 'الصورة الدائرية تعمل داخل الإطار');
  await browser.close(); server.close();
  if (bad.length) { console.log(`أخطاء (${bad.length}):\n  ` + [...new Set(bad)].join('\n  ')); process.exit(1); }
  console.log(`لا أخطاء (${n} فحصًا)`);
})();
