// Aturan permainan, tanpa DOM supaya mudah diuji. Satuan: piksel dunia dan detik.
// Tinggi dunia selalu 640; lebarnya mengikuti bentuk layar.
export const H = 640;
export const HEARTS = 3;
export const GOAL = 30; // bintang yang dikumpulkan sebelum kucing balon raksasa datang
export const POWER_TIME = 12;
const GIFT_EVERY = 13;
export const POWERS = ['triple', 'shield', 'magnet', 'heart'];

// Dari setting kecepatan: 0 = santai, 1 = biasa.
const PACE = [{ speed: 54, every: 1.6 }, { speed: 74, every: 1.2 }];

export const ENEMIES = {
  cat: { hp: 1, r: 27, speed: 1.15, sway: 14 },
  monkey: { hp: 2, r: 32, speed: 0.75, sway: 38 },
  frog: { hp: 2, r: 30, speed: 0.9, sway: 0 }, // masuk dari samping
  boss: { hp: 26, r: 62, speed: 1, sway: 0 },
};

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const near = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;

export function newWorld({ w = 400, pace = 0, sky = 0 } = {}) {
  return {
    w, pace, sky, t: 0, got: 0, goal: GOAL,
    player: { x: w / 2, y: H - 120, toX: w / 2, toY: H - 120, tilt: 0, hearts: HEARTS, safe: 2 },
    powers: { triple: 0, shield: 0, magnet: 0 }, lastPower: '',
    bones: [], enemies: [], stars: [], gifts: [],
    fireIn: 0.4, enemyIn: 0.5, giftIn: 8, phase: 'fly', endIn: 0, // phase: fly, boss, party, won
  };
}

export function resize(world, w) {
  const k = w / world.w;
  world.w = w;
  for (const o of [world.player, ...world.bones, ...world.enemies, ...world.stars, ...world.gifts]) { o.x *= k; if (o.baseX != null) o.baseX *= k; }
  world.player.toX *= k;
}

export function steer(world, x, y) {
  world.player.toX = clamp(x, 34, world.w - 34);
  world.player.toY = clamp(y, 90, H - 52);
}

function addEnemy(world, rng) {
  const { w, sky } = world;
  const roll = rng();
  // Penerbangan pertama hampir semuanya kucing; yang lain makin sering di langit berikutnya.
  const kind = roll < 0.6 - 0.1 * sky ? 'cat' : roll < 0.82 - 0.05 * sky ? 'monkey' : 'frog';
  const { hp, r, speed } = ENEMIES[kind];
  const v = PACE[world.pace].speed * (1 + 0.1 * sky) * speed * (0.85 + rng() * 0.3);
  const e = { kind, hp, r, vy: v, vx: 0, phase: rng() * 6, hit: 0, age: 0 };
  if (kind === 'frog') {
    const left = rng() < 0.5;
    Object.assign(e, { x: left ? -40 : w + 40, y: 70 + rng() * 140, vx: (left ? 1 : -1) * v, vy: v * 0.55 });
  } else {
    const margin = r + ENEMIES[kind].sway;
    e.baseX = margin + rng() * (w - margin * 2);
    Object.assign(e, { x: e.baseX, y: -50 });
  }
  world.enemies.push(e);
}

const addStar = (world, x, y, vx = 0, vy = -60) => world.stars.push({ x: clamp(x, 20, world.w - 20), y, vx, vy });

function addGift(world, rng) {
  const choices = POWERS.filter(p => p !== world.lastPower && (p !== 'heart' || world.player.hearts < HEARTS));
  const power = choices[Math.floor(rng() * choices.length)];
  const baseX = 60 + rng() * (world.w - 120);
  world.gifts.push({ power, baseX, x: baseX, y: -50, age: 0 });
}

// Kado terbuka setelah soalnya dijawab benar.
export function givePower(world, power) {
  if (power === 'heart') world.player.hearts = HEARTS;
  else world.powers[power] = POWER_TIME;
  world.lastPower = power;
}

// Belum tepat: tetap mendapat beberapa bintang.
export const giveStars = (world, n) => { for (let i = 0; i < n; i++) addStar(world, world.player.x + (i - (n - 1) / 2) * 34, world.player.y - 90); };

// Terbang lagi selalu boleh; jawaban benar memberi hati penuh.
export function revive(world, right) {
  world.player.hearts = right ? HEARTS : HEARTS - 1;
  rest(world, 3);
}

// Jeda aman setelah soal, supaya tidak langsung menabrak.
export function rest(world, seconds = 2) { world.player.safe = Math.max(world.player.safe, seconds); }

function addBoss(world) {
  const { hp, r } = ENEMIES.boss;
  world.phase = 'boss';
  world.enemies.push({ kind: 'boss', hp: hp + 6 * world.sky, max: hp + 6 * world.sky, r, x: world.w / 2, y: -90, vx: 34 + world.pace * 22, vy: 0, phase: 0, hit: 0, age: 0 });
}

function pop(world, e, events, rng, star = true) {
  e.gone = true;
  events.push({ type: 'pop', kind: e.kind, x: e.x, y: e.y });
  if (e.kind === 'boss') {
    for (let i = 0; i < 12; i++) addStar(world, e.x, e.y, (rng() - 0.5) * 260, -120 - rng() * 120);
    world.phase = 'party';
    world.endIn = 5;
    for (const other of world.enemies) if (!other.gone) pop(world, other, events, rng);
    world.gifts = [];
  } else if (star) addStar(world, e.x, e.y);
}

// Memajukan dunia sebanyak dt detik dan mengembalikan kejadian yang perlu ditampilkan atau dibunyikan.
export function step(world, dt, rng = Math.random) {
  const events = [];
  const { player: p, powers } = world;
  if (world.phase === 'won') return events;
  world.t += dt;
  p.safe = Math.max(0, p.safe - dt);
  for (const k in powers) powers[k] = Math.max(0, powers[k] - dt);

  const ease = 1 - Math.exp(-dt * 11);
  const dx = (p.toX - p.x) * ease;
  p.x = clamp(p.x + dx, 34, world.w - 34);
  p.y = clamp(p.y + (p.toY - p.y) * ease, 90, H - 52);
  p.tilt += (clamp(dx / dt / 900, -0.35, 0.35) - p.tilt) * ease;

  // Tulang dilempar sendiri; anak cukup menggeser pesawatnya.
  world.fireIn -= dt;
  if (world.fireIn <= 0 && world.phase !== 'party') {
    world.fireIn = 0.3;
    for (const vx of powers.triple ? [-110, 0, 110] : [0]) world.bones.push({ x: p.x, y: p.y - 46, vx, spin: world.t * 9 });
  }
  for (const b of world.bones) { b.x += b.vx * dt; b.y -= 420 * dt; b.spin += 9 * dt; if (b.y < -20) b.gone = true; }

  if (world.phase === 'fly' || world.phase === 'boss') {
    world.enemyIn -= dt;
    if (world.enemyIn <= 0) {
      addEnemy(world, rng);
      world.enemyIn = PACE[world.pace].every * (0.8 + rng() * 0.5) * (world.phase === 'boss' ? 2.4 : 1);
    }
    world.giftIn -= dt;
    if (world.giftIn <= 0 && !world.gifts.length) { addGift(world, rng); world.giftIn = GIFT_EVERY; }
  }

  for (const e of world.enemies) {
    if (e.gone) continue;
    e.age += dt;
    e.hit = Math.max(0, e.hit - dt);
    if (e.kind === 'boss') {
      e.y = Math.min(125, e.y + 70 * dt);
      e.x += e.vx * dt;
      if ((e.x < 85 && e.vx < 0) || (e.x > world.w - 85 && e.vx > 0)) e.vx *= -1;
    } else {
      e.y += e.vy * dt;
      if (e.baseX != null) e.x = e.baseX + Math.sin(e.age * 1.6 + e.phase) * ENEMIES[e.kind].sway;
      else e.x += e.vx * dt;
      if (e.y > H + 60 || e.x < -70 || e.x > world.w + 70) { e.gone = true; continue; }
    }
    // Sasarannya sedikit lebih besar daripada gambarnya, dan pesawatnya sedikit lebih kecil.
    for (const b of world.bones) {
      if (b.gone || e.gone || e.y < -20 || !near(b, e, e.r + 10)) continue;
      b.gone = true;
      e.hp -= 1;
      e.hit = 0.15;
      if (e.hp <= 0) pop(world, e, events, rng);
      else events.push({ type: 'hit', x: b.x, y: b.y });
    }
    if (e.gone || !near(p, e, e.r + 20)) continue;
    if (powers.shield) { if (e.kind !== 'boss') pop(world, e, events, rng); continue; }
    if (p.safe) continue;
    if (e.kind !== 'boss') pop(world, e, events, rng, false);
    p.hearts -= 1;
    p.safe = 2.5;
    events.push({ type: p.hearts > 0 ? 'bump' : 'tired', x: p.x, y: p.y });
    if (p.hearts <= 0) break; // soal dulu, sisanya dilanjutkan nanti
  }

  for (const s of world.stars) {
    const reach = world.phase === 'party' || powers.magnet ? 900 : 95;
    if (near(s, p, reach) && s.vy > 0) {
      const d = Math.hypot(p.x - s.x, p.y - s.y) || 1;
      const v = reach > 95 ? 420 : 260;
      s.x += (p.x - s.x) / d * Math.min(d, v * dt);
      s.y += (p.y - s.y) / d * Math.min(d, v * dt);
    } else {
      s.vy = Math.min(88, s.vy + 150 * dt);
      s.x = clamp(s.x + s.vx * dt, 16, world.w - 16);
      s.y += s.vy * dt;
      s.vx *= 1 - dt;
    }
    if (near(s, p, 42)) { s.gone = true; world.got += 1; events.push({ type: 'star', x: s.x, y: s.y }); } else if (s.y > H + 30) s.gone = true;
  }

  for (const g of world.gifts) {
    g.age += dt;
    g.y += 46 * dt;
    g.baseX += clamp(p.x - g.baseX, -34 * dt, 34 * dt); // kado melayang pelan ke arah pesawat supaya mudah diraih
    g.x = g.baseX + Math.sin(g.age * 1.2) * 26;
    if (g.y > H + 50) { g.gone = true; world.giftIn = Math.min(world.giftIn, 4); } else if (near(g, p, 58) && p.hearts > 0) {
      g.gone = true;
      world.giftIn = GIFT_EVERY;
      events.push({ type: 'gift', power: g.power, x: g.x, y: g.y });
    }
  }

  for (const k of ['bones', 'enemies', 'stars', 'gifts']) world[k] = world[k].filter(o => !o.gone);

  if (world.phase === 'fly' && world.got >= world.goal) { addBoss(world); events.push({ type: 'boss' }); }
  if (world.phase === 'party') {
    world.endIn -= dt;
    if (world.endIn <= 0 || (!world.stars.length && world.endIn < 3)) { world.phase = 'won'; events.push({ type: 'won' }); }
  }
  return events;
}
