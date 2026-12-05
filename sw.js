// VANTOR service worker: rețea întâi, cache ca rezervă offline.
const V = 'vantor-v1';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/engine/util.js', 'js/engine/store.js', 'js/engine/plan.js', 'js/engine/coach.js', 'js/data/exercises.js', 'js/data/knowledge.js', 'js/ui/charts.js', 'js/ui/timer.js', 'assets/hero.webp', 'assets/avatar.webp', 'assets/food.webp', 'assets/body.webp', 'assets/icons/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((ca) => ca.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com/.test(u.host)) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => { const c = res.clone(); e.waitUntil(caches.open(V).then((ca) => ca.put(e.request, c))); return res; })));
  }
});
