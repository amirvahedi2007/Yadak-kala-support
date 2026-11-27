// سرویس‌ورکر: برنامه را بعد از اولین باز شدن نگه می‌دارد تا بدون اینترنت هم کار کند
const CACHE = 'yadak-v2';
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
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const host = new URL(e.request.url).hostname;
      // فونت گوگل هم برای دفعهٔ بعد ذخیره می‌شود
      if (host.endsWith('googleapis.com') || host.endsWith('gstatic.com')) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('index.html')))
  );
});
