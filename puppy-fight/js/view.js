// Menggambar dunia ke canvas. Tidak mengubah aturan permainan.
import { H, POWER_TIME } from './world.js';
import { draw, sizeSprites } from './sprites.js';

const SKIES = [['#6fc3ee', '#c9ecf7'], ['#f59a86', '#ffe3a8'], ['#2c3f7d', '#7d78c0']]; // siang, sore, malam
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function makeView(canvas) {
  const ctx = canvas.getContext('2d');
  const clouds = Array.from({ length: 9 }, (_, i) => ({ x: (i * 0.37 + 0.1) % 1, y: i * 95, size: 0.7 + (i % 3) * 0.45, v: 14 + (i % 3) * 13 }));
  const dots = Array.from({ length: 40 }, (_, i) => [(i * 0.618) % 1, (i * i * 0.137 + i * 0.29) % 1, 1 + i % 3]);
  let puffs = [];
  let scale = 1;
  let w = 400;

  return {
    // Lebar dunia mengikuti bentuk layar.
    fit(force) {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(2, devicePixelRatio || 1);
      const size = [Math.round(box.width * ratio), Math.round(box.height * ratio)];
      if (!box.height || (!force && size[0] === canvas.width && size[1] === canvas.height)) return w;
      [canvas.width, canvas.height] = size;
      scale = canvas.height / H;
      w = canvas.width / scale;
      sizeSprites(scale);
      return w;
    },
    toWorld(e) {
      const box = canvas.getBoundingClientRect();
      return [(e.clientX - box.left) / box.width * w, (e.clientY - box.top) / box.height * H];
    },
    puff(x, y, size = 1) { puffs.push({ x, y, size, age: 0 }); },
    clear() { puffs = []; },
    paint(world, dt) {
      const { player: p, powers } = world;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      SKIES[world.sky].forEach((c, i) => sky.addColorStop(i, c));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, H);
      if (world.sky === 2) { ctx.fillStyle = '#fff6c4'; for (const [x, y, r] of dots) { ctx.beginPath(); ctx.arc(x * w, y * H, r * 0.8, 0, 7); ctx.fill(); } }
      for (const c of clouds) {
        if (!calm.matches) c.y += c.v * dt;
        if (c.y > H + 70) c.y = -70;
        draw(ctx, 'cloud', c.x * w, c.y, { size: c.size, alpha: world.sky === 2 ? 0.25 : 0.6 });
      }

      for (const s of world.stars) draw(ctx, 'star', s.x, s.y, { size: 0.72, turn: Math.sin(world.t * 4 + s.x) * 0.2 });
      for (const b of world.bones) draw(ctx, 'bone', b.x, b.y, { size: 0.8, turn: b.spin });
      for (const e of world.enemies) {
        const size = e.kind === 'boss' ? 1 : 0.86;
        draw(ctx, e.kind, e.x, e.y, { size: size * (e.hit ? 1.08 : 1), turn: Math.sin(e.age * 2.2) * 0.07 });
        if (e.kind === 'cat') propeller(ctx, e.x, e.y + 41, world.t);
        if (e.kind === 'boss') meter(ctx, e.x, e.y + 92, e.hp / e.max);
      }
      for (const g of world.gifts) draw(ctx, 'gift', g.x, g.y, { size: 1 + Math.sin(g.age * 5) * 0.05, turn: Math.sin(g.age * 1.2) * 0.12 });

      // Berkedip lembut selama aman setelah menabrak.
      const blink = p.safe && !calm.matches ? 0.7 + Math.sin(world.t * 12) * 0.25 : 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt);
      draw(ctx, 'puppy', 0, 0, { size: 1, alpha: p.hearts > 0 ? blink : 1 });
      propeller(ctx, 0, -46, world.t);
      ctx.restore();
      if (powers.shield) draw(ctx, 'shield', p.x, p.y, { size: 2.15 + Math.sin(world.t * 4) * 0.05, alpha: powers.shield < 3 ? 0.45 + Math.sin(world.t * 10) * 0.25 : 0.85 });

      for (const f of puffs) {
        f.age += dt;
        draw(ctx, 'puff', f.x, f.y - f.age * 20, { size: f.size * Math.min(1, 0.4 + f.age * 4), alpha: Math.min(1, Math.max(0, 2.4 - f.age * 2)) });
      }
      puffs = puffs.filter(f => f.age < 1.2);

      Object.entries(powers).filter(([, left]) => left).forEach(([name, left], i) => timer(ctx, 36 + i * 62, H - 36, name, left / POWER_TIME));
    },
  };
}

function propeller(ctx, x, y, t) {
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#5b3422';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, 7 + Math.abs(Math.sin(t * 22)) * 17, 4, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, 7);
  ctx.fillStyle = '#5b3422';
  ctx.fill();
}

function meter(ctx, x, y, full) {
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#5b3422';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - 50, y - 6, 100, 12, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9a72d6';
  ctx.beginPath(); ctx.roundRect(x - 47, y - 3, Math.max(6, 94 * full), 6, 3); ctx.fill();
}

// Hadiah yang sedang dipakai, dengan lingkaran yang mengecil.
function timer(ctx, x, y, name, part) {
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#e2c4aa';
  ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#2f8248';
  ctx.beginPath(); ctx.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part); ctx.stroke();
  draw(ctx, name, x, y, { size: 0.55 });
}
