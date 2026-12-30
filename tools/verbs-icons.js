// أيقونة «فعلول يحوّل الأفعال»: فعلول نفسه، وخلفه ألوان الأزمنة الثلاثة (الماضي برتقالي، والمضارع أخضر، والأمر بنفسجي).
// يكتب verbs-icon-v2.png (١٨٠) و verbs-icon-192.png و src/verbs/fonts/favicon.png (٤٨).
// الاستعمال: node tools/verbs-icons.js [مجلد]     (مع مجلد: صورة ٥١٢ فيه للنظر)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const root = path.join(__dirname, '..'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 512 } });
  p.on('pageerror', e => { console.log('خطأ', e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(root, 'verbs.html')); await p.waitForTimeout(300);
  await p.evaluate(() => {
    const d = document.createElement('div'); d.id = 'ICON'; d.style.cssText = 'position:fixed;inset:0;z-index:999;background:#27B583'; document.body.append(d);
    d.innerHTML = `<svg viewBox="0 0 512 512" width="100%" height="100%" style="display:block"><rect width="512" height="512" fill="#F28C28"/><path d="M0 118Q170 60 330 150T512 214V512H0Z" fill="#27B583"/><path d="M0 330Q150 262 300 330T512 392V512H0Z" fill="#9464DB"/>
<g fill="#fff" opacity=".2"><circle cx="60" cy="52" r="15"/><circle cx="112" cy="24" r="8"/><circle cx="470" cy="60" r="11"/><circle cx="34" cy="212" r="10"/><circle cx="482" cy="306" r="9"/></g>
<path d="M-20 452Q200 414 540 446V492Q220 462-20 500Z" fill="#8A5A3B" stroke="#12352B" stroke-width="11" stroke-linejoin="round"/>
<g transform="translate(20 82) scale(1.98)" data-t="n" class="big">${CHAM({ t: 'n', skin: 'bands', cls: '' })}</g></svg>`;
  });
  await p.waitForTimeout(200);
  const at = async (n, f) => { // يُصوَّر كبيرًا ثم يُصغَّر حتى تبقى الحواف ناعمة
    const big = (await p.screenshot({ clip: { x: 0, y: 0, width: 512, height: 512 } })).toString('base64');
    const s = await p.evaluate(async ([src, n]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); let w = 512, c = i; while (w / 2 >= n) { const e = document.createElement('canvas'); e.width = e.height = w = w / 2; e.getContext('2d').drawImage(c, 0, 0, w, w); c = e; } const o = document.createElement('canvas'); o.width = o.height = n; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n, n); return o.toDataURL('image/png').split(',')[1]; }, [big, n]);
    fs.writeFileSync(f, Buffer.from(s, 'base64'));
  };
  for (const [f, n] of [['verbs-icon-v2.png', 180], ['verbs-icon-192.png', 192], ['src/verbs/fonts/favicon.png', 48]]) await at(n, path.join(root, f));
  if (process.argv[2]) await at(512, path.join(process.argv[2], 'verbs-icon-512.png'));
  await b.close(); console.log('كُتبت الأيقونات');
})();
