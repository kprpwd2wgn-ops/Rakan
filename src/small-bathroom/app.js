const $ = id => document.getElementById(id), DIR = 'small-bathroom/';
let photo = true, shown = true; const pick = { block: 10, sides: 1, std: false };

// المتر: السماكة وعدد الجدران ونوع الكرسي، والحكم بجملة
function metre() {
  drawMeter($('meter'), pick); const m = meter(pick), sm = v => `<span class="num">${n1(v)} سم</span>`, need = G.W + pick.block * pick.sides + 2 * G.FIN;
  $('judge').textContent = { good: 'يكفي للجلوس', tight: 'يكفي بصعوبة', edge: 'ضيق جدًا', no: 'لا يصلح' }[m.ok]; $('judge').className = 'judge ' + m.ok;
  $('why').innerHTML = (m.front > 0 ? `أمام الكرسي ${sm(m.front)}. ` : `الكرسي أطول من العرض الصافي (${sm(m.w)}).`) + (m.front <= 0 ? '' : m.knee > 0 ? `وتبعد ركبتا البالغ عن الجدار حوالي ${sm(Math.round(m.knee))}.` : 'وتصل ركبتا البالغ إلى الجدار.')
    + (m.w < G.W ? ` حتى يعود الصافي ${n1(G.W)} يكون العرض مع البلك ${sm(need)}.` : '');
  for (const b of document.querySelectorAll('[data-set]')) { const [k, v] = b.dataset.set.split(':'); b.setAttribute('aria-pressed', String(pick[k]) === v); }
}
for (const b of document.querySelectorAll('[data-set]')) b.addEventListener('click', () => { const [k, v] = b.dataset.set.split(':'); pick[k] = k === 'std' ? v === 'true' : +v; metre(); });

const plan = () => { drawPlan($('plan'), { photo: photo && DIR + 'plan.jpg' }); $('asPhoto').setAttribute('aria-pressed', photo); $('asLines').setAttribute('aria-pressed', !photo); };
$('asPhoto').onclick = () => { photo = true; plan(); }; $('asLines').onclick = () => { photo = false; plan(); };
$('nums').onclick = e => { shown = !shown; e.currentTarget.textContent = shown ? 'إخفاء المقاسات' : 'إظهار المقاسات'; drawHero($('heroDims'), shown); };
function draw() { drawHero($('heroDims'), shown); plan(); for (const w of 'LND') drawWall($('wall' + w), w); drawPoints($('pts')); metre(); }
let last = 0;
new ResizeObserver(() => { const w = document.documentElement.clientWidth; if (w !== last) { last = w; draw(); } }).observe(document.documentElement);
document.fonts && document.fonts.ready.then(draw);
