/* Dorso: cache per aprire l'app anche senza rete.
   Dopo ogni modifica ai file aumenta VERSION (es. dorso-v2): così l'iPhone scarica la versione nuova.
   File dell'app: prima la rete, poi la copia salvata. */
const VERSION = 'dorso-v5';
const SHELL = ['./', './index.html', './style.css', './app.js', './libreria.csv', './manifest.webmanifest',
  './icons/apple-touch-icon.png', './icons/icona-192.png', './icons/icona-512.png', './icons/favicon-32.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('dorso-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
