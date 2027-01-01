// Menyimpan semua berkas permainan di perangkat supaya bisa dibuka tanpa internet.
// Baris FILES dibuat oleh `node tools/build-sw.mjs`; jalankan lagi setiap kali ada berkas yang berubah.
const FILES = {"fonts/baloo2-latin.woff2":"sha256-JvtGENS8l20lhMoV5mwRRl28HyZ6ENymaPyzCA3+WcE=","fonts/fonts.css":"sha256-psZDINGhy7WV39ean7pZWvTaJ3R9JRnJ2cUIbH8+YcI=","fonts/fredoka-latin.woff2":"sha256-mdbHjgQ3ENT4PtkHFneXmLewTraQ9z4K0OjzLR8OmMI=","icons/apple-touch-icon.png":"sha256-LMUcYQZjgyYxx3eVZWiUz60m6UZb3oeoDFLY3WqQ88o=","icons/icon-192.png":"sha256-BtpFg6waYLh4plu39CPaZVJrmCQUxR+rGsWGVVkPjmg=","icons/icon-512.png":"sha256-qdzV29fg7xFpqvK8vABxTR0C/CKFRAFGqCFBPahFujc=","icons/icon-maskable-512.png":"sha256-kf8iGIqNm6xaFwQmIj/oiqqhdzLG5E4GXvRMZoE60bk=","icons/pupfight-192.png":"sha256-uv/lQQyrIVE6+JNwH5jWxMc7Z3oN9wCW3lnsHxap/NE=","icons/pupfight-512.png":"sha256-tu5hLU1wZ+Fc8S+wx6Ii2IAw8lC5Zv0dkQhttLhGjRk=","icons/pupfight-apple.png":"sha256-kvBMNJ0rReZNo/uB7IkEDk8XDPuaqbuXdFQtU1bG8GM=","icons/ular-tangga-192.png":"sha256-ZXS98EjuLVG2xkGyHGm3rU0GQ8gFwidKPDfffwo+goo=","icons/ular-tangga-512.png":"sha256-1XhOs6nxIA59usf8lkwyzJYLnOEjHh2hDMzDVMPtkg0=","icons/ular-tangga-apple.png":"sha256-4PfOCDnPRm+Gx/DfbCcyZeT6nrtj/K5jlw1Z5EdDnTw=","img/flowers-left.svg":"sha256-1sPndSB3eJ1vU2WtngXgi+PjNfOE7suxoox1DtCmT2s=","img/flowers-right.svg":"sha256-cdSRKTnZLguBaqccu0EcC4pzthPAfn9JR5hFS681UkI=","img/logo-wide.webp":"sha256-9g20ZyWFzIdLQgGIJvcxJsD3U7VCKoRfLQR9tP8weyM=","img/logo.webp":"sha256-T0FFykHxRbB3FAZr1oVvQIrg2QK3+35TVKm2q/ywMaA=","img/scene.svg":"sha256-phwEVumztmLl+gBmpXTcbAHUdyl2bP/+83w0qiNWvvA=","index.html":"sha256-YCQinAhOcr0eHerJ7dWMr1kMpVp2CVs2VNf1IUN5E0E=","manifest.webmanifest":"sha256-pmSZcZ5jwKQPbHhhUPSEzZR0w0DUaKw0F9WQuxfsMPs=","pupfight/index.html":"sha256-M7BbCztkxgGnH/3tpcjr/e7f3JxJpAfeFyBXv/KNKHQ=","pupfight/js/app.js":"sha256-E9DRhsYJI8x7gxfUDCUmhLJGXtyepHlq/b5AJydMrWs=","pupfight/js/backup.js":"sha256-mXuHdLwQRNDLtw8RNdDifl2nLdi+O+y4Foocgg0MWrY=","pupfight/js/levels.js":"sha256-QnUm7zWNsP6mWbuwXd9paqxDa/kZPdq1dQH0FjC2FEU=","pupfight/js/quiz.js":"sha256-m/b4NFwrg54+sHF6nlp7Rbgx/6spTy5VgAi2bVQXB2M=","pupfight/js/shop.js":"sha256-3oPf/m2Vp12cjcfJs7jdDAq/ogXaPU9ey/CSeZLS+yE=","pupfight/js/sprites.js":"sha256-4WhSAudddZlgTnOsnb8euirnBdE4tTvuyqMN6umTXgI=","pupfight/js/text.js":"sha256-KqRNR1ClckBW1itFQ1rdVsPLX8BW/5tRtaOB+yBRSf0=","pupfight/js/view.js":"sha256-/cIY0IvVyRBl4tD6EZQ3i0EulxlSi4zSaPO71B6buVc=","pupfight/js/words.js":"sha256-vzURTFE7CAIMk+KK8EzfC45e9NNh910lCDJtzRphHqE=","pupfight/js/world.js":"sha256-Bk41YpnAl2hMrnRC/gLjRDLmhYB6rRymyW1tKorMQw8=","pupfight/style.css":"sha256-5Ffkzy5HLQ4+M2EnG4p14vzXg2S3I3DXMwBlvBlDI2M=","pupfight/voice/en.bin":"sha256-HCULuf+PUSZ7lDZ2eeSu7ZJvQbIlf/lzpHe3Vlr5Rgc=","pupfight/voice/en.json":"sha256-gapHZ9Q8moHBRp+I5Z62DqHXZixpIFOq8GcP/egCd5I=","pupfight/voice/id.bin":"sha256-XzhMQ58j7q98nFM4DlM2MJxC1pFBDikx/Ms30oBtH+M=","pupfight/voice/id.json":"sha256-eBYwdBmTf36aQYu284zaOQfpTxIdARVM/bm2q8Htrak=","pwa.js":"sha256-ven96M7q6RdjscpSb3Qk9/cNIgOmgnhxbnBihOIvMQI=","shared/js/art.js":"sha256-sEI94/b4plYey4uLy/KWHgL3Z0HT+oB90PIkt2iRjRQ=","shared/js/avatars.js":"sha256-SBTEdCrtYJ9gCld3ctEe/unRjlvK5eEomqsmu/ZThiI=","shared/js/challenges.js":"sha256-NbtKX76NozCmpbZBxrA/HS2giIa9BzpNhyD5RFQsTTU=","shared/js/icons.js":"sha256-uDBmHWcnfM84+xatZyYmyuTdIoTCzYG3oHlgrUk84IY=","shared/js/quiz.js":"sha256-qeKYT3dFmKNAhhsOd92JXhShrNDXhxtDIgo1V18EfvU=","shared/js/sound.js":"sha256-AtwVRNf1bUXElf4AkJ+UqHX589S7R0QdEoLG4dYA2Eo=","shared/js/ui.js":"sha256-5y9K4DQJpmBGl7tj+I94theSJDj/uNVDWWRRMy+AjmM=","shared/style.css":"sha256-hhdb0FmkEdyP2T9cO6WHPgfKdZYizys96VVY+ro0LxI=","ular-tangga/index.html":"sha256-nchVYlWt65Vi0dNwuGZL/JIzhdoCJRcBo4MewVwYL78=","ular-tangga/js/adult.js":"sha256-ZNxicB4sB1xnBMH7b7SWyM/V/H8re2R92uQ8l9f+11s=","ular-tangga/js/app.js":"sha256-xcjRWiyPSI2h1YErOh43cfqmty2ZApMvErWkIiyp5Ik=","ular-tangga/js/bank.js":"sha256-526OPq55WmkVxMt1p+qYNWQM7p8kggruK8IVV240UJI=","ular-tangga/js/board.js":"sha256-C0A3nby8QPad8IjPKiOz0wDE0NLYP7/ebTh05smyDmU=","ular-tangga/js/records.js":"sha256-Gtq/yzXWmNgPNAio2M9YfiOK1Y/T2GXNUk5GtWxiYos=","ular-tangga/js/recordsView.js":"sha256-EDFb8gBPGXSxbu0VgxNLV5j3LOhVtubEJAy1V7Df4M0=","ular-tangga/js/text.js":"sha256-JXGqjElkG3WRKIV4a6/EoQFJn1Pl3nSIVuLHalX/SFQ=","ular-tangga/js/xlsx.js":"sha256-9h7ETrsTnkmQTrJeirhCh7WYmyFmct3tT6sH3B5qw7s=","ular-tangga/style.css":"sha256-esIyoQi2qitS1QQSPy5r2FWSaHK0F2jrkfMz0he8DqE=","ular-tangga/voice/en.bin":"sha256-nnGmlchP89YulLkYVcFLA0qQHKQ5Bi+gwLilFf0Sq9s=","ular-tangga/voice/en.json":"sha256-YBr2+AtkywS46IfT+5TSN9A7nLoRHmCp/CeMZsX2Q2Q=","ular-tangga/voice/id.bin":"sha256-yCXUkslBoJDSEIthEvK+4cTOkKETliQI2pZ6NGoR7ig=","ular-tangga/voice/id.json":"sha256-cL67nXYuDQYuhsOuXXENQ2Mb5fQaAK5XuYOoav+YhNw="};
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
