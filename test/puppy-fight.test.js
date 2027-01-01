import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENEMIES, H, HEARTS, POWERS, newWorld, step, steer, resize, givePower, giveStars, revive } from '../puppy-fight/js/world.js';
import { TOPICS, makeQuestion } from '../puppy-fight/js/quiz.js';
import { TEXT } from '../puppy-fight/js/text.js';
import { puppyLines, voiceLines } from '../tools/voice-lines.mjs';
import { hasArt } from '../shared/js/art.js';

// Angka acak yang selalu sama, supaya hasil uji tidak berubah-ubah.
const dice = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const enemy = (kind, x, y) => ({ kind, hp: ENEMIES[kind].hp, r: ENEMIES[kind].r, x, y, baseX: x, vx: 0, vy: 0, phase: 0, hit: 0, age: 0 });
const quiet = () => Object.assign(newWorld(), { enemyIn: 1e9, giftIn: 1e9 });
const run = (w, seconds) => { const all = []; for (let t = 0; t < seconds; t += 1 / 60) all.push(...step(w, 1 / 60)); return all; };

// Memainkan satu penerbangan. right = peluang menjawab benar; move menggerakkan pesawat.
function fly({ seed, pace = 0, sky = 0, w = 300, right = 0.6, move }) {
  const rng = dice(seed);
  const world = newWorld({ w, pace, sky });
  let quizzes = 0;
  while (world.phase !== 'won' && world.t < 900) {
    move(world, rng);
    for (const e of step(world, 1 / 60, rng)) {
      if (e.type === 'gift') { quizzes++; rng() < right ? givePower(world, e.power) : giveStars(world, 3); }
      if (e.type === 'tired') { quizzes++; revive(world, rng() < right); }
    }
  }
  return { world, quizzes };
}

test('every flight can be finished, even with wild steering and only wrong answers', () => {
  const wild = (world, rng) => { if (rng() < 0.02) steer(world, rng() * world.w, 200 + rng() * 400); };
  for (const pace of [0, 1]) for (const sky of [0, 1, 2]) for (const w of [250, 420, 560]) for (let seed = 1; seed <= 4; seed++) {
    const { world, quizzes } = fly({ seed: seed * 977, pace, sky, w, right: 0, move: wild });
    assert.equal(world.phase, 'won', `pace ${pace}, sky ${sky}, width ${w}`);
    assert.ok(world.t < 420, `took ${Math.round(world.t)} seconds`);
    assert.ok(quizzes >= 1);
  }
});

test('a flight is finished even when the plane is never moved', () => {
  for (let seed = 1; seed <= 6; seed++) assert.equal(fly({ seed: seed * 31, w: 330, move() {} }).world.phase, 'won');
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
  givePower(w, 'shield');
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

test('gifts give what they promise, and the heart only appears when it is needed', () => {
  const w = quiet();
  for (const p of POWERS) { w.player.hearts = 1; givePower(w, p); assert.ok(p === 'heart' ? w.player.hearts === HEARTS : w.powers[p] > 0); }
  for (let seed = 1; seed < 60; seed++) {
    const v = newWorld();
    v.giftIn = 0;
    step(v, 1 / 60, dice(seed * 7919));
    assert.notEqual(v.gifts[0].power, 'heart');
  }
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

test('both languages have the same texts', () => {
  const keys = t => Object.entries(t).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).map(x => `${k}.${x}`) : [`${k}:${typeof v}`]));
  assert.deepEqual(keys(TEXT.id), keys(TEXT.en));
  assert.deepEqual(Object.keys(TEXT.id.sayPower), POWERS);
});

test('every sentence has a recording (run: tools/make-voice.py)', () => {
  for (const lang of ['id', 'en']) {
    const file = name => readFileSync(new URL(`../puppy-fight/voice/${lang}.${name}`, import.meta.url));
    const index = JSON.parse(file('json'));
    assert.deepEqual(puppyLines(lang).filter(line => !index[line]), []);
    assert.equal(Math.max(...Object.values(index).map(([start, length]) => start + length)), file('bin').length);
    const shared = new Set(voiceLines(lang));
    assert.ok(Object.keys(index).every(line => !shared.has(line)));
  }
});
