/* ===== الأسئلة =====
   Q[نوع](x, host, o) يرسم السؤال وينادي o.first(صح؟) عند أول محاولة، ثم o.done() حين يضع الطفل الجواب الصحيح بنفسه.
   o.test: لا تصحيح ولا دليل (الاختبار). o.st المحطة التي فيها السؤال. */
const PRAISE = ['صحيح!', 'أحسنت!', 'ممتاز!', 'بالضبط!', 'دليل قوي!'];
/* الحروف التي يختار منها في هذه المحطة: قبل أن نتعلّم «فوق أم تحت» و«على السطر» لا نسأل عنهما */
const optsFor = (o, st) => o.t === 'B' && st === 'b1' ? ['ا', o.c === 'إ' ? 'إ' : 'أ'] : o.t === 'D' && /^d[1-4]$/.test(st || '') ? ['أ', 'ؤ', 'ئ'] : OPTS[o.t];
const picOf = o => o.e ? emo(o.e) : '';
/* لا زر لما لا تسجيل له */
const hearBt = t => VO.mute(t) ? '' : `<button class="hr" data-a="hear" data-t="${esc(t)}" aria-label="اسمع">${ico('say')}</button>`;
ACT.hear = (a, b) => { b.classList.add('saying'); VO.say(b.dataset.t).then(r => { b.classList.remove('saying'); if (r === 'none') toast(ST.set.vo ? 'لا تسجيل لهذه الكلمة، اقرأها أنت' : 'صوت روبو مغلق'); }); };
/* المختبر المصغّر: زر يفتح الجهاز على هذه الكلمة قبل الإجابة */
ACT.devhint = (a, b) => { const o = BYID[a]; if (!o) return; const v = dlg(`<div class="dvh"></div><div class="bts"><button class="bt s" data-x>فهمت</button></div>`, { cls: 'wide', done: () => { TOK++; VO.stop(); } }), d = device(o, $('.dvh', v)); const L = $('.lev', v); if (L) L.dataset.a = 'dvrun'; v.run = async () => { if (await d.run()) for (const t of d.why) { if (!v.isConnected) return; const n = el(`<p class="ln cen">${lineHTML(t).html}</p>`); $$('.ln', v).forEach(x => x.remove()); $('.dvh', v).append(n); if (!await sayLine(n, t)) return; } }; v.run(); };
ACT.dvrun = (a, b) => { const v = b.closest('.veil'); if (v) { $$('.ln', v).forEach(x => x.remove()); v.run(); } };

/* ---------- لوحة الدليل بعد الإجابة ---------- */
const FB = {
  /* ok: صحيح من أول مرة؛ وإلا يظهر الدليل كاملًا ويقوله روبو */
  async show(host, o, ok, lines, o2 = {}) {
    let n = $('.fb', host); if (n) n.remove(); host.classList.add('fbk'); const all = lines.filter(Boolean), pf = o2.proof === 0 ? '' : PROOF(o), dup = !!pf && all.length > 1 && all[0] === o.ev, txt = dup ? all.slice(1) : all; n = el(`<div class="fb ${ok ? 'ok' : 'no'}" role="status"><h3>${ok ? ico('check') + (o2.head || one(PRAISE)) : ico('eye') + (o2.head || 'انظر إلى الدليل')}</h3>${pf}<div class="fbl">${(ok ? txt.slice(-1) : txt).map(t => `<p class="ln">${lineHTML(t).html}</p>`).join('')}</div></div>`);
    host.append(n); requestAnimationFrame(() => n.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); const P = $$('.ln', n), L = ok ? txt.slice(-1) : txt; const my = host._fb = (host._fb || 0) + 1;
    if (ok && o2.quick !== 0) { if (o2.say === 0) return host.isConnected && host._fb === my; const t = o2.say || o.w; const r = await VO.say(t); if (r === 'none') await wait(700); return host.isConnected && host._fb === my && r !== 'stop'; }
    if (dup) { const w = $('.prf > .wd', n); if (w) w.classList.add('sayw'); const r = await VO.say(o.ev); if (w) w.classList.remove('sayw'); if (r === 'stop' || !host.isConnected || host._fb !== my) return false; await wait(r === 'none' ? 500 : 120); }
    for (let i = 0; i < P.length; i++) { if (!await sayLine(P[i], L[i])) return false; if (!host.isConnected || host._fb !== my) return false; await wait(160); } return true;
  },
};
const linesOf = o => (o.why || reason(o)).map(k => k === 'ev' ? o.ev : WHY[k]);

/* ---------- حرف ناقص ومغناطيس ---------- */
/* سؤال الحرف المشترك: لوحة فيها خانة، وحروف يختار منها؛ يُستعمل في pick وya والخطوة الثانية من أسئلة أخرى */
const letterQ = (o, host, op, p) => {
  const plt = $('.plt', host), row = el(`<div class="mags">${op.map(c => `<div class="mg1">${MAG(c, o.t, 'mg')}${p.names === 0 ? '' : `<small>${LSHORT[o.t][c] || (c === 'ي' ? 'ياء' : '')}</small>`}</div>`).join('')}</div>`); $('.qz', host).append(row); let tried = 0, busy = false; host._pick = async b => {
    if (busy) return; const c = b.dataset.l, ok = c === o.c; busy = true; if (p.test) { tried++; fillAny(plt, o, c); $$('.mag', row).forEach(x => { x.classList.toggle('sel', x === b); }); busy = false; SFX.clack(); p.first(ok, c); return; }
    if (!tried) p.first(ok, c); tried++;
    if (ok) { $$('.mag', row).forEach(x => { x.disabled = true; }); b.classList.add('right'); await fly(b, $('.slot', plt), c, colOf(c, o.t), 380); if (!host.isConnected) return; fillAny(plt, o, c); plt.classList.add('good'); SFX.stamp(); if (tried === 1) { burstAt(plt, 22); setTimeout(() => SFX.ok(), 120); } host._pick = null; if (tried === 1) { const go = await FB.show(host, o, true, linesOf(o), { proof: p.proof, say: p.say }); p.done(go); } else p.done(false); }
    else { b.disabled = true; await fly(b, $('.slot', plt), c, colOf(c, o.t), 340); if (!host.isConnected) return; SFX.no(); drop(plt, c, colOf(c, o.t)); busy = false; plt.classList.remove('shake'); void plt.offsetWidth; plt.classList.add('shake'); const L = $$('.mag:not(:disabled)', row); FB.show(host, o, false, linesOf(o), { proof: p.proof }); if (L.length === 1) L[0].classList.add('call'); }
  }; return row;
};
ACT.mg = (a, b) => { const h = b.closest('.qhost'); if (h && h._pick) h._pick(b); };
/* الحرف الخطأ يسقط من الخانة */
const drop = (plt, c, col) => { const s = $('.slot', plt); if (!s || still()) return; const r = s.getBoundingClientRect(), n = el(`<b class="flyl" style="color:${col};left:${r.left}px;top:${r.top - 14}px">${c}</b>`); document.body.append(n); try { const an = n.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-8px,-26px) rotate(-12deg)', opacity: 1, offset: .25 }, { transform: 'translate(20px,240px) rotate(80deg)', opacity: 0 }], { duration: 620 / FAST, easing: 'ease-in' }); an.onfinish = () => n.remove(); } catch (e) { n.remove(); } setTimeout(() => n.remove(), 900); };
const fillAny = (plt, o, c) => { const w = $('.wd', plt); w.outerHTML = WD(o, { put: c === o.c ? null : c, cls: 'in1' }); };
/* قبل الجواب نعرض الكلمة بحركاتها؛ وفي باب الهمزة لا نضع حركة الهمزة لأنها تدل على مكانها إلا حيث نتعلّمها */
const qShell = (host, pr, plt, x = '') => { host.className = 'qhost'; host.innerHTML = `<div class="qz"><p class="qt">${pr}</p>${plt}${x}</div>`; };
const wordPlate = (o, inner, cls = '') => `<div class="plt qp ${cls}"><i class="scw a"></i><i class="scw b"></i>${picOf(o)}<div class="pw">${inner}</div>${o.m && !o.e ? `<small>${o.m}</small>` : ''}${hearBt(o.w)}</div>`;
const devBt = (o, p) => p.hint && BYID[o.id] ? `<button class="hint" data-a="devhint:${o.id}">${ico('lever')}<span>${{ mach: 'آلة التحويل', waw: 'جهاز الواو', light: 'إشارة المرور', scale: 'ميزان الحركات', count: 'عدّاد الحروف', mem: 'لوح الحفظ' }[devOf(o)]}</span></button>` : '';
const ASKL = { A: 'أيّ ألف نضع في آخرها؟', B: 'أيّ همزة نضع في أولها؟', C: 'أيّ حرف نضع في آخرها؟', D: 'على أيّ كرسي تجلس الهمزة؟' };
/* الدليل الخطأ: نبدّل الواو بالياء أو الياء بالواو مع حركتها */
const evWrong = o => { const e = o.ev; if (o.k === 'v') return e.endsWith('ي') ? e.slice(0, -2) + 'ُو' : e.slice(0, -2) + 'ِي'; if (/و/.test(e)) return e.replace('و', 'ي'); return e.replace('ي', 'و'); };

const Q = {
  pick(o, host, p) { qShell(host, ASKL[o.t], wordPlate(o, HOLE(o)), devBt(o, p)); letterQ(o, host, optsFor(o, p.st), p); if (!p.quiet) VO.say(o.w); },
  ya(o, host, p) { qShell(host, 'نقطتان، أم بلا نقط؟', wordPlate(o, HOLE(o))); letterQ({ ...o, why: [o.c === 'ي' ? 'yy' : 'ya'] }, host, ['ى', 'ي'], { ...p, names: 0 }); if (!p.quiet) VO.say(o.w); },
  /* الدليل أولًا، ثم الحرف */
  proof(o, host, p) {
    const M = modeOf(o), T = { 'المضارع': 'ما مضارعها؟', 'المثنى': 'ما مثناها؟', 'المفرد': 'ما مفردها؟', 'الجمع': 'ما جمعها؟', 'مع التاء': 'أضف إليها التاء: أنا …' }[M], op = mixUp([[1, o.ev], [0, evWrong(o)]]); qShell(host, T, wordPlate(o, HOLE(o)), `<div class="ops">${op.map(([k, t]) => `<button class="op wdb" data-a="pf" data-k="${k}"><span class="wd">${t}</span></button>`).join('')}</div>`); let tried = 0, okAll = true; if (!p.quiet) VO.say(o.w);
    host._pf = async b => { const ok = b.dataset.k === '1'; if (!ok) { b.disabled = true; b.classList.add('bad'); SFX.no(); if (!tried) { okAll = false; p.first(false, 'ev'); } tried++; return; } if (!tried) tried = 1; $$('.op', host).forEach(x => { x.disabled = true; }); b.classList.add('good'); b.innerHTML = EV(o); SFX.ok(); host._pf = null; await tell(o.ev); if (!host.isConnected) return; $('.qt', host).textContent = 'إذن، أيّ ألف؟'; letterQ(o, host, OPTS.A, { ...p, first: (k, c) => { if (okAll) p.first(k, c); } }); };
  },
  /* أيّ كتابة صحيحة؟ */
  spell(o, host, p) {
    const W = optsFor(o, p.st).filter(c => c !== o.c), op = mixUp([o.c, ...mixUp(W).slice(0, 2)]); qShell(host, 'أيّ كتابة صحيحة؟', `<div class="plt qp sm1"><i class="scw a"></i><i class="scw b"></i>${picOf(o)}${o.m && !o.e ? `<small>${o.m}</small>` : ''}${hearBt(o.w)}</div>`, `<div class="ops col">${op.map(c => `<button class="op wdb" data-a="sp" data-l="${c}"><span class="wd">${swap(o.w, o.i, c)}</span></button>`).join('')}</div>${devBt(o, p)}`); let tried = 0; if (!p.quiet) VO.say(o.w);
    host._sp = async b => { const c = b.dataset.l, ok = c === o.c; if (p.test) { $$('.op', host).forEach(x => x.classList.toggle('sel', x === b)); SFX.clack(); return p.first(ok, c); } if (!tried) p.first(ok, c); tried++; if (ok) { host._sp = null; $$('.op', host).forEach(x => { x.disabled = true; }); b.classList.add('good'); b.innerHTML = WD(o); SFX.stamp(); if (tried === 1) { burstAt(b, 22); setTimeout(() => SFX.ok(), 120); const go = await FB.show(host, o, true, linesOf(o)); p.done(go); } else p.done(false); } else { b.disabled = true; b.classList.add('bad'); b.innerHTML = WD(o, { put: c }); SFX.no(); FB.show(host, o, false, linesOf(o)); } };
  },
  /* ابحث عن كل الكلمات: maq آخرها ألف مقصورة، mem نحفظها بالمقصورة، wasl همزتها وصل */
  find(m, host, p) {
    const get = (k, n) => mixUp(k.flatMap(x => POOL[x])).slice(0, n), S = { maq: ['المس كل كلمة آخرها ألف مقصورة', get(['avy', 'amy', 'aln'], 4), [...get(['yy'], 3), ...get(['avw', 'ama'], 2)], o => WD(o, { plain: 1 }), o => o.c === 'ي' ? 'في آخرها ياء بنقطتين.' : 'في آخرها ألف ممدودة.'], mem: ['المس كل كلمة نحفظها بالألف المقصورة', get(['amy'], 4), get(['ama', 'afa'], 5), o => HOLE(o), o => 'هذه بالألف الممدودة: ' + bare(o.w)], wasl: ['المس كل كلمة همزتها همزة وصل', get(['bs', 'bl'], 4), get(['bn', 'bc'], 5), o => HOLE(o), o => 'هذه همزتها قطع: ' + bare(o.w)] }[m];
    const L = mixUp([...S[1].map(o => [1, o]), ...S[2].map(o => [0, o])]); qShell(host, S[0], '', `<div class="grid9">${L.map(([k, o], i) => `<button class="op wdb" data-a="fd" data-i="${i}">${picOf(o)}${S[3](o)}</button>`).join('')}</div><p class="left"></p>`); let bad = 0, n = S[1].length; const left = () => { $('.left', host).textContent = n ? 'بقي ' + cnt(n, 'كلمة', 'كلمتان', 'كلمات') : ''; }; left();
    host._fd = async b => { const [k, o] = L[+b.dataset.i]; if (b.classList.contains('good') || b.disabled) return; if (k) { b.classList.add('good'); b.innerHTML = picOf(o) + WD(o); n--; left(); SFX.stamp(); VO.say(o.w); if (!n) { host._fd = null; if (!bad) p.first(true); burstAt($('.grid9', host), 26); SFX.ok(); await wait(1300); p.done(true); } } else { if (!bad) p.first(false); bad++; b.disabled = true; b.classList.add('bad'); SFX.no(); toast(S[4](o)); } };
  },
  /* نسمع الكلمة بعد الواو: هل بقيت الهمزة؟ */
  hear(o, host, p) {
    qShell(host, VO.has(o.ev) ? 'اسمع: هل بقي صوت الهمزة بعد الواو؟' : 'قلها بصوتك مع الواو: هل تسمع الهمزة؟', `<div class="plt qp"><i class="scw a"></i><i class="scw b"></i>${picOf(o)}<div class="pw"><span class="wd wv0">وَ</span>${HOLE(o)}</div>${hearBt(o.ev)}</div>`, `<div class="ops col">${mixUp([[1, 'سمعتُها', o.c === 'ا' ? 'أ' : o.c], [0, 'اختفت', 'ا']]).map(([k, t, c]) => `<button class="op lr1" data-a="hq" data-l="${c}"><b class="lt" style="--c:${colOf(c, 'B')}">${c}</b><span>${t}</span></button>`).join('')}</div>`); let tried = 0; if (!p.quiet) VO.say(o.ev);
    host._hq = async b => { const c = b.dataset.l, ok = c === o.c; if (!tried) p.first(ok, c); tried++; if (ok) { host._hq = null; $$('.op', host).forEach(x => { x.disabled = true; }); b.classList.add('good'); $('.plt .pw', host).innerHTML = EV(o); $('.plt', host).classList.add('good'); SFX.stamp(); if (tried === 1) { burstAt(b, 22); const go = await FB.show(host, o, true, [WHY[o.c === 'ا' ? 'bw' : 'bq']], { say: o.ev }); p.done(go); } else p.done(false); } else { b.disabled = true; b.classList.add('bad'); SFX.no(); FB.show(host, o, false, [o.ev, WHY[o.c === 'ا' ? 'bw' : 'bq']]); } };
  },
  /* قف وأكمل: ماذا نسمع في كل مرة؟ */
  stop(o, host, p) {
    const S = o.c === 'ت' ? 'ت' : 'ه', G = o.c === 'ه' ? 'ه' : 'ت', sh = c => c === 'ه' ? 'هـ' : c, nx = o.ev.split(' ').slice(1).join(' '), R = (n, t, c, w, say) => `<div class="sgq ${n}" data-n="${n}">${VO.mute(say) ? `<div class="tx"><small>${t}</small>` : `<button class="tx" data-a="hear" data-t="${esc(say)}"><small>${t} ${ico('say')}</small>`}<span class="wdq">${w}</span>${VO.mute(say) ? '</div>' : '</button>'}<div class="two2">${['ه', 'ت'].map(x => `<button class="lt op2" style="--c:${colOf(x, 'C')}" data-a="sq" data-n="${n}" data-l="${x}" data-k="${x === c ? 1 : 0}">${sh(x)}</button>`).join('')}</div></div>`;
    qShell(host, 'ماذا نسمع في آخرها؟', '', `${R('r', 'إذا وقفنا', S, HOLE(o), o.w)}${R('g', 'إذا أكملنا', G, HOLE(o) + ' <i class="nx wd">' + nx + '</i>', o.ev)}<div class="eq big"></div>`); snug($('.qz', host), $('.sgq.g .tx', host), () => $('.sgq.g .wdq', host).offsetWidth + 6); let bad = false; const done = {}; if (!p.quiet) (async () => { if (await tell(o.w) && host.isConnected) { await wait(300); if (host.isConnected) VO.say(o.ev); } })();
    host._sq = async b => { const n = b.dataset.n, ok = b.dataset.k === '1'; if (done[n]) return; if (!ok) { if (!bad) p.first(false, n); bad = true; b.disabled = true; SFX.no(); VO.say(n === 'r' ? o.w : o.ev); return; } done[n] = 1; b.classList.add('good'); $$(`[data-n="${n}"].op2`, host).forEach(x => { if (x !== b) x.disabled = true; }); SFX.clack(); if (!(done.r && done.g)) return; host._sq = null; if (!bad) p.first(true); VO.stop(); const e = $('.eq', host); e.innerHTML = `<b style="--c:${colOf(S, 'C')}">${sh(S)}</b><i>ثم</i><b style="--c:${colOf(G, 'C')}">${sh(G)}</b><i>=</i><b class="r" style="--c:${colOf(o.c, 'C')}">${o.c}</b>`; e.classList.add('show'); SFX.stamp(); $$('.wdq .wd:not(.nx)', host).forEach(w => { w.outerHTML = WD(o, { cls: 'in1' }); }); if (!bad) burstAt(e, 24); const go = await FB.show(host, o, !bad, [WHY[{ 'ة': 'ct', 'ت': 'cf', 'ه': 'ch' }[o.c]]], { proof: 0, quick: bad ? 1 : 0 }); p.done(go && !bad); };
  },
  /* أيّ الحركتين أقوى؟ ثم الكرسي */
  strong(o, host, p) {
    const s = seat(o.w, o.i), L = chop(o.w); if (s.p === s.h || !s.win) return Q.pick(o, host, p); const cells = `<span class="cells">${L.map((x, i) => `<span class="cl ${i === o.i ? 'h' : i === o.i - 1 ? 'p' : ''}">${i === o.i ? '<u>ء</u>' + x.m : x.c + x.m}</span>`).join('')}</span>`;
    qShell(host, 'المس الحركة الأقوى', wordPlate(o, cells), `<div class="dual"><button class="op wq" data-a="wq" data-k="${s.win === 'p' ? 1 : 0}">${WEIGHT(s.p)}<small>قبل الهمزة: ${VN[s.p]}</small></button><button class="op wq" data-a="wq" data-k="${s.win === 'h' ? 1 : 0}">${WEIGHT(s.h)}<small>على الهمزة: ${VN[s.h]}</small></button></div>`); let bad = false; if (!p.quiet) VO.say(o.w);
    host._wq = async b => { const ok = b.dataset.k === '1'; if (!ok) { if (!bad) p.first(false, 'w'); bad = true; b.disabled = true; b.classList.add('bad'); SFX.no(); toast('الترتيب: كسرة، ثم ضمة، ثم فتحة، ثم سكون', 2600); return; } host._wq = null; $$('.op', host).forEach(x => { x.disabled = true; }); b.classList.add('good'); SFX.drop(); await wait(380); if (!host.isConnected) return; $('.qt', host).textContent = 'إذن، أيّ كرسي تختار؟'; $('.plt .pw', host).innerHTML = HOLE(o); letterQ(o, host, optsFor(o, p.st), { ...p, first: (k, c) => { if (!bad) p.first(k, c); } }); };
  },
  /* كلمة خطأ في الجملة: المسها، ثم أصلحها */
  fix(x, host, p) {
    const P = parts(x.txt), T = P.map((q, i) => q.on ? i : -1).filter(i => i >= 0), k = one(T), o = wordIn(x, P[k].w), wc = x.st === 'c6' ? 'ة' : WRONG[o.t][o.c].find(c => optsFor(o, p.st).includes(c)) || WRONG[o.t][o.c][0], tk = w => ST.set.tash ? w : bare(w); let tried = 0;
    qShell(host, 'في الجملة كلمة خطأ. المسها', '', `<div class="plt sent"><i class="scw a"></i><i class="scw b"></i><div class="pw sm">${P.map((q, i) => `<button class="sw" data-a="fx" data-i="${i}"><span class="wd">${tk(i === k ? swap(q.w, o.i, wc) : q.w)}</span></button>${q.post}`).join(' ')}</div></div>`);
    host._fx = b => { const i = +b.dataset.i; if (i !== k) { if (!tried) p.first(false, 'w'); tried++; b.classList.add('fine'); b.disabled = true; SFX.no(); toast('هذه الكلمة صحيحة، ابحث عن غيرها'); return; } host._fx = null; $$('.sw', host).forEach(y => { y.disabled = true; }); b.classList.add('hit'); SFX.clack(); $('.qt', host).textContent = 'وجدتَها! الآن أصلحها'; const w = $('.wd', b); w.outerHTML = HOLE(o); const plt = $('.plt', host), was = tried; letterQ(o, host, x.st === 'c6' ? ['ت', 'ة', 'ه'] : optsFor(o, p.st), { ...p, say: 0, first: (ok, c) => { if (!was) p.first(ok, c); }, done: async g => { b.classList.add('good'); $('.pw', plt).innerHTML = P.map(q => `<span class="wd">${tk(q.w)}</span>${q.post}`).join(' '); if (g && await VO.say(x.w) === 'none') await wait(700); p.done(g); } }); };
  },
  /* الجملة الناقصة */
  gap(g, host, p) {
    const op = mixUp(g.op.map((w, i) => [i, w])); qShell(host, 'أيّ كلمة تناسب الجملة؟', `<div class="plt sent"><i class="scw a"></i><i class="scw b"></i><div class="pw sm"><span class="wdt">${g.a}</span> <b class="slot wide" data-slot></b> <span class="wdt">${g.b}</span></div></div>`, `<div class="ops col">${op.map(([i, w]) => `<button class="op wdb" data-a="gp" data-i="${i}"><span class="wd">${bare(w)}</span></button>`).join('')}</div>`); let tried = 0; const o = { t: g.t, w: g.op[0], i: g.t === 'C' ? chop(g.op[0]).length - 1 : 0 }; o.c = chop(o.w)[o.i].c;
    host._gp = async b => { const i = +b.dataset.i, ok = i === 0; if (p.test) { $$('.op', host).forEach(x => x.classList.toggle('sel', x === b)); SFX.clack(); return p.first(ok, bare(g.op[i])); } if (!tried) p.first(ok, bare(g.op[i])); tried++; if (ok) { host._gp = null; $$('.op', host).forEach(x => { x.disabled = true; }); b.classList.add('good'); $('.sent .pw', host).innerHTML = `<span class="wdt">${g.a}</span> ${WD(o, { cls: 'in1' })} <span class="wdt">${g.b}</span>`; SFX.stamp(); if (tried === 1) burstAt(b, 22); const go = await FB.show(host, o, tried === 1, [g.why], { proof: 0, say: g.w }); p.done(go && tried === 1); } else { b.disabled = true; b.classList.add('bad'); SFX.no(); $$('.fb', host).forEach(x => x.remove()); const H = { 'ة': 'المربوطة لاسم شيء.', 'ت': 'المفتوحة لمن فعلت.', 'ه': 'الهاء ضمير يعود على شيء.', 'أ': 'أ: مع «أنا».', 'ا': 'ا: للأمر.' }, L = chop(g.op[i]); toast(H[g.t === 'C' ? L[L.length - 1].c : L[0].c] || 'جرّب غيرها', 2600); } };
  },
  /* المربوطة تنفتح */
  build(j, host, p) {
    const base = bare(j.w).slice(0, -1), X = bare(j.x), op = mixUp([['ت', base + 'ت' + X], ['ة', base + 'ة' + X], ['ه', base + 'ه' + X]]); qShell(host, 'كيف نكتبها بعد الوصل؟', `<div class="jr"><div class="plt"><div class="pw">${WD({ w: j.w, t: 'C', i: chop(j.w).length - 1, c: 'ة' })}</div></div><b class="pl">+</b><div class="plt sfx"><div class="pw"><span class="wd">${j.x}</span></div></div></div>`, `<div class="ops col">${op.map(([c, w]) => `<button class="op wdb" data-a="bd" data-l="${c}"><span class="wd">${w}</span></button>`).join('')}</div>`); let tried = 0; const L = chop(j.z), i = L.map(y => y.c).lastIndexOf('ت'), o = { t: 'C', w: j.z, i, c: 'ت', why: ['cx'] }; if (!p.quiet) VO.say(j.z);
    host._bd = async b => { const ok = b.dataset.l === 'ت'; if (!tried) p.first(ok, b.dataset.l); tried++; if (ok) { host._bd = null; $$('.op', host).forEach(x => { x.disabled = true; }); b.classList.add('good'); b.innerHTML = hiAt(j.z, i, colOf('ت', 'C')); SFX.stamp(); if (tried === 1) burstAt(b, 22); const go = await FB.show(host, o, tried === 1, [WHY.cx], { proof: 0, say: j.z }); p.done(go && tried === 1); } else { b.disabled = true; b.classList.add('bad'); SFX.no(); FB.show(host, o, false, [WHY.cx], { proof: 0 }); } };
  },
};
['pf', 'sp', 'fd', 'hq', 'sq', 'wq', 'fx', 'gp', 'bd'].forEach(k => { ACT[k] = (a, b) => { const h = b.closest('.qhost'); if (h && h['_' + k]) h['_' + k](b); }; });
