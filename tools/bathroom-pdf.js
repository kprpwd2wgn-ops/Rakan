// ملفات الطباعة لتصميم الحمام (واحد لكل نموذج) من الأرقام والرسوم نفسها: src/bathroom/print.html
// node tools/bathroom-pdf.js   ->  bathroom/plan-a.pdf وplan-b.pdf وplan-c.pdf   (بعد كل تغيير في geom.json أو draw.js أو الصور)
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, 'src/bathroom', f), 'utf8');
(async () => {
  const put = { '/*BASE*/': 'file://' + root + '/', '/*SVG*/': rd('svg.css'), '/*GEOM*/null': rd('geom.json'), '/*ANCHORS*/null': JSON.stringify(JSON.parse(rd('images.json')).pts), '/*DRAW*/': rd('draw.js') };
  let html = rd('print.html'); for (const k in put) html = html.split(k).join(put[k]);
  const G = JSON.parse(rd('geom.json')); G.b_center = G.L - G.models.b.basin.c;
  html = html.replace(/\{\{([\w.]+)\}\}/g, (_, k) => String(+k.split('.').reduce((o, q) => o[q], G).toFixed(1)));
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bath-')), 'print.html'); fs.writeFileSync(tmp, html);
  const browser = await chromium.launch(), errors = [];
  for (const m of 'abc') {
    const page = await browser.newPage(); page.on('pageerror', e => errors.push(m + ': ' + e.message));
    await page.goto('file://' + tmp + '#' + m); await page.waitForLoadState('networkidle'); await page.evaluate(() => document.fonts.ready);
    if (!await page.evaluate(() => [...document.fonts].some(f => f.status === 'loaded'))) errors.push(m + ': لم يُحمَّل الخط');
    if (!await page.evaluate(() => document.getElementById('pic').naturalWidth)) errors.push(m + ': لم تُحمَّل الصورة');
    await page.emulateMedia({ media: 'print' });
    const to = path.join(root, 'bathroom', `plan-${m}.pdf`);
    await page.pdf({ path: to, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;text-align:center;font:9px sans-serif;color:#666"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
    const n = (fs.readFileSync(to, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length; if (n !== 3) errors.push(`${m}: ${n} صفحات بدل 3`);
    console.log('wrote', path.relative(root, to), Math.round(fs.statSync(to).size / 1024) + ' KB', n + ' pages'); await page.close();
  }
  await browser.close(); fs.rmSync(path.dirname(tmp), { recursive: true });
  if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
})();
