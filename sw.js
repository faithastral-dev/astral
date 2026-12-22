// Service worker: guarda os arquivos do app para funcionar offline.
// Ao mudar qualquer arquivo do app, aumente a VERSAO para os aparelhos atualizarem.
const VERSAO = "astral-v2";
const ARQUIVOS = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/app.js", "js/astro.js", "js/geo.js", "js/horoscopo.js", "js/sinastria.js", "js/roda.js", "js/textos.js", "js/calendario.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Busca de cidades e outros endereços externos vão direto para a rede.
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  // Primeiro a rede (para pegar atualizações); sem rede, o que está guardado.
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copia = r.clone();
        caches.open(VERSAO).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))),
  );
});
