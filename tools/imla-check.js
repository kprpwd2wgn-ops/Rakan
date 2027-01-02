// يفحص محتوى «روبو يشرح الإملاء» في ثوانٍ: كل كلمة في بابها الصحيح، وكرسي كل همزة محسوب من الحركات، وكل كلمة مقصودة في الجمل لها سبب يطابق حرفها، وكل سطر يُقال مشكول كله، وكل ما تطلبه الدروس موجود.
// usage: node tools/imla-check.js            يفحص، ويقول كم سطرًا يُقال
//        node tools/imla-check.js lines out.json   يكتب كل ما يقوله روبو (تأخذه tools/imla-voices.py)
const fs = require('fs'), path = require('path'), vm = require('vm');
const J = path.join(__dirname, '..', 'src', 'imla', 'js'), src = ['letters', 'words', 'say', 'lessons'].map(f => fs.readFileSync(path.join(J, f + '.js'), 'utf8')).join('\n');
const box = {}; vm.createContext(box);
vm.runInContext(src + '\n;this.X={LISTS,WORDS,POOL,WHY,DOORS,LESSONS,LINES,GAPS,JOINS,parts,chop,bare,seat,spot,cut,hole,waw,word,wordIn,reason,devWhy,kasr,whyLines,mark,fold,tidy,glue,vow};', box);
const X = box.X, bad = [], no = (...a) => bad.push(a.join(' '));

/* 1. كل كلمة في بابها */
const seen = new Map();
for (const L of X.LISTS) for (const o of X.POOL[L.id]) {
  const at = `${L.id} ${o.w}`;
  if (seen.has(o.w) && seen.get(o.w)[0] === L.t) no(at, 'مكررة في الباب نفسه'); seen.set(o.w, [L.t, L.id]);
  if (L.t === 'A' && o.c !== L.a) no(at, 'آخرها', o.c, 'وقائمتها', L.a);
  if (L.t === 'Y' && o.c !== 'ي') no(at, 'ليس آخرها ياء');
  if (L.t === 'B' && (L.a === 'ق' ? !'أإ'.includes(o.c) : o.c !== 'ا')) no(at, 'أولها', o.c);
  if (L.t === 'B' && L.a === 'ق' && (o.c === 'إ') !== o.h.includes('\u0650')) no(at, 'مكان الهمزة لا يطابق حركتها');
  if (L.t === 'C' && o.c !== L.a) no(at, 'آخرها', o.c);
  if (L.t === 'D') { const s = X.seat(o.w, o.i); if (s.seat !== o.c || o.c !== L.a) no(at, 'الكرسي المحسوب', s.seat, 'والمكتوب', o.c); }
  const ev = X.bare(o.ev || '');
  if (L.k === 'v' && L.t === 'A' && !ev.endsWith(L.a === 'ا' ? 'و' : 'ي')) no(at, 'مضارعها', o.ev);
  if (L.k === 't' && L.t === 'A' && !/يت$/.test(ev)) no(at, 'دليلها', o.ev);
  if (L.k === 'n' && L.t === 'A' && !(L.a === 'ا' ? /و/ : /ي/).test(ev)) no(at, 'دليلها', o.ev);
  if (L.k === 'p' && L.t === 'A' && !/ي/.test(ev)) no(at, 'دليلها', o.ev);
  if (L.t === 'A' && 'vtnp'.includes(L.k) && [...o.s].length !== 3) no(at, 'ليست من ثلاثة أحرف');
  const long = X.chop(o.w).reduce((n, x) => n + (x.m.includes('\u0651') ? 2 : 1), 0);
  if (L.k === 'L' && long < 4) no(at, 'ليست طويلة'); if (L.k === 'L' && [...o.s].slice(-2)[0] === 'ي') no(at, 'قبل الألف ياء'); if (L.k === 'Y' && [...o.s].slice(-2)[0] !== 'ي') no(at, 'ليس قبل الألف ياء');
  if (L.t === 'B' && '3456'.includes(L.k) && long !== +L.k) no(at, 'حروفها', long, 'لا', L.k);
  if (L.t === 'C' && !ev.startsWith(o.s + ' ')) no(at, 'الموصولة', o.ev);
  if (o.m && /[\u064b-\u0650]{1}/.test(o.m) && 0) no(at, 'المعنى مشكول');
  /* القص حول الحرف يعيد الكلمة كما هي */
  const c = X.cut(o.w, o.i); if ((c.a + c.x + c.b).replace(/\u200d/g, '') !== o.w) no(at, 'القص غيّرها', c.a + c.x + c.b);
  if (!X.WHY[X.devWhy(o)] || (o.t === 'B' && !X.WHY[X.kasr(o)])) no(at, 'الجهاز بلا نتيجة');
  if (!X.reason(o) || !X.reason(o).length || X.whyLines(o).some(x => !x)) no(at, 'بلا سبب', X.reason(o));
}
/* 2. الدروس */
const kinds = 'two chars origin mach machlab count countlab list line rule waw wawlab bub stopgo light lightlab join trio chairs look podium match scale scalelab'.split(' ');
const askw = (w, t) => { if (!X.word(w, t)) no('الدرس يطلب كلمة ليست في القوائم:', w, t || ''); };
for (const L of X.LESSONS) {
  for (const s of L.sc) {
    if (!kinds.includes(s.v[0])) no(L.id, 'رسم غير معروف', s.v[0]);
    if (['mach', 'machlab', 'count', 'countlab', 'waw', 'wawlab', 'light', 'lightlab', 'scale', 'scalelab'].includes(s.v[0])) s.v.slice(1).forEach(w => askw(w, L.t));
    if (s.at && (!s.s || s.at.length !== s.s.length)) no(L.id, 'at لا يطابق s', s.v[0]);
  }
  for (const [k, p, n] of L.tk) {
    if (Array.isArray(p)) p.forEach(q => { if (!X.POOL[q]) no(L.id, 'قائمة غير موجودة', q); });
    if (k === 'fix' && X.LINES.filter(x => x.st.startsWith(p)).length < n) no(L.id, 'جمل قليلة', p); if (k === 'gap' && X.GAPS.filter(x => x.st === p).length < n) no(L.id, 'فراغات قليلة', p);
    if (Array.isArray(p) && p.reduce((a, q) => a + X.POOL[q].length, 0) < n * 2) no(L.id, 'كلمات قليلة', p);
  }
  if (!L.top && (!L.rule || !L.rule.r.length)) no(L.id, 'بلا بطاقة قاعدة');
}
for (const x of X.LINES) { const P = X.parts(x.txt); if (P.map(p => p.w).join(' ') !== x.w.replace(/[،.؟!:]/g, '').replace(/\s+/g, ' ').trim()) no('جملة لم تُقسَم صحيحًا', x.w, '|', P.map(p => p.w).join(' ')); if (!P.some(p => p.on)) no('جملة بلا كلمة مقصودة', x.w); if (!X.LESSONS.some(l => l.id === x.st)) no('جملة لمحطة غير موجودة', x.st); }
for (const j of X.JOINS) { if (!/ة/.test(j.w) || !/ت/.test(j.z)) no('وصل', j.w, j.z); }
/* الكلمات المقصودة في الجمل: لكل كلمة سبب، والسبب يصلح لحرفها */
const FITS = { aw: 'ا', ay: 'ى', aL: 'ى', aY: 'ا', amy: 'ى', ama: 'ا', af: 'ا', bq: 'أإ', ba: 'أ', bu: 'أ', bi: 'إ', bl: 'ا', bs: 'ا', bo: 'ا', bh: 'أ', b3: 'أ', b4: 'أإ', b5: 'ا', b6: 'ا', bd: 'إ', bm: 'ا', bx: 'ا', ct: 'ة', cf: 'ت', ch: 'ه', cv: 'ت', cs: 'ت', cp: 'ه', cx: 'ت' };
const count = w => X.chop(w).reduce((n, x) => n + (x.m.includes('\u0651') ? 2 : 1), 0), texts = new Set();
for (const x of X.LINES) {
  if (texts.has(x.w)) no('جملة مكررة', x.w); texts.add(x.w);
  Object.keys(x.y).forEach(w => { if (!X.parts(x.txt).some(p => p.on && p.w === w)) no('سبب لكلمة ليست في الجملة', w, '|', x.w); });
  for (const p of X.parts(x.txt).filter(p => p.on)) {
    const o = X.wordIn(x, p.w), at = `${x.st} «${p.w}» في: ${x.w}`; if (!o.why) { no('بلا سبب', at); continue; }
    if (o.why.includes('ev') && !o.ev) no('بلا دليل', at);
    for (const k of o.why.filter(k => k !== 'ev')) {
      if (!X.WHY[k]) no('سبب غير معروف', k, at); else if (x.t !== 'D' && !(FITS[k] || '').includes(o.c)) no('السبب', k, 'لا يصلح للحرف', o.c, at);
      if (/^b[3-6]$/.test(k) && count(p.w) !== +k[1]) no('حروفها', count(p.w), 'والسبب يقول', k[1], at);
      if (k === 'aL' && count(p.w) < 4) no('ليست طويلة', at); if (k === 'cx' && o.i >= X.chop(p.w).length - 1) no('التاء في آخرها', at);
      if ((k === 'bu' && !o.h.includes('\u064f')) || (k === 'ba' && !o.h.includes('\u064e'))) no('حركة الهمزة', k, at);
    }
    if (x.t === 'D') { const s = X.seat(p.w, o.i); if (s.seat !== o.c) no('الكرسي المحسوب', s.seat, 'والمكتوب', o.c, at); }
  }
}
/* 3. كل ما يُقال، وكل حرف فيه مشكول */
const lines = new Map(), mate = new Map(), say = (t, tag) => { if (t && !lines.has(t)) lines.set(t, tag); };
X.LESSONS.forEach(L => L.sc.forEach(s => (s.s || []).forEach(t => say(t, 'l-' + L.id))));
Object.values(X.WHY).forEach(t => say(t, 'why')); X.GAPS.forEach(g => { say(g.why, 'why'); say(g.w, 's-' + g.st); });
/* mate: الدليل يُقال بعد كلمته، فصوتهما لرجل واحد حين يكون ذلك ممكنًا */
X.WORDS.forEach(o => { say(o.w, 'w-' + o.L); const r = X.reason(o); if (o.ev && (r.includes('ev') || o.t === 'C' || o.t === 'B')) { say(o.ev, 'w-' + o.L); mate.set(o.ev, o.w); } });
X.LINES.forEach(x => say(x.w, 's-' + x.st)); X.JOINS.forEach(j => { say(j.w, 'w-cx'); say(j.z, 'w-cx'); mate.set(j.z, j.w); });
X.LESSONS.forEach(L => L.sc.forEach(s => { if (['list', 'two', 'trio', 'bub'].includes(s.v[0])) s.v.slice(1).forEach(a => say(Array.isArray(a) ? a[0] : a, 'l-' + L.id)); if (s.v[0] === 'join') { say(s.v[1], 'l-' + L.id); say(s.v[3], 'l-' + L.id); } }));
X.LESSONS.forEach(L => L.rule && L.rule.r.forEach(r => r[2].forEach(w => { if (!lines.has(w)) no(L.id, 'في بطاقة القاعدة كلمة لا تُقال', w); })));
const vowelled = w => {
  const C = X.chop(w), out = []; C.forEach((x, i) => {
    if (x.m) return; const p = C[i - 1], n = C[i + 1], c = x.c;
    if ('اى'.includes(c) && p) return;                                            // ألف مدّ، أو ألف وصل بعد حرف
    if (c === 'آ') return;
    if (c === 'ا' && !p) { if (n && n.c === 'ل') return; out.push(c + ' (أول الكلمة)'); return; }
    if ((c === 'و' && p && p.m.includes('\u064f')) || (c === 'ي' && p && p.m.includes('\u0650'))) return;   // مدّ
    if (c === 'ل' && n && n.m.includes('\u0651')) return;                          // لام شمسية
    if (c === 'ل' && p && p.c === 'ا' && n && /[أإا]/.test(n.c)) { out.push(c); return; }
    out.push(c);
  }); return out;
};
for (const [t, tag] of lines) {
  t.split(/[\s،.؟!:«»()]+/).filter(Boolean).forEach((w, i, A) => {
    const v = vowelled(w).filter(x => !(x === 'ا (أول الكلمة)' && t.indexOf(w) > 0 && !/[،.:؟!]\s*$/.test(t.slice(0, t.indexOf(w)))));
    if (v.length) no('بلا تشكيل كامل:', w, '←', v.join(' '), '|', t, '(' + tag + ')');
  });
  if (/[A-Za-z0-9٠-٩]/.test(t)) no('رقم أو حرف أجنبي في سطر يُقال:', t);
}
if (process.argv[2] === 'lines') { fs.writeFileSync(process.argv[3], JSON.stringify([...lines].map(([text, tag]) => ({ text, tag, with: mate.get(text) })), null, 1)); console.log('كُتبت', lines.size, 'سطرًا في', process.argv[3]); }
const n = [...lines.keys()].join('').length;
console.log(`${X.WORDS.length} كلمة، و${X.LESSONS.length} محطة، و${X.LINES.length} جملة، و${X.GAPS.length} جملة ناقصة؛ يُقال ${lines.size} سطرًا (${n} حرفًا)`);
const by = {}; for (const [t, tag] of lines) { const k = tag.split('-')[0]; by[k] = by[k] || [0, 0]; by[k][0]++; by[k][1] += t.length; } console.log(JSON.stringify(by));
if (bad.length) { console.log('أخطاء ' + bad.length + ':\n' + bad.slice(0, 80).map(x => '  ' + x).join('\n')); process.exit(1); }
console.log('سليم');
