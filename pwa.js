// Memasang permainan supaya bisa dipakai tanpa internet, dan mengurus versi baru.
// Versi baru diunduh lengkap dulu di latar belakang, lalu dipakai saat tombol Perbarui ditekan
// atau saat halaman dibuka lagi. Data di localStorage tidak pernah disentuh.
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw');

function use(worker) {
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  worker.postMessage('use-now');
}

// ready(apply) dipanggil kalau versi baru selesai diunduh ketika halaman sedang terbuka.
export async function watchUpdates(ready) {
  if (!('serviceWorker' in navigator) || local) return;
  try {
    const reg = await navigator.serviceWorker.register(new URL('sw.js', import.meta.url), { updateViaCache: 'none' });
    if (reg.waiting && navigator.serviceWorker.controller) return use(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) ready(() => use(worker)); });
    });
    // Aplikasi yang dibiarkan terbuka berhari-hari tetap memeriksa versi baru.
    let checked = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || Date.now() - checked < 30 * 60 * 1000) return;
      checked = Date.now();
      reg.update().catch(() => {});
    });
  } catch { /* tanpa service worker permainan tetap jalan, hanya perlu internet */ }
}

// Meminta browser tidak menghapus stiker dan foto saat penyimpanan perangkat penuh.
export const keepData = () => navigator.storage?.persist?.().catch(() => {});
