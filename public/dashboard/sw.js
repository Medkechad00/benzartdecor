/* Network only. No CacheStorage, IndexedDB, tokens or private response persistence. */
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  event.respondWith(fetch(new Request(event.request, {cache:'no-store'})).catch(() => {
    if(event.request.mode !== 'navigate') return Response.error();
    return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Benzart Atelier — hors ligne</title><body><main><h1>Benzart Atelier · hors ligne</h1><p>Une connexion est nécessaire pour accéder à l’atelier.</p><a href="/dashboard/">Réessayer</a></main></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  }));
});
