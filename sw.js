// Service worker: makes the site installable and lets cached pages load offline.
// Network-first for same-origin GETs; falls back to cache, then offline.html.
var CACHE = "budgetbot-v1";
var PRECACHE = [
  "/", "/index.html", "/login.html", "/offline.html",
  "/css/pure-min.css", "/css/styles.css", "/css/login.css",
  "/css/layouts/side-menu.css", "/lib/grids-responsive-min.css", "/lib/jquery-ui.css",
  "/lib/jquery-3.3.1.min.js", "/lib/jquery-ui.js", "/lib/fontawesome-all.js",
  "/js/util.js", "/js/offline.js", "/js/login.js",
  "/android-chrome-192x192.png", "/android-chrome-512x512.png"
];

self.addEventListener("install", function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) { return c.addAll(PRECACHE); }).then(function() { return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function(res) {
    if (res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function(c) { c.put(req, copy); });
    }
    return res;
  }).catch(function() {
    return caches.match(req).then(function(hit) {
      if (hit) return hit;
      if (req.mode === "navigate") return caches.match("/offline.html");
      return Response.error();
    });
  }));
});
