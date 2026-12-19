/* اختبار العلوم الورقي: fifty questions on the grade 3 science book (first term), one mark each, and their answer key.
   The questions and the key are made from the one list below, so they cannot disagree. Every answer was checked
   against the book's own words (the lessons of src/science/content/). u: the part of the book (0 «أعمل كالعلماء»,
   1–6 the chapters); a: the right answer (a choice's index, a letter's index, true/false, or the words to write). */
{
const BOOK = ['أعمل كالعلماء', 'الفصل ١: التعرف على المخلوقات الحية', 'الفصل ٢: المخلوقات الحية تنمو وتتغير',
  'الفصل ٣: المخلوقات الحية في النظام البيئي', 'الفصل ٤: التغيرات في النظام البيئي', 'الفصل ٥: الأرض تتغير', 'الفصل ٦: موارد الأرض'];

const PARTS = [
  {ar: 'الجزء الأول: الأسئلة الموضوعية', marks: 30, secs: [
    {L: 'السؤال الأول', k: 'pic', t: 'انظر إلى الصورة، وضع دائرة حول الإجابة الصحيحة.', short: 'الصور', q: [
      {u: 0, p: '🔍', s: 'العدسة المكبرة:', o: ['تقيس الطول', 'تكبّر الأشياء', 'تقيس الحرارة'], a: 1},
      {u: 1, p: '🌳', s: 'الشجرة:', o: ['مخلوق حي', 'شيء غير حي', 'لا تنمو أبدًا'], a: 0},
      {u: 2, p: '🐣', s: 'الكتكوت:', o: ['يولد حيًّا', 'ينبت من بذرة', 'يفقس من بيضة'], a: 2},
      {u: 3, p: '🪱', s: 'دودة الأرض:', o: ['منتج', 'محلل', 'آكل لحوم'], a: 1},
      {u: 4, p: '♻️', s: 'هذه العلامة تعني:', o: ['التدوير', 'الترشيد', 'التلوث'], a: 0},
      {u: 5, p: '🌋', s: 'البركان يغيّر سطح الأرض:', o: ['ببطء شديد', 'بسرعة', 'لا يغيّره'], a: 1},
      {u: 6, p: '🛢️', s: 'النفط مورد:', o: ['متجدد', 'لا ينفد أبدًا', 'غير متجدد'], a: 2},
    ]},
    {L: 'السؤال الثاني', k: 'mcq', t: 'ضع دائرة حول الإجابة الصحيحة.', short: 'اختيار من متعدد', q: [
      {u: 0, s: 'المعلومات التي نجمعها من الملاحظة والتجربة تسمى:', o: ['البيانات', 'الفرضية', 'الأدوات'], a: 0},
      {u: 1, s: 'الجزء الذي يثبّت النبات في التربة، ويمتص الماء والأملاح:', o: ['الساق', 'الجذور', 'الأوراق'], a: 1},
      {u: 2, s: 'تنتقل حبوب اللقاح من زهرة إلى أخرى عن طريق:', o: ['الجذور والسيقان', 'الرياح والحشرات', 'الصخور والتربة'], a: 1},
      {u: 2, s: 'أي هذه الحيوانات يشبه صغيره أبويه عندما يولد؟', o: ['الفراشة', 'الضفدع', 'الجمل'], a: 2},
      {u: 3, s: 'الحيوان الذي يصطاد حيوانات أخرى ويأكلها يسمى:', o: ['مفترسًا', 'فريسة', 'منتجًا'], a: 0},
      {u: 3, s: 'من أين يحصل آكل الأعشاب على غذائه؟', o: ['من الحيوانات', 'من النباتات', 'من الصخور'], a: 1},
      {u: 4, s: 'من الأشياء التي تلوّث الهواء:', o: ['زراعة الأشجار', 'إعادة التدوير', 'دخان المصانع'], a: 2},
      {u: 4, s: 'ماذا يحدث عندما يغطي الفيضان الأرض؟', o: ['تنجرف التربة والنباتات', 'تكثر الأشجار والأزهار', 'تجف الأنهار والبحيرات'], a: 0},
      {u: 5, s: 'أي مما يأتي يغيّر سطح الأرض بسرعة؟', o: ['التجوية', 'الزلزال', 'تكوّن التربة'], a: 1},
      {u: 6, s: 'أي مما يأتي مورد طاقة متجدد؟', o: ['الفحم الحجري', 'النفط', 'الرياح'], a: 2},
    ]},
    {L: 'السؤال الثالث', k: 'tf', t: 'ضع علامة (✓) أمام العبارة الصحيحة، وعلامة (✗) أمام العبارة الخطأ.', short: 'صواب أو خطأ', q: [
      {u: 0, s: 'أغسل يدي بالماء والصابون قبل كل نشاط وبعده.', a: true, why: 'من قواعد السلامة في العلوم.'},
      {u: 0, s: 'في الرحلات الميدانية يمكنني أن أذهب وحدي.', a: false, why: 'لا أذهب وحدي، بل أرافق معلمي أو أحد والديّ.'},
      {u: 1, s: 'الحوت يتنفس بالخياشيم مثل الأسماك.', a: false, why: 'الحوت يتنفس بالرئتين، فيصعد إلى سطح الماء ليأخذ الهواء.'},
      {u: 2, s: 'الطماطم ثمرة؛ لأنها تحتوي على البذور.', a: true, why: 'الثمرة جزء من النبات يحتوي على البذور.'},
      {u: 3, s: 'تبدأ السلسلة الغذائية دائمًا بمنتج، مثل النبات.', a: true, why: 'أول مخلوق حي في السلسلة الغذائية يسمى المنتج.'},
      {u: 4, s: 'قد تساعد الحرائق الطبيعية بعض النباتات على النمو.', a: true, why: 'يمكن لنباتات جديدة أن تنمو بعد الحريق.'},
      {u: 5, s: 'التعرية تحدث ببطء دائمًا، ولا تحدث بسرعة أبدًا.', a: false, why: 'تحدث بسرعة عندما تهب رياح قوية، أو تجري سيول سريعة.'},
      {u: 6, s: 'عاش البشر في زمن الديناصورات.', a: false, why: 'لم يكن هناك بشر عندما انقرضت الديناصورات.'},
    ]},
    {L: 'السؤال الرابع', k: 'match', t: 'صِل كل مصطلح بمعناه: اكتب حرف المعنى في المربع. هناك معنى زائد.', short: 'التوصيل',
      ans: ['بقايا أو آثار مخلوقات حية عاشت في الماضي البعيد.', 'إجابة متوقعة عن سؤال، يمكن اختبارها بتجربة.', 'استهلاك أقل كمية من الشيء.',
        'نقل الفتات الصخري من مكان إلى آخر.', 'سلسلة من التغيرات يمر بها المخلوق الحي في أثناء نموه.', 'مخلوقات حية تحلل بقايا النباتات والحيوانات بعد موتها.'], q: [
      {u: 0, s: 'الفرضية', a: 1},
      {u: 2, s: 'التحول', a: 4},
      {u: 3, s: 'المحللات', a: 5},
      {u: 5, s: 'التعرية', a: 3},
      {u: 6, s: 'الأحفورة', a: 0},
    ]},
  ]},
  {ar: 'الجزء الثاني: الأسئلة المقالية', marks: 20, secs: [
    {L: 'السؤال الخامس', k: 'fill', t: 'أكمل كل جملة بكلمة من الصندوق. هناك كلمة زائدة.', short: 'أكمل بكلمة من الصندوق',
      box: ['التجوية', 'الدبال', 'الخلايا', 'الوقود الأحفوري', 'عذراء', 'منتجات'], q: [
      {u: 1, s: 'تتكون أجسام جميع المخلوقات الحية من وحدات بناء صغيرة جدًّا تسمى ___.', a: 'الخلايا'},
      {u: 2, s: 'في دورة حياة الفراشة تكبر اليرقة، ثم تصير ___، ثم تخرج منها فراشة.', a: 'عذراء'},
      {u: 3, s: 'النباتات ___؛ لأنها تصنع غذاءها بنفسها.', a: 'منتجات'},
      {u: 5, s: 'تفتُّت الصخور إلى أجزاء أصغر يسمى ___.', a: 'التجوية'},
      {u: 6, s: 'النفط والغاز الطبيعي والفحم الحجري أنواع من ___.', a: 'الوقود الأحفوري'},
    ]},
    {L: 'السؤال السادس', k: 'label', t: 'اكتب اسم كل جزء مرقّم في الرسمتين.', short: 'أجزاء الرسمتين', draws: [
      {art: 'plantlab', title: 'أجزاء النبات', n: 4}, {art: 'earthlab', title: 'طبقات الأرض', n: 3}], q: [
      {u: 1, d: 0, k: 1, a: 'الزهرة', alt: 'الأزهار'},
      {u: 1, d: 0, k: 2, a: 'الورقة', alt: 'الأوراق'},
      {u: 1, d: 0, k: 3, a: 'الساق'},
      {u: 1, d: 0, k: 4, a: 'الجذور', alt: 'الجذر'},
      {u: 5, d: 1, k: 1, a: 'القشرة', alt: 'القشرة الأرضية'},
      {u: 5, d: 1, k: 2, a: 'الستار'},
      {u: 5, d: 1, k: 3, a: 'اللب'},
    ]},
    {L: 'السؤال السابع', k: 'table', t: 'وضع أحمد كمية الماء نفسها في أربعة أنواع من التربة، وقاس الزمن حتى جفت. اقرأ الجدول، ثم أجب.', short: 'اقرأ الجدول',
      table: {title: 'الزمن الذي استغرقته أنواع من التربة لتجف', head: ['نوع التربة', 'الزمن بالدقائق'], rows: [['الرملية', '٢٠'], ['الغرينية', '٣٠'], ['الطفلية', '٤٠'], ['الطينية', '٦٠']]}, q: [
      {u: 6, s: 'أي أنواع التربة جفّت أسرع؟', a: 'التربة الرملية (٢٠ دقيقة).'},
      {u: 6, s: 'أي أنواع التربة احتفظت بالماء مدة أطول؟', a: 'التربة الطينية (٦٠ دقيقة).'},
    ]},
    {L: 'السؤال الثامن', k: 'short', t: 'أجب باختصار.', short: 'أجب باختصار', q: [
      {u: 0, s: 'اذكر أداتين يستخدمهما العالِم في تجاربه.', w: 'two', a: 'أي أداتين، مثل: المسطرة، ميزان الحرارة، الساعة، العدسة المكبرة، الميزان.'},
      {u: 2, s: 'اكتب مراحل دورة حياة الضفدع بالترتيب.', w: 'seq', a: 'البيضة ← أبو ذنيبة ← الضفدع الصغير ← الضفدع المكتمل النمو.'},
      {u: 4, s: 'اذكر طريقتين يحمي بهما الإنسان بيئته.', w: 'two', a: 'أي طريقتين، مثل: الترشيد، التدوير، إعادة الاستخدام، التشجير (زراعة الأشجار).'},
    ]},
    {L: 'السؤال التاسع', k: 'short', t: 'فسّر: لماذا؟', short: 'فسّر', q: [
      {u: 3, s: 'لماذا يكون لون كثير من حيوانات الصحراء فاتحًا؟', w: 2, a: 'لأن اللون الفاتح يمنع امتصاص كمية كبيرة من الحرارة.'},
      {u: 4, s: 'لماذا تتعرض بعض المخلوقات الحية للانقراض؟', w: 2, a: 'لأنها لا تستطيع الهجرة أو التكيف عندما تتغير بيئتها، أو بسبب الصيد الجائر.'},
      {u: 6, s: 'لماذا يجب ألّا نسرف في استهلاك الوقود الأحفوري؟', w: 2, a: 'لأنه مورد غير متجدد يحتاج إلى ملايين السنين ليتكوّن، فإذا أسرفنا في استهلاكه نفد.'},
    ]},
  ]},
];

const LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const marks = n => n === 1 ? 'درجة واحدة' : n === 2 ? 'درجتان' : n <= 10 ? AR(n) + ' درجات' : AR(n) + ' درجة';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const ALL = [];
PARTS.forEach(P => P.secs.forEach(S => S.q.forEach(q => { ALL.push(q); q.n = ALL.length; })));

const num = q => `<b class="n">${AR(q.n)}</b>`;
const gaps = s => esc(s).replace('___', '<span class="gl"></span>');
const opts = q => `<span class="opts">${q.o.map((o, i) => `<span class="o"><i>${LET[i]}</i>${esc(o)}</span>`).join('')}</span>`;
const line = '<span class="ln"></span>';
const write = q => q.w === 'two' ? `<p class="two"><span><i>١</i>${line}</span><span><i>٢</i>${line}</span></p>` :
  q.w === 'seq' ? `<p class="seq4">${[1, 2, 3, 4].map(i => `<span><i>${AR(i)}</i>${line}</span>`).join('<b>←</b>')}</p>` :
  `<span class="lines">${line.repeat(q.w || 1)}</span>`;
const table = T => `<div class="tbw"><table class="dt"><caption>${esc(T.title)}</caption><thead><tr>${T.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` +
  `<tbody>${T.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const TEST = {
  pic: S => `<div class="cards">${S.q.map(q => `<div class="card">${num(q)}<span class="emo">${q.p}</span><span class="ct">${esc(q.s)}</span>${opts(q)}</div>`).join('')}</div>`,
  mcq: S => `<ol class="mcq">${S.q.map(q => `<li class="q">${num(q)}<div><p>${gaps(q.s)}</p>${opts(q)}</div></li>`).join('')}</ol>`,
  tf: S => `<ol class="tf">${S.q.map(q => `<li class="q">${num(q)}<p>${esc(q.s)}</p><span class="box"></span></li>`).join('')}</ol>`,
  match: S => `<div class="match"><ol class="pair">${S.q.map(q => `<li class="q">${num(q)}<p>${esc(q.s)}</p><span class="box"></span></li>`).join('')}</ol>` +
    `<ul class="ans">${S.ans.map((a, i) => `<li><i>${LET[i]}</i>${esc(a)}</li>`).join('')}</ul></div>`,
  fill: S => `<p class="wbox">${S.box.map(b => `<span>${esc(b)}</span>`).join('')}</p>` +
    `<ol class="fills">${S.q.map(q => `<li class="q">${num(q)}<p>${gaps(q.s)}</p></li>`).join('')}</ol>`,
  label: S => `<div class="draws">${S.draws.map((D, d) => `<div class="draw"><h4>${esc(D.title)}</h4><div class="art">${ART[D.art]}</div>` +
    S.q.filter(q => q.d === d).map(q => `<p class="lab">${num(q)}<span class="k">${AR(q.k)}</span>${line}</p>`).join('') + '</div>').join('')}</div>`,
  table: S => `<div class="tq">${table(S.table)}<ol class="ql">${S.q.map(q => `<li class="q">${num(q)}<div><p>${esc(q.s)}</p>${line}</div></li>`).join('')}</ol></div>`,
  short: S => `<ol class="ql">${S.q.map(q => `<li class="q">${num(q)}<div><p>${esc(q.s)}</p>${write(q)}</div></li>`).join('')}</ol>`,
};
const head = S => `<h3><b class="L">${S.L}</b><span class="t">${esc(S.t)}</span><em>${marks(S.q.length)}</em></h3>`;
const part = P => `<h2 class="part"><span>${esc(P.ar)}</span><span>${marks(P.marks)}</span></h2>` +
  P.secs.map(S => `<section>${head(S)}${TEST[S.k](S)}</section>`).join('');
document.getElementById('p1').innerHTML = part(PARTS[0]);
document.getElementById('p2').innerHTML = part(PARTS[1]);
document.getElementById('mascot').insertAdjacentHTML('afterbegin', ROBO());

const KEY = {
  pic: q => `<b>${LET[q.a]}</b> ${esc(q.o[q.a])}`,
  mcq: q => `<b>${LET[q.a]}</b> ${esc(q.o[q.a])}`,
  tf: q => `<b>${q.a ? '✓' : '✗'}</b><small class="i">${esc(q.why)}</small>`,
  match: q => `<b>${LET[q.a]}</b> ${esc(q.s)}`,
  fill: q => esc(q.a),
  label: q => `<b>${AR(q.k)}</b> ${esc(q.a)}${q.alt ? `<small class="i">أو ${esc(q.alt)}</small>` : ''}`,
  table: q => esc(q.a),
  short: q => esc(q.a),
};
const ksec = S => `<h4><b class="L">${S.L}</b>${esc(S.short)}</h4><ol class="${['short', 'table', 'tf'].includes(S.k) ? 'kl' : 'kg'}">` +
  S.q.map(q => `<li>${num(q)}<span>${KEY[S.k](q, S)}</span></li>`).join('') + '</ol>';
const kpart = P => `<h3>${esc(P.ar)} (${marks(P.marks)})</h3>` + P.secs.map(ksec).join('');
document.getElementById('k1').innerHTML = kpart(PARTS[0]);
document.getElementById('k2').innerHTML = kpart(PARTS[1]);

const span = ns => ns.map(AR).join('، ');
document.getElementById('rules').innerHTML = [
  'لكل سؤال درجة واحدة، والمجموع خمسون درجة.',
  `الأسئلة ${AR(1)}–${AR(30)}: الإجابة صحيحة أو خطأ، ولا تُقبل إجابتان لسؤال واحد.`,
  `الأسئلة ${AR(31)}–${AR(35)}: الكلمة من الصندوق، ولا يضر خطأ إملائي صغير.`,
  `الأسئلة ${AR(36)}–${AR(42)}: اسم الجزء أو الطبقة، ويُقبل المفرد أو الجمع.`,
  `السؤالان ${AR(43)} و${AR(44)}: اسم نوع التربة يكفي.`,
  `الأسئلة ${AR(45)}–${AR(50)}: الإجابة الكاملة درجة، والإجابة الناقصة نصف درجة؛ وفي ${AR(45)} و${AR(47)} تكفي أي إجابتين صحيحتين.`,
  `السؤال ${AR(46)}: المراحل الأربع بالترتيب درجة، والمراحل صحيحة بترتيب خطأ نصف درجة.`,
].map(r => `<li>${r}</li>`).join('');
document.getElementById('units').innerHTML = BOOK.map((name, u) => {
  const ns = ALL.filter(q => q.u === u).map(q => q.n);
  return `<tr><td>${esc(name)}</td><td>${span(ns)}</td><td>…… / ${AR(ns.length)}</td></tr>`;
}).join('');

const PDF = 'https://kprpwd2wgn-ops.github.io/Rakan/science-3-paper-test/';
const tabT = document.getElementById('tabT'), tabK = document.getElementById('tabK');
const pr = document.getElementById('print'), pdf = document.getElementById('pdf');
function show() {
  const k = location.hash === '#answers';
  document.body.classList.toggle('k', k);
  tabT.setAttribute('aria-pressed', String(!k));
  tabK.setAttribute('aria-pressed', String(k));
  pdf.href = PDF + (k ? 'answers.pdf' : 'test.pdf');
}
tabT.addEventListener('click', () => { location.hash = 'questions'; scrollTo(0, 0); });
tabK.addEventListener('click', () => { location.hash = 'answers'; scrollTo(0, 0); });
addEventListener('hashchange', show);
// the play link's frame ignores window.print, so only the GitHub copy (or a local file) shows the button
pr.hidden = !(location.protocol === 'file:' || /github\.io$/.test(location.hostname));
pr.addEventListener('click', () => window.print());
show();
}
