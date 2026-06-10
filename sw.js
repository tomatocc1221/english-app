// sw.js - Service Worker for offline PWA support
const CACHE = 'english-app-v2';
const URLS = [
  '/',
  'index.html',
  'manifest.json',
  'css/main.css',
  'js/app.js', 'js/utils.js', 'js/db.js', 'js/store.js', 'js/speech.js', 'js/score.js',
  'js/components/navbar.js', 'js/components/xp-bar.js', 'js/components/score-display.js',
  'js/modules/today.js', 'js/modules/shadowing.js', 'js/modules/movie.js',
  'js/modules/selftalk.js', 'js/modules/scenes.js', 'js/modules/vocab.js',
  'js/modules/profile.js', 'js/modules/achievements.js',
  'js/data/content.js', 'js/data/scenes.js', 'js/data/prompts.js', 'js/data/achievements.js',
  'js/data/vocab-seed.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(URLS).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fetched = fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
