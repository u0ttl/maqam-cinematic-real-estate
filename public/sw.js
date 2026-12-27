/* MAQAM PWA Service Worker — v1
 * Strategy:
 *  - Pre-cache core shell & icons on install.
 *  - Network-First for HTML navigations (always fresh deploys, offline fallback to cached shell).
 *  - Stale-While-Revalidate for same-origin static assets (JS, CSS, WebP, PNG, WOFF2, SVG).
 *  - Never intercept /api/*, Firebase Auth, Google APIs, cross-origin requests, or MP4 streaming.
 */
const CACHE_NAME = 'maqam-pwa-v1';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/images/hero-golden-hour-800.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {
        // Ignore individual precache failures so install still succeeds
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function isCacheableStatic(url) {
  return (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/fonts/') ||
    /\.(?:js|css|woff2?|webp|png|jpe?g|svg)$/i.test(url.pathname)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return;

  // Never intercept API calls, Firebase Auth endpoints, or streamed video files
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/__/auth') ||
    url.pathname.startsWith('/videos/') ||
    request.headers.has('range')
  ) {
    return;
  }

  // Never cache sw.js itself
  if (url.pathname === '/sw.js') return;

  // Navigation requests (SPA routes): Network-First with cached shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/')))
    );
    return;
  }

  // Static assets: Stale-While-Revalidate
  if (isCacheableStatic(url) || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
