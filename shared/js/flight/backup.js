// Menyimpan kemajuan ke berkas dan membacanya lagi. Semua terjadi di perangkat ini; tidak ada yang dikirim ke internet.
import { BAG, POWERS } from './world.js';

const LIMIT = 1e6;
const count = n => (Number.isFinite(Number(n)) && Number(n) > 0 ? Math.floor(Number(n)) : 0);

const through = (data, stream) => new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer();

// game = nama folder permainannya, supaya berkas permainan lain tidak tertukar.
export function makeBackup(game, { COUNT, labelOf }, { readShop }) {
  // Melengkapi dan membersihkan kemajuan, dari penyimpanan browser maupun dari berkas.
  function readProgress(raw) {
    const from = raw && typeof raw === 'object' ? raw : {};
    const shop = readShop(from);
    const done = {};
    for (let i = 0; i < COUNT; i++) { const n = count(from.done?.[labelOf(i)]); if (n) done[labelOf(i)] = n; }
    return { ...shop, stars: count(shop.stars), spent: count(shop.spent), flights: count(from.flights), done, bag: Object.fromEntries(POWERS.map(p => [p, Math.min(BAG, count(from.bag?.[p]))])) };
  }

  // Berkas dipadatkan dengan gzip. Browser lama yang tidak bisa memadatkan menyimpan JSON biasa.
  async function pack(progress, when = new Date()) {
    const text = JSON.stringify({ game, version: 1, saved: when.toISOString(), progress });
    return globalThis.CompressionStream ? through(text, new CompressionStream('gzip')) : new TextEncoder().encode(text).buffer;
  }

  // Hasilnya { saved, progress }, atau null kalau berkasnya bukan simpanan permainan ini.
  async function unpack(data) {
    try {
      if (data.byteLength > LIMIT) return null;
      const [a, b] = new Uint8Array(data);
      const bytes = a === 0x1f && b === 0x8b ? await through(data, new DecompressionStream('gzip')) : data;
      const file = JSON.parse(new TextDecoder().decode(bytes));
      if (file.game !== game || !file.progress || typeof file.progress !== 'object') return null;
      const saved = new Date(file.saved);
      return { saved: Number.isNaN(saved.getTime()) ? null : saved, progress: readProgress(file.progress) };
    } catch { return null; }
  }

  const fileName = (when = new Date()) => `${game}-${when.getFullYear()}-${`${when.getMonth() + 1}`.padStart(2, '0')}-${`${when.getDate()}`.padStart(2, '0')}.save`;

  return { readProgress, pack, unpack, fileName };
}

// Aplikasi yang dipasang di iPhone tidak bisa mengunduh langsung, jadi memakai menu Bagikan > Simpan ke File.
export async function saveFile(data, name) {
  const file = new File([data], name, { type: 'application/octet-stream' });
  if (navigator.standalone && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch (error) { if (error.name === 'AbortError') return false; }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return true;
}
