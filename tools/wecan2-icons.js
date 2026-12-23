// روبو يشرح We Can! 3 — الجزء الثاني: draws the home-screen icons (180 and 192): Robo and Ollie at a lit window at night,
// with the part's number on a gold badge.   usage: node tools/wecan2-icons.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const { ROBO, OLLIE } = new Function(fs.readFileSync(path.join(root, 'src/wecan/art.js'), 'utf8').replace(/<\/script/g, '') + '; return { ROBO, OLLIE };')();
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="100%" height="100%">
<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18204d"/><stop offset="1" stop-color="#3b4aa5"/></linearGradient>
<radialGradient id="l" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#ffc648"/></radialGradient></defs>
<rect width="180" height="180" fill="url(#n)"/>
<g fill="#ffe9a8"><circle cx="16" cy="20" r="2"/><circle cx="166" cy="24" r="2.4"/><circle cx="12" cy="84" r="1.8"/><circle cx="169" cy="92" r="1.8"/></g>
<rect x="24" y="14" width="132" height="132" rx="14" fill="#fff"/><rect x="33" y="23" width="114" height="114" rx="8" fill="url(#l)"/>
<path d="M33 23h26c0 34-8 50-26 58z" fill="#ff8a5c"/><path d="M147 23h-26c0 34 8 50 26 58z" fill="#ff8a5c"/>
${place(ROBO('happy'), 60, 38, 82, 92)}${place(OLLIE(), 32, 88, 46, 46)}
<rect x="14" y="132" width="152" height="17" rx="8" fill="#ead9bd"/><rect x="14" y="144" width="152" height="9" rx="4.5" fill="#cdb68f"/>
<circle cx="146" cy="142" r="27" fill="#ffc93c" stroke="#fff" stroke-width="5"/><path d="M137 131c0 7 4 10 9 10s9-3 9-9M137 131v25" fill="none" stroke="#23214a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
(async () => {
  const b = await chromium.launch();
  for (const [size, name] of [[180, 'we-can-3-explain-2-icon-v2.png'], [192, 'we-can-3-explain-2-icon-192.png']]) {
    const p = await b.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await p.setContent(`<style>*{margin:0}body{width:${size}px;height:${size}px;overflow:hidden}</style>${svg}`);
    await p.screenshot({ path: path.join(root, name) }); await p.close(); console.log(name);
  }
  await b.close();
})();
