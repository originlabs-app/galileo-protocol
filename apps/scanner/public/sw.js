// Galileo Scanner — Service Worker
// Opens the home and scan pages offline. Verification results always come from
// the network: a saved one could hide a recall.

const CACHE_NAME = "galileo-scanner-v3";

// Static assets to pre-cache on install
const PRECACHE_URLS = ["/", "/scan", "/manifest.json"];

// A cached page only opens offline if its scripts and styles are cached too
async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(PRECACHE_URLS);

  const pages = await Promise.all(
    ["/", "/scan"].map(async (url) => (await cache.match(url)).text()),
  );
  const assets = pages.join("\n").match(/\/_next\/static\/[^"'\\\s<>]+/g) ?? [];
  await cache.addAll([...new Set(assets)]);
}

function offlineResult() {
  return new Response(
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Galileo Scanner</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box;
  background: linear-gradient(180deg, #145580, #062840 50%, #020c18); color: #fff; font: 16px/1.6 system-ui, sans-serif; text-align: center; }
h1 { font-weight: 300; font-size: 32px; margin: 0 0 12px; }
p { max-width: 360px; margin: 0 auto 24px; }
a { display: inline-block; padding: 12px 24px; border-radius: 8px; background: #22d3ee; color: #000; text-decoration: none; }
</style>
</head>
<body>
<main>
<h1>No connection</h1>
<p>This product cannot be verified right now. Go back online to see its current status.</p>
<a href="">Try again</a>
</main>
</body>
</html>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Verification results: network only
  if (
    url.origin === self.location.origin &&
    (/^\/01\/\d+\/21\//.test(url.pathname) ||
      (url.pathname === "/" && url.search))
  ) {
    if (request.mode === "navigate") {
      event.respondWith(fetch(request).catch(offlineResult));
    }
    return;
  }

  // Home and scan pages: network-first, cache fallback for offline
  if (
    url.origin === self.location.origin &&
    (url.pathname === "/" || url.pathname === "/scan")
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            event.waitUntil(
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(url.pathname, clone)),
            );
          }
          return response;
        })
        .catch(() => caches.match(url.pathname)),
    );
    return;
  }

  // Static assets: cache-first, network fallback
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith("/_next/") ||
      url.pathname.endsWith(".svg") ||
      url.pathname.endsWith(".json"))
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            event.waitUntil(
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, clone)),
            );
          }
          return response;
        });
        return cached || fetchPromise;
      }),
    );
    return;
  }
});
