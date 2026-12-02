// سرویس‌ورکر: برنامه را بعد از اولین باز شدن نگه می‌دارد تا بدون اینترنت هم کار کند
// فایل‌ها اول از حافظه می‌آیند و پشت‌صحنه به‌روز می‌شوند؛ نسخهٔ جدید دفعهٔ بعد باز شدن دیده می‌شود
const CACHE = 'yadak-v5';
const FILES = ['./', 'index.html', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(res => {
      const host = new URL(e.request.url).hostname;
      if (res.ok || res.type === 'opaque') {
        if (host === location.hostname || host.endsWith('googleapis.com') || host.endsWith('gstatic.com')) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
      }
      return res;
    }).catch(() => hit || caches.match('index.html'));
    e.waitUntil(net.catch(() => {}));
    return hit || net;
  }));
});
