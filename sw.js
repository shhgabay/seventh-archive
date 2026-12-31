/* sw.js — offline shell for "הארכיון השביעי" (v2.1.0, complete series, episodes 1-5).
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

const CACHE_VERSION = "seventh-archive-v2.1.0";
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

  /* NETWORK-FIRST for code assets (isCode): a stale mix of old
     index/game/save scripts caused dead buttons; online always
     gets fresh code, offline falls back to the cache. */
  const isCode = /\.(?:js|css|html)$/.test(url.pathname);
  if (isCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  /* static assets: cache-first, refresh in the background */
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
