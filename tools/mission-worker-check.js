// يفحص خدمة الإيصال الخاصة بنداء المهمة (src/mission/relay/worker.js) وحدها في برنامج Cloudflare المحلي:
// الرفض، والحدود، والملفات، والاستماع، والتأجيل، وصحة توقيع التنبيه.
// usage: node tools/mission-worker-check.js <مجلد فيه npm i miniflare>
const path = require('path'), crypto = require('crypto'), http = require('http');
const { Miniflare, convertV4MiniflareOptions: opts } = require(path.join(path.resolve(process.argv[2]), 'node_modules/miniflare'));
const P = 9301, B = 'http://127.0.0.1:' + P, O = { Origin: 'https://kprpwd2wgn-ops.github.io' }, T = c => 'nm' + crypto.randomBytes(16).toString('hex'); let bad = 0;
const ok = (w, v, x) => { console.log((v ? '  ✓ ' : '  ✗ ') + w + (v || x === undefined ? '' : ' → ' + JSON.stringify(x))); if (!v) bad++; };
const get = (u, h = {}, o = {}) => fetch(B + u, { ...o, headers: { ...O, ...h } });
(async () => {
  const mf = new Miniflare(opts({ host: '127.0.0.1', port: P, modules: true, script: require('fs').readFileSync(path.join(__dirname, '../src/mission/relay/worker.js'), 'utf8'), compatibilityDate: '2026-12-01', durableObjects: { POSTMAN: { className: 'Postman', useSQLite: true } }, bindings: { LOCAL: '1', FAST: '10' } })); await mf.ready;
  // خدمة تنبيهات وهمية تسجّل العناوين والتوقيع وتردّ بما نطلب
  const got = []; let answer = 201; const ps = http.createServer((q, r) => { const a = []; q.on('data', d => a.push(d)); q.on('end', () => { got.push({ h: q.headers, n: Buffer.concat(a).length, u: q.url }); r.writeHead(typeof answer === 'function' ? answer(got.length) : answer); r.end('{"reason":"x"}'); }); }).listen(P + 1, '127.0.0.1');
  let r = await fetch(B + '/'); ok('الصفحة الأولى تقول إنه يعمل', r.status === 200 && /يعمل/.test(await r.text()));
  r = await fetch(B + '/v1/config', { headers: { Origin: 'https://evil.example' } }); ok('موقع آخر: مرفوض وبلا إذن قراءة', r.status === 403 && !r.headers.get('access-control-allow-origin'), r.status);
  r = await fetch(B + '/' + T(), { method: 'POST', body: 'x' }); ok('بلا موقع: مرفوض', r.status === 403);
  r = await get('/' + T(), { 'Access-Control-Request-Method': 'POST' }, { method: 'OPTIONS' }); ok('سؤال المتصفح قبل الإرسال', r.status === 204 && r.headers.get('access-control-allow-origin') === O.Origin);
  const c1 = await (await get('/v1/config')).json(), c2 = await (await get('/v1/config')).json(); ok('مفتاح التنبيهات ثابت وطوله صحيح', c1.web_push_public_key === c2.web_push_public_key && Buffer.from(c1.web_push_public_key, 'base64url').length === 65);
  for (const [w, u, o, st] of [['اسم قناة غريب', '/hello', { method: 'POST', body: 'x' }, 404], ['قناتان في إرسال واحد', '/' + T() + ',' + T(), { method: 'POST', body: 'x' }, 404], ['ملف غير موجود', '/file/x.bin', {}, 404], ['تأجيل خاطئ', '/' + T() + '?delay=abc', { method: 'POST', body: 'x' }, 400], ['ملف أكبر من ٢ ميغابايت', '/' + T() + '?f=a', { method: 'POST', body: Buffer.alloc(2097153) }, 413]]) { r = await get(u, {}, o); ok(w + ': ' + st, r.status === st, r.status); }
  const big = crypto.randomBytes(2097152), t = T(); r = await get('/' + t + '?f=m.bin', {}, { method: 'POST', body: big }); const j = await r.json(), back = Buffer.from(await (await get(new URL(j.attachment.url).pathname)).arrayBuffer()); ok('ملف ٢ ميغابايت يعود كما هو', back.equals(big), back.length);
  // الاستماع: ما فات ثم المباشر، ومن بعد رقم معيّن
  const a = T(), ids = []; for (const x of ['1', '2', '3']) ids.push((await (await get('/' + a, {}, { method: 'POST', body: x })).json()).id); await get('/' + a + '?cache=no', {}, { method: 'POST', body: 'none' });
  const hear = async (since, ms = 900) => { const c = new AbortController(), s = await get('/' + a + ',' + T() + '/sse' + since, {}, { signal: c.signal }); let x = ''; setTimeout(() => c.abort(), ms); try { for await (const b of s.body) x += Buffer.from(b); } catch (e) {} return x.split('\n\n').filter(v => /"event":"message"/.test(v)).map(v => JSON.parse(v.slice(6)).message).join(); };
  ok('الاستماع يعطي كل ما فات', (v => v === '1,2,3')(await hear('?since=all')), 0); ok('ومن بعد الثانية: الثالثة فقط', await hear('?since=' + ids[1]) === '3'); ok('وبلا since: لا شيء قديم', await hear('') === '');
  const p1 = hear('?since=' + ids[2], 2500); await new Promise(r => setTimeout(r, 300)); const t0 = Date.now(); r = await (await get('/' + a + '?delay=10s', {}, { method: 'POST', body: 'late' })).json(); ok('المؤجلة وقتها بعد ١٠ ثوانٍ', r.time - Math.floor(Date.now() / 1000) >= 9); ok('وتصل في وقتها (سُرّعت عشر مرات)', await p1 === 'late');
  // التنبيهات
  const ua = crypto.createECDH('prime256v1'); ua.generateKeys(); const sub = (n, ep) => ({ endpoint: ep || 'http://127.0.0.1:' + (P + 1) + '/p/' + n, auth: crypto.randomBytes(16).toString('base64url'), p256dh: ua.getPublicKey('base64url'), topics: [a] });
  const reg = s => get('/v1/webpush', {}, { method: 'POST', body: JSON.stringify(s) }).then(r => r.status);
  ok('عنوان ليس لخدمة تنبيهات: مرفوض', await reg(sub(0, 'https://evil.example/x')) === 400 && await reg(sub(0, 'https://web.push.apple.com.evil.example/x')) === 400 && await reg(sub(0, 'https://evilpush.apple.com/x')) === 400); ok('مفتاح ناقص: مرفوض', await reg({ ...sub(0), p256dh: 'AAAA' }) === 400 && await reg(null) === 400);
  ok('عناوين Apple وGoogle وMozilla: مقبولة', (await Promise.all(['https://web.push.apple.com/QGk', 'https://fcm.googleapis.com/fcm/send/x', 'https://updates.push.services.mozilla.com/wpush/v2/x'].map(e => reg({ ...sub(0, e), topics: [T()] })))).every(x => x === 200));
  await reg(sub(1)); await get('/' + a, {}, { method: 'POST', body: 'hi' }); await new Promise(r => setTimeout(r, 500));
  const h = got[0] && got[0].h, m = h && h.authorization.match(/^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/), pk = m && Buffer.from(m[4], 'base64url'), cl = m && JSON.parse(Buffer.from(m[2], 'base64url'));
  ok('التنبيه وصل بعنوانه الكامل', got.length === 1 && h.ttl === '43200' && h.urgency === 'high' && h['content-encoding'] === 'aes128gcm', h);
  ok('التوقيع صحيح', m && m[4] === c1.web_push_public_key && crypto.verify('sha256', Buffer.from(m[1] + '.' + m[2]), { key: crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: pk.subarray(1, 33).toString('base64url'), y: pk.subarray(33).toString('base64url') }, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(m[3], 'base64url')));
  ok('وصاحبه ومدته كما تريد Apple', cl.aud === 'http://127.0.0.1:' + (P + 1) && cl.sub.startsWith('https://') && cl.exp - Date.now() / 1000 < 86400, cl);
  got.length = 0; answer = n => n < 2 ? 503 : 201; await get('/' + a, {}, { method: 'POST', body: 'again' }); await new Promise(r => setTimeout(r, 1700)); ok('خدمة التنبيهات مشغولة: يعيد المحاولة', got.length === 2, got.length);
  got.length = 0; answer = 410; await get('/' + a, {}, { method: 'POST', body: 'gone' }); await new Promise(r => setTimeout(r, 400)); answer = 201; await get('/' + a, {}, { method: 'POST', body: 'gone2' }); await new Promise(r => setTimeout(r, 400)); ok('الجهاز حذف البرنامج: يُمسح ولا يُرسل إليه', got.length === 1, got.length);
  const st = await Promise.all(Array.from({ length: 150 }, () => get('/v1/config').then(r => r.json().then(j => [r.status, j.code])))), n429 = st.filter(x => x[0] === 429); ok('طلبات كثيرة في لحظة: يهدّئ برقم 42901', n429.length > 10 && n429.every(x => x[1] === 42901), n429.length);
  console.log(bad ? 'FAILED ' + bad : 'OK'); ps.close(); await mf.dispose(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('STOP', e); process.exit(1); });
