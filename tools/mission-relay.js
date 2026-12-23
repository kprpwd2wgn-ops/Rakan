// خدمة إيصال صغيرة للتجربة: تقلّد ما يستعمله «نداء المهمة» من ntfy (النشر، والاستماع، والملفات، والتأجيل، وتنبيهات الويب).
// وفيها أيضًا «خدمة تنبيهات» بدل Apple وGoogle تفك ما ترسله ntfy الحقيقية. تستعملها tools/mission-play.js
const http = require('http'), crypto = require('crypto');
const rid = () => Array.from(crypto.randomBytes(12), b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join('');
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Allow-Headers': '*' };
const readBody = q => new Promise(ok => { const a = []; q.on('data', d => a.push(d)); q.on('end', () => ok(Buffer.concat(a))); });

function relay(port, wire) {
  const msgs = [], files = new Map(), subs = new Map(), lives = new Set(), timers = new Set(), log = []; let down = null, busy = 0, busyFor = [];
  const vapid = crypto.createECDH('prime256v1'); vapid.generateKeys();
  const now = () => Math.floor(Date.now() / 1000);
  function publish(m, cache) {
    if (cache) msgs.push(m);
    for (const l of lives) if (l.topics.includes(m.topic)) l.write(m);
    for (const s of subs.values()) if (s.topics.includes(m.topic)) push(s, { event: 'message', subscription_id: s.id, message: m });
  }
  function push(s, o) {
    const u = new URL(s.endpoint), b = Buffer.from(JSON.stringify(o)); if (b.length > 3900) { subs.delete(s.endpoint); return; }   // كما تفعل ntfy: الكبير يُسقط الاشتراك
    http.request({ host: u.hostname, port: u.port, path: u.pathname, method: 'POST', headers: { 'x-plain': '1' } }).on('error', () => {}).end(b);
  }
  const server = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x'), p = u.pathname, g = k => u.searchParams.get(k), json = (c, o) => { r.writeHead(c, { ...CORS, 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (down && down.some(t => p.includes(t))) return q.socket.destroy();
    if (q.method === 'OPTIONS') { r.writeHead(200, CORS); return r.end(); }
    if (p === '/v1/config') return json(200, { base_url: 'http://127.0.0.1:' + port, enable_web_push: true, web_push_public_key: vapid.getPublicKey('base64url') });
    if (p === '/v1/webpush' && q.method === 'POST') { const o = JSON.parse(await readBody(q)); const k = subs.get(o.endpoint); subs.set(o.endpoint, { id: k ? k.id : 'wps_' + rid(), ...o }); log.push({ webpush: o.topics.length }); return json(200, { success: true }); }
    if (p.startsWith('/file/')) { const f = files.get(p.slice(6)); if (!f) return json(404, { code: 40401, http: 404 }); r.writeHead(200, { ...CORS, 'Content-Type': 'application/octet-stream' }); return r.end(f); }
    const sse = p.match(/^\/([\w,-]+)\/sse$/);
    if (sse) {
      const topics = sse[1].split(','); r.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' });
      const l = { topics, write: m => r.write((m.event === 'message' ? '' : 'event: ' + m.event + '\n') + 'data: ' + JSON.stringify(m) + '\n\n') };
      l.write({ id: rid(), time: now(), event: 'open', topic: sse[1] }); const s = g('since'), i = msgs.findIndex(m => m.id === s);
      if (s) for (const m of (/^\d+$/.test(s) ? msgs.filter(m => m.time >= +s) : msgs.slice(i + 1))) if (topics.includes(m.topic)) l.write(m);
      l.end = () => q.socket.destroy(); lives.add(l); const t = setInterval(() => l.write({ id: rid(), time: now(), event: 'keepalive', topic: sse[1] }), 45000); q.on('close', () => { lives.delete(l); clearInterval(t); }); return;
    }
    if (q.method === 'POST' && busy > 0 && busyFor.includes(p.slice(1))) { busy--; await readBody(q); return json(429, { code: 42901, http: 429, error: 'limit reached: too many requests' }); }
    if (q.method === 'POST' && /^\/[\w-]{1,64}$/.test(p)) {
      const b = await readBody(q); if (wire) wire.push(q.url + '\n' + b.toString('utf8')); const cache = g('cache') !== 'no', m = { id: rid(), time: now(), ...(cache && { expires: now() + 43200 }), event: 'message', topic: p.slice(1) };
      if (g('f') || b.length > 4096) {
        if (b.length > 2097152) return json(413, { code: 41301, http: 413 });
        const n = m.id + '.bin'; files.set(n, b); m.message = 'You received a file: ' + (g('f') || n); m.attachment = { name: g('f') || n, type: 'application/octet-stream', size: b.length, expires: now() + 10800, url: 'http://127.0.0.1:' + port + '/file/' + n };
      } else m.message = b.toString() || 'triggered';
      if (g('p') && g('p') !== '3') m.priority = +g('p'); log.push({ topic: m.topic, size: b.length, file: !!m.attachment });
      const d = g('delay'); if (d) { const s = parseInt(d); if (s < 10) return json(400, { code: 40006, http: 400 }); m.time += s; const t = setTimeout(() => { timers.delete(t); publish(m, cache); }, s * 1000 / (relay.fast || 1)); timers.add(t); return json(200, m); }
      publish(m, cache); return json(200, m);
    }
    json(404, { code: 40401, http: 404 });
  });
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ log, subs, setBusy(n, topics) { busy = n; busyFor = topics; }, setDown(topics) { down = topics; if (topics) for (const l of [...lives]) if (l.topics.some(t => topics.includes(t))) l.end(); }, close() { timers.forEach(clearTimeout); server.closeAllConnections(); server.close(); } })));
}

// بدل Apple وGoogle: يعطي عنوانًا ومفتاحين لكل جهاز، ويفك التنبيه (RFC 8291) ثم يسلّمه للاختبار
function pushService(port, onPush) {
  const keys = new Map();
  const server = http.createServer(async (q, r) => {
    const id = q.url.split('/').pop(), k = keys.get(id), b = await readBody(q); if (!k) { r.writeHead(410); return r.end(); }
    let text; if (q.headers['x-plain']) text = b.toString(); else {
      const salt = b.subarray(0, 16), n = b[20], pub = b.subarray(21, 21 + n), c = b.subarray(21 + n), ua = k.ecdh.getPublicKey(), secret = k.ecdh.computeSecret(pub), H = (s, i, inf, l) => Buffer.from(crypto.hkdfSync('sha256', i, s, inf, l));
      const ikm = H(k.auth, secret, Buffer.concat([Buffer.from('WebPush: info\0'), ua, pub]), 32), cek = H(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), iv = H(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
      const d = crypto.createDecipheriv('aes-128-gcm', cek, iv); d.setAuthTag(c.subarray(-16)); const out = Buffer.concat([d.update(c.subarray(0, -16)), d.final()]); let e = out.length - 1; while (out[e] === 0) e--; text = out.subarray(0, e).toString();
    }
    r.writeHead(201); r.end(); onPush(id, text, b.length);
  });
  const make = id => { const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys(); const auth = crypto.randomBytes(16); keys.set(id, { ecdh, auth }); return { endpoint: `http://127.0.0.1:${port}/push/${id}`, keys: { auth: auth.toString('base64url'), p256dh: ecdh.getPublicKey('base64url') } }; };
  return new Promise(ok => server.listen(port, '127.0.0.1', () => ok({ make, close() { server.closeAllConnections(); server.close(); } })));
}
module.exports = { relay, pushService };
