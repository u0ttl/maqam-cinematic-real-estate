/* MAQAM PWA Service Worker — v3
 * Strategy:
 *  - Pre-cache core shell, icons, QR code, AND parse index.html to pre-cache hashed JS/CSS chunks immediately on install
 *    so reopening the app offline works even after a single visit.
 *  - Network-First for HTML navigations and release.json (fresh deploys & true offline fallback).
 *  - Stale-While-Revalidate for same-origin static assets (JS, CSS, WebP, PNG, WOFF2, SVG).
 *  - Never intercept /api/*, Firebase Auth, cross-origin requests, or streamed MP4 video.
 */
const CACHE_NAME = 'maqam-pwa-v4';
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
  '/images/download-qr.svg',
  '/images/app-shots/shot-home.webp',
];

async function precacheAppShellWithBundles() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(APP_SHELL.map((u) => cache.add(u)));
  try {
    const res = await fetch('/index.html', { cache: 'no-store' });
    if (res && res.ok) {
      const html = await res.clone().text();
      await cache.put('/index.html', res);
      // Extract all hashed Vite module scripts, modulepreloads, and stylesheets
      const refs = new Set();
      const re = /(?:src|href)=["'](\/assets\/[^"']+\.(?:js|css))["']/g;
      let match;
      while ((match = re.exec(html)) !== null) {
        refs.add(match[1]);
      }
      await Promise.allSettled(
        Array.from(refs).map(async (u) => {
          const r = await fetch(u, { cache: 'no-store' });
          if (r && r.ok) await cache.put(u, r);
        })
      );
    }
  } catch {
    // Non-fatal: runtime fetch handler will cache as visited
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAppShellWithBundles().then(() => self.skipWaiting()));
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
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/__/auth') ||
    url.pathname.startsWith('/videos/') ||
    request.headers.has('range') ||
    url.pathname === '/sw.js'
  ) {
    return;
  }

  if (url.pathname === '/release.json') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/release.json', copy));
          }
          return res;
        })
        .catch(() => caches.match('/release.json', { ignoreVary: true }))
    );
    return;
  }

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
        .catch(() =>
          caches.match('/index.html').then((r) => r || caches.match('/'))
        )
    );
    return;
  }

  if (isCacheableStatic(url) || url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      caches
        .match(request, { ignoreVary: true })
        .then((hit) => hit || caches.match(url.pathname, { ignoreVary: true }))
        .then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.ok) {
                const copy = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy));
              }
              return response;
            })
            .catch(() => cached || Response.error());
          return cached || networkFetch;
        })
    );
  }
});
