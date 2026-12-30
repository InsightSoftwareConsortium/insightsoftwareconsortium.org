// The previous Gatsby site installed an offline service worker at this URL. Browsers that still
// have it would keep showing the old cached site, so this replacement removes itself and its cache.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(removeOldSite())
})

async function removeOldSite() {
  for (const name of await caches.keys()) await caches.delete(name)
  await self.registration.unregister()
  for (const tab of await self.clients.matchAll({ type: 'window' })) tab.navigate(tab.url)
}
