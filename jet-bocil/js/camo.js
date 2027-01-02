// Jet dari gambar jadi (img/units/). Catnya ditambahkan di sini: warna dasar dan loreng dikalikan ke logam abu-abunya, jadi panel dan goresannya tetap tampak.
import { BLOBS, BOX, PAINTS, STRIPES, WEAPONS } from './jets.js';

// at = letak gambar di kotak jet [x, y, lebar]. nozzles seperti di jets.js. bare = bagian yang tidak dicat: kaca, hidung dan corong mesin.
// arms = letak rudal di sayap, diberi warna senjata. Semuanya dalam satuan kotak jet.
export const JET_PHOTOS = {
  falcon: {
    at: [3, 6, 118], nozzles: [[-9.200, 118], [9.200, 118]],
    bare: 'M62 25C67 28 67.500 36 67 47L65 52H59L57 47C56.500 36 57 28 62 25ZM47 107H59V122H47ZM65 107H77V122H65Z',
    arms: [[22, 59, 8, 11], [22, 91, 8, 8], [94, 59, 8, 11], [94, 91, 8, 8]],
  },
};
const photos = {};
export const hasPhoto = jet => Boolean(photos[jet]);
export const nozzlesOf = (jet, drawn) => (photos[jet] ? JET_PHOTOS[jet].nozzles : drawn);

// Kalau gambarnya gagal dimuat, jet yang digambar di jets.js tetap dipakai.
export const loadJets = () => Promise.all(Object.keys(JET_PHOTOS).map(async jet => {
  const img = new Image();
  img.src = new URL(`../img/units/${jet}.webp`, import.meta.url).href;
  try { await img.decode(); photos[jet] = img; } catch { /* dipakai jet gambaran */ }
}));

const SHARP = 3.6; // piksel untuk setiap satuan, cukup untuk layar ponsel yang paling tajam
const done = {};
export function paintJet({ jet, paint, weapon }) {
  const key = `${jet} ${paint} ${weapon}`;
  if (done[key]) return done[key];
  const { at: [x, y, w], bare, arms } = JET_PHOTOS[jet];
  const layer = () => { const c = document.createElement('canvas'); c.width = BOX[0] * SHARP; c.height = BOX[1] * SHARP; const ctx = c.getContext('2d'); ctx.scale(SHARP, SHARP); return [c, ctx]; };
  const put = ctx => ctx.drawImage(photos[jet], x, y, w, w);
  const [out, ctx] = layer();
  put(ctx);
  const tint = (fill, strength, mode) => {
    const [c, t] = layer();
    fill(t);
    t.globalCompositeOperation = 'destination-in';
    put(t);
    ctx.globalCompositeOperation = mode;
    ctx.globalAlpha = strength;
    ctx.drawImage(c, 0, 0, ...BOX);
    ctx.globalAlpha = 1;
  };
  const { base, camo, stripes, trim } = PAINTS[paint];
  const coat = t => {
    t.fillStyle = base[2]; t.fillRect(0, 0, ...BOX);
    if (stripes) { t.fillStyle = camo[0]; t.fill(new Path2D(STRIPES)); } else camo.forEach((color, i) => { t.fillStyle = color; t.fill(new Path2D(BLOBS[i])); });
    t.globalCompositeOperation = 'destination-out';
    t.fill(new Path2D(bare));
    t.globalCompositeOperation = 'source-over';
  };
  if (camo.length) { tint(coat, 0.5, 'color'); tint(coat, 0.8, 'multiply'); tint(coat, 0.28, 'source-over'); }
  // Ujung hidung dan rudal memakai warna hiasan.
  tint(t => { t.fillStyle = trim; t.beginPath(); t.moveTo(50, 19); t.lineTo(74, 19); t.lineTo(62, 0); t.fill(); }, 0.85, 'multiply');
  const [dark, , tip] = WEAPONS[weapon].missile;
  tint(t => { for (const [ax, ay, aw, ah] of arms) { t.fillStyle = tip === '#ffffff' ? dark : tip; t.fillRect(ax, ay, aw, ah); } }, 0.9, 'multiply');
  const small = document.createElement('canvas'); // untuk tombol dan rak hanggar
  small.width = BOX[0] * 1.6; small.height = BOX[1] * 1.6;
  small.getContext('2d').drawImage(out, 0, 0, small.width, small.height);
  return done[key] = { canvas: out, body: `<image href="${small.toDataURL()}" width="${BOX[0]}" height="${BOX[1]}"/>` };
}
