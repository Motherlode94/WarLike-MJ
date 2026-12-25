// Cache hors ligne. Changer CACHE à chaque version pour forcer la mise à jour.
const CACHE = 'warlike-groove-v0.12.0';
const ASSETS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'src/main.js', 'src/core/config.js', 'src/input/input.js',
  'src/physics/physics.js', 'src/ai/guard.js', 'src/ai/boss.js', 'src/level/club.js', 'src/level/street.js', 'src/level/metro.js', 'src/level/manor.js', 'src/level/studio.js', 'src/level/lab.js', 'src/level/roofs.js', 'src/level/finale.js', 'src/ai/sentinel.js', 'src/ai/producer.js', 'src/ai/ghost.js', 'src/player/player.js', 'src/render/sprites.js', 'src/render/renderer.js',
  'src/audio/audio.js', 'src/save/save.js', 'src/ui/ui.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
