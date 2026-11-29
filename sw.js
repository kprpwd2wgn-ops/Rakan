// Keeps Mini Ved on the phone, so the Home Screen icon opens it even with no internet.
// The page itself is fetched fresh when there is internet (so a new version shows at once), and the copy kept here is
// used when there isn't. The video tools in lib/ never change under the same name, so they come from here first.
// When FILES changes, change KEEP too, so phones drop the old copy.
const KEEP = 'minived-phone-2';
const BASE = new URL('./', self.location);
const FILES = ['lib/mediabunny-1.66.5.min.mjs', 'lib/mediabunny-mp3-encoder.mjs', 'icon.png', 'apple-touch-icon.png', 'manifest.webmanifest']
  .map(f => new URL(f, BASE).href);
const PAGES = [BASE.href, new URL('index.html', BASE).href];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(KEEP).then(c => Promise.all([...PAGES.slice(0, 1), ...FILES].map(u => c.add(u).catch(() => { /* not there (the MP3 add-on is optional) */ }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('minived-phone-') && k !== KEEP).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url); u.search = ''; u.hash = '';
  if (r.mode === 'navigate' && PAGES.includes(u.href)) {   // the page: fresh, or the kept copy with no internet
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(KEEP).then(c => c.put(BASE.href, copy)); }
      return res;
    }).catch(() => caches.match(BASE.href).then(m => m || Response.error())));
    return;
  }
  if (FILES.includes(u.href)) {
    e.respondWith(caches.match(u.href).then(m => m || fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(KEEP).then(c => c.put(u.href, copy)); }
      return res;
    })));
  }
});
