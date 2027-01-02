// Medan perang dilihat dari atas. Setiap tempat digambar sekali ke satu kanvas yang berulang, lalu hanya digeser, jadi ringan di ponsel lama.
export const LOOP = 1000;
const TAU = Math.PI * 2;

// Angka acak yang selalu sama, supaya medannya tidak berubah saat layar diputar.
const dice = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const GROUNDS = {
  hills: { base: '#3c4d3a', spots: ['#4b5f42', '#2d3b30', '#57633f'] },
  desert: { base: '#8a7350', spots: ['#9d855d', '#6e5a3f', '#a8905f'] },
  storm: { base: '#333d47', spots: ['#3f4b57', '#262e37', '#48525a'] },
  sea: { base: '#1d4356', spots: ['#245267', '#153444', '#2b6074'] },
  base: { base: '#2d3339', spots: ['#353c43', '#23282e', '#3b4249'] },
};

export function makeTerrain(place, w, scale) {
  const tile = document.createElement('canvas');
  tile.width = Math.ceil(w * scale);
  tile.height = Math.ceil(LOOP * scale);
  const ctx = tile.getContext('2d');
  const rng = dice(place.length * 7919 + place.charCodeAt(0));
  const { base, spots } = GROUNDS[place];
  ctx.scale(tile.width / w, tile.height / LOOP);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, LOOP);
  // Digambar tiga kali supaya tepi atas dan bawahnya bersambung.
  const at = (x, y, paint) => { for (const shift of [-LOOP, 0, LOOP]) { ctx.save(); ctx.translate(x, y + shift); paint(); ctx.restore(); } };
  const blob = (r, color, alpha, squash = 0.7) => {
    const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    soft.addColorStop(0, color);
    soft.addColorStop(1, `${color}00`);
    ctx.globalAlpha = alpha;
    ctx.scale(1, squash);
    ctx.fillStyle = soft;
    ctx.fillRect(-r, -r, r * 2, r * 2);
  };
  const scatter = (n, paint) => { for (let i = 0; i < n; i++) { const a = rng(); const b = rng(); const c = rng(); at(a * w, b * LOOP, () => paint(c, i)); } };
  scatter(46, (k, i) => blob(70 + k * 130, spots[i % 3], 0.55));
  scatter(420, (k, i) => { ctx.globalAlpha = 0.14; ctx.fillStyle = i % 2 ? '#000' : '#fff'; ctx.fillRect(0, 0, 1.5 + k * 3, 1.5 + k * 2); });
  DETAILS[place]({ ctx, w, at, blob, scatter, rng });
  return tile;
}

// Garis berkelok yang ujung atas dan bawahnya bertemu.
function ribbon(ctx, x, swing, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let y = -40; y <= LOOP + 40; y += 20) ctx.lineTo(x + Math.sin(y / LOOP * TAU) * swing + Math.sin(y / LOOP * TAU * 2) * swing * 0.4, y);
  ctx.stroke();
}
// Batu atau puncak gunung: sisi kiri kena cahaya, sisi kanan gelap.
function peak(ctx, r, light, dark) {
  ctx.fillStyle = '#00000055';
  ctx.beginPath(); ctx.ellipse(r * 0.35, r * 0.3, r * 1.05, r * 0.62, 0.3, 0, TAU); ctx.fill();
  const sides = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; const k = r * (0.78 + (i * 7 % 5) * 0.07); return [Math.cos(a) * k, Math.sin(a) * k * 0.8]; });
  sides.forEach(([x, y], i) => {
    const [x2, y2] = sides[(i + 1) % 9];
    ctx.fillStyle = (x + x2) + (y + y2) < 0 ? light : dark;
    ctx.globalAlpha = 0.75 + (i % 3) * 0.12;
    ctx.beginPath(); ctx.moveTo(-r * 0.12, -r * 0.1); ctx.lineTo(x, y); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();
  });
}
function building(ctx, bw, bh, roof) {
  ctx.fillStyle = '#00000066'; ctx.fillRect(7, 9, bw, bh);
  ctx.fillStyle = roof; ctx.fillRect(0, 0, bw, bh);
  ctx.fillStyle = '#ffffff22'; ctx.fillRect(0, 0, bw * 0.5, bh);
  ctx.strokeStyle = '#0a0e14'; ctx.lineWidth = 1.5; ctx.strokeRect(0, 0, bw, bh);
  ctx.strokeStyle = '#0a0e1455';
  for (let y = 8; y < bh; y += 8) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(bw, y); ctx.stroke(); }
}
function light(ctx, color) {
  const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, 13);
  soft.addColorStop(0, color); soft.addColorStop(0.25, `${color}aa`); soft.addColorStop(1, `${color}00`);
  ctx.fillStyle = soft; ctx.fillRect(-13, -13, 26, 26);
}

const DETAILS = {
  hills({ ctx, w, scatter }) {
    ribbon(ctx, w * 0.68, w * 0.16, 44, '#223139');
    ribbon(ctx, w * 0.68, w * 0.16, 34, '#35596a');
    ribbon(ctx, w * 0.66, w * 0.16, 8, '#4d7688');
    ribbon(ctx, w * 0.2, -w * 0.08, 13, '#6a654f');
    scatter(12, k => peak(ctx, 26 + k * 34, '#6d7a5c', '#29352a'));
    scatter(150, k => { const r = 6 + k * 9; ctx.fillStyle = '#00000055'; ctx.beginPath(); ctx.arc(4, 5, r, 0, TAU); ctx.fill(); ctx.fillStyle = k > 0.5 ? '#2c4230' : '#354d34'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#5d774a88'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.5, 0, TAU); ctx.fill(); });
  },
  desert({ ctx, w, scatter }) {
    scatter(30, k => { ctx.strokeStyle = k > 0.5 ? '#c4ab7a66' : '#5a483355'; ctx.lineWidth = 3; const long = 60 + k * 90; ctx.beginPath(); ctx.moveTo(-long, 0); ctx.quadraticCurveTo(0, -26 - k * 20, long, 0); ctx.stroke(); });
    ribbon(ctx, w * 0.34, w * 0.1, 40, '#4c4236');
    ribbon(ctx, w * 0.34, w * 0.1, 34, '#5d5345');
    scatter(16, k => peak(ctx, 14 + k * 30, '#c0a273', '#5b4932'));
    scatter(9, k => { const r = 16 + k * 16; ctx.fillStyle = '#4a3b2a'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.75, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#b89c6c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.75, 0, 0.4, 2.8); ctx.stroke(); });
    scatter(4, k => building(ctx, 46 + k * 26, 38, '#7c6c52'));
  },
  storm({ ctx, scatter }) {
    scatter(38, k => peak(ctx, 34 + k * 62, '#66727e', '#1c232b'));
    scatter(16, k => { ctx.globalAlpha = 0.75; ctx.fillStyle = '#c3cfd8'; ctx.beginPath(); ctx.moveTo(-10 - k * 9, 4); ctx.lineTo(0, -10 - k * 8); ctx.lineTo(7, 1); ctx.lineTo(1, 5); ctx.closePath(); ctx.fill(); });
  },
  sea({ ctx, at, scatter, w }) {
    scatter(170, k => { ctx.strokeStyle = k > 0.75 ? '#a9d3df66' : '#5d9aad44'; ctx.lineWidth = 2; const long = 8 + k * 22; ctx.beginPath(); ctx.moveTo(-long, 0); ctx.quadraticCurveTo(-long / 2, -5, 0, 0); ctx.quadraticCurveTo(long / 2, 5, long, 0); ctx.stroke(); });
    for (const [x, y, k] of [[0.05, 180, 1.2], [0.97, 560, 1.4], [0.1, 840, 0.8]]) at(x * w, y, () => {
      ctx.scale(k, k);
      for (const [r, color] of [[92, '#3a7c8c88'], [74, '#b39f74'], [60, '#49613f']]) { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0.3, 0, TAU); ctx.fill(); }
      peak(ctx, 30, '#8b937a', '#37443a');
    });
  },
  base({ ctx, w, at }) {
    ctx.strokeStyle = '#00000044'; ctx.lineWidth = 2;
    for (let y = 0; y < LOOP; y += 100) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#1b1f24'; ctx.fillRect(w * 0.5 - 74, 0, 148, LOOP);
    ctx.fillStyle = '#c9d1d8'; for (let y = 20; y < LOOP; y += 100) ctx.fillRect(w * 0.5 - 4, y, 8, 52);
    ctx.fillStyle = '#d9a42a'; ctx.fillRect(w * 0.5 - 70, 0, 3, LOOP); ctx.fillRect(w * 0.5 + 67, 0, 3, LOOP);
    for (let y = 0; y < LOOP; y += 100) for (const x of [-82, 82]) at(w * 0.5 + x, y + 50, () => light(ctx, '#ffb84a'));
    [[0.02, 60, 1], [0.86, 240, 0.9], [0.0, 480, 1.1], [0.84, 700, 1]].forEach(([x, y, k], i) => at(x * w, y, () => building(ctx, 74 * k, 96 * k, i % 2 ? '#48525c' : '#3f4a3c')));
    for (const [x, y] of [[0.1, 320], [0.92, 480], [0.1, 760], [0.9, 920]]) at(x * w, y, () => { ctx.fillStyle = '#20252b'; ctx.beginPath(); ctx.arc(0, 0, 38, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8d9bab'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeRect(-12, -14, 0, 28); ctx.strokeRect(12, -14, 0, 28); ctx.strokeRect(-12, 0, 24, 0); });
  },
};
