// 한 번 연 뒤에는 인터넷이 없는 산속에서도 열리도록 파일을 저장합니다.
const NAME = 'night-sky-v3';
const FILES = ['./', 'index.html', 'astronomy.js', 'stars.json', 'lines.json', 'stories.json', 'manifest.webmanifest', 'icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('night-sky-') && k !== NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 인터넷이 되면 새 파일을 받고, 안 되면 저장해 둔 파일을 씁니다.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(NAME).then(c => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error())
  );
});
