/* 43pdf service worker.
   Tools process files on the device; this worker only caches the app
   shell and static assets so the installed app opens fast and offline.
   User files are never uploaded or cached here.

   Update safety: pages are always fetched fresh from the network
   (bypassing the HTTP cache) so the HTML never points at hashed JS
   chunks from a previous deploy that no longer exist on the server.
   Cached pages are only an offline fallback. */
const CACHE = "43pdf-v5";
const SHELL = ["/", "/manifest.webmanifest", "/favicon.svg", "/app-icon/192?v=2", "/app-icon/512?v=2"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // "reload" bypasses the HTTP cache so the shell cached at install
      // is the version that was just deployed, never a stale copy.
      .then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  // The worker script and manifest must never come from cache, or
  // updates would not be detected.
  if (url.pathname === "/sw.js" || url.pathname === "/manifest.webmanifest") return;

  // Pages: network first with the HTTP cache bypassed, so a new deploy
  // shows immediately and its HTML references chunks that exist.
  // Cache is only an offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-store" })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || caches.match("/")),
    );
    return;
  }

  // Hashed build assets (/assets/*) are immutable: cache first is safe,
  // and a miss goes to the network. Non-OK responses (e.g. a chunk from
  // an old deploy that was deleted) are never cached; the page's chunk
  // recovery clears caches and reloads onto the fresh version.
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      }),
    );
    return;
  }

  // Other static assets (icons, fonts, images): cache first, refresh
  // in the background.
  if (["script", "style", "font", "image"].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
});
