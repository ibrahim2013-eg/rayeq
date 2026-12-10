var C = 'rayeq-shell-v6';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function (c) {
    return Promise.all(FILES.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(C).then(function (c) {
      return c.match('./index.html').then(function (cached) {
        var net = fetch(e.request).then(function (res) {
          if (res && res.ok) c.put('./index.html', res.clone());
          return res;
        }).catch(function () { return null; });
        return cached || net || caches.match('./index.html');
      });
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (r) {
    if (r) return r;
    return fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(C).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    });
  }));
});
