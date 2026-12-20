// Offline support: keeps a copy of the app files so Cadence opens without internet.
// Bump VERSION whenever app files change so phones pick up the new version.
const VERSION = 'cadence-v12';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/util.js',
  'js/store.js',
  'js/palettes.js',
  'js/icons.js',
  'js/science.js',
  'js/scheduler.js',
  'js/views/survey.js',
  'js/views/today.js',
  'js/views/add.js',
  'js/views/taskform.js',
  'js/views/work.js',
  'js/views/me.js',
  'js/views/routine.js',
  'icons/icon.svg',
  'icons/mark-loud.svg',
  'icons/mark-cartoon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, so updates show up right away; fall back to the saved copy offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
