self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(
    Promise.all([
      caches.delete("crawlscope-shell-v1"),
      self.registration.unregister(),
    ]),
  ),
);
