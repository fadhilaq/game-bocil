// Menyimpan semua berkas permainan di perangkat supaya bisa dibuka tanpa internet.
// Baris FILES dibuat oleh `node tools/build-sw.mjs`; jalankan lagi setiap kali ada berkas yang berubah.
const FILES = {"fonts/baloo2-latin.woff2":"sha256-JvtGENS8l20lhMoV5mwRRl28HyZ6ENymaPyzCA3+WcE=","fonts/baloo2.css":"sha256-8yLLXX6AuRzMvIBxSc9OAoTZ7DaHVGioOQO4sECpD4M=","icons/apple-touch-icon.png":"sha256-Cl0RhvrayePLjIj4Tlq0RUwzV7pjglxmgILKGHszAG0=","icons/icon-192.png":"sha256-IiQ60S/utjZA77IlRiX9sqgsKjwryZslESC6U4O5CKY=","icons/icon-512.png":"sha256-NyAoNlKpdrj1pFsVKZnO+Pl6G/DxMByFoNyNEi8rGc4=","icons/icon-maskable-512.png":"sha256-HFuklpjiUXadwJRSDsw5XozNYxVJXIgGS25Cq0lG5s4=","index.html":"sha256-ElproBmIZqwSSJ/zNtlb9knRQfRvivxazbipL8+gc4s=","manifest.webmanifest":"sha256-AKuGmTdiJRw4Ez3PMWymXKkREL19hDqDiULwJzfJUG0=","pwa.js":"sha256-ven96M7q6RdjscpSb3Qk9/cNIgOmgnhxbnBihOIvMQI=","ular-tangga/index.html":"sha256-RQvtVZ+KeBHewzqpTYY5Z5G+LVuQ6Lw7PJ6EM6DnF1A=","ular-tangga/js/adult.js":"sha256-hQN15YrEKO26V6izPA/5in0kGAvvjz2wSjCa4I0xlJg=","ular-tangga/js/app.js":"sha256-pK4kSXxvPVjIZzn2ZQVYggH98ogqnFJ0KBzBAa2IjTU=","ular-tangga/js/art.js":"sha256-sEI94/b4plYey4uLy/KWHgL3Z0HT+oB90PIkt2iRjRQ=","ular-tangga/js/board.js":"sha256-C0A3nby8QPad8IjPKiOz0wDE0NLYP7/ebTh05smyDmU=","ular-tangga/js/challenges.js":"sha256-DW0E0nDA4HuDo4DI6s6ThKD7GPuPtRbZufev5JnJA0s=","ular-tangga/js/records.js":"sha256-aZY09Hkc2Hw2fXzPJSPxBo7bAO4YnGPGmwns3q9sjDI=","ular-tangga/js/recordsView.js":"sha256-FV4fgrQ+pg7p1TyXJZnDlE4A4I+J5hW9K84tsR3UoY8=","ular-tangga/js/sound.js":"sha256-bXpqyGKG/FNHJKgyGHth0yLq6LkLBtOAkiu7xznovYs=","ular-tangga/js/text.js":"sha256-6nF/GoxL+UqnooP/XrOV09jrZtGSOfUAFjf0gC2ATt4=","ular-tangga/style.css":"sha256-1Y4vU2JuIl+S1ihhvsSnnNcM3yTE/KU8b2KBq6W/I4k="};
const PREFIX = 'game-bocil-';
const CACHE = PREFIX + Object.values(FILES).map(h => h.slice(7, 13)).join('').replace(/\W/g, '_');
const urlOf = path => new URL(path, self.registration.scope).href;

// integrity memastikan setiap berkas benar-benar versi ini. Satu berkas saja yang gagal atau
// masih versi lama membatalkan pemasangan: versi sebelumnya tetap dipakai dan dicoba lagi nanti.
async function install() {
  const cache = await caches.open(CACHE);
  await Promise.all(Object.entries(FILES).map(async ([path, integrity]) => {
    if (await cache.match(urlOf(path))) return; // sudah terunduh pada percobaan sebelumnya
    const response = await fetch(`${urlOf(path)}?v=${encodeURIComponent(integrity.slice(7, 19))}`, { integrity, cache: 'no-store' });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    await cache.put(urlOf(path), new Response(await response.blob(), { headers: { 'Content-Type': response.headers.get('Content-Type') || '' } }));
  }));
}

self.addEventListener('install', event => event.waitUntil(install()));

self.addEventListener('activate', event => event.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener('message', event => { if (event.data === 'use-now') self.skipWaiting(); });

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const path = url.origin + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
  event.respondWith(caches.open(CACHE).then(cache => cache.match(path)).then(hit => hit || fetch(event.request)));
});
