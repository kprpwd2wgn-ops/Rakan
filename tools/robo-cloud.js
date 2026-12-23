// بعد دفع إصدار جديد من برامج روبو إلى GitHub: يطلب من نسخة كلاودفلير (src/robo/worker.js) أن تأخذه الآن، وينتظر حتى يصل، ثم يقارن كل ملف هناك بملفات هذا المجلد.
//   node tools/robo-cloud.js            (ينتظر ٢٠ دقيقة على الأكثر: نسخة GitHub Pages تتأخر حتى عشر دقائق بعد الدفع)
//   node tools/robo-cloud.js check      (يقارن فقط، ولا يطلب شيئًا)
//   node tools/robo-cloud.js index      (بلا إنترنت: هل robo/site.json هو فهرس ملفات هذا المجلد؟ إن لم يكن: python3 src/build.py robo)
// بلا هذه الأداة يصل الإصدار أيضًا: تنظر الخدمة وحدها كل خمس دقائق. ويلزمها أن يسمح الجهاز بالعنوان robo.almuhimma.workers.dev.
// و«اقرأ مع سارا ورايان» له خدمة وحدها بالملف نفسه: node tools/read-cloud.js يشغّل هذه الأداة بعنوانه (SITE) وفهرسه (LIST).
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
// fetch في Node لا يمرّ بوكيل هذه البيئة إلا بهذا المتغير، فنشغّل الأداة من جديد معه
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, ['--no-warnings', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } }).status ?? 1);
const R = path.join(__dirname, '..'), B = process.env.SITE || 'https://robo.almuhimma.workers.dev', how = process.argv[2], LIST = process.env.LIST || 'robo/site.json', want = JSON.parse(fs.readFileSync(path.join(R, LIST))), all = Object.entries(want.files);
const wait = ms => new Promise(r => setTimeout(r, ms)), get = (u, o = {}) => fetch(B + u, { redirect: 'manual', signal: AbortSignal.timeout(90000), ...o }), sha = b => crypto.createHash('sha256').update(b).digest('hex');
const t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000) + ' ث', end = (bad, good) => { console.log(bad.length ? 'FAILED: ' + bad.slice(0, 12).join('، ') + (bad.length > 12 ? ' و' + (bad.length - 12) + ' غيرها' : '') : 'OK: ' + good); process.exit(bad.length ? 1 : 0); };
(async () => {
  const off = all.filter(([f, h]) => !fs.existsSync(path.join(R, f)) || sha(fs.readFileSync(path.join(R, f))) !== h).map(([f]) => f + ' تغيّر بعد الفهرس');
  if (off.length || how === 'index') end(off.length ? [...off, 'python3 src/build.py ' + (process.env.BUILD || (process.env.LIST ? 'read' : 'robo'))] : [], `الفهرس ${want.id} يطابق ملفات هذا المجلد (${all.length})`);
  let last = '';
  while (how !== 'check') {
    let now; try { now = await (await get('/update')).json(); } catch (e) { now = { error: e.cause ? e.cause.message : e.message }; }
    if (now.id === want.id) break;
    const say = now.want && now.want !== want.id ? `GitHub ما زالت تعطي الفهرس القديم (${now.want})` : now.error ? 'محاولة أخرى: ' + now.error : now.want ? `يُنسخ الآن (وصل ${now.copied} من الملفات الجديدة)` : JSON.stringify(now);
    if (say !== last) console.log(sec() + ': ' + say); last = say;
    if (Date.now() - t0 > 20 * 60000) end(['لم يصل الإصدار ' + want.id + ' خلال ٢٠ دقيقة']);
    await wait(now.want === want.id ? 5000 : 20000);
  }
  let bad = []; for (let i = 0; i < 7; i++) {   // قد يعرض مركز آخر من مراكز كلاودفلير الإصدار السابق دقيقة واحدة
    bad = []; const q = [...all, ...Object.entries(want.go).map(([u, f]) => [u, want.files[f]])];
    await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) { const [f, h] = q.shift(), r = await get('/' + f + (want.v[f] ? '?v=' + want.v[f] : '')).catch(() => null); if (!r || r.status !== 200 || sha(Buffer.from(await r.arrayBuffer())) !== h) bad.push('/' + f); } }));
    if (!bad.length || how === 'check') break; await wait(10000);
  }
  end(bad, `الإصدار ${want.id}، ${all.length} ملفًا كما هي في ${B}، ${sec()}`);
})();
