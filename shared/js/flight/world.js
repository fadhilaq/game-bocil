// Aturan semua permainan pesawat, tanpa DOM supaya mudah diuji. Satuan: piksel dunia dan detik.
// Tinggi dunia selalu 840 (makin besar, makin kecil semua gambarnya di layar); lebarnya mengikuti bentuk layar.

export const H = 840;
export const HEARTS = 3; // bawaan; permainan bisa memakai lebih banyak lewat rules.hearts
export const POWER_TIME = 12;
export const POWERS = ['triple', 'shield', 'magnet', 'heart'];
export const BAG = 3; // simpanan paling banyak untuk setiap hadiah
export const GROUND = 46; // kecepatan tanah dan laut bergeser; yang diam di tanah ikut kecepatan ini
export const BOLT = 240; // panjang kilat di bawah awan badai
export const BEAM = 320; // panjang sinar musuh
const BEAM_TIME = 1.6; // 1,1 detik peringatan, lalu setengah detik menyala

// Dari setelan kecepatan: 0 = santai, 1 = biasa.
const PACE = [{ speed: 64, every: 1.15, hazard: 2.7, shoot: 5.4, shot: 125, most: 2 }, { speed: 88, every: 0.85, hazard: 2, shoot: 3.4, shot: 170, most: 4 }];

// Aturan satu permainan. Yang wajib: levelAt, enemies dan hazards.
// enemies: { nama: { hp, r, speed, sway, move, shoot, low, big } }
//   move: drift = turun sambil bergoyang, cross = masuk dari samping, ground = diam di tanah.
//   shoot: aim = melempar ke arah pesawat, beam = sinar lurus ke bawah yang didahului peringatan.
//   Raksasa di akhir dunia memakai isi `boss`, yang bisa diganti lewat nama rajanya sendiri (dunia.boss), misalnya { low, plan, crew }.
//   plan = urutan serangannya: fan (menyebar), beam (sinar), rain (hujan peluru), crew (mengirim musuh kecil bernama crew).
//   low = berada jauh di bawah pesawat, jadi tidak bisa ditabrak. big = tenaganya saat menjadi bos kecil; tanpa itu, musuh biasa diperbesar.
// hearts = banyaknya hati pesawat. guns: jeda dan laju tembakan. missiles: peluru kendali yang mengejar musuh sendiri, { every, power, speed }.
// rush dan spread = pengali jeda antara musuh dan antara rintangan.
// sizes = ukuran pesawat pemain dan peluru musuh (1 = bawaan). reach = seberapa jauh di luar tepi musuh sebuah tembakan masih kena.
// armed = tetap menembak di misi penyelamatan. gifts.bonus = bos kecil memberi hadiah yang langsung didapat tanpa soal.
export const makeRules = own => ({ hearts: HEARTS, guns: { every: 0.27, speed: 560 }, missiles: null, armed: false, rush: 1, spread: 1, party: 5, reach: 10, ...own, sizes: { player: 1, shot: 1, ...own.sizes }, gifts: { first: 8, every: 13, bonus: false, ...own.gifts } });

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const near = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;
const LISTS = ['bones', 'enemies', 'hazards', 'friends', 'trees', 'stars', 'gifts', 'letters', 'shots', 'missiles'];
const dodging = world => ['rescue', 'show'].includes(world.level.type);

// got = kemajuan menuju goal; coins = semua bintang yang didapat di level ini.
// from = angka pertama di misi penyelamatan; bag = simpanan hadiah yang dibawa dari level sebelumnya.
// word = kata yang hurufnya dikumpulkan di level ini; spelled = berapa huruf yang sudah didapat.
export function newWorld(rules, { w = 400, pace = 0, level = 0, word = '', from = 1, bag = {} } = {}) {
  const info = rules.levelAt(level);
  return {
    rules, w, pace, level: info, t: 0, got: 0, coins: 0, goal: info.goal, word, spelled: 0, from, missed: 0, wrongIn: 0, minis: [...info.minis], alarm: 0,
    player: { x: w / 2, y: H - 150, toX: w / 2, toY: H - 150, tilt: 0, hearts: rules.hearts, safe: 2 },
    powers: { triple: 0, shield: 0, magnet: 0 }, lastPower: '', bag: Object.fromEntries(POWERS.map(k => [k, bag[k] || 0])),
    ...Object.fromEntries(LISTS.map(k => [k, []])),
    fireIn: 0.4, enemyIn: 0.5, hazardIn: 1.5, friendIn: 2, giftIn: rules.gifts.first, letterIn: 3, missileIn: 1.5, phase: 'fly', endIn: 0, // phase: fly, boss, party, won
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
  world.player.toY = clamp(y, 110, H - 52);
}

// Makin jauh levelnya, makin cepat sedikit: paling banyak sekitar 30 persen di level terakhir.
const speedOf = world => PACE[world.pace].speed * (1 + world.level.i * 0.016);

function enemyKind(world, rng) {
  const [first, second, third] = world.level.enemies;
  const roll = rng();
  const easy = [0.75, 0.55, 0, 0.45, 0.5][world.level.stage - 1]; // level pertama setiap dunia hampir semuanya jenis termudah
  return roll < easy ? first : roll < (1 + easy) / 2 ? second : third;
}

// Bagian layar yang boleh dilewati kapal dan kendaraan [kiri, kanan], supaya tidak berjalan di atas batu atau dermaga. Diatur lewat `lane` di daftar level.
const laneOf = world => { const [a, b] = world.level.lane?.(world.w) || [0, world.w]; return [Math.max(0, a), Math.min(world.w, b)]; };

function addEnemy(world, rng) {
  const { w } = world;
  const fire = world.level.type === 'fire';
  const kind = fire ? 'fire' : enemyKind(world, rng);
  const { hp, r, speed, sway, move } = world.rules.enemies[kind];
  const v = speedOf(world) * speed * (0.85 + rng() * 0.3);
  const [from, to] = move === 'ground' ? laneOf(world) : [0, w];
  const e = { kind, hp, max: hp, r, vy: v, vx: 0, phase: rng() * 6, hit: 0, age: 0, armor: 0, shootIn: 0.9 + rng() * 1.6 };
  // Musuh yang lebih kuat terbungkus gelembung, yang harus pecah dulu.
  const { i } = world.level;
  if (!fire && i > 1 && rng() < Math.min(0.35, 0.12 + i * 0.012)) e.armor = i < 10 ? 2 : 3;
  if (move === 'cross') {
    const left = rng() < 0.5;
    Object.assign(e, { x: left ? -40 : w + 40, y: 80 + rng() * 220, vx: (left ? 1 : -1) * v, vy: v * 0.55 });
  } else {
    const margin = r + sway + 6;
    const spot = () => from + margin + rng() * Math.max(0, to - from - margin * 2);
    e.baseX = spot();
    // Di jalur yang sempit, kapal tidak masuk tepat di atas kapal lain.
    const crowded = () => world.enemies.some(o => o.vy === GROUND && o.y < 30 + o.r && Math.abs(o.x - e.baseX) < o.r + r);
    if (world.level.lane && move === 'ground') for (let n = 0; n < 12 && crowded(); n++) e.baseX = spot();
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
  const kinds = world.level.hazards;
  const kind = kinds[Math.floor(rng() * kinds.length)];
  const { r, speed, sway, cross, long = 0 } = world.rules.hazards[kind];
  const size = kind === 'rock' ? 0.8 + rng() * 0.45 : 1;
  const margin = r + sway;
  let baseX = freeX(world, rng, margin, world.friends);
  let y = -60;
  let vx = 0;
  if (cross) { // masuk dari samping
    const left = rng() < 0.5;
    vx = (left ? 1 : -1) * speedOf(world) * cross;
    baseX = left ? -60 - long : world.w + 60 + long;
    y = 30 + rng() * 240;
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
const touches = (h, p) => near({ x: clamp(p.x, h.x - h.long, h.x + h.long), y: h.y }, p, h.r + 13) || (boltOf(h) === 'strike' && Math.abs(h.x - p.x) < 24 && p.y > h.y && p.y < h.y + BOLT + 20);

function addFriend(world, rng) {
  const kinds = world.level.world.friends;
  const friend = { kind: kinds[Math.floor(rng() * kinds.length)], y: -50, age: 0 };
  if (world.level.type === 'rescue') {
    // Angka yang dicari dan angka sesudahnya bisa terlihat bersamaan. Yang terlewat datang lagi.
    const need = needed(world);
    friend.n = [need, need + 1].find(n => n < world.from + world.goal && !world.friends.some(f => f.n === n));
    if (friend.n == null) return;
  }
  friend.x = friend.baseX = freeX(world, rng, 60, [...world.hazards, ...world.friends]);
  world.friends.push(friend);
}

// Angka yang harus dijemput berikutnya.
export const needed = world => world.from + world.got;

const addStar = (world, x, y, vx = 0, vy = -60) => world.stars.push({ x: clamp(x, 20, world.w - 20), y, vx, vy });
const throws = world => world.rules.armed || !dodging(world);

// Huruf berikutnya masuk dari atas dan memantul ke kiri dan kanan. Hanya satu huruf sekaligus, jadi katanya selalu terbentuk berurutan.
function addLetter(world, rng) {
  const v = 105 + world.pace * 30;
  world.letters.push({ letter: world.word[world.spelled], n: world.spelled, x: 40 + rng() * (world.w - 80), y: -30, vx: rng() < 0.5 ? v : -v, misses: 0, age: 0 });
}

// at = tempat hadiah bonus yang langsung didapat tanpa soal.
function addGift(world, rng, at) {
  const room = POWERS.filter(p => world.bag[p] < BAG);
  const fresh = room.filter(p => p !== world.lastPower);
  const choices = fresh.length ? fresh : room;
  if (!choices.length) return; // semua simpanan penuh
  const power = choices[Math.floor(rng() * choices.length)];
  const baseX = 60 + rng() * (world.w - 120);
  world.gifts.push(at ? { power, free: true, baseX: at.x, x: at.x, y: at.y, age: 0 } : { power, baseX, x: baseX, y: -50, age: 0 });
}

// Kado terbuka setelah soalnya dijawab benar. Isinya disimpan dulu dan dipakai kapan saja lewat tombolnya.
export function collect(world, power) {
  world.bag[power] = Math.min(BAG, world.bag[power] + 1);
  world.lastPower = power;
}

export const canUse = (world, power) => world.bag[power] > 0 && ['fly', 'boss'].includes(world.phase) && world.player.hearts > 0
  && (power === 'heart' ? world.player.hearts < world.rules.hearts : !world.powers[power] && (power !== 'triple' || throws(world)));

export function usePower(world, power) {
  if (!power || !canUse(world, power)) return false;
  world.bag[power] -= 1;
  if (power === 'heart') world.player.hearts = world.rules.hearts;
  else world.powers[power] = POWER_TIME;
  return true;
}

// Belum tepat: tetap mendapat beberapa bintang.
export const giveStars = (world, n) => { for (let i = 0; i < n; i++) addStar(world, world.player.x + (i - (n - 1) / 2) * 34, world.player.y - 90); };

// Terbang lagi selalu boleh; jawaban benar memberi hati penuh.
export function revive(world, right) {
  world.player.hearts = right ? world.rules.hearts : world.rules.hearts - 1;
  world.shots = [];
  rest(world, 3);
}

// Kekuatan seekor musuh; raksasa memakai namanya sendiri kalau ada.
export const kindOf = (world, e) => (e.kind === 'boss' ? { ...world.rules.enemies.boss, ...world.rules.enemies[world.level.world.boss] } : world.rules.enemies[e.kind]);

// Jeda aman setelah soal, supaya tidak langsung menabrak.
export function rest(world, seconds = 2) { world.player.safe = Math.max(world.player.safe, seconds); }

function addBoss(world) {
  const { r, hp: base } = kindOf(world, { kind: 'boss' });
  const hp = base + 8 * Math.floor(world.level.i / 5) + world.pace * 8;
  world.phase = 'boss';
  world.alarm = 3;
  world.enemies.push({ kind: 'boss', hp, max: hp, r, x: world.w / 2, y: -130, vx: 44 + world.pace * 24, vy: 0, phase: 0, hit: 0, age: 0, shootIn: 4, turn: 0 });
}

// Bos kecil: musuh biasa yang jauh lebih besar dan kuat, dan tidak pergi sebelum dikalahkan.
function addMini(world) {
  const minis = world.level.miniKinds;
  const kind = minis[(world.level.stage + world.minis.length) % minis.length];
  const { r, big } = world.rules.enemies[kind];
  const hp = (big || 9) + 2 * Math.floor(world.level.i / 5);
  world.enemies.push({ kind, mini: true, hp, max: hp, r: big ? r : r * 1.5, x: world.w / 2, y: -80, vx: 50 + world.pace * 22, vy: 0, phase: 0, hit: 0, age: 0, shootIn: 2.5 });
}

// ---------- Serangan musuh ----------
// Sinar: menyala samar dulu, baru menyambar. beam.at = jarak sinar dari tengah musuh.
export const beamOf = e => (!e.beam ? '' : e.beam.t < 1.1 ? 'warn' : 'strike');
const beamHits = (e, p) => beamOf(e) === 'strike' && e.beam.at.some(at => Math.abs(e.x + at - p.x) < 24) && p.y > e.y && p.y < e.y + e.r + BEAM;

function throwAt(world, e, angles) {
  const { shot } = PACE[world.pace];
  const p = world.player;
  const y = e.y + e.r * 0.6;
  const aim = Math.atan2(Math.max(60, p.y - y), p.x - e.x);
  for (const a of angles) world.shots.push({ x: e.x, y, vx: Math.cos(aim + a) * shot, vy: Math.sin(aim + a) * shot, age: 0 });
}

// Musuh kecil yang keluar dari raksasa.
function sendOut(world, kind, x, y) {
  const { hp, r, speed } = world.rules.enemies[kind];
  world.enemies.push({ kind, hp, max: hp, r, vy: speedOf(world) * speed, vx: 0, phase: 0, hit: 0, age: 0, armor: 0, shootIn: 2, baseX: x, x, y });
}

function attack(world, e, dt, events) {
  if (e.beam) {
    const before = beamOf(e);
    e.beam.t += dt;
    if (before === 'warn' && beamOf(e) === 'strike') events.push({ type: 'zap', x: e.x, y: e.y });
    if (e.beam.t >= BEAM_TIME) e.beam = null;
    return;
  }
  e.shootIn -= dt;
  if (e.shootIn > 0 || (world.level.i === 0 && !e.mini) || world.phase === 'party' || world.player.hearts <= 0) return;
  const { shoot, most } = PACE[world.pace];
  const wait = (e.kind === 'boss' || e.mini ? Math.min(4.2, shoot) : shoot) * Math.max(0.65, 1 - world.level.i * 0.018);
  if (e.kind === 'boss') {
    // Serangannya bergantian; setelah marah (sisa setengah), lebih cepat dan lebih banyak.
    const angry = e.hp <= e.max / 2;
    e.shootIn = wait * (angry ? 0.6 : 0.85);
    const { plan = ['fan', 'beam', 'rain'], crew } = kindOf(world, e);
    const kind = plan[e.turn++ % plan.length];
    if (kind === 'fan') throwAt(world, e, angry ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.3, 0, 0.3]);
    if (kind === 'beam') e.beam = { t: 0, at: angry ? [-85, 0, 85] : [-70, 70] };
    if (kind === 'crew') for (const side of [-1, 1]) sendOut(world, crew, clamp(e.x + side * 110, 50, world.w - 50), e.y + 20);
    if (kind === 'rain') for (const at of angry ? [-150, -75, 75, 150] : [-90, 90]) world.shots.push({ x: clamp(e.x + at, 20, world.w - 20), y: e.y + 30, vx: 0, vy: PACE[world.pace].shot * 1.1, age: 0 });
    events.push({ type: 'shoot', x: e.x, y: e.y });
    return;
  }
  const how = e.mini ? 'aim' : world.rules.enemies[e.kind].shoot;
  if (!how || e.y < 20 || e.y > world.player.y - 190) return;
  e.shootIn = wait * (e.mini ? 0.75 : 1);
  if (how === 'beam') {
    if (!world.enemies.some(o => o.beam)) { e.beam = { t: 0, at: [0] }; e.shootIn += 2; }
  } else if (e.mini || world.shots.length < most) {
    throwAt(world, e, e.mini ? [-0.28, 0, 0.28] : [0]);
    events.push({ type: 'shoot', x: e.x, y: e.y });
  }
}

// Peluru kendali meluncur sendiri, lalu berbelok ke musuh terdekat di depannya. Saat tembakan tiga menyala, dua sekaligus.
function flyMissiles(world, dt, events) {
  const { player: p, rules: { missiles: kind, sizes } } = world;
  const ahead = y => world.enemies.filter(e => !e.gone && e.y > 0 && e.y < y);
  world.missileIn -= dt;
  if (world.missileIn <= 0 && world.phase !== 'party' && throws(world) && ahead(p.y - 90).length) {
    world.missileIn = kind.every;
    world.side = -(world.side || 1);
    for (const side of world.powers.triple ? [-1, 1] : [world.side]) world.missiles.push({ x: p.x + side * 30 * sizes.player, y: p.y, vx: side * 90, vy: -120, power: kind.power, age: 0 });
    events.push({ type: 'launch', x: p.x, y: p.y });
  }
  for (const m of world.missiles) {
    m.age += dt;
    const [target] = ahead(m.y + 40).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y));
    const d = target ? Math.hypot(target.x - m.x, target.y - m.y) || 1 : 1;
    const [toX, toY] = target ? [(target.x - m.x) / d, (target.y - m.y) / d] : [0, -1];
    const turn = 1 - Math.exp(-dt * 5);
    m.vx += (toX * kind.speed - m.vx) * turn;
    m.vy += (toY * kind.speed - m.vy) * turn;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (m.y < -30 || m.age > 4) m.gone = true;
  }
}

// Tujuan tercapai: semua rintangan menjadi awan dan bintang, lalu level selesai.
function party(world, events, rng, seconds) {
  world.phase = 'party';
  world.endIn = seconds;
  for (const e of world.enemies) if (!e.gone) pop(world, e, events, rng);
  for (const h of world.hazards) if (!h.gone) { h.gone = true; events.push({ type: 'pop', kind: h.kind, x: h.x, y: h.y }); }
  for (const g of world.gifts) g.gone = true;
  for (const s of world.shots) if (!s.gone) { s.gone = true; addStar(world, s.x, s.y); }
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
  events.push({ type: 'pop', kind: e.mini ? 'mini' : e.kind, model: e.kind, x: e.x, y: e.y });
  if (e.mini && world.phase !== 'party') {
    for (let i = 0; i < 6; i++) addStar(world, e.x, e.y, (rng() - 0.5) * 220, -100 - rng() * 80);
    if (world.rules.gifts.bonus) addGift(world, rng, e); else if (!world.gifts.length) addGift(world, rng);
  } else if (e.kind === 'boss') {
    for (let i = 0; i < 12; i++) addStar(world, e.x, e.y, (rng() - 0.5) * 260, -120 - rng() * 120);
    party(world, events, rng, world.rules.party);
  } else if (star) addStar(world, e.x, e.y);
}

// Mengurangi satu hati. Hasilnya true kalau hati habis, jadi soal harus dijawab dulu.
function hurt(world, events) {
  const p = world.player;
  p.hearts -= 1;
  p.safe = 3;
  events.push({ type: p.hearts > 0 ? 'bump' : 'tired', x: p.x, y: p.y });
  return p.hearts <= 0;
}

// Memajukan dunia sebanyak dt detik dan mengembalikan kejadian yang perlu ditampilkan atau dibunyikan.
export function step(world, dt, rng = Math.random) {
  const events = [];
  const { player: p, powers, level, rules } = world;
  if (world.phase === 'won') return events;
  world.t += dt;
  world.alarm = Math.max(0, world.alarm - dt);
  world.wrongIn = Math.max(0, world.wrongIn - dt);
  p.safe = Math.max(0, p.safe - dt);
  for (const k in powers) powers[k] = Math.max(0, powers[k] - dt);

  const ease = 1 - Math.exp(-dt * 11);
  const dx = (p.toX - p.x) * ease;
  p.x = clamp(p.x + dx, 34, world.w - 34);
  p.y = clamp(p.y + (p.toY - p.y) * ease, 110, H - 52);
  p.tilt += (clamp(dx / dt / 900, -0.35, 0.35) - p.tilt) * ease;

  // Tulang (atau air) dilempar sendiri; anak cukup menggeser pesawatnya.
  world.fireIn -= dt;
  if (world.fireIn <= 0 && world.phase !== 'party' && throws(world)) {
    world.fireIn = rules.guns.every;
    for (const vx of powers.triple ? [-130, 0, 130] : [0]) world.bones.push({ x: p.x, y: p.y - 46 * rules.sizes.player, vx, spin: world.t * 9 });
  }
  for (const b of world.bones) { b.x += b.vx * dt; b.y -= rules.guns.speed * dt; b.spin += 9 * dt; if (b.y < -20) b.gone = true; }
  if (rules.missiles) flyMissiles(world, dt, events);

  if (world.phase === 'fly' || world.phase === 'boss') {
    const mini = world.enemies.some(e => e.mini);
    if (world.phase === 'fly' && !mini && world.got >= world.minis[0] * world.goal && world.got < world.goal) {
      world.minis.shift();
      addMini(world);
      events.push({ type: 'mini' });
    }
    world.enemyIn -= dt;
    if (world.enemyIn <= 0 && throws(world)) {
      addEnemy(world, rng);
      world.enemyIn = PACE[world.pace].every * rules.rush * (0.8 + rng() * 0.5) * (world.phase === 'boss' ? 3.4 : mini ? 2 : level.type === 'fire' ? 1.3 : dodging(world) ? 2.2 : 1);
    }
    world.hazardIn -= dt;
    if (world.hazardIn <= 0 && (dodging(world) || level.type === 'fire')) {
      addHazard(world, rng);
      world.hazardIn = PACE[world.pace].hazard * rules.spread * (0.8 + rng() * 0.5) * (level.type === 'fire' ? 1.7 : 1);
    }
    world.friendIn -= dt;
    if (world.friendIn <= 0 && dodging(world)) { addFriend(world, rng); world.friendIn = level.type === 'rescue' ? 1.6 + rng() : 3.4 + rng() * 1.5; }
    world.giftIn -= dt;
    if (world.giftIn <= 0 && !world.gifts.length) { addGift(world, rng); world.giftIn = rules.gifts.every; }
    // Kalau tujuannya sudah tercapai, huruf yang tersisa datang lebih cepat.
    world.letterIn = Math.min(world.letterIn - dt, world.got >= world.goal ? 0.4 : 9);
    if (world.letterIn <= 0 && world.spelled < world.word.length && !world.letters.length) addLetter(world, rng);
  }

  for (const e of world.enemies) {
    if (e.gone) continue;
    e.age += dt;
    e.hit = Math.max(0, e.hit - dt);
    if (e.kind === 'boss') {
      const angry = e.hp <= e.max / 2;
      if (angry && !e.angry) { e.angry = true; world.alarm = 1.5; events.push({ type: 'angry' }); }
      // Sesekali boss menukik mendekat, lalu kembali naik.
      const deep = 165 + Math.max(0, Math.sin(e.age * 0.55 - 1.2)) ** 3 * (angry ? 150 : 90);
      e.y += clamp(deep - e.y, -90 * dt, 90 * dt);
      e.x += e.vx * (angry ? 1.5 : 1) * (e.beam ? 0.3 : 1) * dt;
      if ((e.x < 105 && e.vx < 0) || (e.x > world.w - 105 && e.vx > 0)) e.vx *= -1;
    } else if (e.mini) {
      e.y = Math.min(190, e.y + 80 * dt);
      e.x += e.vx * dt;
      const [from, to] = kindOf(world, e).low ? laneOf(world) : [0, world.w];
      if ((e.x < from + 70 && e.vx < 0) || (e.x > to - 70 && e.vx > 0)) e.vx *= -1;
    } else {
      e.y += e.vy * (e.beam && e.vy > GROUND ? 0.4 : 1) * dt;
      if (e.baseX != null) e.x = e.baseX + Math.sin(e.age * 1.6 + e.phase) * world.rules.enemies[e.kind].sway;
      else e.x += e.vx * (e.beam ? 0.25 : 1) * dt;
      if (e.y > H + 60 || e.x < -70 || e.x > world.w + 70) { e.gone = true; continue; }
    }
    attack(world, e, dt, events);
    if (world.phase !== 'party' && p.hearts > 0 && !p.safe && !powers.shield && beamHits(e, p)) hurt(world, events);
    // Sasarannya sedikit lebih besar daripada gambarnya, dan pesawatnya sedikit lebih kecil.
    for (const b of [...world.bones, ...world.missiles]) {
      if (b.gone || e.gone || e.y < -20 || !near(b, e, e.r + rules.reach)) continue;
      b.gone = true;
      e.hit = 0.15;
      if (e.armor) {
        e.armor = Math.max(0, e.armor - (b.power || 1));
        events.push({ type: e.armor ? 'hit' : 'crack', x: e.x, y: e.y });
        continue;
      }
      e.hp -= b.power || 1;
      if (e.hp <= 0) pop(world, e, events, rng);
      else events.push({ type: b.power ? 'blast' : 'hit', x: b.x, y: b.y });
    }
    if (e.gone || world.phase === 'party' || p.hearts <= 0 || kindOf(world, e).low || !near(p, e, e.r + (world.pace ? 16 : 12) * rules.sizes.player)) continue;
    if (powers.shield) { if (e.kind !== 'boss' && !e.mini) pop(world, e, events, rng); continue; }
    if (p.safe) continue;
    if (e.kind !== 'boss' && !e.mini && e.kind !== 'fire') pop(world, e, events, rng, false);
    hurt(world, events);
  }

  for (const s of world.shots) {
    s.age += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (s.y > H + 30 || s.x < -30 || s.x > world.w + 30) { s.gone = true; continue; }
    if (world.phase === 'party' || p.hearts <= 0 || !near(s, p, powers.shield ? 62 * rules.sizes.player : 13 * rules.sizes.player + 13 * rules.sizes.shot)) continue;
    if (powers.shield) { s.gone = true; events.push({ type: 'block', x: s.x, y: s.y }); } else if (!p.safe) { s.gone = true; hurt(world, events); }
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
    f.y += 60 * dt;
    if (f.passed) { if (f.age > f.passed + 0.6) f.gone = true; continue; }
    const wanted = f.n == null || f.n === needed(world);
    if (wanted) follow(f, powers.magnet ? 160 : 24 + world.missed * 25);
    f.x = f.baseX + Math.sin(f.age * 1.4) * 18;
    if (f.y > H + 50) { f.gone = true; if (wanted) world.missed += 1; } else if (world.phase !== 'party' && p.hearts > 0 && (f.kind === 'hoop' ? Math.abs(f.x - p.x) < 40 && Math.abs(f.y - p.y) < 22 : near(f, p, 60))) {
      if (!wanted) { // bukan gilirannya: diingatkan angka yang dicari, tanpa hukuman
        if (!world.wrongIn) { world.wrongIn = 4; events.push({ type: 'wrong', n: needed(world) }); }
        continue;
      }
      world.missed = 0;
      if (f.kind === 'hoop') f.passed = f.age; else f.gone = true;
      world.got += 1;
      world.coins += 1;
      events.push({ type: 'rescue', n: f.n, x: f.x, y: f.y });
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
      s.vy = Math.min(112, s.vy + 170 * dt);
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
    g.y += 58 * dt;
    follow(g, 34);
    g.x = g.baseX + Math.sin(g.age * 1.2) * 26;
    if (g.y > H + 50) { g.gone = true; world.giftIn = Math.min(world.giftIn, 4); } else if (near(g, p, 58) && p.hearts > 0) {
      g.gone = true;
      if (g.free) { collect(world, g.power); events.push({ type: 'bonus', power: g.power, x: g.x, y: g.y }); continue; }
      world.giftIn = rules.gifts.every;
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
      l.y += 64 * dt;
      if ((l.x < 28 && l.vx < 0) || (l.x > world.w - 28 && l.vx > 0)) l.vx *= -1;
    }
    if (l.y > H + 30) { l.y = -30; l.misses += 1; }
    if (world.phase !== 'party' && p.hearts > 0 && near(l, p, 60)) {
      l.gone = true;
      world.spelled += 1;
      world.letterIn = 1.6;
      events.push({ type: 'letter', letter: l.letter, n: l.n, x: l.x, y: l.y });
    }
  }

  // Soal yang sedang terbuka diselesaikan dulu; tujuannya diperiksa lagi sesudahnya.
  const asking = events.some(e => e.type === 'gift' || e.type === 'tired');
  if (world.phase === 'fly' && world.got >= world.goal && world.spelled >= world.word.length && !asking && !world.enemies.some(e => e.mini && !e.gone)) {
    if (level.type === 'boss') { addBoss(world); events.push({ type: 'boss' }); } else party(world, events, rng, 3);
  }
  for (const e of world.enemies) if (e.gone) e.beam = null;
  for (const k of LISTS) world[k] = world[k].filter(o => !o.gone);
  if (world.phase === 'party') {
    world.endIn -= dt;
    if (world.endIn <= 0 || (level.type === 'boss' && !world.stars.length && world.endIn < 3)) { world.phase = 'won'; events.push({ type: 'won' }); }
  }
  return events;
}
