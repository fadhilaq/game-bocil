// Bagian gambar canvas yang dipakai semua permainan pesawat: ukuran layar, huruf, angka, sinar, peringatan dan tenaga raksasa.
import { BEAM, H, beamOf } from './world.js';

// Kanvas dengan tinggi dunia yang tetap; lebar dunia mengikuti bentuk layar. sized(skala) dipanggil setiap kali ukurannya berubah.
export function makeStage(canvas, sized) {
  let scale = 1;
  let w = 400;
  return {
    ctx: canvas.getContext('2d'),
    get w() { return w; },
    get scale() { return scale; },
    fit(force) {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(2, devicePixelRatio || 1);
      const size = [Math.round(box.width * ratio), Math.round(box.height * ratio)];
      if (!box.height || (!force && size[0] === canvas.width && size[1] === canvas.height)) return w;
      [canvas.width, canvas.height] = size;
      scale = canvas.height / H;
      w = canvas.width / scale;
      sized(scale);
      return w;
    },
    toWorld(e) {
      const box = canvas.getBoundingClientRect();
      return [(e.clientX - box.left) / box.width * w, (e.clientY - box.top) / box.height * H];
    },
  };
}

// Angka pada balon teman. Yang sedang dicari berdenyut dan berpinggir hijau.
export function friend(ctx, draw, f, wanted, t) {
  const size = f.n == null ? 1 : 1.2;
  ctx.save();
  ctx.globalAlpha = wanted ? 1 : 0.8;
  draw(ctx, `friend-${f.kind}`, f.x, f.y, { size, turn: Math.sin(f.age * 1.4) * 0.08, alpha: wanted ? 1 : 0.8 });
  if (f.n != null) {
    ctx.translate(f.x, f.y - 31);
    if (wanted) { const k = 1 + Math.sin(t * 5) * 0.07; ctx.scale(k, k); }
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, 7);
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = wanted ? '#2f8248' : '#b98d6b';
    ctx.lineWidth = 5;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = wanted ? '#2f8248' : '#7d5f50';
    ctx.font = "700 30px Fredoka, 'Baloo 2', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.n, 0, 2);
  }
  ctx.restore();
}

// Sinar musuh: garis putus-putus sebagai peringatan, lalu menyala.
// Warnanya dari luar ke dalam, lalu warna peringatannya.
const FIRE = [['rgba(255, 59, 48, .45)', 40], ['#ff7a3d', 24], ['#fff6c4', 10]];
export function beams(ctx, e, t, colors = FIRE, warn = 'rgba(224, 40, 31, .75)') {
  const strike = beamOf(e) === 'strike';
  const top = e.y + e.r * 0.5;
  ctx.save();
  ctx.lineCap = 'round';
  for (const at of e.beam.at) {
    const x = e.x + at;
    for (const [color, width] of strike ? colors : [[warn, 5]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(strike ? [] : [4, 16]);
      ctx.lineDashOffset = -t * 60;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, e.y + e.r + BEAM);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Cahaya merah di belakang boss; makin kuat saat marah.
export function glow(ctx, e, t) {
  const r = e.r * (e.angry ? 2.1 : 1.7) + Math.sin(t * 4) * 6;
  const light = ctx.createRadialGradient(e.x, e.y, e.r * 0.4, e.x, e.y, r);
  light.addColorStop(0, `rgba(224, 40, 31, ${e.angry ? 0.75 : e.mini ? 0.35 : 0.5})`);
  light.addColorStop(1, 'rgba(224, 40, 31, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(e.x - r, e.y - r, r * 2, r * 2);
}

// Tepi layar memerah perlahan saat boss datang atau marah. Denyutnya lambat, tidak berkedip cepat.
export function alarm(ctx, w, left, still) {
  const strength = Math.min(1, left) * (still ? 0.4 : 0.35 + Math.sin(left * 6) * 0.15);
  for (const [x, y, x2, y2, bx, by, bw, bh] of [[0, 0, 0, 130, 0, 0, w, 130], [0, H, 0, H - 130, 0, H - 130, w, 130], [0, 0, 60, 0, 0, 0, 60, H], [w, 0, w - 60, 0, w - 60, 0, 60, H]]) {
    const edge = ctx.createLinearGradient(x, y, x2, y2);
    edge.addColorStop(0, `rgba(200, 20, 20, ${strength})`);
    edge.addColorStop(1, 'rgba(200, 20, 20, 0)');
    ctx.fillStyle = edge;
    ctx.fillRect(bx, by, bw, bh);
  }
}

export const LETTER_COLORS = ['#dd3b40', '#2b6cc4', '#2f8248', '#b4560f', '#8446c4'];
export function letter(ctx, l, { fill = '#fffaf0', colors = LETTER_COLORS } = {}) {
  ctx.save();
  ctx.translate(l.x, l.y + Math.sin(l.age * 6) * 4);
  ctx.rotate(Math.sin(l.age * 3) * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, 7);
  ctx.fillStyle = fill;
  ctx.strokeStyle = colors[l.n % 5];
  ctx.lineWidth = 6;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = colors[l.n % 5];
  ctx.font = "700 42px Fredoka, 'Baloo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(l.letter, 0, 2);
  ctx.restore();
}

export function rain(ctx, w, t) {
  ctx.strokeStyle = 'rgba(235, 245, 255, .4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 46; i++) {
    const x = (i * 0.618) % 1 * (w + 60);
    const y = (i * 97 + t * 360) % (H + 40) - 20;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 18);
  }
  ctx.stroke();
}

export function meter(ctx, x, y, full, half, angry, { back = '#fffaf0', edge = '#5b3422', fill = '#9a72d6' } = {}) {
  ctx.fillStyle = back;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - half, y - 7, half * 2, 14, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = angry ? '#e0281f' : fill;
  ctx.beginPath(); ctx.roundRect(x - half + 3, y - 4, Math.max(8, (half * 2 - 6) * full), 8, 4); ctx.fill();
}
