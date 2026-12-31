/* Keeps the app's own files for offline use. Never caches API calls or Google sign-in. */
const VERSION = 'stratcom-2026-12-31c';
const SHELL = ['./', './index.html', './styles.css', './large.css', './lang.js', './translate.js', './app.js', './config.js', './manifest.webmanifest', './manifest-large.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/mb-logo-full-white.png', './icons/mb-symbol.png', './icons/expert.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('stratcom-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;   // API and Google go to the network
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {                                     // network first, so updates show at once
    const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
