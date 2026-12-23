// يفحص خدمة روبو (src/robo/worker.js) في برنامج Cloudflare المحلي، قبل رفعها: أول نسخة، وكل ملف وعنوان، والإصدار الجديد، وحين تتأخر نسخة GitHub أو تتوقف.
// usage: node tools/robo-worker-check.js <مجلد فيه npm i miniflare> [ملف الخدمة المضغوط قبل رفعه]      (نحو ٢٠ ثانية)
const path = require('path'), crypto = require('crypto'), http = require('http'), fs = require('fs');
const { Miniflare, convertV4MiniflareOptions: opts } = require(path.join(path.resolve(process.argv[2]), 'node_modules/miniflare'));
const R = path.join(__dirname, '..'), P = +process.env.PORT || 9311, B = 'http://127.0.0.1:' + P, FAST = 240, sha = b => crypto.createHash('sha256').update(b).digest('hex'), sha1 = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8);
const wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0;
const ok = (w, v, x) => { console.log((v ? '  ✓ ' : '  ✗ ') + w + (v || x === undefined ? '' : ' → ' + JSON.stringify(x))); if (!v) bad++; };
const site = JSON.parse(fs.readFileSync(path.join(R, 'robo/site.json'))), N = Object.keys(site.files).length;
(async () => {
  // «GitHub» هنا خادم صغير يعطي ملفات هذا المجلد كما هي، ويمكن أن نبدّل ملفًا فيه أو نوقفه
  let over = {}, down = false, asked = [];
  const git = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1); asked.push(f); if (down) return q.socket.destroy(); const b = over[f] || (fs.existsSync(path.join(R, f)) ? fs.readFileSync(path.join(R, f)) : null); r.writeHead(b ? 200 : 404); r.end(b || 'no'); });
  await new Promise(r => git.listen(P + 1, '127.0.0.1', r));
  const mf = new Miniflare(opts({ host: '127.0.0.1', port: P, modules: true, script: fs.readFileSync(process.argv[3] || path.join(R, 'src/robo/worker.js'), 'utf8'), compatibilityDate: '2026-12-17', durableObjects: { KEEPER: { className: 'Keeper', useSQLite: true } }, kvNamespaces: ['SITE'], bindings: { SRC: 'http://127.0.0.1:' + (P + 1) + '/', FAST } }));
  await mf.ready; const kv = await mf.getKVNamespace('SITE'), keys = async () => (await kv.list({ prefix: 'f:' })).keys.map(k => k.name.slice(2));
  const at = (u, h = {}, o = {}) => fetch(B + u, { redirect: 'manual', ...o, headers: h }), body = async r => Buffer.from(await r.arrayBuffer()), js = async u => (await at(u)).json();
  const nav = u => new Promise(res => http.get(B + u, { headers: { 'Sec-Fetch-Mode': 'navigate' } }, r => { r.resume(); res([r.statusCode, r.headers.location]); }));
  const until = async (f, ms = 25000) => { const end = Date.now() + ms; let s; do { s = await js('/status'); if (f(s)) return s; await wait(150); } while (Date.now() < end); return s; };
  // إصدار جديد من ملفات مبدّلة: over فيه الملفات، والفهرس يُحسب منها
  const release = (id, files) => { const n = JSON.parse(JSON.stringify(site)); n.id = id; over = {}; for (const [f, b] of Object.entries(files)) { over[f] = b; n.files[f] = sha(b); if (n.v[f]) n.v[f] = sha1(b); } over['robo/site.json'] = Buffer.from(JSON.stringify(n)); return n; };

  down = true; let r = await at('/2'); ok('GitHub متوقفة والخدمة جديدة: تقول «حاول مرة أخرى» ولا تنهار', r.status === 503 && r.headers.get('retry-after') === '60', r.status); down = false;
  r = await at('/2'); let b = await body(r); ok('قبل أول نسخة يُعرض البرنامج من GitHub مباشرة، بلا بصمة', r.status === 200 && sha(b) === site.files['we-can-3-explain-2.html'] && !r.headers.get('etag') && r.headers.get('cache-control') === 'no-cache', r.status);
  asked = []; const t0 = Date.now(); await js('/update'); let s = await until(s => s.id === site.id, 40000); ok(`أول نسخة اكتملت (${N} ملفًا، ${((Date.now() - t0) / 1000).toFixed(1)} ث)`, s.id === site.id && s.files === N && !s.copying && !s.error, s);
  const packs = asked.filter(f => f !== 'robo/site.json'); ok('كل ملف نُزّل من GitHub مرة واحدة، على دفعات', packs.length === new Set(Object.values(site.files)).size && new Set(packs).size === packs.length, packs.length);
  await wait(600); asked = []; let wrong = [];
  for (let i = 0, all = Object.entries(site.files); i < all.length; i += 8) await Promise.all(all.slice(i, i + 8).map(async ([f, h]) => { const r = await at('/' + f), b = await body(r); if (r.status !== 200 || sha(b) !== h || r.headers.get('etag') !== (/\.(html|json)$/.test(f) ? 'W/' : '') + `"${h.slice(0, 32)}"` || r.headers.get('x-content-type-options') !== 'nosniff' || r.headers.get('x-robots-tag') !== 'noindex') wrong.push(f); }));
  ok('كل ملف يُعرض من المخزن كما هو، ولا يُسأل GitHub', !wrong.length && !asked.length, [wrong.slice(0, 3), asked.length]);
  // العناوين
  for (const [u, f] of [['/', 'robo/index.html'], ['/1', 'we-can-3-explain.html'], ['/2', 'we-can-3-explain-2.html'], ['/science', 'science-3-explain.html'], ['/SCIENCE', 'science-3-explain.html'], ['/we-can-3-explain-2', 'we-can-3-explain-2.html']]) { r = await at(u); ok('العنوان ' + u, r.status === 200 && r.headers.get('content-type') === 'text/html; charset=utf-8' && sha(await body(r)) === site.files[f], r.status); }
  r = await at('/2/'); ok('/2/ ينتقل إلى /2 (وإلا بحثت الصفحة عن أصواتها في مكان آخر)', r.status === 302 && r.headers.get('location') === B + '/2', r.headers.get('location'));
  ok('عنوان خطأ: يُفتح صفحة البداية، ولغير المتصفح 404', (await nav('/hello')).join() === [302, B + '/'].join() && (await at('/hello')).status === 404 && (await at('/__proto__')).status === 404 && (await at('/robo/site.json')).status === 404, await nav('/hello'));
  r = await at('/2', {}, { method: 'POST', body: 'x' }); ok('الإرسال مرفوض', r.status === 405); r = await at('/2', {}, { method: 'HEAD' }); ok('HEAD بلا جسم', r.status === 200 && !(await body(r)).length && !!r.headers.get('etag'));
  // ما يحفظه الجهاز
  const pk = 'we-can-3-explain-2/voices/pack-u1l1.mp3', v = site.v[pk], old = fs.readFileSync(path.join(R, pk)), cc = async u => (await at(u, {}, { method: 'HEAD' })).headers.get('cache-control');
  ok('الحزمة ببصمتها تُحفظ دائمًا، وغيرها يُسأل عنه كل مرة', /immutable/.test(await cc(`/${pk}?v=${v}`)) && await cc(`/${pk}?v=00000000`) === 'no-cache' && await cc('/' + pk) === 'no-cache' && await cc('/2') === 'no-cache' && await cc('/we-can-3-explain-2/voices/packs.json') === 'no-cache');
  const tag = (await at('/2', {}, { method: 'HEAD' })).headers.get('etag'); const same = async (u, t) => { const r = await at(u, { 'If-None-Match': t }); return r.status === 304 && r.headers.get('etag') === t; }, ptag = (await at('/' + pk, {}, { method: 'HEAD' })).headers.get('etag');
  ok('صفحة لم تتغير: لا تُنزَّل من جديد، ومثلها الحزمة', /^W\/"/.test(tag) && /^"/.test(ptag) && await same('/2', tag) && await same('/' + pk, ptag) && (await at('/2', { 'If-None-Match': '"00000000000000000000000000000000"' })).status === 200, [tag, ptag]);
  // إصدار جديد: لا يظهر حتى يكتمل، والملف المتأخر وحده يُعاد طلبه
  const two = Buffer.from('<!DOCTYPE html>two'), p2 = Buffer.concat([old, Buffer.from('new')]); release('aaaaaaaaaaa2', { 'we-can-3-explain-2.html': two, [pk]: p2 }); over[pk] = old; asked = [];
  const worker = await mf.getWorker(); await worker.scheduled({ cron: '*/5 * * * *' }); s = await until(s => s.tries >= 2); ok('نظرة الخمس دقائق وجدت إصدارًا جديدًا، وملف منه لم يصل: يبقى القديم معروضًا', s.id === site.id && s.copying && /not ready/.test(s.error) && sha(await body(await at('/2'))) === site.files['we-can-3-explain-2.html'], s);
  ok('والملف الذي وصل لا يُطلب مرة أخرى', asked.filter(f => f === 'we-can-3-explain-2.html').length === 1 && asked.filter(f => f === pk).length >= 2, asked);
  over[pk] = p2; s = await until(s => s.id === 'aaaaaaaaaaa2'); await wait(600); ok('اكتمل: ظهر الإصدار كله', s.id === 'aaaaaaaaaaa2' && !s.copying && (await body(await at('/2'))).equals(two) && (await body(await at(`/${pk}?v=${sha1(p2)}`))).equals(p2), s);
  r = await at(`/${pk}?v=${v}`); ok('وصفحة بقيت مفتوحة على الإصدار السابق تأخذ حزمتها هي', (await body(r)).equals(old) && /immutable/.test(r.headers.get('cache-control'))); ok('وملفاته باقية في المخزن', (await keys()).includes(sha(old)) && (await keys()).length === new Set(Object.values(site.files)).size + 2, (await keys()).length);
  release('aaaaaaaaaaa3', { 'we-can-3-explain-2.html': Buffer.from('<!DOCTYPE html>three'), [pk]: p2 }); await js('/update'); s = await until(s => s.id === 'aaaaaaaaaaa3'); await wait(300); ok('وما قبل السابق يُمسح', s.id === 'aaaaaaaaaaa3' && !(await keys()).includes(sha(old)) && (await keys()).includes(sha(two)), (await keys()).length);
  // فهرس معطوب
  const good = over['robo/site.json']; for (const [w, x] of [['ناقص', { id: 'aaaaaaaaaaa4', go: { '': 'robo/index.html' }, files: { 'we-can-3-explain.html': sha(two) } }], ['فيه اسم غريب', { ...site, id: 'aaaaaaaaaaa4', files: { ...site.files, '../secret.html': sha(two) } }]]) { over['robo/site.json'] = Buffer.from(JSON.stringify(x)); r = await at('/update'); const j = await r.json(); ok('فهرس ' + w + ': يُرفض', r.status === 503 && /bad/.test(j.error) && (await js('/status')).id === 'aaaaaaaaaaa3', j); }
  over['robo/site.json'] = Buffer.from('<html>'); r = await at('/update'); ok('فهرس ليس فهرسًا: يُرفض', r.status === 503); over['robo/site.json'] = good;
  // GitHub متوقفة، وملف ضاع من المخزن
  down = true; const st = await Promise.all(['/', '/1', '/2', '/science', `/${pk}?v=${sha1(p2)}`, '/science-3-explain/voices/packs.json'].map(async u => (await at(u)).status)); ok('GitHub متوقفة: كل شيء يُفتح', st.every(x => x === 200), st); await worker.scheduled({ cron: '*/5 * * * *' }); down = false;
  const lost = 'science-3-explain/voices/packs.json'; await kv.delete('f:' + site.files[lost]); r = await at('/' + lost); ok('ملف ضاع من المخزن: يُعرض من GitHub بلا بصمة', r.status === 200 && sha(await body(r)) === site.files[lost] && !r.headers.get('etag'), r.status);
  // إصدار لا يكتمل أبدًا: يتعب بعد ثلاثين محاولة، ثم مرة كل ساعة
  release('aaaaaaaaaaa5', { [pk]: Buffer.concat([p2, p2]) }); over[pk] = p2; await worker.scheduled({ cron: '*/5 * * * *' }); s = await until(s => s.tries >= 30, 45000); await wait(300); const n = asked.length; await worker.scheduled({ cron: '*/5 * * * *' }); await wait(500);
  ok('إصدار لا يكتمل: يتوقف بعد ثلاثين محاولة ولا يُتعب GitHub', s.tries === 30 && asked.length === n + 1 && (await js('/status')).id === 'aaaaaaaaaaa3', [s, asked.length - n]);
  over = {}; await js('/update'); s = await until(s => s.id === site.id); await wait(600); ok('والعودة إلى الإصدار الأول تعمل', s.id === site.id && sha(await body(await at('/2'))) === site.files['we-can-3-explain-2.html'] && sha(await body(await at('/' + lost))) === site.files[lost], s);
  await mf.dispose(); git.close(); console.log(bad ? 'FAILED ' + bad : 'OK'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
