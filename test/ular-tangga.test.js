import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, SIZES, GAP, lineDistance, makeBoard, jumpAt, cellAt, coordOf, cellAfterChallenge, cellAfterRoll } from '../ular-tangga/js/board.js';
import { ADULT_KINDS, makeAdultChallenge } from '../ular-tangga/js/adult.js';
import { TEXT } from '../ular-tangga/js/text.js';
import { SKILLS, DEFAULT_FAMILY, makeChallenge, nextSkill } from '../ular-tangga/js/challenges.js';
import { hasArt } from '../ular-tangga/js/art.js';

test('boards number back and forth', () => {
  for (const size of SIZES) for (let n = 1; n <= size * size; n++) assert.equal(cellAt(size, coordOf(size, n)), n);
});

test('boards have exactly the chosen ladders and snakes, and none of them touch', () => {
  for (const size of SIZES) {
    const { max } = BOARDS[size];
    for (const [ladders, snakes] of [[undefined, undefined], [0, 0], [max, 0], [0, max], [max, max]]) {
      for (let i = 0; i < 40; i++) {
        const board = makeBoard(size, { ladders, snakes });
        assert.equal(board.ladders.length, ladders ?? BOARDS[size].ladders);
        assert.equal(board.snakes.length, snakes ?? BOARDS[size].snakes);
        assert.ok(board.ladders.every(j => j.to > j.from));
        assert.ok(board.snakes.every(j => j.to < j.from));
        const jumps = [...board.ladders, ...board.snakes];
        const ends = jumps.flatMap(j => [j.from, j.to]);
        assert.equal(new Set(ends).size, ends.length);
        assert.ok(!ends.includes(1) && !ends.includes(board.last));
        const lines = jumps.map(j => [coordOf(size, j.from), coordOf(size, j.to)]);
        lines.forEach((a, n) => lines.slice(n + 1).forEach(b => assert.ok(lineDistance(a, b) >= GAP)));
      }
    }
  }
});

test('ladder: fail goes back down; snake: success goes back up', () => {
  const board = makeBoard(5);
  const ladder = jumpAt(board, board.ladders[0].from);
  const snake = jumpAt(board, board.snakes[0].from);
  assert.equal(cellAfterChallenge(ladder, true), ladder.to);
  assert.equal(cellAfterChallenge(ladder, false), ladder.from);
  assert.equal(cellAfterChallenge(snake, true), snake.from);
  assert.equal(cellAfterChallenge(snake, false), snake.to);
  assert.equal(cellAfterRoll(board, 23, 6), 25);
});

test('every challenge at every level is solvable and has pictures', () => {
  const family = DEFAULT_FAMILY.map((m, i) => ({ ...m, name: i % 2 ? 'Sari' : '' }));
  for (const { id, art, about } of SKILLS) {
    assert.ok(hasArt(art) && about.length === 3);
    for (const lang of ['id', 'en']) for (const level of [0, 1, 2]) {
      for (let i = 0; i < 300; i++) {
        const c = makeChallenge(id, level, { lang, family: i % 2 ? family : DEFAULT_FAMILY });
        assert.ok(c.prompt && !c.prompt.includes('undefined'));
        assert.ok(c.options.every(o => typeof o.label === 'string' && o.label));
        for (const o of [...c.options, ...(c.stimulus || []), c]) if (o.art) assert.ok(hasArt(o.art), o.art);
        if (c.kind === 'choice') {
          assert.ok(c.options.length >= 2);
          assert.equal(c.options.filter(o => o.ok).length, 1);
          assert.equal(new Set(c.options.map(o => o.label)).size, c.options.length);
        }
        if (c.kind === 'order') {
          assert.deepEqual(c.options.map(o => o.rank).sort(), c.options.map((_, n) => n));
          assert.ok(c.options.some((o, n) => o.rank !== n));
        }
      }
    }
  }
});

test('only skills that are switched on are used, without repeats when possible', () => {
  const skills = Object.fromEntries(SKILLS.map(s => [s.id, { on: ['warna', 'angka'].includes(s.id), level: 0 }]));
  for (let i = 0; i < 50; i++) assert.equal(nextSkill(skills, 'warna'), 'angka');
  skills.angka.on = false;
  assert.equal(nextSkill(skills, 'warna'), 'warna');
});

test('adult questions have four different answers, one of them right', () => {
  for (const kind of ADULT_KINDS) for (const lang of ['id', 'en']) for (const level of [0, 1, 2]) for (let i = 0; i < 300; i++) {
    const c = makeAdultChallenge(level, { kind, lang });
    assert.ok(c.prompt && !/undefined|NaN|-\d/.test(c.prompt), c.prompt);
    assert.equal(new Set(c.options.map(o => o.text)).size, 4, c.prompt);
    const right = c.options.filter(o => o.ok);
    assert.equal(right.length, 1);
    if (kind === 'fact') continue;
    assert.ok(c.options.every(o => /^\d+$/.test(o.text)), c.prompt);
    const answer = right[0].text;
    const js = text => Function(`return ${text.replaceAll('×', '*').replaceAll('−', '-')}`)();
    if (kind === 'multiply') assert.equal(js(c.prompt.split('=')[0]), +answer);
    if (kind === 'percent') { const [a, b] = c.prompt.match(/\d+/g); assert.equal(a * b / 100, +answer); }
    if (kind === 'solve') {
      const holds = x => { const [l, r] = c.prompt.split('   ')[1].replaceAll('?', x).split('='); return js(l) === js(r); };
      assert.deepEqual(c.options.filter(o => holds(o.text)), right, c.prompt);
    }
  }
});

test('both languages have the same texts', () => {
  const shape = o => Object.entries(o).map(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? [k, shape(v)] : [k, typeof v])).sort();
  assert.deepEqual(shape(TEXT.en), shape(TEXT.id));
});
