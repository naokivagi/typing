// オフラインでも遊べるように、ゲームのファイルを端末に保存しておく仕組み（サービスワーカー）。
// 遊ぶときは保存済みのファイルをすぐ使い、ネットがつながっていれば裏で新しい版を取りに行く。
// 新しい版は、その次に開いたときから使われる。
const CACHE = 'endless-typing';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(fresh); return cached; }
    return (await fresh) || new Response('オフラインのため読み込めませんでした', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});
