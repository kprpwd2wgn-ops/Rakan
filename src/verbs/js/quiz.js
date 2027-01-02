/* ===== الأسئلة =====
   ASK[نوع](خيارات) يصنع سؤالًا: {v, dir, p نص السؤال, big ما يُعرض, o الاختيارات [{h, ok, why, say}], lay شكلها, hear يُقال say وحده حين يظهر السؤال, full ما يُكتب مكان الجملة بعد الجواب}
   QZ(مكان، سؤال، بعد الإجابة) يعرضه ويصححه فورًا، ويقول سبب الخطأ */
const LAST = [];                                       /* آخر الأفعال التي ظهرت، حتى لا يتكرر فعل قريبًا */
/* كم صيغة من الفعل لها صوت؛ والذي يُسمع أكثر يأتي أكثر */
const heard = v => 'pma'.split('').filter(t => VO.has(v[t])).length;
const pickV = (o = {}) => {
  if (o.v) return typeof o.v === 'string' ? VB[o.v] : o.v; let L = BANK.filter(v => (!o.k || o.k.includes(v.k)) && v.l <= (o.l || 1) && (!o.f || o.f(v))); const N = L.filter(v => !LAST.includes(v.p)); if (N.length) L = N;
  const two = [one(L), one(L)], v = two[heard(two[1]) > heard(two[0]) ? 1 : 0]; LAST.push(v.p); if (LAST.length > 26) LAST.shift(); return VO.warm(v);
};
/* ثلاثة أخطاء أو أكثر من WRONG، والأقرب إلى الصعوبة المطلوبة أولًا */
const wrongs = (v, to, n = 3, lv = 2.4) => mixUp(WRONG(v, to)).sort((a, b) => Math.abs(a[2] - lv) - Math.abs(b[2] - lv)).slice(0, n);
const opt = (h, ok, why, say) => ({ h, ok, why, say });
const NOUN = ['كِتَابٌ', 'قَلَمٌ', 'مَاءٌ', 'قِطَّةٌ', 'بَيْتٌ', 'شَجَرَةٌ', 'مِفْتَاحٌ', 'سَمَاءٌ', 'مَدْرَسَةٌ', 'بَابٌ', 'قَمَرٌ', 'تُفَّاحَةٌ', 'سَيَّارَةٌ', 'نَافِذَةٌ'];
const QSAY = { noun: 'هَذَا اسْمٌ، وَلَيْسَ فِعْلًا.', verb: 'هَذَا فِعْلٌ، لِأَنَّهُ يَدُلُّ عَلَى عَمَلٍ.', cnt3: 'هَذَا الْفِعْلُ ثَلَاثَةُ أَحْرُفٍ.', cnt4: 'هَذَا الْفِعْلُ أَرْبَعَةُ أَحْرُفٍ.', cnt5: 'هَذَا الْفِعْلُ خَمْسَةُ أَحْرُفٍ.', cntS: 'الْحَرْفُ الْمُشَدَّدُ نَعُدُّهُ حَرْفَيْنِ.', whenP: 'أَمْسِ مَعَ الْفِعْلِ الْمَاضِي.', whenM: 'الْآنَ مَعَ الْفِعْلِ الْمُضَارِعِ.', whenA: 'النِّدَاءُ بِيَا مَعَ فِعْلِ الْأَمْرِ.', ana: 'مَعَ أَنَا يَبْدَأُ الْمُضَارِعُ بِهَمْزَةٍ.', nahnu: 'مَعَ نَحْنُ يَبْدَأُ الْمُضَارِعُ بِنُونٍ.', huwa: 'مَعَ هُوَ يَبْدَأُ الْمُضَارِعُ بِيَاءٍ.', hiya: 'مَعَ هِيَ يَبْدَأُ الْمُضَارِعُ بِتَاءٍ.', anaP: 'مَعَ أَنَا نَزِيدُ تَاءً مَضْمُومَةً فِي آخِرِ الْمَاضِي.', nahnuP: 'مَعَ نَحْنُ نَزِيدُ نُونًا وَأَلِفًا فِي آخِرِ الْمَاضِي.', huwaP: 'مَعَ هُوَ لَا نَزِيدُ شَيْئًا فِي آخِرِ الْمَاضِي.', hiyaP: 'مَعَ هِيَ نَزِيدُ تَاءً سَاكِنَةً فِي آخِرِ الْمَاضِي.', boy: 'لِلْوَلَدِ لَا نَزِيدُ شَيْئًا فِي آخِرِ الْأَمْرِ.', girl: 'لِلْبِنْتِ نَزِيدُ يَاءً فِي آخِرِ الْأَمْرِ.', many: 'لِلْجَمَاعَةِ نَزِيدُ وَاوًا وَأَلِفًا فِي آخِرِ الْأَمْرِ.' };
const ISW = { p: 'isP', m: 'isM', a: 'isA' }, WHENS = { p: 'whenP', m: 'whenM', a: 'whenA' };
/* سؤال ما قبل الأخير: من الأفعال التي لها حركة واحدة صحيحة */
const EARV = v => v.k === 'sal' && !v.b, MIDOF = v => { const M = prep(v).M; return M[M.length - 2]; };
const ASK = {
  noun: () => { const n = Math.random() < .5, v = pickV({ k: ['sal', 'fa3', 'faa'] }), w = n ? one(NOUN) : v.p; return { id: 'noun', p: 'هل هذه الكلمة فعل أم اسم؟', big: wd(w, 'hu'), say: w, lay: 'row', o: [opt('فعل', !n, n ? 'noun' : ''), opt('اسم', n, n ? '' : 'verb')] }; },
  which: o => { const t = o.t, A = ['p', 'm', 'a'].filter(x => x !== t), v = pickV(o), u = pickV({ ...o, v: 0 }), y = pickV({ ...o, v: 0 }); return { v, p: `أين الفعل <b class="tc" data-t="${t}">${TNA[t]}</b>؟`, o: mixUp([opt(wd(v[t]), 1, '', v[t]), opt(wd(u[A[0]]), 0, ISW[A[0]]), opt(wd(y[A[1]]), 0, ISW[A[1]]), opt(wd(v[one(A)]), 0, 0)]).map(x => { if (x.why === 0) x.why = ISW[['p', 'm', 'a'].find(z => wd(v[z]) === x.h)]; return x; }) }; },
  tense: o => { const v = pickV(o), t = o.t || one(['p', 'm', 'a']); return { v, p: 'ما نوع هذا الفعل؟', big: wd(v[t], 'hu'), say: v[t], lay: 'row', o: ['p', 'm', 'a'].map(x => opt(`<span class="tc" data-t="${x}">${TN[x]}</span>`, x === t, ISW[t])) }; },
  conv: o => { const v = pickV(o), d = o.d || one(DALL), f = d[0], t = d[1]; return { v, dir: d, p: `حوّله إلى <b class="tc" data-t="${t}">${TNA[t]}</b>`, big: wd(v[f], 'hu" data-t="' + f), say: v[f], tag: f, o: mixUp([opt(wd(v[t]), 1, '', v[t]), ...wrongs(v, t, 3, o.lv).map(w => opt(wd(w[0]), 0, w[1]))]) }; },
  ya: o => { const v = pickV({ ...o, f: v => prep(v).M[1].c !== 'أ' }), M = prep(v).M, r = glue(M.slice(1)); return { v, dir: 'pm', p: 'أيّ ياء في أول مضارعه؟', big: wd(v.p, 'hu" data-t="p'), say: v.p, lay: 'two', o: ['يَ', 'يُ'].map(y => opt(wd(y), y === 'ي' + M[0].m, M[0].m === DM ? 'yu' : 'ya', v.m)), end: v.m }; },
  count: o => { const v = pickV(o), n = count(v); return { v, p: 'كم حرفًا فيه؟ (المشدّد حرفان)', big: wd(v.p, 'hu" data-t="p'), say: v.p, lay: 'row', o: [3, 4, 5].map(k => opt(AR(k), k === n, v.k === 'fa3' || v.k === 'taf' || v.k === 'mud' ? 'cntS' : 'cnt' + n)) }; },
  need: o => { const v = pickV(o), A = prep(v).A, x = A[0].id[0] === 'a', b = glue(x ? A.slice(1) : A); return { v, dir: 'ma', p: 'حذفنا ياء المضارع. هل نزيد ألفًا في أوله؟', big: wd(b, 'hu" data-t="a'), lay: 'row', o: [opt('نعم', x, 'extra'), opt('لا', !x, 'noA')], end: v.a }; },
  alif: o => { const v = pickV(o), A = prep(v).A; return { v, dir: 'ma', p: 'أيّ ألف نزيد في أوله؟', big: wd(glue(A.slice(1)), 'hu" data-t="a'), lay: 'two', o: ['اُ', 'اِ'].map(y => opt(wd(y), y === 'ا' + A[0].m, A[0].m === DM ? 'aD' : 'aK')), end: v.a }; },
  mid: o => { const v = pickV({ k: ['sal'], ...o, f: EARV }), M = prep(v).M.map(l => ({ ...l })), i = M.length - 2, h = M[i].m; M[i].m = ''; return { v, dir: 'pm', p: 'أيّ حركة نسمعها على الحرف الملوّن؟', big: `<span class="hu" data-t="m">${wsvg(M, { on: [i] })}</span>`, lay: 'three', o: [DM, KS, FT].map(x => opt(hsvg(x), x === h, 'ear')), end: v.m, lb: [DM, KS, FT].map(x => HNAME[x]) }; },
  sent: o => { const v = pickV(o), t = o.t || one(['p', 'm', 'a']); return { v, p: 'أيّ فعل يناسب الجملة؟', big: `<p class="sen">${sent(v, t, { gap: 1 })}</p>`, o: mixUp(['p', 'm', 'a']).map(x => opt(wd(x === t ? tokOf(v, t) : v[x]), x === t, WHENS[t], v['s' + t])), lay: 'col3', end: 0, fill: t }; },
  sconv: o => { const v = pickV({ ...o, f: v => tokOf(v, 'p') === v.p }), d = o.d || one(DALL), f = d[0], t = d[1]; return { v, dir: d, p: `حوّل فعلها إلى <b class="tc" data-t="${t}">${TNA[t]}</b>`, big: `<p class="sen">${sent(v, f)}</p><p class="sen">${sent(v, t, { gap: 1 })}</p>`, o: mixUp([opt(wd(v[t]), 1, '', v['s' + t]), ...wrongs(v, t, 3, 2).map(w => opt(wd(w[0]), 0, w[1]))]), fill: t }; },
  tab: o => { const v = pickV(o), t = o.t || one(['p', 'm', 'a']), f = t === 'm' ? one(['p', 'a']) : 'm'; return { v, dir: f + t, p: 'أكمل الجدول', big: `<div class="trio">${['p', 'm', 'a'].map(x => `<div class="tf${x === t ? ' hi' : ''}" data-t="${x}"><small>${TN[x]}</small>${x === t ? '<b class="nsk">؟</b>' : wd(v[x])}</div>`).join('')}</div>`, o: mixUp([opt(wd(v[t]), 1, '', v[t]), ...wrongs(v, t, 3, 2.6).map(w => opt(wd(w[0]), 0, w[1]))]) }; },
  pro: o => {
    const v = pickV(o), t = o.t || one(['p', 'm', 'a']), P = PRON(v), S = t === 'a' ? [['يَا خَالِدُ،', v.a, 'boy'], ['يَا سَارَةُ،', P.a[0], 'girl'], ['يَا أَصْدِقَاءُ،', P.a[1], 'many']] : t === 'm' ? [['أَنَا', P.m[0], 'ana'], ['نَحْنُ', P.m[1], 'nahnu'], ['هُوَ', v.m, 'huwa'], ['هِيَ', P.m[5], 'hiya']] : [['أَنَا', P.p[0], 'anaP'], ['نَحْنُ', P.p[1], 'nahnuP'], ['هُوَ', v.p, 'huwaP'], ['هِيَ', P.p[5], 'hiyaP']], r = one(S);
    return { v, p: 'أكمل الجملة', big: `<p class="sen">${r[0]} <span class="gap" data-t="${t}"><i></i></span></p>`, o: mixUp(S).map(s => opt(wd(s[1]), s === r, r[2])), lay: S.length === 3 ? 'col3' : '', fillw: r[1] };
  },
};
/* الفعل كما يُكتب في وسط جملته (اِجْتَهَدَ بعد أمس: اجْتَهَدَ) */
const tokOf = (v, t) => { const w = bare(v[t]); return (v['s' + t].split(' ').find(x => bare(x).replace(/[.،!؟]/g, '') === w) || v[t]).replace(/[.،!؟]/g, ''); };
const whyLine = k => WHY[k] || QSAY[k] || '';

/* عرض سؤال وتصحيحه فورًا: done(صح من أول مرة؟، السؤال) */
const QZ = (host, q, done, o = {}) => {
  const lay = q.lay || 'g2', n = el(`<section class="qz" data-lay="${lay}"><div class="qtop">${chSvg({ t: q.tag || (q.dir ? q.dir[1] : 'n'), skin: ST.skin, wrap: 'mini' })}<p class="qp">${q.p}</p></div><div class="qbig">${q.big || ''}${q.say ? ear(q.say) : ''}</div><div class="qo ${lay}">${q.o.map((x, i) => `<button class="qb" data-i="${i}"${q.lb ? ` aria-label="${q.lb[i]}"` : ''}>${x.h}</button>`).join('')}</div><div class="qf" aria-live="polite"></div></section>`);
  if (!q.big) $('.qbig', n).remove(); host.append(n); let over = false; const F = $('.qf', n), ch = $('.cham', n);
  const pick = (x, b) => {
    if (over) return; over = true; const ok = !!x.ok, B = $$('.qb', n), good = q.o.findIndex(y => y.ok); B.forEach(y => { y.disabled = true; }); B[good].classList.add('ok'); if (!ok) { b.classList.add('no'); SFX.no(); ch.classList.add('no'); } else { SFX.ok(); ch.classList.add('hop'); burstAt(b, 12, { v: 300 }); }
    const g = $('.gap', n); if (g) g.innerHTML = `<b class="vb">${tk(q.fillw || (q.fill ? tokOf(q.v, q.fill) : ''))}</b>`; if (q.full) $('.qbig .sen', n).innerHTML = q.full; if (q.end) { const h = $('.qbig .hu', n); if (h) h.outerHTML = wd(q.end, 'hu" data-t="' + (q.dir ? q.dir[1] : 'm')); }
    const line = ok ? '' : whyLine(x.why); n.classList.add(ok ? 'good' : 'bad'); F.innerHTML = `${line ? `<p class="rw">${tk(line)}</p>` : ok ? '' : ''}<button class="bt g big" data-n><span>التالي</span>${ico('next')}</button>`; if (!o.quiet) note(q.v, q.dir, ok, x.why);
    const nx = $('[data-n]', F); let went = false; const on = () => { if (went) return; went = true; VO.stop(); done(ok, q); }; nx.onclick = () => { SFX.tap(); on(); }; nx.focus({ preventScroll: true });
    const s = ok ? q.o[good].say || q.end : line; tell(s || '', { on: ok ? null : $('.rw', F) }).then(r => { if (ok && !went && n.isConnected && r !== 'stop') setTimeout(() => { if (n.isConnected) on(); }, 900 * SPEED); }); F.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $$('.qb', n).forEach((b, i) => { b.onclick = () => pick(q.o[i], b); }); if (q.hear) { const e = $('.ear', n); e.classList.add('on', 'xl'); VO.say(q.say).then(() => e.classList.remove('on')); } return n;
};
