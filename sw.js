const C = 'dexlite-v46-animasi-halus-penyambutan';
/* Cache pengenal wajah: nama tetap, TIDAK dihapus saat versi aplikasi naik,
   supaya script + model wajah tidak perlu diunduh ulang tiap update. */
const FACE_CACHE = 'dexlite-face-v1';
const FACE_URL = /^https:\/\/(cdn\.jsdelivr\.net\/(npm\/face-api\.js|gh\/justadudewhohacks\/face-api\.js)[@\/]|unpkg\.com\/face-api\.js[@\/]|cdn\.statically\.io\/gh\/justadudewhohacks\/face-api\.js\/|raw\.githubusercontent\.com\/justadudewhohacks\/face-api\.js\/)/;

const FACE_FILES = [
  'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/tiny_face_detector_model-weights_manifest.json',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/tiny_face_detector_model-shard1',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/face_landmark_68_tiny_model-weights_manifest.json',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/face_landmark_68_tiny_model-shard1',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/face_recognition_model-weights_manifest.json',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/face_recognition_model-shard1',
  'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights/face_recognition_model-shard2'
];

self.addEventListener('install', e => e.waitUntil(
  caches.open(C)
    .then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon.svg']))
    .then(() => self.skipWaiting())
    .then(() => caches.open(FACE_CACHE))
    .then(cache => Promise.all(FACE_FILES.map(u =>
      cache.match(u).then(hit => hit || fetch(u).then(r => { if (r && r.ok) return cache.put(u, r); }).catch(() => {}))
    )))
    .catch(() => {})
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
