const CACHE_NAME = "dg-site-v5";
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

const OFFLINE_PAGES = new Map(PRECACHE_URLS.filter(function (path) {
  return path.endsWith(".html");
}).map(function (path) {
  const url = new URL(path, self.location.href);
  return [url.pathname.slice(0, -5), url.href];
}));

self.addEventListener("install", function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS);
    // Cloudflare redirects .html URLs. Offline navigations cannot use a
    // cached response that still carries the followed redirect.
    for (const url of OFFLINE_PAGES.values()) {
      const response = await cache.match(url);
      if (response.redirected) {
        const headers = new Headers(response.headers);
        headers.delete("Content-Encoding");
        headers.delete("Content-Length");
        await cache.put(url, new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers
        }));
      }
    }
    await self.skipWaiting();
  })());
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
      fetch(request).catch(async function () {
        const cache = await caches.open(CACHE_NAME);
        return await cache.match(OFFLINE_PAGES.get(url.pathname) || request, { ignoreSearch: true }) ||
          await cache.match("./index.html") ||
          Response.error();
      })
    );
    return;
  }

  if (!PRECACHE_PATHS.has(url.pathname)) return;
  event.respondWith(
    fetch(request).catch(async function () {
      const cache = await caches.open(CACHE_NAME);
      return await cache.match(request, { ignoreSearch: true }) || Response.error();
    })
  );
});
