// 光リンク: 一度開けば、インターネットがなくても開けるようにする
const CACHE = 'optlink-01f7034af5';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('optlink-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// まず保存してある物を返し、つながっていれば裏で新しい物に入れ替える
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  e.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(e.request, { ignoreSearch: !isFont }).then((hit) => {
        const net = fetch(e.request)
          .then((r) => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; })
          .catch(() => hit || (e.request.mode === 'navigate' ? c.match('./index.html') : Response.error()));
        return hit || net;
      })
    )
  );
});
