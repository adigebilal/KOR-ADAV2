// Kör Ada web sürümü: oyunu saklar, internetsiz açar. Yeni sürümü sayfa indirir ve oyuncuya sorar.
const D = 'korada-web', U = x => new URL(x, self.registration.scope).href, EK = ['korada.webmanifest', 'simge-180.png', 'simge-192.png', 'simge-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const c = await caches.open(D);
  if (!await c.match(U('./'))) await c.add(U('./'));
  await Promise.all(EK.map(x => c.add(U(x)).catch(() => {})));
})()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function sayfa() {
  const c = await caches.open(D), k = await c.match(U('./')), d = await c.match(U('deneme')), n = d ? +await d.text() : 0;
  if (k && n < 2) { await c.put(U('deneme'), new Response(String(n + 1))).catch(() => {}); return k; }
  // saklanan oyun iki kez açılamadıysa siteden yeniden alınır
  try {
    const r = await fetch(U('./'), { cache: 'reload' });
    if (r.ok) { const t = r.clone(); await c.put(U('./'), t); await c.delete(U('deneme')); }
    return r.ok || !k ? r : k;
  } catch (h) { if (k) return k; throw h; }
}
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate' && (u === U('./') || u === U('index.html'))) e.respondWith(sayfa());
  else if (EK.some(x => u === U(x))) e.respondWith(caches.match(u).then(r => r || fetch(e.request)));
});
