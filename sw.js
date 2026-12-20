// Modo sin conexión: guarda la web en el teléfono la primera vez que se abre.
// Cambia VERSION cada vez que actualices la web, para que los teléfonos descarguen la nueva.
const VERSION = 'repaso-trafo-publico-v6';
const FILES = ['./', './index.html', './inicio.js', './app.js', './datos.js', './temas.js', './guias.js', './estudio.js', './memorizar.js', './buscar.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './plano/index.html', './plano/ejercicios.js', './plano/laboratorio.js',
  './img/figura1.png', './img/figura2.png',
  './img/fig_B.png', './img/fig_C.png', './img/fig_D.png', './img/fig_E.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Primero la red (para recibir actualizaciones); si no hay conexión, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
