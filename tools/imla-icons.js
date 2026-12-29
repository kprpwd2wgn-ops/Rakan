// يرسم أيقونة «روبو يشرح الإملاء» من رسوم البرنامج نفسها (src/imla/js/art.js): روبو يطلّ من خلف لوحة عليها حرفان،
// ومعها أيقونة الصفحة الصغيرة.   الاستعمال: node tools/imla-icons.js [مجلد للتجربة بدل المكان الحقيقي]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, 'src/imla/js', f), 'utf8'), out = process.argv[2];
const { ROBO, CHR, COL } = new Function(rd('glyphs.js') + '\n' + rd('art.js') + '; return { ROBO, CHR, COL };')();
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const screw = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="5.6" fill="#AEBBC4" stroke="#46566B" stroke-width="2"/><path d="M-3.4 0H3.4" stroke="#46566B" stroke-width="2.2"/></g>`;
const hand = x => `<rect x="${x}" y="84" width="21" height="19" rx="9" fill="#7C6BF2" stroke="#4B3BC0" stroke-width="3"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="100%" height="100%">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9F2EC"/><stop offset="1" stop-color="#7CCBBB"/></linearGradient>
<pattern id="d" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.9" fill="#0E7C6B" opacity=".16"/></pattern></defs>
<rect width="180" height="180" fill="url(#g)"/><rect width="180" height="180" fill="url(#d)"/>
${place(ROBO('', { mood: 'ok' }), 27, 1, 126, 141)}
<rect x="9" y="97" width="162" height="78" rx="18" fill="#22313A"/><rect x="9" y="92" width="162" height="78" rx="18" fill="#FFFDF6" stroke="#46566B" stroke-width="5"/>
${hand(15)}${hand(144)}${screw(23, 156, 40)}${screw(157, 156, -35)}
${place(CHR('ى', COL['ى']), 86, 93, 64, 71)}${place(CHR('ة', COL['ة']), 31, 91, 52, 73)}
</svg>`;
(async () => {
  const b = await chromium.launch(), to = f => out ? path.join(out, path.basename(f)) : path.join(root, f);
  for (const [size, name] of [[180, 'robo-imla-icon-v2.png'], [192, 'robo-imla-icon-192.png'], [48, 'src/imla/fonts/favicon.png']]) {
    const p = await b.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await p.setContent(`<style>*{margin:0}body{width:${size}px;height:${size}px;overflow:hidden}</style>${svg}`);
    await p.screenshot({ path: to(name) }); await p.close(); console.log(to(name));
  }
  await b.close();
})();
