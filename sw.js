// Guarda o jogo no aparelho para abrir sem internet. Montado por ferramenta/monta.py a cada publicação.
const V = 'noite4-1e3e3e0b3c', FILES = ["./", "manifest.webmanifest", "icone-180.png", "icone-192.png", "tres.js?v=d0f38c3c", "moldura.webp?v=ee243e2e", "moldura-luz.webp?v=536c033d", "moldura-garras.webp?v=2362711a", "ceu.webp?v=f86d6ee9", "fontes/alegreya-sans-latin-500-normal.woff2?v=7aad31c6", "fontes/alegreya-sans-latin-700-normal.woff2?v=e8d1f33c", "fontes/caesar-dressing-latin.woff2?v=c12d0abb", "fontes/smythe-latin-400-normal.woff2?v=ac421975", "mapa/sol.jpg", "mapa/lume.jpg", "mapa/gelo.jpg"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
const limpa = () => caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('noite') && n !== V).map(n => caches.delete(n))));
const acha = r => caches.open(V).then(c => c.match(r));
self.addEventListener('activate', e => e.waitUntil(limpa().then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // páginas: primeiro a internet; sem rede ou com rede lenta, a guardada. Cada versão tem a sua chave.
  if (r.mode === 'navigate') {
    const p = u.pathname.replace(/index\.html$/, ''), chave = /\/\d+\/$/.test(p) ? p : './';
    const rede = fetch(r).then(async x => { if (x.ok) await (await caches.open(V)).put(chave, x.clone()); return x; });
    e.waitUntil(rede.catch(() => {}).then(limpa));
    e.respondWith(Promise.race([rede, new Promise(ok => setTimeout(ok, 3000))]).catch(() => {}).then(async x => x || (await acha(chave)) || rede));
  } else e.respondWith(acha(r).then(x => x || fetch(r).then(async y => { if (y.ok && u.search.startsWith('?v=')) await (await caches.open(V)).put(r, y.clone()); return y; })));
});
// na primeira visita, parte das imagens desce antes de este programa assumir: a página manda a lista e elas são guardadas também
self.addEventListener('message', e => {
  const l = (Array.isArray(e.data) ? e.data : []).filter(u => typeof u === 'string' && u.startsWith(location.origin + '/') && u.includes('?v='));
  e.waitUntil(caches.open(V).then(c => Promise.all(l.map(async u => (await c.match(u)) || c.add(u).catch(() => {})))));
});
