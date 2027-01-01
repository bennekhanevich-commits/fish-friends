// Newest copy first; the saved copy when there is no internet.
const C = 'fish-friends-v3', FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/icon-192.png', ...['reef', 'river', 'deep'].map(f => `img/bg/${f}.webp`), ...['coral', 'anemone', 'fan', 'jelly', 'shrimp'].map(f => `img/decor/${f}.webp`), ...['clown', 'tang', 'yellow', 'gold', 'betta', 'neon', 'angel', 'puffer', 'seahorse', 'lion', 'gramma', 'discus', 'koi', 'angler', 'whale', 'mandarin'].map(f => `img/fish/${f}.webp`), ...['main', 'art', 'data', 'games', 'sound', 'state', 'strings', 'tank', 'photos', 'search'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fish-friends-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !(u.origin === location.origin || /\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: u.origin === location.origin })) || Response.error()));
});
