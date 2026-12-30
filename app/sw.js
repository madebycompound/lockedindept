// Locked In app service worker. Keeps the app opening when there's no signal, and is where reminders will arrive.
// Network first: members always get the latest version when online; the saved copy is only used offline.
const CACHE = 'lid-app-v10';
const SHELL = ['/app/', '/portal/config.js', '/portal/data.js', '/fonts/archivo-500.woff2', '/fonts/archivo-800.woff2',
  '/img/favicon-192.png?v=3', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const shell = SHELL.some(s => (s.startsWith('http') ? s === r.url : u.origin === location.origin && (u.pathname + u.search === s || u.pathname === s)));
  const nav = r.mode === 'navigate' && u.origin === location.origin && u.pathname.startsWith('/app');
  if (!shell && !nav) return;                       // everything else (Supabase, the API) goes straight to the network
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(nav ? '/app/' : r, copy)); } return res; })
    .catch(() => caches.match(nav ? '/app/' : r).then(m => m || Response.error())));
});
// Reminders (switched on once the sending side is set up)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Locked In', { body: d.body || '', icon: '/img/favicon-192.png?v=3', badge: '/img/favicon-96.png?v=3', tag: d.tag || 'lid', data: { url: d.url || '/app/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/app/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if (c.url.includes('/app') && 'focus' in c) return c.focus(); return self.clients.openWindow(url); }));
});
