// يرسم أيقونة «اقرأ مع سارا ورايان» من رسوم البرنامج نفسه (src/read/js/art.js): سارا ورايان وكتاب مفتوح.
//   node tools/read-icon.js   ->  read-with-sara-brian-icon-v2.png (180، لشاشة الآيباد) و read-with-sara-brian-icon-192.png
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), R = path.join(__dirname, '..');
const art = fs.readFileSync(path.join(R, 'src/read/js/art.js'), 'utf8');
const pic = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="100%" height="100%" style="display:block">
<rect width="180" height="180" fill="#2350f5"/><circle cx="90" cy="74" r="86" fill="#3d66ff"/><circle cx="90" cy="74" r="62" fill="#5b7cff"/>
<path d="M14 180v-26q0-34 36-34t36 34v26z" fill="#ff6f59"/><path d="M94 180v-26q0-34 36-34t36 34v26z" fill="#ffc93c"/>
<g transform="translate(55 78) scale(.98) rotate(-5)"><use href="#hS"/><use href="#mO"/></g><g transform="translate(127 80) scale(.98) rotate(5)"><use href="#hR"/><use href="#mS"/></g>
<path d="M22 130q36-12 68 5 32-17 68-5v44q-36-12-68 5-32-17-68-5z" fill="#1a3cc2"/><path d="M26 124q34-11 64 6 30-17 64-6v43q-34-11-64 6-30-17-64-6z" fill="#fff"/><path d="M90 130v43" stroke="#b9c8f5" stroke-width="3"/>
<g stroke-width="5" stroke-linecap="round" fill="none"><path d="M38 136q20-4 40 4" stroke="#ff6f59"/><path d="M38 148q20-4 40 4" stroke="#9db4ea"/><path d="M102 140q20-8 40-4" stroke="#0b7f70"/><path d="M102 152q20-8 40-4" stroke="#9db4ea"/></g>
<g fill="${'#ffc48f'}"><ellipse cx="25" cy="153" rx="9" ry="11"/></g><ellipse cx="155" cy="153" rx="9" ry="11" fill="#c68a5e"/></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent(`<!DOCTYPE html><html><body style="margin:0"><script>${art}</script><div id="i">${pic}</div></body></html>`);
  for (const [n, f] of [[180, 'v2'], [192, '192']]) {
    await p.setViewportSize({ width: n, height: n });
    if (!await p.evaluate(() => !!document.querySelector('#hS') && !!document.querySelector('#hR') && !!document.querySelector('#mO'))) throw new Error('رسوم سارا ورايان ليست في الصفحة');
    await p.screenshot({ path: path.join(R, `read-with-sara-brian-icon-${f}.png`) }); console.log('drawn', `read-with-sara-brian-icon-${f}.png`, n);
  }
  await b.close();
})();
