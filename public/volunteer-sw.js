// Service worker of /volunteers only. Caches the page shell, scripts, fonts and pictures.
// Anything about money (Supabase, /api/) is never touched: without internet the app says so.
const CACHE = 'volunteer-v1';
const SHELL = '/volunteers';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(SHELL, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('volunteer-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((res) => {
      if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then((c) => c.put(SHELL, copy))); }
      return res;
    }).catch(() => caches.match(SHELL)));
    return;
  }
  // Built files have a hash in their name; pictures live in /volunteer/.
  if (!/^\/(assets|volunteer)\/.+\.\w+$/.test(url.pathname)) return;
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => {
    if (res.ok && !(res.headers.get('content-type') || '').includes('text/html')) {
      const copy = res.clone();
      event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
    }
    return res;
  })));
});
