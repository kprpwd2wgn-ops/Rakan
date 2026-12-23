// ملف الطباعة لصفحة «حمام بعرض متر» من الأرقام والرسوم نفسها: src/small-bathroom/print.html
// node tools/small-bathroom-pdf.js   ->  small-bathroom/plan.pdf   (بعد كل تغيير في geom.json أو draw.js أو page.html أو الصور؛ يبني الصفحة أيضًا)
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..'), PAGES = 4;
(async () => {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bath-')), 'print.html'), to = path.join(root, 'small-bathroom/plan.pdf'), errors = [];
  execFileSync('python3', [path.join(root, 'src/build.py'), 'smallbath'], { env: { ...process.env, PRINT_OUT: tmp }, stdio: 'inherit' });
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + tmp); await page.waitForLoadState('networkidle'); await page.evaluate(() => document.fonts.ready);
  if (!await page.evaluate(() => [...document.fonts].some(f => f.status === 'loaded'))) errors.push('لم يُحمَّل الخط');
  if (!await page.evaluate(() => document.getElementById('pic').naturalWidth)) errors.push('لم تُحمَّل الصورة');
  if (/undefined|NaN|\{\{|\/\*/.test(await page.evaluate(() => document.body.innerText))) errors.push('قيمة ناقصة في النص');
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: to, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="width:100%;text-align:center;font:9px sans-serif;color:#666"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  const n = (fs.readFileSync(to, 'latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length; if (n !== PAGES) errors.push(`عدد الصفحات ${n} بدل ${PAGES}`);
  console.log('wrote', path.relative(root, to), Math.round(fs.statSync(to).size / 1024) + ' KB', n + ' pages');
  await browser.close(); if (process.env.KEEP) console.log(tmp); else fs.rmSync(path.dirname(tmp), { recursive: true });
  if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
})();
