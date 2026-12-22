// Service worker: guarda os arquivos do app para funcionar offline.
// Ao mudar qualquer arquivo do app, aumente a VERSAO para os aparelhos atualizarem.
const VERSAO = "astral-v10";
const FONTES = "astral-fontes";
const ARQUIVOS = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/app.js", "js/astro.js", "js/geo.js", "js/horoscopo.js", "js/sinastria.js", "js/roda.js", "js/textos.js", "js/calendario.js", "js/ui.js", "js/previsoes.js", "js/textos-amor.js", "js/narrativa.js", "js/textos-historia.js", "js/retrato.js", "js/alma.js", "js/textos-alma.js", "js/textos-leitura.js", "js/ritual.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO && k !== FONTES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Fontes do Google: guardadas na primeira visita, para funcionar offline.
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open(FONTES).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((resp) => {
      if (resp.ok || resp.type === "opaque") c.put(e.request, resp.clone());
      return resp;
    }))));
    return;
  }
  // Busca de cidades e outros endereços externos vão direto para a rede.
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  // Primeiro a rede (para pegar atualizações); sem rede, o que está guardado.
  e.respondWith(
    // no-cache: confere com o servidor, para nunca misturar arquivos de versões diferentes.
    fetch(e.request, { cache: "no-cache" })
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          caches.open(VERSAO).then((c) => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))),
  );
});
