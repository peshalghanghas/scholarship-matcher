/* Scholarship Matcher service worker.
   Keeps the app shell and its files on the device so the app opens with no internet.
   Firebase (sign-in) is on other domains and is never cached here. */
const VERSION = 'sm-__BUILD__'; // __BUILD__ is replaced with a fingerprint of the release by scripts/build-precache.js
const SHELL = ['/', '/index.html', '/offline.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/favicon.png'];

// On install, save the whole app (every script, font and image listed in precache.json) so that the very
// first visit already works with no internet. If the list cannot be read, the pieces are saved as they load.
self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(VERSION);
      await c.addAll(SHELL);
      try {
        const res = await fetch('/precache.json', { cache: 'no-store' });
        if (res.ok) {
          const urls = await res.json();
          await Promise.all(urls.map((u) => c.add(u).catch(() => {})));
        }
      } catch (err) { /* no list: fall back to saving files as they load */ }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase and other sites go straight to the network

  // Page loads: try the network, fall back to the saved app, then to the plain offline page.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('/index.html', copy));
          return res;
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/offline.html'))),
    );
    return;
  }

  // Scripts, fonts, images: saved copy first, then fetch and save.
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});