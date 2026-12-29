/* ===== التشغيل ===== */
SV.load(); VO.load();
/* الدقائق: تُحسب والصفحة ظاهرة، وتقف إذا مرّت دقيقتان بلا لمسة */
let LASTT = Date.now(), SECS = 0; ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => { LASTT = Date.now(); }, { capture: true, passive: true }));
setInterval(() => { if (document.hidden || Date.now() - LASTT > 120000) return; SECS += 10; if (SECS >= 60) { SECS -= 60; today().m++; SV.save(); } }, 10000);
/* نافذة أخرى مفتوحة من البرنامج نفسه: نأخذ ما كتبته بدل أن نمحوه */
const sync = () => { if (SV.stale()) { SV.load(); if (CUR && ['home', 'door', 'grown', 'bot', 'play', 'test'].includes(CUR.name)) go(CUR.name, CUR.arg, { swap: 1 }); } };
addEventListener('storage', e => { if (e.key === KEY) sync(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); });
go('home');
