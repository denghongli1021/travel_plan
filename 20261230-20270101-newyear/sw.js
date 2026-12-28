/* Network first, saved copy when the network is slow or gone. Only this folder's own files. */
const C = 'newyear-1';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.add('./')).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('newyear-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(key);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 4000))]);
  })());
});
