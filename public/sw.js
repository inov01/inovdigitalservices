// Offline cache for public pages and versioned assets only. Never store account,
// admin, payment, or API responses, and discard the previous broad cache.
const CACHE = "inov-runtime-v2";
const PUBLIC_PAGE = /^\/(?:|a-propos|devis|designer|formation(?:\/[\w-]+)?|portfolio\/[\w-]+|blog(?:\/[\w-]+)?|mentions-legales|confidentialite)\/?$/;

self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("inov-runtime-") && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("authorization") || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const asset = url.pathname.startsWith("/assets/") && !url.search;
  const page = req.mode === "navigate" && PUBLIC_PAGE.test(url.pathname)
    && (!url.search || /^\?lang=(fr|en|es|ht|pt|it|de|ar)$/.test(url.search));
  if (!asset && !page) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (asset) {
      const cached = await cache.match(req);
      if (cached) return cached;
    }
    try {
      const fresh = await fetch(req);
      if (fresh.status === 200 && fresh.type === "basic" && !/\b(private|no-store)\b/i.test(fresh.headers.get("cache-control") || "")) {
        try { await cache.put(req, fresh.clone()); } catch { /* Works online even if storage is unavailable. */ }
      } else if (fresh.status === 404 || fresh.status === 410) {
        try { await cache.delete(req); } catch { /* Don't let storage change the HTTP response. */ }
      }
      return fresh;
    } catch (error) {
      const cached = await cache.match(req);
      if (cached) return cached;
      throw error;
    }
  })());
});
