// Service worker لمنصة المجد: يجعل الموقع قابلاً للتثبيت كتطبيق ويعرض آخر نسخة محفوظة عند انقطاع الإنترنت.
// لا يتدخل في أي طلب لموقع خارجي (Firebase، إعلانات Google، الخطوط...).
const CACHE = 'almajd-v2';
const CORE = ['/', '/index.html', '/manifest.webmanifest', '/assets/icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // الصفحات: من الشبكة أولاً (حتى يرى الزائر أحدث محتوى)، ومن المحفوظ إن انقطع الإنترنت.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('/')))
    );
    return;
  }

  // التنسيقات والسكربتات: من الشبكة أولاً، حتى يظهر أي تحديث للتصميم فوراً، ومن المحفوظ إن انقطع الإنترنت.
  const isCode = /\.(css|js)$/.test(url.pathname);
  if (isCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // الصور والأيقونات: من المحفوظ فوراً (أسرع) مع تحديثها بالخلفية.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
