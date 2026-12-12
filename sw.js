/*
  Service Worker: speichert die App auf dem Handy,
  damit sie schnell startet und auch ohne Internet läuft.
  Neue Dateien bitte auch unten in DATEIEN eintragen.
*/
const VERSION = "around-v2";
const DATEIEN = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/style.css", "./js/icons.js", "./js/data.js", "./js/store.js", "./js/ui.js",
  "./js/screens-start.js", "./js/screens-swipen.js", "./js/screens-erstellen.js",
  "./js/screens-aktivitaeten.js", "./js/screens-kontakte.js", "./js/app.js",
  "./assets/img/logo-around.png", "./assets/img/icon-192.png",
  "./assets/img/rolf.jpg", "./assets/img/inge.jpg", "./assets/img/lena.jpg", "./assets/img/sabine.jpg",
  "./assets/img/walking-fussball.jpg", "./assets/img/vereinsheim-kaffee.jpg", "./assets/img/repair-cafe.jpg",
  "./assets/img/platzwart.jpg", "./assets/img/wanderpate.jpg", "./assets/img/bingo-buergerhaus.jpg",
  "./assets/img/bingo-privat.jpg", "./assets/img/fruehlingswanderung.jpg", "./assets/img/peter.jpg",
  "./assets/img/nordic-walking.jpg", "./assets/img/toepfern.jpg", "./assets/img/fruehstueck-cafe.jpg",
  "./assets/img/gaertnerei.jpg", "./assets/img/vorlesepate.jpg", "./assets/img/gemeinschaftsgarten.jpg",
  "./assets/img/baeckerei.jpg", "./assets/img/basteln-kinder.jpg",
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

// Erst aus dem Internet (damit Änderungen sofort ankommen), ohne Internet aus dem Speicher
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((antwort) => {
        const kopie = antwort.clone();
        caches.open(VERSION).then((c) => c.put(e.request, kopie));
        return antwort;
      })
      .catch(() => caches.match(e.request))
  );
});
