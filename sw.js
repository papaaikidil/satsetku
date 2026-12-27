/* Supaya jalan tanpa internet. Naikkan VERSI di sini dan di app.js setiap ada file yang berubah. */
const VERSI = 18;
const AWALAN = 'satsetku-v';
const FILE = ['./', 'index.html', 'style.css', 'data.js', 'app.js', 'manifest.webmanifest', 'font/plus-jakarta-sans.woff2', 'ikon/ikon-192.png', 'ikon/ikon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(AWALAN + VERSI).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  // Alamat ini dipakai bersama aplikasi lain, jadi hanya simpanan Satsetku yang dibersihkan.
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(AWALAN) && n !== AWALAN + VERSI).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'pakai') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(AWALAN + VERSI).then(async (c) => {
    const ada = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return ada || fetch(e.request);
  }));
});
