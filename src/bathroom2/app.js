const $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
let color = 'w', photo = true, shown = true;

const pic = (n, c = color) => `bathroom-2/${n}-${c}.webp`, planPic = () => photo && `bathroom-2/plan-${color}.webp`;
const over = () => { drawOver($('longDims'), 'long', shown); drawOver($('heroDims'), 'hero', shown); };
function draw() { over(); drawPlan($('plan'), { photo: planPic() }); drawWall($('wallW')); drawShower($('wallS')); drawMini($('now'), 'now'); drawMini($('then'), 'then'); }
function pick(c) {                     // اللون يغيّر كل الصور
  color = c;
  for (const b of all('[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === c);
  for (const p of all('[data-c]')) p.hidden = p.dataset.c !== c;
  for (const i of all('[data-pic]')) i.src = pic(i.dataset.pic);
  if (photo) drawPlan($('plan'), { photo: planPic() }); look();
}
for (const b of all('[data-pick]')) b.addEventListener('click', () => { pick(b.dataset.pick); try { history.replaceState(null, '', '#' + color); } catch {} });
let last = 0;
new ResizeObserver(() => { const w = document.documentElement.clientWidth; if (w !== last) { last = w; draw(); } }).observe(document.documentElement);
for (const q of ['longDims', 'heroDims']) new ResizeObserver(over).observe($(q));
document.fonts && document.fonts.ready.then(draw);
for (const b of all('.nums')) b.onclick = () => { shown = !shown; for (const x of all('.nums')) x.textContent = shown ? 'إخفاء المقاسات' : 'إظهار المقاسات'; over(); };
const plan = v => { photo = v; $('asPhoto').setAttribute('aria-pressed', v); $('asLines').setAttribute('aria-pressed', !v); drawPlan($('plan'), { photo: planPic() }); };
$('asPhoto').onclick = () => plan(true); $('asLines').onclick = () => plan(false);
