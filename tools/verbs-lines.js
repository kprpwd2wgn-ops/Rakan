// قائمة كل ما يُقال في «فعلول يحوّل الأفعال»: يفتح verbs.html ويجمع الأسطر من البرنامج نفسه، ويكتبها في verbs-lines.json.
// الاستعمال: node tools/verbs-lines.js      (بعد البناء؛ ثم python3 tools/verbs-voices.py، ثم node tools/verbs-play.js voice)
// لكل سطر: id مفتاحه في packs.json، وtext نصه المشكول، وpack الحزمة، وkind نوعه: w فعل وحده (يُقال بحركة آخره)، n اسم وحده، s جملة، x شرح، h جملة قالها حامد كاملة في برنامج آخر (تُنسخ ولا تُسجَّل).
// لا يُقال غيرها: لا تعليمات ولا عناوين ولا مديح (قاعدة الأم)، فهذه تُكتب على الشاشة فقط.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 780 } }), bad = [];
  p.on('pageerror', e => bad.push('خطأ في الصفحة: ' + e.message)); await p.goto('file://' + path.join(ROOT, 'verbs.html')); await p.waitForTimeout(300);
  const L = await p.evaluate(() => {
    const out = new Map(), add = (text, pack, kind) => { if (!text || out.has(text)) return; out.set(text, { id: VO.key(text), text, pack, kind }); };
    /* الشرح أولًا: خطوات التحويل، وأسباب الأخطاء، ثم الدروس، ثم أوامر فعلول، ثم الأفعال وجملها (كل ٢٤ فعلًا في حزمة، بترتيب الدفتر: نوعًا بعد نوع) */
    MOVES.forEach(t => add(t, 'core', 'x')); for (const k in SAY) add(SAY[k], 'core', 'x'); for (const k in WHY) add(WHY[k], 'core', 'x'); for (const k in QSAY) add(QSAY[k], 'core', 'x');
    for (const l of LES) { for (const s of l.s) if (s[0] === 'say') add(s[1], 'les', 'x'); add(l.r, 'les', 'x'); }
    NOUN.forEach(w => add(w, 'les', 'n')); for (const k in ACTS) for (const t of 'pma') add(actSay(k, t), 'act', 's');
    BANK.forEach((v, i) => { const n = 1 + (i / 24 | 0); for (const t of 'pma') add(v[t], 'w' + n, 'w'); for (const t of 'pma') add(v['s' + t], 's' + n, 's'); });
    /* جمل قالها حامد كاملة (content/heard.txt): كل ثماني جمل حزمة، فلا تُحمّل اللعبة إلا القليل */
    SAIDL.forEach((x, i) => add(x.s, 'h' + (1 + (i / 8 | 0)), 'h'));
    return [...out.values()];
  });
  await b.close();
  /* فحص: كل كلمة عربية مشكولة، ولا حرف غريب، ولا مفتاحان لسطرين */
  const H = /[\u064B-\u0652\u0670]/, ids = new Set(); L.forEach(l => {
    if (ids.has(l.id)) bad.push('مفتاح مكرر: ' + l.text); ids.add(l.id);
    if (/[^\u0621-\u064A\u064B-\u0652\u0670\u0671 .،:!؟؛]/.test(l.text)) bad.push('حرف غريب: ' + l.text);
    l.text.split(/[ .،:!؟؛]+/).filter(Boolean).forEach(w => { if (!H.test(w)) bad.push(`كلمة بلا حركة «${w}»: ${l.text}`); });
    if (l.kind !== 'w' && l.kind !== 'n' && !/[.!؟:]$/.test(l.text)) bad.push('بلا علامة في آخره: ' + l.text);
  });
  fs.writeFileSync(path.join(ROOT, 'verbs-lines.json'), `{"voice":"ar-SA-HamedNeural","lines":[\n${L.map(l => JSON.stringify(l)).join(',\n')}\n]}\n`);
  const G = {}; L.forEach(l => { const g = G[l.pack.replace(/\d+$/, '')] = G[l.pack.replace(/\d+$/, '')] || { n: 0, c: 0 }; g.n++; g.c += l.text.length; });
  console.log(`${L.length} سطرًا، ${L.reduce((a, l) => a + l.text.length, 0)} حرفًا: ` + Object.entries(G).map(([k, g]) => `${k} ${g.n} (${g.c})`).join('، ')); bad.forEach(x => console.log('✗ ' + x)); process.exitCode = bad.length ? 1 : 0;
})();
