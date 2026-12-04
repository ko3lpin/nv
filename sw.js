const CACHE_NAME = 'nvrn-offline-v3';
const OFFLINE_URL = new URL('offline.html', self.registration.scope).href;

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.add(new Request(OFFLINE_URL, { cache: 'reload' }));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.mode !== 'navigate' || request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

    event.respondWith(fetch(request).catch(async () => {
        const page = await caches.match(OFFLINE_URL, { cacheName: CACHE_NAME }).catch(() => undefined);
        return page ?? new Response('You are offline. Check your connection and try again.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
    }));
});
