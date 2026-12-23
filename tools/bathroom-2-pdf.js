// ملف الطباعة للحمام الثاني من الأرقام والرسوم نفسها: src/bathroom2/print.html
// node tools/bathroom-2-pdf.js   ->  bathroom-2/plan.pdf   (بعد كل تغيير في geom.json أو draw.js أو صور الباب)
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, 'src/bathroom2', f), 'utf8');
(async () => {
  const put = { '/*BASE*/': 'file://' + root + '/', '/*SVG*/': rd('svg.css'), '/*GEOM*/null': rd('geom.json'), '/*DRAW*/': rd('draw.js') };
  let html = rd('print.html'); for (const k in put) html = html.split(k).join(put[k]);
  const G = JSON.parse(rd('geom.json'));
  html = html.replace(/\{\{([\w.]+)\}\}/g, (_, k) => { const v = k.split('.').reduce((o, q) => o[q], G); if (typeof v !== 'number') throw Error('لا رقم باسم ' + k); return String(+(v + 1e-9).toFixed(1)); });
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bath-')), 'print.html'); fs.writeFileSync(tmp, html);
  const browser = await chromium.launch(), errors = [], page = await browser.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + tmp); await page.waitForLoadState('networkidle'); await page.evaluate(() => document.fonts.ready);
  if (!await page.evaluate(() => [...document.fonts].some(f => f.status === 'loaded'))) errors.push('لم يُحمَّل الخط');
  if (await page.evaluate(() => [...document.images].some(i => !i.naturalWidth))) errors.push('لم تُحمَّل صورة');
  // صور WebP تُحفظ في PDF بلا ضغط فيكبر الملف: تُحوَّل إلى JPEG صغيرة
  const pics = await page.evaluate(() => [...document.images].map(i => i.getAttribute('src')));
  await page.evaluate(async list => { for (const [i, src] of list.entries()) { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = 620; c.height = Math.round(620 * im.height / im.width); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); document.images[i].src = c.toDataURL('image/jpeg', .88); await document.images[i].decode(); } },
    pics.map(f => 'data:image/webp;base64,' + fs.readFileSync(path.join(root, f)).toString('base64')));
  await page.emulateMedia({ media: 'print' });
  const to = path.join(root, 'bathroom-2/plan.pdf');
  await page.pdf({ path: to, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;text-align:center;font:9px sans-serif;color:#666"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  const pages = (fs.readFileSync(to, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; if (pages !== 3) errors.push('الصفحات ' + pages + ' بدل 3');
  console.log('wrote bathroom-2/plan.pdf', Math.round(fs.statSync(to).size / 1024) + ' KB', pages + ' صفحات');
  await browser.close(); fs.rmSync(path.dirname(tmp), { recursive: true });
  if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
})();
