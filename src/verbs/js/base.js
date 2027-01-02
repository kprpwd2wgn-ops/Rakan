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

/* ---------- الأفعال: كل فعل مفتاحه صورة ماضيه ---------- */
const VB = {}; BANK.forEach((v, i) => { v.i = i; VB[v.p] = v; });
const TN = { p: 'ماضٍ', m: 'مضارع', a: 'أمر' }, TNA = { p: 'الماضي', m: 'المضارع', a: 'الأمر' }, WHEN = { p: 'أمسِ', m: 'الآن', a: 'يا …!' };
const DIRN = { pm: 'من الماضي إلى المضارع', ma: 'من المضارع إلى الأمر', pa: 'من الماضي إلى الأمر', mp: 'من المضارع إلى الماضي', am: 'من الأمر إلى المضارع', ap: 'من الأمر إلى الماضي' };
const DALL = ['pm', 'ma', 'pa', 'mp', 'am', 'ap'];
/* الأنواع: اسمها للطفل، وشرح قصير، وعائلتها (سهلة: سليمة، مشاغبة: فيها حرف علة أو همزة أو شدة) */
const KINDS = {
  sal: ['ثلاثة أحرف', 'كَتَبَ', 'ثلاثة أحرف كلها سليمة'], fa3: ['وسطه مشدد', 'فَكَّرَ', 'أربعة أحرف، والمشدد يُعدّ حرفين'], faa: ['ثانيه ألف', 'سَاعَدَ', 'أربعة أحرف، ثانيها ألف'], afa: ['أوله همزة', 'أَمْسَكَ', 'أربعة أحرف، أولها همزة تختفي في المضارع وتعود في الأمر'], rub: ['أربعة أحرف', 'تَرْجَمَ', 'أربعة أحرف كلها أصلية'],
  taf: ['أوله تاء', 'تَعَلَّمَ', 'خمسة أحرف أولها تاء'], wsl: ['أوله ألف', 'اِنْتَظَرَ', 'أوله ألف تختفي في المضارع وتعود في الأمر'],
  ajw: ['وسطه ألف', 'قَالَ', 'ألف وسطه تتبدل في المضارع وتُحذف في الأمر'], naq: ['آخره حرف علة', 'مَشَى', 'حرف العلة في آخره يُحذف في الأمر'], mit: ['أوله واو', 'وَقَفَ', 'واو أوله تسقط في المضارع والأمر'], hmz: ['فيه همزة', 'أَكَلَ', 'فيه همزة: بعضها يُحذف وبعضها يبقى'], mud: ['آخره مشدد', 'حَلَّ', 'آخره مشدد، وأمره عليه فتحة'],
};
const HARD = ['ajw', 'naq', 'mit', 'hmz', 'mud'];
const POOL = (kinds, lv = 1) => BANK.filter(v => (!kinds || kinds.includes(v.k)) && v.l <= lv);

/* ---------- الحفظ ---------- */
const KEY = 'rakan-verbs-v1', BOX = [0, 1, 3, 7, 14, 30];
/* نقوش جلد فعلول: [اسمها، النجوم التي تفتحها] */
const SKIN = [['bands', 'خطوط', 0], ['dots', 'نقاط', 8], ['leaf', 'أوراق', 18], ['zig', 'أمواج', 30], ['stars', 'نجوم', 45], ['sadu', 'سدو', 62], ['sun', 'شمس', 80]];
const FRESH = () => ({ v: 1, d0: day(), skin: 'bands', L: {}, R: {}, D: {}, W: {}, G: {}, T: [], day: {}, seen: {}, go: null, set: { vo: 1, sfx: 1, tash: 1, big: 0 } });
/* ما يأتي من الجهاز أو من رمز النقل يُنظَّف قبل استعماله */
const clean = x => {
  const n = FRESH(), O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, N = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : a, D = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '';
  if (!x || typeof x !== 'object') return n; n.d0 = D(x.d0) || n.d0; if (SKIN.some(s => s[0] === x.skin)) n.skin = x.skin;
  for (const k in O(x.L)) if (/^[a-z0-9]{2,8}$/.test(k)) n.L[k] = { st: N(O(x.L[k]).st, 0, 3), n: N(O(x.L[k]).n, 1, 9999), d: D(O(x.L[k]).d) || day() };
  for (const k in O(x.R)) { const [p, d] = k.split('|'); if (VB[p] && DALL.includes(d)) n.R[k] = { b: N(O(x.R[k]).b, 0, 5), d: D(O(x.R[k]).d) || day(), n: N(O(x.R[k]).n, 0, 99) }; }
  DALL.forEach(d => { const a = O(x.D)[d]; if (Array.isArray(a)) n.D[d] = [N(a[0], 0, 1e6), N(a[1], 0, 1e6)]; });
  for (const k in O(x.W)) if (k in WHY) n.W[k] = N(x.W[k], 0, 1e5);
  for (const k in O(x.G)) if (/^[a-z]{2,10}$/.test(k)) n.G[k] = { hi: N(O(x.G[k]).hi, 0, 1e6), n: N(O(x.G[k]).n, 0, 1e5), st: N(O(x.G[k]).st, 0, 3) };
  if (Array.isArray(x.T)) n.T = x.T.filter(t => D(O(t).d)).slice(-30).map(t => ({ d: t.d, s: N(t.s, 0, 20) }));
  for (const k in O(x.day)) if (D(k)) { const o = O(x.day[k]); n.day[k] = { m: N(o.m, 0, 1440), a: N(o.a, 0, 9999), ok: N(o.ok, 0, 9999), go: N(o.go, 0, 1) }; }
  for (const k in O(x.seen)) if (/^[a-z0-9]{1,12}$/.test(k)) n.seen[k] = 1;
  if (O(x.go).d && Array.isArray(x.go.L)) n.go = { d: D(x.go.d), i: N(x.go.i, 0, 9), L: x.go.L.filter(a => Array.isArray(a)).map(a => a.map(s => String(s).slice(0, 60)).slice(0, 3)).slice(0, 8) };
  for (const k in n.set) if (k in O(x.set)) n.set[k] = N(x.set[k], 0, 1);
  return n;
};
let ST = FRESH();
const SV = {
  ok: true, raw: '',
  load() { let j = null; try { this.raw = localStorage.getItem(KEY) || ''; j = this.raw && JSON.parse(this.raw); } catch (e) { this.ok = false; } ST = clean(j); },
  save() { try { const s = JSON.stringify(ST); localStorage.setItem(KEY, s); this.raw = s; this.ok = true; } catch (e) { this.ok = false; } },
  /* نافذة ثانية كتبت بعدنا: خذ ما كتبته، ولا تمحه */
  stale() { let s = ''; try { s = localStorage.getItem(KEY) || ''; } catch (e) { return false; } return !!s && s !== this.raw; },
  code() { return 'VERBS1:' + btoa(unescape(encodeURIComponent(JSON.stringify(ST)))); },
  read(t) { const m = /VERBS1:([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s+/g, '')); if (!m) return null; try { const x = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return x && x.v === 1 ? clean(x) : null; } catch (e) { return null; } },
};
/* ---------- التقدّم ---------- */
const today = () => ST.day[day()] || (ST.day[day()] = { m: 0, a: 0, ok: 0, go: 0 });
const stars = () => ['L', 'G'].reduce((a, k) => a + Object.values(ST[k]).reduce((b, x) => b + x.st, 0), 0);
const starsUp = (box, id, st) => { const was = stars(), o = ST[box][id] || (ST[box][id] = { st: 0, n: 0 }); o.n++; o.d = day(); o.st = Math.max(o.st, st); if (box === 'L') delete o.hi; SV.save(); const now1 = stars(); SKIN.forEach(s => { if (s[2] > was && s[2] <= now1) toast(`نقش جديد لفعلول: ${s[1]}`, 'brush', 3600); }); return now1 - was; };
/* note(فعل، اتجاه، صح؟، سبب الخطأ): يُحسب للوالدين، ويعود الفعل للمراجعة بعد ١ ثم ٣ و٧ و١٤ و٣٠ يومًا */
const note = (v, dir, ok, why) => {
  const d = today(); d.a++; if (ok) d.ok++; if (!dir) return SV.save(); const a = ST.D[dir] || (ST.D[dir] = [0, 0]); a[1]++; if (ok) a[0]++; if (!ok && why && WHY[why]) ST.W[why] = (ST.W[why] || 0) + 1;
  const k = v.p + '|' + dir, m = ST.R[k]; if (!ok) ST.R[k] = { b: 0, d: later(1), n: (m ? m.n : 0) + 1 }; else if (m && m.d <= day()) { m.b++; if (m.b >= BOX.length) delete ST.R[k]; else m.d = later(BOX[m.b]); } SV.save();
};
const due = () => Object.keys(ST.R).filter(k => ST.R[k].d <= day()).sort((a, b) => ST.R[b].n - ST.R[a].n || (ST.R[a].d < ST.R[b].d ? -1 : 1)).map(k => { const [p, d] = k.split('|'); return [VB[p], d]; });
const streak = () => { let n = 0; const d = now(); if (!(ST.day[day(d)] || {}).go) d.setDate(d.getDate() - 1); while ((ST.day[day(d)] || {}).go) { n++; d.setDate(d.getDate() - 1); } return n; };
/* أضعف اتجاه: أقلها نسبة صواب، والذي لم يُجرَّب بعد أولًا بعد أول اتجاهين */
const weakest = () => { const f = d => { const a = ST.D[d]; return a && a[1] ? a[0] / a[1] : .5; }; return [...DALL].sort((a, b) => f(a) - f(b))[0]; };
