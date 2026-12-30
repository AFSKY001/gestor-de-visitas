// Service Worker da Central: só existe para o navegador reconhecer o app como instalável.
// Não guarda cache e não interfere em dados: cada pedido segue direto para a rede.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request)));
