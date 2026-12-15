const version = "bora-v4",
  assets = [
    "./",
    "index.html",
    "app.js",
    "style.css",
    "app.webmanifest",
    "icon192.png",
    "icon512.png",
    "hero.webp",
    "lucide.min.js",
    "mammoth.browser.min.js",
    "word-worker.js",
    "xlsx.full.min.js",
    "pdf.min.js",
    "pdf.worker.min.js",
    ...Array.from({ length: 8 }, (_, i) => i + ".webp"),
  ];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("bora-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    caches
      .open(version)
      .then(
        async (c) =>
          (await c.match(e.request, { ignoreSearch: true })) ||
          (e.request.mode === "navigate" ? c.match("./") : fetch(e.request)),
      ),
  );
});
