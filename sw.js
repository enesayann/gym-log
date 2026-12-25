const CACHE_NAME = "gym-log-cache-v15";
const TURNTABLE_FRAMES = Array.from({ length: 33 }, (_, i) => `./turntable/f_${String(i).padStart(2, "0")}.webp`);
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./turntable360.js",
  ...TURNTABLE_FRAMES,
  "./body-map.jpg",
  "./shoulder-map.jpg",
  "./chest-map.jpg",
  "./back-map.jpg",
  "./legs-front-map.jpg",
  "./legs-back-map.jpg",
  "./biceps-map.jpg",
  "./triceps-map.jpg",
  "./abs-map.jpg",
  "./eq-press-machine.jpg",
  "./eq-pec-deck.jpg",
  "./eq-lat-pulldown.jpg",
  "./eq-cable.jpg",
  "./eq-leg-press.jpg",
  "./eq-dumbbell-bench.jpg",
  "./eq-smith-barbell.jpg",
  "./eq-seated-row.jpg",
  "./eq-leg-machine.jpg",
  "./eq-arm-abs.jpg",
  "./eq-bike.jpg",
  "./eq-halisaha.jpg",
  "./eq-treadmill.svg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
