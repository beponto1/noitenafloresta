// Guarda o jogo no aparelho para abrir sem internet. A versão é trocada pelo montar.py a cada publicação.
const V = 'noite-19401de00e-2', FILES = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('noite-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (new URL(r.url).pathname.startsWith('/2/')) return; // a versão 2 de teste fica fora do que a versão 1 guarda
  // página: primeiro a internet, para a versão nova chegar logo; sem rede ou com rede lenta, a guardada
  if (r.mode === 'navigate') {
    const net = fetch(r).then(async x => { if (x.ok) await (await caches.open(V)).put('./', x.clone()); return x; });
    const kept = () => caches.match('./');
    e.waitUntil(net.catch(() => {}));
    e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 3000))]).catch(() => {}).then(async x => x || (await kept()) || net));
  } else e.respondWith(caches.match(r).then(x => x || fetch(r)));
});
