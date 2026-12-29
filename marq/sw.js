/* Keeps the app's own files for offline use. Never caches server calls or Google sign-in. Only touches caches named marq-, because Stratcom shares this web address. */
const VERSION = 'marq-2026-12-29i';
const SHELL = ['./', './index.html', './styles.css', './app.js', './app.en.js', './config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/logo-full.png', './icons/symbol.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('marq-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
