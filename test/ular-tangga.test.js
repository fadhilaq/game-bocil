import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, SIZES, GAP, lineDistance, makeBoard, jumpAt, cellAt, coordOf, cellAfterChallenge, cellAfterRoll } from '../ular-tangga/js/board.js';
import { readFileSync } from 'node:fs';
import { voiceLines } from '../tools/voice-lines.mjs';
import { buildSw } from '../tools/build-sw.mjs';
import { newRecords, profileOf, levelFor, recordAnswer, dueReview, reportOf, finishGame, ranking } from '../ular-tangga/js/records.js';
import { ADULT_KINDS, makeAdultChallenge } from '../ular-tangga/js/adult.js';
import { emptyBank, fieldsOf, readBank } from '../ular-tangga/js/bank.js';
import { inflate } from '../ular-tangga/js/xlsx.js';
import { deflateRawSync } from 'node:zlib';
import { TEXT } from '../ular-tangga/js/text.js';
import { SKILLS, STICKERS, DEFAULT_FAMILY, makeChallenge, nextSkill, pictureOf } from '../shared/js/challenges.js';
import { hasArt } from '../shared/js/art.js';

const bank = readBank(readFileSync(new URL('../ular-tangga/questions/bank-soal.xlsx', import.meta.url)));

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
        const c = makeChallenge(id, level, { lang, family: i % 2 ? family : DEFAULT_FAMILY, bank: i % 5 ? bank.anak : [] });
        assert.ok(c.prompt && !c.prompt.includes('undefined'));
        assert.ok(c.options.every(o => typeof o.label === 'string' && o.label));
        for (const o of [...c.options, ...(c.stimulus || []), ...(c.picture ? [c.picture] : [])]) if (o.art) assert.ok(hasArt(o.art), o.art);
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
  for (const kind of [...ADULT_KINDS, 'bank']) for (const lang of ['id', 'en']) for (const level of [0, 1, 2]) for (let i = 0; i < 300; i++) {
    const c = makeAdultChallenge(level, { kind, lang, bank });
    assert.ok(c.prompt && !/undefined|NaN/.test(c.prompt), c.prompt);
    assert.equal(new Set(c.options.map(o => o.text)).size, 4, c.prompt);
    const right = c.options.filter(o => o.ok);
    assert.equal(right.length, 1);
    if (kind === 'bank') continue;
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

test('the question bank has no skipped rows and no repeats', () => {
  assert.deepEqual(bank.problems, []);
  assert.deepEqual(fieldsOf(bank), ['Radiologi', 'Urologi', 'Bedah umum', 'Kedokteran umum']);
  for (const list of [bank.anak, bank.dewasa, bank.medis]) for (const lang of [0, 1]) {
    const asks = list.map(q => q.ask[lang] + (q.answers?.[0][lang] ?? ''));
    assert.deepEqual(asks.filter((a, i) => asks.indexOf(a) !== i), []);
  }
  for (const q of bank.anak) for (const text of [q.right, q.picture, ...q.wrong].filter(Boolean)) assert.ok(!pictureOf(text, 'id').text, `no picture: ${text}`);
});

test('medical players get questions from their own field, without quick repeats', () => {
  for (const [field, level] of [['Radiologi', 0], ['Urologi', 1], ['*', 0], ['*', 2]]) {
    const pool = bank.medis.filter(q => (field === '*' || q.field === field) && [level, level + 1].includes(q.level)).map(q => q.ask[0]);
    const asked = [];
    for (let i = 0; i < pool.length; i++) {
      const c = makeAdultChallenge(level, { field, bank, asked });
      assert.ok(c.medical && pool.includes(c.prompt) && !asked.includes(c.prompt));
      asked.push(c.prompt);
    }
    assert.equal(makeAdultChallenge(level, { field, bank, asked }).prompt, asked[0]);
  }
  assert.ok(!makeAdultChallenge(0, { field: 'Radiologi', bank: emptyBank() }).medical);
});

// Membuat file .xlsx kecil dengan teks langsung di dalam sel.
function tinyXlsx(sheets) {
  const names = Object.keys(sheets);
  const safe = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const files = {
    'xl/workbook.xml': `<workbook><sheets>${names.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="r${i}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships>${names.map((_, i) => `<Relationship Id="r${i}" Target="worksheets/s${i}.xml"/>`).join('')}</Relationships>`,
    ...Object.fromEntries(names.map((n, i) => [`xl/worksheets/s${i}.xml`, `<worksheet><sheetData>${sheets[n].map((row, y) => `<row r="${y + 1}">${row.map((v, x) => (typeof v === 'number' ? `<c r="${String.fromCharCode(65 + x)}${y + 1}"><v>${v}</v></c>` : `<c r="${String.fromCharCode(65 + x)}${y + 1}" t="inlineStr"><is><t>${safe(v)}</t></is></c>`)).join('')}</row>`).join('')}</sheetData></worksheet>`])),
  };
  const [local, central] = [[], []];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const [raw, title] = [Buffer.from(text), Buffer.from(name)];
    const data = deflateRawSync(raw);
    const head = Buffer.alloc(30); head.writeUInt32LE(0x04034b50); head.writeUInt16LE(title.length, 26);
    const entry = Buffer.alloc(46); entry.writeUInt32LE(0x02014b50); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt32LE(raw.length, 24); entry.writeUInt16LE(title.length, 28); entry.writeUInt32LE(at, 42);
    local.push(head, title, data); central.push(entry, title);
    at += 30 + title.length + data.length;
  }
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(at, 16);
  return Buffer.concat([...local, ...central, end]);
}

test('wrong rows in an edited file are skipped and explained', () => {
  const made = readBank(tinyXlsx({
    Anak: [['aktif', 'jenis', 'tingkat', 'soal', 'gambar', 'benar', 'salah 1', 'salah 2'], ['', 'Sehari-hari', 'mudah', 'Mana pizza?', '', '🍕', 'merah', 3], ['', 'Entah', 'Mudah', 'Apa?', '', 'apel'], ['tidak', '', '', 'x'], [], ['', 'Hewan', 'Mudah', 'Mana?', '', 'kucing', 'Kucing']],
    Medis: [['Soal', 'bidang', 'tingkat', 'benar', 'salah 1', 'salah 2', 'salah 3'], ['A < B & C?', 'Pediatri', 'Hard', 1, 2, 3, 4.5], ['B?', 'Pediatri', 'Susah', 1, 2, 3, 4], ['C?', 'Pediatri', 'Sulit', 1, 2, 3]],
  }));
  assert.deepEqual(made.problems, [{ sheet: 'Anak', row: 3, why: 'jenis' }, { sheet: 'Anak', row: 6, why: 'sama' }, { sheet: 'Dewasa', why: 'lembar' }, { sheet: 'Medis', row: 3, why: 'tingkat' }, { sheet: 'Medis', row: 4, why: 'salah' }]);
  assert.deepEqual(made.medis, [{ level: 2, ask: ['A < B & C?', 'A < B & C?'], field: 'Pediatri', answers: [['1', '1'], ['2', '2'], ['3', '3'], ['4.5', '4.5']] }]);
  const [pizza] = made.anak;
  const c = Array.from({ length: 5 }, () => makeChallenge('umum', 0, { bank: [pizza] }))[0];
  assert.equal(c.options.find(o => o.ok).text, '🍕');
  assert.ok(c.options.some(o => o.color) && c.options.some(o => o.num === 3));
  for (const lang of ['id', 'en']) for (const p of made.problems) assert.ok(!TEXT[lang].problem(p).includes('undefined'));
  assert.throws(() => readBank(tinyXlsx({ Lain: [['a']] })));
  assert.throws(() => readBank(Buffer.from('bukan excel')));
});

test('inflate reads every kind of compressed block', () => {
  for (const level of [0, 1, 9]) for (const text of ['', 'a', 'soal '.repeat(9000), Array.from({ length: 40000 }, (_, i) => String.fromCharCode(32 + i * i % 91)).join('')]) assert.equal(Buffer.from(inflate(deflateRawSync(text, { level }), text.length)).toString(), text);
});

test('levels follow the child, and start again when a parent changes them', () => {
  const child = profileOf(newRecords(), { name: 'Adik', token: 'panda' });
  const answer = (result, options) => recordAnswer(child, 'warna', 0, result, options);
  answer('first'); answer('first'); answer('first', { extra: true });
  assert.equal(levelFor(child, 'warna', 0), 0);
  answer('first');
  assert.equal(levelFor(child, 'warna', 0), 1);
  answer('wrong'); answer('first'); answer('wrong');
  assert.equal(levelFor(child, 'warna', 0), 1);
  answer('wrong');
  assert.equal(levelFor(child, 'warna', 0), 0);
  for (let i = 0; i < 20; i++) answer('first');
  assert.equal(levelFor(child, 'warna', 0), 2);
  assert.equal(levelFor(child, 'warna', 1), 1);
  assert.deepEqual(reportOf(child).find(r => r.id === 'warna').state, 'strong');
});

test('a missed topic comes back on the third question after it', () => {
  const child = profileOf(newRecords(), { name: 'Adik', token: 'panda' });
  const skills = Object.fromEntries(SKILLS.map(s => [s.id, { on: true, level: 0 }]));
  recordAnswer(child, 'warna', 0, 'wrong');
  assert.deepEqual([1, 2, 3, 4].map(() => dueReview(child, skills)), [null, null, 'warna', null]);
  recordAnswer(child, 'warna', 0, 'wrong');
  skills.warna.on = false;
  assert.deepEqual([1, 2, 3].map(() => dueReview(child, skills)), [null, null, null]);
});

test('every child gets a sticker and results are ranked', () => {
  const records = newRecords();
  const players = [{ name: 'Adik', token: 'panda' }, { name: 'Ibu', token: 'frog', adult: true }];
  for (let i = 0; i < STICKERS.length + 2; i++) assert.equal(finishGame(records, { players, winner: i % 3 ? 1 : 0, size: 5, at: i }).length, 1);
  const [ibu, adik] = ranking(records);
  assert.equal(ibu.name, 'Ibu');
  assert.equal(ibu.wins + adik.wins, STICKERS.length + 2);
  assert.equal(Object.keys(adik.stickers).length, STICKERS.length);
  assert.deepEqual(ibu.stickers, {});
  assert.equal(records.history.length, 30);
  finishGame(records, { players: [{ name: 'Kiddo', token: 'panda' }], winner: 0, team: true, size: 5, at: 99 });
  assert.equal(Object.keys(records.players).length, 2, 'default names are the same player in both languages');
  assert.equal(profileOf(records, players[0]).teamWins, 1);
});

test('every fixed sentence has a recording (run: tools/make-voice.py)', () => {
  for (const lang of ['id', 'en']) {
    const file = name => readFileSync(new URL(`../ular-tangga/voice/${lang}.${name}`, import.meta.url));
    const index = JSON.parse(file('json'));
    assert.deepEqual(voiceLines(lang).filter(line => !index[line]), []);
    assert.equal(Math.max(...Object.values(index).map(([start, length]) => start + length)), file('bin').length);
  }
});

test('sw.js lists the current files (run: node tools/build-sw.mjs)', () => {
  assert.equal(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), buildSw());
});

test('every module a game imports is in the offline list', () => {
  const files = JSON.parse(buildSw().match(/^const FILES = (.*);$/m)[1]);
  for (const path of Object.keys(files).filter(f => f.endsWith('.js'))) {
    for (const [, target] of readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').matchAll(/^import .*from '(\.[^']+)';/gm)) {
      const full = new URL(target, `http://x/${path}`).pathname.slice(1);
      assert.ok(files[full], `${path} needs ${full}`);
    }
  }
});
