// بعد نشر إصدار جديد من نداء المهمة في GitHub: يطلب من كلاودفلير أن تأخذه الآن، وينتظر حتى يصل، ثم يقارن كل ملف هناك بملفات هذا المجلد.
//   node tools/mission-cloud.js            (ينتظر ربع ساعة على الأكثر: نسخة GitHub تتأخر حتى عشر دقائق بعد النشر)
//   node tools/mission-cloud.js check      (يقارن فقط، ولا يطلب شيئًا)
//   node tools/mission-cloud.js relay      (بعد رفع worker.js من جديد: يفحص الساعي على عنوانه الحقيقي برسائل من عنده، في ٤٠ ثانية)
// بلا هذه الأداة يصل الإصدار أيضًا، لكن متأخرًا: تبحث الخدمة عن الجديد كل عشر دقائق إذا فتح أحد البرنامج.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
// fetch في Node لا يمرّ بوكيل هذه البيئة إلا بهذا المتغير، فنشغّل الأداة من جديد معه
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, ['--no-warnings', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }).status ?? 1);
const B = process.env.SITE || 'https://nida.almuhimma.workers.dev', want = JSON.parse(fs.readFileSync(path.join(__dirname, '../mission/site.json')));
const wait = ms => new Promise(r => setTimeout(r, ms)), get = (u, o = {}) => fetch(B + u, { ...o, redirect: 'manual', signal: AbortSignal.timeout(60000) }), sha = b => crypto.createHash('sha256').update(b).digest('hex');
// ---- الساعي على عنوانه الحقيقي: من يُقبل ومن يُرفض، والملفات، والاستماع، والتأجيل، والنبضة
async function relay() {
  const O = { Origin: 'https://kprpwd2wgn-ops.github.io' }, T = () => 'nm' + crypto.randomBytes(16).toString('hex'), call = (u, h = {}, o = {}) => fetch(B + u, { ...o, headers: { ...O, ...h } }), post = (u, body, h) => call(u, h, { method: 'POST', body }); let bad = 0;
  const ok = (w, v, x) => { console.log((v ? '  ✓ ' : '  ✗ ') + w + (x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
  let r = await call('/' + T(), { 'Access-Control-Request-Method': 'POST' }, { method: 'OPTIONS' }); ok('سؤال المتصفح قبل الإرسال', r.status === 204 && r.headers.get('access-control-allow-origin') === O.Origin, r.status);
  ok('البرنامج من كلاودفلير نفسها مقبول', (await post('/' + T() + '?cache=no', 'x', { Origin: B })).status === 200); r = await post('/' + T(), 'x', { Origin: 'https://example.com' }); ok('وموقع آخر مرفوض', r.status === 403 && !r.headers.get('access-control-allow-origin'), r.status);
  const k = await Promise.all([1, 2, 3].map(async () => (await (await call('/v1/config')).json()).web_push_public_key)); ok('مفتاح التنبيهات واحد دائمًا (إذا تغيّر احتاجت الأجهزة إلى فتح البرنامج مرة)', new Set(k).size === 1 && k[0].length === 87, k[0].slice(0, 12));
  const big = crypto.randomBytes(2097152); let t0 = Date.now(); r = await post('/' + T() + '?f=m.bin', big); const j = await r.json(), up = Date.now() - t0; t0 = Date.now(); const back = Buffer.from(await (await fetch(j.attachment.url, { headers: O })).arrayBuffer()); ok('ملف ٢ ميغابايت يعود كما هو', back.equals(big), { رفع: up, تنزيل: Date.now() - t0 });
  r = await post('/' + T() + '?f=a', Buffer.alloc(2097153)); ok('أكبر من ٢ ميغابايت: 413', r.status === 413, r.status);
  const a = T(), ids = []; for (const x of ['1', '2', '3']) ids.push((await (await post('/' + a, x)).json()).id);
  const got = {}, c = new AbortController(); let ready; const open = new Promise(r => { ready = r; });
  const run = (async () => { const s = await call('/' + a + ',' + T() + '/sse?since=' + ids[0], {}, { signal: c.signal }); let buf = ''; try { for await (const b of s.body) { buf += Buffer.from(b); let i; while ((i = buf.indexOf('\n\n')) >= 0) { const v = buf.slice(0, i); buf = buf.slice(i + 2); const m = JSON.parse(v.slice(v.indexOf('data: ') + 6)); if (m.event === 'open') ready(); if (m.event === 'message') got[m.message] = Date.now(); if (m.event === 'keepalive') got.beat = Date.now(); } } } catch (e) {} })();
  await open; await wait(400); ok('ما فات بعد الأولى فقط', !got['1'] && got['2'] && got['3'], Object.keys(got));
  const late = []; for (let i = 0; i < 5; i++) { const t = Date.now(); await post('/' + a, 'live' + i); for (let n = 0; n < 60 && !got['live' + i]; n++) await wait(20); late.push(got['live' + i] ? got['live' + i] - t : null); } ok('المباشرة تصل فورًا (بالمللي ثانية)', late.every(x => x !== null && x < 3000), late);
  const td = Date.now(); await post('/' + a + '?delay=8s', 'later'); for (let n = 0; n < 150 && !got.later; n++) await wait(100); ok('المؤجلة ٨ ثوانٍ تصل في وقتها', got.later && Math.abs(got.later - td - 8000) < 2500, got.later ? got.later - td : null);
  for (let n = 0; n < 320 && !got.beat; n++) await wait(100); ok('نبضة كل ٣٠ ثانية تُبقي الخط مفتوحًا', !!got.beat); c.abort(); await run; console.log(bad ? 'FAILED ' + bad : 'OK'); process.exit(bad ? 1 : 0);
}
if (process.argv[2] === 'relay') relay().catch(e => { console.log('FAILED', e.message); process.exit(1); });
else (async () => {
  const t0 = Date.now(), end = t0 + 15 * 60000, sec = () => Math.round((Date.now() - t0) / 1000) + ' ث'; let last = '';
  while (process.argv[2] !== 'check') {
    let now; try { const r = await get('/v1/update', { method: 'POST', headers: { Origin: B } }); now = await r.json(); } catch (e) { now = { error: e.message }; }
    if (now.id === want.id) break;
    const say = now.error || 'ما زالت تعرض الإصدار ' + now.v + ' (' + now.id + ')'; if (say !== last) console.log(sec() + ': ' + say); last = say;
    if (Date.now() > end) { console.log('FAILED: لم يصل الإصدار ' + want.v + ' (' + want.id + ') خلال ربع ساعة'); process.exit(1); }
    await wait(/more to copy/.test(say) ? 3500 : 20000);
  }
  await wait(process.argv[2] === 'check' ? 0 : 1000);
  let bad = []; for (let i = 0; i < 8; i++) {   // قد يعرض مركز آخر من مراكز كلاودفلير الإصدار السابق دقيقة واحدة
    const all = await Promise.all(Object.entries(want.files).map(async ([f, h]) => { const r = await get('/' + (f === 'index.html' ? '' : f)).catch(() => null); return r && r.status === 200 && sha(Buffer.from(await r.arrayBuffer())) === h ? '' : f; })); bad = all.filter(Boolean); if (!bad.length || process.argv[2] === 'check') break; await wait(10000);
  }
  const h = await (await get('/v1/health')).json(); if (h.id !== want.id) bad.push('/v1/health: ' + JSON.stringify(h));
  console.log(bad.length ? 'FAILED: ' + bad.join('، ') : 'OK: الإصدار ' + want.v + ' (' + want.id + ')، ' + Object.keys(want.files).length + ' ملفًا كما هي في ' + B + '، ' + sec()); process.exit(bad.length ? 1 : 0);
})();
