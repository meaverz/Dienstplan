// Dienstplan – Offline-Speicher. Bei neuer Version VERSION erhöhen.
const VERSION = 'dp-v15';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './lib/pdf.min.js', './lib/pdf.worker.min.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst aus dem Netz (neueste Version), sonst aus dem Speicher (offline).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async c => {
    try {
      const r = await fetch(e.request);
      if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(e.request, {ignoreSearch: true});
      if (hit) return hit;
      if (e.request.mode === 'navigate') return c.match('./index.html');
      throw err;
    }
  }));
});
