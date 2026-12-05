const CACHE_NAME = "dg-site-v2";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./course.html",
  "./lesson.html",
  "./quiz.html",
  "./practical.html",
  "./manifest.webmanifest",
  "./assets/css/style.css",
  "./assets/js/app.js",
  "./assets/js/home.js",
  "./assets/js/course.js",
  "./assets/js/lesson.js",
  "./assets/js/quiz.js",
  "./assets/js/practical.js",
  "./assets/js/data.js",
  "./assets/js/questions.js",
  "./assets/img/favicon.svg",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png"
];
const PRECACHE_PATHS = new Set(PRECACHE_URLS.map(function (path) {
  return new URL(path, self.location.href).pathname;
}));

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(PRECACHE_URLS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          return key === CACHE_NAME ? null : caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      caches.match(request, { ignoreSearch: true })
        .then(function (cached) {
          if (cached) return cached;
          return fetch(request).then(function (response) {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
            }
            return response;
          });
        })
        .catch(function () { return caches.match("./index.html"); })
    );
    return;
  }

  if (!PRECACHE_PATHS.has(url.pathname)) return;
  event.respondWith(
    caches.match(request)
      .then(function (cached) {
        if (cached) return cached;
        return fetch(request).then(function (response) {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        });
      })
  );
});
