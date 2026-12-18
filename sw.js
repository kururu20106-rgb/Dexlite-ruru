const C = 'dexlite-v40-fokus-game-nonton-belajar-jogging';
/* Cache pengenal wajah: nama tetap, TIDAK dihapus saat versi aplikasi naik,
   supaya script + model wajah tidak perlu diunduh ulang tiap update. */
const FACE_CACHE = 'dexlite-face-v1';
const FACE_URL = /^https:\/\/(cdn\.jsdelivr\.net\/(npm\/face-api\.js|gh\/justadudewhohacks\/face-api\.js)[@\/]|unpkg\.com\/face-api\.js[@\/]|cdn\.statically\.io\/gh\/justadudewhohacks\/face-api\.js\/|raw\.githubusercontent\.com\/justadudewhohacks\/face-api\.js\/)/;

self.addEventListener('install', e => e.waitUntil(
  caches.open(C)
    .then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon.svg']))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C && k !== FACE_CACHE).map(k => caches.delete(k))))
    .then(() => clients.claim())
));

self.addEventListener('fetch', e => {
  /* Script + model face-api: cache-first dari cache wajah persisten.
     Hanya respons ok yang disimpan (error/opaque tidak ikut tersimpan). */
  if (e.request.method === 'GET' && FACE_URL.test(e.request.url)) {
    e.respondWith(caches.open(FACE_CACHE).then(cache =>
      cache.match(e.request).then(hit => hit || fetch(e.request).then(r => {
        if (r && r.ok) cache.put(e.request, r.clone()).catch(() => {});
        return r;
      }))
    ));
    return;
  }
  /* Sisanya seperti sebelumnya: network-first, fallback cache. */
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok) {
      const x = r.clone();
      caches.open(C).then(c => c.put(e.request, x)).catch(() => {});
    }
    return r;
  }).catch(() => caches.match(e.request)));
});
