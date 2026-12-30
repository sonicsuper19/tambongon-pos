// Service Worker — Repair Shop POS
const CACHE = 'repair-pos-v17';
const ASSETS = [
  '/repair-pos/',
  '/repair-pos/index.html',
  '/repair-pos/manifest.json',
  '/repair-pos/icon-192.png',
  '/repair-pos/icon-512.png'
];

// Install: cache all assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: network first (so updates land), cache fallback offline
self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request).then(response => {
      if (response && response.status === 200) {
        const clone = response.clone();
        caches.open(CACHE).then(cache => cache.put(e.request, clone));
      }
      return response;
    }).catch(() => caches.match(e.request).then(c => c || caches.match('./index.html')))
  );
});
