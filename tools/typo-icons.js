// Draws the icons of Typo Hunters from its own drawings (src/typo/js/art.js): Chibby the copycat Typo under the magnifying glass.
// Writes typo-hunters-icon.png (180, the home-screen icon) and src/typo/fonts/favicon.png (48, put inside the page).
// usage: node tools/typo-icons.js [folder]      (with a folder: also a 512 picture there, to look at)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, 'src/typo', f)), win = {};
  new Function('window', 'document', rd('js/art.js') + '')(win, { createElement: () => ({}) });
  const ART = win.ART, font = rd('fonts/lilita.woff2').toString('base64'), ink = ART.INK;
  const html = `<style>@font-face{font-family:'Lilita One';src:url(data:font/woff2;base64,${font})}*{margin:0}body{width:512px;height:512px;overflow:hidden;position:relative;background:linear-gradient(160deg,#2a2f78,#5a3fae 58%,#e8739a)}
  .t{position:absolute;left:74px;top:40px;width:350px;height:350px}.t svg{width:100%;height:100%;overflow:visible}svg.w{position:absolute;inset:0}</style>
  <svg class="w" viewBox="0 0 512 512"><g fill="#fff"><circle cx="58" cy="82" r="6"/><circle cx="452" cy="60" r="7"/><circle cx="470" cy="190" r="5"/></g><path d="M0 512V420h52v-40h58v40h46v-24h60v30h52v-52h62v52h46v-34h58v34h40v-26h38v112Z" fill="#1f2556"/></svg>
  <svg class="w" viewBox="0 0 512 512"><path d="M368 356L452 444" stroke="${ink}" stroke-width="84" stroke-linecap="round"/><path d="M368 356L452 444" stroke="#ff6b57" stroke-width="56" stroke-linecap="round"/><circle cx="246" cy="226" r="186" fill="#d3efff" stroke="${ink}" stroke-width="52"/><circle cx="246" cy="226" r="186" fill="none" stroke="#ffcf33" stroke-width="28"/></svg>
  <div class="t">${ART.typo('copycat', 0, 'sly').replace(/<ellipse[^>]*opacity="\.18"\/>/, '')}</div>
  <svg class="w" viewBox="0 0 512 512"><path d="M112 168Q130 108 186 88" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".95"/></svg>`;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 512 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  const big = (await p.screenshot()).toString('base64');
  if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], 'typo-icon-512.png'), Buffer.from(big, 'base64'));
  for (const [file, n] of [['typo-hunters-icon.png', 180], ['src/typo/fonts/favicon.png', 48]]) {
    const small = await p.evaluate(async ([src, n]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); let c = i, w = 512; while (w / 2 >= n) { const d = document.createElement('canvas'); d.width = d.height = w = w / 2; d.getContext('2d').drawImage(c, 0, 0, w, w); c = d; } const d = document.createElement('canvas'); d.width = d.height = n; const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n, n); return d.toDataURL('image/png').split(',')[1]; }, [big, n]);
    fs.writeFileSync(path.join(root, file), Buffer.from(small, 'base64'));
  }
  await b.close(); console.log('icons written');
})();
