// wikish offline shell — so the tech-class weapon survives school wifi.
//
// rules:
// - same-origin GETs: stale-while-revalidate (instant from cache, refreshed
//   behind your back — new files get cached on first sight, no list to maintain)
// - /api/: NEVER cached — auth, bans, admin and talk are live-only
// - audio (mp3/webm/mp4/wav): never cached — range requests, megabytes
// - navigation: network first, cached shell when the network says no
const CACHE = "wikish-shell-v1";
const SHELL = ["./", "./index.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return; // posts always go out (client queues them)

  const url = new URL(req.url);

  // the api is never cached: a ban must apply the second it's issued
  if (url.pathname.startsWith("/api/")) return;

  // streaming audio: never cache
  if (/\.(mp3|webm|mp4|wav|m4a)(\?|$)/i.test(url.pathname)) return;

  // navigations: network first, shell as the offline fallback
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(() => caches.match("./index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  // stale-while-revalidate for everything else (css/js/fonts/images/shelf json)
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && (res.type === "basic" || res.type === "cors")) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
