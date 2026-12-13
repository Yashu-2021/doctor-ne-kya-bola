// Lets the app open without internet (the screens and saved prescriptions),
// and shows medicine reminders as phone notifications. Requests to /api always go to the server.
const CACHE = "dnkb-v2";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/app", "/static/icons/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.pathname.startsWith("/api/")) return;

  // Pages: try the network first so updates show up, fall back to the saved copy offline.
  // Each page is kept under its own path; with no copy of a page, the app opens.
  if (req.mode === "navigate") {
    const path = url.pathname.replace(/\/+$/, "") || "/";
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(path, copy)); }
      return res;
    }).catch(async () => (await caches.match(path)) || (await caches.match("/app")) || caches.match("/")));
    return;
  }

  // Our files and the fonts: answer from the cache right away, refresh it in the background.
  const ours = url.origin === location.origin && url.pathname.startsWith("/static/");
  const fonts = url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com");
  if (!ours && !fonts) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req);
    const fresh = fetch(req).then((res) => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || fresh;
  }));
});

// Tapping a reminder notification opens the app on the home screen.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ("focus" in c) { c.postMessage({ type: "reminder-open" }); return c.focus(); } }
    return self.clients.openWindow("/app");
  }));
});
