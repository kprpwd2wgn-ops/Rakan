// يرسم أيقونات «نداء المهمة» من رسم الصاروخ نفسه (src/mission/art.js): mission/icon-180|192|512.png وicon-mask.png
// usage: node tools/mission-icons.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const root = path.join(__dirname, '..'), art = fs.readFileSync(path.join(root, 'src/mission/art.js'), 'utf8');
  const ROCKET = new Function(art + ';return ROCKET')();
  const html = k => `<style>*{margin:0}body{width:512px;height:512px;overflow:hidden;background:linear-gradient(150deg,#20245f,#3b41a8 58%,#6a70dd);position:relative}
  .rocket{position:absolute;height:${368 * k}px;left:50%;top:50%;transform:translate(-50%,-50%) translate(${-14 * k}px,${8 * k}px) rotate(38deg)}.rocket .z{display:none}
  .s{position:absolute;inset:0;background:radial-gradient(5px 5px at 78px 110px,#fff,transparent),radial-gradient(7px 7px at 430px 400px,#ffe3a1,transparent),radial-gradient(4px 4px at 120px 372px,#fff,transparent),radial-gradient(5px 5px at 270px 62px,#cfd6ff,transparent),radial-gradient(4px 4px at 462px 236px,#fff,transparent)}
  svg.w{position:absolute;inset:0}</style><div class="s"></div><svg class="w" viewBox="0 0 512 512" fill="none" stroke="#ffc53d" stroke-width="${17 * k}" stroke-linecap="round"><g transform="translate(256 256) scale(${k}) translate(-256 -256)"><path d="M352 66q62 22 92 84"/><path d="M366 126q26 14 40 42"/></g></svg>${ROCKET('')}`;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 512 } });
  const shot = async (name, size, k) => {
    await p.setViewportSize({ width: 512, height: 512 }); await p.setContent(html(k)); const big = (await p.screenshot()).toString('base64');
    if (size === 512) return fs.writeFileSync(path.join(root, 'mission', name), Buffer.from(big, 'base64'));
    const small = await p.evaluate(async ([src, n]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, n, n); return c.toDataURL('image/png').split(',')[1]; }, [big, size]);
    fs.writeFileSync(path.join(root, 'mission', name), Buffer.from(small, 'base64'));
  };
  await shot('icon-512.png', 512, 1); await shot('icon-192.png', 192, 1); await shot('icon-180.png', 180, 1); await shot('icon-mask.png', 512, .74);
  await b.close(); console.log('icons written');
})();
