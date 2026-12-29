// keeps the game playable offline; always tries the network first so updates arrive
const C = 'ember-1798566972';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'three.min.js', 'manifest.json', 'icon-180.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== 'ember-mus1' && k !== 'ember-trv3' && k !== 'ember-map1').map(k => caches.delete(k)))).then(() => self.clients.claim())));
// 切换角色 reloads as index.html?fast=1: answer that from the cache (no 4 MB download); three.min.js never changes inside one build
// a page with this header next to one without must get a new process: the only way to get the sound back on an iPhone after a reload (freshUrl in b1_core.js)
const coop = r => { if (!r) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups'); return new Response(r.body, { status: 200, headers: h }); };
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; const u = new URL(e.request.url);
  if (e.request.mode === 'navigate' && u.searchParams.get('g') === '1') { e.respondWith((u.searchParams.get('fast') === '1' ? caches.match(e.request, { ignoreSearch: true }) : Promise.resolve(null)).then(h => h || fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }))).catch(() => caches.match(e.request, { ignoreSearch: true })).then(coop)); return; }
  if ((u.searchParams.get('fast') === '1' && e.request.mode === 'navigate') || /three\.min\.js$/.test(u.pathname)) { e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request))); return; }
  if (/\/mus\//.test(u.pathname)) { e.respondWith(caches.open('ember-mus1').then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }   // music samples: kept across updates (rename the cache when they change)
  if (/\/map\/[^/]+webp$/.test(u.pathname)) { e.respondWith(caches.open('ember-map1').then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  if (/\/trv\//.test(u.pathname)) { e.respondWith(caches.open('ember-trv3').then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }   // photos of the journeys (rename the cache when they change)
  if (/version\.txt$/.test(u.pathname)) return;   // the game asks for this itself, never from a cache
  /* the page itself: always ask the server (GitHub tells browsers to keep it 10 minutes, so an update just shipped was not seen) */
  e.respondWith(fetch(e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
