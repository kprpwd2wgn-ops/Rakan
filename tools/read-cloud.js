// «اقرأ مع سارا ورايان» في كلاودفلير (https://read.almuhimma.workers.dev). الخدمة هي src/robo/worker.js بإعدادات src/read/wrangler.jsonc.
//   node tools/read-cloud.js           بعد الدفع إلى GitHub: يطلب منها أن تأخذ الإصدار الآن، وينتظره (٢٠ دقيقة على الأكثر)، ثم يقارن كل ملف بهذا المجلد
//   node tools/read-cloud.js check     يقارن فقط
//   node tools/read-cloud.js index     بلا إنترنت: هل read-with-sara-brian/site.json هو فهرس ملفات هذا المجلد؟ إن لم يكن: python3 src/build.py read
//   node tools/read-cloud.js local <مجلد فيه npm i miniflare> [الملف المضغوط قبل رفعه]     يشغّل الخدمة هنا ويفحصها قبل رفعها (نحو ربع دقيقة)
// الثلاثة الأولى هي tools/robo-cloud.js بعنوان هذا البرنامج. وفحص بقية ما تفعله الخدمة (تأخر GitHub وتوقفها والفهرس المعطوب) في tools/robo-worker-check.js.
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
// PROGRAM برنامج آخر له خدمة مثلها (tools/typo-cloud.js)
const NAME = process.env.PROGRAM || 'read-with-sara-brian', LIST = NAME + '/site.json', R = path.join(__dirname, '..');
if (process.argv[2] !== 'local') { process.env.LIST = LIST; process.env.SITE = process.env.SITE || 'https://read.almuhimma.workers.dev'; require('./robo-cloud.js'); }
else (async () => {
  const { Miniflare, convertV4MiniflareOptions: opts } = require(path.join(path.resolve(process.argv[3]), 'node_modules/miniflare'));
  const P = +process.env.PORT || 9331, B = 'http://127.0.0.1:' + P, sha = b => crypto.createHash('sha256').update(b).digest('hex'), sha1 = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8), wait = ms => new Promise(r => setTimeout(r, ms));
  let bad = 0; const ok = (w, v, x) => { console.log((v ? '  ✓ ' : '  ✗ ') + w + (v || x === undefined ? '' : ' → ' + JSON.stringify(x))); if (!v) bad++; };
  const site = JSON.parse(fs.readFileSync(path.join(R, LIST))), all = Object.entries(site.files), PAGE = NAME + '.html';
  // «GitHub» هنا خادم صغير يعطي ملفات هذا المجلد كما هي، ويمكن أن نبدّل ملفًا فيه أو نوقفه
  let over = {}, down = false, asked = [];
  const git = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1); asked.push(f); if (down) return q.socket.destroy(); const b = over[f] || (fs.existsSync(path.join(R, f)) ? fs.readFileSync(path.join(R, f)) : null); r.writeHead(b ? 200 : 404); r.end(b || 'no'); });
  await new Promise(r => git.listen(P + 1, '127.0.0.1', r));
  const mf = new Miniflare(opts({ host: '127.0.0.1', port: P, modules: true, script: fs.readFileSync(process.argv[4] || path.join(R, 'src/robo/worker.js'), 'utf8'), compatibilityDate: '2026-12-17', durableObjects: { KEEPER: { className: 'Keeper', useSQLite: true } }, kvNamespaces: ['SITE'], bindings: { SRC: 'http://127.0.0.1:' + (P + 1) + '/', FAST: 240, LIST } }));
  await mf.ready;
  const at = (u, h = {}, o = {}) => fetch(B + u, { redirect: 'manual', ...o, headers: h }), body = async r => Buffer.from(await r.arrayBuffer()), js = async u => (await at(u)).json();
  const nav = u => new Promise(res => http.get(B + u, { headers: { 'Sec-Fetch-Mode': 'navigate' } }, r => { r.resume(); res([r.statusCode, r.headers.location]); }));
  const until = async (id, ms = 40000) => { const end = Date.now() + ms; let s; do { s = await js('/status'); if (s.id === id) return s; await wait(150); } while (Date.now() < end); return s; };
  const compare = async () => { const wrong = []; for (let i = 0; i < all.length; i += 8) await Promise.all(all.slice(i, i + 8).map(async ([f, h]) => { const r = await at('/' + f + (site.v[f] ? '?v=' + site.v[f] : '')); if (r.status !== 200 || sha(await body(r)) !== h || (site.v[f] && !/immutable/.test(r.headers.get('cache-control')))) wrong.push(f); })); return wrong; };

  let r = await at('/'); ok('قبل أول نسخة: العنوان يفتح البرنامج من GitHub مباشرة', r.status === 200 && sha(await body(r)) === site.files[PAGE], r.status);
  await js('/update'); let s = await until(site.id); await wait(500); ok(`أول نسخة اكتملت (${all.length} ملفًا)`, s.id === site.id && s.files === all.length && !s.error, s);
  ok('أخذت فهرس هذا البرنامج، لا فهرس روبو', asked.includes(LIST) && !asked.includes('robo/site.json') && (await at('/we-can-3-explain-2.html')).status === 404);
  asked = []; down = true; const wrong = await compare(); r = await at('/'); const top = await body(r);
  ok('وGitHub متوقفة: كل ملف كما هو من المخزن، وحزم الأصوات تُحفظ في الجهاز', !wrong.length && sha(top) === site.files[PAGE] && r.headers.get('content-type') === 'text/html; charset=utf-8' && r.headers.get('cache-control') === 'no-cache', [r.status, wrong.slice(0, 3)]); down = false;
  ok('عنوان خطأ يعود إلى البرنامج', (await nav('/hello')).join() === [302, B + '/'].join() && (await at('/hello')).status === 404 && (await at('/' + LIST)).status === 404, await nav('/hello'));
  ok('الصفحة تطلب أصواتها من جوار عنوانها', top.includes(`dir: '${NAME}/voices'`) && !!site.files[NAME + '/voices/packs.json']);
  // إصدار جديد: الصفحة وحدها تتبدّل، ولا تُنزَّل الأصوات من جديد
  const two = Buffer.from('<!DOCTYPE html>two'), n = JSON.parse(JSON.stringify(site)); n.id = 'aaaaaaaaaaa2'; n.files[PAGE] = sha(two); over = { [PAGE]: two, [LIST]: Buffer.from(JSON.stringify(n)) }; asked = [];
  await (await mf.getWorker()).scheduled({ cron: '*/5 * * * *' }); s = await until('aaaaaaaaaaa2'); await wait(500);
  ok('نظرة الخمس دقائق تأخذ الإصدار الجديد: ملف واحد تغيّر فملف واحد نُزّل', s.id === 'aaaaaaaaaaa2' && (await body(await at('/'))).equals(two) && asked.filter(f => f !== LIST).join() === PAGE, asked);
  over = {}; await js('/update'); s = await until(site.id); await wait(500); ok('والعودة إلى الإصدار الأول تعمل', s.id === site.id && sha(await body(await at('/'))) === site.files[PAGE] && !(await compare()).length, s);
  await mf.dispose(); git.close(); console.log(bad ? 'FAILED ' + bad : 'OK'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
