// Kill switch: service worker de la versión React (vite-plugin-pwa), que vivía en /sw.js.
// Si un dispositivo aún lo tiene instalado, el navegador descargará ESTE archivo en su
// próxima revisión, lo activará, borrará los cachés viejos y se desregistrará solo.
// La app Angular registra su propio service worker (ngsw-worker.js) cuando carga.

self.addEventListener('install', () => {
  // No esperar a que se cierren las pestañas: activarse de inmediato
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 1. Borrar todos los cachés (precache de Workbox con la app React)
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      // 2. Desregistrarse: a partir de aquí la página ya no pasa por un service worker viejo
      await self.registration.unregister();
      // 3. Recargar las pestañas abiertas para que pidan la app nueva a la red
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((client) => client.navigate(client.url));
    })(),
  );
});

// Mientras viva, no sirve nada desde caché: todo va a la red
self.addEventListener('fetch', () => {});
