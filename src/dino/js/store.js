/* ===== الحفظ والمراجعة =====
   P كل ما يُحفظ، في rakan-dino-v1 في هذا المتصفح فقط. لكل بيضة (مسألة) درجتان: m للضرب و d للقسمة، من ٠ إلى ٧، وموعد عودة لكل واحدة:
   بعد ١ ثم ٢ و٤ و٨ و١٦ و٣٥ و٧٠ يومًا. الصحيح السريع يصعد درجة (ودرجتين إذا لم يخطئ فيها قط)، والبطيء يصعد حتى الثالثة فقط، والخطأ ينزل درجتين ويعود في اليوم نفسه.
   كل شيء جديد يُحفظ في P يُضاف إلى clean() أيضًا، وإلا لم ينتقل مع الرمز. */
const SKEY = 'rakan-dino-v1', INT = [0, 1, 2, 4, 8, 16, 35, 70];
const NOW = () => (window.__now ? window.__now() : Date.now());
const dayOf = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
const today = () => dayOf(NOW());
const dayText = d => { const t = new Date(d * 864e5 + 432e5); return `${N(t.getUTCDate())} ${['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][t.getUTCMonth()]} ${N(t.getUTCFullYear())}`; };
const FRESH = () => ({
  v: 1, rev: 0, born: today(), nick: '', placed: 0, f: {}, leg: {}, st: {}, fr: 20, own: { hat: [], deco: {}, bg: [2] }, park: { bg: 2, items: [] }, pet: '', hats: {},
  day: null, run: { n: 0, last: 0, best: 0 }, days: {}, best: {}, play: {}, bad: {}, cert: {}, fos: {}, test: [], base: 1500, seen: {},
  set: { west: false, voice: 2, sfx: true, len: 1, timer: true },
});
let P = FRESH();
const SV = {
  stale: false, t: 0,
  load() {
    let raw = null; try { raw = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { }
    P = raw && raw.v ? clean(raw) : FRESH(); this.apply();
  },
  apply() { NUM.west = !!P.set.west; document.body.classList.toggle('west', NUM.west); VO.level = P.set.voice; SFX.on = P.set.sfx; },
  /* نافذة قديمة مفتوحة لا تمحو ما كُتب في نافذة أخرى */
  save() {
    if (this.stale) return;
    try { const o = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (o && o.rev > P.rev) { this.stale = true; if (this.onstale) this.onstale(); return; } P.rev++; localStorage.setItem(SKEY, JSON.stringify(P)); } catch (e) { }
  },
  soon() { clearTimeout(this.t); this.t = setTimeout(() => this.save(), 250); },
  async code() {
    const s = JSON.stringify(P);
    try { const b = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); return 'DINO1:' + b64(new Uint8Array(b)); } catch (e) { return 'DINO0:' + b64(new TextEncoder().encode(s)); }
  },
  async read(code) {
    const m = /DINO([01]):([\w+/=-]+)/.exec(String(code).replace(/\s+/g, '')); if (!m) return null;
    try {
      const u = Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const s = m[1] === '1' ? await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(u);
      const o = JSON.parse(s); return o && o.v ? clean(o) : null;
    } catch (e) { return null; }
  },
};
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8000) s += String.fromCharCode(...u.subarray(i, i + 8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

/* كل ما يأتي من المخزن أو من رمز يمر من هنا */
function clean(o) {
  const F = FRESH(), int = (x, a, b, d = a) => Number.isFinite(+x) ? Math.max(a, Math.min(b, Math.round(+x))) : d, obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, arr = x => Array.isArray(x) ? x : [], t = today();
  const r = { ...F, rev: int(o.rev, 0, 1e9), born: int(o.born, 0, t, t), nick: String(o.nick || '').replace(/[<>&"]/g, '').slice(0, 20), placed: int(o.placed, 0, 2), fr: int(o.fr, 0, 1e6), base: int(o.base, 600, 5000, 1500) };
  for (const k of ALLK) {
    const f = obj(obj(o.f)[k]); if (!f.m) continue; const sk = a => [int(arr(a)[0], 0, 7), int(arr(a)[1], 0, t + 80), int(arr(a)[2], 0, 1e5), int(arr(a)[3], 0, 1e5), int(arr(a)[4], 0, 6e4)];
    r.f[k] = { h: int(f.h, 0, t), m: sk(f.m), d: sk(f.d), w: {} }; for (const [g, n] of Object.entries(obj(f.w)).slice(0, 12)) if (/^[md]\d{1,4}$/.test(g)) r.f[k].w[g] = int(n, 1, 999);
  }
  for (const h of HARD) if (obj(o.leg)[h]) r.leg[h] = int(o.leg[h], 0, t);
  for (const [k, n] of Object.entries(obj(o.st))) if (/^(\d{1,2}|[a-f])\.[1-8]$/.test(k)) r.st[k] = int(n, 1, 3);
  const w = obj(o.own); r.own = { hat: arr(w.hat).filter(h => DINO.HAT_LIST.includes(h)), deco: {}, bg: [...new Set([2, ...arr(w.bg).filter(b => ART.L[b])])] }; for (const [k, n] of Object.entries(obj(w.deco))) if (ART.DECO[k]) r.own.deco[k] = int(n, 0, 9);
  const pk = obj(o.park); r.park = { bg: ART.L[pk.bg] ? pk.bg : 2, items: arr(pk.items).filter(i => i && ART.DECO[i.id]).slice(0, 24).map(i => ({ id: i.id, x: int(i.x, 0, 1000), y: int(i.y, 0, 1000) })) };
  r.pet = r.f[o.pet] && r.f[o.pet].h || r.leg[o.pet] ? o.pet : ''; for (const [k, h] of Object.entries(obj(o.hats))) if (DINO.HAT_LIST.includes(h) && (r.f[k] || r.leg[k])) r.hats[k] = h;
  if (o.day && arr(o.day.s).length) r.day = { d: int(o.day.d, 0, t), s: arr(o.day.s).slice(0, 8).map(x => ({ t: String(x.t || '').replace(/\W/g, ''), a: x.a == null ? '' : String(x.a).replace(/[^\w.]/g, ''), ok: int(x.ok, 0, 2) })), end: int(o.day.end, 0, 1) };
  r.run = { n: int(obj(o.run).n, 0, 9999), last: int(obj(o.run).last, 0, t), best: int(obj(o.run).best, 0, 9999) };
  for (const [d, a] of Object.entries(obj(o.days)).slice(-400)) if (/^\d+$/.test(d)) r.days[d] = [int(arr(a)[0], 0, 1e5), int(arr(a)[1], 0, 1e5), int(arr(a)[2], 0, 1e5)];
  for (const n of ['best', 'play', 'bad', 'cert', 'fos', 'seen']) for (const [k, v] of Object.entries(obj(o[n])).slice(0, 200)) if (/^[\w.-]{1,24}$/.test(k)) r[n][k] = int(v, 0, 1e9);
  r.test = arr(o.test).slice(-12).filter(x => x && x.d).map(x => ({ d: int(x.d, 0, t), ok: int(x.ok, 0, 500), n: int(x.n, 0, 500), s: int(x.s, 0, 99999), k: String(x.k || '').replace(/\W/g, '').slice(0, 8) }));
  const s = obj(o.set); r.set = { west: !!s.west, voice: int(s.voice, 0, 2, 2), sfx: s.sfx !== false, len: int(s.len, 0, 2, 1), timer: s.timer !== false };
  return r;
}

/* ---------- البيض والدرجات ---------- */
const fact = k => P.f[k] || (P.f[k] = { h: 0, m: [0, 0, 0, 0, 0], d: [0, 0, 0, 0, 0], w: {} });
const hatched = k => LEGEND[k] ? !!P.leg[k] : !!(P.f[k] && P.f[k].h);
const herd = () => [...ALLK.filter(hatched), ...HARD.filter(hatched)];
const lev = (k, op) => P.f[k] ? P.f[k][op][0] : 0;
const stageOf = k => { if (LEGEND[k]) return P.leg[k] ? 3 : 0; if (!hatched(k)) return 0; const m = lev(k, 'm'), d = lev(k, 'd'); return m >= 5 && d >= 5 ? 4 : m >= 3 && d >= 3 ? 3 : m + d >= 4 ? 2 : 1; };
const STAGE = ['بيضة', 'صغير', 'ناشئ', 'كبير', 'أسطورة'];
const hungry = (k, op) => hatched(k) && !LEGEND[k] && (op ? P.f[k][op][1] <= today() : P.f[k].m[1] <= today() || P.f[k].d[1] <= today());
const speedOf = ms => ms == null ? 1 : ms <= P.base + 2600 ? 2 : ms <= P.base + 7000 ? 1 : 0;
function mark(k, op, ok, o = {}) {
  if (!P.f[k] && !ALLK.includes(k)) return; const f = fact(k), s = f[op], t = today(), sp = speedOf(o.ms);
  tally(ok);
  if (ok) {
    s[2]++; if (o.ms != null && o.ms < 30000) s[4] = s[4] ? Math.round(s[4] * .7 + o.ms * .3) : Math.round(o.ms);
    if (s[0] === 0 || t >= s[1]) { const up = o.help ? 0 : sp === 2 ? (s[3] === 0 && s[0] > 0 ? 2 : 1) : s[0] < 3 ? 1 : 0; s[0] = Math.min(7, Math.max(1, s[0] + up)); s[1] = t + (up ? INT[s[0]] : Math.max(1, INT[s[0]] >> 1)); }
  } else {
    s[3]++; s[0] = Math.max(0, s[0] - 2); s[1] = t; if (o.given != null) { const g = op + o.given; f.w[g] = (f.w[g] || 0) + 1; }
  }
  SV.soon();
}
/* عدد الأسئلة والصحيح والثواني في كل يوم */
function tally(ok) { const d = P.days[today()] || (P.days[today()] = [0, 0, 0]); d[0]++; if (ok) d[1]++; }
let lastTouch = 0; ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => lastTouch = Date.now(), { capture: true, passive: true }));
setInterval(() => { if (!document.hidden && Date.now() - lastTouch < 120000) { const d = P.days[today()] || (P.days[today()] = [0, 0, 0]); d[2] += 10; SV.soon(); } }, 10000);
function hatch(k) { const f = fact(k); if (f.h) return false; f.h = today(); if (!P.pet) P.pet = k; SV.soon(); return true; }
function coin(n) { P.fr = Math.max(0, P.fr + n); SV.soon(); if (window.onCoin) window.onCoin(n); }
const tableDone = (n, op, L = 3) => factsOf(n).every(k => lev(k, op) >= L);
const tableShare = n => factsOf(n).reduce((s, k) => s + Math.min(5, lev(k, 'm')) + Math.min(5, lev(k, 'd')), 0) / 120;
const starsOf = id => { let n = 0; for (let i = 1; i <= 8; i++) n += P.st[id + '.' + i] || 0; return n; };
function star(id, s, n) { const k = id + '.' + s, was = P.st[k] || 0; if (n > was) { P.st[k] = n; } SV.soon(); return was; }

/* ما يحتاج إلى مراجعة: المستحق أولًا، ثم الأضعف */
function review(n, o = {}) {
  const t = today(), L = [];
  for (const k of (o.pool || ALLK)) if (hatched(k)) for (const op of o.op ? [o.op] : ['m', 'd']) {
    const s = P.f[k][op], late = t - s[1]; if (op === 'd' && !s[2] && !s[3] && !P.seen.div && !o.op) continue;
    let w = late >= 0 ? 40 + Math.min(20, late * 2) : 0; w += (7 - s[0]) * 3 + Math.min(12, s[3] * 3) + (s[4] > P.base + 5000 ? 5 : 0) + Math.random() * 6; L.push([w, k, op, late >= 0]);
  }
  L.sort((x, y) => y[0] - x[0]); const out = [], used = new Set();
  for (const x of L) { if (out.length >= n) break; if (used.has(x[1])) continue; if (o.due && !x[3]) continue; used.add(x[1]); out.push({ k: x[1], op: x[2] }); }
  return out;
}
const dueCount = () => ALLK.filter(k => hungry(k)).length;
