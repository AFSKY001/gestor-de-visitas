// Desativa o Service Worker antigo do Gestor, que ficou registrado na raiz do site.
// Não tem cache nem interceptação: limpa o cache, se desregistra e recarrega as abas abertas.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(janelas => janelas.forEach(j => j.navigate(j.url)))
  );
});
