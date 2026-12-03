import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { self } from '$app/service-worker';

const CACHE = `pv-${version}`;
// A reverse proxy in front of a self-hosted install commonly intercepts
// /robots.txt at the edge. cache.addAll() during install is all-or-nothing, so
// precaching it would let one proxy quirk fail the entire service worker.
const ASSETS: string[] = [...immutable, ...assets]
	.map(({ path }) => `/${path}`)
	.filter((pathname) => pathname !== '/robots.txt');
const OFFLINE = '/offline.html';

self.addEventListener('install', (event) => {
	event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
	);
});

self.addEventListener('fetch', (event) => {
	if (event.request.method !== 'GET') return;
	const url = new URL(event.request.url);
	if (url.origin === location.origin && ASSETS.includes(url.pathname)) {
		event.respondWith(
			caches
				.open(CACHE)
				.then((cache) => cache.match(event.request).then((hit) => hit ?? fetch(event.request)))
		);
		return;
	}

	if (event.request.mode === 'navigate') {
		event.respondWith(
			fetch(event.request).catch(async () => {
				const cache = await caches.open(CACHE);
				return (await cache.match(OFFLINE)) ?? Response.error();
			})
		);
	}
});
