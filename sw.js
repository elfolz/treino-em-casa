const CACHE = 'treino-shell-v74'
const FILES = ['./', './index.html', './styles.css', './app.js', './firebase-config.js', './firebase-sync.js', './workout-config.js', './storage.js', './date-utils.js', './environment-utils.js', './workout-tips.js', './manifest.webmanifest', './assets/icon.svg', './assets/share-card.png']
self.addEventListener('install', event => {
	event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)))
	self.skipWaiting()
})
self.addEventListener('activate', event => {
	event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))))
	self.clients.claim()
})
self.addEventListener('notificationclick', event => {
	event.notification.close()
	const targetUrl = new URL('./?rest=1', self.registration.scope).href
	event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async clients => {
		const client = clients.find(item => new URL(item.url).origin === self.location.origin)
		if (client) {
			await client.focus()
			client.postMessage({ type: 'OPEN_REST_PLANNER' })
			return
		}
		return self.clients.openWindow(targetUrl)
	}))
})
self.addEventListener('fetch', event => {
	if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return
	event.respondWith((async () => {
		const cached = await caches.match(event.request, { ignoreSearch: event.request.mode === 'navigate' })
		if (cached) return cached
		const response = await fetch(event.request)
		if (response.ok) {
			try {
				const cache = await caches.open(CACHE)
				await cache.put(event.request, response.clone())
			} catch { }
		}
		return response
	})())
})
