/* ===== أدوات الشاشات المشتركة بين الجوال والآيباد ===== */
const VER = { n: 4, day: '23 ديسمبر 2026' };
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
const UA = navigator.userAgent;
const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const INSTALLED = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
const BASE = new URL('./', location.href).href;
// سماء من نجوم موزعة بلا ترتيب (بلاطتان تتكرران)
{
  let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const tile = (n, w, h, m) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${Array.from({ length: n }, () => `<circle cx='${Math.round(r() * w)}' cy='${Math.round(r() * h)}' r='${(.6 + r() * r() * m).toFixed(1)}' fill='${['#fff', '#fff', '#cfd6ff', '#ffe3a1'][Math.floor(r() * 4)]}' opacity='${(.35 + r() * .65).toFixed(2)}'/>`).join('')}</svg>`)}")`;
  document.documentElement.style.setProperty('--st1', tile(44, 610, 540, 1.3)); document.documentElement.style.setProperty('--st2', tile(30, 760, 700, 2.1));
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms) { const t = Date.now(); while (!f() && Date.now() - t < ms) await wait(40); return f(); }
// أفعال الأزرار: كل زر عليه data-a (الفعل) وdata-v (قيمته)
const ACT = {};
// أول لمسة في أي مكان تفتح الصوت
document.addEventListener('touchend', () => SND.unlock(true), { passive: true });
document.addEventListener('click', e => {
  SND.unlock(true);
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = ACT[b.dataset.a]; if (f) Promise.resolve(f(b.dataset.v, b, e)).catch(x => { console.warn(b.dataset.a, x); toast('لم ينجح هذا. أعيدي المحاولة.'); });
});
let _toast;
function toast(t, ms = 3600) {
  clearTimeout(_toast); const old = $('.toast'); if (old) old.remove();
  const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d);
  _toast = setTimeout(() => d.remove(), ms);
}
// الرمز في ثلاث مجموعات من أربعة أرقام. n: كم رقمًا كُتب (وإلا كله)
const codeHTML = (code, n) => `<div class="code" aria-label="${n === undefined ? 'الرمز ' + code.split('').join(' ') : 'كُتب ' + n + ' من 12'}">${[0, 1, 2].map(g => `<i>${[0, 1, 2, 3].map(k => { const i = g * 4 + k; return `<b class="${n === i ? 'at' : ''}">${D(code[i] || '')}</b>`; }).join('')}</i>`).join('')}</div>`;
const keysHTML = `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-a="key" data-v="${d}">${D(d)}</button>`).join('')}<button data-a="key" data-v="x" aria-label="امسح رقمًا">${ICON.x}</button><button data-a="key" data-v="0">${D(0)}</button><span></span></div>`;
// لوحة أرقام تجمع ١٢ رقمًا ثم تستدعي ok(الرمز)
const PAD = { s: '', ok: null, open(ok) { this.s = ''; this.ok = ok; }, paint() { const c = $('.code'); if (c) c.outerHTML = codeHTML(this.s, this.s.length); } };
ACT.key = v => {
  SND.tick(); if (v === 'x') PAD.s = PAD.s.slice(0, -1); else if (PAD.s.length < 12) PAD.s += v;
  PAD.paint(); if (PAD.s.length === 12 && PAD.ok) { const f = PAD.ok; PAD.ok = null; return wait(180).then(() => f(PAD.s)); }
};
addEventListener('keydown', e => { if (!PAD.ok || !$('.keys')) return; const d = undigit(e.key); if (/^[0-9]$/.test(d)) ACT.key(d); else if (e.key === 'Backspace') ACT.key('x'); });
addEventListener('paste', e => { if (!PAD.ok || !$('.keys')) return; const d = undigit((e.clipboardData || {}).getData?.('text') || '').replace(/\D/g, ''); if (d.length === 12) { PAD.s = ''; for (const c of d) ACT.key(c); } });

// خطوات الإضافة إلى الشاشة الرئيسية في الآيفون والآيباد
const installSteps = `<ol class="steps">
<li><span>${ICON.share}</span><span>اضغطي زر <b>المشاركة</b> في سفاري. إذا لم تجديه فاضغطي <b>⋯</b> أولًا.</span></li>
<li><span>${ICON.plusbox}</span><span>اختاري <b>إضافة إلى الشاشة الرئيسية</b> ثم <b>إضافة</b>.</span></li>
<li><span>${ROCKET('awake', 1)}</span><span>افتحي <b>نداء المهمة</b> من الشاشة الرئيسية.</span></li></ol>`;

async function startWorker(onMessage) {
  if (!('serviceWorker' in navigator) || !/^http/.test(location.protocol)) return;
  navigator.serviceWorker.addEventListener('message', e => onMessage(e.data || {}));
  try { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { console.warn('sw', e); }
}
// التنبيهات المعروضة تُزال حين تُفتح المهمة
async function clearNotes(id) {
  try { if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {}); const r = await swReg(); if (r) for (const n of await r.getNotifications()) if (!id || (n.data && n.data.id === id)) n.close(); } catch (e) {}
}
const netWord = e => !navigator.onLine ? 'لا يوجد اتصال بالإنترنت.' : e.code === 0 ? 'لم أصل إلى خدمة الإيصال. تأكدي من الإنترنت، ثم جرّبي مرة أخرى.' : e.why === 42908 ? 'وصلنا إلى حد اليوم في خدمة الإيصال المجانية. يتجدد الحد كل يوم.' : e.code === 429 ? 'خدمة الإيصال مشغولة الآن. جرّبي بعد نصف دقيقة.' : e.code === 413 ? 'الرسالة أكبر من المسموح. قصّري النص أو الصوت.' : 'خدمة الإيصال لا ترد الآن. جرّبي بعد دقيقة.';
