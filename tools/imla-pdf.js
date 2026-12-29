// يصنع «ورقة الأسرار» للطباعة: robo-imla/secrets.pdf، أربع صفحات A4، لكل باب صفحة فيها قواعده وأمثلتها، بأكبر خط تتسع له الصفحة.
// القواعد والخطوط والرسوم من الصفحة نفسها (robo-imla.html)، فأعد صنعها بعد كل تغيير في القواعد: node tools/imla-pdf.js [مجلد لصور الصفحات]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), out = path.join(root, 'robo-imla/secrets.pdf');
const CSS = `
@page{size:A4 portrait;margin:0}html,body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{min-height:0!important}
.pg{--k:1;width:210mm;height:297mm;padding:11mm 12mm 8mm;display:flex;flex-direction:column;gap:6mm;break-after:page;overflow:hidden;color:#22313A;direction:rtl;font:600 12.5pt/1.5 var(--ui)}.pg:last-child{break-after:auto}
.ph{display:flex;align-items:center;gap:5mm;border-radius:6mm;background:var(--dc);color:#fff;padding:3mm 6mm;height:29mm;flex:none}.ph .robo{height:27mm;width:auto;flex:none;margin-bottom:-3mm}.ph h1{font-size:23pt;line-height:1.25}.ph p{font-size:13pt;margin:0;opacity:.95}.ph .ls{margin-inline-start:auto;display:flex;gap:3mm;align-items:flex-end;background:#FFFDF6;border-radius:4mm;padding:2mm 4mm;height:21mm;flex:none}.ph .ls svg{height:16mm;width:auto}
.pc{columns:2;column-gap:6mm}.pc .rule{break-inside:avoid;box-shadow:none;border:.5mm solid #46566B;border-top:3mm solid var(--dc);border-radius:4mm;margin:0 0 5mm;max-width:none;padding:calc(3mm*var(--k)) 4mm;gap:calc(2mm*var(--k));background:#FFFDF6;display:flex}.pc .scw{display:none}.pc .rule h3{font-size:calc(15.5pt*var(--k))}.pc .rq{font-size:calc(12pt*var(--k));margin-top:-1mm}
.pc .rr{font-size:calc(12.5pt*var(--k));gap:3mm;padding-top:calc(2mm*var(--k));border-top:.35mm solid #D8DEDA}.pc .lt{min-width:calc(11mm*var(--k));height:calc(11.5mm*var(--k));font-size:calc(20pt*var(--k));border-radius:2.5mm;padding:0 1.5mm}.pc .ex{gap:1.6mm;margin-top:1mm}.pc .ex>.wd{font-size:calc(17.5pt*var(--k));line-height:1.65;min-height:0;padding:0 2.4mm;border-radius:2mm;background:#EFF5F2}
.pf{display:flex;justify-content:space-between;font-size:10pt;color:#5A6972;margin:auto 0 0;flex:none}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(root, 'robo-imla.html')); await p.waitForTimeout(200);
  const fit = await p.evaluate(async CSS => {
    const pages = DOORS.map((d, n) => `<section class="pg" style="--dc:var(--d${d.id})"><header class="ph">${ROBO('', { arm: 'point', mood: 'ok' })}<div><h1>${d.n}</h1><p>ورقة أسرار الإملاء</p></div><div class="ls">${d.L.map(c => CHR(c, colOf(c, d.id))).join('')}</div></header>
<div class="pc">${DR[d.id].st.filter(l => l.rule).map(l => RULECARD(l, { print: 1 })).join('')}</div>
<p class="pf"><span>روبو يشرح الإملاء</span><span>${AR(n + 1)} من ${AR(DOORS.length)}</span></p></section>`);
    document.head.append(el('<style>' + CSS + '</style>')); document.body.innerHTML = pages.join(''); await document.fonts.ready;
    return [...document.querySelectorAll('.pg')].map(s => {
      const wide = () => [...s.querySelectorAll('.rule,.ex')].some(x => x.scrollWidth > x.clientWidth + 1), full = () => s.querySelector('.pf').getBoundingClientRect().top - s.querySelector('.pc').getBoundingClientRect().bottom;
      for (let k = 1.3; k >= .7; k -= .02) { s.style.setProperty('--k', k.toFixed(2)); if (full() >= 0 && s.scrollHeight <= s.clientHeight + 1 && !wide()) return +k.toFixed(2); } return 0;
    });
  }, CSS);
  fit.forEach((k, i) => { if (k < .84) errs.push(`الصفحة ${i + 1}: خطها صغير أو لا تتسع (${k})`); });
  fs.mkdirSync(path.dirname(out), { recursive: true }); await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true }); await b.close();
  const n = +(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [out], { encoding: 'utf8' })) || [])[1]; if (n !== 4) errs.push('عدد الصفحات ' + n + ' لا 4');
  console.log(`${path.relative(root, out)}: ${n} صفحات، ${Math.round(fs.statSync(out).size / 1024)} كيلوبايت؛ حجم الخط: ${fit.join('، ')}`);
  if (process.argv[2]) execFileSync('pdftoppm', ['-r', '60', '-png', out, path.join(process.argv[2], 'secrets')]);
  if (errs.length) { console.log('أخطاء:\n' + errs.join('\n')); process.exit(1); }
})();
