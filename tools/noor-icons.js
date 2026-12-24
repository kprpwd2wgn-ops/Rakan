// أيقونة «قافلة النور» مرسومة برسوم البرنامج نفسه: جمل القافلة وفانوسه أمام القمر.
// يكتب light-caravan-icon-v2.png (١٨٠) و light-caravan-icon-192.png و src/noor/fonts/favicon.png (٤٨).
// الاستعمال: node tools/noor-icons.js [مجلد]     (مع مجلد: صورة ٥١٢ فيه للنظر)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const root = path.join(__dirname, '..'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 700 } });
  p.on('pageerror', e => { console.log('خطأ', e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(root, 'light-caravan.html')); await p.waitForTimeout(400);
  const draw = n => p.evaluate(async n => {
    const S = 512, d = document.createElement('canvas'); d.width = d.height = S; const c = d.getContext('2d');
    let g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#0e1a44'); g.addColorStop(.55, '#33306f'); g.addColorStop(1, '#8c3f5e'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    for (const [x, y, r] of [[60, 70, 7], [446, 60, 8], [474, 186, 5], [36, 196, 5], [120, 34, 4], [386, 30, 4]]) { c.fillStyle = '#fff3cf'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? r * .38 : r * 1.5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); }
    g = c.createRadialGradient(256, 214, 60, 256, 214, 290); g.addColorStop(0, 'rgba(255,210,122,.75)'); g.addColorStop(1, 'rgba(255,210,122,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    g = c.createRadialGradient(220, 170, 20, 256, 214, 190); g.addColorStop(0, '#fff8df'); g.addColorStop(1, '#ffc85c'); c.fillStyle = g; c.beginPath(); c.arc(256, 214, 178, 0, 7); c.fill();
    const dune = (y, a, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, S); c.lineTo(0, y); c.bezierCurveTo(130, y - a, 250, y + a * .9, 360, y - a * .1); c.bezierCurveTo(420, y - a * .7, 470, y - a * .5, S, y - a * .2); c.lineTo(S, S); c.fill(); };
    dune(380, 34, '#c4683f'); dune(420, 24, '#8f3340');
    c.save(); c.translate(208, 436); P.camel(c, { s: 1.720, load: 1, blanket: '#b3262e' }, 0); c.restore();
    dune(470, 16, '#4f1c33');
    g = c.createRadialGradient(394, 372, 8, 394, 372, 170); g.addColorStop(0, 'rgba(255,236,160,1)'); g.addColorStop(.35, 'rgba(255,190,80,.5)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(210, 190, 302, 322);
    c.fillStyle = 'rgba(40,10,24,.55)'; c.beginPath(); c.ellipse(394, 462, 84, 14, 0, 0, 7); c.fill();
    OBJ.put(c, 'lantern', 394, 372, 222);
    let i = d, w = S; while (w / 2 >= n) { const e = document.createElement('canvas'); e.width = e.height = w = w / 2; e.getContext('2d').drawImage(i, 0, 0, w, w); i = e; } const o = document.createElement('canvas'); o.width = o.height = n; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, n, n); return o.toDataURL('image/png').split(',')[1];
  }, n);
  await draw(512); await p.waitForTimeout(500); // الرسوم تُحمّل أول مرة
  for (const [f, n] of [['light-caravan-icon-v2.png', 180], ['light-caravan-icon-192.png', 192], ['src/noor/fonts/favicon.png', 48]]) fs.writeFileSync(path.join(root, f), Buffer.from(await draw(n), 'base64'));
  if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], 'noor-icon-512.png'), Buffer.from(await draw(512), 'base64'));
  await b.close(); console.log('كُتبت الأيقونات');
})();
