/*
  Service Worker: speichert die App auf dem Handy,
  damit sie schnell startet und auch ohne Internet läuft.
  Wenn ihr Dateien ändert: Versionsnummer unten um 1 erhöhen.
*/
const VERSION = "around-v1";
const DATEIEN = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/style.css", "./js/icons.js", "./js/data.js", "./js/app.js",
  "./assets/img/logo-around.png", "./assets/img/icon-192.png",
  "./assets/img/rolf.jpg", "./assets/img/inge.jpg", "./assets/img/lena.jpg", "./assets/img/sabine.jpg",
  "./assets/img/walking-fussball.jpg", "./assets/img/vereinsheim-kaffee.jpg", "./assets/img/repair-cafe.jpg",
  "./assets/img/platzwart.jpg", "./assets/img/wanderpate.jpg", "./assets/img/bingo-buergerhaus.jpg",
  "./assets/img/bingo-privat.jpg", "./assets/img/fruehlingswanderung.jpg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Erst aus dem Speicher, sonst aus dem Internet (und dann merken)
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((treffer) =>
      treffer ||
      fetch(e.request).then((antwort) => {
        const kopie = antwort.clone();
        caches.open(VERSION).then((c) => c.put(e.request, kopie));
        return antwort;
      })
    )
  );
});
