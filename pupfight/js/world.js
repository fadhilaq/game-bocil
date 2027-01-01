// Aturan permainan, tanpa DOM supaya mudah diuji. Satuan: piksel dunia dan detik.
// Tinggi dunia selalu 640; lebarnya mengikuti bentuk layar.
import { levelAt } from './levels.js';

export const H = 640;
export const HEARTS = 3;
export const POWER_TIME = 12;
export const POWERS = ['triple', 'shield', 'magnet', 'heart'];
export const GROUND = 38; // kecepatan tanah dan laut bergeser; yang diam di tanah ikut kecepatan ini
export const BOLT = 190; // panjang kilat di bawah awan badai
const GIFT_EVERY = 13;

// Dari setelan kecepatan: 0 = santai, 1 = biasa.
const PACE = [{ speed: 54, every: 1.6, hazard: 3.3 }, { speed: 74, every: 1.2, hazard: 2.4 }];

// move: drift = turun sambil bergoyang, cross = masuk dari samping, ground = diam di tanah.
export const ENEMIES = {
  cat: { hp: 1, r: 27, speed: 1.15, sway: 14, move: 'drift' },
  monkey: { hp: 2, r: 32, speed: 0.75, sway: 38, move: 'drift' },
  frog: { hp: 2, r: 30, speed: 0.9, sway: 0, move: 'cross' },
  penguin: { hp: 1, r: 30, speed: 1, sway: 20, move: 'drift' },
  seal: { hp: 2, r: 30, speed: 0.9, sway: 36, move: 'drift' },
  crab: { hp: 1, r: 30, speed: 1.1, sway: 0, move: 'cross' },
  tank: { hp: 2, r: 32, speed: 1, sway: 10, move: 'drift' },
  bunker: { hp: 2, r: 32, speed: 1, sway: 0, move: 'ground' },
  truck: { hp: 1, r: 32, speed: 1.1, sway: 0, move: 'cross' },
  rocket: { hp: 1, r: 28, speed: 1.3, sway: 8, move: 'drift' },
  asteroid: { hp: 1, r: 29, speed: 0.9, sway: 24, move: 'drift' },
  ufo: { hp: 2, r: 30, speed: 1, sway: 0, move: 'cross' },
  fire: { hp: 2, r: 34, speed: 1, sway: 0, move: 'ground' },
  boss: { hp: 20, r: 62, speed: 1, sway: 0, move: 'boss' },
};

// Rintangan tidak bisa dipukul, hanya dihindari.
const HAZARDS = {
  storm: { r: 32, speed: 0.95, sway: 16 },
  tornado: { r: 32, speed: 1.05, sway: 46 },
  paraglider: { r: 32, speed: 0.75, sway: 0, cross: 0.9 },
  parachute: { r: 32, speed: 0.9, sway: 34 },
  banner: { r: 22, speed: 0.7, sway: 0, cross: 1.25, long: 82 },
  smoke: { r: 30, speed: 1, sway: 30 },
  rock: { r: 30, speed: 1.35, sway: 10 },
};

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const near = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;
const LISTS = ['bones', 'enemies', 'hazards', 'friends', 'trees', 'stars', 'gifts', 'letters'];
const dodging = world => ['rescue', 'show'].includes(world.level.type);

// got = kemajuan menuju goal; coins = semua bintang yang didapat di level ini.
// word = kata yang hurufnya dikumpulkan di level ini; spelled = berapa huruf yang sudah didapat.
export function newWorld({ w = 400, pace = 0, level = 0, word = '' } = {}) {
  const info = levelAt(level);
  return {
    w, pace, level: info, t: 0, got: 0, coins: 0, goal: info.goal, word, spelled: 0,
    player: { x: w / 2, y: H - 120, toX: w / 2, toY: H - 120, tilt: 0, hearts: HEARTS, safe: 2 },
    powers: { triple: 0, shield: 0, magnet: 0 }, lastPower: '',
    ...Object.fromEntries(LISTS.map(k => [k, []])),
    fireIn: 0.4, enemyIn: 0.5, hazardIn: 1.5, friendIn: 2, giftIn: 8, letterIn: 3, phase: 'fly', endIn: 0, // phase: fly, boss, party, won
  };
}

export function resize(world, w) {
  const k = w / world.w;
  world.w = w;
  for (const o of [world.player, ...LISTS.flatMap(list => world[list])]) { o.x *= k; if (o.baseX != null) o.baseX *= k; }
  world.player.toX *= k;
}

export function steer(world, x, y) {
  world.player.toX = clamp(x, 34, world.w - 34);
  world.player.toY = clamp(y, 90, H - 52);
}

// Makin jauh levelnya, makin cepat sedikit: paling banyak sekitar 30 persen di level terakhir.
const speedOf = world => PACE[world.pace].speed * (1 + world.level.i * 0.016);

function enemyKind(world, rng) {
  const [first, second, third] = world.level.world.enemies;
  const roll = rng();
  const easy = [0.75, 0.55, 0, 0.45, 0.5][world.level.stage - 1]; // level pertama setiap dunia hampir semuanya jenis termudah
  return roll < easy ? first : roll < (1 + easy) / 2 ? second : third;
}

function addEnemy(world, rng) {
  const { w } = world;
  const fire = world.level.type === 'fire';
  const kind = fire ? 'fire' : enemyKind(world, rng);
  const { hp, r, speed, sway, move } = ENEMIES[kind];
  const v = speedOf(world) * speed * (0.85 + rng() * 0.3);
  const e = { kind, hp, max: hp, r, vy: v, vx: 0, phase: rng() * 6, hit: 0, age: 0 };
  if (move === 'cross') {
    const left = rng() < 0.5;
    Object.assign(e, { x: left ? -40 : w + 40, y: 70 + rng() * 140, vx: (left ? 1 : -1) * v, vy: v * 0.55 });
  } else {
    const margin = r + sway + 6;
    e.baseX = margin + rng() * (w - margin * 2);
    // Separuh api menyala di dekat jalur pesawat, supaya selalu ada yang terjangkau.
    if (fire && rng() < 0.5) e.baseX = clamp(world.player.x + (rng() - 0.5) * 60, margin, w - margin);
    if (move === 'ground') e.vy = GROUND;
    Object.assign(e, { x: e.baseX, y: -55 });
  }
  world.enemies.push(e);
}

// Tempat masuk yang tidak menempel pada `others`, supaya rintangan tidak muncul di dalam ring atau di atas teman.
function freeX(world, rng, margin, others) {
  const spot = () => margin + rng() * (world.w - margin * 2);
  let x = spot();
  for (let i = 0; i < 12 && others.some(o => o.y < 130 && Math.abs(o.x - x) < 120); i++) x = spot();
  return x;
}

function addHazard(world, rng) {
  const kinds = world.level.world.hazards;
  const kind = kinds[Math.floor(rng() * kinds.length)];
  const { r, speed, sway, cross, long = 0 } = HAZARDS[kind];
  const size = kind === 'rock' ? 0.8 + rng() * 0.45 : 1;
  const margin = r + sway;
  let baseX = freeX(world, rng, margin, world.friends);
  let y = -60;
  let vx = 0;
  if (cross) { // masuk dari samping
    const left = rng() < 0.5;
    vx = (left ? 1 : -1) * speedOf(world) * cross;
    baseX = left ? -60 - long : world.w + 60 + long;
    y = 30 + rng() * 170;
  }
  world.hazards.push({ kind, r: r * size, size, sway, long, x: baseX, baseX, y, vx, vy: speedOf(world) * speed, phase: rng() * 6, age: 0, zapped: false });
}

// Kilat selalu didahului peringatan: awan menyala dulu, baru menyambar.
export function boltOf(h) {
  if (h.kind !== 'storm') return '';
  const at = h.age % 3.4;
  return at > 1.5 && at < 2.5 ? 'warn' : at >= 2.5 && at < 3.1 ? 'strike' : '';
}

// Spanduk itu panjang, jadi yang dihitung adalah jarak ke garis tengahnya.
const touches = (h, p) => near({ x: clamp(p.x, h.x - h.long, h.x + h.long), y: h.y }, p, h.r + 17) || (boltOf(h) === 'strike' && Math.abs(h.x - p.x) < 24 && p.y > h.y && p.y < h.y + BOLT + 20);

function addFriend(world, rng) {
  const kinds = world.level.world.friends;
  const baseX = freeX(world, rng, 60, world.hazards);
  world.friends.push({ kind: kinds[Math.floor(rng() * kinds.length)], baseX, x: baseX, y: -50, age: 0 });
}

const addStar = (world, x, y, vx = 0, vy = -60) => world.stars.push({ x: clamp(x, 20, world.w - 20), y, vx, vy });
const throws = world => !dodging(world);

// Huruf berikutnya masuk dari atas dan memantul ke kiri dan kanan. Hanya satu huruf sekaligus, jadi katanya selalu terbentuk berurutan.
function addLetter(world, rng) {
  const v = 105 + world.pace * 30;
  world.letters.push({ letter: world.word[world.spelled], n: world.spelled, x: 40 + rng() * (world.w - 80), y: -30, vx: rng() < 0.5 ? v : -v, misses: 0, age: 0 });
}

function addGift(world, rng) {
  const choices = POWERS.filter(p => p !== world.lastPower && (p !== 'heart' || world.player.hearts < HEARTS) && (p !== 'triple' || throws(world)));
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
  const { r } = ENEMIES.boss;
  const hp = ENEMIES.boss.hp + 3 * Math.floor(world.level.i / 5);
  world.phase = 'boss';
  world.enemies.push({ kind: 'boss', hp, max: hp, r, x: world.w / 2, y: -90, vx: 34 + world.pace * 22, vy: 0, phase: 0, hit: 0, age: 0 });
}

// Tujuan tercapai: semua rintangan menjadi awan dan bintang, lalu level selesai.
function party(world, events, rng, seconds) {
  world.phase = 'party';
  world.endIn = seconds;
  for (const e of world.enemies) if (!e.gone) pop(world, e, events, rng);
  for (const h of world.hazards) if (!h.gone) { h.gone = true; events.push({ type: 'pop', kind: h.kind, x: h.x, y: h.y }); }
  for (const g of world.gifts) g.gone = true;
  for (const f of world.friends) f.gone = true;
}

function pop(world, e, events, rng, star = true) {
  e.gone = true;
  if (e.kind === 'fire') {
    events.push({ type: 'out', x: e.x, y: e.y });
    world.trees.push({ x: e.x, y: e.y, age: 0 });
    if (star && world.phase !== 'party') { world.got += 1; world.coins += 1; }
    return;
  }
  events.push({ type: 'pop', kind: e.kind, x: e.x, y: e.y });
  if (e.kind === 'boss') {
    for (let i = 0; i < 12; i++) addStar(world, e.x, e.y, (rng() - 0.5) * 260, -120 - rng() * 120);
    party(world, events, rng, 5);
  } else if (star) addStar(world, e.x, e.y);
}

// Mengurangi satu hati. Hasilnya true kalau hati habis, jadi soal harus dijawab dulu.
function hurt(world, events) {
  const p = world.player;
  p.hearts -= 1;
  p.safe = 2.5;
  events.push({ type: p.hearts > 0 ? 'bump' : 'tired', x: p.x, y: p.y });
  return p.hearts <= 0;
}

// Memajukan dunia sebanyak dt detik dan mengembalikan kejadian yang perlu ditampilkan atau dibunyikan.
export function step(world, dt, rng = Math.random) {
  const events = [];
  const { player: p, powers, level } = world;
  if (world.phase === 'won') return events;
  world.t += dt;
  p.safe = Math.max(0, p.safe - dt);
  for (const k in powers) powers[k] = Math.max(0, powers[k] - dt);

  const ease = 1 - Math.exp(-dt * 11);
  const dx = (p.toX - p.x) * ease;
  p.x = clamp(p.x + dx, 34, world.w - 34);
  p.y = clamp(p.y + (p.toY - p.y) * ease, 90, H - 52);
  p.tilt += (clamp(dx / dt / 900, -0.35, 0.35) - p.tilt) * ease;

  // Tulang (atau air) dilempar sendiri; anak cukup menggeser pesawatnya.
  world.fireIn -= dt;
  if (world.fireIn <= 0 && world.phase !== 'party' && throws(world)) {
    world.fireIn = 0.3;
    for (const vx of powers.triple ? [-110, 0, 110] : [0]) world.bones.push({ x: p.x, y: p.y - 46, vx, spin: world.t * 9 });
  }
  for (const b of world.bones) { b.x += b.vx * dt; b.y -= 420 * dt; b.spin += 9 * dt; if (b.y < -20) b.gone = true; }

  if (world.phase === 'fly' || world.phase === 'boss') {
    world.enemyIn -= dt;
    if (world.enemyIn <= 0 && !dodging(world)) {
      addEnemy(world, rng);
      world.enemyIn = PACE[world.pace].every * (0.8 + rng() * 0.5) * (world.phase === 'boss' ? 2.4 : level.type === 'fire' ? 1.3 : 1);
    }
    world.hazardIn -= dt;
    if (world.hazardIn <= 0 && (dodging(world) || level.type === 'fire')) {
      addHazard(world, rng);
      world.hazardIn = PACE[world.pace].hazard * (0.8 + rng() * 0.5) * (level.type === 'fire' ? 1.7 : 1);
    }
    world.friendIn -= dt;
    if (world.friendIn <= 0 && dodging(world)) { addFriend(world, rng); world.friendIn = 3.6 + rng() * 1.6; }
    world.giftIn -= dt;
    if (world.giftIn <= 0 && !world.gifts.length) { addGift(world, rng); world.giftIn = GIFT_EVERY; }
    // Kalau tujuannya sudah tercapai, huruf yang tersisa datang lebih cepat.
    world.letterIn = Math.min(world.letterIn - dt, world.got >= world.goal ? 0.4 : 9);
    if (world.letterIn <= 0 && world.spelled < world.word.length && !world.letters.length) addLetter(world, rng);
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
    if (e.gone || world.phase === 'party' || p.hearts <= 0 || !near(p, e, e.r + 20)) continue;
    if (powers.shield) { if (e.kind !== 'boss') pop(world, e, events, rng); continue; }
    if (p.safe) continue;
    if (e.kind !== 'boss' && e.kind !== 'fire') pop(world, e, events, rng, false);
    hurt(world, events);
  }

  for (const h of world.hazards) {
    h.age += dt;
    h.y += h.vy * dt;
    h.baseX += h.vx * dt;
    h.x = h.baseX + Math.sin(h.age * 1.3 + h.phase) * h.sway;
    if (h.y > H + 70 || (h.vx && (h.vx > 0 ? h.x - h.long > world.w + 70 : h.x + h.long < -70))) { h.gone = true; continue; }
    if (boltOf(h) === 'strike') { if (!h.zapped && h.y > -20) events.push({ type: 'zap', x: h.x, y: h.y }); h.zapped = true; } else h.zapped = false;
    if (world.phase !== 'party' && p.hearts > 0 && !powers.shield && !p.safe && touches(h, p)) hurt(world, events);
  }

  // Teman dan kado melayang pelan ke arah pesawat supaya mudah diraih.
  const follow = (o, v) => { o.baseX += clamp(p.x - o.baseX, -v * dt, v * dt); };
  for (const f of world.friends) {
    f.age += dt;
    f.y += 50 * dt;
    if (f.passed) { if (f.age > f.passed + 0.6) f.gone = true; continue; }
    follow(f, powers.magnet ? 160 : 24);
    f.x = f.baseX + Math.sin(f.age * 1.4) * 18;
    if (f.y > H + 50) f.gone = true;
    else if (world.phase !== 'party' && p.hearts > 0 && (f.kind === 'hoop' ? Math.abs(f.x - p.x) < 40 && Math.abs(f.y - p.y) < 22 : near(f, p, 60))) {
      if (f.kind === 'hoop') f.passed = f.age; else f.gone = true;
      world.got += 1;
      world.coins += 1;
      events.push({ type: 'rescue', x: f.x, y: f.y });
    }
  }
  for (const o of world.trees) { o.age += dt; o.y += GROUND * dt; if (o.y > H + 60) o.gone = true; }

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
    if (near(s, p, 42)) {
      s.gone = true;
      world.coins += 1;
      if (level.type === 'fly' || level.type === 'boss') world.got += 1;
      events.push({ type: 'star', x: s.x, y: s.y });
    } else if (s.y > H + 30) s.gone = true;
  }

  for (const g of world.gifts) {
    if (g.gone) continue;
    g.age += dt;
    g.y += 46 * dt;
    follow(g, 34);
    g.x = g.baseX + Math.sin(g.age * 1.2) * 26;
    if (g.y > H + 50) { g.gone = true; world.giftIn = Math.min(world.giftIn, 4); } else if (near(g, p, 58) && p.hearts > 0) {
      g.gone = true;
      world.giftIn = GIFT_EVERY;
      events.push({ type: 'gift', power: g.power, x: g.x, y: g.y });
    }
  }

  for (const l of world.letters) {
    l.age += dt;
    // Huruf yang pernah terlewat datang lagi dan mendekat sendiri.
    if ((l.misses || powers.magnet) && l.y > 60) {
      const d = Math.hypot(p.x - l.x, p.y - l.y) || 1;
      l.x += (p.x - l.x) / d * Math.min(d, 170 * dt);
      l.y += (p.y - l.y) / d * Math.min(d, 170 * dt);
    } else {
      l.x += l.vx * dt;
      l.y += 52 * dt;
      if ((l.x < 28 && l.vx < 0) || (l.x > world.w - 28 && l.vx > 0)) l.vx *= -1;
    }
    if (l.y > H + 30) { l.y = -30; l.misses += 1; }
    if (world.phase !== 'party' && p.hearts > 0 && near(l, p, 56)) {
      l.gone = true;
      world.spelled += 1;
      world.letterIn = 2.5;
      events.push({ type: 'letter', letter: l.letter, n: l.n, x: l.x, y: l.y });
    }
  }

  // Soal yang sedang terbuka diselesaikan dulu; tujuannya diperiksa lagi sesudahnya.
  const asking = events.some(e => e.type === 'gift' || e.type === 'tired');
  if (world.phase === 'fly' && world.got >= world.goal && world.spelled >= world.word.length && !asking) {
    if (level.type === 'boss') { addBoss(world); events.push({ type: 'boss' }); } else party(world, events, rng, 3);
  }
  for (const k of LISTS) world[k] = world[k].filter(o => !o.gone);
  if (world.phase === 'party') {
    world.endIn -= dt;
    if (world.endIn <= 0 || (level.type === 'boss' && !world.stars.length && world.endIn < 3)) { world.phase = 'won'; events.push({ type: 'won' }); }
  }
  return events;
}
