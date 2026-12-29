/* ===== فعلول والأفعال: الأدوات، والحفظ، والحساب =====
   BANK بنك الأفعال من content.py. ST ما حُفظ من تقدّم الطفل. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const NS = 'http://www.w3.org/2000/svg';
const sv = (n, a = {}, ...kids) => { const e = document.createElementNS(NS, n); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); e.append(...kids); return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
const mixUp = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = (a, r = Math.random) => a[r() * a.length | 0];
const wait = ms => new Promise(r => setTimeout(r, ms * SPEED));
const fnv = t => { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
/* SPEED: التجربة الآلية تسرّع الحركة */
let SPEED = 1;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = { out: t => 1 - Math.pow(1 - t, 3), io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), lin: t => t };
/* tween(مدة، دالة) حركة بإطارات الشاشة؛ ومن طلب تقليل الحركة يرى النهاية فورًا */
const tween = (ms, f, ease = 'out') => new Promise(done => {
  ms *= SPEED; if (ms < 8 || calm() || document.hidden) { f(1); return done(); }
  const t0 = performance.now(); let end = false; const fin = () => { if (!end) { end = true; f(1); done(); } }, run = t => { if (end) return; const k = Math.min(1, (t - t0) / ms); if (k >= 1) return fin(); f(EASE[ease](Math.max(0, k))); requestAnimationFrame(run); };
  requestAnimationFrame(run); setTimeout(fin, ms + 400);
});
/* اليوم بتوقيت الجهاز؛ وشاشة التجربة تغيّره بـ NOW */
let NOW = null;
const now = () => NOW ? new Date(NOW) : new Date();
const day = (d = now()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const later = (n, from = now()) => { const d = new Date(from); d.setDate(d.getDate() + n); return day(d); };
const bare = t => t.replace(/[ًٌٍَُِّْٰـ]/g, '');
/* عدد ومعدود: cnt(3, 'نجمة', 'نجمتان', 'نجوم') */
const cnt = (n, a, b, c, d) => n === 1 ? a + (/ة$/.test(a) ? ' واحدة' : ' واحد') : n === 2 ? b : AR(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? c : d || a);
