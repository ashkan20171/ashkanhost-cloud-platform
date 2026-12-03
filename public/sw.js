const CACHE = 'ashkanhost-shell-v48';
const SHELL = ['/fa', '/en', '/icons/icon-192.svg', '/icons/icon-512.svg'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) return;
  event.respondWith(fetch(event.request).then(response => { if (response.ok && event.request.destination !== 'document') { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>undefined); } return response; }).catch(() => caches.match(event.request).then(cached => cached || caches.match('/fa'))));
});
