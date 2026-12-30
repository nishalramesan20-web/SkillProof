const CACHE = 'skillproof-shell-v2';
const SHELL = ['/', '/style.css', '/app.js', '/learning.js', '/student-tools.js', '/translations.js', '/studio.js', '/pwa.js', '/geometry.svg', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-180.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('skillproof-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  const key = event.request.mode === 'navigate' ? '/' : url.pathname;
  if (!SHELL.includes(key)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      // Never cache navigations with query parameters or personalized responses.
      if (response.ok && !url.search && event.request.mode !== 'navigate') {
        const cache = await caches.open(CACHE);
        await cache.put(key, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(key);
      return cached || new Response('Connect to the internet to open SkillProof.', {status: 503, headers: {'Content-Type': 'text/plain'}});
    }
  })());
});
