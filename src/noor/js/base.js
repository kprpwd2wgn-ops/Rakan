/* ===== قافلة النور: الأدوات، والحفظ، والحساب =====
   DATA من content.py: ch الرحلات، gr الكوكبات، he بطاقات الصحابة. ST ما حُفظ من تقدّم الطفل. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const mixUp = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = (a, r = Math.random) => a[r() * a.length | 0];
const wait = ms => new Promise(r => setTimeout(r, ms));
const fnv = t => { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
/* اليوم بتوقيت الجهاز؛ وشاشة التجربة تغيّره بـ NOW */
let NOW = null;
const now = () => NOW ? new Date(NOW) : new Date();
const day = (d = now()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const later = (n, from = now()) => { const d = new Date(from); d.setDate(d.getDate() + n); return day(d); };
const bare = t => t.replace(/[ًٌٍَُِّْٰـ]/g, '');
/* عدد ومعدود: cnt(3, 'نجمة', 'نجمتان', 'نجوم') */
const cnt = (n, a, b, c, d) => n === 1 ? a + (/ة$/.test(a) ? ' واحدة' : ' واحد') : n === 2 ? b : AR(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? c : d || a);
const STARS = ['نجمة', 'نجمتان', 'نجوم'], DATES = ['تمرة', 'تمرتان', 'تمرات', 'تمرة'];

/* ---------- المحتوى ---------- */
const CH = DATA.ch, GR = DATA.gr, HE = {}, CHI = {}, QS = {};
DATA.he.forEach(h => { HE[h.id] = h; }); GR.forEach(g => g.h.forEach((id, i) => { HE[id].g = g; HE[id].no = i; }));
CH.forEach((c, i) => { CHI[c.id] = c; c.i = i; c.st.forEach((s, j) => { s.ch = c; s.i = j; s.key = c.id + '/' + s.id; }); });
/* كل سؤال له مفتاح من نصه، فيعود في المراجعة ولو تغيّر ترتيبه */
const isQ = x => 'r' in x && x.k !== 'n' && x.k !== 'h';
CH.forEach(c => c.st.forEach(s => s.b.forEach(x => { if (isQ(x)) { x.id = fnv(x.k + x.q); x.from = s; QS[x.id] = x; } })));
DATA.he.forEach(h => h.b.forEach(x => { if (isQ(x)) { x.id = fnv(x.k + x.q); x.he = h; QS[x.id] = x; } }));
const STN = CH.flatMap(c => c.st), NSTAR = (STN.length + DATA.he.length) * 3;

/* ---------- الحفظ ---------- */
const KEY = 'rakan-noor-v1';
const FRESH = () => ({ v: 1, d0: day(), name: '', horse: null, s: {}, h: {}, q: {}, own: {}, put: [], g: {}, day: {}, b: {}, t: 0, tt: 0, fr: 0, open: {}, set: { tash: 1, auto: 1, vo: 1, sfx: 1, amb: 1, lite: 0, big: 0 } });
/* ما يأتي من الجهاز أو من رمز النقل يُنظَّف قبل استعماله */
const clean = x => {
  const n = FRESH(), O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, N = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : a, D = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', S = (v, l) => typeof v === 'string' ? v.slice(0, l) : '';
  if (!x || typeof x !== 'object') return n;
  n.d0 = D(x.d0) || n.d0; n.name = S(x.name, 30); if (O(x.horse).c) n.horse = { c: S(x.horse.c, 12), n: S(x.horse.n, 14) };
  for (const k in O(x.s)) if (STN.some(s => s.key === k)) n.s[k] = { st: N(O(x.s[k]).st, 0, 3), n: N(O(x.s[k]).n, 1, 9999), d: D(O(x.s[k]).d) };
  for (const k in O(x.h)) if (HE[k]) n.h[k] = { st: N(O(x.h[k]).st, 0, 3), d: D(O(x.h[k]).d), m: N(O(x.h[k]).m, 0, 2) };
  for (const k in O(x.q)) if (QS[k]) n.q[k] = { b: N(O(x.q[k]).b, 0, 5), d: D(O(x.q[k]).d) || day(), n: N(O(x.q[k]).n, 0, 99) };
  for (const k in O(x.own)) if (/^[a-z0-9]{1,12}$/.test(k)) n.own[k] = 1;
  if (Array.isArray(x.put)) n.put = x.put.filter(k => n.own[k]).slice(0, 60);
  for (const k in O(x.g)) if (/^[a-z]{2,10}$/.test(k)) n.g[k] = { hi: N(O(x.g[k]).hi, 0, 1e6), n: N(O(x.g[k]).n, 0, 1e5), st: N(O(x.g[k]).st, 0, 3) };
  for (const k in O(x.day)) if (D(k)) { const o = O(x.day[k]); n.day[k] = { m: N(o.m, 0, 1440), a: N(o.a, 0, 9999), ok: N(o.ok, 0, 9999), go: N(o.go, 0, 1), gt: N(o.gt, 0, 999), s: N(o.s, 0, 999) }; }
  for (const k in O(x.b)) if (/^[a-z0-9]{2,12}$/.test(k)) n.b[k] = D(x.b[k]) || day();
  for (const k in O(x.open)) if (/^[a-z0-9]{1,14}$/.test(k)) n.open[k] = 1;
  n.t = N(x.t, 0, 1e6); n.tt = Math.max(n.t, N(x.tt, 0, 1e6)); n.fr = N(x.fr, 0, 1e5);
  for (const k in n.set) if (k in O(x.set)) n.set[k] = N(x.set[k], 0, 2);
  if (x.go && D(x.go.d) && Array.isArray(x.go.L)) n.go = { d: x.go.d, i: N(x.go.i, 0, 9), L: x.go.L.filter(a => Array.isArray(a) && a.length === 2).map(a => [S(a[0], 10), S(a[1], 40)]).slice(0, 8), m: S(x.go.m, 14) };
  if (x.ms && HE[x.ms.h]) n.ms = { h: x.ms.h, d: D(x.ms.d) || day() };
  if (x.at && STN.some(s => s.key === x.at.k)) n.at = { k: x.at.k, i: N(x.at.i, 0, 99) };
  return n;
};
let ST = FRESH();
const SV = {
  ok: true, raw: '',
  load() { let j = null; try { this.raw = localStorage.getItem(KEY) || ''; j = this.raw && JSON.parse(this.raw); } catch (e) { this.ok = false; } ST = clean(j); },
  save() { try { const s = JSON.stringify(ST); localStorage.setItem(KEY, s); this.raw = s; this.ok = true; } catch (e) { this.ok = false; } },
  /* نافذة ثانية كتبت بعدنا: خذ ما كتبته، ولا تمحه */
  stale() { let s = ''; try { s = localStorage.getItem(KEY) || ''; } catch (e) { return false; } return !!s && s !== this.raw; },
  code() { return 'NOOR1:' + btoa(unescape(encodeURIComponent(JSON.stringify(ST)))); },
  read(t) { const m = /NOOR1:([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s+/g, '')); if (!m) return null; try { const x = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return x && x.v === 1 ? clean(x) : null; } catch (e) { return null; } },
};
/* ---------- التقدّم ---------- */
const today = () => ST.day[day()] || (ST.day[day()] = { m: 0, a: 0, ok: 0, go: 0, gt: 0, s: 0 });
const stars = () => Object.values(ST.s).reduce((a, x) => a + x.st, 0) + Object.values(ST.h).reduce((a, x) => a + x.st, 0);
const doneSt = s => !!ST.s[s.key], doneCh = c => c.st.every(doneSt), nextSt = c => c.st.find(s => !doneSt(s));
const nextCh = () => CH.find(c => !doneCh(c)) || null;
const letters = () => CH.filter(doneCh).length;
/* يُكسب التمر من القصص والألعاب، ومن الألعاب ستون تمرة في اليوم على الأكثر */
const earn = (n, game) => { const d = today(); if (game) { n = Math.max(0, Math.min(n, 60 - d.gt)); d.gt += n; } ST.t += n; ST.tt += n; return n; };
const RANKS = [[0, 'مسافر', 'staff'], [12, 'دليل الطريق', 'compass'], [36, 'كشّاف', 'pin'], [75, 'رامٍ', 'bow'], [130, 'فارس', 'horsehead'], [200, 'حارس الراية', 'banner'], [290, 'قائد القافلة', 'camel'], [400, 'حامل النور', 'lantern']];
const rank = (n = stars()) => { let r = 0; RANKS.forEach((x, i) => { if (n >= x[0]) r = i; }); return r; };
/* المراجعة: ١ ثم ٣ و٧ و١٤ و٣٠ يومًا، ومن أخطأ يرجع إلى الغد */
const BOX = [0, 1, 3, 7, 14, 30];
const note = (q, ok) => {
  const d = today(); d.a++; if (ok) d.ok++; if (!q.id) return; const m = ST.q[q.id];
  if (!ok) ST.q[q.id] = { b: 0, d: later(1), n: (m ? m.n : 0) + 1 };
  else if (m && m.d <= day()) { m.b++; if (m.b >= BOX.length) delete ST.q[q.id]; else m.d = later(BOX[m.b]); }
};
const due = () => Object.keys(ST.q).filter(k => QS[k] && ST.q[k].d <= day()).sort((a, b) => ST.q[b].n - ST.q[a].n || (ST.q[a].d < ST.q[b].d ? -1 : 1)).map(k => QS[k]);
/* أيام متتالية أُكملت فيها رحلة اليوم */
const streak = () => { let n = 0, d = now(); if (!(ST.day[day(d)] || {}).go) d.setDate(d.getDate() - 1); while ((ST.day[day(d)] || {}).go) { n++; d.setDate(d.getDate() - 1); } return n; };
/* ---------- المصادر ---------- */
const BOOKS = { buk: 'صحيح البخاري', mus: 'صحيح مسلم', tirmidhi: 'سنن الترمذي', abudawud: 'سنن أبي داود', nasai: 'سنن النسائي', ibnmajah: 'سنن ابن ماجه', hisham: 'السيرة النبوية لابن هشام', saad: 'الطبقات الكبرى لابن سعد', ahmad: 'مسند الإمام أحمد', hakim: 'المستدرك للحاكم', dalail: 'دلائل النبوة للبيهقي', istiab: 'الاستيعاب لابن عبد البر', usd: 'أسد الغابة لابن الأثير', siyar: 'سير أعلام النبلاء للذهبي', zad: 'زاد المعاد لابن القيم', isaba: 'الإصابة لابن حجر', fath: 'فتح الباري لابن حجر', quran: 'القرآن الكريم' };
const src = r => { const [b, n] = r.split(' '); return BOOKS[b] + (n === '/' || !n ? '' : ' ' + (n.includes('/') ? 'ج ' + AR(n.split('/')[0]) + ' ص ' + AR(n.split('/')[1]) : b === 'quran' ? 'سورة ' + AR(n.replace(':', ' آية ')) : AR(n))); };
