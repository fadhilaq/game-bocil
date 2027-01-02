import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LEVELS, WORLDS } from '../jet-bocil/js/levels.js';
import { ENEMIES, RULES, sizeOf } from '../jet-bocil/js/world.js';
import { RULES as PUPFIGHT } from '../pupfight/js/world.js';
import { SHOP } from '../jet-bocil/js/shop.js';
import { BACKUP } from '../jet-bocil/js/backup.js';
import { pack as packPupfight, unpack as unpackPupfight } from '../pupfight/js/backup.js';
import { JETS, PAINTS, WEAPONS } from '../jet-bocil/js/jets.js';
import { JET_PHOTOS } from '../jet-bocil/js/camo.js';
import { UNITS, hasSprite, itemPicture, svg } from '../jet-bocil/js/sprites.js';
import { MACHINES } from '../jet-bocil/js/machines.js';
import { PHOTOS, SKIES, filesOf } from '../jet-bocil/js/terrain.js';
import { TEXT } from '../jet-bocil/js/text.js';
import { WORDS } from '../jet-bocil/js/words.js';
import { POWERS, giveStars, collect, newWorld, revive, step, steer, usePower } from '../shared/js/flight/world.js';
import { TOPICS, makeQuestion } from '../shared/js/flight/quiz.js';
import { jetLines, pupfightLines, voiceLines } from '../tools/voice-lines.mjs';
import { hasArt } from '../shared/js/art.js';

const dice = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const quiet = (level = 0) => Object.assign(newWorld(RULES, { level }), { enemyIn: 1e9, giftIn: 1e9, hazardIn: 1e9, friendIn: 1e9, letterIn: 1e9, minis: [] });
const enemy = (kind, x, y, more) => ({ kind, hp: ENEMIES[kind].hp, max: 9, r: ENEMIES[kind].r, x, y, baseX: x, vx: 0, vy: 0, phase: 0, hit: 0, age: 0, shootIn: 1e9, ...more });
const run = (w, seconds) => { const all = []; for (let t = 0; t < seconds; t += 1 / 60) all.push(...step(w, 1 / 60)); return all; };

function fly(rules, { seed, level, pace = 0, w = 470, move, right = 0.5 }) {
  const rng = dice(seed * 977 + level + 1);
  const world = newWorld(rules, { w, level, pace, word: rules.levelAt(level).type === 'rescue' ? '' : 'RADAR', from: 3 });
  const seen = { gift: 0, tired: 0, bonus: 0, launch: 0 };
  while (world.phase !== 'won' && world.t < 600) {
    move(world, rng);
    for (const e of step(world, 1 / 60, rng)) {
      if (e.type in seen) seen[e.type] += 1;
      if (e.type === 'gift') rng() < right ? collect(world, e.power) : giveStars(world, 3);
      if (e.type === 'tired') revive(world, rng() < right);
    }
    if (rng() < 0.01) POWERS.forEach(p => usePower(world, p));
  }
  return { world, seen };
}
const wild = (world, rng) => { if (rng() < 0.02) steer(world, rng() * world.w, 300 + rng() * 420); };

test('every level can be finished with wild steering, wrong answers, or without steering at all', () => {
  for (let level = 0; level < LEVELS.COUNT; level++) for (const pace of [0, 1]) for (const w of [260, 560]) for (const move of [wild, () => {}]) for (const seed of [1, 2]) {
    const { world } = fly(RULES, { seed, level, pace, w, move, right: 0 });
    assert.equal(world.phase, 'won', `level ${level + 1}, pace ${pace}, width ${w}`);
    assert.ok(world.t < 300, `level ${level + 1} took ${Math.round(world.t)} seconds`);
  }
});

test('questions are clearly rarer than in Pupfight, and quicker', () => {
  const count = rules => { let n = 0; for (let level = 0; level < 20; level++) for (let seed = 1; seed <= 4; seed++) { const { seen } = fly(rules, { seed, level, move: wild }); n += seen.gift + seen.tired; } return n / 80; };
  const [jet, pup] = [count(RULES), count(PUPFIGHT)];
  assert.ok(jet < pup * 0.7, `${jet} against ${pup} questions per level`);
  for (const { id } of TOPICS) for (let i = 0; i < 200; i++) {
    const c = makeQuestion({ on: { [id]: true }, level: 1, most: 3 });
    assert.ok(c.options.length <= 3 && c.options.filter(o => o.ok).length === 1, c.prompt);
  }
});

test('missiles find enemies that are not straight ahead, and big machines give a power-up without a question', () => {
  const w = quiet();
  w.fireIn = 1e9;
  w.enemies.push(enemy('fighter', w.player.x + 130, 260));
  w.missileIn = 0;
  const events = run(w, 3);
  assert.ok(events.some(e => e.type === 'launch') && events.some(e => e.type === 'pop' && e.model === 'fighter'));
  const big = quiet();
  big.enemies.push(enemy('gunship', big.player.x, 190, { mini: true, hp: 1, max: 30 }));
  const won = run(big, 12).map(e => e.type);
  assert.ok(won.includes('pop') && won.includes('bonus') && !won.includes('gift'));
  assert.equal(Object.values(big.bag).reduce((a, b) => a + b), 1);
});

test('tanks and ships are far below, so the jet never bumps into them', () => {
  for (const [kind, type] of [['tank', undefined], ['ship', undefined], ['fighter', 'bump']]) {
    const w = quiet();
    w.player.safe = 0;
    w.fireIn = w.missileIn = 1e9;
    w.enemies.push(enemy(kind, w.player.x, w.player.y));
    assert.equal(step(w, 1 / 60).find(e => e.type === 'bump')?.type, type, kind);
  }
});

test('each boss fights in its own way, and the one on the ground cannot be bumped into', () => {
  const fight = world => {
    const w = quiet(world * 5 + 4);
    Object.assign(w, { got: w.goal, fireIn: 1e9, missileIn: 1e9 });
    w.player.safe = 1e9;
    run(w, 30);
    return w;
  };
  for (const world of [0, 1, 2, 3]) assert.equal(fight(world).enemies.filter(e => e.kind === 'boss').length, 1);
  const touch = world => { const w = quiet(world * 5 + 4); w.player.safe = 0; w.fireIn = w.missileIn = 1e9; w.enemies.push({ kind: 'boss', hp: 99, max: 99, r: 84, x: w.player.x, y: w.player.y, vx: 0, vy: 0, hit: 0, age: 0, shootIn: 1e9, turn: 0 }); return step(w, 1 / 60).some(e => e.type === 'bump'); };
  assert.deepEqual([0, 1, 2, 3].map(touch), [true, false, false, true]);
});

test('every painted ground belongs to a place and is small enough for a phone', () => {
  for (const place of Object.keys(PHOTOS)) {
    assert.ok(SKIES[place], place);
    for (const file of filesOf(place)) assert.ok(readFileSync(new URL(`../jet-bocil/img/${file}.webp`, import.meta.url)).length < 300000, file);
  }
});

test('someone who finished the first five levels goes on to the second world', () => {
  const { done } = BACKUP.readProgress({ done: { '1-1': 2, '1-2': 1, '1-3': 1, '1-4': 1, '1-5': 3 } });
  assert.equal(Object.keys(done).length, 5);
  assert.equal(LEVELS.nextLevel(done), 5);
  assert.ok(LEVELS.isOpen(5, done) && !LEVELS.isOpen(6, done));
});

test('the jet still shoots during a rescue, and Pupfight still does not', () => {
  const rescue = LEVELS.levelAt(2);
  assert.equal(rescue.type, 'rescue');
  const w = quiet(2);
  run(w, 1);
  assert.ok(w.bones.length > 0);
  const p = newWorld(PUPFIGHT, { level: 2 });
  for (let i = 0; i < 300; i++) step(p, 1 / 60, dice(i + 1));
  assert.equal(p.bones.length + p.enemies.length + p.missiles.length, 0);
});

test('four worlds of five levels with their own boss, and every machine, place and word has its picture and texts', () => {
  assert.equal(LEVELS.COUNT, 20);
  assert.equal(new Set(WORLDS.map(w => w.boss)).size, 4);
  assert.equal(new Set(Array.from({ length: 20 }, (_, i) => LEVELS.levelAt(i).place)).size, 20);
  for (let i = 0; i < 20; i++) {
    const level = LEVELS.levelAt(i);
    assert.ok(SKIES[level.place], level.place);
    for (const kind of [...level.enemies, ...level.miniKinds, ...level.hazards]) assert.ok(hasSprite(kind), kind);
    for (const kind of level.miniKinds) assert.ok(ENEMIES[kind].big, kind);
    for (const lang of ['id', 'en']) {
      const tx = TEXT[lang];
      assert.ok(tx.kinds[level.type] && tx.sayWon[level.type] && (level.type === 'boss' ? tx.sayBoss : level.type === 'fly' ? tx.sayWorld : tx.sayMission)[level.place], level.label);
    }
  }
  for (const { boss, icon } of WORLDS) {
    assert.ok(hasSprite(boss) && hasSprite(icon) && ENEMIES[boss], boss);
    if (ENEMIES[boss].plan?.includes('crew')) assert.ok(ENEMIES[ENEMIES[boss].crew], boss);
  }
  assert.ok(hasSprite('friend-capsule'));
  for (const name of Object.keys(MACHINES)) assert.ok(!/undefined|NaN/.test(svg(name)), name);
  for (const lang of ['id', 'en']) for (const [word, picture] of WORDS[lang]) assert.ok(/^[A-Z]{5}$/.test(word) && (hasArt(picture) || hasSprite(picture)), word);
});

test('everything in the hangar can be drawn and has a name', () => {
  const { look } = SHOP.readShop({});
  const drawn = { jet: JETS, paint: PAINTS, weapon: WEAPONS };
  for (const { id: shelf, items } of SHOP.SHELVES) for (const { id } of items) {
    assert.ok(drawn[shelf][id], id);
    assert.ok(!/undefined|NaN/.test(itemPicture(shelf, id, { ...look, [shelf]: id })), id);
    for (const lang of ['id', 'en']) assert.ok(TEXT[lang].sayItem[id] && TEXT[lang].shelves[shelf], id);
  }
});

test('Jet Bocil and Pupfight never read each other\'s save file', async () => {
  const mine = BACKUP.readProgress({ stars: 80, spent: 25, done: { '1-1': 1, '2-1': 4, '5-1': 4 }, owned: ['eagle'], look: { jet: 'eagle' } });
  assert.deepEqual([mine.done, mine.look], [{ '1-1': 1, '2-1': 4 }, { jet: 'eagle', paint: 'steel', weapon: 'gold' }]);
  const file = await BACKUP.pack(mine);
  assert.deepEqual((await BACKUP.unpack(file)).progress, mine);
  assert.equal(await unpackPupfight(file), null);
  assert.equal(await BACKUP.unpack(await packPupfight({ stars: 5 })), null);
});

test('both languages have the same texts', () => {
  const keys = t => Object.entries(t).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).map(x => `${k}.${x}`) : [`${k}:${typeof v}`]));
  assert.deepEqual(keys(TEXT.id).sort(), keys(TEXT.en).sort());
  for (const key of ['sayPower', 'sayGot', 'powers']) assert.deepEqual(Object.keys(TEXT.id[key]).sort(), [...POWERS].sort());
});

test('every sentence has a recording (run: tools/make-voice.py)', () => {
  assert.ok(existsSync(new URL('../jet-bocil/voice/LICENSE.txt', import.meta.url)));
  for (const lang of ['id', 'en']) {
    const file = name => readFileSync(new URL(`../jet-bocil/voice/${lang}.${name}`, import.meta.url));
    const index = JSON.parse(file('json'));
    assert.deepEqual(jetLines(lang).filter(line => !index[line]), []);
    assert.equal(Math.max(...Object.values(index).map(([start, length]) => start + length)), file('bin').length);
    const others = new Set([...voiceLines(lang), ...pupfightLines(lang)]);
    assert.ok(Object.keys(index).every(line => !others.has(line)));
  }
});

test('gambar jadi untuk mesin dan jet ada, kecil, dan punya gambar cadangan', () => {
  for (const [names, drawn] of [[Object.keys(UNITS), MACHINES], [Object.keys(JET_PHOTOS), JETS]]) {
    for (const name of names) {
      const file = readFileSync(new URL(`../jet-bocil/img/units/${name}.webp`, import.meta.url));
      assert.equal(file.toString('latin1', 8, 12), 'WEBP', name);
      assert.ok(file.length < 150_000, `${name} terlalu besar`);
      assert.ok(drawn[name], `${name} tanpa gambar cadangan`);
    }
  }
});

test('kapal dan tank tetap di jalurnya, di semua lebar layar', () => {
  for (const w of [290, 400, 640, 1100]) {
    for (let i = 0; i < 20; i++) {
      const { lane } = LEVELS.levelAt(i);
      if (!lane) continue;
      const world = newWorld(RULES, { level: i, w });
      const [from, to] = lane(w);
      for (let t = 0; t < 3000; t++) {
        world.player.safe = 9;
        world.enemyIn = Math.min(world.enemyIn, 0.3);
        if (t === 600) world.got = world.goal * 0.8;
        step(world, 1 / 30);
        for (const e of world.enemies) if (ENEMIES[e.kind].move === 'ground') assert.ok(e.x - e.r >= from - 1 && e.x + e.r <= to + 1, `${e.kind} ${i} ${w}: ${e.x}`);
      }
    }
  }
});

test('hanya raja yang berukuran penuh', () => {
  assert.equal(sizeOf('boss'), 1);
  for (const { boss, stages } of WORLDS) {
    assert.equal(sizeOf(boss), 1);
    for (const { enemies, minis } of Object.values(stages)) for (const kind of [...enemies, ...minis]) assert.ok(sizeOf(kind) < 0.9, kind);
  }
});
