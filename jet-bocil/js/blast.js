// Ledakan: bola api, asap, pecahan logam dan guncangan layar. Hanya gambar; tidak mengubah aturan permainan.
// Api membesar dan meredup perlahan, dan tidak ada kilatan putih selayar, supaya tidak berkedip cepat.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MOST = 260; // pecahan dan asap paling banyak, supaya ponsel lama tetap lancar

// Ledakan berantai untuk raksasa: [detik, geser x, geser y, ukuran]. Jaraknya paling sedikit setengah detik dan tempatnya berjauhan,
// dan apinya padam pelan (SLOW), supaya tidak ada bagian layar yang berkedip lebih dari tiga kali sedetik.
const SLOW = 1.7;
export const CHAIN = {
  mini: [[0, -30, 8, 0.9], [0.5, 34, -14, 1], [1.1, 0, 0, 1.9]],
  boss: [[0, -112, 0, 1], [0.6, 112, -6, 1], [1.2, -58, 30, 1.1], [1.8, 62, 26, 1.1], [2.6, 0, 4, 3.2]],
};

function puff(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const ctx = c.getContext('2d');
  const soft = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  stops.forEach(([at, color]) => soft.addColorStop(at, color));
  ctx.fillStyle = soft;
  ctx.fillRect(0, 0, 96, 96);
  return c;
}
// Tepinya dibuat bergumpal dari beberapa bulatan, jadi tidak tampak seperti lingkaran rapi.
function lumpy(stops) {
  const one = puff(stops);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.drawImage(one, 32 + Math.cos(a) * 22 - 6, 32 + Math.sin(a) * 22 - 6, 76, 76); }
  ctx.drawImage(one, 20, 20, 88, 88);
  return c;
}

export function makeBlasts() {
  const art = {
    fire: lumpy([[0, 'rgba(255, 240, 184, 1)'], [0.3, 'rgba(255, 190, 62, .95)'], [0.62, 'rgba(232, 88, 22, .75)'], [0.85, 'rgba(110, 28, 12, .3)'], [1, 'rgba(60, 14, 8, 0)']]),
    smoke: lumpy([[0, 'rgba(34, 34, 38, .5)'], [0.6, 'rgba(44, 44, 50, .3)'], [1, 'rgba(50, 50, 56, 0)']]),
    trail: puff([[0, 'rgba(214, 220, 226, .6)'], [1, 'rgba(190, 198, 206, 0)']]),
    light: puff([[0, 'rgba(255, 150, 50, .5)'], [1, 'rgba(255, 90, 20, 0)']]),
    scorch: puff([[0, 'rgba(10, 10, 12, .75)'], [0.6, 'rgba(14, 12, 12, .5)'], [1, 'rgba(14, 12, 12, 0)']]),
  };
  let parts = [];
  let wrecks = [];
  let shake = 0;
  let clock = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const add = part => { if (parts.length < MOST) parts.push({ age: 0, wait: 0, vx: 0, vy: 0, turn: 0, spin: 0, ...part }); };

  // low = meledak di tanah atau di laut, meninggalkan bekas hangus.
  function burst(x, y, size = 1, { low = false, slow = 1 } = {}) {
    const few = calm.matches ? 0.5 : 1;
    if (low) add({ kind: 'scorch', x, y, size: size * 1.1, life: 9, vy: 46 });
    add({ kind: 'light', x, y, size: size * 2.6, life: 0.7 * slow });
    for (let i = 0; i < (4 + size * 3) * few; i++) {
      const a = rnd(0, 7);
      const d = rnd(0, 24) * size;
      add({ kind: 'smoke', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * 26, vy: Math.sin(a) * 20 - 14, size: rnd(0.55, 1) * size, life: rnd(1.1, 1.9), wait: rnd(0.08, 0.25), spin: rnd(-0.6, 0.6), turn: a });
    }
    for (let i = 0; i < (5 + size * 3) * few; i++) {
      const a = rnd(0, 7);
      const d = rnd(0, 22) * size;
      add({ kind: 'fire', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * 34 * size / slow, vy: Math.sin(a) * 34 * size / slow, size: rnd(0.4, 0.85) * size, life: rnd(0.45, 0.85) * slow, wait: rnd(0, 0.14), spin: rnd(-1, 1) / slow, turn: a });
    }
    for (let i = 0; i < (5 + size * 5) * few; i++) {
      const a = rnd(0, 7);
      const v = rnd(90, 250) * Math.sqrt(size);
      add({ kind: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, size: rnd(0.6, 1.5) * Math.sqrt(size), life: rnd(0.7, 1.3), spin: rnd(-9, 9), turn: a, shape: i % 3, hot: i % 2 });
    }
    shake = Math.min(1, shake + size * 0.24);
  }

  return {
    burst,
    smoke(x, y, size = 0.4) { add({ kind: 'smoke', x, y, vx: rnd(-8, 8), vy: -24, size, life: 1.3, spin: 0.4 }); },
    trail(x, y) { add({ kind: 'trail', x, y, vy: 20, size: 0.24, life: 0.6 }); },
    spark(x, y) { for (let i = 0; i < 3; i++) { const a = rnd(3.4, 6); add({ kind: 'spark', x, y, vx: Math.cos(a) * 150, vy: -Math.sin(a) * 110, size: 1, life: 0.22 }); } },
    // Raksasa yang kalah tetap terlihat sambil meledak berantai, lalu hilang di ledakan terakhir.
    wreck(x, y, paint, chain, low) { wrecks.push({ x, y, paint, low, left: [...chain], end: chain.at(-1)[0], age: 0 }); },
    clear() { parts = []; wrecks = []; shake = 0; },
    step(dt) {
      clock += dt;
      shake = Math.max(0, shake - dt * 0.9);
      for (const w of wrecks) {
        w.age += dt;
        w.y += (w.low ? 46 : 22) * dt;
        while (w.left.length && w.left[0][0] <= w.age) { const [, dx, dy, size] = w.left.shift(); burst(w.x + dx, w.y + dy, size, { low: w.low, slow: SLOW }); }
      }
      wrecks = wrecks.filter(w => w.age < w.end + 0.25);
      for (const p of parts) {
        if (p.wait > 0) { p.wait -= dt; continue; }
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.spin * dt;
        if (p.kind === 'shard') p.vy += 190 * dt;
      }
      parts = parts.filter(p => p.age < p.life);
    },
    // Guncangan lembut: paling jauh 6 piksel dunia, sekitar dua ayunan sedetik. Lebih cepat dari itu, tepi landasan dan mesin tampak berkedip.
    offset: () => (calm.matches ? [0, 0] : [Math.sin(clock * 12) * 6 * shake ** 1.5, Math.cos(clock * 10) * 5 * shake ** 1.5]),
    ground(ctx) { for (const p of parts) if (p.kind === 'scorch') stamp(ctx, art.scorch, p, 1, Math.min(1, (p.life - p.age) / 2)); },
    wrecks(ctx) { for (const w of wrecks) w.paint(ctx, w, Math.max(0, 1 - Math.max(0, w.age - w.end) / 0.25)); },
    paint(ctx) {
      for (const kind of ['trail', 'smoke', 'light', 'fire', 'shard', 'spark']) for (const p of parts) {
        if (p.kind !== kind || p.wait > 0) continue;
        const k = p.age / p.life;
        if (kind === 'shard') shard(ctx, p, 1 - k ** 3);
        else if (kind === 'spark') { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffd27a'; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); ctx.globalAlpha = 1; }
        else stamp(ctx, art[kind], p, kind === 'fire' ? 0.45 + 0.75 * Math.sqrt(k) : kind === 'light' ? 1 : 0.6 + k * 0.9, Math.min(1, k * 7) * (1 - k ** 2));
      }
    },
  };
}

function stamp(ctx, image, p, grow, alpha) {
  const r = 64 * p.size * grow;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.turn);
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, -r, -r, r * 2, r * 2);
  ctx.restore();
}

const SHARDS = [[[-7, -4], [6, -6], [8, 3], [-3, 6]], [[-9, -2], [8, -3], [9, 1], [-8, 3]], [[-4, -7], [5, -2], [2, 8], [-5, 3]]];
function shard(ctx, p, alpha) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.turn);
  ctx.scale(p.size, p.size);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.hot ? '#7a3a1e' : '#56636f';
  ctx.strokeStyle = p.hot && p.age < 0.5 ? '#ffb14a' : '#0a0e14';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  SHARDS[p.shape].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
