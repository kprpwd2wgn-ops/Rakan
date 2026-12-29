/* ===== اسأل روبو: كيف أكتبها؟ =====
   يكتب الطفل أي كلمة يحتار فيها. إن كانت في قوائمنا شغّلنا جهازها، وإلا سألناه أسئلة قصيرة يجيبها بأذنه حتى يصل إلى الحرف.
   القواعد كلها هنا في TREE؛ كل عقدة: {q السؤال, o: [[جواب, التالي]]}، والتالي دالة أو نتيجة {c الحرف, w مفتاح WHY أو نص, h}. */
const spotsOf = s => {
  const L = [...s], n = L.length, R = []; if (n < 2) return R; if ('اأإآ'.includes(L[0])) R.push(['B', 0]); for (let i = 1; i < n - 1; i++) if (HAMZA.includes(L[i])) R.push(['D', i]);
  if ('اىي'.includes(L[n - 1])) R.push(['A', n - 1]); if ('تةه'.includes(L[n - 1])) R.push(['C', n - 1]); if (HAMZA.includes(L[n - 1])) R.push(['Z', n - 1]); return R;
};
/* الكلمة كما كُتبت إن كانت في القوائم، وإلا فكل كلمة تشبهها ولا تختلف عنها إلا في الحرف المحيّر */
const findW = s => { const f = fold(s), r = rough(s), n = [...s].length, E = WORDS.filter(o => o.s === s), A = E.length ? E : WORDS.filter(o => o.L !== 'yy' && ((fold(o.w) === f && Math.abs([...o.s].length - n) <= 1) || rough(o.w) === r)); return A.filter((o, i, B) => B.findIndex(x => x.w === o.w && x.t === o.t) === i); };
const Rs = (c, w) => ({ c, w });
/* كلمات شاعت كتابتها على غير القاعدة */
const ODD = [[/تو[أءا]م/, Rs('أ', 'تَوْأَم: هكذا نكتبها في كتبنا.')], [/^[يتنأ]ي[أئ]س/, Rs('أ', 'يَيْأَس: هكذا نكتبها في كتبنا.')]];
const TREE = {
  A(s) {
    const L = [...s], n = L.length, y = L[n - 2] === 'ي', long = n > 3, root = [['واو', Rs('ا', 'aw')], ['ياء', Rs('ى', 'ay')]];
    const ev = (q, x) => ({ q, o: [...root.map(([a, r]) => [`ظهرت ${a}`, r]), ...(x || [])] });
    const len = f => long ? (y ? Rs('ا', 'aY') : Rs('ى', 'aL')) : f;
    return { q: 'ماذا تسمع في آخرها؟', o: [['ياء، مثل: عَلِيّ', Rs('ي', 'yy')], ['ألفًا، مثل: دَعَا', { q: 'ما نوع الكلمة؟', o: [
      ['فعل', len(ev('هات مضارعها: يـ… ماذا ظهر في آخره؟', [['لم يظهر شيء', ev('أضف إليها التاء: أنا …تُ. ماذا ظهر قبل التاء؟')]]))],
      ['اسم', len({ q: 'هل هي جمع، مثل: قُرَى؟', o: [['نعم، جمع', ev('هات مفردها. ماذا ظهر فيه؟')], ['لا، مفرد', ev('هات مثناها: …انِ. ماذا ظهر قبلها؟')]] })],
      ['كلمة صغيرة، مثل: إلى، هذا', { q: 'هل هي واحدة من هذه؟ إلى، على، حتى، متى، بلى، لدى', o: [['نعم', Rs('ى', 'amy')], ['لا', Rs('ا', 'ama')]] }],
      ['كلمة أجنبية، مثل: كندا', Rs('ا', 'af')],
      ['الألف زائدة، مثل: كتبنا، ولدا', Rs('ا', 'ألف «نا»، وألف الاثنين، وألف التنوين: كلها ممدودة.')],
    ] }]] };
  },
  B() { return { q: 'ضع واوًا قبلها وقلها: هل تسمع الهمزة؟', o: [['نعم، أسمعها', { q: 'ما حركة الهمزة؟', o: [['فتحة ـَ', Rs('أ', 'ba')], ['ضمة ـُ', Rs('أ', 'bu')], ['كسرة ـِ', Rs('إ', 'bi')], ['فتحة طويلة، مثل: آدم', Rs('آ', 'همزة وبعدها ألف: نجمعهما في ألف واحدة عليها مدّة.')]] }], ['لا، اختفت', Rs('ا', 'bw')]] }; },
  C() { return { q: 'قف عليها: ماذا تسمع في آخرها؟', o: [['تاء', Rs('ت', 'cf')], ['هاء', { q: 'أكملها بكلمة بعدها: ماذا تسمع؟', o: [['تاء', Rs('ة', 'ct')], ['هاء', Rs('ه', 'ch')]] }]] }; },
  D(s, i) {
    const x = ODD.find(([r]) => r.test(s)); if (x) return x[1]; const P = [...s][i - 1], of = (p, h) => { if (p === 'Y') return Rs('ئ', 'dYa'); if ((p === 'A' || p === 'W') && h === 'a') return Rs('ء', 'd' + p + 'a'); const b = p === 'A' || p === 'W' ? 's' : p, w = POW[h] >= POW[b] ? h : b, k = 'd' + p + h; return Rs(SEAT[w], WHY[k] ? k : `${VN[h] || 'سكون'} الهمزة وقبلها ${VN[p]}، والأقوى يختار الكرسي.`); };
    const H = p => ({ q: 'ما حركة الهمزة نفسها؟', vv: 1, o: ['i', 'u', 'a', ...('AWs'.includes(p) ? [] : ['s'])].map(h => [VN[h], of(p, h), h]) }), B = { q: 'ما حركة الحرف الذي قبلها؟', vv: 1, o: ['i', 'u', 'a', 's'].map(p => [VN[p], H(p), p]) };
    if (P === 'ا') return H('A'); if (P === 'ي') return { q: 'هل الياء قبلها ساكنة، مثل: بِيئَة؟', o: [['نعم', of('Y')], ['لا، عليها حركة', B]] }; if (P === 'و') return { q: 'هل الواو قبلها ساكنة، مثل: مُرُوءَة؟', o: [['نعم', H('W')], ['لا، عليها حركة', B]] }; return B;
  },
  /* الهمزة في آخر الكلمة: تتبع حركة ما قبلها وحدها */
  Z() { const R = Rs; return { q: 'ما حركة الحرف الذي قبل الهمزة؟', vv: 1, o: [['كسرة', R('ئ', 'الهمزة في آخر الكلمة تتبع ما قبلها: قبلها كسرة، فتجلس على ياء بلا نقط، مثل: شاطئ.'), 'i'], ['ضمة', R('ؤ', 'الهمزة في آخر الكلمة تتبع ما قبلها: قبلها ضمة، فتجلس على واو، مثل: تنبّؤ.'), 'u'], ['فتحة', R('أ', 'الهمزة في آخر الكلمة تتبع ما قبلها: قبلها فتحة، فتجلس على ألف، مثل: يبدأ.'), 'a'], ['سكون أو حرف مدّ', R('ء', 'الهمزة في آخر الكلمة تتبع ما قبلها: قبلها ساكن، فتبقى على السطر، مثل: سماء، شيء.'), 's']] }; },
};
const SPN = { A: 'آخر الكلمة', B: 'أول الكلمة', C: 'آخر الكلمة', D: 'الهمزة في الوسط', Z: 'الهمزة في الآخر' };

SCR.ask = (root, word0) => {
  root.innerHTML = top1('اسأل روبو', { x: voBt() }) + `<div class="askw"><div class="askt">${ROBO('', { arm: 'point' })}<div class="sp1"><b>أيّ كلمة تحيّرك؟</b><small>اكتبها كما تظن، ونكشف حروفها معًا.</small></div></div><div class="askb"></div></div>`; const B = $('.askb', root); let s = '', put = {};
  const start = () => { VO.stop(); TOK++; root.classList.remove('askd'); B.innerHTML = '<div class="askp"></div>'; const p = new Pad($('.askp', B), { ok: t => { t = t.replace(/[^\u0621-\u064a ]/g, '').trim().split(' ')[0]; if ([...t].length < 2) return toast('اكتب كلمة كاملة'); SFX.lever(); open(t); } }); const b = $('.ok span', p.n) || $('.bt span', p.n); if (b) b.textContent = 'اكشف'; };
  const open = t => { s = t; put = {}; root.classList.add('askd'); let A = findW(t); if (A.length) return known(A, t); const b = strip(t); A = b === t ? [] : findW(b).filter(o => o.t !== 'B'); A.length ? known(A, b, 1) : tree(t); };
  const again = '<div class="bts"><button class="bt" data-a="ar">كلمة أخرى</button></div>', notIt = '<div class="bts"><button class="bt" data-a="ar">كلمة أخرى</button><button class="bt w" data-a="at">لا أقصد هذه الكلمة</button></div>';
  /* كلمة نعرفها: الجهاز يشرحها */
  const known = (A, t, al) => {
    B.innerHTML = `<div class="askr">${A.length > 1 ? `<div class="tabs">${A.map((o, i) => `<button class="tab ${i ? '' : 'on'}" data-a="ak:${i}">${o.t === A[0].t && A.filter(x => x.t === o.t).length > 1 ? o.w : SPN[o.t]}</button>`).join('')}</div>` : ''}<p class="qt res"></p><div class="dvh"></div><div class="lns"></div>${A.some(o => o.s === t) ? again : notIt}</div>`; root._at = () => { TOK++; VO.stop(); tree(s); };
    const show = async i => { const o = A[i], right = [...t].length === [...o.s].length ? [...t][o.i] === o.c : false; $$('.tab', B).forEach((x, j) => x.classList.toggle('on', i === j)); $('.res', B).innerHTML = al ? `هي كلمة ${WD(o)} وقبلها «ال»` : right && t === o.s ? `كتبتَها صحيحة: ${WD(o)}` : `نكتبها هكذا: ${WD(o)}`; const h = $('.dvh', B), d = device(o, h), L = $('.lns', B); L.innerHTML = ''; const lev = $('.lev', h); if (lev) lev.dataset.a = 'dva'; root._dv = async () => { L.innerHTML = ''; if (!await d.run()) return; L.innerHTML = d.why.map(x => `<p class="ln">${lineHTML(x).html}</p>`).join(''); for (const [j, x] of d.why.entries()) if (!L.children[j] || !await sayLine(L.children[j], x)) return; }; root._dv(); };
    root._ak = show; show(0);
  };
  /* كلمة لا نعرفها: نسأل عن كل حرف محيّر فيها */
  const tree = t => {
    const S = spotsOf(t); if (!S.length) { B.innerHTML = `<div class="askr"><div class="plt"><div class="pw"><span class="wd">${t}</span></div></div><p class="cen">لا أرى فيها ألفًا في آخرها، ولا همزة، ولا تاء أو هاء في آخرها. هذه الكلمة نكتبها كما نسمعها.</p>${again}</div>`; return; }
    const draw = (on = -1) => `<div class="plt"><div class="pw"><span class="wd">${mixSpots(t, S, put, on)}</span></div></div>`;
    B.innerHTML = `<div class="askr"><div class="wdw">${draw()}</div><p class="cen mut">${S.length > 1 ? 'فيها ' + cnt(S.length, 'مكان محيّر', 'مكانان محيّران', 'أماكن محيّرة') + '. اختر واحدًا:' : ''}</p>${S.length > 1 ? `<div class="tabs">${S.map(([k], i) => `<button class="tab" data-a="ak:${i}">${SPN[k]}</button>`).join('')}</div>` : ''}<div class="nd"></div>${again}</div>`;
    const N = $('.nd', B), node = x => { if (x.c) return result(x); N.innerHTML = `<div class="ndq"><p class="qt">${x.q}</p><div class="ops ${x.vv ? 'dual' : 'col'}">${x.o.map(([a], i) => `<button class="op ${x.vv ? 'wq' : ''}" data-a="an:${i}">${x.vv && x.o[i][2] ? WEIGHT(x.o[i][2]) : ''}<span>${a}</span></button>`).join('')}</div></div>`; root._an = i => { SFX.clack(); node(x.o[i][1]); }; };
    let cur = 0; const result = async r => { const [k, i] = S[cur]; put[i] = r.c; $('.wdw', B).innerHTML = draw(i); SFX.stamp(); const txt = WHY[r.w] || r.w, T2 = k === 'Z' ? 'D' : k; N.innerHTML = `<div class="fb ok"><h3>${MAG(r.c, T2, '', 'mini1')}<span>${LNAME[r.c]}</span></h3><p class="ln">${WHY[r.w] ? lineHTML(txt).html : txt}</p></div>`; burstAt($('.wdw', B), 20); const t2 = $$('.tab', B)[cur]; if (t2) t2.classList.add('okd'); if (WHY[r.w]) await sayLine($('.ln', N), txt); };
    root._ak = i => { cur = i; VO.stop(); $$('.tab', B).forEach((x, j) => x.classList.toggle('on', i === j)); $('.wdw', B).innerHTML = draw(S[i][1]); const [k, at] = S[i]; node(TREE[k](t, at)); }; root._ak(0);
  };
  root._ar = start; if (word0) open(word0); else start(); return () => { TOK++; };
};
/* الكلمة وكل مكان محيّر فيها ملوّن، أو خانة إن كنا نسأل عنه الآن */
const mixSpots = (t, S, put, on) => { const L = [...t]; let h = ''; L.forEach((c, i) => { const s = S.find(x => x[1] === i); if (!s) { h += c; return; } const k = put[i] || c, T = s[0] === 'Z' ? 'D' : s[0], p = L[i - 1], n = L[i + 1], pc = p && (S.find(x => x[1] === i - 1) ? put[i - 1] || p : p), a = pc && linksOn(pc) && linksBack(k) ? ZWJ : '', b = n && linksOn(k) && linksBack(n) ? ZWJ : ''; if (i === on && !put[i]) h += (pc && linksOn(pc) ? ZWJ : '') + '<b class="slot"></b>' + (b || (n && linksOn(k) ? ZWJ : '')); else h += `${a}<b class="x" style="--c:${put[i] ? colOf(k, T) : 'inherit'}">${a}${k}${b}</b>${b}`; }); return h; };
ACT.ar = (a, b) => b.closest('.scr')._ar(); ACT.at = (a, b) => b.closest('.scr')._at(); ACT.ak = (a, b) => b.closest('.scr')._ak(+a); ACT.an = (a, b) => b.closest('.scr')._an(+a); ACT.dva = (a, b) => b.closest('.scr')._dv();
