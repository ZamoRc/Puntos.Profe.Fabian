const C = 'puntos-v8';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'icon.png',
  '0-huevo.png', '1-pinguino.png', '2-gato.png', '3-perro.png',
  '4-panda.png', '5-dragon.png', '6-dragon-legendario.png'
];

self.addEventListener('install', e => {
  // Si falta alguna imagen no se cancela la instalación: cada archivo se guarda por separado.
  e.waitUntil(
    caches.open(C).then(c =>
      Promise.allSettled(FILES.map(f => c.add(new Request(f, { cache: 'reload' }))))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Con internet carga siempre la versión más nueva; sin internet usa la copia guardada.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(C).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
