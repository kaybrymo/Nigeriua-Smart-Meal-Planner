// Keeps the app's pages and files on the phone so it opens with no network.
// The household's data itself is kept by the app (see lib/offline.ts); this only stores the screens.
//
// - Pages: the network first, so a signed-in user always gets fresh pages when online; the last copy when offline.
// - Built files (/_next/static): never change once built, so the stored copy is used when there is one.
// - Pictures, icons and fonts: the stored copy at once, refreshed in the background.
// - /api and in-app page data are never stored here. When those fail offline, the app falls back to a full
//   page load, which this worker answers from the stored pages.

const PAGES = "nsmp-pages-v1";
const FILES = "nsmp-files-v1";
const KEEP = [PAGES, FILES];
const NO_STORE = ["/login", "/signup", "/onboarding"];

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (!KEEP.includes(name)) await caches.delete(name);
    await self.clients.claim();
  })());
});

const storable = (res) => res && res.ok && !res.redirected && res.type === "basic";

async function storePage(path, res) {
  if (NO_STORE.includes(path) || !storable(res)) return;
  const cache = await caches.open(PAGES);
  await cache.put(path, res);
}

async function page(request, path) {
  try {
    const res = await fetch(request);
    await storePage(path, res.clone());
    return res;
  } catch {
    const cache = await caches.open(PAGES);
    const hit = (await cache.match(path)) || (await cache.match("/home"));
    if (hit) return hit;
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title>' +
      '<body style="font-family:system-ui;padding:2rem;max-width:30rem;margin:auto;color:#1c2a22"><h1>You\'re offline</h1>' +
      "<p>Open the app once while you have a connection, and it will work offline after that.</p></body>",
      { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
  }
}

async function builtFile(request) {
  const cache = await caches.open(FILES);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (storable(res)) await cache.put(request, res.clone());
  return res;
}

async function otherFile(request) {
  const cache = await caches.open(FILES);
  const hit = await cache.match(request);
  const fresh = fetch(request).then(async (res) => { if (storable(res)) await cache.put(request, res.clone()); return res; }).catch(() => null);
  return hit || (await fresh) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  // In-app page data (React Server Components). Left to the network; see the note at the top.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;
  if (request.mode === "navigate") { event.respondWith(page(request, url.pathname)); return; }
  if (url.pathname.startsWith("/_next/static/")) { event.respondWith(builtFile(request)); return; }
  event.respondWith(otherFile(request));
});

// The app asks for its main pages to be stored right after sign-in, so they open offline even if never visited.
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "warm" || !Array.isArray(data.urls)) return;
  event.waitUntil(Promise.all(data.urls.map(async (path) => {
    try {
      const res = await fetch(path, { credentials: "same-origin" });
      await storePage(path, res);
      // Also store the files each page needs, so it can draw itself offline.
      if (!storable(res)) return;
      const html = await (await caches.open(PAGES)).match(path).then((r) => r && r.text());
      // File paths appear both as /_next/static/… in tags and as static/… inside the page's data; both count.
      // Paths can contain brackets, as in chunks/app/(app)/pantry/page-….js.
      const found = (html || "").match(/(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\s\\]+?\.(?:js|css|woff2?)/g) || [];
      const files = new Set(found.map((f) => (f.startsWith("/_next/") ? f : "/_next/" + f)));
      await Promise.all([...files].map((f) => builtFile(new Request(f)).catch(() => null)));
    } catch { /* offline right now: try again next time */ }
  })));
});

// Cooking alerts pushed by the server, even when the app is closed.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: "Time to cook", body: event.data ? event.data.text() : "" }; }
  event.waitUntil(self.registration.showNotification(data.title || "Time to cook", {
    body: data.body || "", tag: data.tag, renotify: true, icon: "/icon.svg", badge: "/icon.svg", data: { url: data.url || "/home" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/home";
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = open.find((c) => new URL(c.url).origin === self.location.origin);
    if (existing) { await existing.focus(); return existing.navigate(url).catch(() => null); }
    return self.clients.openWindow(url);
  })());
});
