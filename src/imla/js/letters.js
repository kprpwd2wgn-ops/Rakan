/* ===== الحروف: التشكيل، وأين الحرف المقصود، وحساب كرسي الهمزة، ومقارنة ما كتبه الطفل بالصحيح =====
   لا شيء هنا من الشاشة، فيستعمله الفحص أيضًا (tools/imla-check.js). */
const HRK = /[\u064b-\u0652\u0670]/, HRKS = /[\u064b-\u0652\u0670\u0640]/g;
const bare = t => t.replace(HRKS, '');
/* الكلمة حروفًا، ومع كل حرف حركاته */
const chop = t => { const L = []; for (const c of t) { if (HRK.test(c)) { if (L.length) L[L.length - 1].m += c; } else if (c !== '\u0640') L.push({ c, m: '' }); } return L; };
const glue = L => L.map(x => x.c + x.m).join('');
const FATHA = '\u064e', DAMMA = '\u064f', KASRA = '\u0650', SUKUN = '\u0652', SHADDA = '\u0651';
const HAMZA = 'أإؤئء';
/* حركة الحرف: a فتحة، u ضمة، i كسرة، s ساكن */
const vow = m => /[\u064e\u064b]/.test(m) ? 'a' : /[\u064f\u064c]/.test(m) ? 'u' : /[\u0650\u064d]/.test(m) ? 'i' : 's';
/* أين الحرف المقصود في الكلمة؟ A وC آخرها، وB أولها، وD الهمزة في وسطها */
const spot = (t, w) => { const L = chop(w); if (t === 'B') return 0; if (t !== 'D') return L.length - 1; for (let i = 1; i < L.length; i++) if (HAMZA.includes(L[i].c)) return i; return -1; };
/* كرسي الهمزة في وسط الكلمة: الأقوى بين حركتها وحركة ما قبلها. يرجع {seat, h, p, win} */
const POW = { i: 3, u: 2, a: 1, s: 0 }, SEAT = { i: 'ئ', u: 'ؤ', a: 'أ' };
const seat = (w, i = spot('D', w)) => {
  const L = chop(w), h = vow(L[i].m), P = L[i - 1]; let p = vow(P.m);
  /* حرف المدّ قبلها ساكن: ا، و، ي */
  const long = P.m === '' || P.m === SUKUN ? (P.c === 'ا' ? 'A' : P.c === 'و' ? 'W' : P.c === 'ي' ? 'Y' : '') : '';
  if (long === 'Y') return { seat: 'ئ', h, p: 'Y', win: 'p' };
  if ((long === 'A' || long === 'W') && h === 'a') return { seat: 'ء', h, p: long, win: '' };
  if (long) p = 's';
  const win = POW[h] >= POW[p] ? 'h' : 'p', s = win === 'h' ? h : p;
  return { seat: SEAT[s], h, p: long || p, win };
};
/* الحروف التي لا تتصل بما بعدها */
const ALONE = 'اأإآدذرزوؤءةى', linksOn = c => !!c && !ALONE.includes(c), linksBack = c => !!c && c !== 'ء';
const ZWJ = '\u200d';
/* أجزاء الكلمة حول حرف واحد: ما قبله، والحرف، وما بعده، وبينها حرف وصل خفي حتى تبقى متصلة وهي في عناصر مختلفة.
   «لا» و«لى» و«لأ» قطعة واحدة: اللام مع الألف. put حرف آخر يوضع مكانه (إجابة الطفل). */
const cut = (w, i, put) => {
  const L = chop(w), x = { ...L[i] }; if (put != null) x.c = put;
  const lam = 'اأإآ'.includes(x.c) && i > 0 && L[i - 1].c === 'ل', a = L.slice(0, lam ? i - 1 : i), b = L.slice(i + 1), prev = a[a.length - 1], first = lam ? L[i - 1] : x;
  const l1 = !!prev && linksOn(prev.c) && linksBack(first.c), l2 = !!b.length && linksOn(x.c) && linksBack(b[0].c);
  return { a: glue(a) + (l1 ? ZWJ : ''), x: (l1 ? ZWJ : '') + (lam ? L[i - 1].c + L[i - 1].m : '') + x.c + x.m + (l2 ? ZWJ : ''), b: (l2 ? ZWJ : '') + glue(b), lam, l1, l2 };
};
/* الكلمة وفيها فراغ مكان الحرف: ما قبله يبقى متصلًا، وما بعده كذلك إن كان الحرف يتصل بما بعده */
const hole = (w, i) => { const L = chop(w), p = L[i - 1], n = L[i + 1], x = L[i].c; return { a: glue(L.slice(0, i)) + (p && linksOn(p.c) ? ZWJ : ''), b: (n && (x === 'ئ' || linksOn(x)) && linksBack(n.c) ? ZWJ : '') + glue(L.slice(i + 1)) }; };
/* الواو قبل الكلمة: همزة القطع تبقى، وهمزة الوصل تصير بلا حركة: وَأَسَدٌ، وَاسْمٌ */
const waw = w => { const L = chop(w); if (L[0].c === 'ا') L[0].m = ''; return 'وَ' + glue(L); };
/* رسم الكلمة بلا همزات ولا نقط، حتى نعرف الكلمة ولو أخطأ في الحرف المقصود */
const fold = t => bare(t).replace(/[أإآ]/g, 'ا').replace(/[ىي]/g, 'ي').replace(/[ةه]/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
/* أكثر تساهلًا، حرفًا بحرف: كل همزة في الوسط أو الآخر واحدة، وألف الآخر وياؤه واحد، والتاء والهاء في الآخر واحد؛ فنعرف «دعى» و«مدرسه» و«سؤل» */
const rough = t => [...bare(t)].map((c, i, L) => i && HAMZA.includes(c) ? 'ء' : !i && 'اأإآ'.includes(c) ? 'ا' : i < L.length - 1 ? c : 'اىي'.includes(c) ? 'ى' : 'تةه'.includes(c) ? 'ه' : c).join('');
/* ما كتبه الطفل من لوحة جهازه: بلا حركات ولا مسافات زائدة */
const tidy = t => bare(String(t)).replace(/[\u200c-\u200f\u202a-\u202e\ufeff]/g, '').replace(/لاَ/g, 'لا').replace(/\s+/g, ' ').trim();

/* ---------- نوع الخطأ في حرف واحد: g كتب الطفل، r الصحيح، at أول الكلمة أو وسطها أو آخرها ---------- */
const slip = (g, r, at) => {
  if (at === 'z') {
    if ('اى'.includes(r) && 'اى'.includes(g)) return 'A'; if (r === 'ى' && g === 'ي') return 'Ay'; if (r === 'ي' && g === 'ى') return 'Yy'; if (r === 'ا' && g === 'ي') return 'A';
    if ('ةته'.includes(r) && 'ةته'.includes(g)) return r === 'ة' && g === 'ه' ? 'Cd' : r === 'ه' && g === 'ة' ? 'Ch' : 'C';
  }
  if (at === 'a' && 'اأإآ'.includes(r) && 'اأإآ'.includes(g)) return r === 'ا' ? 'Bw' : g === 'ا' ? 'Bq' : 'Bk';
  if (at === 'm' && (HAMZA + 'آ').includes(r) && (HAMZA + 'آايو').includes(g)) return 'D';
  if ('ةته'.includes(r) && 'ةته'.includes(g)) return 'Co';
  return 'O';
};
/* محاذاة ما كتبه بالصحيح بأقل فروق: كل خطوة [نوع, حرف الطفل, الحرف الصحيح, مكانه]؛ = صحيح، ~ حرف بدل حرف، - ناقص، + زائد، x حرفان تبادلا المكان */
const align = (got, want) => {
  const a = [...got], b = [...want], n = a.length, m = b.length, D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i ? (j ? 0 : i) : j)), near = (x, y) => fold(x) === fold(y) ? .6 : 1;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { let v = a[i - 1] === b[j - 1] ? D[i - 1][j - 1] : D[i - 1][j - 1] + near(a[i - 1], b[j - 1]); v = Math.min(v, D[i - 1][j] + 1, D[i][j - 1] + 1); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && a[i - 1] !== a[i - 2]) v = Math.min(v, D[i - 2][j - 2] + 1); D[i][j] = v; }
  const S = []; let i = n, j = m; const eq = (x, y) => Math.abs(x - y) < 1e-9;
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1] && eq(D[i][j], D[i - 1][j - 1])) { S.push(['=', a[i - 1], b[j - 1], j - 1]); i--; j--; }
    else if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && eq(D[i][j], D[i - 2][j - 2] + 1)) { S.push(['x', a[i - 2] + a[i - 1], b[j - 2] + b[j - 1], j - 2]); i -= 2; j -= 2; }
    else if (i && j && eq(D[i][j], D[i - 1][j - 1] + near(a[i - 1], b[j - 1]))) { S.push(['~', a[i - 1], b[j - 1], j - 1]); i--; j--; }
    else if (j && eq(D[i][j], D[i][j - 1] + 1)) { S.push(['-', '', b[j - 1], j - 1]); j--; }
    else { S.push(['+', a[i - 1], '', j]); i--; }
  }
  return S.reverse();
};
/* تصحيح كلمة: {ok, steps, slips} وslips أنواع الأخطاء */
const mark = (got, want) => {
  const w = bare(want), S = align(tidy(got), w), n = [...w].length, slips = [];
  S.forEach(s => { if (s[0] === '=') return; const at = s[3] === 0 ? 'a' : s[3] === n - 1 ? 'z' : 'm'; slips.push(s[0] === '~' ? slip(s[1], s[2], at) : s[0] === '-' && s[2] === 'ء' ? 'D' : 'O'); });
  return { ok: !slips.length, steps: S, slips };
};
