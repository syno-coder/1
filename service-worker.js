// =========================================
// AZEEL STUDIO — Service Worker v1.0
// Caches all assets for offline use
// =========================================

const CACHE_NAME  = 'azeel-studio-v1.0.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './editor.html',
  './manifest.json',
  './css/style.css',
  './js/app.js',
  './js/editor/state.js',
  './js/editor/history.js',
  './js/editor/canvasEngine.js',
  './js/editor/tools.js',
  './js/editor/propertiesPanel.js',
  './js/editor/layersPanel.js',
  './js/editor/exportEngine.js',
  './js/editor/templates.js',
  './js/editor/storage.js',
  './js/editor/gestures.js',
  './js/editor/utils.js',
  './js/editor/init.js',
  './assets/icons/favicon.svg',
  './assets/icons/icon-192.svg',
  './assets/icons/icon-512.svg',
];

// ── Install ─────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        STATIC_ASSETS.map(url =>
          cache.add(url).catch(() => console.warn('SW: Failed to cache', url))
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// ── Activate ────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch (Cache-first, Network fallback) ───────────────────────
self.addEventListener('fetch', (event) => {
  // Skip non-GET and cross-origin requests
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  // Skip Google Fonts (always try network)
  if (event.request.url.includes('fonts.googleapis') ||
      event.request.url.includes('fonts.gstatic')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.destination === 'document') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
