// Versione mobile Immobiltrade. A ogni modifica della pagina alzare CACHE (se no i telefoni tengono la copia vecchia).
const CACHE = "mobile-v5";
const BASE = ["./", "index.html", "logo.png", "manifest.webmanifest", "icona-180.png", "icona-192.png", "icona-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.pathname.endsWith("/dati.json")) {   // dati: prima la rete, senza rete gli ultimi letti
    // ?t= = sempre la versione fresca (Supabase tiene in memoria il file); la copia per l'uso senza rete si salva senza ?t=
    const chiave = u.origin + u.pathname;
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(chiave, c)); return r; })
      .catch(() => caches.match(chiave)));
    return;
  }
  // pagina e foto: prima la copia nel telefono (veloce), le foto nuove si salvano la prima volta
  e.respondWith(caches.match(e.request, {ignoreSearch: u.origin === location.origin}).then(r => r || fetch(e.request).then(x => {
    if (x.ok && (u.pathname.includes("/foto/") || u.origin === location.origin)) { const c = x.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return x;
  })));
});
