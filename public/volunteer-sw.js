// Service worker of /volunteers only. Caches the page shell, scripts, fonts and pictures.
// Anything about money (Supabase, /api/) is never touched: without internet the app says so.
const CACHE = 'volunteer-v1';
const SHELL = '/volunteers';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(SHELL, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => /^volunteer-v\d+$/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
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

// Emergency push. The message is empty on purpose: this text is all a lock screen ever shows.
self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open('volunteer-alarm');
    const test = await cache.match('/test');
    if (test) await cache.delete('/test');
    const isTest = test && Date.now() - Number(await test.text()) < 30000;
    await self.registration.showNotification(isTest ? 'Test alarm' : 'URGENT: Volunteer needs assistance', {
      body: isTest ? 'Emergency alerts work on this device.' : 'Open Mr Chikoo Volunteers immediately.',
      icon: '/volunteer/icon-192.png', tag: isTest ? 'sos-test' : 'sos', renotify: true, requireInteraction: !isTest,
      vibrate: [400, 150, 400, 150, 800], data: '/volunteers/admin?tab=emergency',
    });
    for (const page of await self.clients.matchAll({ type: 'window' })) page.postMessage('sos');
  })());
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window' });
    const open = pages.find((p) => new URL(p.url).pathname.startsWith('/volunteers'));
    try { if (open) { await open.focus(); await open.navigate(event.notification.data); return; } } catch { /* open a new page */ }
    await self.clients.openWindow(event.notification.data);
  })());
});
