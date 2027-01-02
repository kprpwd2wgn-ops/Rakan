/* ===== السمع: جمل كاملة قالها حامد =====
   SAID[الصيغة] جملة مسجّلة فيها هذا الفعل (content/heard.txt). لا يُطلب من الطفل أن يسمع إلا ما له صوت.
   EARS(خيارات) ما يُسمع الآن: [{v الفعل، t زمنه، s الجملة}]؛ ASK.ear سؤال «أيّ فعل سمعت؟»؛ TEL لعبة «هاتف الغابة» */
const SAIDL = (() => { const S = new Set(); return BANK.flatMap(v => ['p', 'm', 'a'].filter(t => SAID[v[t]] && !S.has(v[t]) && S.add(v[t])).map(t => ({ v, t, s: SAID[v[t]] }))); })();
const canHear = () => SAIDL.some(x => VO.has(x.s));
const EARS = (o = {}) => ST.set.vo ? SAIDL.filter(x => VO.has(x.s) && (!o.k || o.k.includes(x.v.k)) && (!o.t || o.t === x.t) && (!o.v || o.v === x.v)) : [];
/* الجملة وفعلها ملوّن؛ وقبل أن يُعرف: مكان كل كلمة */
const said = x => x.s.split(' ').map(w => w.replace(/[.،!؟:؛]/g, '') === x.v[x.t] ? `<b class="vb" data-t="${x.t}">${tk(w)}</b>` : tk(w)).join(' ');
const blanks = x => x.s.split(' ').map(w => `<i class="blk" style="width:${(.55 + bare(w).length * .36).toFixed(2)}em"></i>`).join(' ');

ASK.ear = (o = {}) => {
  let L = EARS(o); if (!L.length) L = EARS({ v: o.v }); const N = L.filter(x => !LAST.includes(x.v.p)), x = one(N.length ? N : L); if (!x) return ASK.tense(o); const { v, t, s } = x; LAST.push(v.p); if (LAST.length > 26) LAST.shift();
  return { v, p: 'اسمع الجملة. أيّ فعل فيها؟', big: `<p class="sen">${blanks(x)}</p>`, say: s, hear: 1, full: said(x), lay: 'col3', o: mixUp(['p', 'm', 'a']).map(k => opt(wd(v[k]), k === t, ISW[t], s)) };
};

/* ---------- زهرة الهاتف ---------- */
const PETAL = [[0, '#FF9DBB'], [72, '#FF8FB1'], [144, '#FF9DBB'], [216, '#FF8FB1'], [288, '#FF9DBB']];
const FONE = `<svg viewBox="0 0 170 176" preserveAspectRatio="xMinYMin meet" aria-hidden="true"><path class="vn o" d="M66-12C58 16 32 18 36 42 39 60 64 56 70 76"/><path class="vn" d="M66-12C58 16 32 18 36 42 39 60 64 56 70 76"/><path class="crd" d="M36 46C12 52 6 74 22 78 36 80 38 64 24 66 4 70 2 96 18 99 33 101 35 85 21 87 2 91 2 117 17 120 31 122 34 107 20 108 8 110 6 128 14 138"/>
<path class="ln" fill="#7CC242" d="M58 14Q84-8 108 8 92 34 58 14Z"/><path class="ln" fill="#5FAE3C" d="M38 34Q10 34 2 10 32 6 38 34Z"/>
<g class="rng"><path d="M28 100 12 92M34 158 18 170M150 84l15-10M154 148l14 10"/></g><g class="fh">${PETAL.map(([a]) => `<ellipse class="ln" cx="92" cy="78" rx="31" ry="34" transform="rotate(${a} 92 118)"/>`).join('')}${PETAL.map(([a, c]) => `<g transform="rotate(${a} 92 118)"><ellipse cx="92" cy="78" rx="29" ry="32" fill="${c}"/><path d="M92 54V92" stroke="#E4577A" stroke-width="5" stroke-linecap="round"/></g>`).join('')}
<circle cx="92" cy="118" r="33" fill="#FF8FB1"/><g class="thr"><ellipse class="ln" cx="92" cy="127" rx="23" ry="19" fill="#7C1D34"/><path d="M76 136q16-12 32 0-6 9-16 9t-16-9Z" fill="#FFC62E"/></g><circle class="ln" cx="79" cy="95" r="11" fill="#fff"/><circle class="ln" cx="107" cy="95" r="11" fill="#fff"/><circle cx="82" cy="96" r="5" fill="#12352B"/><circle cx="110" cy="96" r="5" fill="#12352B"/></g>
<g class="wav"><path d="M140 104q10 15 0 30"/><path d="M153 94q17 25 0 50"/><path d="M166 84q24 35 0 70"/></g></svg>`;

/* ---------- اللعبة: ست مكالمات؛ يسمع الجملة، ثم يلتقط فعلها، ثم يحوّله ---------- */
const CALLED = [];                                     /* ما سمعه قريبًا */
const calls = n => {
  const W = {}, out = [], K = EARS({ k: GKIN() }), F = K.filter(x => !CALLED.includes(x.s)); (F.length > 30 ? F : K).forEach(x => { const w = VO.idx.c[VO.key(x.s)][0]; (W[w] = W[w] || []).push(x); });
  /* من ثلاث حزم فقط، فلا يُحمَّل أكثر مما يُسمع */
  const P = mixUp(mixUp(Object.keys(W)).sort((a, b) => Math.min(3, W[b].length) - Math.min(3, W[a].length)).slice(0, 3).flatMap(w => W[w])), free = x => !out.some(y => y.v === x.v);
  for (const t of mixUp(['p', 'm', 'a', 'p', 'm', 'a'])) { const x = P.find(y => y.t === t && free(y)) || P.find(free); if (x && out.length < n) out.push(x); }
  out.forEach(x => { VO.pack(VO.idx.c[VO.key(x.s)][0]); CALLED.push(x.s); if (CALLED.length > 40) CALLED.shift(); }); return out;
};
const TEL = async G => {
  G.area.innerHTML = `<div class="tst stg" data-t="n"><button class="fon" aria-label="زهرة الهاتف: اسمع الجملة">${FONE}</button></div><section class="cbox"><p class="qp"></p><p class="sen bub"></p><div class="qo col3"></div><p class="rw" aria-live="polite"></p></section>`;
  const T = $('.tst', G.area), S = stageIn(T, { solo: 1, side: 2, sc: [.62, .84] }), B = $('.fon', T), Q = $('.qp', G.area), U = $('.bub', G.area), O = $('.qo', G.area), F = $('.rw', G.area), L = calls(6), K = KNOWN(); let job = 0, bell = 0;
  const quiet = () => { clearTimeout(bell); B.classList.remove('bell'); }; G.off.push(quiet);
  const ring = (n = 0) => { if (!still(G)) return; B.classList.add('bell'); if (n < 5 && !document.hidden) SFX.ring(); bell = setTimeout(() => ring(n + 1), 1500); };
  const listen = async x => { const me = ++job; quiet(); S.look({ x: S.w * .22, y: S.h * .55 }); B.classList.add('talk'); const r = await VO.say(x.s); if (me === job) B.classList.remove('talk'); return r; };
  for (let i = 0; i < L.length && still(G); i++) {
    const x = L[i], { v, t } = x, D = K.filter(d => d[0] === t), d = D.length ? one(D) : null; gdots(G, i, L.length); S.tense('n'); T.dataset.t = 'n'; U.innerHTML = blanks(x); F.textContent = ''; Q.textContent = 'يرنّ الهاتف! المس الزهرة'; const A = gpick(G, S, O, F, ['p', 'm', 'a'].map(k => [wd(v[k]), k === t ? '' : ISW[t]]), v); O.classList.add('wait'); const good = G.hint; G.hint = () => B;
    ring(); B.onclick = async () => { if (O.classList.contains('wait')) { SFX.pop(); O.classList.remove('wait'); Q.textContent = 'أيّ فعل سمعت؟'; G.hint = good; } if (await listen(x) === 'none' && still(G)) F.textContent = 'لم يصل الصوت. المس الزهرة مرة أخرى.'; };
    await A; if (!still(G)) return; S.tense(t); T.dataset.t = t; S.cls('hop', 700); U.innerHTML = said(x); listen(x);
    /* ما لم يتعلم تحويله بعد يُسأل عن زمنه */
    Q.innerHTML = d ? `حوّله إلى <b class="tc" data-t="${d[1]}">${TNA[d[1]]}</b>` : 'ما زمن هذا الفعل؟'; await gpick(G, S, O, F, d ? [[wd(v[d[1]]), ''], ...wrongs(v, d[1], 2).map(([h, why]) => [wd(h), why])] : ['p', 'm', 'a'].map(k => [`<span class="tc" data-t="${k}">${TN[k]}</span>`, k === t ? '' : ISW[t]]), v, d);
    if (!still(G)) return; const to = d ? d[1] : t; if (d) { S.tense(to); T.dataset.t = to; F.innerHTML = `<span class="to">${wd(v[t], 'tc" data-t="' + t)} ${ico('next')} ${wd(v[to], 'tc" data-t="' + to)}</span>`; } S.cls('hop', 700); burstAt(T, 18); const r = await tell(v[to]); if (still(G)) await wait(r === 'end' ? 700 : 1500);
  }
  if (still(G)) { B.onclick = null; gdots(G, L.length, L.length); gEnd(G, { sub: `رددت على ${cnt(L.length, 'مكالمة', 'مكالمتين', 'مكالمات')}.` }); }
};
