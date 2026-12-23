const $ = id => document.getElementById(id);
let model = 'c', photo = true, shown = true;

const planPic = () => photo && `bathroom/plan-${model}.jpg`;
function draw() {
  drawHero($('heroDims'), model, shown); drawPlan($('plan'), model, { photo: planPic() });
  drawBack($('wallB')); drawWall($('wallR'), model, 'R'); if (model !== 'a') drawWall($('wallL'), model, 'L');
  drawMini($('now'), 'now'); drawMini($('then'), model);
  if (model === 'c') { drawFront($('wallF')); drawChoice($('wayC'), false); drawChoice($('wayAlt'), true); drawMove($('way3'), 'door2'); drawMove($('way4'), 'tilt2'); }
  else { drawMove($('way1'), 'door'); drawMove($('way2'), 'tilt'); }
}
function pick(m) {
  model = m; document.body.className = m;
  for (const b of document.querySelectorAll('button[data-pick]')) b.setAttribute('aria-pressed', b.dataset.pick === m);
  $('heroPic').src = `bathroom/hero-${m}.webp`; draw(); look(m);
}
for (const b of document.querySelectorAll('[data-pick]')) b.addEventListener('click', e => { pick(b.dataset.pick); try { history.replaceState(null, '', '#' + model); } catch {} if (b.tagName === 'A') { e.preventDefault(); $('model').scrollIntoView(); } });
addEventListener('hashchange', () => { const m = location.hash.slice(1); if (/^[abc]$/.test(m) && m !== model) pick(m); });
let last = 0;
new ResizeObserver(() => { const w = document.documentElement.clientWidth; if (w !== last) { last = w; draw(); } }).observe(document.documentElement);
document.fonts && document.fonts.ready.then(draw);
$('nums').onclick = e => { shown = !shown; e.currentTarget.textContent = shown ? 'إخفاء المقاسات' : 'إظهار المقاسات'; drawHero($('heroDims'), model, shown); };
const plan = v => { photo = v; $('asPhoto').setAttribute('aria-pressed', v); $('asLines').setAttribute('aria-pressed', !v); drawPlan($('plan'), model, { photo: planPic() }); };
$('asPhoto').onclick = () => plan(true); $('asLines').onclick = () => plan(false);
