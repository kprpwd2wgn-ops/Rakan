const $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
let photo = true, shown = true;

const over = () => { drawOver($('longDims'), 'long', shown); drawOver($('heroDims'), 'hero', shown); };
const plan = () => drawPlan($('plan'), { photo: photo && 'bathroom-2/plan.webp' });
function draw() { over(); plan(); drawWall($('wallW')); drawShower($('wallS')); drawMini($('now'), 'now'); drawMini($('then'), 'then'); }
let last = 0;
new ResizeObserver(() => { const w = document.documentElement.clientWidth; if (w !== last) { last = w; draw(); } }).observe(document.documentElement);
for (const q of ['longDims', 'heroDims']) new ResizeObserver(over).observe($(q));
document.fonts && document.fonts.ready.then(draw);
for (const b of all('.nums')) b.onclick = () => { shown = !shown; for (const x of all('.nums')) x.textContent = shown ? 'إخفاء المقاسات' : 'إظهار المقاسات'; over(); };
for (const [id, v] of [['asPhoto', true], ['asLines', false]]) $(id).onclick = () => { photo = v; $('asPhoto').setAttribute('aria-pressed', v); $('asLines').setAttribute('aria-pressed', !v); plan(); };
