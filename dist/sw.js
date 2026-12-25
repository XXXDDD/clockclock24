'use strict';
// The build inserts the exact URLs used in index.html, relative to this site.
const files = [
  "index.html",
  "gallery.css?v=cd8e1cee794b",
  "gallery.js?v=181a1869bebe",
  "presentation.js?v=ddd3e6fb70ea",
  "manifest.webmanifest",
  "assets/lively.webp?v=2af75f1d6ab1",
  "assets/wallpaper-engine.svg?v=2948ad023c7b",
  "assets/brand/shizhen.svg?v=aa064c6d809b",
  "assets/brand/shizhen-180.png?v=53a44245e4e4",
  "assets/brand/shizhen-preview.png",
  "assets/brand/shizhen.png",
  "assets/brand/shizhen-192.png",
  "assets/brand/shizhen-512.png",
  "runtime/timeform.js?v=4fd9be82e15f"
];
const scope = self.registration.scope;
const prefix = 'shizhen-gallery:' + scope + ':';
const cacheName = prefix + '102a9580b29f';
const assets = new Set(files.map(file => new URL(file, scope).href));
const entry = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  // An incomplete download must leave the last working version intact.
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function openGallery(request) {
  // Edition links all load the same shell. The address stays in the browser.
  try {
    const response = await fetch(request);
    if (response.ok) return response;
    return await caches.match(entry, { cacheName }) || response;
  } catch (error) {
    const fallback = await caches.match(entry, { cacheName });
    if (fallback) return fallback;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === scope || url.href === entry)) {
    event.respondWith(openGallery(request));
  } else if (assets.has(request.url) && request.url !== entry) {
    // Only the gallery's own versioned resources. Never intercept packages,
    // other workbenches, unrelated projects or external requests.
    event.respondWith(caches.match(request, { cacheName }).then(hit => hit || fetch(request)));
  }
});
