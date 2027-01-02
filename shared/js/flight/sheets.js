// Gambar SVG untuk canvas. Setiap gambar disiapkan sekali pada ukuran layar, jadi menggambarnya ringan di ponsel lama.
// pictures: { nama: [lebar, tinggi, isi SVG] }. line dan width = garis tepi bawaan.
// Isi keempat (boleh kosong) = alamat gambar jadi, misalnya webp, yang dipakai menggantikan isi SVG-nya kalau berhasil dimuat.
// Isi kelima = tambahan SVG di atas gambar jadi itu, hanya untuk tombol dan kartu, misalnya menara tank yang di canvas digambar terpisah.
// shadows = siapkan juga bayangannya (gambar yang sama, seluruhnya hitam).

// Setiap gambar memakai nama gradasi sendiri; kalau sama, warnanya hilang saat gambar pertama sedang disembunyikan.
let serial = 0;
export function ownIds(text) {
  const ids = [...text.matchAll(/\bid="([\w-]+)"/g)].map(m => m[1]);
  if (!ids.length) return text;
  serial += 1;
  return ids.reduce((all, id) => all.replaceAll(`id="${id}"`, `id="${id}-${serial}"`).replaceAll(`(#${id})`, `(#${id}-${serial})`).replaceAll(`"#${id}"`, `"#${id}-${serial}"`), text);
}

export function makeSheets(pictures, { line, width = 3, shadows = false }) {
  const sheets = {};
  let scale = 0;
  const hasSprite = name => name in pictures;
  const svg = name => {
    const [w, h, body] = pictures[name];
    return ownIds(`<svg xmlns="http://www.w3.org/2000/svg" class="pic" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g stroke="${line}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`);
  };

  async function load(name, ready) {
    const [w, h, , photo, extra = ''] = pictures[name];
    if (ready) return { img: ready, w, h };
    const img = new Image(w, h);
    if (photo) {
      img.src = photo;
      try {
        await img.decode();
        pictures[name][2] = `<image href="${photo}" width="${w}" height="${h}"/>${extra}`;
        return { img, w, h };
      } catch { /* dipakai isi SVG-nya */ }
    }
    img.src = `data:image/svg+xml,${encodeURIComponent(svg(name))}`;
    await img.decode().catch(() => {});
    return { img, w, h };
  }
  const sheet = s => { const c = document.createElement('canvas'); c.width = Math.ceil(s.w * scale); c.height = Math.ceil(s.h * scale); return c; };
  function prepare(s) {
    s.ready = sheet(s);
    s.ready.getContext('2d').drawImage(s.img, 0, 0, s.ready.width, s.ready.height);
    if (!shadows) return;
    s.shadow = sheet(s);
    const ctx = s.shadow.getContext('2d');
    ctx.drawImage(s.ready, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillRect(0, 0, s.shadow.width, s.shadow.height);
  }
  async function loadSprites() {
    await Promise.all(Object.keys(pictures).map(async name => { sheets[name] = await load(name); }));
  }
  function sizeSprites(size) {
    scale = size;
    Object.values(sheets).forEach(prepare);
  }

  // ready = gambar atau canvas yang sudah jadi, untuk isi SVG yang sama.
  // Mengganti isi sebuah gambar, misalnya pesawat yang dihias. Kalau diganti cepat-cepat, yang terakhir dipilih yang dipakai.
  const turns = {};
  async function redraw(name, body, ready) {
    const mine = turns[name] = (turns[name] || 0) + 1;
    pictures[name][2] = body;
    const s = await load(name, ready);
    if (mine !== turns[name]) return;
    if (scale) prepare(s);
    sheets[name] = s;
  }

  // Menggambar dengan titik tengah di x, y.
  function draw(ctx, name, x, y, { size = 1, turn = 0, alpha = 1, flip = false, shadow = false } = {}) {
    const s = sheets[name];
    if (!s?.ready) return;
    ctx.save();
    ctx.translate(x, y);
    if (turn) ctx.rotate(turn);
    if (flip) ctx.scale(-1, 1);
    ctx.globalAlpha = alpha;
    ctx.drawImage(shadow ? s.shadow : s.ready, -s.w * size / 2, -s.h * size / 2, s.w * size, s.h * size);
    ctx.restore();
  }
  return { hasSprite, svg, loadSprites, sizeSprites, redraw, draw };
}
