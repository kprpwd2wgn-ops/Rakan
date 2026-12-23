// يجرّب «نداء المهمة» كاملًا: جوال وآيباد في متصفح واحد، وخدمة الإيصال بينهما (tools/mission-relay.js)، وتنبيهات تُسلَّم لعامل الخدمة.
// usage: node tools/mission-play.js [اسم التجربة ...] [--shots <folder>]
// PORT منفذ الصفحات (8090)، وخدمتا الإيصال على PORT+1000 وPORT+1500، وخدمة التنبيهات على PORT+2000.
// منفذ فردي (PORT=8091): بلا خدمة توقظ الآيباد، فيعمل البرنامج وهو مفتوح فقط، وتعمل تجربة open بدل closed وrest وapple.
// ومع خدمة ntfy حقيقية تعمل على PORT+1000: NTFY=1 node tools/mission-play.js
// ومع خدمتنا نفسها (src/mission/relay/worker.js) في برنامج Cloudflare المحلي: WORKER=<مجلد فيه npm i miniflare> node tools/mission-play.js
// والصفحة المنشورة نفسها مع الخدمات الحقيقية (بلا تنبيهات الويب): LIVE=1 node tools/mission-play.js ring media cancel
// ومثلها قبل النشر، من الملفات المحلية: PUBLIC=1 node tools/mission-play.js ring media cancel
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { chromium } = require('playwright');
const { relay, pushService } = require('./mission-relay.js');
const ROOT = path.join(__dirname, '..'), PORT = +(process.env.PORT || 8090), PUB = !!process.env.PUBLIC, LIVE = !!process.env.LIVE || PUB, OWN = process.env.WORKER, REAL = LIVE || !!OWN || !!process.env.NTFY, WAKE = !LIVE && PORT % 2 === 0, args = process.argv.slice(2);
const si = args.indexOf('--shots'), SHOTS = si >= 0 ? args.splice(si, 2)[1] : ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const SITE = PUB ? 'http://nida.localhost:' + PORT + '/mission/' : LIVE ? 'https://kprpwd2wgn-ops.github.io/Rakan/mission/' : 'http://127.0.0.1:' + PORT + '/mission/';
const wait = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (Linux; Android 14; Phone) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36' };
const IPAD = { viewport: { width: 1180, height: 820 }, userAgent: 'Mozilla/5.0 (Linux; Android 14; Tablet) AppleWebKit/537.36 Chrome/140 Safari/537.36' };
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', IPAD_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';

let web, rel, rel2, own, ps, browser, n = 0; const dev = {}, results = [], wire = [];
async function device(kind, opt = {}, o = {}) {
  const id = kind + (++n), ctx = await browser.newContext({ locale: 'ar', timezoneId: 'Asia/Riyadh', hasTouch: true, ...(kind === 'phone' ? PHONE : IPAD), ...opt, permissions: o.perms || ['notifications', 'microphone', 'clipboard-read', 'clipboard-write', 'screen-wake-lock'] });
  const sub = ps && ps.make(id);
  await ctx.addInitScript(({ sub, home }) => {
    if (!sub) delete self.PushManager;
    if (home) { Object.defineProperty(navigator, 'standalone', { get: () => home === 2 }); Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }); } window.__played = []; window.__noise = 0; const P = AudioBufferSourceNode.prototype, st = P.start;
    P.start = function (...a) { if (this.buffer && !this.loop) window.__played.push(+this.buffer.duration.toFixed(2)); else window.__noise++; return st.apply(this, a); };
    if (!self.PushManager) return;
    const S = () => ({ endpoint: sub.endpoint, toJSON: () => ({ endpoint: sub.endpoint, keys: sub.keys }), unsubscribe: async () => { localStorage.removeItem('fakesub'); return true; } });
    PushManager.prototype.subscribe = async () => { localStorage.setItem('fakesub', '1'); return S(); }; PushManager.prototype.getSubscription = async () => localStorage.getItem('fakesub') ? S() : null;
  }, { sub, home: o.home || 0 });
  const d = dev[id] = { id, ctx, errors: [], got: [] }, base = await ctx.newPage(), cdp = await ctx.newCDPSession(base), regs = new Map();
  cdp.on('ServiceWorker.workerRegistrationUpdated', e => e.registrations.forEach(r => r.isDeleted ? regs.delete(r.registrationId) : regs.set(r.registrationId, r))); await cdp.send('ServiceWorker.enable');
  d.push = async text => { d.got.push(text.length); const r = [...regs.values()].find(r => r.scopeURL.includes('/mission/')); if (r) await cdp.send('ServiceWorker.deliverPushMessage', { origin: 'http://127.0.0.1:' + PORT, registrationId: r.registrationId, data: text }).catch(() => {}); };
  d.open = async url => {
    const p = d.page = await ctx.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => d.errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') d.errors.push(m.type() + ': ' + m.text()); });
    await p.goto(SITE + url); return p;
  };
  d.worker = f => { const w = ctx.serviceWorkers()[0]; return w ? w.evaluate(f) : null; };
  d.notes = () => d.worker(async () => (await self.registration.getNotifications()).map(n => ({ t: n.title, b: n.body, silent: !!n.silent })));
  d.db = (s, k) => d.page.evaluate(([s, k]) => k ? DB.get(s, k) : DB.all(s), [s, k]);
  d.shot = name => SHOTS && d.page.screenshot({ path: path.join(SHOTS, name + '.png') });
  return d;
}
const until = async (f, ms = 8000, step = 60) => { const t = Date.now(); let v; while (!(v = await f()) && Date.now() - t < ms) await wait(step); return v; };
const text = (d, s) => d.page.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, s);
// جوال وآيباد مربوطان وجاهزان
async function pair(o = {}) {
  const phone = await device('phone', {}, o.phone), p = await phone.open(''); await p.click('[data-a=mine]'); await p.waitForSelector('.qr'); const code = (await phone.db('kv', 'cfg')).code;
  const ipad = await device('ipad', o.size || {}, o.ipad), q = await ipad.open('ipad.html#' + code); await q.waitForSelector('[data-a=ready]'); await q.click('[data-a=ready]'); await q.waitForSelector('.idle .today');
  await p.waitForSelector('[data-a=test]'); await p.click('[data-a=home]'); await until(async () => /مفتوح/.test(await text(phone, '.dock b'))); return { phone, ipad, p, q, code };
}
const pick = async (p, id) => { if (!await p.locator(`[data-a=ready][data-v=${id}]`).count()) await p.click('[data-a=allready]'); await p.click(`[data-a=ready][data-v=${id}]`); await p.click('[data-a=send]'); };
const last = async d => (await d.db('calls')).sort((a, b) => b.at - a.at)[0];
const near = (a, b) => Math.abs(a - b) < .06;

const T = {
  // الربط بالرابط، وبلوحة الأرقام، والرابط في الجهاز الخطأ، ورابط قديم بعد ربط جديد
  async link(ok) {
    const { phone, ipad, p, q, code } = await pair(); ok('الجوال يعرف أن الآيباد مفتوح', /مفتوح في الآيباد/.test(await text(phone, '.dock')));
    ok('الجوال يعرف أن صوت الآيباد يعمل', await until(async () => /سيرنّ فورًا/.test(await text(phone, '.dock')))); if (WAKE) ok('تنبيهات الآيباد مسجّلة', (await ipad.db('kv', 'subOn')).chans === 'a');
    const two = await device('phone'), t = await two.open(''); await t.click('[data-a=havecode]'); for (const c of code) await t.click(`[data-a=key][data-v="${c}"]`); await t.waitForSelector('#pad'); ok('جوال ثانٍ بالرمز نفسه', (await two.db('kv', 'cfg')).key.toString() === (await phone.db('kv', 'cfg')).key.toString());
    ok('الجوال الثاني يرى الآيباد', await until(async () => /مفتوح في الآيباد/.test(await text(two, '.dock'))));
    await p.goto(SITE + 'ipad.html#' + code); ok('رابط الآيباد في الجوال نفسه: يشرح ولا يخرّب', /للآيباد/.test(await p.waitForSelector('h2').then(h => h.innerText())) && (await phone.db('kv', 'cfg')).role === 'phone');
    const pad2 = await device('ipad'), r = await pad2.open('ipad.html'); await r.waitForSelector('.keys'); for (const c of '1234') await r.click(`[data-a=key][data-v="${c}"]`); await r.click('[data-a=key][data-v=x]'); ok('المسح في لوحة الأرقام', /كُتب 3/.test(await r.getAttribute('.code', 'aria-label'))); await pad2.shot('ipad-keys'); await r.click('[data-a=key][data-v=x]'); await r.click('[data-a=key][data-v=x]'); await r.click('[data-a=key][data-v=x]');
    for (const c of code) await r.click(`[data-a=key][data-v="${c}"]`); await r.waitForSelector('[data-a=ready]'); ok('الربط بالأرقام', (await pad2.db('kv', 'cfg')).t.a === (await ipad.db('kv', 'cfg')).t.a);
    await q.evaluate(async () => { await kv('cfg', await makeCfg('ipad', '999988887777')); }); await q.reload(); await q.waitForSelector('.idle'); ok('رابط قديم في الأيقونة لا يمحو ربطًا أحدث', (await ipad.db('kv', 'cfg')).code === '999988887777');
    return [phone, ipad, two, pad2];
  },
  // مهمة جاهزة والبرنامج مفتوح: رنين، ثم «بدأت المهمة الآن»، ثم جملة المهمة، ويعيد حتى يلمس
  async ring(ok) {
    const { phone, ipad, p, q } = await pair(), [now, hw] = await q.evaluate(async () => [(await SND.clip('now')).duration, (await SND.clip('homework')).duration]);
    const t0 = Date.now(); await pick(p, 'homework'); await q.waitForSelector('.call.ring'); const lag = Date.now() - t0; ok('النداء يصل خلال ثانيتين (' + lag + ' ملي ثانية)', lag < 2500);
    ok('النص والعنوان', /بدأت المهمة الآن/.test(await text(ipad, 'h1')) && /حل الواجب/.test(await text(ipad, '.card'))); await phone.shot('phone-sent'); await ipad.shot('ipad-ring');
    ok('الرنين ثم الجملتان', await until(() => q.evaluate(() => __played.length >= 2 && __noise > 20))); const pl = await q.evaluate(() => __played); ok('جملة «بدأت المهمة الآن» ثم جملة الواجب', near(pl[0], now) && near(pl[1], hw));
    ok('يعيد النداء وحده', await until(() => q.evaluate(() => __played.length >= 4), 16000)); ok('الجوال: وصل', await until(async () => /وصل النداء/.test(await text(phone, '.sheet h3')))); ok('تنبيه النظام صامت لأن الصفحة ترنّ', (await ipad.notes()).every(n => n.silent));
    ok('كل مكان في شاشة النداء قابل للمس (سفاري)', await q.evaluate(() => [...document.querySelectorAll('.call h1,.call .card,.call .touch,.call')].every(e => getComputedStyle(e).cursor === 'pointer'))); await q.touchscreen.tap(60, 60); await q.waitForSelector('.call:not(.ring)'); const c = await q.evaluate(() => __played.length); await wait(4200); ok('اللمسة توقف الرنين', await q.evaluate(() => __played.length) === c); ok('التنبيه أُزيل بعد اللمسة', (await ipad.notes()).length === 0); await ipad.shot('ipad-calm');
    await q.click('[data-a=hearcall]'); ok('«اسمع مرة ثانية» يقول الجملتين', await until(() => q.evaluate(c => __played.length >= c + 2, c)));
    await q.click('[data-a=start]'); ok('الجوال: بدأ المهمة', await until(async () => /بدأ المهمة/.test(await text(phone, '.sheet h3')))); await wait(1300); ok('العدّاد يعدّ', /[١-٩]/.test(await text(ipad, '#tm'))); await ipad.shot('ipad-run');
    await q.click('[data-a=done]'); ok('الجوال: أنهى المهمة', await until(async () => /أنهى المهمة/.test(await text(phone, '.sheet h3')))); ok('شاشة أحسنت', /أحسنت/.test(await text(ipad, 'h1'))); await wait(500); await ipad.shot('ipad-fin'); const k = await last(phone); ok('الأوقات محفوظة في الجوال', k.sent && k.got && k.start && k.done && k.dur > 900 && k.dur < 9000);
    await q.click('[data-a=ready]'); await q.waitForSelector('.today button.ok'); await ipad.shot('ipad-idle'); await p.click('.sheet .btn[data-a=close]'); ok('السجل في الجوال', /أنهاها/.test(await text(phone, '#log'))); ok('أول المهمات الجاهزة هي المستعملة', await p.getAttribute('#ready .tile', 'data-v') === 'homework');
    return [phone, ipad];
  },
  // نص وصورة وصوت مسجّل: تصل كما هي، ولا يمر منها شيء مقروء
  async media(ok) {
    const { phone, ipad, p, q } = await pair(); const jpg = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 3000; c.height = 2000; const x = c.getContext('2d'); for (let i = 0; i < 900; i++) { x.fillStyle = `hsl(${i * 37 % 360} 70% 60%)`; x.fillRect(i * 97 % 3000, i * 61 % 2000, 180, 120); } return c.toDataURL('image/jpeg', .95).split(',')[1]; });
    const f = path.join(require('os').tmpdir(), 'mission-photo.jpg'); fs.writeFileSync(f, Buffer.from(jpg, 'base64')); await p.fill('#tx', 'حل صفحة ٣٥ من كتاب الرياضيات'); await p.click('.tool[data-a=pic]'); await p.setInputFiles('#fpic', f); await p.waitForSelector('.disc img');
    await p.click('.tool[data-a=voice]'); await p.click('[data-a=rec]'); await wait(2300); ok('عدّاد التسجيل', /٢/.test(await text(phone, '#rw'))); await phone.shot('phone-rec'); await p.click('[data-a=rec]'); await p.waitForSelector('.wave'); await p.click('[data-a=playvoice]'); ok('يُسمع التسجيل في الجوال', await until(() => p.evaluate(() => __played.length > 0))); await phone.shot('phone-voice'); await p.click('.in [data-a=close]'); await phone.shot('phone-ready');
    const mark = wire.length; await p.click('[data-a=send]'); await q.waitForSelector('.call.ring .photo img'); const a = await last(phone), hash = d => d.page.evaluate(async id => { const m = await DB.get('media', id), h = async b => hex(await crypto.subtle.digest('SHA-256', b)); return [await h(m.img.b), await h(m.aud.b), m.img.b.byteLength, m.aud.d]; }, a.id), h1 = await hash(phone), h2 = await until(() => hash(ipad).catch(() => null));
    ok('الصورة والصوت وصلا كما هما (' + Math.round(h1[2] / 1024) + ' ك.ب، ' + h1[3] + ' ث)', h1.join() === h2.join()); ok('الصورة صُغّرت', h1[2] < 650000); ok('صوت الأم يُسمع بعد «بدأت المهمة الآن»', await until(() => q.evaluate(d => __played.length > 1 && Math.abs(__played[1] - d) < .15, h1[3]))); await ipad.shot('ipad-photo');
    if (!REAL) { const seen = wire.slice(mark).join('\n'); ok('لا شيء مقروء يمر في الخدمة', seen.length > 50000 && !/حل صفحة|JFIF|"x":|"t":/.test(seen) && !seen.includes(encodeURIComponent('حل'))); }
    await q.touchscreen.tap(60, 60); await q.waitForSelector('.call:not(.ring)'); await q.click('.photo'); await q.waitForSelector('.zoom'); await ipad.shot('ipad-zoom'); await q.touchscreen.tap(500, 500); ok('لمسة ثانية تكبّر أكثر', await until(() => q.locator('.zoom.x2').count())); await q.click('[data-a=unzoom]'); ok('الصورة تُكبَّر وتُغلق', await q.locator('.zoom').count() === 0); await q.click('[data-a=start]'); await q.waitForSelector('.run .photo img');
    await p.waitForSelector('.trail'); await p.click('.sheet [data-a=close].round'); await p.waitForSelector('.veil', { state: 'detached' });
    // المحفوظة: بصورتها وصوتها، وترسل من جديد
    await p.fill('#tx', 'رتب مكتبك'); await p.click('.tool[data-a=pic]'); await p.setInputFiles('#fpic', f); await p.waitForSelector('.disc img'); await p.click('[data-a=save]'); await p.waitForSelector('[data-a=saved] img'); await p.click('[data-a=clear]'); await p.reload(); await p.click('[data-a=saved]'); ok('المهمة المحفوظة تعود بنصها وصورتها', await until(async () => await p.inputValue('#tx') === 'رتب مكتبك' && await p.locator('#pad .disc img').count() === 1)); await p.click('[data-a=send]'); await q.waitForSelector('.call.ring .photo img'); ok('المحفوظة وصلت', /رتب مكتبك/.test(await text(ipad, '.card')));
    return [phone, ipad];
  },
  // البرنامج مغلق في الآيباد: تنبيه النظام بصوته، ثم يعود، ثم يفتحه الطفل
  async closed(ok) {
    if (!WAKE) return []; const { phone, ipad, p, q } = await pair(); await q.close(); await pick(p, 'food'); const ns = await until(async () => { const n = await ipad.notes(); return n.length && n; }); ok('التنبيه: العنوان والنص والصوت', ns && /بدأت المهمة الآن/.test(ns[0].t) && /الطعام جاهز/.test(ns[0].b) && !ns[0].silent); ok('الجوال: وصل وهو مغلق', await until(async () => /وصل النداء/.test(await text(phone, '.sheet h3'))));
    await ipad.worker(() => { self.__n = 0; const f = self.registration.showNotification.bind(self.registration); ServiceWorkerRegistration.prototype.showNotification = function (...a) { self.__n++; return f(...a); }; }).catch(() => {});
    if (!REAL || OWN) { ok('تذكير بعد دقيقة (سُرّعت) لأنه لم يردّ', await until(async () => (await ipad.notes()).some(n => /ما زالت بانتظارك/.test(n.t)), 14000)); ok('التنبيهات لا تتراكم', (await ipad.notes()).length === 1); }
    await ipad.worker(async () => { const [n] = await self.registration.getNotifications(); self.dispatchEvent(new NotificationEvent('notificationclick', { notification: n })); }); await wait(300);
    const q2 = await ipad.open('ipad.html'); await q2.waitForSelector('.call'); ok('الضغط على التنبيه يفتح المهمة', /الطعام جاهز/.test(await text(ipad, '.card'))); ok('ويطلب لمسة ليسمع (نظام الآيباد)', await until(async () => /المس الشاشة لتسمع/.test(await text(ipad, '.touch')))); await ipad.shot('ipad-touch');
    const food = await q2.evaluate(async () => { const r = await fetch('voices/food.mp3'); return (await new OfflineAudioContext(1, 1, 48000).decodeAudioData(await r.arrayBuffer())).duration; }); await q2.mouse.click(590, 60); ok('اللمسة الأولى تُسمعه المهمة', await until(() => q2.evaluate(d => __played.some(x => Math.abs(x - d) < .06), food))); ok('التنبيه أُزيل', await until(async () => (await ipad.notes()).length === 0));
    ok('التذكير توقف', await until(async () => (await ipad.db('kv', 'subOn')).chans === 'a')); await q2.click('[data-a=start]'); ok('الجوال: بدأ', await until(async () => /بدأ المهمة/.test(await text(phone, '.sheet h3')))); ok('التنبيه أصغر من ٤ كيلوبايت', Math.max(...ipad.got) < 3900);
    return [phone, ipad];
  },
  // الأم تلغي، وتنادي مرة أخرى
  async cancel(ok) {
    const { phone, ipad, p, q } = await pair(); await pick(p, 'room'); await q.waitForSelector('.call.ring'); await p.click('[data-a=cancel]'); await q.waitForSelector('.idle'); ok('الإلغاء يوقف الرنين ويعيد الشاشة', true); ok('الجوال: أُلغي', await until(async () => /أُلغي/.test(await text(phone, '.sheet h3')))); const c = await q.evaluate(() => __played.length); await wait(3500); ok('لا صوت بعد الإلغاء', await q.evaluate(() => __played.length) <= c); ok('لا تبقى المهمة الملغاة في الشاشة', await q.locator('.today button').count() === 0);
    await p.click('.sheet .btn[data-a=close]'); await pick(p, 'bag'); await q.waitForSelector('.call.ring'); await until(async () => (await last(phone)).got); await p.click('[data-a=recall]'); await until(async () => (await ipad.db('calls')).filter(c => c.x === 'تجهيز الحقيبة').length === 2); await wait(300); await q.click('[data-a=start]'); await q.click('[data-a=done]'); await q.click('[data-a=ready]'); await q.waitForSelector('.idle'); await wait(800); ok('النداء المُعاد لا يرنّ مرتين', await q.locator('.idle .today button').count() === 1); await p.click('.sheet .round'); ok('الأول في السجل: أُعيد', /أُعيد/.test(await text(phone, '#log')));
    // مهمتان: الثانية ترنّ فوق الأولى، ثم تعود الأولى التي لم يُردّ عليها
    await pick(p, 'water'); await q.waitForSelector('.call.ring'); await p.click('.sheet .round'); await wait(1100); await pick(p, 'teeth'); await until(async () => /تنظيف الأسنان/.test(await text(ipad, '.card'))); await q.click('[data-a=start]'); await q.click('[data-a=done]'); await q.click('[data-a=ready]'); ok('المهمة التي لم يُردّ عليها تعود وترنّ', await until(async () => /شرب الماء/.test(await text(ipad, '.call.ring .card'))));
    return [phone, ipad];
  },
  // انقطاع الإنترنت: الجوال، ثم الآيباد
  async offline(ok) {
    const { phone, ipad, p, q } = await pair(); await phone.ctx.setOffline(true); await pick(p, 'read'); ok('الجوال يقول إن الإرسال فشل', await until(async () => /لم يُرسل/.test(await text(phone, '.sheet h3')), 12000)); ok('ويذكر السبب', /لا يوجد اتصال/.test(await text(phone, '.warn'))); await phone.shot('phone-offline'); await phone.ctx.setOffline(false); await p.click('[data-a=retry]'); await q.waitForSelector('.call.ring'); ok('أعيدي الإرسال ينجح', /وقت القراءة/.test(await text(ipad, '.card'))); await p.click('.sheet .round');
    await ipad.ctx.setOffline(true); await q.click('[data-a=start]'); await wait(300); await q.click('[data-a=done]'); await wait(400); await q.click('[data-a=ready]'); await pick(p, 'plants'); ok('الجوال: أُرسل ولم يصل بعد', await until(async () => /أُرسل النداء/.test(await text(phone, '.sheet h3')))); await wait(3500); await ipad.ctx.setOffline(false); await q.evaluate(() => dispatchEvent(new Event('online'))); ok('الآيباد يأخذ ما فاته حين يعود الاتصال', await until(async () => /سقي النباتات/.test(await text(ipad, '.call .card')), 15000));
    ok('«بدأ» و«أنهى» وصلا بعد عودة الاتصال', await until(async () => { const c = (await phone.db('calls')).find(c => c.x === 'وقت القراءة'); return c && c.start && c.done; }, 15000));
    phone.errors = phone.errors.filter(e => !/ERR_INTERNET_DISCONNECTED|warning: send/.test(e)); ipad.errors = ipad.errors.filter(e => !/ERR_INTERNET_DISCONNECTED/.test(e)); return [phone, ipad];
  },
  // الخدمة مشغولة لحظة: يعيد الإرسال، ولا يضيع خبر «بدأ» ولو فشلت كل المحاولات
  async busy(ok) {
    if (REAL) return []; const { phone, ipad, p, q } = await pair(), { t } = await phone.db('kv', 'cfg'), busy = (n, ch) => { rel.setBusy(n, [t[ch]]); rel2.setBusy(n, [t[ch]]); }; busy(1, 'a'); const t0 = Date.now(); await pick(p, 'toys'); await q.waitForSelector('.call.ring'); ok('الخدمة مشغولة: وصل النداء بعد ' + ((Date.now() - t0) / 1000).toFixed(0) + ' ث', true); await until(async () => (await last(phone)).got);
    busy(3, 'b'); await q.click('[data-a=start]'); ok('«بدأ» محفوظ في الآيباد بعد ثلاث محاولات', await until(async () => ((await ipad.db('kv', 'outbox')) || []).length === 1, 20000, 200)); ok('ثم يصل إلى الجوال وحده', await until(async () => (await last(phone)).start, 25000, 200)); ok('ولا يبقى شيء محفوظ', await until(async () => !((await ipad.db('kv', 'outbox')) || []).length));
    for (const d of [phone, ipad]) d.errors = d.errors.filter(e => !/429/.test(e)); return [phone, ipad];
  },
  // خدمتان معًا: لا تتكرر المهمة، وإذا توقفت واحدة وصلت كل المهمة (بصورتها) من الأخرى
  async spare(ok) {
    if (REAL) return []; const { phone, ipad, p, q } = await pair(), ours = Object.values((await phone.db('kv', 'cfg')).t); await q.evaluate(() => { self.__go = 0; const f = takeCall; takeCall = (...a) => { __go++; return f(...a); }; });
    await pick(p, 'homework'); await q.waitForSelector('.call.ring'); await wait(700); ok('وصلت من الخدمتين فأُخذت مرة واحدة', await q.evaluate(() => __go) <= (WAKE ? 2 : 1) && (await ipad.db('calls')).filter(c => !c.test).length === 1); await q.click('[data-a=start]'); await q.click('[data-a=done]'); await q.click('[data-a=ready]'); await until(async () => (await last(phone)).done); await p.click('.sheet .round');
    rel.setDown(ours); await wait(300); ok('توقفت الأولى: الجوال ما زال متصلًا', !/لا يوجد إنترنت/.test(await text(phone, '.dock')) && await q.evaluate(() => NET.state) === 'on'); const jpg = path.join(ROOT, 'mission/icon-512.png'); await p.fill('#tx', 'افتح الباب'); await p.click('.tool[data-a=pic]'); await p.setInputFiles('#fpic', jpg); await p.waitForSelector('.disc img');
    const t0 = Date.now(); await p.click('[data-a=send]'); await q.waitForSelector('.call.ring .photo img'); ok('وصلت المهمة بصورتها من الثانية (' + (Date.now() - t0) + ' ملي ثانية)', Date.now() - t0 < 4000); await q.click('[data-a=start]'); ok('الجوال: بدأ', await until(async () => (await last(phone)).start));
    rel.setDown(null); rel2.setDown(ours); ok('ثم عادت الأولى وتوقفت الثانية: يعود الاتصال وحده', await until(() => q.evaluate(() => NET.state === 'on'), 9000)); await until(() => p.evaluate(() => NET.state === 'on'), 9000); await q.click('[data-a=done]'); ok('الجوال: أنهى', await until(async () => (await last(phone)).done)); rel2.setDown(null);
    for (const d of [phone, ipad]) d.errors = d.errors.filter(e => !/ERR_(EMPTY_RESPONSE|CONNECTION_RESET|CONNECTION_CLOSED|INCOMPLETE_CHUNKED_ENCODING|SOCKET_NOT_CONNECTED)/.test(e)); return [phone, ipad];
  },
  // بلا خدمة توقظ الآيباد: لا يطلب إذن التنبيهات، وتقول الشاشات الحقيقة، وتنتظره المهمة حتى يفتحه
  async open(ok) {
    if (WAKE) return []; const phone = await device('phone'), p = await phone.open(''); await p.click('[data-a=mine]'); await p.waitForSelector('.qr'); const code = (await phone.db('kv', 'cfg')).code, ipad = await device('ipad'), q = await ipad.open('ipad.html#' + code); await q.waitForSelector('[data-a=ready]');
    ok('الآيباد جاهز بلا خطوة تنبيهات، ويشرح', /جاهز/.test(await text(ipad, 'h2')) && /ما دام البرنامج مفتوحًا/.test(await text(ipad, '.setup p')) && await q.locator('[data-a=enable],[data-a=tryclosed]').count() === 0); await ipad.shot('open-ipad-ready'); await p.waitForSelector('[data-a=test]'); ok('الجوال يقول: اتركيه مفتوحًا', /مفتوحًا على شاشة الآيباد/.test(await text(phone, '#lk'))); await phone.shot('open-phone-linked'); await q.click('[data-a=ready]'); await q.waitForSelector('.idle .today'); ok('الشاشة تبقى مضاءة من نفسها', await q.evaluate(() => PREF.lamp) === 1 && await until(() => q.evaluate(() => !('wakeLock' in navigator) || !!LAMP))); await ipad.shot('open-ipad-idle');
    await q.click('[data-a=settings]'); ok('إعدادات الآيباد: يرنّ وهو مفتوح', /ما دام البرنامج مفتوحًا/.test(await text(ipad, '.panel')) && await q.locator('.panel [data-a=totry]').count() === 1); await ipad.shot('open-ipad-settings'); await q.click('[data-a=closepanel]');
    await p.click('[data-a=home]'); await p.click('[data-a=settings]'); ok('إعدادات الجوال بلا زر تنبيهات لا يعمل', await p.locator('[data-a=push]').count() === 0); await p.click('[data-a=help]'); ok('المساعدة تقول إنه لا يرنّ وهو مغلق', /لا يرنّ/.test(await text(phone, '.help')) && !/ntfy|undefined|\$\{/.test(await text(phone, '.help'))); await phone.shot('open-phone-help'); await p.click('.sheet .round'); await p.click('.tool[data-a=alarm]'); ok('صوت النداء: يعيده وهو مفتوح', /خمس دقائق/.test(await text(phone, '.switch small'))); await p.click('.sheet .round');
    const s = await device('ipad', { userAgent: IPAD_UA }, { home: 1 }), r = await s.open('ipad.html#' + code); await r.waitForSelector('.steps'); ok('الآيباد في سفاري: خطوات الإضافة وسببها', /يملأ الشاشة/.test(await text(s, '.setup p'))); await s.shot('open-ipad-install'); const h = await device('ipad', { userAgent: IPAD_UA }, { home: 2 }), k = await h.open('ipad.html#' + code); await k.waitForSelector('[data-a=ready]'); ok('ومن الشاشة الرئيسية: جاهز مباشرة', true); await r.close(); await k.close();
    await q.close(); await p.evaluate(() => { LINK.open = 0; LINK.last = 0; }); await p.click('[data-a=dock]'); ok('الجوال يعرف أنه مغلق', await until(async () => /البرنامج مغلق في الآيباد/.test(await text(phone, '.dock')) && /افتحيه/.test(await text(phone, '.dock')))); await phone.shot('open-phone-shut');
    await pick(p, 'food'); await until(async () => /أُرسل النداء/.test(await text(phone, '.sheet h3'))); await p.evaluate(async () => { const c = (await DB.all('calls')).sort((a, b) => b.at - a.at)[0]; await DB.put('calls', c.id, { ...c, sent: Date.now() - 30000 }); await update(c.id); }); ok('ويقول ما العمل إذا لم يصل', /مفتوح على الآيباد/.test(await text(phone, '.warn'))); await phone.shot('open-phone-late');
    const q2 = await ipad.open('ipad.html'); await q2.waitForSelector('.call'); ok('تصل المهمة حين يُفتح', /الطعام جاهز/.test(await text(ipad, '.card'))); ok('الجوال: وصل', await until(async () => /وصل النداء/.test(await text(phone, '.sheet h3')))); await q2.touchscreen.tap(60, 60); ok('وتُسمع بأول لمسة', await until(() => q2.evaluate(() => __played.length > 1)));
    // لمسة أسرع من ربع ثانية، قبل أن تعرف الصفحة هل صوتها يعمل: تُسمعه المهمة ولا تُسكتها
    await q2.click('[data-a=start]'); await q2.click('[data-a=done]'); await q2.waitForSelector('.fin'); await q2.close(); await p.click('.sheet .round'); await pick(p, 'water'); await until(async () => /أُرسل النداء/.test(await text(phone, '.sheet h3'))); await ipad.ctx.addInitScript(() => { const w = setInterval(() => { const c = document.querySelector('.call:not(.run)'); if (!c) return; clearInterval(w); window.__early = performance.now(); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); }, 5); });
    const q3 = await ipad.open('ipad.html'); await until(() => q3.evaluate(() => window.__early)); await wait(600); ok('لمسة سريعة جدًا لا تُنهي النداء بلا صوت', await q3.evaluate(() => !!NOW && NOW.calm && !NOW.wait && NOW.run === 0 && !/لتسمع/.test(document.body.innerText)) && await until(async () => /وصل النداء/.test(await text(phone, '.sheet h3')))); return [phone, ipad, s, h];
  },
  // آيباد يخرج من البرنامج ويعود إليه: نظامه قد يُسكت الصوت القديم، فيطلب لمسة تفتح صوتًا جديدًا، والنداء قبلها يرنّ ويطلبها معًا
  async nap(ok) {
    const { phone, ipad, p, q } = await pair({ size: { userAgent: IPAD_UA }, ipad: { home: 2 } }), dock = re => until(async () => re.test(await text(phone, '.dock')), 9000);
    const hide = v => q.evaluate(v => { for (const [k, x] of [['hidden', v], ['visibilityState', v ? 'hidden' : 'visible']]) Object.defineProperty(document, k, { configurable: true, get: () => x }); document.dispatchEvent(new Event('visibilitychange')); }, v), away = async () => { await q.evaluate(() => { window.__old = SND.ctx; }); await hide(true); await wait(300); await hide(false); };
    await dock(/سيرنّ فورًا/); await away(); await q.waitForSelector('.idle .wake'); ok('بعد العودة إلى البرنامج يطلب لمسة', /ينتظر لمسة/.test(await text(ipad, '#net'))); ok('والجوال يعرف', await dock(/ينتظر لمسة/)); await ipad.shot('nap-wake'); const n0 = await q.evaluate(() => __noise);
    await q.touchscreen.tap(60, 300); ok('لمسة في أي مكان تفتح صوتًا جديدًا وتغلق القديم', await until(() => q.evaluate(() => SND.ctx !== __old && SND.sure && __old.state === 'closed'))); await q.waitForSelector('.idle .today'); ok('وتعود شاشة الانتظار وحدها، ويُسمع الإقلاع', await until(() => q.evaluate(n => __noise > n && SND.live.size > 0, n0), 1500)); ok('والجوال يعرف أنه جاهز', await dock(/سيرنّ فورًا/));
    await away(); await q.waitForSelector('.idle .wake'); const n1 = await q.evaluate(() => __noise); await pick(p, 'food'); await q.waitForSelector('.call.ring'); ok('نداء قبل اللمسة: يرنّ بالصوت القديم ويطلب لمسة', await until(() => q.evaluate(n => __noise > n + 10, n1)) && await until(async () => /المس الشاشة لتسمع/.test(await text(ipad, '.touch')))); await ipad.shot('nap-ring');
    await q.touchscreen.tap(60, 60); await q.waitForSelector('.call:not(.ring)'); await q.evaluate(() => { __played.length = 0; }); ok('اللمسة توقف الرنين ويقول الصوت الجديد المهمة', await until(() => q.evaluate(() => SND.ctx !== __old && SND.sure && !!SND.voice)) && await until(() => q.evaluate(() => __played.length >= 1))); ok('الجوال: وصل', await until(async () => /وصل النداء/.test(await text(phone, '.sheet h3'))));
    await q.click('[data-a=start]'); await q.click('[data-a=done]'); await q.click('[data-a=ready]'); await q.waitForSelector('.idle .today'); await q.evaluate(() => Object.defineProperty(SND.ctx, 'currentTime', { get: () => 7 })); ok('صوت واقف: يطلب لمسة وحده', await until(() => q.locator('.idle .wake').count(), 7000)); await q.click('[data-a=awake]', { force: true }); await q.waitForSelector('.idle .today');
    await q.click('[data-a=settings]'); await q.click('.panel [data-a=mute]'); ok('صفحة «لا يصدر صوت؟»', await q.locator('.steps li').count() === 4 && !/undefined|\$\{/.test(await text(ipad, '.setup'))); await ipad.shot('nap-mute'); const td = await q.evaluate(async () => { __played.length = 0; return (await SND.clip('test')).duration; }); await q.click('[data-a=tryring]'); ok('ويُسمع النداء منها', await until(() => q.evaluate(d => __played.some(x => Math.abs(x - d) < .06), td))); await q.click('[data-a=ready]'); await q.waitForSelector('.idle .today');
    await p.click('.sheet .round'); await q.evaluate(() => { const f = DB.all.bind(DB); DB.all = async (...a) => { const r = await f(...a); await wait(1200); return r; }; idle(); }); await pick(p, 'toys'); await q.waitForSelector('.call.ring'); await wait(1500); ok('نداء يصل أثناء رسم شاشة الانتظار لا يضيع', await q.locator('.call.ring').count() === 1);
    if (WAKE) return [phone, ipad]; const d = await device('ipad', { userAgent: IPAD_UA }, { home: 2, perms: ['notifications'] }), r = await d.open('ipad.html#246813579024'); await r.click('[data-a=ready]'); ok('شاشة لا تبقى مضاءة: يشرح القفل التلقائي', await until(async () => /القفل التلقائي/.test(await text(d, '.setup')))); await d.shot('nap-dark'); await r.click('[data-a=dark]'); await r.waitForSelector('.idle'); await r.reload(); await r.click('[data-a=awake]', { force: true }); await r.waitForSelector('.idle .today'); ok('مرة واحدة فقط', true);
    return [phone, ipad, d];
  },
  // مهمة قديمة لا ترنّ، وبدأ/أنهى ينبّهان الجوال المغلق، والتجربة من الإعدادات، وفكّ الربط
  async rest(ok) {
    if (!WAKE) return []; const { phone, ipad, p, q } = await pair(); await q.evaluate(async () => { const o = { id: 'old1', at: Date.now() - 40 * 60000, x: 'مهمة قديمة', e: '📖', rv: '', snd: 'knock', rep: 1, url: '', img: 0, aud: 0, test: 0 }; await DB.put('calls', 'old1', o); }); await q.reload(); await q.waitForSelector('.idle'); ok('مهمة عمرها ٤٠ دقيقة لا ترنّ', true); await q.click('[data-a=awake]', { force: true }); await q.click('.today .new'); ok('وتُفتح من الشاشة', await until(async () => /قبل ٤٠ دقيقة/.test(await text(ipad, 'h1')))); await q.click('[data-a=start]'); await q.click('.run [data-a=ready]'); ok('«لاحقًا» يبقيها جارية', await until(async () => await q.locator('.today .run').count() === 1));
    await p.click('[data-a=settings]'); await p.click('[data-a=push]'); ok('تنبيهات الجوال تعمل', await until(async () => (await p.getAttribute('.switch', 'aria-checked')) === 'true')); await phone.shot('phone-settings'); await p.click('[data-a=test]'); await q.waitForSelector('.call.ring'); ok('نداء التجربة', /تجربة/.test(await text(ipad, 'h1'))); await q.click('[data-a=teston]'); ok('الجوال: سمعه', await until(async () => /سمعه/.test(await text(phone, '.trail li.on:last-child')))); await p.click('.sheet .btn[data-a=close]');
    await pick(p, 'sleep'); await q.waitForSelector('.call.ring'); await until(async () => (await last(phone)).got); await p.close(); await q.click('[data-a=start]'); ok('الجوال المغلق: تنبيه «بدأ المهمة»', await until(async () => (await phone.notes()).some(n => /بدأ المهمة/.test(n.t) && /وقت النوم/.test(n.b)))); await q.click('[data-a=done]'); ok('الجوال المغلق: تنبيه «أنهى المهمة»', await until(async () => (await phone.notes()).some(n => /أنهى المهمة/.test(n.t)))); const p2 = await phone.open(''); await p2.waitForSelector('#log'); ok('والسجل محدّث عند الفتح', await until(async () => /وقت النوم[\s\S]*أنهاها/.test(await text(phone, 'main'))));
    await q.click('[data-a=ready]'); await q.click('[data-a=settings]'); await q.waitForSelector('.panel'); await ipad.shot('ipad-settings'); const b = await q.locator('[data-hold]').boundingBox(); await q.mouse.move(b.x + 50, b.y + 20); await q.mouse.down(); await wait(900); await q.mouse.up(); await wait(300); ok('ضغطة قصيرة لا تفك الربط', !!(await ipad.db('kv', 'cfg'))); await q.mouse.down(); await q.waitForSelector('.keys'); await q.mouse.up(); ok('ثلاث ثوانٍ تفك الربط', !(await ipad.db('kv', 'cfg'))); await p2.click('[data-a=settings]'); await p2.click('[data-a=help]'); await phone.shot('phone-help'); await p2.click('.sheet .round'); await p2.click('[data-a=settings]'); await p2.click('[data-a=unlink]'); await p2.click('[data-a=unlink]'); await p2.waitForSelector('[data-a=mine]'); ok('الجوال يبدأ من جديد', !(await phone.db('kv', 'cfg')) && (await phone.db('calls')).length === 0);
    return [phone, ipad];
  },
  // أحجام الشاشات: لا شيء يخرج عن العرض، والأزرار المهمة ظاهرة، ومهمة طويلة
  async sizes(ok) {
    const { phone, ipad, p, q } = await pair(), long = 'رتب غرفتك ثم ضع ملابسك في السلة وأعد الكتب إلى الرف واجمع الألعاب في صندوقها ثم اغسل يديك وتعال إلى المطبخ حتى نأكل معًا وبعدها نراجع درس العلوم ونحضّر حقيبة الغد'.slice(0, 200);
    const over = pg => pg.evaluate(() => { const W = innerWidth, bad = [...document.querySelectorAll('button,h1,h2,h3,p,textarea,.card,.code')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.rays') && (r.left < -1 || r.right > W + 1); }).map(e => e.className || e.tagName); return document.documentElement.scrollWidth > W + 1 ? ['page wider', ...bad] : bad; });
    for (const [w, h] of [[390, 844], [320, 568], [430, 932]]) { await p.setViewportSize({ width: w, height: h }); await wait(150); const a = await over(p); ok(`الجوال ${w}: الشاشة الرئيسية` + (a.length ? ' ' + a : ''), !a.length); for (const s of ['voice', 'alarm', 'settings', 'pic']) { await p.click(`[data-a=${s}]`); await wait(350); const b = await over(p); ok(`الجوال ${w}: ${s}` + (b.length ? ' ' + b : ''), !b.length); if (w === 320) await phone.shot('phone-320-' + s); await p.click('.sheet .round'); await wait(120); } if (w === 320) await phone.shot('phone-320'); }
    await p.setViewportSize({ width: 390, height: 844 }); await p.fill('#tx', long); await phone.shot('phone-long'); await p.click('[data-a=send]'); await q.waitForSelector('.call.ring'); const seen = (pg, s) => pg.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.height > 30; }, s);
    for (const [w, h] of [[1180, 820], [820, 1180], [1366, 1024], [744, 1133], [1133, 744], [507, 1180], [390, 844]]) { await q.setViewportSize({ width: w, height: h }); await wait(200); const a = await over(q); ok(`الآيباد ${w}×${h}: النداء الطويل` + (a.length ? ' ' + a : ''), !a.length && await seen(q, '[data-a=start]') && await seen(q, 'h1')); await ipad.shot(`ipad-long-${w}`); }
    if (WAKE) ok('المهمة الطويلة لم تُسقط اشتراك التنبيهات', ipad.got.length > 0 && Math.max(...ipad.got) < 3900); await q.click('[data-a=start]'); for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) { await q.setViewportSize({ width: w, height: h }); await wait(200); const a = await over(q); ok(`الآيباد ${w}×${h}: المهمة الجارية` + (a.length ? ' ' + a : ''), !a.length && await seen(q, '[data-a=done]') && await seen(q, '#tm')); await ipad.shot(`ipad-run-${w}`); }
    await q.click('[data-a=ready]'); for (const [w, h] of [[1180, 820], [820, 1180], [507, 1180], [390, 844]]) { await q.setViewportSize({ width: w, height: h }); await wait(200); const a = await over(q); ok(`الآيباد ${w}×${h}: الانتظار` + (a.length ? ' ' + a : ''), !a.length); await ipad.shot(`ipad-idle-${w}`); }
    await q.setViewportSize({ width: 820, height: 1180 }); await q.click('[data-a=settings]'); const a = await over(q); ok('إعدادات الآيباد' + (a.length ? ' ' + a : ''), !a.length); return [phone, ipad];
  },
  // آيفون وآيباد: خطوات الإضافة، والبرنامج المضاف، والتنبيهات الممنوعة، ومتصفح بلا تنبيهات
  async apple(ok) {
    if (!WAKE) return []; const a = await device('phone', { userAgent: IPHONE_UA }, { home: 1 }), p = await a.open(''); await p.click('[data-a=mine]'); ok('الآيفون في سفاري: خطوات الإضافة', /شاشة جوالك/.test(await text(a, 'h2')) && await p.locator('.steps li').count() === 3); await a.shot('iphone-install'); await p.click('[data-a=create]'); await p.waitForSelector('.qr'); ok('ويمكن الإكمال بلا إضافة', true); await a.shot('phone-pair');
    const b = await device('phone', { userAgent: IPHONE_UA }, { home: 2 }), r = await b.open(''); await r.click('[data-a=mine]'); await r.waitForSelector('.qr'); ok('الآيفون من الشاشة الرئيسية: مباشرة إلى الربط', true); const code = (await b.db('kv', 'cfg')).code;
    const c = await device('ipad', { userAgent: IPAD_UA }, { home: 1 }), q = await c.open('ipad.html#' + code); await q.waitForSelector('.steps'); ok('الآيباد في سفاري: خطوات الإضافة ومعها الرمز', /شاشة الآيباد/.test(await text(c, 'h2')) && (await q.getAttribute('.code', 'aria-label')).replace(/\D/g, '') === code); await c.shot('ipad-install'); ok('الرمز باقٍ في عنوان الصفحة (تحفظه أيقونة الشاشة)', q.url().endsWith('#' + code)); ok('الجوال يقول: فُتح الرابط، أكملي على الآيباد', await until(async () => /أكملي الخطوات/.test(await text(b, '.wait')))); await q.reload(); await q.waitForSelector('.steps'); ok('إعادة فتح الرابط في سفاري: الخطوات نفسها', true);
    const d = await device('ipad', { userAgent: IPAD_UA }, { home: 2, perms: ['microphone'] }), s = await d.open('ipad.html#' + code); await s.waitForSelector('[data-a=enable]'); ok('التنبيهات ممنوعة: يشرح كيف تُفعّل', /ممنوعة|فعّلي النداء/.test(await text(d, 'h2'))); await d.shot('ipad-denied'); const later = s.locator('[data-a=tryview]'); if (await later.count()) { await later.click(); await s.click('[data-a=ready]'); await s.waitForSelector('.idle'); ok('ويعمل وهو مفتوح فقط', await until(async () => /وهو مفتوح/.test(await text(d, '#net')))); }
    ok('الجوال يعرف أن التنبيهات غير مفعّلة', await until(async () => (await b.db('kv', 'peer') || {}).push === 'denied')); return [a, b, c, d];
  },
  // معالجة الصوت: ملف mp3 يتحول إلى صيغتنا بلا تشويه، وبصوت عالٍ
  async sound(ok) {
    const { phone, ipad, p } = await pair(), r = await p.evaluate(async () => {
      const b = await (await fetch('voices/homework.mp3')).arrayBuffer(); SND.unlock(); const src = await decode(b.slice(0)); const quiet = async g => { const x = src.getChannelData(0).map(v => v * g), t = VOICE.finish(Float32Array.from(x), src.sampleRate, false), pcm = ADPCM.dec(new Uint8Array(t.b)); let e = 0, k = 0; for (const v of pcm) if (Math.abs(v) > .01) { e += v * v; k++; } return { d: t.d, r: t.r, rms: Math.sqrt(e / k), peak: Math.max(...Array.from({ length: Math.ceil(pcm.length / 1e4) }, (_, i) => pcm.subarray(i * 1e4, i * 1e4 + 1e4).reduce((m, v) => Math.max(m, Math.abs(v)), 0))) }; };
      const x = VOICE.resample(src.getChannelData(0), src.sampleRate, 32000), y = ADPCM.dec(ADPCM.enc(x)); let s = 0, n = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; n += (x[i] - y[i]) ** 2; }
      let silent = ''; try { VOICE.finish(new Float32Array(48000), 48000, false); } catch (e) { silent = e.message; }
      return { snr: 10 * Math.log10(s / n), d0: src.duration, loud: await quiet(1), low: await quiet(.06), silent };
    });
    ok('التشويه خافت جدًا (نسبة الصوت إليه ' + r.snr.toFixed(1) + ' ديسيبل)', r.snr > 26); ok('المدة محفوظة بعد قص الصمت', r.loud.d <= r.d0 + .05 && r.loud.d > r.d0 - .8); ok('تسجيل خافت يصير عاليًا (' + r.low.rms.toFixed(3) + ' مقابل ' + r.loud.rms.toFixed(3) + ')', Math.abs(r.low.rms - r.loud.rms) < .04 && r.low.rms > .08); ok('لا تشبّع', r.loud.peak <= 1 && r.low.peak <= 1); ok('الصمت يُرفض', r.silent === 'silent');
    await p.fill('#tx', 'اسمع'); await p.click('.tool[data-a=voice]'); await p.setInputFiles('#fvoice', path.join(ROOT, 'mission/voices/homework.mp3')); await p.waitForSelector('.wave'); ok('ملف صوت من الجوال', (await p.locator('.wave span').innerText()).length > 0); await p.setInputFiles('#fvoice', []).catch(() => {}); await p.click('[data-a=again]'); await p.setInputFiles('#fvoice', path.join(ROOT, 'mission/icon-180.png')); ok('ملف ليس صوتًا: رسالة واضحة', await until(async () => /لم أستطع فتح/.test(await text(phone, '.warn')))); await p.click('.sheet .round');
    for (const a of ['rattle', 'knock', 'radio', 'rocket', 'claps']) { const k = await ipad.page.evaluate(a => { const n = __noise; const s = SND.alarm(a); return [s, __noise - n]; }, a); ok(`نداء ${a}: ${k[0]} ث`, k[0] > 1 && k[1] > 1); await wait(k[0] * 300); }
    return [phone, ipad];
  },
};

// خدمتنا في برنامج Cloudflare المحلي، والتأجيل فيها أسرع عشر مرات (FAST)
async function ownRelay() {
  const { Miniflare, convertV4MiniflareOptions: opts } = require(path.join(path.resolve(OWN), 'node_modules/miniflare'));
  const mf = new Miniflare(opts({ host: '127.0.0.1', port: PORT + 1000, modules: true, scriptPath: path.join(ROOT, 'src/mission/relay/worker.js'), compatibilityDate: '2026-12-01', durableObjects: { POSTMAN: { className: 'Postman', useSQLite: true } }, bindings: { LOCAL: '1', FAST: '10' } }));
  await mf.ready; return mf;
}

(async () => {
  web = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => web.listen(PORT, '127.0.0.1', ok)); relay.fast = 10; if (!REAL) rel = await relay(PORT + 1000, wire); if (!LIVE) rel2 = await relay(PORT + 1500, wire); if (OWN) own = await ownRelay(); if (!LIVE) ps = await pushService(PORT + 2000, (id, t) => dev[id] && dev[id].push(t));
  browser = await chromium.launch({ channel: 'chromium', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=user-gesture-required'] });
  const names = args.length ? args : Object.keys(T), queue = [...names], t0 = Date.now(); let bad = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const name = queue.shift(), out = [], ok = (w, v) => { out.push((v ? '  ✓ ' : '  ✗ ') + w); if (!v) bad++; }; let ds = [], s = Date.now();
      try { ds = await T[name](ok) || []; } catch (e) { bad++; out.push('  ✗ توقفت: ' + e.message.split('\n').slice(0, 3).join(' ')); if (process.env.TRACE) { console.log(e.stack); for (const d of Object.values(dev)) if (d.page && !d.page.isClosed()) await d.page.screenshot({ path: path.join(SHOTS || require('os').tmpdir(), 'fail-' + d.id + '.png') }).catch(() => {}); } }
      for (const d of ds) for (const e of d.errors) { bad++; out.push('  ✗ خطأ في ' + d.id + ': ' + e); }
      results.push([name, out]); console.log(`\n${name} (${((Date.now() - s) / 1000).toFixed(0)} ث)\n` + out.join('\n')); for (const d of ds) await d.ctx.close().catch(() => {});
    }
  }));
  await browser.close(); if (ps) ps.close(); web.closeAllConnections(); web.close(); if (rel) rel.close(); if (rel2) rel2.close(); if (own) await own.dispose();
  const total = results.reduce((a, r) => a + r[1].length, 0); console.log(`\n${bad ? 'FAILED: ' + bad + ' of ' : 'OK: all '}${total} checks, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad ? 1 : 0);
})();
