import { shore } from './levels.js';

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
  clouds: { base: '#40627c', spots: ['#4d7390', '#35546c', '#5a80a0'] },
  canyon: { base: '#7a4a34', spots: ['#8d5940', '#5c3526', '#a06a4a'] },
  sunset: { base: '#553a4c', spots: ['#6e4550', '#3e2e44', '#8a5148'] },
  snow: { base: '#8b9ca9', spots: ['#a3b3bf', '#73848f', '#b4c2cc'] },
  volcano: { base: '#2c2625', spots: ['#3a302e', '#1d1919', '#463430'] },
  forest: { base: '#27382f', spots: ['#314639', '#1b2922', '#3d5040'] },
  ice: { base: '#2c5a70', spots: ['#376b82', '#20485c', '#417a90'] },
  squall: { base: '#1b2f3b', spots: ['#243d4b', '#13232d', '#2c4655'] },
  harbor: { base: '#21495a', spots: ['#2a5769', '#183a49', '#316375'] },
  deep: { base: '#10283a', spots: ['#163449', '#0a1c2a', '#1b3d52'] },
  stars: { base: '#0c0f22', spots: ['#1b1d49', '#0a0c1a', '#2c1c4c'] },
  moon: { base: '#6a6f78', spots: ['#7c828c', '#555a63', '#888e98'] },
  belt: { base: '#10101f', spots: ['#1f1b3b', '#0b0b17', '#3a2438'] },
  mars: { base: '#84452f', spots: ['#9a5439', '#673322', '#ad6646'] },
  station: { base: '#0e1020', spots: ['#1a1d3c', '#0a0c18', '#241b40'] },
};
// Langit di atasnya: warna awan (kosong = tanpa awan), hujan, dan empty = angkasa tanpa tanah, jadi tidak ada bayangan di bawah.
const WHITE = '206, 216, 224';
const GREY = '60, 70, 82';
export const SKIES = {
  hills: { cloud: WHITE }, clouds: { cloud: WHITE }, storm: { cloud: GREY, rain: true }, canyon: { cloud: '214, 184, 160' }, sunset: { cloud: '236, 168, 128' },
  desert: { cloud: WHITE }, snow: { cloud: '238, 244, 248' }, volcano: { cloud: '70, 58, 56' }, forest: { cloud: WHITE }, base: {},
  sea: { cloud: WHITE }, ice: { cloud: WHITE }, squall: { cloud: GREY, rain: true }, harbor: { cloud: WHITE }, deep: { cloud: '96, 118, 134' },
  stars: { empty: true }, moon: {}, belt: { empty: true }, mars: { cloud: '196, 120, 84' }, station: { empty: true },
};

// Medan dari gambar jadi di img/: persegi, dan tepi atas dan bawahnya bersambung. dark = seberapa gelap dibuat, supaya jet dan peluru tetap jelas.
// Layar sempit hanya memperlihatkan bagian tengahnya; batu di tepinya dihindari kapal dan tank lewat `lane` di levels.js.
// sides = di layar sempit kedua sisi gambar didekatkan, supaya isi tepinya tetap terlihat: inset = piksel tepi yang dibuang, soft = lebar sambungannya.
// files = nama gambarnya kalau bukan nama tempatnya; kalau lebih dari satu, dipakai bergantian (gambar pertama ada di atas gambar kedua).
// Tempat yang belum punya gambar digambar oleh DETAILS di bawah.
export const PHOTOS = {
  hills: { dark: 0.06 }, clouds: { dark: 0, files: ['clouds', 'clouds-2'] }, storm: { dark: 0 }, canyon: { dark: 0.24 }, sunset: { dark: 0.16 },
  desert: { dark: 0.2 }, snow: { dark: 0.3 }, volcano: { dark: 0, sides: { inset: 130, soft: 70 } }, forest: { dark: 0 }, base: { dark: 0.1 },
  sea: { dark: 0 }, squall: { dark: 0.34, files: ['deep'] }, deep: { dark: 0.08 }, stars: { dark: 0, sides: { inset: 0, soft: 130 } },
};
export const filesOf = place => PHOTOS[place]?.files || [place];
const photos = {};
// Gambar dimuat saat tempatnya pertama kali dibuka; done dipanggil setelah semuanya siap. Sebelum itu, atau kalau gagal, dipakai medan gambaran.
export function loadPhoto(place, done) {
  if (!(place in PHOTOS) || photos[place]) return;
  const images = photos[place] = filesOf(place).map(file => { const img = new Image(); img.src = new URL(`../img/${file}.webp`, import.meta.url).href; return img; });
  Promise.all(images.map(img => img.decode())).then(() => { images.ready = true; done(); }, () => {});
}
// Semua ubin medan sebuah tempat; biasanya satu, dan dipakai bergantian kalau lebih.
export const makeTiles = (place, w, scale) => (photos[place]?.ready ? photos[place] : [null]).map(img => makeTerrain(place, w, scale, img));

function photoTile(ctx, img, w, { dark, sides }) {
  const k = img.width / Math.max(LOOP, w); // piksel gambar untuk setiap satuan dunia
  const tall = LOOP / Math.max(LOOP, w) * img.height;
  if (!sides || w > LOOP * 0.8) ctx.drawImage(img, (img.width - w * k) / 2, 0, w * k, tall, 0, 0, w, LOOP);
  else {
    // Layar sempit: sisi kiri dan kanan gambar didekatkan dan disambung lembut di tengah, jadi planet di tepi tetap terlihat.
    const { inset, soft } = sides;
    const half = w / 2 + soft / 2;
    ctx.drawImage(img, inset, 0, half * k, img.height, 0, 0, half, LOOP);
    const right = document.createElement('canvas');
    right.width = Math.ceil(half * k);
    right.height = img.height;
    const r = right.getContext('2d');
    r.drawImage(img, right.width - img.width + inset, 0);
    const fade = r.createLinearGradient(0, 0, soft * k, 0);
    fade.addColorStop(0, '#0000'); fade.addColorStop(1, '#000');
    r.globalCompositeOperation = 'destination-in';
    r.fillStyle = fade;
    r.fillRect(0, 0, right.width, right.height);
    ctx.drawImage(right, w - half, 0, half, LOOP);
  }
  ctx.fillStyle = `rgba(16, 18, 30, ${dark})`;
  ctx.fillRect(0, 0, w, LOOP);
}

function makeTerrain(place, w, scale, img) {
  const tile = document.createElement('canvas');
  tile.width = Math.ceil(w * scale);
  tile.height = Math.ceil(LOOP * scale);
  const ctx = tile.getContext('2d');
  const rng = dice(place.length * 7919 + place.charCodeAt(0));
  const { base, spots } = GROUNDS[place];
  ctx.scale(tile.width / w, tile.height / LOOP);
  if (img) { photoTile(ctx, img, w, PHOTOS[place]); return tile; }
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

// Awan dari atas: banyak bulatan lembut, terang di kiri atas dan gelap di kanan bawah. turns = angka acak.
function puffs(ctx, k, top, shade, turns) {
  const round = (x, y, r, color, alpha) => {
    const soft = ctx.createRadialGradient(x, y, 0, x, y, r);
    soft.addColorStop(0, color); soft.addColorStop(0.45, `${color}b0`); soft.addColorStop(1, `${color}00`);
    ctx.globalAlpha = alpha; ctx.fillStyle = soft; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const lumps = Array.from({ length: 13 }, () => { const a = turns() * TAU; const d = turns(); return [Math.cos(a) * d * 74 * k, Math.sin(a) * d * 34 * k, (22 + (1 - d) * 26 + turns() * 10) * k]; });
  for (const [x, y, r] of lumps) round(x + 22 * k, y + 30 * k, r * 1.3, '#0a1018', 0.2);
  for (const [x, y, r] of lumps) round(x + 4 * k, y + 7 * k, r * 1.25, shade, 0.8);
  for (const [x, y, r] of lumps) round(x - 4 * k, y - 5 * k, r * 0.8, top, 0.6);
}
function crater(ctx, r, floor, rim) {
  ctx.fillStyle = floor;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.13);
  ctx.strokeStyle = '#00000066'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 3.4, 5.9); ctx.stroke();
  ctx.strokeStyle = rim; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0.3, 2.9); ctx.stroke();
}
function trees(scatter, n, colors, ctx) {
  scatter(n, k => {
    const r = 7 + k * 9;
    for (const [dx, dy, size, color] of [[4, 6, 1, '#00000055'], [0, 0, 1, colors[0]], [-1, -1, 0.66, colors[1]], [-2, -2, 0.32, colors[2]]]) {
      ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; const d = r * size * (i % 2 ? 0.72 : 1.1); ctx.lineTo(dx + Math.cos(a) * d, dy + Math.sin(a) * d); }
      ctx.fill();
    }
  });
}
function waves(ctx, scatter, n, colors) {
  scatter(n, k => { ctx.strokeStyle = colors[k > 0.75 ? 0 : 1]; ctx.lineWidth = 2; const long = 8 + k * 22; ctx.beginPath(); ctx.moveTo(-long, 0); ctx.quadraticCurveTo(-long / 2, -5, 0, 0); ctx.quadraticCurveTo(long / 2, 5, long, 0); ctx.stroke(); });
}
function stars(ctx, scatter, blob) {
  scatter(9, (k, i) => blob(110 + k * 120, ['#4a2f8a', '#1f4a8a', '#7a2f5a'][i % 3], 0.34));
  scatter(260, k => { ctx.globalAlpha = 0.35 + k * 0.6; ctx.fillStyle = k > 0.8 ? '#ffe2b8' : '#dfe8ff'; ctx.beginPath(); ctx.arc(0, 0, 0.6 + k * 1.3, 0, TAU); ctx.fill(); });
  scatter(7, k => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 12); g.addColorStop(0, '#fff'); g.addColorStop(0.2, '#bcd4ffaa'); g.addColorStop(1, '#bcd4ff00'); ctx.globalAlpha = 0.5 + k * 0.4; ctx.fillStyle = g; ctx.fillRect(-12, -12, 24, 24); });
}
// Planet jauh dengan sisi gelap.
function planet(ctx, r, colors, ring) {
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * 0.42, -0.35, 0.15, Math.PI - 0.15); ctx.stroke(); }
}

const DETAILS = {
  clouds({ ctx, scatter, blob }) {
    scatter(12, k => blob(60 + k * 70, k > 0.5 ? '#3f5a45' : '#2f4f3f', 0.7));
    scatter(16, k => puffs(ctx, 0.9 + k * 1.1, '#c9d6df', '#71899b', dice(1 + Math.floor(k * 1e6))));
    scatter(14, k => puffs(ctx, 0.35 + k * 0.5, '#dbe5ec', '#8299aa', dice(1 + Math.floor(k * 1e6))));
  },
  sunset({ ctx, scatter }) {
    scatter(18, k => puffs(ctx, 1 + k * 1.2, '#c47c5e', '#61405a', dice(1 + Math.floor(k * 1e6))));
    scatter(14, k => puffs(ctx, 0.4 + k * 0.6, '#e8a46c', '#854f58', dice(1 + Math.floor(k * 1e6))));
  },
  canyon({ ctx, w, scatter }) {
    ribbon(ctx, w * 0.5, w * 0.2, 118, '#4a2a1e');
    ribbon(ctx, w * 0.5, w * 0.2, 96, '#3a211a');
    ribbon(ctx, w * 0.5, w * 0.2, 30, '#3c6470');
    ribbon(ctx, w * 0.49, w * 0.2, 7, '#6a95a0');
    for (const x of [-64, 64]) ribbon(ctx, w * 0.5 + x, w * 0.2, 4, '#c08a62');
    scatter(20, k => peak(ctx, 20 + k * 40, '#c0805a', '#4f2c20'));
  },
  snow({ ctx, w, scatter }) {
    ribbon(ctx, w * 0.62, w * 0.12, 42, '#6c7c88');
    ribbon(ctx, w * 0.62, w * 0.12, 34, '#5a6872');
    scatter(14, k => peak(ctx, 24 + k * 42, '#e8f0f5', '#5f6f7b'));
    trees(scatter, 70, ['#24402f', '#3f6650', '#dfe9ee'], ctx);
  },
  volcano({ ctx, w, scatter, blob }) {
    for (const [x, swing] of [[0.24, 0.1], [0.78, -0.12]]) for (const [width, color] of [[46, '#5a1c0c88'], [26, '#8f2a0e'], [14, '#d9581c'], [5, '#ffb24a']]) ribbon(ctx, w * x, w * swing, width, color);
    scatter(26, k => peak(ctx, 20 + k * 42, '#5f524c', '#151212'));
    scatter(6, k => { const r = 18 + k * 16; crater(ctx, r, '#8f2a0e', '#6a5a52'); blob(r * 0.8, '#ff9a3a', 0.8, 0.8); });
  },
  forest({ ctx, w, scatter }) {
    ribbon(ctx, w * 0.36, w * 0.12, 30, '#4a4638');
    ribbon(ctx, w * 0.36, w * 0.12, 24, '#5f5945');
    scatter(8, k => peak(ctx, 18 + k * 26, '#67705c', '#232c25'));
    scatter(5, k => crater(ctx, 15 + k * 14, '#2b2a20', '#6a6650'));
    trees(scatter, 230, ['#1b3326', '#2b4a36', '#4f7350'], ctx);
  },
  ice({ ctx, w, at, rng, scatter }) {
    waves(ctx, scatter, 90, ['#d2eef866', '#8fc4d644']);
    // Bongkahan besar hanya di tepi, di luar jalur kapal.
    for (let i = 0; i < 30; i++) {
      const k = rng();
      const edge = shore(w);
      const r = Math.min(edge * 0.62, 16 + k * 46);
      const x = rng() * Math.max(4, edge - r);
      at(i % 2 ? w - x : x, rng() * LOOP, () => floe(r, i));
    }
    scatter(40, (k, i) => floe(2 + k * 5, i));
    function floe(r, i) {
      const sides = Array.from({ length: 8 }, (_, n) => { const a = n / 8 * TAU + i; const d = r * (0.72 + (n * 5 + i) % 4 * 0.1); return [Math.cos(a) * d, Math.sin(a) * d * 0.8]; });
      for (const [dy, color] of [[7, '#123646'], [3, '#6fa9be'], [0, '#c4dbe5']]) { ctx.fillStyle = color; ctx.beginPath(); sides.forEach(([x, y]) => ctx.lineTo(x, y + dy)); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = '#7fb0c488'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.1); ctx.lineTo(0, r * 0.1); ctx.lineTo(r * 0.4, -r * 0.2); ctx.stroke();
    }
  },
  squall({ ctx, w, scatter }) {
    for (let y = 30; y < LOOP; y += 77) { ctx.strokeStyle = '#4c6c7c55'; ctx.lineWidth = 9; ctx.beginPath(); for (let x = -20; x <= w + 20; x += 12) ctx.lineTo(x, y + Math.sin(x / 46 + y) * 11); ctx.stroke(); ctx.strokeStyle = '#a8c4d055'; ctx.lineWidth = 2; ctx.stroke(); }
    waves(ctx, scatter, 150, ['#d5e6ee88', '#6d93a555']);
  },
  harbor({ ctx, at, scatter, w }) {
    const dock = shore(w) - 6;
    waves(ctx, scatter, 120, ['#a9d3df66', '#5d9aad44']);
    for (const [side, y] of [[0, 120], [1, 420], [0, 720]]) at(side ? w : 0, y, () => {
      ctx.scale(side ? -1 : 1, 1);
      ctx.fillStyle = '#00000055'; ctx.fillRect(0, 10, dock + 8, 84);
      ctx.fillStyle = '#5b6068'; ctx.fillRect(0, 0, dock, 84);
      ctx.strokeStyle = '#d9a42a'; ctx.lineWidth = 3; ctx.strokeRect(-6, 4, dock + 2, 76);
      ['#8a3a2c', '#2f5f7c', '#6f7a3c', '#8a6a2c'].forEach((color, i) => { ctx.save(); ctx.translate(dock - 34 - (i % 2) * 34, 12 + Math.floor(i / 2) * 34); building(ctx, 28, 24, color); ctx.restore(); });
    });
  },
  deep({ ctx, scatter, blob }) {
    scatter(10, k => blob(60 + k * 80, '#2f7f86', 0.28));
    waves(ctx, scatter, 170, ['#9cc6d666', '#3f6f8555']);
  },
  stars({ ctx, at, w, scatter, blob }) {
    stars(ctx, scatter, blob);
    at(w * 0.86, 260, () => planet(ctx, 92, ['#8fc8f0', '#2f6fae', '#12294f', '#070a18']));
    at(w * 0.16, 740, () => planet(ctx, 46, ['#f0c890', '#a8683c', '#3a1f1c', '#0b0a14'], '#d8b48899'));
  },
  belt({ ctx, at, w, scatter, blob }) {
    stars(ctx, scatter, blob);
    at(w * 0.2, 420, () => planet(ctx, 70, ['#e0a0c8', '#7a3f78', '#26163a', '#0a0a16'], '#c8a0d888'));
    scatter(40, k => peak(ctx, 5 + k * 15, '#6d6570', '#1c1a26'));
  },
  moon({ ctx, scatter }) {
    scatter(34, k => crater(ctx, 9 + k * k * 58, '#565b64', '#a9afb8'));
    scatter(10, k => peak(ctx, 14 + k * 26, '#a2a8b2', '#383c44'));
  },
  mars({ ctx, w, scatter }) {
    scatter(30, k => { ctx.strokeStyle = k > 0.5 ? '#c07a5066' : '#4f261955'; ctx.lineWidth = 3; const long = 60 + k * 90; ctx.beginPath(); ctx.moveTo(-long, 0); ctx.quadraticCurveTo(0, -26 - k * 20, long, 0); ctx.stroke(); });
    ribbon(ctx, w * 0.3, w * 0.14, 40, '#552a1c');
    ribbon(ctx, w * 0.31, w * 0.14, 24, '#47221a');
    scatter(12, k => crater(ctx, 14 + k * 38, '#5a2c1f', '#c88760'));
    scatter(18, k => peak(ctx, 14 + k * 32, '#c47c58', '#472216'));
  },
  station({ ctx, w, at, scatter, blob }) {
    stars(ctx, scatter, blob);
    const left = w * 0.5 - 92;
    ctx.fillStyle = '#05060d'; ctx.fillRect(left - 10, 0, 204, LOOP);
    ctx.fillStyle = '#272b42'; ctx.fillRect(left, 0, 184, LOOP);
    for (let y = 0; y < LOOP; y += 100) {
      ctx.fillStyle = '#323853'; ctx.fillRect(left + 8, y + 6, 78, 40); ctx.fillRect(left + 98, y + 54, 78, 40);
      ctx.fillStyle = '#1b1e30'; ctx.fillRect(left + 98, y + 6, 78, 40); ctx.fillRect(left + 8, y + 54, 78, 40);
      ctx.strokeStyle = '#0a0c16'; ctx.lineWidth = 2; ctx.strokeRect(left + 4, y + 2, 176, 96);
      for (const x of [-92, 92]) at(w * 0.5 + x, y + 50, () => light(ctx, '#6fd8ff'));
    }
    for (const y of [150, 650]) for (const side of [-1, 1]) { const x = w * 0.5 + side * 92; ctx.fillStyle = '#3a4060'; ctx.fillRect(Math.min(x, x + side * w), y + 18, w, 10); for (let i = 0; i < 3; i++) { ctx.fillStyle = '#1b3a78'; ctx.strokeStyle = '#7fa8e0'; ctx.lineWidth = 1.5; const bx = x + side * (16 + i * 52) - (side < 0 ? 46 : 0); ctx.fillRect(bx, y - 26, 46, 98); ctx.strokeRect(bx, y - 26, 46, 98); ctx.strokeRect(bx, y + 6, 46, 34); ctx.strokeRect(bx + 15, y - 26, 16, 98); } }
  },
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
