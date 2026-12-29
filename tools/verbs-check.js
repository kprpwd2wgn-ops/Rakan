// يفحص عقل «فعلول والأفعال» (بلا متصفح، في ثوانٍ): كل فعل في الاتجاهات الستة يصل إلى صورته الصحيحة، وكل خطوة لها سطرها المشكول،
// والأخطاء المعروضة كلها خطأ فعلًا ولكل خطأ سببه، ورسم الحروف يطابق HarfBuzz (إذا أُعطي ملفه)
// usage: node tools/verbs-check.js [ملف أماكن الحروف من verbs-glyphs.py --words]
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'verbs-')), J = path.join(tmp, 'bank.json');
process.stdout.write(execFileSync('python3', [path.join(root, 'src/verbs/content.py'), '--json', J]));
const V = JSON.parse(fs.readFileSync(J, 'utf8')), R = require(path.join(root, 'src/verbs/js/rules.js')); fs.rmSync(tmp, { recursive: true });
let bad = 0, n = 0; const err = (...a) => { bad++; if (bad < 40) console.log('✘', ...a); }, ok = (c, ...a) => { n++; if (!c) err(...a); };
const used = new Set(), whys = new Set(), stat = {};
for (const v of V) {
  R.prep(v); const T = { p: R.glue(R.cut(v.p)), m: R.glue(R.cut(v.m)), a: R.glue(R.cut(v.a)) };
  ok((R.cut(v.m)[0].m === R.DM) === (R.count(v) === 4), v.p, v.m, 'قاعدة الأحرف الأربعة', R.count(v));
  for (const d of R.DIRS) {
    let S; try { S = R.STEPS(v, d[0], d[1]); } catch (e) { err(v.p, d, e.message); continue; }
    ok(R.glue(S[S.length - 1].st) === T[d[1]], v.p, d, 'وصل إلى', R.glue(S[S.length - 1].st), 'والصحيح', T[d[1]]);
    ok(S.length <= 14, v.p, d, 'خطوات كثيرة', S.length); stat[d] = Math.max(stat[d] || 0, S.length);
    S.forEach((s, i) => {
      ok(R.SAY[s.say], v.p, d, 'خطوة بلا سطر', s.say); used.add(s.say);
      ok(s.ids.length && s.ids.every(id => s.op === 'del' ? !s.st.some(l => l.id === id) : s.st.some(l => l.id === id)), v.p, d, 'حرف مفقود', s.op, s.ids);
      ok(new Set(s.st.map(l => l.id)).size === s.st.length, v.p, d, 'اسم حرف مكرر');
      const a = s.ask; if (a) { ok(!a.opts || a.opts.includes(a.ok), v.p, d, 'الجواب ليس في الاختيارات', JSON.stringify(a)); if (a.k === 'har') ok(R.HARS.includes(a.ok), v.p, d, 'حركة ناقصة'); }
      const before = i ? S[i - 1].st : null; if (before && s.op !== 'tell' && s.from === S[i - 1].from) ok(R.glue(before) !== R.glue(s.st), v.p, d, 'خطوة لا تغيّر شيئًا', s.say);
    });
  }
  for (const to of 'pma') {
    const W = R.WRONG(v, to), also = R.ALSO(v, to); ok(W.length >= 3, v.p, to, 'أخطاء قليلة', W.length);
    ok(new Set(W.map(w => w[0])).size === W.length, v.p, to, 'خطأ مكرر');
    W.forEach(w => { ok(R.WHY[w[1]], v.p, to, 'خطأ بلا سبب', w); whys.add(w[1]); ok(w[0] !== T[to] && !also.has(w[0]), v.p, to, 'صحيح معروض خطأ', w[0]); });
  }
}
// صور الضمائر تطابق مكتبة التصريف المستقلة (tools/verbs-qutrub.py يكتب ملفها)
const Q = JSON.parse(fs.readFileSync(path.join(__dirname, 'verbs-pronouns.json'), 'utf8')), nz = t => R.glue(R.cut(t)).replace(/\u064e(?=[اى])/g, '');
for (const v of V) { const g = R.PRON(v), q = Q[v.p]; if (!q) { err('ليس في verbs-pronouns.json:', v.p, '(شغّل tools/verbs-qutrub.py)'); continue; } ['p', 'm', 'a'].forEach((t, i) => q[i].forEach((x, j) => ok(nz(g[t][j]) === nz(x), v.p, t, R.WHO[j], g[t][j], 'والمكتبة:', x))); }
Object.keys(R.SAY).forEach(k => ok(used.has(k), 'سطر لا يُستعمل في SAY:', k)); Object.keys(R.WHY).forEach(k => ok(whys.has(k), 'سبب لا يُستعمل في WHY:', k));
// رسم الحروف المنفصلة يطابق HarfBuzz: node tools/verbs-check.js --words قائمة.json يكتب الكلمات، ثم <venv>/bin/python3 tools/verbs-glyphs.py خط.woff2 --words قائمة.json أماكن.json، ثم node tools/verbs-check.js أماكن.json
const wi = process.argv.indexOf('--words'), WL = new Set(); for (const v of V) { [v.p, v.m, v.a, ...Object.values(R.PRON(v)).flat()].forEach(x => WL.add(R.glue(R.cut(x)))); for (const d of R.DIRS) R.STEPS(v, d[0], d[1]).forEach(s => WL.add(R.glue(s.st))); }
if (wi > 0) { fs.writeFileSync(process.argv[wi + 1], JSON.stringify([...WL])); console.log('كُتبت', WL.size, 'كلمة'); }
else if (process.argv[2] && fs.existsSync(process.argv[2])) {
  const vm = require('vm'), G = JSON.parse(fs.readFileSync(path.join(root, 'src/verbs/glyphs.json'), 'utf8')), ctx = { GLYPHS: G, SHD: R.SHD, FT: R.FT, DM: R.DM, KS: R.KS, SK: R.SK, module: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'src/verbs/js/word.js'), 'utf8') + ';this.shape=shape', ctx); const H = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); let far = 0, m = 0;
  // الفتحة والكسرة رسم واحد؛ والأماكن تُقاس من آخر الكلمة
  const kd = k => k === 'ِ' ? 'َ' : k; let wide = 0;
  for (const w in H) { const { P, W } = ctx.shape(R.cut(w)), mk = P.flatMap(p => p.mk.map(k => [kd(k[0]), W - p.x - k[1], k[2]])).sort((a, b) => a[1] - b[1] || a[2] - b[2]), q = H[w], hk = q[1].map(k => [kd(k[0]), q[0] - k[1], k[2]]).sort((a, b) => a[1] - b[1] || a[2] - b[2]); wide = Math.max(wide, Math.abs(W - q[0])); const lim = /ل[ًٌٍَُِّْ]*[اأإآ]/.test(w) ? 50 : 12; ok(Math.abs(W - q[0]) < lim, 'عرض', w, W, q[0]); ok(mk.length === hk.length, 'عدد الحركات', w, mk.length, hk.length);
    hk.forEach((k, i) => { const x = mk.slice().sort((a, b) => Math.hypot(a[1] - k[1], a[2] - k[2]) - Math.hypot(b[1] - k[1], b[2] - k[2])).find(z => z[0] === k[0]); m++; const d = x ? Math.hypot(x[1] - k[1], x[2] - k[2]) : 999; far = Math.max(far, d); ok(d < Math.max(14, lim), 'حركة ليست في مكانها', w, JSON.stringify(k), d); }); }
  console.log('طابقت HarfBuzz:', Object.keys(H).length, 'كلمة و' + m, 'حركة، وأبعد فرق في مكان حركة', far.toFixed(0), 'وفي عرض كلمة', wide, 'من ألف');
}
console.log('أطول تحويل:', JSON.stringify(stat)); console.log(n + ' فحصًا، ' + bad + ' خطأ'); if (process.argv.includes('--show')) for (const v of V.filter(v => v.i % 11 === 0)) { console.log(v.p, v.m, v.a); for (const d of R.DIRS) console.log('  ', d, R.STEPS(v, d[0], d[1]).map(s => R.glue(s.st) + '(' + s.say + ')').join(' ← ')); for (const t of 'pma') console.log('   خطأ', t, R.WRONG(v, t).map(w => w[0] + ':' + w[1]).join('، ')); }
process.exit(bad ? 1 : 0);
