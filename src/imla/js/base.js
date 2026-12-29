/* ===== روبو يشرح الإملاء: الأدوات، والحفظ، والحساب =====
   ST ما حُفظ من تقدّم الطفل في هذا الجهاز وحده (KEY). كل ما يُضاف إليه يُضاف إلى clean() أيضًا. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mixUp = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = (a, r = Math.random) => a[r() * a.length | 0];
/* سرعة التجربة الآلية: tools/imla-play.js يجعلها أسرع */
let FAST = 1;
const wait = ms => new Promise(r => setTimeout(r, ms / FAST));
const fnv = t => { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
/* اليوم بتوقيت الجهاز؛ والتجربة تغيّره بـ NOW */
let NOW = null;
const now = () => NOW ? new Date(NOW) : new Date();
const day = (d = now()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const later = (n, from = now()) => { const d = new Date(from); d.setDate(d.getDate() + n); return day(d); };
/* عدد ومعدود: cnt(3, 'كلمة', 'كلمتان', 'كلمات') */
const cnt = (n, a, b, c, d) => n === 0 ? 'لا ' + c : n === 1 ? a + (/ة$/.test(a) ? ' واحدة' : ' واحد') : n === 2 ? b : AR(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? c : d || a);

/* ---------- المحطات والأبواب ---------- */
const LS = {}, DR = {}; DOORS.forEach(d => { DR[d.id] = d; d.st = LESSONS.filter(l => l.t === d.id); }); LESSONS.forEach((l, i) => { LS[l.id] = l; l.i = i; l.no = DR[l.t].st.indexOf(l) + 1; });
/* ما يعود في المراجعة: كلمة بمفتاحها، أو جملة L3، أو جملة ناقصة g3، أو وصل x3 */
LINES.forEach(x => { x.id = 'L' + x.i; }); const ITEM = {}; WORDS.forEach(o => { ITEM[o.id] = { k: 'w', o }; }); LINES.forEach(x => { ITEM[x.id] = { k: 'l', o: x }; }); GAPS.forEach(x => { ITEM[x.id] = { k: 'g', o: x }; }); JOINS.forEach(x => { ITEM[x.id] = { k: 'x', o: x }; });
/* القواعد التي تُحسب فيها النسبة: مفتاحها في say.js يُجمع في واحدة من هذه */
const RULES = [
  ['a3', 'A', 'أصل الألف في الكلمة القصيرة', ['aw', 'ay']], ['aL', 'A', 'الألف في الكلمة الطويلة', ['aL', 'aY']], ['am', 'A', 'كلمات نحفظها بالألف', ['amy', 'ama', 'af']], ['ya', 'A', 'الياء والألف المقصورة', ['yy', 'ya']],
  ['bq', 'B', 'همزة القطع، فوق أم تحت', ['bq', 'ba', 'bi', 'bu']], ['bw', 'B', 'همزة الوصل: ال والأسماء والأمر', ['bw', 'bl', 'bs', 'bo', 'bh']], ['bn', 'B', 'عدّ حروف الفعل', ['b3', 'b4', 'b5', 'b6', 'bd', 'bm', 'bx']],
  ['ct', 'C', 'التاء المربوطة', ['ct', 'cx']], ['cf', 'C', 'التاء المفتوحة', ['cf', 'cv', 'cs']], ['ch', 'C', 'الهاء', ['ch', 'cp']],
  ['dk', 'D', 'الهمزة على نبرة', ['dis', 'dia', 'dui', 'dai', 'dsi', 'dAi', 'dYa']], ['dw', 'D', 'الهمزة على واو', ['dua', 'dus', 'duu', 'dau', 'dsu', 'dAu']], ['da', 'D', 'الهمزة على ألف', ['das', 'daa', 'dsa']], ['dl', 'D', 'الهمزة على السطر', ['dAa', 'dWa']],
];
const RULEOF = {}; RULES.forEach(r => r[3].forEach(k => { RULEOF[k] = r[0]; }));
const ruleOf = o => RULEOF[reason(o).filter(k => k !== 'ev').pop()] || 'a3';

/* ---------- الحفظ ---------- */
const KEY = 'rakan-imla-v1';
const FRESH = () => ({ v: 1, d0: day(), s: {}, q: {}, r: {}, day: {}, g: {}, t: [], bot: {}, dic: 0, seen: {}, at: null, set: { vo: 1, sfx: 1, kb: 0, tash: 1, slow: 0 } });
const clean = x => {
  const n = FRESH(), O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, N = (v, a, b) => typeof v === 'number' && isFinite(v) ? clamp(Math.round(v), a, b) : a, D = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '';
  if (!x || typeof x !== 'object') return n; n.d0 = D(x.d0) || n.d0;
  for (const k in O(x.s)) if (LS[k]) n.s[k] = { st: N(O(x.s[k]).st, 0, 3), p: N(O(x.s[k]).p, 0, 100), n: N(O(x.s[k]).n, 1, 9999), d: D(O(x.s[k]).d) };
  for (const k in O(x.q)) if (ITEM[k]) n.q[k] = { b: N(O(x.q[k]).b, 0, 5), d: D(O(x.q[k]).d) || day(), n: N(O(x.q[k]).n, 0, 99) };
  RULES.forEach(([k]) => { const v = O(O(x.r)[k]); if (v.a) n.r[k] = { a: N(v.a, 0, 1e6), ok: N(v.ok, 0, 1e6) }; });
  for (const k in O(x.day)) if (D(k)) { const o = O(x.day[k]); n.day[k] = { m: N(o.m, 0, 1440), a: N(o.a, 0, 9999), ok: N(o.ok, 0, 9999) }; }
  for (const k in O(x.g)) if (/^[a-z]{2,8}$/.test(k)) n.g[k] = { hi: N(O(x.g[k]).hi, 0, 1e6), n: N(O(x.g[k]).n, 0, 1e5) };
  if (Array.isArray(x.t)) n.t = x.t.slice(-30).map(t => ({ d: D(O(t).d) || day(), s: N(O(t).s, 0, 99), of: N(O(t).of, 1, 99), b: Object.fromEntries('ABCD'.split('').map(k => [k, [N((O(O(t).b)[k] || [])[0], 0, 99), N((O(O(t).b)[k] || [])[1], 0, 99)]])) }));
  for (const k in O(x.bot)) if (/^[a-z]{2,6}$/.test(k)) n.bot[k] = N(x.bot[k], 0, 9);
  n.dic = N(x.dic, 0, 1e6); for (const k in O(x.seen)) if (/^[a-z0-9]{1,14}$/.test(k)) n.seen[k] = 1;
  if (x.at && LS[x.at.st]) n.at = { st: x.at.st, i: N(x.at.i, 0, 99) };
  for (const k in n.set) if (k in O(x.set)) n.set[k] = N(x.set[k], 0, 2);
  return n;
};
let ST = FRESH();
const SV = {
  ok: true, raw: '',
  load() { let j = null; try { this.raw = localStorage.getItem(KEY) || ''; j = this.raw && JSON.parse(this.raw); } catch (e) { this.ok = false; } ST = clean(j); },
  save() { try { const s = JSON.stringify(ST); localStorage.setItem(KEY, s); this.raw = s; this.ok = true; } catch (e) { this.ok = false; } },
  /* نافذة ثانية كتبت بعدنا: خذ ما كتبته، ولا تمحه */
  stale() { let s = ''; try { s = localStorage.getItem(KEY) || ''; } catch (e) { return false; } return !!s && s !== this.raw; },
  code() { return 'IMLA1:' + btoa(unescape(encodeURIComponent(JSON.stringify(ST)))); },
  read(t) { const m = /IMLA1:([A-Za-z0-9+/=]+)/.exec(String(t).replace(/\s+/g, '')); if (!m) return null; try { const x = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return x && x.v === 1 ? clean(x) : null; } catch (e) { return null; } },
};

/* ---------- التقدّم ---------- */
const today = () => ST.day[day()] || (ST.day[day()] = { m: 0, a: 0, ok: 0 });
const stOf = l => (ST.s[l.id] || {}).st || 0, doneL = l => !!ST.s[l.id];
const stars = d => LESSONS.filter(l => !d || l.t === d).reduce((a, l) => a + stOf(l), 0);
const doneOf = d => DR[d].st.filter(doneL).length;
/* المحطة التالية: التي وقف عندها، أو أول محطة لم تُكمل بعد آخر ما أكمله */
const nextL = () => { if (ST.at && LS[ST.at.st]) return LS[ST.at.st]; const last = LESSONS.filter(doneL).sort((a, b) => (ST.s[a.id].d < ST.s[b.id].d ? 1 : ST.s[a.id].d > ST.s[b.id].d ? -1 : b.i - a.i))[0]; const from = last ? DR[last.t].st.find(l => !doneL(l)) : null; return from || LESSONS.find(l => !doneL(l)) || null; };
/* المراجعة: ما أخطأ فيه يعود الآن، ثم بعد ١ و٣ و٧ و١٤ و٣٠ يومًا، ويرجع إلى الأول إذا أخطأ */
const BOX = [0, 1, 3, 7, 14, 30];
const note = (id, ok, rule) => {
  const d = today(); d.a++; if (ok) d.ok++; if (rule) { const r = ST.r[rule] || (ST.r[rule] = { a: 0, ok: 0 }); r.a++; if (ok) r.ok++; }
  if (!id || !ITEM[id]) return; const m = ST.q[id];
  if (!ok) ST.q[id] = { b: 0, d: day(), n: (m ? m.n : 0) + 1 };
  else if (m && m.d <= day()) { m.b++; if (m.b >= BOX.length) delete ST.q[id]; else m.d = later(BOX[m.b]); }
};
const due = () => Object.keys(ST.q).filter(k => ITEM[k] && ST.q[k].d <= day()).sort((a, b) => ST.q[b].n - ST.q[a].n || (ST.q[a].d < ST.q[b].d ? -1 : 1));
/* نسبة الصحيح في قاعدة: null قبل خمس إجابات */
const pct = k => { const r = ST.r[k]; return r && r.a >= 5 ? Math.round(r.ok / r.a * 100) : null; };

/* ---------- كلمات الجمل: لكل كلمة مقصودة سببها ----------
   كلمة الجملة قد تكون بـ«ال» أو بحركة أخرى، فنردّها إلى كلمتها في القوائم، وإلا حسبناها أو أخذناها من هنا. */
const strip = s => s.replace(/^[وفبكل]?ال(?=[\u0621-\u064a]{2})/, '').replace(/^بال/, '');
const SPECIAL = { 'لَيْلَى': ['aL'], 'يَحْيَى': ['aL'], 'اسْمُكَ': ['bs'], 'أَرْنَبِي': ['bq'], 'أُخْتِي': ['bq'], 'أَخِيكَ': ['bq'], 'أَغْلِقِ': ['b4'], 'حَقِيبَتِي': ['cx'], 'مَدْرَسَتُنَا': ['cx'], 'سَيَّارَتَهُ': ['cx'] };
/* مكان الحرف المقصود في كلمة الجملة */
const spotIn = (x, w) => { if (x.st === 'c6') { const L = chop(w); for (let i = L.length - 1; i > 0; i--) if (L[i].c === 'ت') return i; } return spot(x.t, w); };
const poolOf = (w, t) => { const b = bare(w); return WORDS.find(o => o.t === t && o.L !== 'yy' && o.s === b) || WORDS.find(o => o.t === t && o.L !== 'yy' && o.s === strip(b)) || null; };
/* الكلمة المقصودة في جملة كأنها كلمة من القوائم: {w, s, i, c, t, why:[مفاتيح], ref الكلمة الأصل} */
const wordIn = (x, w) => { const i = spotIn(x, w), L = chop(w), r = poolOf(w, x.t), why = SPECIAL[w] || (x.t === 'D' ? (() => { const s = seat(w, i); return ['d' + s.p + s.h]; })() : r ? reason(r) : null); return { w, s: bare(w), i, c: L[i].c, h: L[i].m, t: x.t, why, ref: r, ev: r ? r.ev : '', k: r ? r.k : '', m: '', e: '', L: r ? r.L : '' }; };
/* حروف الباب التي يختار منها */
const OPTS = { A: ['ا', 'ى'], B: ['ا', 'أ', 'إ'], C: ['ت', 'ة', 'ه'], D: ['أ', 'ؤ', 'ئ', 'ء'] };
/* الخطأ الأقرب الذي يكتبه الأطفال مكان الحرف الصحيح */
const WRONG = { A: { 'ا': ['ى'], 'ى': ['ا'], 'ي': ['ى'] }, B: { 'ا': ['أ', 'إ'], 'أ': ['ا', 'إ'], 'إ': ['ا', 'أ'] }, C: { 'ت': ['ة', 'ه'], 'ة': ['ه', 'ت'], 'ه': ['ة', 'ت'] }, D: { 'أ': ['ئ', 'ؤ', 'ء'], 'ؤ': ['أ', 'ئ', 'ء'], 'ئ': ['أ', 'ء', 'ؤ'], 'ء': ['أ', 'ئ', 'ؤ'] } };
/* الكلمة بحرف آخر مكان الحرف المقصود؛ وهمزة الوصل إذا كُتبت قطعًا أخذت مكانها من حركتها */
const swap = (w, i, c) => { const L = chop(w); L[i].c = c; return glue(L); };
