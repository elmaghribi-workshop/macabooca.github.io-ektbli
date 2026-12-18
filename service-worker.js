/* اكتبلي service worker: lets the app open and work with no internet.
   You never need to change anything in this file.
   How: when there is internet, every file is downloaded fresh (so your GitHub changes
   show up right away) and a copy is saved on the phone. With no internet, the saved
   copy is used. */
const CACHE = "ektbli";
const CORE = ["./", "./index.html", "./manifest.json", "./brain.md",
  "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;                    // AI requests always go to the internet
  const url = new URL(req.url);
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !font) return; // Gemini / your server: never saved

  // internet first (fresh), saved copy when offline
  e.respondWith(fetch(req, font ? {} : { cache: "no-cache" }).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })
    .then(hit => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined))
    .then(hit => hit || new Response("", { status: 504 }))));
});
