// Offline support for Reading Notes.
// - App files (/_nuxt/, hashed): cache first, they never change.
// - Pages and API: network first, falling back to the cache when offline.
// - On install, every book's notes are cached, so all of them can be read offline.

const CACHE = "reading-notes-v2"
const PRECACHE = ["/", "/favorites", "/api/books", "/manifest.webmanifest", "/icon.svg", "/icon-192.png"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(PRECACHE)
      await cacheAllBooks(cache)
      await self.skipWaiting()
    })()
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      await self.clients.claim()
    })()
  )
})

async function cacheAllBooks(cache) {
  try {
    const books = await (await fetch("/api/books")).json()
    await Promise.all(
      books.map((book) => cache.add(`/api/books/${book.slug}`).catch(() => {}))
    )
  } catch {
    // offline or server error: books get cached as they are visited
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== self.location.origin) return

  if (url.pathname.startsWith("/_nuxt/")) {
    event.respondWith(cacheFirst(request))
  } else {
    event.respondWith(networkFirst(request))
  }
})

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) (await caches.open(CACHE)).put(request, response.clone())
  return response
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: request.mode === "navigate" })
    if (cached) return cached
    // A page never loaded directly: serve the home page and tell the app where to go,
    // it then renders the page from the cached data
    if (request.mode === "navigate") {
      const shell = await cache.match("/")
      if (shell) {
        const url = new URL(request.url)
        const target = JSON.stringify(url.pathname + url.search).replace(/</g, "\\u003c")
        const html = (await shell.text()).replace(
          "<head>",
          `<head><script>window.__offlineRedirect=${target}</script>`
        )
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } })
      }
    }
    throw error
  }
}
