const CACHE = 'aj-innovate-pwa-v17';
const SHELL = ['/app', '/offline', '/manifest.webmanifest', '/pwa.js', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/favicon.png','/logo.png','/logo-mark.png','/admin-bg.webp'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Never cache admin, API or private data.
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/') || url.pathname.startsWith('/cdn-cgi/') || url.pathname==='/cms.js' || url.pathname==='/quotation.js' || url.pathname==='/dynamic.js') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then((r) => {
      const copy = r.clone();
      if (r.ok && !url.pathname.startsWith('/admin')) caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('/offline'))));
    return;
  }
  e.respondWith(caches.match(e.request).then((cached) => {
    const network = fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => cached);
    return cached || network;
  }));
});
