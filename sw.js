// Caches the app's own files so it opens instantly and without signal.
// Member data always comes live from the Google Sheet and is never cached here.
const V = 'ni-v11';
const SHELL = ['./', 'index.html', 'fonts.css', 'manifest.webmanifest',
  'fonts/BarlowCondensed-600.woff2', 'fonts/BarlowCondensed-700.woff2',
  'fonts/Ubuntu-400.woff2', 'fonts/Ubuntu-500.woff2', 'fonts/Ubuntu-700.woff2',
  'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Network first, always revalidating with GitHub, so a new version shows on the next open.
  // The saved copy is only used when there is no signal.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
