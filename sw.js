/* THE GAME OPENS FROM THE PHONE, NEVER FROM THE NET (owner 2 Jan 2027: 游戏一直在加载，一直进不去). Before, every start asked the server first and a slow
   connection that neither answers nor fails kept you waiting for ever. Now: the page and everything else come out of the cache at once; a new build is downloaded in
   the background by the install step below and is there the next time the game is opened (or at a tap on the pill, ui/z_newver.js). */
const C = 'ember-1798878972', KEEP = ['ember-mus1', 'ember-trv3', 'ember-map2'];
const get = u => fetch(new Request(u, { cache: 'no-cache', credentials: 'same-origin' })).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r; });
async function page() { const r = await get('index.html'), q = r.clone(), R = q.body.getReader(), a = await R.read(); R.cancel().catch(() => {});   /* is it really this build? (a mirror may still hand out the old one) */
  if (!new TextDecoder().decode(a.value.slice(0, 200)).includes('ember 1798878972')) throw new Error('old page'); return r; }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { const c = await caches.open(C); if (await c.match('index.html')) return;
  for (const u of ['three.min.js', 'manifest.json', 'icon-180.png']) await c.put(u, await get(u)); await c.put('index.html', await page()); })()); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// a page with this header next to one without must get a new process: the only way to get the sound back on an iPhone after a reload (freshUrl in b1_core.js)
const coop = r => { const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups'); return new Response(r.body, { status: 200, headers: h }); };
const from = (name, req) => caches.open(name).then(c => c.match(req, { ignoreSearch: true }).then(h => h || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /(version\.txt|sw\.js|privacy\.html)$/.test(u.pathname)) return;
  if (e.request.mode === 'navigate') { const g = u.searchParams.get('g') === '1'; e.respondWith(caches.open(C).then(c => c.match('index.html')).then(h => h || caches.match('index.html')).then(h => h || fetch(e.request)).then(r => g ? coop(r) : r)); return; }
  // music, map photos, photos of the journeys are kept across updates (rename the cache when they change)
  e.respondWith(from(/\/mus\//.test(u.pathname) ? KEEP[0] : /\/trv\//.test(u.pathname) ? KEEP[1] : /\/map\//.test(u.pathname) ? KEEP[2] : C, e.request)); });
