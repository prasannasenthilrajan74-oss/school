const CACHE_NAME = "tvschool-static-v1";
const APP_SHELL_URL = "/";
const PRECACHE_URLS = [
  APP_SHELL_URL,
  "/images/tv-logo.png",
  "/images/school/school-crest-logo.jpg",
];

/** Preloads the app shell and small brand assets for later visits. */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch((error) => {
        console.error("Could not precache the school site shell.", error);
        throw error;
      })
  );
});

/** Removes older app caches and activates this worker for open pages. */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("tvschool-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
      .catch((error) => {
        console.error("Could not activate the school site cache.", error);
        throw error;
      })
  );
});

/** Uses local copies for static assets and falls back to the shell offline. */
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (
    request.method !== "GET" ||
    requestUrl.origin !== self.location.origin ||
    requestUrl.pathname.startsWith("/api/")
  ) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(loadNavigation(request));
    return;
  }

  if (requestUrl.pathname.startsWith("/assets/") || requestUrl.pathname.startsWith("/images/")) {
    event.respondWith(loadStaticAsset(request));
  }
});

/** Fetches the latest page and uses the cached app shell when offline. */
async function loadNavigation(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(APP_SHELL_URL, response.clone()).catch((error) => {
        console.warn("Could not refresh the cached app shell.", error);
      });
    }
    return response;
  } catch (error) {
    console.warn("Navigation is offline; using the cached app shell.", error);
    return (await cache.match(request)) ?? (await cache.match(APP_SHELL_URL)) ??
      new Response("The school site is unavailable offline.", { status: 503 });
  }
}

/** Serves cached images and hashed bundles, saving a copy after first use. */
async function loadStaticAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request);
  if (cachedResponse) return cachedResponse;

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone()).catch((error) => {
        console.warn("Could not store a static asset in cache.", error);
      });
    }
    return response;
  } catch (error) {
    console.warn("A requested static asset is unavailable.", error);
    return new Response("This asset is unavailable offline.", { status: 503 });
  }
}
