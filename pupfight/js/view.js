// Menggambar dunia ke canvas. Tidak mengubah aturan permainan.
import { BOLT, GROUND, H, beamOf, boltOf, needed } from '../../shared/js/flight/world.js';
import { alarm, beams, friend, glow, letter, makeStage, meter, rain } from '../../shared/js/flight/paint.js';
import { ENEMIES } from './world.js';
import { BANDS, dress, draw, sizeSprites } from './sprites.js';

// Warna atas dan bawah, lalu pemandangan yang bergeser di bawah pesawat: [gambar, x, y, ukuran].
const SCENES = {
  sky: { colors: [['#6fc3ee', '#c9ecf7'], ['#62b6ea', '#ffe9c9'], ['#6c7f9f', '#aebdd0'], ['#f59a86', '#ffe3a8'], ['#2c3f7d', '#7d78c0']], clouds: 1, items: [] },
  ocean: { colors: [['#3fa7d6', '#6fcbe3'], ['#2f9fc4', '#63d0c8'], ['#4fb7e6', '#a5e4ee'], ['#3a8fc9', '#f3b58e'], ['#1f4a7f', '#3f7fa8']], clouds: 0.35, items: [['island', 0.14, 60, 1.1], ['island', 0.9, 420, 0.85], ['island', 0.3, 760, 0.7]] },
  land: { colors: [['#a5d67c', '#b9e08d'], ['#98cf83', '#bfe39a'], ['#7fb06a', '#98c27d'], ['#c9cf7a', '#e6d98e'], ['#4f8a6b', '#6ea57c']], clouds: 0.35,
    items: [['field', 0.2, 40, 1], ['tree', 0.86, 90, 0.9], ['pond', 0.72, 260, 1], ['tree', 0.1, 230, 1], ['farm', 0.2, 400, 0.9], ['field', 0.84, 500, 1.1], ['tree', 0.5, 470, 0.8], ['tree', 0.08, 600, 0.9], ['field', 0.3, 720, 0.9], ['tree', 0.92, 700, 1]] },
  forest: { clouds: 0, items: Array.from({ length: 26 }, (_, i) => ['tree', (i * 0.381 + 0.06) % 1, i * 31, 0.85 + (i % 3) * 0.15]) },
  space: { colors: [['#241b4d', '#4a3a86'], ['#1d2456', '#3d5a94'], ['#2b1d3f', '#5b3f68'], ['#1b2a4a', '#2f6a7d'], ['#1a1436', '#6a3a78']], clouds: 0, stars: true, items: [['planet', 0.82, 130, 1], ['moon', 0.16, 430, 0.9], ['planet', 0.3, 760, 0.6]] },
};
const LOOP = 1000; // pemandangan berulang setiap 1000 piksel; letak y di atas dihitung dari 800
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function makeView(canvas) {
  const stage = makeStage(canvas, sizeSprites);
  const { ctx } = stage;
  const clouds = Array.from({ length: 9 }, (_, i) => ({ x: (i * 0.37 + 0.1) % 1, y: i * 95, size: 0.7 + (i % 3) * 0.45, v: 14 + (i % 3) * 13 }));
  const dots = Array.from({ length: 40 }, (_, i) => [(i * 0.618) % 1, (i * i * 0.137 + i * 0.29) % 1, 1 + i % 3]);
  let puffs = [];
  let engine = 'propeller';

  return {
    fit: stage.fit,
    toWorld: stage.toWorld,
    wear(look) { engine = look.engine; return dress(look); },
    puff(x, y, size = 1) { puffs.push({ x, y, size, age: 0 }); },
    clear() { puffs = []; },
    paint(world, dt) {
      const { player: p, powers } = world;
      const { scale, w } = stage;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const { place, stage: part, type } = world.level;
      const scene = { ...SCENES[place], ...(type === 'fire' ? SCENES.forest : {}) };
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      SCENES[place].colors[part - 1].forEach((c, i) => sky.addColorStop(i, c));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, H);
      const moved = world.t * GROUND;
      if (scene.stars || (place === 'sky' && part === 5)) {
        ctx.fillStyle = '#fff6c4';
        for (const [x, y, r] of dots) { ctx.beginPath(); ctx.arc(x * w, scene.stars ? (y * H + moved * r * 0.3) % H : y * H, r * 0.8, 0, 7); ctx.fill(); }
      }
      if (place === 'ocean') waves(ctx, w, moved, world.t);
      for (const [name, x, y, size] of scene.items) draw(ctx, name, x * w, (y * LOOP / 800 + moved * (scene.stars ? 0.5 : 1)) % LOOP - 80, { size });
      for (const c of clouds.slice(0, scene.clouds ? 9 : 0)) {
        if (!calm.matches) c.y += c.v * dt;
        if (c.y > H + 70) c.y = -70;
        draw(ctx, 'cloud', c.x * w, c.y, { size: c.size, alpha: 0.6 * scene.clouds * (place === 'sky' && part === 5 ? 0.45 : 1) });
      }
      if (type === 'rescue' && place !== 'space') rain(ctx, w, calm.matches ? 0 : world.t);

      for (const o of world.trees) draw(ctx, 'tree-happy', o.x, o.y, { size: Math.min(1, 0.6 + o.age * 1.5) });
      for (const h of world.hazards) hazard(ctx, h);
      const hoops = world.friends.filter(f => f.kind === 'hoop');
      for (const f of hoops) draw(ctx, 'hoop-back', f.x, f.y, hoopLook(f));
      for (const f of world.friends) if (f.kind !== 'hoop') friend(ctx, draw, f, f.n === needed(world), world.t);
      for (const s of world.stars) draw(ctx, 'star', s.x, s.y, { size: 0.72, turn: Math.sin(world.t * 4 + s.x) * 0.2 });
      for (const b of world.bones) type === 'fire' ? draw(ctx, 'drop', b.x, b.y, { size: 0.85 }) : draw(ctx, 'bone', b.x, b.y, { size: 0.8, turn: b.spin });
      for (const e of [...world.enemies].sort((a, b) => a.r - b.r)) { // yang besar di depan
        const boss = e.kind === 'boss';
        const turn = e.kind === 'asteroid' ? Math.sin(e.age + e.phase) * 0.5 : ENEMIES[e.kind].move === 'ground' ? 0 : Math.sin(e.age * 2.2) * 0.07;
        const big = boss ? 1.3 : e.mini ? 1.55 : 1;
        const shake = boss && e.angry && !calm.matches ? Math.sin(world.t * 40) * 2.5 : 0;
        if (beamOf(e)) beams(ctx, e, world.t);
        if (boss || e.mini) glow(ctx, e, world.t);
        draw(ctx, boss ? world.level.world.boss : e.kind, e.x + shake, e.y, { size: big * (boss ? 1 : e.kind === 'fire' ? 0.85 + Math.sin(e.age * 7) * 0.04 : 0.86) * (e.hit ? 1.08 : 1), turn, flip: e.vx < 0 && !boss });
        if (e.kind === 'cat') propeller(ctx, e.x, e.y + 41, world.t);
        if (e.armor) draw(ctx, e.armor > 1 ? 'armor' : 'armor-cracked', e.x, e.y, { size: (e.r + 24) / 50 });
        if (e.mini) draw(ctx, 'crown', e.x, e.y - e.r - 34, { size: 0.9 });
        if (boss || e.mini) meter(ctx, e.x, e.y + e.r + (boss ? 48 : 26), e.hp / e.max, boss ? 75 : 42, e.angry);
      }
      for (const s of world.shots) draw(ctx, `shot-${place}`, s.x, s.y, { size: 1 + Math.sin(s.age * 8) * 0.06, turn: s.age * 3 });
      for (const g of world.gifts) draw(ctx, 'gift', g.x, g.y, { size: 1 + Math.sin(g.age * 5) * 0.05, turn: Math.sin(g.age * 1.2) * 0.12 });

      // Berkedip lembut selama aman setelah menabrak.
      const blink = p.safe && !calm.matches ? 0.7 + Math.sin(world.t * 12) * 0.25 : 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt);
      exhaust(ctx, engine, calm.matches ? 0 : world.t);
      draw(ctx, 'puppy', 0, 0, { size: 1, alpha: p.hearts > 0 ? blink : 1 });
      propeller(ctx, 0, -46, world.t);
      ctx.restore();
      for (const f of hoops) draw(ctx, 'hoop-front', f.x, f.y, hoopLook(f));
      for (const l of world.letters) letter(ctx, l);
      if (powers.shield) draw(ctx, 'shield', p.x, p.y, { size: 2.15 + Math.sin(world.t * 4) * 0.05, alpha: powers.shield < 3 ? 0.45 + Math.sin(world.t * 10) * 0.25 : 0.85 });

      for (const f of puffs) {
        f.age += dt;
        draw(ctx, 'puff', f.x, f.y - f.age * 20, { size: f.size * Math.min(1, 0.4 + f.age * 4), alpha: Math.min(1, Math.max(0, 2.4 - f.age * 2)) });
      }
      puffs = puffs.filter(f => f.age < 1.2);
      if (world.alarm) alarm(ctx, w, world.alarm, calm.matches);
    },
  };
}

// Ring yang sudah dilewati membesar lalu menghilang.
const hoopLook = f => { const k = f.passed ? (f.age - f.passed) / 0.6 : 0; return { size: 1 + k * 0.4, alpha: Math.max(0, 1 - k) }; };

function hazard(ctx, h) {
  const bolt = boltOf(h);
  if (bolt === 'strike') draw(ctx, 'bolt', h.x, h.y + 20 + BOLT / 2, { size: BOLT / 190 });
  const turn = h.kind === 'banner' ? 0 : h.kind === 'rock' ? h.age * 0.6 + h.phase : Math.sin(h.age * 5) * (bolt === 'warn' ? 0.08 : 0.03);
  draw(ctx, bolt === 'warn' ? 'storm-warn' : h.kind, h.x, h.y, { size: h.size, turn, flip: h.vx < 0 });
}

// Ombak kecil, dua lajur bergantian.
function waves(ctx, w, moved, t) {
  ctx.strokeStyle = 'rgba(255, 255, 255, .45)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 20; i++) {
    const x = (i * 0.381 + 0.05) % 1 * w + Math.sin(t + i) * 4;
    const y = (i * LOOP / 20 + moved) % LOOP - 40;
    ctx.beginPath();
    ctx.moveTo(x - 20, y);
    ctx.quadraticCurveTo(x - 10, y - 9, x, y);
    ctx.quadraticCurveTo(x + 10, y + 9, x + 20, y);
    ctx.stroke();
  }
}

// Api roket atau jejak pelangi di belakang pesawat.
function exhaust(ctx, engine, t) {
  if (engine === 'trail') {
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    BANDS.forEach((color, i) => {
      const x = (i - 2) * 7;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, 40);
      for (let y = 50; y <= 104; y += 9) ctx.lineTo(x + Math.sin(t * 7 - y * 0.07) * (y - 40) * 0.07, y);
      ctx.stroke();
    });
  }
  for (const [x, y] of { rocket: [[0, 50]], rockets: [[-33, 44], [33, 44]] }[engine] || []) {
    const long = 24 + Math.sin(t * 30 + x) * 4;
    for (const [color, width, length] of [['#ff9a3d', 8, long], ['#ffe27a', 4, long * 0.6]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - width, y);
      ctx.quadraticCurveTo(x - width, y + length * 0.5, x, y + length);
      ctx.quadraticCurveTo(x + width, y + length * 0.5, x + width, y);
      ctx.fill();
    }
  }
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
