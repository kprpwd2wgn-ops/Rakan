/* ===== ساعي «نداء المهمة» =====
   خدمة إيصال صغيرة تخص هذا البيت وحده، تعمل في Cloudflare Workers المجانية. كُتبت يوم ٢٢ ديسمبر ٢٠٢٦، لأن ntfy.sh أوقفت
   يوم ١٦ ديسمبر استقبال الرسائل من صفحات المواقع الأخرى، ونصحت من عنده صفحة ويب بأن تكون له خدمته الخاصة.

   تفهم طلبات ntfy التي يرسلها core.js، ولا شيء غيرها، فتعمل الصفحتان معها ومع أي خادم ntfy بلا تغيير:
     POST /<قناة>               رسالة، أو ملف مع ?f=اسم · ?delay=60s تؤجلها · ?cache=no لا تُحفظ
     GET  /<قناة,قناة>/sse      استماع مباشر · ?since=all أو رقم آخر رسالة وصلت
     GET  /file/<اسم>           ملف الصورة والصوت
     GET  /v1/config            مفتاح تنبيهات الويب
     POST /v1/webpush           أي القنوات تنبّه هذا الجهاز وهو مغلق
   لا تقرأ الخدمة شيئًا: كل ما يصلها شُفّر في الجهازين برمز الربط. ولا يوجد سرّ يُضبط باليد: تصنع مفتاح التنبيهات أول مرة وتحفظه عندها. */
import { DurableObject } from 'cloudflare:workers';

const PAGES = ['https://kprpwd2wgn-ops.github.io'];        // الصفحات المسموح لها، ولا تُقبل صفحة من موقع آخر
const KEEP = 12 * 3600;                                    // تبقى الرسالة والملف ١٢ ساعة ثم يُمسحان
const TEXT = 4096, FILE = 2 * 1048576, PART = 1048576;     // أكبر رسالة، وأكبر ملف، وحجم القطعة في المخزن
const BURST = 120, PER_SEC = 2;                            // طلبات الجهاز الواحد: ١٢٠ دفعة ثم اثنان في الثانية
const MSGS = 2000, PARTS = 300, LATER = 500;                // أكثر ما يُحفظ معًا: الرسائل، وقطع الملفات (نحو ٣٠٠ ميغابايت)، والمؤجَّلات
const TOPIC = /^nm[0-9a-f]{32}$/;
// عناوين التنبيهات المعروفة فقط، حتى لا يستعمل أحد الخدمة ليرسل إلى مواقع أخرى
const PUSH = /^https:\/\/(([\w-]+\.)*push\.apple\.com|fcm\.googleapis\.com|jmt17\.google\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*notify\.windows\.com)\//;

const TE = new TextEncoder(), sleep = ms => new Promise(r => setTimeout(r, ms)), now = () => Math.floor(Date.now() / 1000);
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => ABC[b % 62]).join('');
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { out.set(x, p); p += x.length; } return out; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const no = (http, code, error) => json({ code, http, error }, http);

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '', ours = PAGES.includes(o) || (!!env.LOCAL && /^http:\/\/127\.0\.0\.1:\d+$/.test(o));
    if (!o && new URL(req.url).pathname === '/') return new Response('ساعي «نداء المهمة» يعمل ✅', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (!ours) return no(403, 40301, 'this relay serves one page only');
    const cors = { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': '*', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let r;
    try { r = await env.POSTMAN.get(env.POSTMAN.idFromName('home'), { locationHint: 'me' }).fetch(req); } catch (e) { console.log('postman', e && e.message); r = no(503, 50301, 'try again'); }
    const out = new Response(r.body, r); for (const k in cors) out.headers.set(k, cors[k]);
    return out;
  },
};

export class Postman extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql; this.live = new Set(); this.hits = new Map(); this.jwt = {}; this.beat = 0;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS msg (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT, topic TEXT, ends INTEGER, body TEXT);
      CREATE TABLE IF NOT EXISTS due (n INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, keep INTEGER, body TEXT);
      CREATE TABLE IF NOT EXISTS file (id TEXT, part INTEGER, ends INTEGER, data BLOB, PRIMARY KEY (id, part));
      CREATE TABLE IF NOT EXISTS sub (endpoint TEXT PRIMARY KEY, id TEXT, auth TEXT, p256dh TEXT, topics TEXT, at INTEGER);`);
  }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }

  async fetch(req) {
    const u = new URL(req.url), p = u.pathname, g = k => u.searchParams.get(k), post = req.method === 'POST';
    if (this.tooMany(req.headers.get('cf-connecting-ip') || '?')) return no(429, 42901, 'limit reached: too many requests');
    if (p === '/v1/config') return json({ enable_web_push: true, web_push_public_key: (await this.vapid()).pub });
    if (p === '/v1/webpush' && post) return this.subscribe(await req.json().catch(() => null));
    if (p.startsWith('/file/')) return this.file(p.slice(6));
    const sse = p.match(/^\/([\w,]+)\/sse$/), topics = (sse ? sse[1] : p.slice(1)).split(',');
    if (!topics.every(t => TOPIC.test(t)) || topics.length > 10) return no(404, 40401, 'page not found');
    if (sse) return this.listen(topics, g('since'));
    if (!post || topics.length > 1) return no(404, 40401, 'page not found');
    return this.publish(topics[0], new Uint8Array(await req.arrayBuffer()), { f: g('f'), keep: g('cache') !== 'no', delay: g('delay') }, u.origin);
  }
  tooMany(ip) {
    const t = Date.now(); if (this.hits.size > 2000) this.hits.clear();
    const h = this.hits.get(ip) || { n: BURST, t }; h.n = Math.min(BURST, h.n + (t - h.t) / 1000 * PER_SEC); h.t = t; this.hits.set(ip, h);
    if (h.n < 1) return true; h.n--; return false;
  }

  /* ---------- النشر ---------- */
  async publish(topic, b, { f, keep, delay }, origin) {
    const m = { id: newId(), time: now(), ...(keep && { expires: now() + KEEP }), event: 'message', topic };
    if (f || b.length > TEXT) {
      if (b.length > FILE || this.one('SELECT COUNT(*) AS n FROM file').n >= PARTS) return no(413, 41301, 'attachment too large, or the store is full');
      const id = m.id + '.bin';
      for (let i = 0; i * PART < Math.max(1, b.length); i++) this.sql.exec('INSERT INTO file VALUES (?, ?, ?, ?)', id, i, now() + KEEP, b.slice(i * PART, (i + 1) * PART).buffer);
      m.message = 'You received a file: ' + (f || id); m.attachment = { name: f || id, type: 'application/octet-stream', size: b.length, expires: now() + KEEP, url: origin + '/file/' + id };
    } else m.message = new TextDecoder().decode(b) || 'triggered';
    const wait = delay ? parseInt(delay) : 0;
    if (delay && !(wait >= 1 && wait <= 3 * 86400)) return no(400, 40004, 'bad delay');
    if (wait && this.one('SELECT COUNT(*) AS n FROM due').n >= LATER) return no(429, 42901, 'limit reached: too many delayed messages');
    if (wait) { m.time += wait; this.sql.exec('INSERT INTO due (at, keep, body) VALUES (?, ?, ?)', Date.now() + wait * 1000 / (+this.env.FAST || 1), keep ? 1 : 0, JSON.stringify(m)); }
    else this.deliver(m, keep);
    await this.plan(); return json(m);
  }
  deliver(m, keep) {
    if (keep) { this.sql.exec('INSERT INTO msg (id, topic, ends, body) VALUES (?, ?, ?, ?)', m.id, m.topic, m.expires, JSON.stringify(m)); this.sql.exec('DELETE FROM msg WHERE n <= (SELECT MAX(n) FROM msg) - ?', MSGS); }
    for (const l of this.live) if (l.topics.includes(m.topic)) l.send(m);
    for (const s of this.sql.exec('SELECT * FROM sub').toArray()) if (JSON.parse(s.topics).includes(m.topic)) this.ctx.waitUntil(this.push(s, JSON.stringify({ event: 'message', subscription_id: s.id, message: m })));
  }
  file(id) {
    const a = this.sql.exec('SELECT data FROM file WHERE id = ? ORDER BY part', id).toArray();
    return a.length ? new Response(cat(...a.map(r => new Uint8Array(r.data))), { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' } }) : no(404, 40401, 'page not found');
  }
  // المنبّه: يوصل المؤجَّل في وقته، ويمسح ما انتهى وقته
  async alarm() {
    for (const r of this.sql.exec('SELECT * FROM due WHERE at <= ? ORDER BY at', Date.now() + 200).toArray()) { this.sql.exec('DELETE FROM due WHERE n = ?', r.n); this.deliver(JSON.parse(r.body), !!r.keep); }
    this.sql.exec('DELETE FROM msg WHERE ends < ?', now()); this.sql.exec('DELETE FROM file WHERE ends < ?', now());
    await this.plan();
  }
  async plan() {
    const due = this.one('SELECT MIN(at) AS t FROM due').t, old = Math.min(this.one('SELECT MIN(ends) AS t FROM msg').t || Infinity, this.one('SELECT MIN(ends) AS t FROM file').t || Infinity);
    const t = Math.min(due || Infinity, old * 1000 + 600000); if (t === Infinity) return;
    if ((await this.ctx.storage.getAlarm() || Infinity) > t) await this.ctx.storage.setAlarm(Math.max(t, Date.now() + 50));
  }

  /* ---------- الاستماع المباشر ---------- */
  listen(topics, since) {
    if (this.live.size >= 60) return no(429, 42901, 'too many listeners');
    const me = { topics }, name = topics.join(',');
    const body = new ReadableStream({
      start: c => {
        const say = (m, ev) => { try { c.enqueue(TE.encode((ev ? 'event: ' + ev + '\n' : '') + 'data: ' + JSON.stringify(m) + '\n\n')); } catch (e) { this.leave(me); } };
        me.send = m => say(m); me.beat = () => say({ id: newId(), time: now(), event: 'keepalive', topic: name }, 'keepalive');
        say({ id: newId(), time: now(), event: 'open', topic: name }, 'open');
        if (since) { const last = this.one('SELECT n FROM msg WHERE id = ?', since); for (const r of this.sql.exec('SELECT topic, body FROM msg WHERE n > ? AND ends > ? ORDER BY n', last ? last.n : 0, now()).toArray()) if (topics.includes(r.topic)) me.send(JSON.parse(r.body)); }
        this.live.add(me); if (!this.beat) this.beat = setInterval(() => { for (const l of [...this.live]) l.beat(); }, 30000);
      },
      cancel: () => this.leave(me),
    });
    return new Response(body, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' } });
  }
  leave(l) { this.live.delete(l); if (!this.live.size && this.beat) { clearInterval(this.beat); this.beat = 0; } }

  /* ---------- تنبيهات الويب (RFC 8291 وRFC 8292) ---------- */
  subscribe(o) {
    const ok = o && typeof o.endpoint === 'string' && o.endpoint.length < 1000 && (PUSH.test(o.endpoint) || (this.env.LOCAL && o.endpoint.startsWith('http://127.0.0.1:'))) && Array.isArray(o.topics) && o.topics.length <= 10 && o.topics.every(t => TOPIC.test(t));
    let keys = false; try { keys = unb64u(o.p256dh).length === 65 && unb64u(o.auth).length === 16; } catch (e) {}
    if (!ok || !keys) return no(400, 40038, 'bad subscription');
    const was = this.one('SELECT id FROM sub WHERE endpoint = ?', o.endpoint);
    this.sql.exec('INSERT OR REPLACE INTO sub VALUES (?, ?, ?, ?, ?, ?)', o.endpoint, was ? was.id : 'wps_' + newId(), o.auth, o.p256dh, JSON.stringify(o.topics), now());
    this.sql.exec('DELETE FROM sub WHERE endpoint NOT IN (SELECT endpoint FROM sub ORDER BY at DESC LIMIT 50)');
    return json({ success: true });
  }
  // مفتاح الخدمة عند Apple وGoogle: يُصنع مرة واحدة ويبقى، فلو تغيّر لوجب أن تشترك الأجهزة من جديد
  vapid() {
    return this.key || (this.key = (async () => {
      let k = await this.ctx.storage.get('vapid');
      if (!k) {
        const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
        k = { pub: b64u(await crypto.subtle.exportKey('raw', p.publicKey)), jwk: await crypto.subtle.exportKey('jwk', p.privateKey) }; await this.ctx.storage.put('vapid', k);
      }
      return { pub: k.pub, sign: await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
    })().catch(e => { this.key = null; throw e; }));
  }
  async token(aud) {
    const h = this.jwt[aud]; if (h && h.until > now()) return h.t;
    const { sign } = await this.vapid(), part = o => b64u(TE.encode(JSON.stringify(o))), body = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud, exp: now() + 12 * 3600, sub: PAGES[0] });
    const t = body + '.' + b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, sign, TE.encode(body)));
    this.jwt[aud] = { t, until: now() + 6 * 3600 }; return t;
  }
  async seal(s, text) {
    const ua = unb64u(s.p256dh), salt = crypto.getRandomValues(new Uint8Array(16)), P = { name: 'ECDH', namedCurve: 'P-256' };
    const mine = await crypto.subtle.generateKey(P, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey));
    const secret = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, P, false, []) }, mine.privateKey, 256);
    const mix = async (salt, key, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']), n * 8));
    const ikm = await mix(unb64u(s.auth), secret, cat(TE.encode('WebPush: info\0'), ua, pub), 32);
    const cek = await mix(salt, ikm, TE.encode('Content-Encoding: aes128gcm\0'), 16), iv = await mix(salt, ikm, TE.encode('Content-Encoding: nonce\0'), 12);
    const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(TE.encode(text), new Uint8Array([2])));
    return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, new Uint8Array(c));                  // ٤٠٩٦ حجم السجل، ثم طول المفتاح
  }
  async push(s, text) {
    if (text.length > 3900) return;
    for (let i = 1; i <= 3; i++) {
      let r = null;
      try {
        const { pub } = await this.vapid(), at = new URL(s.endpoint), t = await this.token(at.origin);
        r = await fetch(s.endpoint, { method: 'POST', body: await this.seal(s, text), headers: { TTL: String(KEEP), Urgency: 'high', 'Content-Type': 'application/octet-stream', 'Content-Encoding': 'aes128gcm', Authorization: `vapid t=${t}, k=${pub}` } });
        const say = r.ok ? '' : (await r.text()).slice(0, 200); console.log('push', at.host, r.status, say);      // في سجلّ الحساب: من ردّ وبماذا، ولا شيء عن المهمة ولا الجهاز
        if (r.ok) { if (r.body) await r.body.cancel(); return; }
        if (r.status === 404 || r.status === 410) { this.sql.exec('DELETE FROM sub WHERE endpoint = ?', s.endpoint); return; }   // الجهاز ألغى التنبيهات أو حذف البرنامج
        if (r.status < 500 && r.status !== 429) return;
      } catch (e) { console.log('push', e && e.message); }
      await sleep(1000 * i);
    }
  }
}
