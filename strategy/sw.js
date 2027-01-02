// Кеш игры. Код и стили берутся из сети (с запасом на офлайн), тяжёлые материалы — из кеша.
// При замене материалов увеличьте номер.
const CACHE = 'zolotaya-bulla-4';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('zolotaya-bulla-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (q.headers.has('range')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = u.origin + u.pathname, hit = await c.match(key), put = r => { if (r.ok && r.status === 200) c.put(key, r.clone()).catch(() => {}); return r; };
    if (u.pathname.includes('/assets/') && hit) return hit;
    try { return put(await fetch(q)); } catch (err) { if (hit) return hit; throw err; }
  })());
});
