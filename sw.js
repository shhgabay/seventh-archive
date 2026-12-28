/* sw.js — offline shell for "הארכיון השביעי" (v1.3.4, episodes 1-5).
 *
 * Rules that keep this safe:
 * - Versioned cache: bump CACHE_VERSION on every release that changes
 *   the shell, or players keep the old page. Old caches are deleted
 *   on activate.
 * - Navigations are network-first (fresh page when online, cached
 *   page when offline), so a fix goes live on the next visit.
 * - The Firebase auth handler path /__/auth/ is NEVER intercepted:
 *   the service worker stays out of the sign-in redirect entirely.
 * - Only same-origin GET requests are cached. The Firebase SDK CDN
 *   and Firestore traffic always go to the network untouched.
 * - Precache is best-effort per file: if the icon build step ever
 *   fails, the game shell still caches and the game still plays.
 */
"use strict";

const CACHE_VERSION = "seventh-archive-v1.3.4-1";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./game.js",
  "./save.js",
  "./sync.js",
  "./firebase-config.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon-180.png",
  "./icons/favicon.ico"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => Promise.all(
        SHELL.map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_VERSION)
            .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;   /* CDN/cloud: network */
  if (url.pathname.startsWith("/__/auth/")) return;  /* auth handler: hands off */
  if (url.pathname === "/__archive_save__") return; /* desktop save file: never cache */

  if (req.mode === "navigate") {
    /* network-first: fresh HTML when online, shell when offline */
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html", { ignoreSearch: true }))
    );
    return;
  }

  /* Code assets: NETWORK-FIRST (v1.3.4). Cache-first JS/CSS mixed
     with fresh HTML killed every button for Shahar on 28 Dec 2026;
     a stale mix must be impossible online, cache is offline fallback.
     Icons/manifest stay cache-first with background refresh. */
  const isCode = /\.(js|css|html)$/.test(url.pathname);
  if (isCode) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const refresh = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || refresh;
    })
  );
});
