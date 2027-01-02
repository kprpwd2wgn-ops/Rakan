/* ===== المشاهد والأجهزة =====
   كل جهاز دالة تبني رسمه في host وترجع {run()}: تشغيله خطوة خطوة، كل خطوة مع سطر يقوله روبو، ثم يرجع true إذا أتمّه.
   mach آلة التحويل، waw جهاز الواو، light إشارة المرور، scale ميزان الحركات، count عدّاد الحروف، mem بطاقة الحفظ. */
let TOK = 0;
/* رمز الحياة: الجهاز يتوقف إذا تغيّرت الشاشة أو بدأ تشغيل آخر */
const live = host => { const n = ++TOK; host._tok = n; return () => host.isConnected && host._tok === n; };
/* حرف يطير من مكان إلى مكان */
const fly = async (from, to, c, col, ms = 520) => {
  if (!from || !to || still()) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), n = el(`<b class="flyl" style="color:${col}">${c}</b>`); document.body.append(n);
  const w = n.offsetWidth, h = n.offsetHeight, x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
  try { const an = n.animate([{ transform: `translate(${x0}px,${y0}px) scale(.8)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 46}px) scale(1.35)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(1)` }], { duration: ms / FAST, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }); await Promise.race([an.finished, wait(ms + 300)]); } catch (e) { } n.remove();
};
/* الحرف ينزل في خانته في اللوحة */
const fill = (plt, o, c = o.c) => { const w = $('.wd', plt); if (w) { w.outerHTML = WD(o, { put: c === o.c ? null : c, cls: 'in1' }); } plt.classList.add('full'); };
const plate = (o, cls = '', x = '') => `<div class="plt ${cls} ${o && o.m && !o.e ? 'wm' : ''}"><i class="scw a"></i><i class="scw b"></i>${o ? (emo(o.e) || '') : ''}<div class="pw">${x || HOLE(o)}</div>${o && o.m && !o.e ? `<small>${o.m}</small>` : ''}</div>`;
const sgn = (c, t, x = '') => `<div class="sgn" style="--c:${colOf(c, t)}"><b>${c}</b><span>${x || LSHORT[t][c]}</span></div>`;
const lever = `<button class="lev" data-a="dv" aria-label="شغّل الجهاز"><i class="arm"><i class="kn"></i></i><i class="bs"></i></button>`;
/* الصف أضيق من كلماته: نصغّر خطها درجة درجة (‎--sk) حتى تتسع، ونعيد الحساب إذا تغيّر العرض */
const snug = (root, box, need) => { const f = () => { const W = box.clientWidth; if (W) for (const k of [1, .92, .85, .78, .71, .64, .58, .52, .47, .42]) { root.style.setProperty('--sk', k); if (need() <= W) break; } }; f(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(f); if ('ResizeObserver' in window) { let w = box.clientWidth; const ro = new ResizeObserver(() => { if (!box.isConnected) return ro.disconnect(); if (Math.abs(box.clientWidth - w) > 1) { w = box.clientWidth; f(); } }); ro.observe(box); } return f; };
/* أي جهاز يكشف هذه الكلمة؟ */
const devOf = o => o.t === 'A' ? ('LY'.includes(o.k) ? 'count' : 'vtnp'.includes(o.k) ? 'mach' : 'mem') : o.t === 'B' ? ('3456'.includes(o.k) && o.k ? 'count' : 'waw') : o.t === 'C' ? 'light' : 'scale';
/* عدد الحروف، والمشدّد حرفان */
const lens = w => chop(w).map(x => x.m.includes(SHADDA) ? 2 : 1);
const modeOf = o => ({ v: 'المضارع', t: 'مع التاء', p: 'المفرد' }[o.k] || (/ات/.test(bare(o.ev)) ? 'الجمع' : 'المثنى'));

const DV = {
  /* ---------- آلة التحويل: تدخل الكلمة، ويخرج المضارع أو المثنى أو المفرد، ويظهر أصل الألف ---------- */
  mach(o, host) {
    host.innerHTML = `<div class="dv mach">${plate(o, 'top')}<div class="mc"><svg viewBox="0 0 340 150" aria-hidden="true"><path d="M136 0h68l-14 26h-40Z" fill="#7D8F99" stroke="#33444F" stroke-width="3"/><rect x="14" y="22" width="312" height="104" rx="18" fill="#FF9F43" stroke="#9A4A08" stroke-width="4"/><rect x="26" y="33" width="288" height="82" rx="11" fill="#FFB86B"/><rect x="34" y="42" width="112" height="64" rx="10" fill="#22313A"/>${gear(66, 74, 25, 8, '#FFC531', 'g1')}${gear(110, 74, 21, 7, '#9FB2BC', 'g2')}<path d="M128 126h84v16q0 8-8 8h-68q-8 0-8-8Z" fill="#7D8F99" stroke="#33444F" stroke-width="3"/><circle class="lamp" cx="292" cy="98" r="8" fill="#5B6B74" stroke="#33444F" stroke-width="3"/><g class="puff" fill="#fff"><circle cx="38" cy="14" r="8"/><circle cx="52" cy="8" r="6"/><circle cx="26" cy="6" r="5"/></g></svg><span class="tag">${modeOf(o)}</span>${lever}</div>${plate(null, 'out', EV(o))}</div>`;
    const R = $('.dv', host);
    return {
      async run() {
        const ok = live(host); R.className = 'dv mach on'; if ($('.top .x:not(.slot)', R)) $('.top .pw', R).innerHTML = HOLE(o); $('.top', R).classList.remove('full');
        SFX.lever(); R.classList.add('s1'); if (!await tell(o.w) || !ok()) return false; R.classList.add('s2'); SFX.gears(1.2); SFX.steam(); await wait(1050); if (!ok()) return false;
        R.classList.add('s3'); SFX.drop(); await wait(350); if (!ok()) return false; if (!await tell(o.ev) || !ok()) return false; R.classList.add('s4');
        await fly($('.out .x', R), $('.top .slot', R), o.c, colOf(o.c, 'A')); if (!ok()) return false; fill($('.top', R), o); SFX.stamp(); R.classList.remove('s2'); return true;
      },
    };
  },
  /* ---------- جهاز الواو: نضع واوًا قبل الكلمة، والعدّاد يرينا هل بقي صوت الهمزة ---------- */
  waw(o, host) {
    const q = o.c !== 'ا', n = 21, at = 5, bars = Array.from({ length: n }, (_, i) => { const d = i - at, h = Math.abs(d) <= 1 ? (q ? (d ? 62 : 100) : 7) : 26 + ((i * 37) % 46); return `<i style="--h:${h}%;--i:${i}" class="${Math.abs(d) <= 1 ? (q ? 'hz' : 'nz') : ''}"></i>`; }).join('');
    host.innerHTML = `<div class="dv wawd ${q ? 'q' : 'w'}">${plate(o, 'top', `<span class="wv">وَ</span>${HOLE(o)}`)}<div class="mtr"><div class="scr1">${bars}<em>${q ? 'ءْ' : ''}</em></div><div class="mrow"><div class="vbx"><span class="tag">عدّاد الصوت</span><div class="vrd">${q ? CHR(o.c, colOf(o.c, 'B')) : CHR('ا', colOf('ا', 'B'))}<span>${q ? 'سمعنا الهمزة' : 'اختفت الهمزة'}</span></div></div>${lever}</div></div></div>`;
    const R = $('.dv', host);
    return {
      async run() {
        const ok = live(host); R.classList.remove('s1', 's2', 's3', 's4'); R.classList.add('on'); if (!$('.top .slot', R)) $('.top .pw', R).innerHTML = `<span class="wv">وَ</span>${HOLE(o)}`; $('.top', R).classList.remove('full'); SFX.lever();
        if (!await tell(o.w) || !ok()) return false; await wait(260); R.classList.add('s1'); SFX.clack(); await wait(480); if (!ok()) return false; R.classList.add('s2'); if (!await tell(o.ev) || !ok()) return false; R.classList.add('s3'); q ? SFX.stamp() : SFX.page(); await wait(520); if (!ok()) return false;
        const p = $('.top .pw', R); p.innerHTML = EV(o); $('.top', R).classList.add('full'); R.classList.add('s4'); await wait(200); return ok();
      },
    };
  },
  /* ---------- إشارة المرور: نقف على الكلمة، ثم نكملها بكلمة بعدها ---------- */
  light(o, host) {
    const nx = o.ev.split(' ').slice(1).join(' '), S = o.c === 'ت' ? 'ت' : 'ه', G = o.c === 'ه' ? 'ه' : 'ت', sh = c => c === 'ه' ? 'هـ' : c, cc = c => colOf(c, 'C'), pa = o.c === 'ة' ? { ...o, w: glue(chop(o.w).map((x, i, A) => i === A.length - 1 ? { c: x.c, m: '' } : x)) } : o;
    host.innerHTML = `<div class="dv lightd"><div class="sky"><svg class="tl" viewBox="0 0 70 150" aria-hidden="true"><rect x="30" y="104" width="10" height="46" fill="#46566B"/><rect x="6" y="3" width="58" height="104" rx="16" fill="#33444F" stroke="#1B262D" stroke-width="3"/><circle class="lr" cx="35" cy="32" r="19"/><circle class="lg" cx="35" cy="78" r="19"/></svg><div class="ears"><div class="ear r"><small>إذا وقفنا نسمع</small><b style="--c:${cc(S)}">${sh(S)}</b></div><div class="ear g"><small>إذا أكملنا نسمع</small><b style="--c:${cc(G)}">${sh(G)}</b></div></div></div>
<div class="road"><div class="truck"><div class="cab"><svg viewBox="0 0 74 78" aria-hidden="true"><path d="M20 10h34q8 0 12 12l6 16v26H20Z" fill="#FF7A2F" stroke="#8A3400" stroke-width="3" stroke-linejoin="round"/><path d="M42 18h12q4 0 6 7l4 13H42Z" fill="#D7ECFF" stroke="#8A3400" stroke-width="3"/><circle cx="48" cy="64" r="11" fill="#22313A"/><circle cx="48" cy="64" r="4.5" fill="#fff"/><path d="M20 10H4v54h16" fill="#46566B" stroke="#22313A" stroke-width="3"/></svg></div><div class="load">${plate(o, '', HOLE(o))}<i class="wh"></i><i class="wh"></i></div><div class="load two"><div class="plt"><div class="pw"><span class="wd">${nx}</span></div></div><i class="wh"></i><i class="wh"></i></div></div></div><div class="mrow">${lever}<div class="eq"><b style="--c:${cc(S)}">${sh(S)}</b><i>ثم</i><b style="--c:${cc(G)}">${sh(G)}</b><i>=</i><b class="r" style="--c:${cc(o.c)}">${o.c}</b></div></div></div>`;
    const R = $('.dv', host), big = $('.load .pw', R); snug(R, $('.road', R), () => $('.cab', R).offsetWidth + $('.load', R).offsetWidth + $('.two .wd', R).offsetWidth + 42);
    return {
      async run() {
        const ok = live(host); R.classList.remove('s1', 's2', 's3', 's4', 'red', 'grn'); big.innerHTML = HOLE(o); void R.offsetWidth; R.classList.add('on', 'red'); SFX.lever(); R.classList.add('s1'); await wait(350); if (!ok()) return false;
        if (!await tell(o.w) || !ok()) return false; R.classList.add('s2'); SFX.pop(); await wait(620); if (!ok()) return false; R.classList.remove('red'); R.classList.add('grn', 's3'); SFX.truck(); await wait(520); if (!ok()) return false;
        if (!await tell(o.ev) || !ok()) return false; R.classList.add('s4'); SFX.pop(); await wait(640); if (!ok()) return false; await fly($('.eq .r', R), $('.slot', big), o.c, cc(o.c)); if (!ok()) return false; const c = cut(o.ev.split(' ')[0], o.i); big.innerHTML = `<span class="wd in1">${c.a}<b class="x" style="--c:${cc(o.c)}">${c.x}</b>${c.b}</span>`; SFX.stamp(); return true;
      },
    };
  },
  /* ---------- ميزان الحركات: حركة الهمزة وحركة ما قبلها، والأقوى تختار الكرسي ---------- */
  scale(o, host) {
    const s = seat(o.w, o.i), L = chop(o.w), P = L[o.i - 1], tilt = s.win === 'h' ? (POW[s.h] === POW[{ A: 's', W: 's', Y: 'i' }[s.p] || s.p] ? 0 : 1) : s.win === 'p' ? -1 : 0, free = s.seat === 'ء';
    const cells = L.map((x, i) => `<span class="cl ${i === o.i ? 'h' : i === o.i - 1 ? 'p' : ''}">${i === o.i ? '<u>ء</u>' + x.m : x.c + x.m}</span>`).join('');
    host.innerHTML = `<div class="dv scaled t${tilt}"><div class="trw">${plate(o, 'top', `<span class="cells">${cells}</span>`)}<div class="ch1">${free ? `<div class="twoa"><b>${P.c}${s.p === 'A' ? 'أ' : ''}</b><i></i></div>` : ''}${SEAT_ART(o.c)}</div></div><div class="bal"><svg class="beam" viewBox="0 0 320 70" aria-hidden="true"><path d="M160 20 186 68h-52Z" fill="#46566B" stroke="#22313A" stroke-width="3" stroke-linejoin="round"/><g class="bm"><rect x="16" y="12" width="288" height="13" rx="6.5" fill="#E9A23B" stroke="#8A5200" stroke-width="3"/><path d="M34 14q28 20 56 0M230 14q28 20 56 0" fill="#FFC531" stroke="#8A5200" stroke-width="3"/><circle cx="160" cy="18" r="8" fill="#fff" stroke="#22313A" stroke-width="3"/></g></svg><div class="pan1 p"><div class="wb">${WEIGHT(s.p)}</div><small>قبل الهمزة: ${VN[s.p]}</small></div><div class="pan1 h"><div class="wb">${WEIGHT(s.h)}</div><small>على الهمزة: ${VN[s.h]}</small></div>${lever}</div></div>`;
    const R = $('.dv', host), fit1 = snug(R, R, () => $('.trw .plt', R).offsetWidth + $('.ch1', R).offsetWidth + 16);
    return {
      async run() {
        const ok = live(host); R.classList.remove('s1', 's2', 's3', 's4'); $('.top .pw', R).innerHTML = `<span class="cells">${cells}</span>`; fit1(); $('.top', R).classList.remove('full'); void R.offsetWidth; R.classList.add('on'); SFX.lever(); if (!await tell(o.w) || !ok()) return false;
        R.classList.add('s1'); SFX.swish(); await wait(650); if (!ok()) return false; R.classList.add('s2'); SFX.drop(); await wait(760); if (!ok()) return false; R.classList.add('s3'); SFX.clack(); await wait(free ? 900 : 520); if (!ok()) return false; R.classList.add('s4'); SFX.pop(); await wait(520); if (!ok()) return false; $('.top .pw', R).innerHTML = WD(o, { cls: 'in1' }); $('.top', R).classList.add('full'); fit1(); SFX.stamp(); return true;
      },
    };
  },
  /* ---------- عدّاد الحروف: المشدّد حرفان ---------- */
  count(o, host) {
    const L = chop(o.w), N = lens(o.w), all = N.reduce((a, b) => a + b, 0), A = o.t === 'A', mark1 = A ? L.length - 1 : 0, ya = o.k === 'Y'; let n = 0;
    const cells = L.map((x, i) => { const a = n + 1; n += N[i]; return `<span class="cl ${i === mark1 ? 'q' : ''} ${ya && i === L.length - 2 ? 'ya' : ''}" style="--i:${i}"><b>${i === mark1 ? '؟' : x.c}</b><i>${N[i] === 2 ? AR(a) + '، ' + AR(a + 1) : AR(a)}</i>${N[i] === 2 ? '<em>شدّة: حرفان</em>' : ''}</span>`; }).join('');
    const z = A ? [['٣ أو أقل', 'نبحث عن الأصل', all <= 3], ['أكثر من ٣', ya ? 'وقبلها ياء: ا' : 'ى', all > 3]] : [['٣ أو ٤', 'قطع: أ', all <= 4], ['٥ أو ٦', 'وصل: ا', all > 4]];
    host.innerHTML = `<div class="dv countd">${plate(o, 'top')}<div class="cbox ${L.length > 5 ? 'c6' : ''}"><div class="cells">${cells}</div><div class="dial"><b>٠</b><small>أحرف</small></div></div><div class="mrow">${lever}<div class="zones">${z.map(([a, b, on]) => `<div class="zn ${on ? 'y' : ''}"><b>${a}</b><span>${b}</span></div>`).join('')}</div></div></div>`;
    const R = $('.dv', host), D = $('.dial b', R), C = $$('.cells .cl', R);
    return {
      async run() {
        const ok = live(host); R.classList.remove('s2', 's3', 's4'); C.forEach((c, i) => { c.classList.remove('lit'); if (i === mark1) $('b', c).textContent = '؟'; }); D.textContent = '٠'; $('.top .pw', R).innerHTML = HOLE(o); $('.top', R).classList.remove('full'); R.classList.add('on'); SFX.lever(); if (!await tell(o.w) || !ok()) return false; let k = 0;
        for (let i = 0; i < C.length; i++) { for (let j = 0; j < N[i]; j++) { k++; D.textContent = AR(k); C[i].classList.add('lit'); SFX.tick(); await wait(N[i] === 2 ? 300 : 380); if (!ok()) return false; } }
        R.classList.add('s2'); SFX.clack(); await wait(560); if (!ok()) return false; if (ya) { R.classList.add('s3'); SFX.pop(); await wait(620); if (!ok()) return false; } await fly($('.zn.y', R), $('.top .slot', R), o.c, colOf(o.c, o.t)); if (!ok()) return false; $('b', C[mark1]).textContent = o.c; fill($('.top', R), o); R.classList.add('s4'); SFX.stamp(); return true;
      },
    };
  },
  /* ---------- كلمات نحفظها: لوح المغناطيس ---------- */
  mem(o, host) {
    const f = o.k === 'f', all = f ? POOL.afa.slice(0, 6) : o.L === 'yy' ? [] : POOL[o.L].slice(0, 8), L = all.includes(o) || !all.length ? all : [...all.slice(0, 7), o];
    host.innerHTML = `<div class="dv memd">${plate(o, 'top')}${o.L === 'yy' ? `<div class="yy">${CHR('ي')}<span>نسمع ياء: نقطتان</span></div>` : `<div class="mcs">${L.map(x => `<span class="mc1 ${x === o ? 'me' : ''}">${WD(x)}</span>`).join('')}</div><span class="tag">${f ? 'كلمة أجنبية' : o.c === 'ى' ? 'ثماني كلمات نحفظها' : 'الكلمات الصغيرة'}</span>`}</div>`; const R = $('.dv', host);
    return { async run() { const ok = live(host); if (!await tell(o.w) || !ok()) return false; R.classList.add('s2'); SFX.clack(); await wait(420); if (!ok()) return false; fill($('.top', R), o); SFX.stamp(); return true; } };
  },
};
/* الجهاز المناسب لكلمة، ومعه سطر نتيجته */
const device = (o, host) => { const d = DV[devOf(o)](o, host); d.why = [WHY[devWhy(o)]]; if (o.t === 'A' && 'mfy'.includes(o.k)) d.why = [WHY[reason(o).pop()]]; if (o.t === 'B' && o.c === 'إ') d.why.push(WHY.bi); return d; };

/* ---------- الدليل المصغّر: ما نعرضه بعد الإجابة وفي «ورقة الأسرار» ---------- */
const PROOF = o => {
  const c = o.c, t = o.t, r = (o.why || (o.k ? reason(o) : [])).filter(k => k !== 'ev').pop() || '', col = colOf(c, t), end = `<i class="ar"></i>${`<b class="lt" style="--c:${col}">${c}</b>`}`;
  if (t === 'A') {
    if (r === 'aL' || r === 'aY') { const L = chop(o.w); return `<div class="prf"><span class="mini">${L.map((x, i) => `<i class="${r === 'aY' && i === L.length - 2 ? 'ya' : ''}">${x.c}</i>`).join('')}</span><small>${r === 'aY' ? 'قبلها ياء' : AR(lens(o.w).reduce((a, b) => a + b, 0)) + ' أحرف'}</small>${end}</div>`; }
    if (o.ev && (r === 'aw' || r === 'ay')) return `<div class="prf"><small>${modeOf(o)}</small>${EV(o)}${end}</div>`;
    if (r === 'yy') return `<div class="prf"><small>نسمع ياء</small>${end}</div>`; return `<div class="prf"><small>${r === 'af' ? 'كلمة أجنبية' : 'نحفظها'}</small>${end}</div>`;
  }
  if (t === 'B') {
    if (/^b[3456]$/.test(r)) { const L = chop(o.w), n = lens(o.w).reduce((a, b) => a + b, 0); return `<div class="prf"><span class="mini">${L.map(x => `<i>${x.c}</i>`).join('')}</span><small>${AR(n)} أحرف</small>${end}</div>`; }
    return `<div class="prf">${o.ev ? EV(o) : `<small>ضع واوًا قبلها</small>`}<span class="mm ${c === 'ا' ? 'w' : 'q'}">${'<i></i>'.repeat(7)}</span>${end}</div>`;
  }
  if (t === 'C') {
    if (r === 'cx') return `<div class="prf"><small>جاء بعدها شيء</small>${end}</div>`;
    const S = c === 'ت' ? 'ت' : 'ه', G = c === 'ه' ? 'ه' : 'ت', sh = x => x === 'ه' ? 'هـ' : x; return `<div class="prf"><span class="lp r"><small>نقف</small><b style="--c:${colOf(S, 'C')}">${sh(S)}</b></span><span class="lp g"><small>نكمل</small><b style="--c:${colOf(G, 'C')}">${sh(G)}</b></span>${end}</div>`;
  }
  const s = seat(o.w, o.i); return `<div class="prf"><span class="vv ${s.win === 'p' ? 'win' : ''}">${WEIGHT(s.p)}<small>قبلها</small></span><span class="vv ${s.win === 'h' ? 'win' : ''}">${WEIGHT(s.h)}<small>عليها</small></span>${end}</div>`;
};
