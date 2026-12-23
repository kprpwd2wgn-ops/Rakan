/* عامل الخدمة: يستيقظ حين يصل تنبيه والبرنامج مغلق، ويحفظ ملفات البرنامج ليفتح بسرعة.
   يُبنى إلى mission/sw.js مع core.js في أوله (python3 src/build.py mission). */
const SHELL = 'nida-/*HASH*/', FILES = [/*FILES*/];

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
