/* lessons.js — the twenty-one lessons: what each step says, the toy it uses, and three or four questions to finish.
   w: who speaks (f Fannouk, s Shaheen) · x: what they say · y: [toy, options] · z: what they say once it is done · q: a question */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F, Q = F.Q;
const m = (...p) => p.map(([a, b]) => ({q: () => Q.mul(a, b)})), d = (...p) => p.map(([a, b]) => ({q: () => Q.div(a, b)}));
const eq = (t, ks, op = '×') => ks.map(k => op === '×' ? [t, '×', k, t * k] : [t * k, '÷', t, k]);

const L = F.lessons = {
'sea-a': [
  {w: 'f', x: 'وجدنا ٣ محارات في قاع البحر! لنفتحها ونعدّ اللآلئ.', y: ['groups', {n: 3, k: 2}], z: 'في كل محارة لؤلؤتان. جمعنا العدد ٢ ثلاث مرات!'},
  {w: 's', x: 'الجمع المتكرر طويل… عندي طريقة أقصر! لنضغط عليه.', y: ['morph', {n: 3, k: 2}], z: 'علامة × تعني: مجموعات من. ٣ مجموعات من ٢ تساوي ٦.'},
  {w: 'f', x: 'والآن ٤ محارات. كم لؤلؤة فيها كلها؟', y: ['groups', {n: 4, k: 3, mul: 1}], z: '٤ مجموعات، في كل منها ٣ لآلئ: [4 × 3 = 12]'},
  {w: 's', x: 'أي صورة تعني [2 × 5]؟', y: ['pics', {opts: [{g: 2, k: 5}, {g: 2, k: 4}, {g: 3, k: 5}]}], z: 'أحسنتم! مجموعتان، في كل منهما ٥.'},
  {w: 'f', x: 'نرتب اللآلئ في صفوف أيضًا. لنضف صفًا بعد صف!', y: ['rows', {r: 3, c: 4}], z: '٣ صفوف، في كل صف ٤: [3 × 4 = 12]'},
  {w: 's', x: 'ماذا يحدث لو أدرنا الصفوف؟', y: ['turn', {r: 3, c: 4}], z: 'لم يتغير شيء! [3 × 4 = 4 × 3]'},
  ...m([2, 4], [3, 2], [2, 5])],
'sea-b': [
  {w: 'f', x: 'الضِّعف يعني أن نأخذ العدد مرتين. لنضاعف ٤!', y: ['double', {n: 4, times: 1}], z: 'ضِعف ٤ هو ٨، لأن [2 × 4 = 8]'},
  {w: 'f', x: 'والآن لنضاعف ٧.', y: ['double', {n: 7, times: 1}], z: 'سبعة وسبعة: [2 × 7 = 14]'},
  {w: 's', x: 'لنقفز اثنين اثنين!', y: ['line', {t: 2, n: 9}], z: 'كل نواتج جدول ٢ أعداد زوجية.'},
  {w: 'f', x: 'محارة واحدة فقط. ماذا فيها؟', y: ['groups', {n: 1, k: 6, mul: 1}], z: 'أي عدد نضربه في ١ يبقى كما هو.'},
  {w: 'f', x: 'وهذه ٤ محارات. لنفتحها!', y: ['groups', {n: 4, k: 0, mul: 1}], z: 'كلها فارغة! أي عدد نضربه في صفر يساوي صفرًا.'},
  ...m([2, 6], [1, 9], [0, 5], [2, 8])],
'sea-c': [
  {w: 'f', x: 'معنا ١٢ لؤلؤة و٣ أصدقاء. لنوزعها بالعدل!', y: ['share', {c: 12, d: 3}], z: 'أخذ كل صديق ٤ لآلئ. هذه هي القسمة!'},
  {w: 's', x: 'والآن ١٠ لآلئ لصديقين.', y: ['share', {c: 10, d: 2}], z: 'القسمة على ٢ هي النصف. نصف ١٠ هو ٥.'},
  {w: 'f', x: 'لنأخذ نصف ١٤.', y: ['halve', {n: 14, times: 1}], z: 'نصف ١٤ هو ٧، لأن [2 × 7 = 14]'},
  {w: 's', x: 'أي توزيع عادل؟', y: ['pics', {opts: [{set: [4, 4]}, {set: [5, 3]}, {set: [6, 2]}]}], z: 'نعم! في القسمة يأخذ الجميع النصيب نفسه.'},
  ...d([2, 3], [2, 5], [2, 8], [2, 6])],
'oasis-a': [
  {w: 'f', x: 'العدّ بالعشرات سهل. لنقفز!', y: ['line', {t: 10, n: 9}], z: 'كل ناتج في جدول ١٠ ينتهي بصفر.'},
  {w: 's', x: 'لنضع ٤ صفوف، في كل صف ١٠.', y: ['rows', {r: 4, c: 10}], z: 'نكتب ٤ ونضع صفرًا على يمينها: [4 × 10 = 40]'},
  {w: 'f', x: 'في كل يد ٥ أصابع. كم إصبعًا في ٤ أيدٍ؟', y: ['groups', {n: 4, k: 5, mul: 1, pic: () => F.handPic()}], z: 'خمسة، عشرة، خمسة عشر، عشرون!'},
  {w: 's', x: 'الخمسة نصف العشرة! معنا ١٠ صفوف، لنأخذ نصفها.', y: ['half', {c: 6}], z: 'نصف ٦٠ هو ٣٠، إذن [5 × 6 = 30]'},
  {w: 'f', x: 'الساعة تعدّ بالخمسات! لنضغط على أرقامها.', y: ['clock', {}], z: 'كل رقم على الساعة يساوي ٥ دقائق.'},
  ...m([10, 7], [5, 3], [5, 8], [5, 6])],
'oasis-b': [
  {w: 'f', x: 'هذه عائلة الأرقام: ٣ و٥ و١٥. ماذا تصنع معًا؟', y: ['family', {a: 3, b: 5}], z: '٣ أرقام صنعت ٤ معادلات! القسمة عكس الضرب.'},
  {w: 's', x: 'كم قفزة من ٥ حتى نصل إلى ٢٠؟', y: ['line', {t: 5, goal: 20}], z: '٤ قفزات، إذن [20 ÷ 5 = 4]'},
  {w: 'f', x: 'القسمة على ١٠ سهلة جدًا. لنضغط على الأصفار!', y: ['dropzero', {list: [60, 90, 30]}], z: 'نحذف الصفر، وهذا كل شيء!'},
  {w: 's', x: 'لنوزع ٢٠ تمرة على ٥ أصدقاء.', y: ['share', {c: 20, d: 5, it: 'date'}], z: 'لكل صديق ٤ تمرات، لأن [5 × 4 = 20]'},
  ...d([5, 7], [10, 8], [5, 9], [5, 5])],
'souq-a': [
  {w: 'f', x: 'في السوق ٣ سلال تمر. لنفتحها!', y: ['groups', {n: 3, k: 4, it: 'date', box: 'basket', mul: 1}], z: 'في السلال كلها ١٢ تمرة.'},
  {w: 's', x: 'لجدول ٣ حيلة: نأخذ الضِّعف، ثم نضيف مرة أخرى.', y: ['split', {c: 6, p: [2, 1]}], z: 'ضِعف ٦ هو ١٢، ومعها ٦ أخرى تصير ١٨.'},
  {w: 'f', x: 'لنجرب الحيلة مع ٨.', y: ['split', {c: 8, p: [2, 1]}], z: 'ستة عشر وثمانية: [3 × 8 = 24]'},
  {w: 's', x: 'لنقفز ثلاثة ثلاثة!', y: ['line', {t: 3, n: 9}], z: 'هذا جدول ٣ كله بالقفز!'},
  ...m([3, 4], [3, 7], [3, 6], [3, 9])],
'souq-b': [
  {w: 'f', x: 'معنا ١٥ تمرة، وكل كيس يسع ٣. كم كيسًا نملأ؟', y: ['bundle', {c: 15, d: 3}], z: 'ملأنا ٥ أكياس! القسمة تخبرنا بعدد المجموعات.'},
  {w: 's', x: 'والآن نوزع ١٥ تمرة على ٣ أصدقاء.', y: ['share', {c: 15, d: 3, it: 'date'}], z: 'لكل صديق ٥ تمرات. سؤالان مختلفان، والقسمة واحدة!'},
  {w: 'f', x: 'كم قفزة من ٣ حتى نصل إلى ٢٤؟', y: ['line', {t: 3, goal: 24}], z: '٨ قفزات، إذن [24 ÷ 3 = 8]'},
  ...d([3, 4], [3, 7], [3, 9], [3, 6])],
'dunes-a': [
  {w: 'f', x: 'لكل جمل ٤ أرجل. كم رِجلًا لثلاثة جمال؟', y: ['groups', {n: 3, k: 4, mul: 1, pic: i => A.camel({coat: ['tan', 'cream', 'brown'][i - 1]})}], z: 'أربعة، ثمانية، اثنا عشر!'},
  {w: 's', x: 'لجدول ٤ حيلة سهلة: الضِّعف، ثم الضِّعف مرة أخرى!', y: ['double', {n: 6, times: 2}], z: 'ستة، ثم ١٢، ثم ٢٤. إذن [4 × 6 = 24]'},
  {w: 'f', x: 'لنجرب مع ٧.', y: ['double', {n: 7, times: 2}], z: 'سبعة، ثم ١٤، ثم ٢٨. إذن [4 × 7 = 28]'},
  ...m([4, 3], [4, 5], [4, 8], [4, 6])],
'dunes-b': [
  {w: 'f', x: 'القسمة على ٤ هي النصف، ثم النصف!', y: ['halve', {n: 24, times: 2}], z: 'نصف ٢٤ هو ١٢، ونصف ١٢ هو ٦.'},
  {w: 's', x: 'لنوزع ٢٠ تمرة على ٤ جمال.', y: ['share', {c: 20, d: 4, it: 'date', who: 'camel'}], z: 'لكل جمل ٥ تمرات: [20 ÷ 4 = 5]'},
  {w: 'f', x: 'عائلة جديدة: ٤ و٨ و٣٢.', y: ['family', {a: 4, b: 8}], z: 'من يعرف الضرب يعرف القسمة!'},
  ...d([4, 4], [4, 7], [4, 9], [4, 8])],
'rocks-a': [
  {w: 'f', x: 'لجدول ٦ نأخذ ٥ صفوف، ثم نضيف صفًا.', y: ['split', {c: 7, p: [5, 1]}], z: 'خمسة وثلاثون وسبعة: [6 × 7 = 42]'},
  {w: 's', x: 'مرة أخرى مع ٨.', y: ['split', {c: 8, p: [5, 1]}], z: 'أربعون وثمانية: [6 × 8 = 48]'},
  {w: 'f', x: 'للعدد ٦ سرّ مع الأعداد الزوجية. لنكشفه!', y: ['table', {list: eq(6, [2, 4, 6, 8]), mark: 'ones'}], z: 'رقم الآحاد هو العدد نفسه! ٤ تعطي ٢٤، و٨ تعطي ٤٨.'},
  ...m([6, 3], [6, 6], [6, 7], [6, 9])],
'rocks-b': [
  {w: 'f', x: 'كم ستة في ٤٢؟ لنقفز ونعدّ!', y: ['line', {t: 6, goal: 42}], z: '٧ قفزات، لأن [6 × 7 = 42]'},
  {w: 's', x: 'حين نرى القسمة نفكر في الضرب.', y: ['family', {a: 6, b: 9}], z: 'ستة في كم يساوي ٥٤؟ في ٩!'},
  {w: 'f', x: 'معنا ١٨ حجرًا كريمًا، ونضع في كل كيس ٦.', y: ['bundle', {c: 18, d: 6, it: 'gem'}], z: '٣ أكياس: [18 ÷ 6 = 3]'},
  ...d([6, 4], [6, 8]), {q: () => Q.miss(6, 6)}, ...d([6, 5])],
'forest-a': [
  {w: 'f', x: 'جدول ٩ جار العشرة! معنا ١٠ صفوف، لنحذف صفًا.', y: ['minus', {c: 6}], z: 'ستون ناقص ستة: [9 × 6 = 54]'},
  {w: 's', x: 'وهذه حيلة الأصابع! لنضغط على الإصبع الرابعة.', y: ['fingers', {mid: 'قبلها ٣ أصابع، وبعدها ٦: [9 × 4 = 36]. لنجرب أصابع أخرى!'}], z: 'الأصابع قبلها عشرات، وبعدها آحاد. جدول ٩ في أيدينا!'},
  {w: 'f', x: 'لننظر إلى جدول ٩ كاملًا.', y: ['table', {list: eq(9, F.range(2, 10)), mark: 'digits'}], z: 'العشرات تزيد، والآحاد تنقص، ومجموع الرقمين ٩ دائمًا!'},
  ...m([9, 3], [9, 7], [9, 8], [9, 5])],
'forest-b': [
  {w: 'f', x: 'في القسمة على ٩ سرّ جميل. لننظر إلى العشرات!', y: ['table', {list: eq(9, F.range(2, 9), '÷'), mark: 'tens'}], z: 'الجواب أكبر من رقم العشرات بواحد!'},
  {w: 's', x: 'عائلة ٨ و٩ و٧٢.', y: ['family', {a: 9, b: 8}], z: '٤ معادلات من ٣ أرقام.'},
  {w: 'f', x: 'قطفنا ٢٧ ثمرة، ونضع في كل كيس ٩.', y: ['bundle', {c: 27, d: 9, it: 'berry'}], z: '٣ أكياس: [27 ÷ 9 = 3]'},
  ...d([9, 4], [9, 6], [9, 7], [9, 9])],
'cave-a': [
  {w: 'f', x: 'لجدول ٨ نضاعف ٣ مرات!', y: ['double', {n: 6, times: 3}], z: '١٢، ثم ٢٤، ثم ٤٨. إذن [8 × 6 = 48]'},
  {w: 's', x: 'أو نأخذ ٤ صفوف، ثم ٤ صفوف أخرى.', y: ['split', {c: 7, p: [4, 4]}], z: 'تذكّروا: خمسة، ستة، سبعة، ثمانية! [56 = 7 × 8]'},
  {w: 'f', x: 'لكل عنكبوت ٨ أرجل. لنعدّها!', y: ['groups', {n: 3, k: 8, mul: 1, pic: () => A.boss('spider', 'friend')}], z: 'ثمانية، ستة عشر، أربعة وعشرون!'},
  ...m([8, 3], [8, 5], [8, 7], [8, 8])],
'cave-b': [
  {w: 'f', x: 'للقسمة على ٨ نأخذ النصف ٣ مرات.', y: ['halve', {n: 40, times: 3}], z: 'أربعون، ثم ٢٠، ثم ١٠، ثم ٥!'},
  {w: 's', x: 'كم ثمانية في ٤٨؟', y: ['line', {t: 8, goal: 48}], z: '٦ قفزات، إذن [48 ÷ 8 = 6]'},
  {w: 'f', x: 'هذه أصعب عائلة: ٧ و٨ و٥٦.', y: ['family', {a: 8, b: 7}], z: 'لم تعد صعبة! خمسة، ستة، سبعة، ثمانية.'},
  ...d([8, 4], [8, 7], [8, 9], [8, 8])],
'snow-a': [
  {w: 'f', x: 'لجدول ٧ نأخذ ٥ صفوف، ثم صفّين.', y: ['split', {c: 6, p: [5, 2]}], z: 'ثلاثون واثنا عشر: [7 × 6 = 42]'},
  {w: 's', x: 'خبر سار! نعرف معظم جدول ٧ من قبل. لنضئه!', y: ['known', {t: 7}], z: 'لم يبق إلا سؤال واحد جديد: ٧ في ٧.'},
  {w: 'f', x: 'لنكتشف ٧ في ٧!', y: ['split', {c: 7, p: [5, 2]}], z: 'خمسة وثلاثون وأربعة عشر: [7 × 7 = 49]'},
  ...m([7, 4], [7, 6], [7, 8], [7, 7])],
'snow-b': [
  {w: 'f', x: 'في الأسبوع ٧ أيام. لنضف ٣ أسابيع!', y: ['weeks', {n: 3}], z: 'في ٣ أسابيع ٢١ يومًا.'},
  {w: 's', x: 'كم أسبوعًا في ٣٥ يومًا؟', y: ['weeks', {goal: 35}], z: '٥ أسابيع: [35 ÷ 7 = 5]'},
  {w: 'f', x: 'عائلة ٧ و٩ و٦٣.', y: ['family', {a: 7, b: 9}], z: 'سبعة في تسعة: ثلاثة وستون.'},
  ...d([7, 4], [7, 6], [7, 8], [7, 7])],
'clouds-a': [
  {w: 'f', x: 'جدول ١١ مثل المرآة! لنكشفه.', y: ['table', {list: eq(11, F.range(2, 9)), mark: 'digits'}], z: 'الرقم يظهر مرتين: [11 × 6 = 66]'},
  {w: 's', x: 'لجدول ١٢ نقسم العدد إلى ١٠ و٢.', y: ['area', {a: 12, b: 6}], z: 'ستون واثنا عشر: [12 × 6 = 72]'},
  {w: 'f', x: 'لنجرب ١٢ في ٤.', y: ['area', {a: 12, b: 4}], z: 'أربعون وثمانية: [12 × 4 = 48]'},
  ...m([11, 7], [12, 3], [12, 5], [11, 9])],
'clouds-b': [
  {w: 'f', x: 'معنا ١٣ قطرة مطر و٤ غيوم. لنوزعها!', y: ['share', {c: 13, d: 4, it: 'drop', who: 'cloud'}], z: 'لكل غيمة ٣ قطرات، وبقيت واحدة. نسميها الباقي.'},
  {w: 's', x: 'والآن ١٧ قطرة على ٥ غيوم.', y: ['share', {c: 17, d: 5, it: 'drop', who: 'cloud'}], z: 'الباقي ٢. وهو دائمًا أصغر من العدد الذي نقسم عليه.'},
  {w: 'f', x: 'معنا ٢٠ عصفورًا، وكل سلة تسع ٦.', y: ['bundle', {c: 20, d: 6, it: 'bird'}], z: 'ملأنا ٣ سلال، وبقي عصفوران.'},
  {q: () => Q.rem(11, 2)}, {q: () => Q.rem(14, 4)}, {q: () => Q.rem(23, 5)}],
'space-a': [
  {w: 'f', x: 'كيف نحسب ١٤ في ٣؟ نقسم ١٤ إلى ١٠ و٤!', y: ['area', {a: 14, b: 3}], z: 'ثلاثون واثنا عشر: [14 × 3 = 42]'},
  {w: 's', x: 'وهذا أكبر: ٢٣ في ٤.', y: ['area', {a: 23, b: 4}], z: 'ثمانون واثنا عشر: [23 × 4 = 92]'},
  {w: 'f', x: 'وإذا كان العدد ينتهي بصفر؟ لنكتشف!', y: ['table', {list: [[3, '×', 4, 12], [30, '×', 4, 120], [6, '×', 2, 12], [60, '×', 2, 120]]}], z: 'نضرب، ثم نضع الصفر في آخر الناتج.'},
  ...m([13, 3], [15, 4], [21, 4], [16, 5])],
'space-b': [
  {w: 'f', x: 'لنوزع ٤٨ نجمة على ٤ كواكب. العشرات أولًا!', y: ['chunk', {c: 48, d: 4}], z: 'لكل كوكب عشرة واثنان: [48 ÷ 4 = 12]'},
  {w: 's', x: 'والآن ٦٣ على ٣.', y: ['chunk', {c: 63, d: 3}], z: 'عشرون وواحد: [63 ÷ 3 = 21]'},
  {w: 'f', x: 'وإذا بقيت عشرة لا تكفي الجميع؟ نفكّها!', y: ['chunk', {c: 52, d: 4}], z: 'عشرة وثلاثة: [52 ÷ 4 = 13]'},
  ...d([3, 12], [4, 21], [5, 13], [8, 12])],
};

/* ---------- playing a lesson ---------- */
F.screens.lesson = (root, s, sc) => {
  const w = F.worlds[s.w], key = w.k + '-' + s.id, steps = L[key], asks = steps.filter(x => x.q).length;
  const G = F.frame(root, s, {total: asks}); let i = -1;
  root.classList.add('lesson'); G.tick = () => {};                    // the bar follows the steps, not the answers
  G.play.innerHTML = '<div class="lcard card sadu"><div class="toy"></div><div class="leq" aria-live="polite"></div><div class="tally" hidden></div></div>';
  const box = $('.lcard', root), toy = F.fit($('.toy', root)), leq = $('.leq', root), tally = $('.tally', root);
  const talk = el(`<div class="ltalk"><div class="who"></div><div class="say side"><span class="tx"></span>${F.speakBtn()}</div></div>`), act = el('<div class="lact"></div>');
  G.ans.before(talk); G.ans.before(act);
  /* how: at once; 'after' the number being said is over; or only when it is 'quiet' */
  const speak = (who, text, vid, mood, how) => {
    $('.who', talk).innerHTML = who === 's' ? A.shaheen({mood}) : A.fannouk({mood}); $('.tx', talk).innerHTML = F.t(text); talk.classList.remove('in'); void talk.offsetWidth; talk.classList.add('in');
    const b = $('.speak', talk); b.hidden = !F.audio.can(vid); b.onclick = () => F.audio.say(vid, true);
    if (how === 'after') F.audio.after(vid, () => sc.live); else if (how !== 'quiet' || !F.audio.busy) F.audio.say(vid);
  };
  /* a counted number is always heard to its end: «twenty-seven» cut in half says «seven». A press that comes sooner is kept and done right after it */
  let telling = null, kept = null;
  for (const place of [toy, act]) place.addEventListener('click', e => { if (!telling) return; e.stopPropagation(); e.preventDefault(); if (place === act) kept = 0; else if (kept !== 0 && !(kept && e.target === toy)) kept = e.target; }, true);
  const tellNumber = n => {
    const p = telling = F.audio.say('n-' + n); kept = null;
    const free = () => { if (telling !== p) return; telling = null; const t = kept === 0 ? $('.btn', act) : kept; kept = null; if (sc.live && t?.isConnected) t.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true})); };
    p.then(free); sc.after(2200, free);                              // a sound that never ends must not hold the lesson
  };
  const next = () => {
    if (!sc.live) return; telling = kept = null; i++; G.bar(i / steps.length); act.replaceChildren(); G.ans.replaceChildren(); leq.replaceChildren(); tally.hidden = true; G.qbox.hidden = true; toy.onclick = null; toy.replaceChildren(); delete toy.dataset.over;
    const st = steps[i]; if (!st) { root.classList.remove('asking'); return end(); }
    if (st.q) return ask(st);
    root.classList.remove('asking'); G.q = null;
    speak(st.w, st.x, `l-${key}-${i + 1}a`, 'smile');
    const c = {
      sc, busy: 0,
      eq: (parts, labs) => { leq.innerHTML = labs ? `<span class="eq lab" dir="${F.dir()}">${parts.map(p => typeof p === 'number' ? `<b data-l="${labs.shift() || ''}">${F.num(p)}</b>` : `<i>${p}</i>`).join('')}</span>` : F.eq(parts); },
      eqHtml: x => { leq.innerHTML = x; },
      count: n => { tally.hidden = false; tally.innerHTML = `<span class="popin">${F.num(n)}</span>`; if (F.audio.can('n-' + n)) tellNumber(n); },
      button: (t, fn) => { const b = el(`<button class="btn sea">${F.t(t)}</button>`); b.onclick = fn; act.replaceChildren(b); },
      say: t => speak(st.w, t, `l-${key}-${i + 1}m`, 'think'),
      miss: () => speak(st.w, 'لننظر مرة أخرى بهدوء.', 'look-again', 'think'),
      done: () => { if (c.over) return; c.over = 1; telling = kept = null; tally.hidden = true; $$('.nudge', toy).forEach(e => e.classList.remove('nudge')); speak(st.w, st.z, `l-${key}-${i + 1}b`, 'joy', 'after'); const b = el('<button class="btn">التالي</button>'); b.onclick = () => { F.sfx('tap'); next(); }; act.replaceChildren(b); b.classList.add('popin'); },
    };
    F.toys[st.y[0]](toy, st.y[1], c);
  };
  const ask = async st => {
    const q = st.q(); root.classList.add('asking');
    const k = F.rand(3); steps[i - 1]?.q ? speak(i % 2 ? 'f' : 's', ['وهذا؟', 'سؤال آخر.', 'والآن هذا.'][k], 'l-next-' + (k + 1), 'smile', 'quiet') : speak(i % 2 ? 'f' : 's', 'والآن حان دورك!', 'l-turn', 'smile');
    G.pace = 1500; toy.innerHTML = `<div class="askbig">${F.eq(q.parts)}</div>`; G.q = q;
    if (F.audio.can(F.voiceOf(q))) sc.after(1600, () => F.audio.after(F.voiceOf(q), () => sc.live && G.q === q));
    const slot = () => { const x = $('.askbig .slot', root); if (x) { x.innerHTML = q.kind === 'rem' ? F.remText(q.b, q.r) : F.num(q.ans); x.className = 'slot ok'; } };
    G.onAnswer = ok => { slot(); if (ok && q.kind !== 'rem') { const e = $('.askbig', root), wide = Math.max(q.a, q.b) > 12 && q.kind === 'mul'; e.insertAdjacentHTML('beforeend', F.picture(q, F.clamp(Math.min((toy.clientWidth - (wide ? 60 : 170)) / (wide ? 290 : 200), (toy.clientHeight - e.offsetHeight - (wide ? 110 : 50)) / 215), .5, 2.1))); } };
    await G.ask(q, {board: false}); G.onAnswer = null; next();
  };
  const end = () => G.finish({title: 'انتهى الدرس!', extra: 5});
  next();
};
})();
