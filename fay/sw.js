// The page is kept on the device: opening it again downloads nothing. A new version changes NAME and is fetched once.
const NAME = 'fay-26', FILES = ['./', 'diyar/', 'diyar/manifest.webmanifest', 'js/astro.js', 'js/trees.js', 'js/light.js', 'js/cities.js', 'js/scene.js', 'js/films.js', 'js/oud.js', 'js/app.js', 'fonts/aref-ruqaa-arabic-400-normal.woff2', 'fonts/markazi-text-arabic-400-normal.woff2', 'fonts/markazi-text-arabic-500-normal.woff2', 'icon-180.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fay-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope) || u.pathname.includes('/w/')) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request.mode === 'navigate' ? (u.pathname.includes('/diyar/') ? 'diyar/' : './') : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
