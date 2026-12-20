// Automatisch erzeugt (vite.config.ts). Version 40775dedcab5
const CACHE = 'chriscuckoo-40775dedcab5';
const FILES = ["./","./assets/nunito-latin-ext-wght-normal-CXYtwYOx.woff2","./assets/nunito-latin-wght-normal-BzFMHfZw.woff2","./assets/avatar-CLeOZPQB.webp","./assets/backdrop-myQ8786Y.webp","./assets/collect-BqW0rwly.mp3","./assets/poster-BBuplB4P.webp","./assets/combo-D-RPq0aJ.mp3","./assets/foil-B5uWB6Yf.mp3","./assets/ice-C65OJ3of.mp3","./assets/gift-8krsgewt.mp3","./assets/invalid-s8i5Hx14.mp3","./assets/jar-DJkKqfeV.mp3","./assets/lose-XOhTfB8L.mp3","./assets/match-DS-HFgdA.mp3","./assets/special-BeB0WIvT.mp3","./assets/shuffle-BkejzbuB.mp3","./assets/finale-DLE8_nka.mp3","./assets/stain-BAgOiHvu.mp3","./assets/star-BGkuaJ0n.mp3","./assets/swap-COAw6UjF.mp3","./assets/unlock-De1ywWwm.mp3","./assets/win-B0oVQAkJ.mp3","./assets/tap-DlOu6O0J.mp3","./assets/index-Dclenaex.css","./assets/index-Bbx68DD2.js","./manifest.webmanifest","./favicon.png","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('chriscuckoo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // Startseite: erst Netz (für Updates), sonst aus dem Speicher.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./', copy));
          return response;
        })
        .catch(() => caches.match('./', { ignoreSearch: true })),
    );
    return;
  }
  // Musik: Safari fragt Teilstücke an (Range). Aus dem Speicher passend zuschneiden, sonst spielt nichts.
  const range = request.headers.get('range');
  if (range) {
    event.respondWith(caches.match(request.url, { ignoreSearch: true }).then(async (hit) => {
      if (!hit) return fetch(request);
      const body = await hit.arrayBuffer();
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      const start = match && match[1] ? Number(match[1]) : 0;
      const end = match && match[2] ? Math.min(Number(match[2]), body.byteLength - 1) : body.byteLength - 1;
      return new Response(body.slice(start, end + 1), {
        status: 206,
        headers: {
          'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg',
          'Content-Range': 'bytes ' + start + '-' + end + '/' + body.byteLength,
          'Content-Length': String(end - start + 1),
          'Accept-Ranges': 'bytes',
        },
      });
    }));
    return;
  }
  // Alles andere trägt eine Prüfsumme im Namen: aus dem Speicher, sonst Netz.
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)));
});
