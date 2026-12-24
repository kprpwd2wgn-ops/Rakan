/* ===== التشغيل ===== */
(() => {
  SV.load(); document.body.classList.toggle('big', !!ST.set.big);
  VO.load(); VO.ready(() => VO.fetch('core'));
  /* الدقائق: تُحسب ما دامت الصفحة ظاهرة والطفل يلمسها (سكتة دقيقتين توقف العدّ) */
  let touch = Date.now(), sec = 0; ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => { touch = Date.now(); }, { passive: true })); setInterval(() => { if (document.hidden || (Date.now() - touch > 12e4 && !VO.job)) return; sec += 5; if (sec >= 60) { sec -= 60; today().m++; SV.save(); } }, 5000);
  /* نافذة أخرى مفتوحة كتبت نجومًا جديدة: نأخذها */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && SV.stale()) { SV.load(); if (CUR && !PL && !document.querySelector('.game')) go(CUR.name, CUR.arg, { swap: 1 }); } });
  /* من يفتح الصفحة في يوم جديد يجد رحلة جديدة */
  let D = day(); setInterval(() => { if (day() !== D) { D = day(); if (CUR && (CUR.name === 'camp' || CUR.name === 'day')) go(CUR.name, null, { swap: 1 }); } }, 30000);
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); });
  const h = decodeURIComponent(location.hash.slice(1)); if (/^(camp|map|sky|games|chest|oasis|lib|par|day)$/.test(h) && ST.horse) go(h); else go(ST.horse ? 'camp' : 'intro');
})();
