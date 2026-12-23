/* ===== نداء المهمة: الأساس المشترك بين صفحة الجوال وصفحة الآيباد وعامل الخدمة sw.js =====
   يُدرَج هذا الملف في الثلاثة عند البناء (python3 src/build.py mission).

   كيف تصل المهمة: الجوال يرسل رسالة مشفّرة إلى خدمات الإيصال كلها معًا (SRVS)، والآيباد يستمع إليها كلها ويأخذ أول نسخة تصل،
   فلا يتوقف البرنامج إذا توقفت واحدة منها. هذا والصفحة مفتوحة (listen). أما والبرنامج مغلق فتوقظه خدمة البيت وحدها (HOME) بتنبيه من
   نظام الآيباد (pushOn ثم حدث push في sw.js)، ولو كان عنوانها فارغًا لم يرنّ الآيباد إلا والبرنامج مفتوح، وتقول الشاشات ذلك.
   رمز الربط (١٢ رقمًا) يصنع المفتاح وأسماء القنوات، فلا تقرأ الخدمة شيئًا من المهمة: لا النص ولا الصورة ولا الصوت.

   القنوات:  a إلى الآيباد (تنبّهه)  ·  b إلى الجوال: بدأ وأنهى (تنبّهه)  ·  q بين الجهازين بلا تنبيه: وصل، أنا هنا
             r تذكير الآيباد لنفسه حتى يردّ الطفل  ·  m ملفات الصورة والصوت (تُحذف من الخدمة بعد ٣ ساعات) */
// خدمة البيت (src/mission/relay/worker.js في Cloudflare، حساب الأم المجاني)، تعمل منذ ٢٣ ديسمبر ٢٠٢٦. ومنذ الإصدار ٥ تعرض البرنامج كله أيضًا،
// فهو في عنوانين: عنوانها، ونسخة GitHub Pages، ويصل جهاز في أحدهما إلى جهاز في الآخر إذا كان الرمز نفسه. ولا تقبل الخدمة صفحة من موقع ثالث، فلا
// نطرقها منه، كملف مفتوح من الجهاز. وإذا فُرّغ عنوانها عاد البرنامج يعمل وهو مفتوح فقط
const CLOUD = 'https://nida.almuhimma.workers.dev';
const HOME = [CLOUD, 'https://kprpwd2wgn-ops.github.io'].includes(self.location.origin) ? CLOUD : '';
// خدمتان عامتان مجانيتان من نوع ntfy، بلا حساب، تقبلان الإرسال من صفحات الويب وليس فيهما تنبيهات ويب (فُحصتا يوم ٢٢ ديسمبر ٢٠٢٦).
// أما ntfy.sh فترفض منذ ١٦ ديسمبر ٢٠٢٦ كل إرسال من صفحة في موقع آخر، فلا تُستعمل ولا يُلتف على رفضها
const PUBLIC = ['https://ntfy.adminforge.de', 'https://ntfy.hostux.net'];
// للتجربة: خدمتان محليتان على منفذ الصفحة + ١٠٠٠ و+ ١٥٠٠ (وإذا كانت الصفحة من خدمة البيت المحلية نفسها، ومنفذها فوق ٩٠٠٠، فهي الأولى)،
// والأولى فيها تنبيهات إلا إذا كان منفذها فرديًا
const LOCAL = /^(127\.0\.0\.1|localhost)$/.test(self.location.hostname), PORT = +self.location.port + (self.location.port < 9000 ? 1000 : 0);
const SRVS = LOCAL ? [PORT, PORT + 500].map(n => 'http://127.0.0.1:' + n) : [HOME, ...PUBLIC].filter(Boolean);
const WAKE = LOCAL ? (PORT % 2 ? '' : SRVS[0]) : HOME;

const AR = '٠١٢٣٤٥٦٧٨٩';
const D = s => String(s).replace(/[0-9]/g, d => AR[d]);
const undigit = s => String(s).replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
const clip = (s, n) => { const a = Array.from(String(s || '').trim()); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join(''); };

/* ---------- الحفظ في الجهاز (IndexedDB: تصل إليه الصفحة وعامل الخدمة معًا) ---------- */
const DB = {
  p: null,
  open() {
    if (!this.p) this.p = new Promise((ok, no) => {
      const r = indexedDB.open('nida-almuhimma', 1);
      r.onupgradeneeded = () => ['kv', 'calls', 'media', 'saved'].forEach(n => { if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); });
      r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); this.p = null; }; d.onclose = () => { this.p = null; }; ok(d); };
      r.onerror = () => { this.p = null; no(r.error); };
    });
    return this.p;
  },
  // الآيفون يقطع الاتصال بالمخزن أحيانًا بعد إخفاء البرنامج، فنفتحه من جديد ونعيد المحاولة مرة
  async tx(store, mode, fn) {
    for (let i = 0; ; i++) {
      try {
        const d = await this.open();
        return await new Promise((ok, no) => {
          const t = d.transaction(store, mode); let out;
          t.oncomplete = () => ok(out); t.onerror = () => no(t.error); t.onabort = () => no(t.error || new Error('aborted'));
          fn(t.objectStore(store), v => { out = v; });
        });
      } catch (e) { this.p = null; if (i) throw e; await sleep(60); }
    }
  },
  get(s, k) { return this.tx(s, 'readonly', (o, ret) => { const r = o.get(k); r.onsuccess = () => ret(r.result); }); },
  put(s, k, v) { return this.tx(s, 'readwrite', o => { o.put(v, k); }); },
  del(s, k) { return this.tx(s, 'readwrite', o => { o.delete(k); }); },
  all(s) { return this.tx(s, 'readonly', (o, ret) => { const r = o.getAll(); r.onsuccess = () => ret(r.result); }); },
  // قراءة ثم تعديل في خطوة واحدة لا تتداخل: fn تأخذ القيمة القديمة وتعيد الجديدة (أو undefined فلا يتغير شيء)
  change(s, k, fn) {
    return this.tx(s, 'readwrite', (o, ret) => {
      const r = o.get(k);
      r.onsuccess = () => { const v = fn(r.result); if (v === undefined) ret(r.result); else { o.put(v, k); ret(v); } };
    });
  },
};
const kv = (k, v) => v === undefined ? DB.get('kv', k) : DB.put('kv', k, v);

/* ---------- الرمز والتشفير ---------- */
const TE = new TextEncoder(), TD = new TextDecoder();
const b64u = a => { let s = ''; for (const b of new Uint8Array(a)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hex = a => Array.from(new Uint8Array(a), b => b.toString(16).padStart(2, '0')).join('');
const newCode = () => { let s = ''; while (s.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 250 && s.length < 12) s += b % 10; return s; };

async function makeCfg(role, code) {
  const base = await crypto.subtle.importKey('raw', TE.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: TE.encode('nida-almuhimma.v1'), iterations: 310000 }, base, 512));
  const t = {};
  for (const c of 'abqrm') t[c] = 'nm' + hex(await crypto.subtle.digest('SHA-256', new Uint8Array([...bits.slice(32), ...TE.encode(c)]))).slice(0, 32);
  return { v: 1, role, code, key: bits.slice(0, 32), t, at: Date.now() };
}
const KEYS = {};
async function keyOf(cfg) { return KEYS[cfg.code] || (KEYS[cfg.code] = await crypto.subtle.importKey('raw', cfg.key, 'AES-GCM', false, ['encrypt', 'decrypt'])); }
async function lock(cfg, bytes, ch) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: TE.encode(ch) }, await keyOf(cfg), bytes));
  const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out;
}
async function unlock(cfg, bytes, ch) {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: TE.encode(ch) }, await keyOf(cfg), bytes.slice(12)));
}
const seal = async (cfg, ch, o) => b64u(await lock(cfg, TE.encode(JSON.stringify(o)), ch));
const unseal = async (cfg, ch, s) => { try { return JSON.parse(TD.decode(await unlock(cfg, unb64u(s), ch))); } catch (e) { return null; } };

/* ---------- الشبكة ---------- */
// code: رقم HTTP (وصفر إذا انقطع الاتصال)، وwhy: رقم ntfy للسبب: 42901 طلبات كثيرة في لحظة، و42908 انتهى حد اليوم من الرسائل
class NetError extends Error { constructor(code, msg, why) { super(msg || 'http ' + code + (why ? ' / ' + why : '')); this.code = code; this.why = why || 0; } }
const busy = e => e.why === 42901, refused = e => e.code >= 400 && e.code < 500 && e.code !== 408 && !busy(e);
async function http(url, opt = {}, ms = 20000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { ...opt, signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new NetError(r.status, '', await r.json().then(j => j.code, () => 0));
    return { json: await (opt.bin ? null : r.json().catch(() => null)), bin: opt.bin ? await r.arrayBuffer() : null };
  } catch (e) { throw e instanceof NetError ? e : new NetError(0, e && e.message); } finally { clearTimeout(t); }
}
// يعيد المحاولة إذا انقطع الاتصال، أو كانت الخدمة مشغولة (تسمح بـ ٦٠ طلبًا دفعة ثم بواحد كل ٥ ثوانٍ)، ولا يعيدها إذا رفضت الطلب (٤٠٠ وما فوقها)
async function retry(fn, n = 3) {
  for (let i = 1; ; i++) try { return await fn(); } catch (e) { if (i >= n || refused(e)) throw e; await sleep(busy(e) ? 5200 * i : 600 * i * i); }
}
// الطلب نفسه إلى كل الخدمات معًا: ينجح إذا قبلته واحدة
const any = a => Promise.any(a).catch(e => { throw e.errors.find(x => !refused(x)) || e.errors[0]; });
const query = q => { const s = new URLSearchParams({ firebase: 'no', ...q }); return '?' + s; };
// رسالة مشفّرة إلى قناة. الحد: تنبيه الآيباد لا يحمل أكثر من ٤ كيلوبايت، والرسالة الأكبر تُسقط اشتراكه، فلا نتجاوز ٢٦٠٠ حرف
// k رقم الرسالة: تصل من كل خدمة نسخة، فيأخذ المستمع الأولى ويترك الباقي. to: الخدمات التي يُرسل إليها
async function send(cfg, ch, o, q = {}, to = SRVS) {
  const body = await seal(cfg, ch, { ...o, k: newId() });
  if (body.length > 2600) throw new NetError(413, 'message too long');
  return (await retry(() => any(to.map(s => http(s + '/' + cfg.t[ch] + query(q), { method: 'POST', body }))))).json;
}

// خبر لا يجوز أن يضيع (وصل، بدأ، أنهى): إذا فشل إرساله يُحفظ في الجهاز، وترسله flushOut بالترتيب حين يعود الاتصال
async function post(cfg, ch, o) {
  try { await send(cfg, ch, o); return true; } catch (e) { await DB.change('kv', 'outbox', q => [...(q || []), { ch, o }].slice(-60)).catch(() => {}); return false; }
}
let flushing = false;
async function flushOut(cfg) {
  if (flushing) return; flushing = true;
  try { for (let q; (q = await kv('outbox')) && q.length;) { await send(cfg, q[0].ch, q[0].o); await DB.change('kv', 'outbox', v => (v || []).slice(1)); } } catch (e) {} finally { flushing = false; }
}

/* ---------- الصورة والصوت: ملف واحد مشفّر ---------- */
async function packMedia(cfg, { img, aud }) {
  const h = TE.encode(JSON.stringify({ i: img && { t: img.t, n: img.b.byteLength }, a: aud && { t: aud.t, n: aud.b.byteLength, d: aud.d, g: aud.g, r: aud.r } }));
  const out = new Uint8Array(4 + h.length + (img ? img.b.byteLength : 0) + (aud ? aud.b.byteLength : 0));
  new DataView(out.buffer).setUint32(0, h.length); out.set(h, 4); let p = 4 + h.length;
  if (img) { out.set(new Uint8Array(img.b), p); p += img.b.byteLength; }
  if (aud) out.set(new Uint8Array(aud.b), p);
  return lock(cfg, out, 'm');
}
async function unpackMedia(cfg, buf) {
  const b = await unlock(cfg, new Uint8Array(buf), 'm'), n = new DataView(b.buffer).getUint32(0), h = JSON.parse(TD.decode(b.slice(4, 4 + n)));
  let p = 4 + n; const o = {};
  if (h.i) { o.img = { t: h.i.t, b: b.slice(p, p + h.i.n).buffer }; p += h.i.n; }
  if (h.a) o.aud = { t: h.a.t, d: h.a.d, g: h.a.g, r: h.a.r, b: b.slice(p, p + h.a.n).buffer };
  return o;
}
async function upload(cfg, media) {
  const body = await packMedia(cfg, media);
  // الملف كبير، فيُرسل إلى خدمة واحدة: الأولى، وإذا لم تقبله فالتي بعدها
  return retry(async () => {
    let err;
    for (const s of SRVS) try { const { json } = await http(s + '/' + cfg.t.m + query({ f: 'm.bin' }), { method: 'POST', body }, 60000); if (json && json.attachment && json.attachment.url) return json.attachment.url; } catch (e) { err = e; }
    throw err || new NetError(500, 'no attachment');
  }, 2);
}

/* ---------- الاستماع المباشر والصفحة مفتوحة ----------
   onMsg(رسالة مفكوكة, القناة, وقتها عند الخدمة). ما فات والصفحة مغلقة يأتي أولًا (تحفظه الخدمة ١٢ ساعة).
   اتصال بكل خدمة، والحالة «on» ما دام واحد منها يعمل. */
function listen(cfg, chans, onMsg, onState) {
  const byTopic = Object.fromEntries([...chans].map(c => [cfg.t[c], c])), seen = new Set(); let off = false, state = null;
  const say = () => { const s = taps.some(t => t.on) ? 'on' : 'off'; if (s !== state) { state = s; onState && onState(s); } };
  const tap = srv => {
    let es = null, dog = 0, again = 0, wait = 1000, gen = 0, skew = 0; const key = 'since:' + chans + '@' + srv, me = { on: false, connect, drop };
    const alive = () => { clearTimeout(dog); dog = setTimeout(connect, 140000); };
    function drop() { clearTimeout(dog); clearTimeout(again); wait = 1000; if (es) { es.close(); es = null; } me.on = false; }
    async function connect() {
      if (off) return; clearTimeout(dog); clearTimeout(again); if (es) { es.close(); es = null; } const g = ++gen;
      const since = await kv(key).catch(() => null);
      if (off || g !== gen) return;
      const s = es = new EventSource(srv + '/' + [...chans].map(c => cfg.t[c]).join(',') + '/sse?since=' + (since || 'all'));
      alive();
      s.onopen = () => { if (s !== es) return; wait = 1000; me.on = true; say(); alive(); };
      // ساعة الجهاز قد تكون خاطئة (طفل غيّرها مثلًا): نقيس فرقها عن ساعة الخدمة، ونحسب وقت كل رسالة بساعة الجهاز
      s.addEventListener('open', e => { try { const d = Date.now() - JSON.parse(e.data).time * 1000; skew = Math.abs(d) > 90000 ? d : 0; kv('skew', skew).catch(() => {}); } catch (x) {} });
      s.addEventListener('keepalive', alive);
      s.onerror = () => { if (s !== es) return; s.close(); es = null; clearTimeout(dog); me.on = false; say(); again = setTimeout(connect, wait); wait = Math.min(wait * 2, 30000); };
      s.onmessage = async e => {
        alive(); let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.event !== 'message') return;
        const ch = byTopic[m.topic], o = ch && await unseal(cfg, ch, m.message), id = o && (o.k || m.id);
        if (o && !seen.has(id)) { seen.add(id); try { await onMsg(o, ch, m.time * 1000 + skew); } catch (x) { console.warn('message', x); } }
        if (m.expires) kv(key, m.id).catch(() => {});
      };
    }
    return me;
  };
  const taps = SRVS.map(tap), all = f => taps.forEach(t => t[f]());
  const wake = () => { if (!document.hidden) all('connect'); else { all('drop'); say(); } };
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('offline', () => { taps.forEach(t => { t.on = false; }); say(); });
  all('connect');
  return { stop() { off = true; all('drop'); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); }, get state() { return state; } };
}
// ينسى مواضع الاستماع كلها (عند ربط جديد أو فكّ الربط)
const forgetSince = () => DB.tx('kv', 'readwrite', o => { const r = o.getAllKeys(); r.onsuccess = () => r.result.filter(k => String(k).startsWith('since:')).forEach(k => o.delete(k)); });

/* ---------- التنبيهات والبرنامج مغلق (Web Push) ----------
   الآيباد والآيفون يسمحان بها لبرنامج مضاف إلى الشاشة الرئيسية فقط، من الإصدار 16.4. وتحتاج إلى خدمة البيت (WAKE). */
const swReg = () => navigator.serviceWorker ? Promise.race([navigator.serviceWorker.ready, sleep(8000).then(() => null)]) : Promise.resolve(null);
function pushState() {
  if (!WAKE) return 'off';                                 // لا توجد خدمة توقظ الجهاز: يعمل البرنامج وهو مفتوح فقط
  if (!('serviceWorker' in navigator) || !('PushManager' in self) || !('Notification' in self)) return 'none';
  return Notification.permission === 'granted' ? 'granted' : Notification.permission === 'denied' ? 'denied' : 'ask';
}
const subJSON = s => { const j = s.toJSON(); return { endpoint: j.endpoint, auth: j.keys.auth, p256dh: j.keys.p256dh }; };
// يخبر الخدمة أي القنوات تنبّه هذا الجهاز. تعمل من الصفحة ومن عامل الخدمة
async function pushTopics(cfg, chans) {
  const sub = await kv('sub'); if (!sub || !WAKE) return false;
  await retry(() => http(WAKE + '/v1/webpush', { method: 'POST', body: JSON.stringify({ ...sub, topics: [...chans].map(c => cfg.t[c]) }) }), 2);
  await kv('subOn', { at: Date.now(), chans }); return true;
}
// بعد إذن التنبيهات: يشترك عند Apple أو Google بمفتاح الخدمة ثم يسجّل نفسه عندها. يُستدعى عند كل فتح، فالخدمة تنسى من غاب ٦٠ يومًا
async function pushOn(cfg, chans) {
  if (pushState() !== 'granted') return false;
  const reg = await swReg(); if (!reg) return false;
  const { json } = await retry(() => http(WAKE + '/v1/config'), 2), pub = json && json.web_push_public_key;
  if (!pub) throw new NetError(500, 'no push key');
  let sub = await reg.pushManager.getSubscription();
  if (sub && (await kv('subKey')) !== pub) { await sub.unsubscribe().catch(() => {}); sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(pub) });
  await kv('subKey', pub); await kv('sub', subJSON(sub));
  return pushTopics(cfg, chans);
}

/* ---------- المهمات في الآيباد ---------- */
const FRESH = 15 * 60000;                                  // مهمة أقدم من هذا تُعرض ولا ترنّ
const isLive = c => !!c && !c.seen && !c.start && !c.stop && Date.now() - c.at < FRESH;
// يحفظ مهمة وصلت (من الصفحة أو من التنبيه، أيهما أسبق) ويخبر الجوال أنها وصلت. يعيد true إذا كانت جديدة
async function takeCall(cfg, o, at) {
  let fresh = false;
  await DB.change('calls', o.id, c => { if (c) return undefined; fresh = true; return { id: o.id, at: at || Date.now(), x: o.x || '', e: o.e || '', rv: o.rv || '', snd: o.snd || 'rattle', rep: o.rep ? 1 : 0, url: o.u || '', img: o.i ? 1 : 0, aud: o.a || 0, test: o.test || 0 }; });
  if (fresh && o.re) await DB.change('calls', o.re, c => c && !c.start && !c.done && !c.stop ? { ...c, stop: Date.now() } : undefined);
  if (fresh) await post(cfg, 'q', { t: 'got', id: o.id, at: Date.now() });
  return fresh;
}
// الأم ألغت النداء: لا يرنّ بعد الآن. يعيد المهمة إن كانت موجودة
async function stopCall(cfg, id) { const c = await DB.change('calls', id, c => c && !c.stop && !c.done ? { ...c, stop: Date.now() } : undefined); stopReminders(cfg); return c; }
const MEDIA = {};                                          // تنزيلات جارية، حتى لا ينزل الملف مرتين
function getMedia(cfg, id) {
  return MEDIA[id] || (MEDIA[id] = (async () => {
    const have = await DB.get('media', id); if (have) return have;
    const c = await DB.get('calls', id); if (!c || !c.url) return null;
    const { bin } = await retry(() => http(c.url, { bin: true }, 45000), 4), m = await unpackMedia(cfg, bin);
    await DB.put('media', id, m); return m;
  })().finally(() => { delete MEDIA[id]; }));
}
// التذكير حتى يردّ: الآيباد يطلب من الخدمة أن تنبّهه بعد دقيقة، ثم دقيقتين، ثم ثلاث، ثم خمس. إذا ردّ ألغى سماع قناة r فلا يصله شيء
const AGAIN = [60, 120, 180, 300];
async function remindLater(cfg, c, n) {
  if (n >= AGAIN.length || !WAKE) return;
  await pushTopics(cfg, 'ar');
  await send(cfg, 'r', { t: 'again', id: c.id, n: n + 1, x: clip(c.x, 120), e: c.e }, { delay: AGAIN[n] + 's' }, [WAKE]);
}
const stopReminders = cfg => kv('subOn').then(s => s && s.chans !== 'a' ? pushTopics(cfg, 'a') : null).catch(() => {});

/* ---------- الوقت بالعربي ---------- */
const clock = (t, sec) => { const d = new Date(t), h = d.getHours(); return D((h % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0')) + (sec === 0 ? '' : h < 12 ? ' ص' : ' م'); };
const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const dayOf = t => { const d = new Date(t); return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); };
const minutes = n => n < 1 ? 'أقل من دقيقة' : n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتين' : n <= 10 ? D(n) + ' دقائق' : D(n) + ' دقيقة';
function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'الآن'; if (m < 60) return 'قبل ' + minutes(m);
  return dayOf(t) === dayOf(Date.now()) ? 'اليوم ' + clock(t) : dayOf(t) === dayOf(Date.now() - 864e5) ? 'أمس ' + clock(t) : D(new Date(t).getDate()) + ' ' + MONTHS[new Date(t).getMonth()];
}
// ينظف القديم: يبقي آخر ٤٠ مهمة، ولا يبقي شيئًا أقدم من أسبوعين
async function tidy() {
  const a = (await DB.all('calls')).sort((x, y) => y.at - x.at);
  for (const [i, c] of a.entries()) if (i >= 40 || Date.now() - c.at > 14 * 864e5) { await DB.del('calls', c.id); await DB.del('media', c.id); }
}

/* عامل الخدمة: يستيقظ حين يصل تنبيه والبرنامج مغلق، ويحفظ ملفات البرنامج ليفتح بسرعة.
   يُبنى إلى mission/sw.js مع core.js في أوله (python3 src/build.py mission). */
const SHELL = 'nida-e0fda53ae1', FILES = ['./index.html','./ipad.html','./app.webmanifest','./ipad.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./voices/baba.mp3','./voices/bag.mp3','./voices/bath.mp3','./voices/class.mp3','./voices/dress.mp3','./voices/food.mp3','./voices/help.mp3','./voices/homework.mp3','./voices/mama.mp3','./voices/now.mp3','./voices/out.mp3','./voices/plants.mp3','./voices/play.mp3','./voices/pray.mp3','./voices/quran.mp3','./voices/read.mp3','./voices/review.mp3','./voices/room.mp3','./voices/screen.mp3','./voices/sleep.mp3','./voices/sport.mp3','./voices/teeth.mp3','./voices/test.mp3','./voices/toys.mp3','./voices/wake.mp3','./voices/water.mp3'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(SHELL);
  await Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).then(r => r.ok && c.put(f, r)).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('nida-') && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));
// الصفحات من الشبكة أولًا (حتى يصل التحديث)، ومن المحفوظ إذا تأخرت الشبكة ثانيتين ونصفًا أو ردّت بخطأ. وبقية الملفات من المحفوظ أولًا.
// ولا يلمس العامل إلا ملفات البرنامج: في كلاودفلير تمرّ رسائل الساعي بالعنوان نفسه
const ROOT = new URL('./', location).pathname, MINE = new Set(FILES.map(f => new URL(f, location).pathname));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), p = u.pathname === ROOT ? ROOT + 'index.html' : u.pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin || !MINE.has(p)) return;
  e.respondWith((async () => {
    const page = e.request.mode === 'navigate', c = await caches.open(SHELL), old = await c.match(p);
    if (!page && old) return old;
    const net = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(p, r.clone()); return r; });
    if (!old) return net;
    return Promise.race([net.then(r => r.ok ? r : old, () => old), sleep(2500).then(() => old)]);
  })());
});

/* ---------- التنبيه ---------- */
const note = (title, body, o = {}) => self.registration.showNotification(title, { body, lang: 'ar', dir: 'rtl', icon: './icon-192.png', badge: './icon-192.png', ...o });
async function closeNotes(id) { for (const n of await self.registration.getNotifications()) if (!id || (n.data && n.data.id === id)) n.close(); }
const pages = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });
const tell = async m => { for (const c of await pages()) c.postMessage(m); };
// هل صفحة الآيباد مفتوحة الآن وصوتها يعمل؟ عندها ترنّ هي، ويبقى التنبيه صامتًا حتى لا يتداخل الصوتان
async function pageRings() {
  const live = await kv('live').catch(() => 0);
  return !!live && Date.now() - live < 45000 && (await pages()).some(c => c.visibilityState === 'visible');
}
const callTitle = o => o.test ? '🔔 تجربة: النداء يعمل' : '🔔 بدأت المهمة الآن!';
const callBody = o => (o.e ? o.e + ' ' : '') + (o.x || (o.a ? 'رسالة صوتية من القيادة' : 'افتح لترى المهمة')) + (o.i || o.a ? '\n' + (o.i && o.a ? 'اضغط لترى الصورة وتسمع الرسالة' : o.i ? 'اضغط لترى الصورة' : 'اضغط لتسمع الرسالة') : '');
const showCall = (o, more) => note(callTitle(o), callBody(o), { tag: o.id + '-' + (more && more.n || 0), data: { id: o.id }, ...more, n: undefined });

async function onCall(cfg, o, at) {
  const rings = await pageRings();
  await showCall(o, { silent: rings });                    // أول شيء دائمًا: آبل تلغي الاشتراك إذا وصل تنبيه ولم يظهر
  const c = await DB.get('calls', o.id).catch(() => null);
  if (c && (c.seen || c.start || c.stop)) return closeNotes(o.id);
  await takeCall(cfg, o, at).catch(() => {});
  await tell({ t: 'call', id: o.id });
  if (self.navigator.setAppBadge) self.navigator.setAppBadge(1).catch(() => {});
  const mine = await DB.get('calls', o.id);
  await Promise.all([
    getMedia(cfg, o.id).catch(() => {}),
    !rings && o.rep ? remindLater(cfg, mine, 0).catch(() => {}) : 0,
    !rings && !o.test ? ringTwice(o) : 0,
  ]);
}
// يرنّ التنبيه ثلاث مرات في سبع ثوانٍ ما دام الطفل لم يفتح المهمة. (نظام الآيباد يوقف عامل الخدمة بعد نحو ١٠ ثوانٍ من وصول التنبيه)
async function ringTwice(o) {
  for (let n = 1; n <= 2; n++) {
    await sleep(3500);
    const c = await DB.get('calls', o.id); if (!isLive(c) || await pageRings()) return;
    await closeNotes(o.id); await showCall(o, { n });
  }
}
async function onAgain(cfg, o) {
  const c = await DB.get('calls', o.id).catch(() => null), late = c && (c.seen || c.start || c.stop), rings = await pageRings();
  await closeNotes(o.id);
  await note('⏰ المهمة ما زالت بانتظارك', (o.e ? o.e + ' ' : '') + (o.x || 'افتح لترى المهمة'), { tag: o.id + '-r' + o.n, data: { id: o.id }, silent: !!(late || rings) });
  if (late) return closeNotes(o.id);
  await remindLater(cfg, o, o.n);
}
// الأم ألغت النداء: تنبيه صامت مكان القديم
async function onStop(cfg, o) {
  const c = await DB.get('calls', o.id).catch(() => null); await closeNotes(o.id);
  await note('أُلغيت المهمة', c ? (c.e ? c.e + ' ' : '') + c.x : 'لا تحتاج إلى فعل شيء', { tag: o.id + '-x', data: { id: '' }, silent: true });
  await stopCall(cfg, o.id).catch(() => {}); if (self.navigator.clearAppBadge) self.navigator.clearAppBadge().catch(() => {}); await tell({ t: 'stop', id: o.id });
}
// في الجوال: الطفل بدأ أو أنهى
async function onReply(o) {
  const done = o.t === 'done';
  await note(done ? '✅ أنهى المهمة' : '🚀 بدأ المهمة', (o.e ? o.e + ' ' : '') + (o.x || '') + (done && o.dur ? '، خلال ' + minutes(Math.round(o.dur / 60000)) : ''), { tag: o.id + '-' + o.t, data: { id: o.id }, silent: (await pages()).some(c => c.visibilityState === 'visible') });
  await DB.change('calls', o.id, c => c && !c[o.t] ? { ...c, [o.t]: o.at, dur: o.dur || c.dur } : undefined);
  await tell({ t: 'reply', id: o.id });
}
self.addEventListener('push', e => e.waitUntil((async () => {
  let p = null; try { p = e.data.json(); } catch (x) {}
  const cfg = await kv('cfg').catch(() => null), m = p && p.message;
  if (p && p.event === 'subscription_expiring') return note('افتح «نداء المهمة» مرة', 'حتى تبقى النداءات تصل إلى هذا الجهاز');
  const ch = cfg && m && Object.keys(cfg.t).find(c => cfg.t[c] === m.topic), o = ch && m.event === 'message' ? await unseal(cfg, ch, m.message) : null;
  if (o && o.t === 'go') return onCall(cfg, o, m.time * 1000 + (await kv('skew').catch(() => 0) || 0));
  if (o && o.t === 'stop') return onStop(cfg, o);
  if (o && o.t === 'again') return onAgain(cfg, o);
  if (o && (o.t === 'start' || o.t === 'done')) return onReply(o);
  return note('🔔 نداء المهمة', 'افتح البرنامج لترى الجديد');
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = (e.notification.data || {}).id || '';
  e.waitUntil((async () => {
    const cfg = await kv('cfg').catch(() => null), url = new URL(cfg && cfg.role === 'ipad' ? './ipad.html' : './', location).href;
    for (const c of await pages()) if (c.url.split(/[?#]/)[0].replace(/index\.html$/, '') === url) { c.postMessage({ t: 'open', id }); try { await c.focus(); return; } catch (x) {} }
    await kv('openId', id ? { id, at: Date.now() } : null);
    await self.clients.openWindow(url);
  })());
});
// أحيانًا يبدّل النظام عنوان الاشتراك: نسجّل الجديد عند الخدمة حتى لا تضيع النداءات
self.addEventListener('pushsubscriptionchange', e => e.waitUntil((async () => {
  const cfg = await kv('cfg'), pub = await kv('subKey'), pm = self.registration.pushManager; if (!cfg || !pub) return;
  const sub = await pm.getSubscription() || await pm.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(pub) });
  await kv('sub', subJSON(sub)); await pushTopics(cfg, cfg.role === 'ipad' ? 'a' : 'b');
})().catch(() => {})));
