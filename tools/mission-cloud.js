// بعد نشر إصدار جديد من نداء المهمة في GitHub: يطلب من كلاودفلير أن تأخذه الآن، وينتظر حتى يصل، ثم يقارن كل ملف هناك بملفات هذا المجلد.
//   NODE_USE_ENV_PROXY=1 node tools/mission-cloud.js            (ينتظر ربع ساعة على الأكثر: نسخة GitHub تتأخر حتى عشر دقائق بعد النشر)
//   NODE_USE_ENV_PROXY=1 node tools/mission-cloud.js check      (يقارن فقط، ولا يطلب شيئًا)
// بلا هذه الأداة يصل الإصدار أيضًا، لكن متأخرًا: تبحث الخدمة عن الجديد كل عشر دقائق إذا فتح أحد البرنامج.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const B = process.env.SITE || 'https://nida.almuhimma.workers.dev', want = JSON.parse(fs.readFileSync(path.join(__dirname, '../mission/site.json')));
const wait = ms => new Promise(r => setTimeout(r, ms)), get = (u, o = {}) => fetch(B + u, { ...o, redirect: 'manual', signal: AbortSignal.timeout(60000) }), sha = b => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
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
