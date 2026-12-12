const REVISION = "92def139739a8fa945b4";
const FILES = ["assets/horizon-DWBVt_4h.svg","assets/index-D1yhqJzp.css","assets/index-bveA75rJ.js","assets/viewer-BeQBhQj-.js","icons/192x192.png","icons/512x512.png","index.html","manifest.webmanifest","register-sw.js"];
// The Web build provides REVISION and FILES before this script.
const scope = new URL(self.registration.scope);
const indexUrl = new URL('index.html', scope);
const cachePrefix = 'panorama-viewer:' + scope.href + ':';
const cacheName = cachePrefix + REVISION;
const assetUrls = new Set(FILES.map((file) => new URL(file, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // The index and hashed chunks must all come from the same build.
    await cache.addAll([...assetUrls].map((url) => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  const appNavigation = request.mode === 'navigate'
    && (url.pathname === scope.pathname || url.pathname === indexUrl.pathname);
  if (!appNavigation && !assetUrls.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(appNavigation ? indexUrl.href : request)) ?? fetch(request);
  })());
});
