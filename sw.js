// Guarda o jogo no aparelho para abrir sem internet. Gerado por site2.py a cada publicação.
const V = 'noite2-46c2969c6c', FILES = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'capa.webp?v=aaf2a04b', 'capa-baixa.webp?v=85415084', 'moldura.webp?v=5e90d94e', 'moldura-luz.webp?v=baeba86e', 'ceu.webp?v=f86d6ee9', 'fontes/alegreya-sans-latin-500-normal.woff2?v=7aad31c6', 'fontes/alegreya-sans-latin-700-normal.woff2?v=e8d1f33c', 'fontes/smythe-latin-400-normal.woff2?v=ac421975'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// apaga o que as versões anteriores guardaram, inclusive a página antiga da versão 1 na raiz
const limpa = () => caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('noite') && n !== V).map(n => caches.delete(n)))), acha = r => caches.open(V).then(c => c.match(r));
self.addEventListener('activate', e => e.waitUntil(limpa().then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  // páginas: primeiro a internet, para a versão nova chegar logo; sem rede ou com rede lenta, a guardada. Cada versão tem a sua chave.
  if (r.mode === 'navigate') {
    const p = u.pathname.replace(/index\.html$/, ''), key = /\/\d+\/$/.test(p) ? p : './';
    const net = fetch(r).then(async x => { if (x.ok) await (await caches.open(V)).put(key, x.clone()); return x; }), kept = () => acha(key);
    e.waitUntil(net.catch(() => {}).then(limpa)); // o serviço antigo pode ter regravado o dele na troca
    e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 3000))]).catch(() => {}).then(async x => x || (await kept()) || net));
  } else e.respondWith(acha(r).then(x => x || fetch(r).then(async y => { if (y.ok && u.search.startsWith('?v=')) await (await caches.open(V)).put(r, y.clone()); return y; })));
});
