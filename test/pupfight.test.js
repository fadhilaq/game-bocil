import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COUNT, WORLDS, isOpen, labelOf, levelAt, nextLevel } from '../pupfight/js/levels.js';
import { SHELVES, buy, itemOf, owns, readShop, wear } from '../pupfight/js/shop.js';
import { purse } from '../shared/js/flight/shop.js';
import { fileName, pack, readProgress, unpack } from '../pupfight/js/backup.js';
import { WORDS } from '../pupfight/js/words.js';
import { wordFor } from '../shared/js/flight/levels.js';
import { hasSprite, itemPicture } from '../pupfight/js/sprites.js';
import { ENEMIES, newWorld } from '../pupfight/js/world.js';
import { BAG, H, HEARTS, POWERS, beamOf, boltOf, canUse, collect, needed, step, steer, resize, giveStars, revive, usePower } from '../shared/js/flight/world.js';
import { TOPICS, makeQuestion } from '../shared/js/flight/questions.js';
import { TEXT } from '../pupfight/js/text.js';
import { pupfightLines, voiceLines } from '../tools/voice-lines.mjs';
import { hasArt } from '../shared/js/art.js';

// Angka acak yang selalu sama, supaya hasil uji tidak berubah-ubah.
const dice = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const enemy = (kind, x, y) => ({ kind, hp: ENEMIES[kind].hp, r: ENEMIES[kind].r, x, y, baseX: x, vx: 0, vy: 0, phase: 0, hit: 0, age: 0 });
const quiet = () => Object.assign(newWorld(), { enemyIn: 1e9, giftIn: 1e9, hazardIn: 1e9, friendIn: 1e9, minis: [] });
const run = (w, seconds) => { const all = []; for (let t = 0; t < seconds; t += 1 / 60) all.push(...step(w, 1 / 60)); return all; };

// Memainkan satu level. right = peluang menjawab benar; move menggerakkan pesawat.
function fly({ seed, pace = 0, level = 0, w = 300, right = 0.6, move }) {
  const rng = dice(seed);
  const world = newWorld({ w, pace, level, word: levelAt(level).type === 'rescue' ? '' : 'GAJAH', from: 4 });
  let quizzes = 0;
  while (world.phase !== 'won' && world.t < 900) {
    move(world, rng);
    const events = step(world, 1 / 60, rng);
    assert.ok(events.filter(e => e.type === 'gift' || e.type === 'tired').length <= 1, 'only one question at a time');
    for (const e of events) {
      if (e.type === 'gift') { quizzes++; rng() < right ? collect(world, e.power) : giveStars(world, 3); }
      if (e.type === 'tired') { quizzes++; revive(world, rng() < right); }
    }
    assert.ok(world.player.hearts > 0);
    if (rng() < 0.01) POWERS.forEach(p => usePower(world, p));
  }
  return { world, quizzes };
}

const wild = (world, rng) => { if (rng() < 0.02) steer(world, rng() * world.w, 200 + rng() * 400); };

test('every level can be finished with wild steering and only wrong answers', () => {
  for (let level = 0; level < COUNT; level++) for (const pace of [0, 1]) for (const w of [250, 560]) for (let seed = 1; seed <= 2; seed++) {
    const { world } = fly({ seed: seed * 977 + level, pace, level, w, right: 0, move: wild });
    assert.equal(world.phase, 'won', `level ${labelOf(level)}, pace ${pace}, width ${w}`);
    assert.ok(world.t < 420, `level ${labelOf(level)} took ${Math.round(world.t)} seconds`);
  }
});

test('every level is finished even when the plane is never moved', () => {
  for (let level = 0; level < COUNT; level++) for (const w of [260, 540]) {
    const { world } = fly({ seed: 31 + level, w, level, move() {} });
    assert.equal(world.phase, 'won', labelOf(level));
  }
});

test('levels open one by one, and a parent can open them all', () => {
  assert.deepEqual([labelOf(0), labelOf(4), labelOf(5), labelOf(COUNT - 1)], ['1-1', '1-5', '2-1', '4-5']);
  const done = {};
  for (let i = 0; i < COUNT; i++) {
    assert.equal(nextLevel(done), i);
    assert.ok(isOpen(i, done) && (i + 1 >= COUNT || !isOpen(i + 1, done)));
    assert.ok(isOpen(i, {}, true));
    done[labelOf(i)] = 1;
  }
  assert.equal(nextLevel(done), 0);
  assert.deepEqual([2, 7, 12, 17].map(i => levelAt(i).type), ['rescue', 'show', 'fire', 'rescue']);
  for (const world of WORLDS) for (const kind of world.enemies) assert.ok(ENEMIES[kind] && hasSprite(kind), kind);
  for (const world of WORLDS) for (const kind of [world.boss, ...world.hazards, ...world.friends.map(f => `friend-${f}`)]) assert.ok(hasSprite(kind), kind);
});

test('letters come one at a time, in order, and the level waits for the whole word', () => {
  const { world } = fly({ seed: 8, level: 0, w: 360, move: wild });
  assert.equal(world.spelled, 5);
  const w = Object.assign(quiet(), { word: 'KATAK', got: 99, letterIn: 0 });
  const events = [];
  let most = 0;
  for (let i = 0; i < 60 * 200 && w.phase === 'fly'; i++) { events.push(...step(w, 1 / 60)); most = Math.max(most, w.letters.length); assert.ok(w.letters.every(l => l.x > 0 && l.x < w.w)); }
  assert.equal(events.filter(e => e.type === 'letter').map(e => e.letter).join(''), 'KATAK');
  assert.deepEqual([most, w.phase], [1, 'party']);
});

test('every word has five letters and a picture, and each level has its own word', () => {
  for (const lang of ['id', 'en']) {
    assert.equal(new Set(WORDS[lang].map(([word]) => word)).size, COUNT);
    for (const [word, picture] of WORDS[lang]) assert.ok(/^[A-Z]{5}$/.test(word) && (hasArt(picture) || hasSprite(picture)), word);
    assert.notEqual(wordFor(WORDS, 3, 0, lang).word, wordFor(WORDS, 3, 1, lang).word);
  }
});

test('the air show counts a hoop only when the plane flies through it, and a long banner can be bumped anywhere', () => {
  const show = () => Object.assign(quiet(), { level: levelAt(7), goal: 8 });
  const hoop = x => ({ kind: 'hoop', baseX: x, x, y: 400, age: 0 });
  let w = show();
  w.friends.push(hoop(w.player.x));
  assert.equal(run(w, 7).filter(e => e.type === 'rescue').length, 1);
  w = show();
  w.friends.push(hoop(w.player.x + 150));
  assert.equal(run(w, 9).filter(e => e.type === 'rescue').length, 0);
  w = show();
  w.player.safe = 0;
  w.hazards.push({ kind: 'banner', r: 22, size: 1, sway: 0, long: 82, x: 0, baseX: w.player.x - 90, y: w.player.y, vx: 0, vy: 0, phase: 0, age: 0 });
  assert.equal(run(w, 0.1).filter(e => e.type === 'bump').length, 1);
});

test('a saved file brings all progress back, and other files change nothing', async () => {
  const p = readProgress({ stars: 90, spent: 30, flights: 4, done: { '1-1': 2, '1-2': 1, '9-9': 1, '1-3': 'x' }, owned: ['triangle'], look: { wings: 'triangle' }, bag: { shield: 2, heart: 99 } });
  assert.deepEqual(p.bag, { triple: 0, shield: 2, magnet: 0, heart: BAG });
  assert.deepEqual(p.done, { '1-1': 2, '1-2': 1 });
  const data = await pack(p, new Date('2027-01-02T03:04:05Z'));
  assert.deepEqual([...new Uint8Array(data).slice(0, 2)], [0x1f, 0x8b], 'compressed');
  const back = await unpack(data);
  assert.deepEqual(back.progress, p);
  assert.equal(back.saved.getUTCFullYear(), 2027);
  // Ada peramban yang membuka gzip sendiri saat mengunduh; isinya tetap terbaca.
  const plain = new TextEncoder().encode(JSON.stringify({ game: 'pupfight', version: 1, progress: p })).buffer;
  assert.deepEqual((await unpack(plain)).progress, p);
  for (const bad of ['', 'hello', '{}', 'null', '{"game":"ular-tangga","progress":{}}']) assert.equal(await unpack(new TextEncoder().encode(bad).buffer), null, bad);
  assert.equal(await unpack(data.slice(0, 40)), null, 'cut off');
  assert.match(fileName(new Date(2027, 0, 2)), /^pupfight-2027-01-02\.save$/);
});

test('rescue levels have nothing to throw at, and lightning always warns first', () => {
  const world = newWorld({ level: 2 });
  steer(world, 200, 600);
  const rng = dice(5);
  let last = '';
  for (let i = 0; i < 60 * 30 && world.phase === 'fly'; i++) {
    step(world, 1 / 60, rng);
    world.player.hearts = HEARTS;
    assert.equal(world.bones.length + world.enemies.length, 0);
    const storm = world.hazards.find(h => h.kind === 'storm');
    const now = storm ? boltOf(storm) : '';
    if (now === 'strike' && last !== 'strike') assert.equal(last, 'warn');
    last = now;
  }
  assert.ok(world.got > 0 || world.hazards.length);
});

test('a fire that is put out becomes a tree and counts', () => {
  const w = Object.assign(quiet(), { level: levelAt(12), goal: 12 });
  w.enemies.push({ ...enemy('fire', w.player.x, 300) });
  const events = run(w, 3);
  assert.equal(events.filter(e => e.type === 'out').length, 1);
  assert.deepEqual([w.got, w.coins, w.trees.length, w.enemies.length], [1, 1, 1, 0]);
});

test('a hit enemy becomes a star, and touching the star collects it', () => {
  const w = quiet();
  w.enemies.push(enemy('cat', w.player.x, 250));
  const events = run(w, 9);
  assert.equal(events.filter(e => e.type === 'pop').length, 1);
  assert.equal(events.filter(e => e.type === 'star').length, 1);
  assert.equal(w.got, 1);
});

test('bumping costs one heart, then there is a safe moment; the bubble prevents it', () => {
  const w = quiet();
  w.player.safe = 0;
  w.fireIn = 1e9;
  const bump = () => { w.enemies.push(enemy('cat', w.player.x, w.player.y)); return step(w, 1 / 60).map(e => e.type); };
  assert.ok(bump().includes('bump'));
  assert.equal(w.player.hearts, HEARTS - 1);
  assert.ok(!bump().includes('bump'));
  w.enemies = [];
  w.player.safe = 0;
  collect(w, 'shield');
  assert.equal(w.powers.shield, 0, 'kept until it is used');
  assert.ok(usePower(w, 'shield') && !usePower(w, 'shield'));
  const popped = bump();
  assert.ok(popped.includes('pop') && !popped.includes('bump'));
  assert.equal(w.player.hearts, HEARTS - 1);
  w.powers.shield = 0;
  w.player.hearts = 1;
  w.player.safe = 0;
  w.gifts.push({ power: 'triple', baseX: w.player.x, x: w.player.x, y: w.player.y, age: 0 });
  w.enemies.push(enemy('cat', w.player.x, w.player.y));
  const both = step(w, 1 / 60).map(e => e.type);
  assert.ok(both.includes('tired') && !both.includes('gift'), 'only one question at a time');
  revive(w, false);
  assert.ok(w.player.hearts > 0);
  revive(w, true);
  assert.equal(w.player.hearts, HEARTS);
});

test('power-ups are kept until they are used, and a full bag gets no more of the same', () => {
  const w = quiet();
  for (const p of POWERS) {
    assert.equal(usePower(w, p), false, 'nothing to use yet');
    for (let i = 0; i < BAG + 2; i++) collect(w, p);
    assert.equal(w.bag[p], BAG);
  }
  assert.ok(!canUse(w, 'heart'), 'hearts are full');
  w.player.hearts = 1;
  for (const p of POWERS) { assert.ok(usePower(w, p), p); assert.equal(w.bag[p], BAG - 1); }
  assert.equal(w.player.hearts, HEARTS);
  assert.ok(w.powers.triple && w.powers.shield && w.powers.magnet);
  assert.deepEqual(newWorld({ bag: w.bag }).bag, w.bag, 'carried to the next level');
  const rescue = Object.assign(quiet(), { level: levelAt(2) });
  collect(rescue, 'triple');
  assert.ok(!canUse(rescue, 'triple'), 'nothing is thrown in a rescue');
  for (let seed = 1; seed < 40; seed++) {
    const v = newWorld({ bag: { shield: BAG, heart: BAG } });
    v.giftIn = 0;
    step(v, 1 / 60, dice(seed * 7919));
    assert.ok(['triple', 'magnet'].includes(v.gifts[0].power));
  }
});

test('some enemies throw at the plane, others warn before a straight beam, and nobody shoots in the first level', () => {
  const at = level => Object.assign(quiet(), { level: levelAt(level), fireIn: 1e9 });
  const shooter = (kind, x) => ({ ...enemy(kind, x, 200), shootIn: 0, vy: 0 });
  let w = at(1);
  w.enemies.push(shooter('monkey', 60));
  step(w, 1 / 60);
  assert.equal(w.shots.length, 1);
  const [s] = w.shots;
  const t = (w.player.y - s.y) / s.vy;
  assert.ok(Math.abs(s.x + s.vx * t - w.player.x) < 5, 'aimed at the plane');
  w.player.safe = 0;
  w.enemies[0].shootIn = 1e9;
  assert.equal(run(w, 6).filter(e => e.type === 'bump').length, 1);
  assert.equal(w.shots.length, 0);

  w = at(1);
  steer(w, 200, 420); run(w, 1);
  w.player.safe = 0;
  w.enemies.push(shooter('frog', w.player.x));
  step(w, 1 / 60);
  assert.equal(beamOf(w.enemies[0]), 'warn');
  assert.equal(run(w, 1).filter(e => e.type === 'bump').length, 0, 'a full second to move away');
  assert.equal(run(w, 0.5).filter(e => e.type === 'bump').length, 1);

  w = at(1);
  w.player.safe = 0;
  w.powers.shield = 9;
  w.shots.push({ x: w.player.x, y: w.player.y - 80, vx: 0, vy: 100, age: 0 });
  const types = run(w, 1).map(e => e.type);
  assert.ok(types.includes('block') && !types.includes('bump'));

  w = at(0);
  w.enemies.push(shooter('monkey', 60));
  run(w, 3);
  assert.equal(w.shots.length, 0);
});

test('tough enemies lose their bubble first, and a little boss gives stars and a gift', () => {
  let w = quiet();
  w.enemies.push({ ...enemy('cat', w.player.x, 300), armor: 2 });
  const events = run(w, 4).map(e => e.type);
  assert.deepEqual(events.filter(t => ['hit', 'crack', 'pop'].includes(t)), ['hit', 'crack', 'pop']);
  w = Object.assign(quiet(), { level: levelAt(5), goal: 20, got: 10, minis: [0.5] });
  assert.ok(run(w, 1).some(e => e.type === 'mini'));
  const mini = w.enemies.find(e => e.mini);
  assert.ok(mini.hp >= 9);
  w.got = 99;
  run(w, 0.2);
  assert.equal(w.phase, 'fly', 'the level waits for the little boss');
  Object.assign(mini, { hp: 1, x: w.player.x, y: 190, vx: 0 });
  w.got = 10;
  assert.ok(run(w, 2).some(e => e.type === 'pop' && e.kind === 'mini'));
  assert.ok(w.stars.length + w.coins >= 6 && w.gifts.length === 1);
});

test('the boss uses every attack and gets angry at half strength', () => {
  const w = Object.assign(quiet(), { level: levelAt(4), goal: 1, got: 1, fireIn: 1e9 });
  const seen = new Set();
  let angry = 0;
  for (let i = 0; i < 60 * 40; i++) {
    w.player.safe = 9;
    angry += step(w, 1 / 60).filter(e => e.type === 'angry').length;
    const boss = w.enemies[0];
    if (boss.beam) seen.add(`beam${boss.beam.at.length}`);
    for (const s of w.shots) seen.add(s.vx ? 'aim' : 'straight');
    if (i === 60 * 20) boss.hp = Math.floor(boss.max / 2);
  }
  assert.deepEqual([...seen].sort(), ['aim', 'beam2', 'beam3', 'straight']);
  assert.equal(angry, 1);
});

test('friends are picked up in number order, and a wrong number costs nothing', () => {
  const w = Object.assign(newWorld({ level: 2, from: 4 }), { giftIn: 1e9, hazardIn: 1e9 });
  const friend = n => ({ kind: 'panda', n, baseX: w.player.x, x: w.player.x, y: w.player.y, age: 0 });
  w.friendIn = 1e9;
  w.friends.push(friend(5));
  assert.deepEqual(step(w, 1 / 60).filter(e => e.type === 'wrong').map(e => e.n), [4]);
  assert.deepEqual([w.got, w.player.hearts], [0, HEARTS]);
  w.friends = [];
  w.friendIn = 0;
  const rng = dice(77);
  const got = [];
  for (let i = 0; i < 60 * 300 && w.phase === 'fly'; i++) {
    const next = w.friends.find(f => f.n === needed(w));
    if (next) steer(w, next.x, 650);
    got.push(...step(w, 1 / 60, rng).filter(e => e.type === 'rescue').map(e => e.n));
    assert.ok(w.friends.length <= 2 && new Set(w.friends.map(f => f.n)).size === w.friends.length);
  }
  assert.deepEqual(got, [4, 5, 6, 7, 8, 9]);
});

test('turning the device keeps everything on screen', () => {
  const w = quiet();
  steer(w, 9999, -50);
  run(w, 2);
  w.enemies.push(enemy('cat', 390, 100));
  resize(w, 250);
  assert.ok(w.player.x <= 250 && w.player.y >= 0 && w.player.y <= H && w.enemies[0].x <= 250 && w.enemies[0].baseX <= 250);
});

test('every question has exactly one right answer, different choices and a picture', () => {
  const rng = dice(42);
  for (const lang of ['id', 'en']) for (const level of [0, 1]) for (const { id } of TOPICS) {
    let last = {};
    for (let i = 0; i < 400; i++) {
      const c = makeQuestion({ on: { [id]: true }, level, lang, last, rng });
      assert.equal(c.kind, 'choice');
      assert.ok(!/undefined|NaN/.test(c.prompt), c.prompt);
      assert.equal(c.options.filter(o => o.ok).length, 1, c.prompt);
      assert.ok(c.options.length >= 3 && c.options.length <= 4, c.prompt);
      assert.equal(new Set(c.options.map(o => o.label)).size, c.options.length, c.prompt);
      for (const o of [...c.options, ...(c.stimulus || [])]) assert.ok(o.letter || o.num || o.color || o.shape || hasArt(o.art), c.prompt);
      assert.notEqual(c.prompt, last.prompt);
      last = c;
    }
  }
});

test('topics change every time, and switched-off topics never appear', () => {
  const on = { huruf: true, warna: true, hewan: true };
  let last = {};
  for (let i = 0; i < 300; i++) { const c = makeQuestion({ on, last }); assert.ok(on[c.topic]); assert.notEqual(c.topic, last.topic); last = c; }
});

test('the workshop keeps old progress, and stars are spent only once', () => {
  const p = readShop({ stars: 50 }); // data dari versi sebelum ada bengkel
  assert.equal(purse(p), 50);
  assert.deepEqual(p.look, { goggles: 'pilot', paint: 'red', wings: 'straight', engine: 'propeller' });
  assert.equal(buy(p, 'butterfly'), false, 'too expensive');
  wear(p, 'butterfly');
  assert.equal(p.look.wings, 'straight', 'not owned, so not worn');
  assert.equal(buy(p, 'triangle'), true);
  assert.equal(buy(p, 'triangle'), false, 'already owned');
  assert.deepEqual([purse(p), p.stars, p.look.wings], [20, 50, 'triangle']);
  wear(p, 'straight');
  assert.deepEqual(readShop(JSON.parse(JSON.stringify(p))), p, 'same after saving');
  assert.ok(owns(p, 'triangle') && !owns(p, 'vee'));
  // Data rusak tidak membuat permainan berhenti.
  assert.deepEqual(readShop({ stars: 9, owned: ['x', 'heart', 'heart'], look: { paint: 'heart', goggles: 'heart', engine: 'trail' } }),
    { stars: 9, spent: 0, owned: ['heart'], look: { goggles: 'heart', paint: 'red', wings: 'straight', engine: 'propeller' } });
});

test('every item in the workshop has a name and a picture', () => {
  const { look } = readShop({});
  for (const { id: shelf, items } of SHELVES) for (const { id } of items) {
    assert.equal(itemOf(id).shelf, shelf);
    for (const lang of ['id', 'en']) assert.ok(TEXT[lang].sayItem[id] && TEXT[lang].shelves[shelf], id);
    assert.ok(!/undefined|NaN/.test(itemPicture(shelf, id, { ...look, [shelf]: id })), id);
  }
});

test('both languages have the same texts', () => {
  const keys = t => Object.entries(t).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).map(x => `${k}.${x}`) : [`${k}:${typeof v}`]));
  assert.deepEqual(keys(TEXT.id), keys(TEXT.en));
  for (const key of ['sayPower', 'sayGot', 'powers']) assert.deepEqual(Object.keys(TEXT.id[key]).sort(), [...POWERS].sort());
  for (const world of WORLDS) assert.ok(hasSprite(`shot-${world.id}`) && world.minis.every(k => ENEMIES[k] && hasSprite(k)));
});

test('every sentence has a recording (run: tools/make-voice.py)', () => {
  for (const lang of ['id', 'en']) {
    const file = name => readFileSync(new URL(`../pupfight/voice/${lang}.${name}`, import.meta.url));
    const index = JSON.parse(file('json'));
    assert.deepEqual(pupfightLines(lang).filter(line => !index[line]), []);
    assert.equal(Math.max(...Object.values(index).map(([start, length]) => start + length)), file('bin').length);
    const shared = new Set(voiceLines(lang));
    assert.ok(Object.keys(index).every(line => !shared.has(line)));
  }
});
