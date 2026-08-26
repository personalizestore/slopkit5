/* ==========================================================================
   CYBER-PS5 SERVICE WORKER - Offline Cache Manager
   Ensures PS5 Exploit Host works completely offline without network
   ========================================================================== */

const CACHE_NAME = "cyber-ps5-v131";
const ASSETS_TO_CACHE = [
    "./",
    "./index.html",
    "./poops.html",
    "./p2jb.html",
    "./ui/modern.css",
    "./ui/modern.js",
    "./brand.js",
    "./core.js",
    "./main.js",
    "./mem.js",
    "./int64.js",
    "./rop.js",
    "./rop-worker.js",
    "./rop_slave.js",
    "./syscalls.js",
    "./poops.js",
    "./p2jb.js",
    "./p2jb_lk.js",
    "./p2jb_poops.js",
    "./2.gif",
    "./3.gif",
    "./mmhmm-cats-ps5.gif"
];

self.addEventListener("install", (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
                console.warn("[SW] Cache addAll warning: ", err);
            });
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", (e) => {
    e.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener("fetch", (e) => {
    // Avoid caching API payload calls or dynamic beacons
    if (e.request.url.includes("/api/") || e.request.url.includes("/log/")) {
        return;
    }

    e.respondWith(
        caches.match(e.request).then((res) => {
            return res || fetch(e.request).then((networkRes) => {
                // Cache any newly fetched offset files or payloads dynamically
                if (networkRes.status === 200) {
                    const resClone = networkRes.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(e.request, resClone);
                    });
                }
                return networkRes;
            }).catch(() => {
                return caches.match("./index.html");
            });
        })
    );
});
