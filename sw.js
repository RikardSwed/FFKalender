// Sparar appen i telefonen så att den fungerar även utan internet.
// Byt versionsnumret när du ändrar något, så hämtar telefonerna de nya filerna.
const CACHE = "fakku-v5";
const FILES = [
  "./",
  "index.html",
  "css/style.css",
  "js/hands.js",
  "js/app.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "img/lucka-01.jpg",
  "img/lucka-02.jpg",
  "img/lucka-03.jpg",
  "img/lucka-04.jpg",
  "img/lucka-05.jpg",
  "img/lucka-06.jpg",
  "img/lucka-07.jpg",
  "img/lucka-08.jpg",
  "img/lucka-09.jpg",
  "img/lucka-10.jpg",
  "img/lucka-11.jpg",
  "img/lucka-12.jpg",
  "img/lucka-13.jpg",
  "img/lucka-14.jpg",
  "img/lucka-15.jpg",
  "img/lucka-16.jpg",
  "img/lucka-17.jpg",
  "img/lucka-18.jpg",
  "img/lucka-19.jpg",
  "img/lucka-20.jpg",
  "img/lucka-21.jpg",
  "img/lucka-22.jpg",
  "img/lucka-23.jpg",
  "img/lucka-24.jpg"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Försök hämta det senaste från nätet, annars använd det sparade.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html")))
  );
});
