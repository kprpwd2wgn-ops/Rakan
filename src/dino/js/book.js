/* ===== سيناريو الجزر =====
   كل جزيرة من ١٢ لها ٨ محطات: الأعشاش، السر، التفقيس الأول، القسمة، التفقيس الثاني، الحكايات، لعبة، معركة نسّاي.
   جزر الأبطال (a إلى f) لها ٦ محطات. كل محطة قائمة مشاهد من scenes.js: [اسم المشهد، ما يحتاجه]. */
const ISLE = {
  2: { name: 'جزيرة التوأم', game: 'race' }, 10: { name: 'السهل الواسع', game: 'catch' }, 5: { name: 'خليج النجوم', game: 'bridge' }, 1: { name: 'بحيرة المرآة', game: 'pairs' }, 3: { name: 'غابة المثلثات', game: 'path' }, 4: { name: 'وادي الأعمدة', game: 'lava' },
  9: { name: 'رمال الغروب', game: 'dig' }, 6: { name: 'هضبة النحل', game: 'four' }, 11: { name: 'غابة الخيزران', game: 'race' }, 8: { name: 'مغارة البلّور', game: 'land' }, 7: { name: 'قمم الريح', game: 'rush' }, 12: { name: 'بركان الملك', game: 'lava' },
  a: { name: 'جزيرة الجليد', sub: 'الأصفار', game: 'race' }, b: { name: 'جزيرة الحمم', sub: 'ضرب الأعداد الكبيرة', game: 'lava' }, c: { name: 'جزيرة الألوان', sub: 'الباقي', game: 'pack' }, d: { name: 'جزيرة الزمرّد', sub: 'القسمة الطويلة', game: '' }, e: { name: 'جزيرة النجوم', sub: 'أسرار الأعداد', game: 'who' }, f: { name: 'جزيرة الذهب', sub: 'ألغاز بخطوتين', game: 'square' },
};
const ISLES = [...ORDER, ...HARD];
const STN = ['', 'الأعشاش', 'السر', 'التفقيس', 'القسمة', 'التفقيس الثاني', 'الحكايات', 'اللعبة', 'معركة نسّاي'];
const STI = ['', 'family', 'bulb', 'heart', 'turn', 'heart', 'info', 'play', 'flame'];
/* المحطة ٢: أسرار الضرب */
const SECRET = {
  2: [['way', { n: 2, m: 6, by: 'double', id: 'i2-s1' }], ['way', { n: 2, m: 8, by: 'double' }], ['way', { n: 2, m: 12, by: 'double' }], ['talk', { id: 'i2-s2', pic: () => strip(2, 10, 1) }], ['odd', { n: 2, bad: 15, why: `${N(15)} ينتهي بخمسة، وهي ليست زوجية.` }], ['odd', { n: 2, bad: 21, why: `${N(21)} ينتهي بواحد، وهو ليس زوجيًا.` }]],
  10: [['zero', { n: 4, id: 'i10-s1' }], ['zero', { n: 7 }], ['zero', { n: 10 }], ['zero', { n: 12 }], ['odd', { n: 10, bad: 85, why: `كل نواتج ${N(10)} تنتهي بصفر.` }]],
  5: [['talk', { id: 'i5-s1', pic: () => strip(5, 10, 1) }], ['odd', { n: 5, bad: 32, why: `${N(32)} لا ينتهي بصفر ولا بخمسة.` }], ['way', { n: 5, m: 8, by: 'half10', id: 'i5-s2' }], ['way', { n: 5, m: 7, by: 'half10' }], ['clock', { m: 3, id: 'i5-s3' }], ['clock', { m: 9 }], ['clock', { m: 7 }]],
  1: [['mirror', { m: 6, id: 'i1-s1' }], ['mirror', { m: 12 }], ['nothing', { m: 5, id: 'i1-s2' }], ['nothing', { m: 8, rev: 1 }], ['tf', { list: [[1, 9, 9], [0, 7, 7], [1, 11, 12], [4, 0, 0]] }]],
  3: [['way', { n: 3, m: 6, by: 'one1', id: 'i3-s1' }], ['way', { n: 3, m: 8, by: 'one1' }], ['way', { n: 3, m: 7, by: 'one1' }], ['digsum', { n: 3, m: 8, id: 'i3-s2' }], ['digsum', { n: 3, m: 7 }], ['odd', { n: 3, bad: 25, good: [24, 27, 21], why: `${M('2+5=7')}، وليس ${N(3)} أو ${N(6)} أو ${N(9)}.` }]],
  4: [['way', { n: 4, m: 6, by: 'dd', id: 'i4-s1' }], ['way', { n: 4, m: 7, by: 'dd' }], ['way', { n: 4, m: 8, by: 'dd' }], ['way', { n: 4, m: 12, by: 'dd' }]],
  9: [['way', { n: 9, m: 6, by: 'tens9', id: 'i9-s1' }], ['way', { n: 9, m: 8, by: 'tens9' }], ['digsum', { n: 9, m: 7, id: 'i9-s2' }], ['odd', { n: 9, bad: 55, good: [54, 63, 72], why: `${M('5+5=10')}، والمجموع يجب أن يكون ${N(9)}.` }], ['fingers', { n: 4, id: 'i9-s3' }], ['fingers', { n: 7 }], ['fingers', { n: 8 }]],
  6: [['way', { n: 6, m: 7, by: 'five1', id: 'i6-s1' }], ['way', { n: 6, m: 9, by: 'five1' }], ['same6', { id: 'i6-s2' }], ['way', { n: 6, m: 3, by: 'five1' }]],
  11: [['twin', { m: 7, id: 'i11-s1' }], ['twin', { m: 4 }], ['twin', { m: 9 }], ['way', { n: 11, m: 11, by: 'ten1', id: 'i11-s2' }], ['way', { n: 11, m: 12, by: 'ten1' }]],
  8: [['way', { n: 8, m: 6, by: 'ddd', id: 'i8-s1' }], ['way', { n: 8, m: 7, by: 'ddd' }], ['way', { n: 8, m: 9, by: 'minus2', id: 'i8-s2' }], ['way', { n: 8, m: 8, by: 'ddd' }]],
  7: [['known7', { id: 'i7-s1' }], ['way', { n: 7, m: 6, by: 'five2', id: 'i7-s2' }], ['way', { n: 7, m: 7, by: 'five2' }], ['weeks', { w: 4 }], ['five678', { id: 'i7-s3' }], ['way', { n: 7, m: 9, by: 'five2' }]],
  12: [['way', { n: 12, m: 6, by: 'ten2', id: 'i12-s1' }], ['way', { n: 12, m: 7, by: 'ten2' }], ['way', { n: 12, m: 4, by: 'ten2', id: 'i12-s2' }], ['way', { n: 12, m: 12, by: 'ten2' }]],
};
/* شريط نواتج الجدول، والآحاد ملوّنة */
const strip = (n, m, ones) => `<div class="strip">${Array.from({ length: m }, (_, i) => { const s = String(n * (i + 1)); return `<b dir="ltr">${ones ? (s.length > 1 ? N(s.slice(0, -1)) : '') + `<u>${N(s.slice(-1))}</u>` : N(s)}</b>`; }).join('')}</div>`;
SC.known7 = async (f, a) => {
  f.talk(a.id); const L = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], nw = L.filter(m => !hatched(KEY(7, m)));
  f.view.innerHTML = `<div class="k7">${L.map(m => `<span class="${nw.includes(m) ? 'nw' : 'ok'}">${M(`7×${m}`)}${nw.includes(m) ? '' : ART.ic('check')}</span>`).join('')}</div><p class="note">${nw.length ? `بقي ${CNT(nw.length, ['مسألة', 'مسألتان', 'مسألتين', 'مسائل', 'مسألة'], 1)} فقط!` : 'كلها تعرفها!'}</p>`; await f.next();
};
const BOOK = {
  count: id => typeof id === 'number' || /^\d/.test(id) ? 8 : 6,
  name: (id, st) => this_name(id, st),
  station(id, st) {
    id = /^\d/.test(id) ? +id : id; if (typeof id !== 'number') return HARDBOOK[id][st - 1];
    const n = id, A = n === 2, B = A || n === 10, run = (L, o = {}) => ({ name: STN[st], ...o, play: f => LESSON.steps(f, L) }), nn = n === 1 ? 4 : n;
    switch (st) {
      case 1: return run([
        ['talk', { id: `i${n}-a`, pic: () => `<div class="duo idle">${DINO.svg({ sp: n, pal: n % 12 + 1, stage: 3, mood: 'happy' })}</div>` }], ...(B ? [['talk', { id: A ? 'mul-1' : 'mul-2', pic: () => A ? `<div class="gpic big">${SC.bags(3, 2)}</div><div class="qcard">${EQ([3, '×', 2, '=', 6])}</div>` : `<div class="qcard sm2">${M('10+10+10+10+10=50')}</div><div class="qcard">${EQ([5, '×', 10, '=', 50])}</div>` }]] : []),
        ['nests', { g: n === 1 ? 5 : 3, n }], ...(A ? [['nests', { g: 5, n, ask: 1 }]] : []), ['pic', { g: 4, n: nn === 4 && n !== 4 ? 1 : n, not: n === 1 ? [[4, 2], [1, 3]] : n === 4 ? [[4, 3], [3, 5]] : [[3, n], [5, n]] }], ['jump', { n, upto: n === 12 || n === 11 ? 12 : 10, show: B ? 3 : 2 }], ['turn', { r: n > 9 ? 3 : n === 1 ? 6 : n, c: n > 9 ? n : n === 5 ? 4 : n === 3 ? 5 : n === 1 ? 1 : 3 }],
        ['quiz', { mode: 'pick', list: (n === 1 ? [3, 8, 11] : [2, 3, 5].filter(m => m !== n)).map(m => ({ k: KEY(n, m), x: m })) }],
      ], { easy: true });
      case 2: return run([...SECRET[n], ['quiz', { list: mixup([3, 4, 6, 7, 8, 9].filter(m => m !== n)).slice(0, 4).map(m => ({ k: KEY(n, m), x: n })) }]]);
      case 3: return { name: STN[3], easy: true, play: f => HATCH.play(f, n, 1) };
      case 5: return { name: STN[5], play: f => HATCH.play(f, n, 2) };
      case 4: P.seen.div = P.seen.div || today(); return run([
        ...(n === 1 ? [['share', { c: 6, g: 1 }]] : [['share', { c: n <= 6 ? 4 * n : 2 * n, g: n, id: B ? 'div-1' : '' }]]), ['pack', { c: n === 1 ? 5 : n * (n > 8 ? 3 : n > 5 ? 4 : 5), n, id: B ? 'div-2' : '' }], ['family', { x: n, y: { 2: 7, 10: 4, 5: 6, 1: 8, 3: 9, 4: 7, 9: 6, 6: 8, 11: 5, 8: 7, 7: 9, 12: 6 }[n], id: B ? 'div-3' : '' }],
        ...(n === 1 ? [['quiz', { id: 'i1-d', mode: 'pick', list: [{ k: '1.9', op: 'd', x: 1 }, { k: '1.7', op: 'd', x: 7 }] }], ['talk', { id: 'i1-d0', pic: () => `<div class="qcard">${EQ([8, '÷', 0])}<div class="nono">${ART.ic('close')}</div></div>` }]] : n === 7 ? [['weeks', { w: 5, div: 1, id: 'i7-d' }], ['weeks', { w: 8, div: 1 }]] : [['dway', { c: n * { 2: 8, 10: 7, 5: 7, 3: 7, 4: 8, 9: 6, 6: 7, 11: 6, 8: 6, 12: 4 }[n], n, id: `i${n}-d` }], ['dway', { c: n * { 2: 9, 10: 12, 5: 9, 3: 8, 4: 6, 9: 8, 6: 9, 11: 9, 8: 7, 12: 7 }[n], n }]]),
        ['quiz', { id: 'think-mul', list: mixup([3, 4, 5, 6, 7, 8, 9]).slice(0, 5).map((m, i) => ({ k: KEY(n, m), op: 'd', x: i === 4 ? m : n, mode: i < 2 ? 'pick' : 'pad' })) }],
      ]);
      case 6: return run([...(B ? [['talk', { id: 'st-1' }], ['talk', { id: 'st-2', pic: () => `<div class="barh">${STORY.bar('m', 3, 4)}${STORY.bar('s', 3, 4)}</div>` }]] : []), ...storyMix(n)]);
      case 7: return { name: STN[7], play: f => GAMES.station(f, ISLE[n].game, { tables: [n] }) };
      default: return { name: STN[8], play: f => BOSS.play(f, { n, look: ORDER.indexOf(n) + 1, first: ORDER.indexOf(n) < 2, qs: deckOf(n) }) };
    }
  },
};
const this_name = (id, st) => /^\d/.test(id) ? STN[st] : HARDBOOK[id][st - 1].name;
/* خمس حكايات: ضرب وقسمة بأعداد الجدول */
const storyMix = n => { const L = mixup([2, 3, 4, 5, 6, 7, 8, 9].filter(m => m !== n)); return mixup(['m', 'm', 'd', 'd', 'd']).map((op, i) => ['story', op === 'm' ? { op, x: L[i], y: n } : R() < .5 && n !== 1 ? { op, x: n, y: L[i] } : { op, x: L[i], y: n }]); };
/* أسئلة المعركة: كل مسائل الجدول ضربًا وقسمة، والأضعف أولًا */
const deckOf = n => { const L = mixup(factsOf(n).flatMap(k => ['m', 'd'].map(op => ({ k, op })))).sort((x, y) => lev(x.k, x.op) + rint(0, 3) - lev(y.k, y.op) - rint(0, 3)), last = []; return i => { const z = L[i % L.length], o = FAM(z.k), m = o.a === n ? o.b : o.a, form = z.op === 'm' ? (i % 6 === 5 ? 'y' : 'c') : (i % 6 === 3 ? 'n' : 'q'); return { ...MIND.q(z.k, z.op, form, { x: R() < .7 ? n : m }), prefer: n }; }; };
