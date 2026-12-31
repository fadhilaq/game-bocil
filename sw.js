// Menyimpan semua berkas permainan di perangkat supaya bisa dibuka tanpa internet.
// Baris FILES dibuat oleh `node tools/build-sw.mjs`; jalankan lagi setiap kali ada berkas yang berubah.
const FILES = {"fonts/baloo2-latin.woff2":"sha256-JvtGENS8l20lhMoV5mwRRl28HyZ6ENymaPyzCA3+WcE=","fonts/fonts.css":"sha256-psZDINGhy7WV39ean7pZWvTaJ3R9JRnJ2cUIbH8+YcI=","fonts/fredoka-latin.woff2":"sha256-mdbHjgQ3ENT4PtkHFneXmLewTraQ9z4K0OjzLR8OmMI=","icons/apple-touch-icon.png":"sha256-LMUcYQZjgyYxx3eVZWiUz60m6UZb3oeoDFLY3WqQ88o=","icons/icon-192.png":"sha256-BtpFg6waYLh4plu39CPaZVJrmCQUxR+rGsWGVVkPjmg=","icons/icon-512.png":"sha256-qdzV29fg7xFpqvK8vABxTR0C/CKFRAFGqCFBPahFujc=","icons/icon-maskable-512.png":"sha256-kf8iGIqNm6xaFwQmIj/oiqqhdzLG5E4GXvRMZoE60bk=","icons/ular-tangga-192.png":"sha256-ZXS98EjuLVG2xkGyHGm3rU0GQ8gFwidKPDfffwo+goo=","icons/ular-tangga-512.png":"sha256-1XhOs6nxIA59usf8lkwyzJYLnOEjHh2hDMzDVMPtkg0=","icons/ular-tangga-apple.png":"sha256-4PfOCDnPRm+Gx/DfbCcyZeT6nrtj/K5jlw1Z5EdDnTw=","img/flowers-left.svg":"sha256-1sPndSB3eJ1vU2WtngXgi+PjNfOE7suxoox1DtCmT2s=","img/flowers-right.svg":"sha256-cdSRKTnZLguBaqccu0EcC4pzthPAfn9JR5hFS681UkI=","img/logo-wide.webp":"sha256-9g20ZyWFzIdLQgGIJvcxJsD3U7VCKoRfLQR9tP8weyM=","img/logo.webp":"sha256-T0FFykHxRbB3FAZr1oVvQIrg2QK3+35TVKm2q/ywMaA=","img/scene.svg":"sha256-phwEVumztmLl+gBmpXTcbAHUdyl2bP/+83w0qiNWvvA=","index.html":"sha256-gKEVXr/1OY56tOs/OqFT71h5Z0NVIEH+M2jBJpMqpCI=","manifest.webmanifest":"sha256-pmSZcZ5jwKQPbHhhUPSEzZR0w0DUaKw0F9WQuxfsMPs=","pwa.js":"sha256-ven96M7q6RdjscpSb3Qk9/cNIgOmgnhxbnBihOIvMQI=","ular-tangga/index.html":"sha256-q2JnoXISf1FEKaerpzcRsoPdWtgAmgLQUJ7sZGqThJE=","ular-tangga/js/adult.js":"sha256-cEVB05Pb/liH11A2ah6lBSlYexSsCHIdy1pKfA7Q3RU=","ular-tangga/js/app.js":"sha256-gD0guxrf0pB09ROkKYGpOYUg5XuupsGu+cRzQuRICr8=","ular-tangga/js/art.js":"sha256-sEI94/b4plYey4uLy/KWHgL3Z0HT+oB90PIkt2iRjRQ=","ular-tangga/js/avatars.js":"sha256-SBTEdCrtYJ9gCld3ctEe/unRjlvK5eEomqsmu/ZThiI=","ular-tangga/js/bank.js":"sha256-YLKz18YhWRblZftAmfUAH23BYfSbuj4Fp4xrCpC6dPE=","ular-tangga/js/board.js":"sha256-C0A3nby8QPad8IjPKiOz0wDE0NLYP7/ebTh05smyDmU=","ular-tangga/js/challenges.js":"sha256-NbtKX76NozCmpbZBxrA/HS2giIa9BzpNhyD5RFQsTTU=","ular-tangga/js/icons.js":"sha256-oh9dzM7eDmPyXptrH17dORFpEtqsS7QaQRpEj7sqay8=","ular-tangga/js/records.js":"sha256-aZY09Hkc2Hw2fXzPJSPxBo7bAO4YnGPGmwns3q9sjDI=","ular-tangga/js/recordsView.js":"sha256-zF+Rpv4j6qXrUvcIQB7Idnt1tGGlH2yKZjJklDDP2cA=","ular-tangga/js/sound.js":"sha256-SCpGrEHbHfsrb629VUzGVs+T9nqz4tgx9SPj3XXWQCg=","ular-tangga/js/text.js":"sha256-JXGqjElkG3WRKIV4a6/EoQFJn1Pl3nSIVuLHalX/SFQ=","ular-tangga/js/xlsx.js":"sha256-9h7ETrsTnkmQTrJeirhCh7WYmyFmct3tT6sH3B5qw7s=","ular-tangga/style.css":"sha256-M75PCB2fNUGOxKfrt6TBO+V77/AkQrShrKah7b/uOss=","ular-tangga/voice/en.bin":"sha256-nnGmlchP89YulLkYVcFLA0qQHKQ5Bi+gwLilFf0Sq9s=","ular-tangga/voice/en.json":"sha256-YBr2+AtkywS46IfT+5TSN9A7nLoRHmCp/CeMZsX2Q2Q=","ular-tangga/voice/id.bin":"sha256-yCXUkslBoJDSEIthEvK+4cTOkKETliQI2pZ6NGoR7ig=","ular-tangga/voice/id.json":"sha256-cL67nXYuDQYuhsOuXXENQ2Mb5fQaAK5XuYOoav+YhNw="};
const PREFIX = 'game-bocil-';
const CACHE = PREFIX + Object.values(FILES).map(h => h.slice(7, 13)).join('').replace(/\W/g, '_');
// Bank soal selalu diambil yang terbaru dari internet, jadi file Excel bisa diganti tanpa menyusun ulang daftar di atas.
// Salinan terakhirnya disimpan untuk dipakai tanpa internet.
const BANK = 'ular-tangga/questions/bank-soal.xlsx';
const BANK_CACHE = 'soal-bocil';
const urlOf = path => new URL(path, self.registration.scope).href;

async function freshBank() {
  const response = await fetch(urlOf(BANK), { cache: 'no-cache' });
  if (!response.ok) throw new Error(response.status);
  await (await caches.open(BANK_CACHE)).put(urlOf(BANK), response.clone());
  return response;
}

async function latestBank() {
  const fresh = freshBank();
  const saved = await (await caches.open(BANK_CACHE)).match(urlOf(BANK));
  if (!saved) return fresh;
  fresh.catch(() => {});
  return Promise.race([fresh.catch(() => saved), new Promise(done => setTimeout(done, 4000, saved))]);
}

// integrity memastikan setiap berkas benar-benar versi ini. Satu berkas saja yang gagal atau
// masih versi lama membatalkan pemasangan: versi sebelumnya tetap dipakai dan dicoba lagi nanti.
// Berkas yang tidak berubah disalin dari versi sebelumnya, jadi rekaman suara tidak diunduh ulang.
async function install() {
  await freshBank().catch(() => {}); // tidak boleh membatalkan pemasangan
  const cache = await caches.open(CACHE);
  const older = await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.open(k)));
  await Promise.all(Object.entries(FILES).map(async ([path, integrity]) => {
    if (await cache.match(urlOf(path))) return; // sudah terunduh pada percobaan sebelumnya
    for (const old of older) {
      const same = await old.match(urlOf(path));
      if (same?.headers.get('X-Integrity') === integrity) return cache.put(urlOf(path), same);
    }
    const response = await fetch(`${urlOf(path)}?v=${encodeURIComponent(integrity.slice(7, 19))}`, { integrity, cache: 'no-store' });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    await cache.put(urlOf(path), new Response(await response.blob(), { headers: { 'Content-Type': response.headers.get('Content-Type') || '', 'X-Integrity': integrity } }));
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
  if (path === urlOf(BANK)) return event.respondWith(latestBank());
  event.respondWith(caches.open(CACHE).then(cache => cache.match(path)).then(hit => hit || fetch(event.request)));
});
