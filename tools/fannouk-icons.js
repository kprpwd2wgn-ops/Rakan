// أيقونة «مغامرة فنّوك»: فنّوك بقبعة القش أمام الشمس والكثبان، ومعه علامتا الضرب والقسمة.
// يكتب fannouk-icon-v2.png (١٨٠) و fannouk-icon-192.png و src/fannouk/favicon.png (٤٨)، ثم يُعاد البناء: python3 src/build.py fannouk
// الاستعمال: node tools/fannouk-icons.js [مجلد]     (مع مجلد: صورة ٥١٢ فيه للنظر)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const root = path.join(__dirname, '..'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 512 } });
  p.on('pageerror', e => { console.log('خطأ', e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(root, 'fannouk.html')); await p.waitForFunction(() => window.F && F.art && F.art.fannouk);
  await p.evaluate(() => {
    const d = document.createElement('div'); d.id = 'ICON'; d.style.cssText = 'position:fixed;inset:0;z-index:999;background:#1aa3c4'; document.body.append(d);
    const fox = F.art.fannouk({ fur: 'sand', wear: { head: 'straw', neck: 'scarf' }, mood: 'joy' });
    d.innerHTML = `<svg viewBox="0 0 512 512" width="100%" height="100%" style="display:block"><rect width="512" height="512" fill="#1593b5"/><circle cx="256" cy="250" r="214" fill="#ffd34d"/><circle cx="256" cy="250" r="168" fill="#ffe28a"/>
<path d="M0 386Q130 322 270 372T512 352V512H0Z" fill="#f2a94b"/><path d="M0 446Q170 392 330 440T512 430V512H0Z" fill="#df8a35"/></svg>
<div style="position:absolute;left:50%;top:46px;width:430px;transform:translateX(-50%)" id="FOX">${fox}</div>
<svg viewBox="0 0 512 512" width="100%" height="100%" style="position:absolute;inset:0"><g><circle cx="78" cy="428" r="62" fill="#fff"/><circle cx="78" cy="428" r="62" fill="none" stroke="#ff5c4d" stroke-width="12"/><path d="M54 404L102 452M102 404L54 452" stroke="#ff5c4d" stroke-width="19" stroke-linecap="round"/></g>
<g><circle cx="434" cy="428" r="62" fill="#fff"/><circle cx="434" cy="428" r="62" fill="none" stroke="#0b6488" stroke-width="12"/><path d="M402 428H466" stroke="#0b6488" stroke-width="18" stroke-linecap="round"/><circle cx="434" cy="399" r="11.500" fill="#0b6488"/><circle cx="434" cy="457" r="11.500" fill="#0b6488"/></g></svg>`;
    d.querySelectorAll('#FOX svg').forEach(s => { s.style.width = '100%'; s.style.height = 'auto'; s.style.display = 'block'; });
    document.querySelectorAll('#ICON *').forEach(e => { e.style.animation = 'none'; });
  });
  await p.waitForTimeout(200);
  const at = async (n, f) => { // يُصوَّر كبيرًا ثم يُصغَّر حتى تبقى الحواف ناعمة
    const big = (await p.screenshot({ clip: { x: 0, y: 0, width: 512, height: 512 } })).toString('base64');
    const s = await p.evaluate(async ([src, n]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); let w = 512, c = i; while (w / 2 >= n) { const e = document.createElement('canvas'); e.width = e.height = w = w / 2; e.getContext('2d').drawImage(c, 0, 0, w, w); c = e; } const o = document.createElement('canvas'); o.width = o.height = n; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n, n); return o.toDataURL('image/png').split(',')[1]; }, [big, n]);
    fs.writeFileSync(f, Buffer.from(s, 'base64'));
  };
  for (const [f, n] of [['fannouk-icon-v2.png', 180], ['fannouk-icon-192.png', 192], ['src/fannouk/favicon.png', 48]]) await at(n, path.join(root, f));
  if (process.argv[2]) await at(512, path.join(process.argv[2], 'fannouk-icon-512.png'));
  await b.close(); console.log('كُتبت الأيقونات');
})();
