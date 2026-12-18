// Prints a paper test page to PDF files, one for each view the page shows by its address:
// #questions (the test the child answers) and #answers (the answer key), with page numbers at the foot.
// The page's own print rules (@page A4, what is hidden in print) decide the layout, as when printing from a browser.
// usage: node tools/paper-pdf.js we-can-3-paper-test.html we-can-3-paper-test
//   writes we-can-3-paper-test/test.pdf and we-can-3-paper-test/answers.pdf
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const file = path.resolve(process.argv[2] || 'we-can-3-paper-test.html');
  const out = path.resolve(process.argv[3] || path.basename(file, '.html'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  for (const [view, name] of [['questions', 'test.pdf'], ['answers', 'answers.pdf']]) {
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + file + '#' + view);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    // a web font comes in parts (latin, arabic ...) and only the parts the page uses are loaded,
    // so a font is missing when none of its parts loaded or one of them failed
    const fonts = await page.evaluate(() => [...document.fonts].map(f => [f.family.replace(/["']/g, ''), f.status]));
    const missing = [...new Set(fonts.map(f => f[0]))].filter(fam => !fonts.some(f => f[0] === fam && f[1] === 'loaded'));
    const failed = fonts.filter(f => f[1] === 'error').map(f => f[0]);
    if (missing.length || failed.length) errors.push(`${view}: fonts not loaded: ${[...new Set([...missing, ...failed])].join(', ')} (is fonts.googleapis.com reachable?)`);
    await page.emulateMedia({ media: 'print' });
    const to = path.join(out, name);
    await page.pdf({
      path: to, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;text-align:center;font:9px sans-serif;color:#666"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    });
    console.log('wrote ' + path.relative(process.cwd(), to) + ' (' + Math.round(fs.statSync(to).size / 1024) + ' KB)');
    await page.close();
  }
  await browser.close();
  if (errors.length) {
    console.log('ERRORS:\n' + errors.map(e => '  ' + e).join('\n'));
    process.exit(1);
  }
})();
