/* ===== الصفحة الرئيسية والتشغيل ===== */
/* رسوم صغيرة لأقسام البرنامج */
const SPOT = {
  tree: '<path d="M4 44Q30 34 60 40" stroke="#6B4229" stroke-width="7" fill="none" stroke-linecap="round"/><path class="l" d="M14 40Q8 20 26 14 34 30 14 40Z" fill="#27B583"/><path class="l" d="M34 36Q36 14 56 14 56 34 34 36Z" fill="#F28C28"/><path class="l" d="M26 42Q30 60 48 58 46 42 26 42Z" fill="#9464DB"/>',
  mach: '<rect class="l" x="6" y="18" width="52" height="34" rx="9" fill="#FFC62E"/><rect class="l" x="14" y="26" width="16" height="17" rx="4" fill="#F28C28"/><rect class="l" x="36" y="26" width="16" height="17" rx="4" fill="#27B583"/><path d="M31 34.500h4" class="l"/><path class="l" d="M32 18V8" /><circle class="l" cx="32" cy="7" r="4.500" fill="#E4577A"/>',
  game: '<ellipse class="l" cx="20" cy="22" rx="14" ry="8" transform="rotate(-24 20 22)" fill="#CDF3E1"/><ellipse class="l" cx="44" cy="22" rx="14" ry="8" transform="rotate(24 44 22)" fill="#CDF3E1"/><ellipse class="l" cx="32" cy="38" rx="13" ry="16" fill="#9464DB"/><path d="M20 36h24M21 45h22" stroke="#12352B" stroke-width="4"/><circle cx="27" cy="25" r="4.500" fill="#fff" class="l"/><circle cx="37" cy="25" r="4.500" fill="#fff" class="l"/>',
  book: '<path class="l" d="M32 16Q20 8 6 12v38q14-4 26 4 12-8 26-4V12Q44 8 32 16Z" fill="#fff"/><path class="l" d="M32 16v38"/><path d="M13 22q7-1 12 2M13 31q7-1 12 2" stroke="#F28C28" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M51 22q-7-1-12 2M51 31q-7-1-12 2" stroke="#27B583" stroke-width="4" stroke-linecap="round" fill="none"/>',
  exam: '<rect class="l" x="12" y="6" width="40" height="52" rx="6" fill="#fff"/><path class="l" d="M20 20l4 4 7-8M20 38l4 4 7-8" stroke="#0E8A5F" fill="none"/><path d="M37 21h8M37 39h8" stroke="#12352B" stroke-width="4" stroke-linecap="round"/>',
  skin: '<path class="l" d="M32 8C16 8 6 19 6 32s11 24 24 24c5 0 6-3 5-6-2-5 1-8 6-8h7c6 0 10-4 10-11C58 17 47 8 32 8Z" fill="#E6D3B3"/><circle class="l" cx="20" cy="27" r="5" fill="#F28C28"/><circle class="l" cx="33" cy="20" r="5" fill="#27B583"/><circle class="l" cx="46" cy="27" r="5" fill="#9464DB"/><circle class="l" cx="19" cy="41" r="5" fill="#8CCB3F"/>',
};
const spot = k => `<svg class="spot" viewBox="0 0 64 64" aria-hidden="true">${SPOT[k]}</svg>`;
/* فعل اليوم: واحد كل يوم من الأفعال الشائعة التي تُسمع صيغها الثلاث (h من build.py) */
const verbDay = () => { const E = BANK.filter(v => v.l === 1), H = E.filter(v => v.h), L = H.length > 20 ? H : E, n = Math.floor(new Date(day() + 'T12:00').getTime() / 864e5); return L[(n * 37) % L.length]; };
SCR.home = root => {
  const G = plan(), i = G.i, done = i >= G.L.length, v = verbDay(), L = LES.filter(l => ST.L[l.id]).length;
  root.innerHTML = `<header class="top hm"><h1>فَعْلول <span>يحوّل الأفعال</span></h1>${pill()}<button class="rnd" data-a="snd" aria-label="الصوت">${ico(ST.set.vo || ST.set.sfx ? 'say' : 'mute')}</button></header>
<section class="hero"><div class="stg" data-t="p"></div><div class="tri" role="group" aria-label="حوّل الفعل">${['p', 'm', 'a'].map(t => `<button class="tn" data-t="${t}" data-to="${t}"><small>${WHEN[t]}</small><b>${TN[t]}</b></button>`).join('')}</div></section>
<button class="bt g big trip" data-a="go:day">${ico(done ? 'check' : 'play')}<span>${done ? 'أنهيت رحلة اليوم' : i ? 'أكمل رحلة اليوم' : 'رحلة اليوم'}</span><i class="pd" aria-hidden="true">${plan().L.map((_, k) => `<u class="${k < i ? 'on' : ''}"></u>`).join('')}</i></button>
<nav class="tiles">${[['tree', 'tree', 'شجرة الأفعال', L ? `${AR(L)} من ${AR(LES.length)} درسًا` : 'دروس قصيرة'], ['mach', 'mach', 'آلة التحويل', 'أيّ فعل تريد'], ['games', 'game', 'الألعاب', AR(Object.keys(GAMES).length) + ' ألعاب'], ['book', 'book', 'دفتر الأفعال', AR(BANK.length) + ' فعلًا'], ['exam', 'exam', 'الاختبار', ST.T.length ? 'آخر درجة: ' + AR(ST.T[ST.T.length - 1].s) + ' من ٢٠' : '٢٠ سؤالًا'], ['skin', 'skin', 'نقوش فعلول', AR(SKIN.filter(s => s[2] <= stars()).length) + ' من ' + AR(SKIN.length)]].map(([g, s, t, x]) => `<button class="tile" data-a="go:${g}">${spot(s)}<b>${t}</b><small>${x}</small></button>`).join('')}</nav>
<footer class="ft"><button class="lnk" data-a="go:gate">${ico('grown')}للوالدين</button></footer>`;
  /* الفعل يتحول أمامه بلمسة: أمسِ، الآن، يا …! */
  const h = $('.hero .stg', root), S = stageIn(h, {}); let at = 'p', want = null, busy = false; prep(v); S.tense('p'); S.hue('p', true); S.word.plan([v.P, v.M, v.A]).draw(v.P); const B = $$('.hero .tn', root), mark = () => B.forEach(b => b.setAttribute('aria-pressed', b.dataset.to === (want || at))); mark();
  const run = async () => { if (busy) return; busy = true; VO.stop(); while (want && want !== at && !S.dead) { const t = want, X = STEPS(v, at, t); for (const s of X) { if (S.dead) return; if (s.op === 'tell') continue; const w = S.word; S.hue(s.to); w.clear(); if (s.op === 'del') { await S.eat(s.ids[0]); await w.to(s.st, { ms: 200 }); } else if (s.op === 'add') await S.place(s.st, s.ids[0]); else { const id = s.ids[s.ids.length - 1], p = w.spot(id, s.op === 'har'); let mv; await S.lick(p, () => { SFX.pop(); mv = w.to(s.st, { ms: 220 }); }); await mv; } } if (S.dead) return; at = t; S.tense(at); S.hue(at, true); h.dataset.t = at; S.cls('hop', 700); mark(); if (want === at) tell(v[at]); } want = null; busy = false; };      /* لا ننتظر الصوت: لمسة جديدة تبدأ التحويل حالًا */
  B.forEach(b => { b.onclick = () => { SFX.tap(); if (b.dataset.to === at && !busy) return void tell(v[at]); want = b.dataset.to; mark(); run(); }; });
};
ACT.snd = () => { const on = !(ST.set.vo || ST.set.sfx); ST.set.vo = ST.set.sfx = on ? 1 : 0; if (!on) VO.stop(); SV.save(); const b = $('[data-a=snd]'); if (b) b.innerHTML = ico(on ? 'say' : 'mute'); toast(on ? 'الصوت يعمل' : 'الصوت مغلق', on ? 'say' : 'mute', 1400); };

(() => {
  SV.load(); VO.load(); VO.ready(() => VO.fetch('core'));
  /* الدقائق: تُحسب ما دامت الصفحة ظاهرة والطفل يلمسها (سكتة دقيقتين توقف العدّ) */
  let touch = Date.now(), sec = 0; ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => { touch = Date.now(); }, { passive: true })); setInterval(() => { if (document.hidden || (Date.now() - touch > 12e4 && !VO.job)) return; sec += 5; if (sec >= 60) { sec -= 60; today().m++; SV.save(); } }, 5000);
  /* نافذة أخرى مفتوحة كتبت تقدّمًا جديدًا: نأخذه */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && SV.stale()) { SV.load(); if (CUR && !PL && !$('.gmr')) go(CUR.name, CUR.arg, { swap: 1 }); } });
  /* من يفتح الصفحة في يوم جديد يجد رحلة جديدة */
  let D = day(); setInterval(() => { if (day() !== D) { D = day(); if (CUR && /^(home|day)$/.test(CUR.name)) go(CUR.name, null, { swap: 1 }); } }, 30000);
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); });
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { } const i = h.indexOf(':'), n = i < 0 ? h : h.slice(0, i); SCR[n] ? go(n, i < 0 ? undefined : h.slice(i + 1)) : go('home');
})();
