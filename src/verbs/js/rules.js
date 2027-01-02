/* ===== عقل التحويل =====
   كل فعل ثلاث صور: p الماضي، m المضارع، a الأمر. STEPS(v, من, إلى) يعطي خطوات التحويل: كل خطوة عملية واحدة على حرف
   (del حذف، add زيادة، har حركة، sub قلب حرف علة، tell ملاحظة بلا تغيير)، ومعها سطرها من SAY، وحال الكلمة بعدها (st)، وسؤالها (ask) حين يحوّل الطفل بنفسه.
   WRONG(v, إلى) يصنع الأخطاء المعروفة التي يقع فيها الأطفال، ومع كل خطأ سببه من WHY.
   يفحصه كله: node tools/verbs-check.js (كل الأفعال في الاتجاهات الستة) */
const FT = '\u064e', DM = '\u064f', KS = '\u0650', SK = '\u0652', SHD = '\u0651', HARS = FT + DM + KS + SK;
const cut = t => { const L = []; for (const ch of t) { const x = L[L.length - 1]; if (HARS.includes(ch)) x.m = ch; else if (ch === SHD) x.s = 1; else L.push({ c: ch, m: '', s: 0 }); } return L; };
const glue = L => L.map(x => x.c + (x.s ? SHD : '') + x.m).join('');
const WEAK = 'اويى', HMZ = 'أؤئإء';
/* محاذاة صورتين من الفعل: لكل حرف في A رقم الحرف الذي يقابله في B، أو -1 */
const align = (A, B) => {
  const n = A.length, m = B.length, cost = (a, b) => a.c === b.c ? 0 : (WEAK.includes(a.c) && WEAK.includes(b.c)) || (HMZ.includes(a.c) && HMZ.includes(b.c)) ? .4 : 9, D = [];
  for (let i = 0; i <= n; i++) { D[i] = []; for (let j = 0; j <= m; j++) D[i][j] = !i ? j : !j ? i : Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + cost(A[i - 1], B[j - 1])); }
  const R = Array(n).fill(-1); let i = n, j = m;
  while (i && j) { const c = cost(A[i - 1], B[j - 1]); if (Math.abs(D[i][j] - D[i - 1][j - 1] - c) < 1e-9) R[--i] = --j; else if (D[i][j] === D[i - 1][j] + 1) i--; else j--; }
  return R;
};
/* يجهّز الفعل: حروف كل صورة ولكل حرف اسمه (id): x ياء المضارع، r0 r1 ... حروف الفعل، وp0/a0 ما ليس في المضارع */
const prep = v => {
  if (v.M) return v; const M = cut(v.m), R = M.slice(1), P = cut(v.p), A = cut(v.a);
  M[0].id = 'x'; R.forEach((l, i) => { l.id = 'r' + i; });
  const al = (L, k) => align(L, R).forEach((j, i) => { L[i].id = j < 0 ? k + i : 'r' + j; }); al(P, 'p'); al(A, 'a');
  v.M = M; v.P = P; v.A = A; return v;
};
const FORM = { p: 'P', m: 'M', a: 'A' };
/* عدد حروف الماضي، والمشدد حرفان */
const count = v => prep(v).P.reduce((n, l) => n + 1 + l.s, 0);

/* ---------- ما يُقال مع كل خطوة ---------- */
const SAY = {
  delHamza: 'نَحْذِفُ الْهَمْزَةَ مِنْ أَوَّلِ الْمَاضِي.', delAlif: 'نَحْذِفُ الْأَلِفَ مِنْ أَوَّلِ الْمَاضِي.', delWaw: 'الْوَاوُ فِي أَوَّلِ الْمَاضِي تَسْقُطُ فِي الْمُضَارِعِ.',
  addYa: 'نَزِيدُ يَاءً مَفْتُوحَةً فِي أَوَّلِ الْفِعْلِ.', addYu: 'الْمَاضِي أَرْبَعَةُ أَحْرُفٍ، فَنَزِيدُ يَاءً مَضْمُومَةً.',
  suk1: 'نُسَكِّنُ الْحَرْفَ الَّذِي بَعْدَ الْيَاءِ.',
  earD: 'نَضُمُّ الْحَرْفَ الَّذِي قَبْلَ الْأَخِيرِ، وَنَعْرِفُ ذَلِكَ مِنَ السَّمَاعِ.', earK: 'نَكْسِرُ الْحَرْفَ الَّذِي قَبْلَ الْأَخِيرِ، وَنَعْرِفُ ذَلِكَ مِنَ السَّمَاعِ.', earF: 'الْحَرْفُ الَّذِي قَبْلَ الْأَخِيرِ مَفْتُوحٌ، وَنَعْرِفُ ذَلِكَ مِنَ السَّمَاعِ.',
  midK: 'نَكْسِرُ الْحَرْفَ الَّذِي قَبْلَ الْأَخِيرِ.', lastD: 'نَضَعُ ضَمَّةً عَلَى آخِرِ الْفِعْلِ.',
  weakW: 'الْأَلِفُ فِي وَسَطِهِ تَصِيرُ وَاوًا.', weakY: 'الْأَلِفُ فِي وَسَطِهِ تَصِيرُ يَاءً.', weakA: 'الْأَلِفُ فِي وَسَطِهِ تَبْقَى كَمَا هِيَ.',
  endY: 'الْأَلِفُ فِي آخِرِهِ تَصِيرُ يَاءً، وَقَبْلَهَا كَسْرَةٌ.', endW: 'الْأَلِفُ فِي آخِرِهِ تَصِيرُ وَاوًا، وَقَبْلَهَا ضَمَّةٌ.', endA: 'الْيَاءُ فِي آخِرِهِ تَصِيرُ أَلِفًا، وَقَبْلَهَا فَتْحَةٌ.', endS: 'الْأَلِفُ فِي آخِرِهِ تَبْقَى كَمَا هِيَ.',
  noD: 'آخِرُهُ حَرْفُ عِلَّةٍ، فَلَا نَكْتُبُ عَلَيْهِ ضَمَّةً.', seatY: 'الْهَمْزَةُ بَعْدَ الْكَسْرَةِ نَكْتُبُهَا عَلَى يَاءٍ بِلَا نُقْطَتَيْنِ.', seatA: 'الْهَمْزَةُ بَعْدَ الْفَتْحَةِ نَكْتُبُهَا عَلَى الْأَلِفِ.',
  mudD: 'نَضُمُّ الْحَرْفَ الَّذِي قَبْلَ الْمُشَدَّدِ.', mudK: 'نَكْسِرُ الْحَرْفَ الَّذِي قَبْلَ الْمُشَدَّدِ.',
  delYa: 'نَحْذِفُ يَاءَ الْمُضَارِعِ.', ready: 'الْحَرْفُ الْأَوَّلُ لَيْسَ سَاكِنًا، فَلَا نَحْتَاجُ إِلَى أَلِفٍ.', need: 'الْحَرْفُ الْأَوَّلُ سَاكِنٌ، وَلَا نَبْدَأُ الْكَلَامَ بِسَاكِنٍ.',
  alifD: 'الْحَرْفُ الثَّالِثُ مَضْمُومٌ، فَنَزِيدُ أَلِفًا مَضْمُومَةً.', alifK: 'الْحَرْفُ الثَّالِثُ لَيْسَ مَضْمُومًا، فَنَزِيدُ أَلِفًا مَكْسُورَةً.', hamzaA: 'مَاضِيهِ يَبْدَأُ بِهَمْزَةٍ، فَتَعُودُ الْهَمْزَةُ مَفْتُوحَةً.',
  suk: 'نَضَعُ سُكُونًا عَلَى آخِرِ الْفِعْلِ.', drop: 'آخِرُهُ حَرْفُ عِلَّةٍ، فَنَحْذِفُهُ.', hollow: 'الْتَقَى حَرْفَانِ سَاكِنَانِ، فَنَحْذِفُ حَرْفَ الْعِلَّةِ.', mudF: 'آخِرُهُ مُشَدَّدٌ، فَنَضَعُ عَلَيْهِ فَتْحَةً.', eat: 'هَذَا الْفِعْلُ خَاصٌّ: نَحْذِفُ هَمْزَتَهُ أَيْضًا.',
  delA: 'نَحْذِفُ أَلِفَ الْأَمْرِ.', delH: 'نَحْذِفُ هَمْزَةَ الْأَمْرِ.', backW: 'تَعُودُ الْوَاوُ الَّتِي حَذَفْنَاهَا.', backY: 'تَعُودُ الْيَاءُ الَّتِي حَذَفْنَاهَا.', backA: 'تَعُودُ الْأَلِفُ الَّتِي حَذَفْنَاهَا.', backH: 'تَعُودُ الْهَمْزَةُ الَّتِي حَذَفْنَاهَا.',
  pHamza: 'تَعُودُ هَمْزَةُ الْمَاضِي مَفْتُوحَةً.', pAlif: 'تَعُودُ أَلِفُ الْمَاضِي مَكْسُورَةً.', pWaw: 'تَعُودُ وَاوُ الْمَاضِي فِي أَوَّلِ الْفِعْلِ.', open1: 'نَفْتَحُ الْحَرْفَ الْأَوَّلَ.',
  toA: 'حَرْفُ الْعِلَّةِ فِي وَسَطِهِ يَصِيرُ أَلِفًا.', stayA: 'الْأَلِفُ فِي وَسَطِهِ تَبْقَى كَمَا هِيَ.', toEndA: 'حَرْفُ الْعِلَّةِ فِي آخِرِهِ يَصِيرُ أَلِفًا.', toEndY: 'الْأَلِفُ فِي آخِرِهِ تَعُودُ يَاءً، وَقَبْلَهَا كَسْرَةٌ.',
  midF: 'نَفْتَحُ الْحَرْفَ الَّذِي قَبْلَ الْأَخِيرِ.', mudO: 'نَفْتَحُ الْحَرْفَ الَّذِي قَبْلَ الْمُشَدَّدِ.', lastF: 'نَضَعُ فَتْحَةً عَلَى آخِرِ الْفِعْلِ.', noF: 'آخِرُهُ أَلِفٌ، فَلَا نَكْتُبُ عَلَيْهَا فَتْحَةً.',
};
/* ما يقوله حامد حين يُزاد حرف أو يُحذف، بكلام قاله في ألغاز الصور والحروف (tools/verbs-join.py --steps). was: الكلمة قبل الخطوة */
const LNAME = { ي: 'الْيَاءِ', ا: 'الْأَلِفِ', ى: 'الْأَلِفِ', و: 'الْوَاوِ', أ: 'الْهَمْزَةِ', إ: 'الْهَمْزَةِ', ؤ: 'الْهَمْزَةِ', ئ: 'الْهَمْزَةِ', ء: 'الْهَمْزَةِ' };
const MOVES = ['الْيَاءِ', 'الْأَلِفِ', 'الْوَاوِ', 'الْهَمْزَةِ'].flatMap(n => ['نَزِيدُ', 'نَحْذِفُ'].map(d => `${d} حَرْفَ ${n}.`));
const move = (s, was) => { const l = s.op === 'add' ? s.st.find(x => x.id === s.ids[0]) : s.op === 'del' ? was.find(x => x.id === s.ids[0]) : null, n = l && LNAME[l.c]; return n ? `${s.op === 'add' ? 'نَزِيدُ' : 'نَحْذِفُ'} حَرْفَ ${n}.` : ''; };

/* ---------- الخطوات ---------- */
class Track {
  constructor(v, from, to) { this.v = v; this.L = v[FORM[from]].map(l => ({ ...l })); this.S = []; this.from = from; this.to = to; }
  at(id) { return this.L.findIndex(l => l.id === id); }
  get(id) { return this.L[this.at(id)]; }
  put(op, ids, say, ask) { this.S.push({ op, ids, say, ask, st: this.L.map(l => ({ ...l })), from: this.from, to: this.to }); }
  del(id, say) { this.L.splice(this.at(id), 1); this.put('del', [id], say, { k: 'del', id }); }
  add(l, i, say, opts) { this.L.splice(i, 0, { ...l }); this.put('add', [l.id], say, opts ? { k: 'add', ok: l.c + l.m, opts } : null); }
  har(id, m, say, ask = true) { this.get(id).m = m; this.put('har', [id], say, ask ? { k: 'har', id, ok: m } : null); }
  tell(ids, say, ask) { this.put('tell', ids, say, ask); }
}
const YAS = ['يَ', 'يُ'], ALS = ['اُ', 'اِ', 'أَ'], WKS = ['و', 'ي', 'ا'];
const one4 = { [DM]: 'D', [KS]: 'K', [FT]: 'F' };

/* من الماضي إلى المضارع */
const p2m = v => {
  const T = new Track(v, 'p', 'm'), M = v.M, R = M.slice(1), n = R.length, last = R[n - 1], naq = WEAK.includes(last.c), k = v.k, X = 'اأو';
  v.P.filter(l => l.id[0] === 'p').forEach(l => T.del(l.id, { أ: 'delHamza', ا: 'delAlif', و: 'delWaw' }[l.c]));
  T.add(M[0], 0, M[0].m === DM ? 'addYu' : 'addYa', YAS);
  if (R[0].m === SK && T.get('r0').m !== SK) T.har('r0', SK, 'suk1');
  const w = R.findIndex((l, i) => i && i < n - 1 && 'اوي'.includes(l.c) && !l.m && i === n - 2 && k === 'ajw');
  if (w > 0) { const t = T.get('r' + w), pr = R[w - 1], c = R[w].c, ch = t.c !== c; T.get(pr.id).m = pr.m; t.c = c; T.put(ch ? 'sub' : 'tell', [pr.id, 'r' + w], { و: 'weakW', ي: 'weakY', ا: 'weakA' }[c], { k: 'sub', id: 'r' + w, ok: c, opts: WKS }); }
  const b = R[n - 2];
  if (naq) {
    const t = T.get(last.id), was = t.c; if (b) T.get(b.id).m = b.m; t.c = last.c; t.m = last.m;
    T.put(was !== last.c ? 'sub' : 'tell', [b.id, last.id], last.c === 'ي' ? 'endY' : last.c === 'و' ? 'endW' : was === 'ي' ? 'endA' : 'endS', { k: 'sub', id: last.id, ok: last.c, opts: ['و', 'ي', 'ى'] });
    if (last.c !== 'ى') T.tell([last.id], 'noD');
  } else {
    if (b && w < 0) {
      const old = T.get(b.id).m;
      if (k === 'mud') { if (old !== b.m) T.har(b.id, b.m, b.m === DM ? 'mudD' : 'mudK', !v.b); }
      else if (k === 'sal' || k === 'hmz' || k === 'mit') { if (old !== b.m) T.har(b.id, b.m, 'ear' + one4[b.m], !v.b); else T.tell([b.id], 'ear' + one4[b.m]); }
      else if (old !== b.m) T.har(b.id, b.m, 'midK');
    }
    const t = T.get(last.id); if (t.c !== last.c) { t.c = last.c; T.put('sub', [last.id], 'seatY', null); }
    T.har(last.id, last.m, 'lastD');
  }
  return T;
};
/* من المضارع إلى الأمر */
const m2a = v => {
  const T = new Track(v, 'm', 'a'), A = v.A, R = v.M.slice(1), last = R[R.length - 1], has = id => A.some(l => l.id === id); T.del('x', 'delYa');
  if (v.k === 'hmz' && !has('r0')) T.del('r0', 'eat');
  const x = A[0].id[0] === 'a' ? A[0] : null;
  if (x && x.c === 'أ') T.add(x, 0, 'hamzaA', ALS);
  else if (x) { T.tell([T.L[0].id], 'need', { k: 'yes', ok: 1 }); T.add(x, 0, x.m === DM ? 'alifD' : 'alifK', ALS); }
  else T.tell([T.L[0].id], 'ready', { k: 'yes', ok: 0 });
  if (!has(last.id)) T.del(last.id, 'drop');
  else if (last.s && v.k === 'mud') T.har(last.id, FT, 'mudF');
  else T.har(last.id, SK, 'suk');
  R.slice(1, -1).forEach(l => { if (!has(l.id)) T.del(l.id, 'hollow'); });
  return T;
};
/* من الأمر إلى المضارع */
const a2m = v => {
  const T = new Track(v, 'a', 'm'), M = v.M, R = M.slice(1), last = R[R.length - 1], x = v.A[0].id[0] === 'a' ? v.A[0] : null;
  if (x) T.del(x.id, x.c === 'أ' ? 'delH' : 'delA'); T.add(M[0], 0, M[0].m === DM ? 'addYu' : 'addYa', YAS);
  R.forEach((l, i) => { if (T.at(l.id) < 0) T.add(l, i + 1, HMZ.includes(l.c) ? 'backH' : { و: 'backW', ي: 'backY', ا: 'backA', ى: 'backA' }[l.c], HMZ.includes(l.c) ? null : i === R.length - 1 ? ['و', 'ي', 'ى'] : WKS); });
  if (!WEAK.includes(last.c)) T.har(last.id, last.m, 'lastD'); else if (last.c !== 'ى') T.tell([last.id], 'noD'); return T;
};
/* من المضارع إلى الماضي */
const m2p = v => {
  const T = new Track(v, 'm', 'p'), P = v.P, n = P.length, last = P[n - 1], x = P[0].id[0] === 'p' ? P[0] : null; T.del('x', 'delYa');
  if (x) T.add(x, 0, { أ: 'pHamza', ا: 'pAlif', و: 'pWaw' }[x.c], x.c === 'و' ? null : ALS);
  const f = T.get('r0'), g = P.find(l => l.id === 'r0'); if (f.m === SK && g.m !== SK) T.har('r0', g.m, 'open1');
  const b = P[n - 2], naq = WEAK.includes(last.c), ajw = v.k === 'ajw';
  if (ajw) { const t = T.get(b.id), c = t.c, pr = P[n - 3]; T.get(pr.id).m = pr.m; t.c = b.c; T.put(c !== b.c ? 'sub' : 'tell', [pr.id, b.id], c !== b.c ? 'toA' : 'stayA', c !== b.c ? { k: 'sub', id: b.id, ok: 'ا', opts: WKS } : null); }
  if (naq) {
    const t = T.get(last.id), c = t.c; T.get(b.id).m = b.m; t.c = last.c; t.m = last.m;
    T.put(c !== last.c ? 'sub' : 'tell', [b.id, last.id], last.c === 'ي' ? 'toEndY' : c !== last.c ? 'toEndA' : 'endS', c !== last.c && last.c !== 'ي' ? { k: 'sub', id: last.id, ok: last.c, opts: last.c === 'ى' ? ['و', 'ي', 'ى'] : WKS } : null);
    if (last.c !== 'ي') T.tell([last.id], 'noF');
  } else {
    if (!ajw && b && T.get(b.id).m !== b.m) T.har(b.id, b.m, v.k === 'mud' ? 'mudO' : b.m === KS ? 'earK' : 'midF');
    const t = T.get(last.id); if (t.c !== last.c) { t.c = last.c; T.put('sub', [last.id], 'seatA', null); }
    T.har(last.id, last.m, 'lastF');
  }
  return T;
};
const LEG = { pm: p2m, ma: m2a, am: a2m, mp: m2p };
/* كل الطريق: من الماضي إلى الأمر وبالعكس قفزتان، والمضارع جسر بينهما */
const STEPS = (v, from, to) => { prep(v); return from + to in LEG ? LEG[from + to](v).S : [...LEG[from + 'm'](v).S, ...LEG['m' + to](v).S]; };
const DIRS = ['pm', 'ma', 'pa', 'mp', 'am', 'ap'];

/* ---------- الأخطاء المعروفة وأسبابها ---------- */
const WHY = {
  mLast: 'الْمُضَارِعُ آخِرُهُ ضَمَّةٌ.', aLast: 'الْأَمْرُ آخِرُهُ سُكُونٌ.', pLast: 'الْمَاضِي آخِرُهُ فَتْحَةٌ.',
  isP: 'هَذَا فِعْلٌ مَاضٍ.', isM: 'هَذَا فِعْلٌ مُضَارِعٌ.', isA: 'هَذَا فِعْلُ أَمْرٍ.',
  yu: 'مَاضِيهِ أَرْبَعَةُ أَحْرُفٍ، فَالْيَاءُ مَضْمُومَةٌ.', ya: 'مَاضِيهِ لَيْسَ أَرْبَعَةَ أَحْرُفٍ، فَالْيَاءُ مَفْتُوحَةٌ.', suk1: 'الْحَرْفُ الَّذِي بَعْدَ الْيَاءِ سَاكِنٌ.',
  ear: 'لَا نَقُولُهَا هَكَذَا، فَالْحَرَكَةُ هُنَا مُخْتَلِفَةٌ.', midK: 'الْحَرْفُ الَّذِي قَبْلَ الْأَخِيرِ مَكْسُورٌ.',
  keepH: 'نَسِينَا أَنْ نَحْذِفَ الْهَمْزَةَ.', keepA: 'نَسِينَا أَنْ نَحْذِفَ الْأَلِفَ.', keepW: 'نَسِينَا أَنْ نَحْذِفَ الْوَاوَ.', keepY: 'نَسِينَا أَنْ نَحْذِفَ الْيَاءَ.',
  wkW: 'الْأَلِفُ تَصِيرُ وَاوًا فِي هَذَا الْفِعْلِ.', wkY: 'الْأَلِفُ تَصِيرُ يَاءً فِي هَذَا الْفِعْلِ.', wkA: 'الْأَلِفُ تَبْقَى فِي هَذَا الْفِعْلِ.',
  aD: 'الْحَرْفُ الثَّالِثُ مَضْمُومٌ، فَالْأَلِفُ مَضْمُومَةٌ.', aK: 'الْحَرْفُ الثَّالِثُ لَيْسَ مَضْمُومًا، فَالْأَلِفُ مَكْسُورَةٌ.', noA: 'لَا نَبْدَأُ الْكَلَامَ بِحَرْفٍ سَاكِنٍ، فَنَزِيدُ أَلِفًا.', extra: 'الْحَرْفُ الْأَوَّلُ لَيْسَ سَاكِنًا، فَلَا نَزِيدُ أَلِفًا.',
  aH: 'مَاضِيهِ يَبْدَأُ بِهَمْزَةٍ، فَأَمْرُهُ يَبْدَأُ بِهَمْزَةٍ مَفْتُوحَةٍ.', drop: 'نَسِينَا أَنْ نَحْذِفَ حَرْفَ الْعِلَّةِ مِنْ آخِرِهِ.', hol: 'نَسِينَا أَنْ نَحْذِفَ حَرْفَ الْعِلَّةِ مِنْ وَسَطِهِ.', mudF: 'آخِرُهُ مُشَدَّدٌ، فَنَضَعُ عَلَيْهِ فَتْحَةً.',
  pH: 'نَسِينَا هَمْزَةَ الْمَاضِي.', pA: 'نَسِينَا أَلِفَ الْمَاضِي.', pW: 'نَسِينَا وَاوَ الْمَاضِي.', pWk: 'حَرْفُ الْعِلَّةِ يَصِيرُ أَلِفًا فِي الْمَاضِي.', p1: 'أَوَّلُ الْمَاضِي مَفْتُوحٌ.', pMid: 'الْحَرْفُ الَّذِي قَبْلَ الْأَخِيرِ مَفْتُوحٌ فِي الْمَاضِي.',
  midF: 'الْحَرْفُ الَّذِي قَبْلَ الْأَخِيرِ يَبْقَى مَفْتُوحًا.', maq: 'آخِرُ هَذَا الْفِعْلِ أَلِفٌ مَقْصُورَةٌ.', mad: 'آخِرُ هَذَا الْفِعْلِ أَلِفٌ مَمْدُودَةٌ.', yaF: 'آخِرُ هَذَا الْفِعْلِ يَاءٌ مَفْتُوحَةٌ.',
};
/* الجواب وكل صورة أخرى صحيحة له (اُمْدُدْ مع مُدَّ): لا تُعرض خطأً */
const ALSO = (v, to) => { prep(v); const S = new Set([glue(v[FORM[to]])]); if (to !== 'a') return S; if (v.k === 'mud') { const r = v.M.slice(1), z = r[r.length - 1].c, b = r[r.length - 2]; if (v.A.length === 2) S.add((b.m === DM ? 'اُ' : 'اِ') + b.c + SK + z + b.m + z + SK); } if (v.p === 'أَمَرَ') S.add('اُؤْمُرْ'); return S; };
/* [الصورة الخطأ، السبب، صعوبتها ١ ظاهرة ٢ حرف ٣ حركة] */
const WRONG = (v, to) => {
  prep(v); const out = [], ok = ALSO(v, to), seen = new Set(), add = (L, why, lv) => { const t = typeof L === 'string' ? glue(cut(L)) : glue(L); if (ok.has(t) || seen.has(t)) return; seen.add(t); out.push([t, why, lv]); };
  const cp = L => L.map(l => ({ ...l })), ed = (L, f) => { const c = cp(L); f(c); return c; }, k = v.k, P = v.P, M = v.M, A = v.A, z = L => L[L.length - 1];
  const R = M.slice(1), lastWeak = WEAK.includes(z(M).c), vs = [FT, DM, KS].filter(h => h !== (R[R.length - 2] || {}).m && !(v.x || '').includes(h));
  if (to === 'm') {
    if (!lastWeak) { add(ed(M, c => { z(c).m = SK; }), 'mLast', 3); add(ed(M, c => { z(c).m = FT; }), 'mLast', 3); }
    add(ed(M, c => { c[0].m = c[0].m === DM ? FT : DM; }), M[0].m === DM ? 'yu' : 'ya', 3);
    if (P[0].id[0] === 'p') add([{ ...M[0] }, ...cp(M.slice(1)).reduce((a, l) => [...a, l], [{ ...P[0], m: P[0].c === 'ا' ? '' : P[0].m }])], { أ: 'keepH', ا: 'keepA', و: 'keepW' }[P[0].c], 2);
    if ((k === 'sal' || k === 'hmz') && P[0].id === 'r0') add([{ ...M[0] }, ...cp(P).map((l, i, a) => i === a.length - 1 ? { ...l, m: DM } : l)], 'suk1', 3);
    if (k === 'sal') vs.forEach(h => add(ed(M, c => { c[c.length - 2].m = h; }), 'ear', 3));
    if (['fa3', 'faa', 'afa', 'wsl', 'rub'].includes(k)) add(ed(M, c => { c[c.length - 2].m = FT; }), 'midK', 3);
    if (k === 'ajw') { const c0 = M[M.length - 2].c, alt = { و: ['ي', KS], ي: ['و', DM], ا: ['و', DM] }[c0]; if (c0 !== 'ا') add(ed(M, c => { c[c.length - 2].c = 'ا'; c[c.length - 3].m = FT; }), c0 === 'و' ? 'wkW' : 'wkY', 2); add(ed(M, c => { c[c.length - 2].c = alt[0]; c[c.length - 3].m = alt[1]; }), { و: 'wkW', ي: 'wkY', ا: 'wkA' }[c0], 2); }
    if (k === 'naq' && z(M).c !== 'ى') { const y = z(M).c === 'ي'; add(ed(M, c => { z(c).c = z(P).c === 'ي' ? 'ى' : z(P).c; c[c.length - 2].m = FT; }), y ? 'wkY' : 'wkW', 2); add(ed(M, c => { z(c).c = y ? 'و' : 'ي'; c[c.length - 2].m = y ? DM : KS; }), y ? 'wkY' : 'wkW', 2); }
    if (k === 'taf') add(ed(M, c => { c[c.length - 2].m = KS; }), 'midF', 3);
    if (k === 'naq' && z(M).c === 'ى') { add(ed(M, c => { z(c).c = 'ي'; c[c.length - 2].m = KS; }), 'maq', 2); add(ed(M, c => { z(c).c = 'و'; c[c.length - 2].m = DM; }), 'maq', 2); }
    add(P, 'isP', 1); add(A, 'isA', 1);
  } else if (to === 'a') {
    const x = A[0].id[0] === 'a' ? A[0] : null, body = x ? A.slice(1) : A;
    if (x && x.c === 'ا') { add(ed(A, c => { c[0].m = x.m === DM ? KS : DM; }), x.m === DM ? 'aD' : 'aK', 3); add(body, 'noA', 2); }
    if (x && x.c === 'أ') { add(ed(A, c => { c[0].c = 'ا'; c[0].m = KS; }), 'aH', 2); if (body[0].m === SK) add(body, 'aH', 2); }
    if (!x) add([{ c: 'ا', m: KS, s: 0 }, ...body], 'extra', 2);
    if (k === 'naq') add([...(x ? [{ ...x }] : []), ...cp(R)], 'drop', 2);
    else if (k === 'ajw') add([...(x ? [{ ...x }] : []), ...cp(R).map((l, i, a) => i === a.length - 1 ? { ...l, m: SK } : l)], 'hol', 2);
    else if (k === 'mud') add(ed(A, c => { z(c).m = DM; }), 'mudF', 3);
    else { add(ed(A, c => { z(c).m = DM; }), 'aLast', 3); add(ed(A, c => { z(c).m = FT; }), 'aLast', 3); }
    if (k === 'taf') add(ed(A, c => { c[c.length - 2].m = KS; }), 'midF', 3);
    if (!lastWeak) add([{ ...M[0] }, ...cp(R).map((l, i, a) => i === a.length - 1 ? { ...l, m: k === 'mud' ? FT : SK } : l)], 'keepY', 2);
    if (k === 'hmz' && !A.some(l => l.id === 'r0')) add([{ c: 'ا', m: DM, s: 0 }, ...cp(R).map((l, i, a) => i === a.length - 1 ? { ...l, m: SK } : l)], 'keepH', 2);
    add(M, 'isM', 1); add(P, 'isP', 1);
  } else {
    const x = P[0].id[0] === 'p' ? P[0] : null;
    if (!WEAK.includes(z(P).c)) { add(ed(P, c => { z(c).m = DM; }), 'pLast', 3); add(ed(P, c => { z(c).m = SK; }), 'pLast', 3); }
    if (x) { const b = cp(P.slice(1)); if (b[0].m === SK) b[0].m = FT; add(b, { أ: 'pH', ا: 'pA', و: 'pW' }[x.c], 2); }
    if ((k === 'sal' || k === 'hmz') && P[0].id === 'r0') { if (P[1].m === FT) add(ed(P, c => { c[0].m = DM; }), 'p1', 3); if (P[1].m === FT) add(ed(P, c => { c[1].m = DM; }), 'pMid', 3); }
    if (k === 'ajw' && M[M.length - 2].c !== 'ا') { const c0 = M[M.length - 2]; add(ed(P, c => { c[c.length - 2].c = c0.c; c[c.length - 3].m = M[M.length - 3].m; }), 'pWk', 2); }
    if (k === 'naq' && z(P).c !== 'ي' && z(M).c !== 'ى') add(ed(P, c => { z(c).c = z(M).c; z(c).m = ''; c[c.length - 2].m = M[M.length - 2].m; }), 'pWk', 2);
    if (k === 'naq') { const c0 = z(P).c; if (c0 === 'ى') add(ed(P, c => { z(c).c = 'ا'; }), 'maq', 2); if (c0 === 'ا') add(ed(P, c => { z(c).c = 'ى'; }), 'mad', 2); if (c0 === 'ي') { add(ed(P, c => { z(c).c = 'ى'; z(c).m = ''; c[c.length - 2].m = FT; }), 'yaF', 2); add(ed(P, c => { z(c).c = 'ا'; z(c).m = ''; c[c.length - 2].m = FT; }), 'yaF', 2); } if (z(M).c === 'ى' && c0 === 'ى') add(ed(P, c => { z(c).c = 'ي'; z(c).m = FT; c[c.length - 2].m = KS; }), 'maq', 2); }
    if (['fa3', 'faa', 'rub', 'wsl', 'afa', 'taf'].includes(k)) add(ed(P, c => { c[c.length - 2].m = KS; }), 'pMid', 3);
    if (k === 'mud') { const b = M[M.length - 2]; if (b.m !== P[P.length - 2].m) add(ed(P, c => { c[c.length - 2].m = b.m; }), 'pMid', 3); }
    add(M, 'isM', 1); add(A, 'isA', 1);
  }
  return out;
};
/* ---------- الضمائر ----------
   PRON(v) = {p: [أنا، نحن، أنتَ، أنتِ، أنتم، هي، هم], m: [...], a: [أنتِ، أنتم]}، يطابق libqutrub (tools/verbs-pronouns.json) */
const WHO = ['أَنَا', 'نَحْنُ', 'أَنْتَ', 'أَنْتِ', 'أَنْتُمْ', 'هِيَ', 'هُمْ'];
const PRON = v => {
  prep(v); const cp = L => L.map(l => ({ c: l.c, m: l.m, s: l.s })), z = L => L[L.length - 1], P = v.P, n = P.length, k = v.k, lst = z(P), end = (L, t) => glue(L) + t;
  const seat = (l, c) => { if (l.c === 'أ' && l.s === 0) l.c = c; };
  /* الماضي مع تُ ونا وتَ ...: آخره ساكن */
  const S = cp(P);
  if (k === 'ajw') { S.splice(n - 2, 1); const w = v.M[v.M.length - 2].c; S[n - 3].m = n > 3 ? FT : w === 'و' ? DM : KS; z(S).m = SK; }
  else if (k === 'naq') { const l = z(S); if (l.c === 'ي') l.m = ''; else { l.c = l.c === 'ا' ? 'و' : 'ي'; l.m = SK; } }
  else if (k === 'mud') { const l = z(S); l.s = 0; l.m = v.p === 'شَمَّ' ? KS : FT; S.push({ c: l.c, m: SK, s: 0 }); if (S[0].c === 'أ' || glue(S).startsWith('اِسْتَ')) S[S.length - 3].m = SK; }
  else z(S).m = SK;
  const suf = t => { const L = cp(S), c = z(L); if (c.c === 'ت' && t[0] === 'ت') { c.s = 1; c.m = ''; return glue(L) + t.slice(1); } if (c.c === 'ن' && t[0] === 'ن') { c.s = 1; c.m = FT; return glue(L) + 'ا'; } return glue(L) + t; };
  const she = cp(P), they = cp(P);
  if (k === 'naq') { if (lst.c !== 'ي') { she.pop(); they.pop(); } else { they.pop(); z(they).m = DM; } } else { z(they).m = DM; seat(z(they), 'ؤ'); }
  const p = [suf('تُ'), suf('نَا'), suf('تَ'), suf('تِ'), suf('تُمْ'), end(she, 'تْ'), end(they, k === 'naq' && lst.c !== 'ي' ? 'وْا' : 'وا')];
  /* المضارع */
  const M = v.M, pre = (c, L) => { const X = cp(L); X[0].c = c; if (c === 'أ' && X[1].c === 'أ' && X[1].m === SK) { X[0] = { c: 'آ', m: '', s: 0 }; X.splice(1, 1); } return X; }, wk = WEAK.includes(z(M).c) ? z(M).c : '';
  const fem = L => { const X = cp(L); if (wk) { X.pop(); if (wk !== 'ى') z(X).m = KS; return glue(X) + (wk === 'ى' ? 'يْ' : 'ي'); } z(X).m = KS; seat(z(X), 'ئ'); return glue(X) + 'ي'; };
  const all = L => { const X = cp(L); if (wk) { X.pop(); if (wk !== 'ى') z(X).m = DM; return glue(X) + (wk === 'ى' ? 'وْ' : 'و'); } z(X).m = DM; seat(z(X), 'ؤ'); return glue(X) + 'و'; };
  const T = pre('ت', M), m = [glue(pre('أ', M)), glue(pre('ن', M)), glue(T), fem(T) + 'نَ', all(T) + 'نَ', glue(T), all(M) + 'نَ'];
  /* الأمر من المضارع: بلا ياء ولا نون */
  const B = M.slice(k === 'hmz' && !v.A.some(l => l.id === 'r0') ? 2 : 1), x = v.A[0].id[0] === 'a' ? [v.A[0]] : [];
  return { p, m, a: [fem([...x, ...B]), all([...x, ...B]) + 'ا'] };
};
if (typeof module !== 'undefined') module.exports = { cut, glue, prep, align, count, STEPS, WRONG, ALSO, DIRS, PRON, WHO, SAY, WHY, HARS, FT, DM, KS, SK, SHD, FORM };
