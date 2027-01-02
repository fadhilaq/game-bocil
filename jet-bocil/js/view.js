// Menggambar medan perang ke canvas. Tidak mengubah aturan permainan.
import { BOLT, GROUND, H, beamOf, boltOf, kindOf, needed } from '../../shared/js/flight/world.js';
import { alarm, beams, friend, glow, letter, makeStage, meter, rain } from '../../shared/js/flight/paint.js';
import { CHAIN, makeBlasts } from './blast.js';
import { nozzlesOf } from './camo.js';
import { JETS } from './jets.js';
import { dress, draw, sizeSprites } from './sprites.js';
import { LOOP, SKIES, loadPhoto, makeTiles } from './terrain.js';
import { ENEMIES, SIZES, sizeOf } from './world.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
// Menara yang selalu mengarah ke jet pemain: [gambar, x, y, ukuran] dari tengah kendaraannya.
const TURRETS = {
  tank: [['turret-tank', 0, 0, 1.2]], ship: [['turret-ship', 0, 34, 0.62], ['turret-ship', 0, -42, 0.62]],
  megatank: [['turret-big', 0, 0, 1.25]], battleship: [['turret-big', 0, 50, 0.78], ['turret-big', 0, -74, 0.7]],
  cannon: [['turret-tank', 0, 0, 1.15]], sub: [], megasub: [['turret-big', 0, -50, 0.55]], leviathan: [['turret-ship', -84, -6, 0.9], ['turret-ship', 84, -6, 0.9]],
};
const ROTORS = { heli: [[0, 3, 0.9]] };
const SPIN = { mine: 0.5, rock: 0.4, spout: -2 };
const METER = { back: '#12161c', edge: '#8d9bab', fill: '#ff8a1f' };
const aim = (x, y, p) => Math.atan2(x - p.x, p.y - y);

export function makeView(canvas) {
  let ground = {}; // { place, tiles }
  const stage = makeStage(canvas, scale => { ground = {}; sizeSprites(scale); });
  const { ctx } = stage;
  const blasts = makeBlasts();
  const clouds = Array.from({ length: 5 }, (_, i) => ({ x: (i * 0.37 + 0.1) % 1, y: i * 210, size: 1.3 + (i % 3) * 0.7, v: 76 + (i % 3) * 22 }));
  let nozzles = JETS.falcon.nozzles;
  let smokeIn = 0;
  let king = 'fortress';
  let sky = SKIES.hills;

  // Bayangan jatuh ke kanan bawah; makin tinggi terbangnya, makin jauh bayangannya.
  const shade = (name, x, y, low, look) => (low || !sky.empty) && draw(ctx, name, x + (low ? 5 : 26), y + (low ? 7 : 40), { ...look, size: look.size * (low ? 1 : 0.82), alpha: low ? 0.4 : 0.26, shadow: true });
  function machine(name, x, y, t, p, look) {
    const low = ENEMIES[name]?.low;
    shade(name, x, y, low, look);
    draw(ctx, name, x, y, look);
    const { size = 1, alpha = 1 } = look;
    for (const [part, dx, dy, k] of TURRETS[name] || []) draw(ctx, part, x + dx * size, y + dy * size, { size: k * size, alpha, turn: aim(x + dx, y + dy, p) });
    for (const [dx, dy, k] of ROTORS[name] || []) draw(ctx, 'rotor', x + dx * size, y + dy * size, { size: k * size, alpha, turn: calm.matches ? 0 : t * 9 });
  }

  return {
    fit: stage.fit,
    toWorld: stage.toWorld,
    wear(look) { nozzles = nozzlesOf(look.jet, JETS[look.jet].nozzles); return dress(look); },
    clear: blasts.clear,
    spark: blasts.spark,
    burst: blasts.burst,
    // Raksasa: bangkainya tetap tampak selama ledakan berantai.
    chain(x, y, model, chain) {
      const name = model === 'boss' ? king : model;
      const size = model === 'boss' ? 1.1 : sizeOf(model);
      blasts.wreck(x, y, (c, w, alpha) => draw(c, name, w.x, w.y, { size: size * (1 - w.age * 0.035), alpha, turn: w.age * (ENEMIES[name]?.low ? 0 : 0.05) }), CHAIN[chain], ENEMIES[name]?.low);
    },
    paint(world, dt) {
      const { player: p, powers, t, rules } = world;
      const { scale, w } = stage;
      const { place } = world.level;
      const moved = t * GROUND;
      king = world.level.world.boss;
      sky = SKIES[place] || SKIES.hills;
      blasts.step(dt);
      const [sx, sy] = blasts.offset();
      if (ground.place !== place) loadPhoto(place, () => { ground = {}; });
      if (ground.place !== place) ground = { place, tiles: makeTiles(place, w, scale) };
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      // Medannya sedikit lebih lebar daripada layar, jadi guncangan tidak memperlihatkan tepinya.
      const top = moved % LOOP;
      const turn = Math.floor(moved / LOOP);
      for (const [y, n] of [[top - LOOP, turn + 1], [top, turn]]) if (y < H + 8) ctx.drawImage(ground.tiles[n % ground.tiles.length], -8 + sx, y - 8 + sy, w + 16, LOOP + 1);
      ctx.translate(sx, sy);
      blasts.ground(ctx);

      const order = world.enemies.map(e => ({ e, low: Boolean(kindOf(world, e).low) })).sort((a, b) => a.e.r - b.e.r);
      const paintEnemy = ({ e, low }) => {
        const boss = e.kind === 'boss';
        const name = boss ? world.level.world.boss : e.kind;
        const turn = low ? 0 : e.baseX == null && ['fighter', 'raider'].includes(e.kind) ? aim(0, 0, { x: e.vx, y: e.vy }) : Math.sin(e.age * 1.7) * (boss ? 0.02 : 0.07);
        if (beamOf(e)) beams(ctx, e, t);
        if (boss || e.mini) glow(ctx, e, t);
        machine(name, e.x, e.y, t, p, { size: (boss ? 1.1 : sizeOf(e.kind)) * (e.hit ? 1.025 : 1), turn });
        if (e.armor) draw(ctx, e.armor > 1 ? 'armor' : 'armor-cracked', e.x, e.y, { size: (e.r + 17) / 50 });
        if (boss || e.mini) meter(ctx, e.x, e.y + e.r + (boss ? 40 : 30), e.hp / e.max, boss ? 75 : 46, e.angry, METER);
      };
      order.filter(o => o.low).forEach(paintEnemy);
      if (sky.cloud) for (const c of clouds) {
        if (!calm.matches) c.y += c.v * dt;
        if (c.y > H + 130) c.y = -130;
        cloud(ctx, c.x * w, c.y, c.size, sky.cloud);
      }
      if (sky.rain) rain(ctx, w, calm.matches ? 0 : t);

      for (const h of world.hazards) hazard(ctx, h);
      for (const f of world.friends) friend(ctx, draw, f, f.n === needed(world), t);
      order.filter(o => !o.low).forEach(paintEnemy);
      blasts.wrecks(ctx);
      for (const b of world.bones) draw(ctx, 'bullet', b.x, b.y, { size: 0.8, turn: Math.atan2(b.vx, rules.guns.speed) });
      for (const m of world.missiles) { draw(ctx, 'missile', m.x, m.y, { size: 0.66, turn: Math.atan2(m.vx, -m.vy) }); if (dt) blasts.trail(m.x - m.vx * 0.05, m.y - m.vy * 0.05); }
      // Raksasa yang hampir kalah mengeluarkan asap dan api kecil.
      smokeIn -= dt;
      if (smokeIn <= 0) { smokeIn = 0.13; for (const e of world.enemies) if ((e.mini || e.kind === 'boss') && e.hp < e.max * 0.5) blasts.smoke(e.x + (Math.random() - 0.5) * e.r * 1.5, e.y + (Math.random() - 0.5) * e.r, e.kind === 'boss' ? 0.6 : 0.42); }

      for (const s of world.stars) draw(ctx, 'star', s.x, s.y, { size: 0.74, turn: Math.sin(t * 3 + s.x) * 0.25 });
      for (const s of world.shots) draw(ctx, 'shot', s.x, s.y, { size: SIZES.shot * (1 + Math.sin(s.age * 6) * 0.05) });
      for (const g of world.gifts) if (g.free) { draw(ctx, 'field', g.x, g.y, { size: 0.95 }); draw(ctx, g.power, g.x, g.y, { size: 0.72 }); } else draw(ctx, 'gift', g.x, g.y, { size: 1 + Math.sin(g.age * 4) * 0.04, turn: Math.sin(g.age * 1.2) * 0.1 });

      // Berkedip lembut selama aman setelah menabrak.
      const blink = p.safe && !calm.matches && p.hearts > 0 ? 0.75 + Math.sin(t * 9) * 0.2 : 1;
      ctx.save();
      shade('jet', p.x, p.y, false, { size: SIZES.player, turn: p.tilt });
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt);
      ctx.scale(SIZES.player * (1 - Math.abs(p.tilt) * 0.5), SIZES.player); // miring saat berbelok
      flames(ctx, nozzles, calm.matches ? 0 : t);
      draw(ctx, 'jet', 0, 0, { alpha: blink });
      ctx.restore();
      if (p.hearts === 1 && !smokeIn && dt) blasts.smoke(p.x, p.y + 36, 0.25);
      if (powers.shield) draw(ctx, 'field', p.x, p.y, { size: 1.9 * SIZES.player + Math.sin(t * 4) * 0.04, alpha: powers.shield < 3 ? 0.5 + Math.sin(t * 8) * 0.25 : 0.95 });
      blasts.paint(ctx);
      for (const l of world.letters) letter(ctx, l, { fill: '#eef3f7' });
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (world.alarm) alarm(ctx, w, world.alarm, calm.matches);
    },
  };
}

function cloud(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size * 0.6);
  for (const [dx, dy, r] of [[-34, 8, 46], [6, -8, 60], [44, 10, 44]]) {
    const soft = ctx.createRadialGradient(dx, dy, 0, dx, dy, r);
    soft.addColorStop(0, `rgba(${color}, .26)`);
    soft.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = soft;
    ctx.fillRect(dx - r, dy - r, r * 2, r * 2);
  }
  ctx.restore();
}

function hazard(ctx, h) {
  const bolt = boltOf(h);
  if (bolt === 'strike') draw(ctx, 'bolt', h.x, h.y + 20 + BOLT / 2, { size: BOLT / 190 });
  draw(ctx, bolt === 'warn' ? 'storm-warn' : h.kind, h.x, h.y, { size: h.kind === 'storm' ? 1.15 : h.size || 1, turn: (SPIN[h.kind] || 0) * h.age });
}

// Semburan mesin jet: panjangnya berdenyut pelan.
function flames(ctx, nozzles, t) {
  for (const [x, top] of nozzles) {
    const y = top - 68;
    const long = 34 + Math.sin(t * 14 + x) * 4;
    for (const [color, width, k] of [['rgba(255, 106, 31, .55)', 7, 1], ['#ffb347', 4.5, 0.7], ['#e9f8ff', 2.4, 0.42]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - width, y);
      ctx.quadraticCurveTo(x - width, y + long * k * 0.5, x, y + long * k);
      ctx.quadraticCurveTo(x + width, y + long * k * 0.5, x + width, y);
      ctx.fill();
    }
  }
}
