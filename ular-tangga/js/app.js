import { BOARDS, SIZES, makeBoard, coordOf, jumpAt, cellAfterRoll, cellAfterChallenge } from './board.js';
import { LEVELS, SKILLS, ROLES, STICKERS, NUMBER_WORDS, inLang, DEFAULT_FAMILY, makeChallenge, nextSkill } from './challenges.js';
import { art } from './art.js';
import { token, portrait } from './avatars.js';
import { ICONS, MASCOT, CORNERS } from './icons.js';
import { makeAdultChallenge } from './adult.js';
import { emptyBank, readBank, fieldsOf } from './bank.js';
import { TEXT } from './text.js';
import { newRecords, profileOf, levelFor, recordAnswer, dueReview, finishGame, profileKey } from './records.js';
import { esc, recordsHtml } from './recordsView.js';
import { watchUpdates, keepData } from '../../pwa.js';
import { speak, speakAndWait, setSound, setMusic, setLang, setVoice, sfx, hasVoice } from './sound.js';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const TOKENS = ['cat-face', 'rabbit-face', 'panda', 'tiger-face', 'dog-face', 'frog'];
const TINTS = ['#fff9e6', '#ffe79b', '#cbe8f6', '#fdd1d6'];
const SETTINGS_KEY = 'ular-tangga:settings';
const GAME_KEY = 'ular-tangga:game';
const RECORDS_KEY = 'ular-tangga:records';
const BANK_KEY = 'ular-tangga:bank'; // bank soal yang dicoba di perangkat ini saja
const BANK_FILE = 'questions/bank-soal.xlsx';

// ---------- Penyimpanan (hanya di browser ini) ----------
const load = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

const saved = load(SETTINGS_KEY) || {};
const jumpCount = (size, kind) => {
  const n = saved.jumps?.[size]?.[kind];
  return Number.isInteger(n) ? Math.min(BOARDS[size].max, Math.max(0, n)) : BOARDS[size][kind];
};
const oldLevels = new Set(Object.values(saved.skills || {}).map(s => s.level)); // jenis soal baru mengikuti tingkat yang sudah dipilih
const settings = {
  lang: TEXT[saved.lang] ? saved.lang : 'id',
  sound: saved.sound ?? true,
  voice: saved.voice ?? 1, // 1 = rekaman, 0 = suara perangkat
  music: saved.music ?? true,
  seconds: saved.seconds ?? 7, // batas waktu orang dewasa
  medSeconds: saved.medSeconds ?? 15, // soal medis lebih panjang
  tries: saved.tries ?? 2,
  mode: saved.mode === 'team' ? 'team' : 'race',
  auto: saved.auto ?? 1, // 1 = tingkat soal mengikuti kemampuan setiap anak
  quiz: saved.quiz ?? 1, // 1 = ada pertanyaan setiap selesai melangkah
  bonus: saved.bonus ?? 1, // paling banyak lempar lagi dalam satu giliran
  jumps: Object.fromEntries(SIZES.map(s => [s, { ladders: jumpCount(s, 'ladders'), snakes: jumpCount(s, 'snakes') }])),
  size: SIZES.includes(saved.size) ? saved.size : 5,
  players: saved.players?.length ? saved.players : [{ name: 'Adik', token: 'cat-face' }, { name: 'Ibu', token: 'rabbit-face' }],
  skills: Object.fromEntries(SKILLS.map(s => [s.id, { on: true, level: oldLevels.size === 1 ? [...oldLevels][0] : 0, ...saved.skills?.[s.id] }])),
  family: DEFAULT_FAMILY.map(m => ({ ...m, ...saved.family?.find(f => f.id === m.id) })),
};
let tx = TEXT[settings.lang];
const saveSettings = () => save(SETTINGS_KEY, settings);

let game = load(GAME_KEY); // { size, ladders, snakes, players: [{ name, token, cell }], turn, bonus, dice: [..], winner }
// Dalam mode tim, players berisi [pion tim, monyet] dan team = { members: [...], at: giliran siapa }.
const records = { ...newRecords(), ...load(RECORDS_KEY) };
const saveRecords = () => save(RECORDS_KEY, records);
let board;
let preview; // papan yang terlihat sebelum permainan dimulai
let busy = false;
let lastSkill = '';
let asked = []; // soal yang baru saja keluar
let ownBank = load(BANK_KEY);
let bank = ownBank || emptyBank();

// ---------- Papan ----------
const centre = cell => { const [c, r] = coordOf(board.size, cell); return [c * 100 + 50, (board.size - 1 - r) * 100 + 50]; };

function snakePath({ from, to }) {
  const [x1, y1] = centre(from);
  const [x2, y2] = centre(to);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [-(y2 - y1) / length, (x2 - x1) / length];
  const waves = Math.max(1, Math.round(length / 170));
  return Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const swing = Math.sin(t * Math.PI * 2 * waves) * 17 * Math.sin(Math.PI * t) ** 0.5;
    return [x1 + (x2 - x1) * t + nx * swing, y1 + (y2 - y1) * t + ny * swing];
  });
}

// [badan, garis, corak, perut]
const SNAKES = [['#9a72d6', '#4b2f7c', '#e9c9a0', '#c3a4ee'], ['#48b8a6', '#1d5f59', '#a9dc7a', '#8fdccb'], ['#f59d3d', '#8f4a17', '#fbd06a', '#fcc684'], ['#e872b4', '#8a2f64', '#fbc3dc', '#f7a9d2'], ['#58bd7b', '#22623e', '#e2ef9a', '#9fdfae'], ['#f0703f', '#8a3216', '#fbb556', '#f9a37c']];

function drawSnake(jump, i) {
  const [base, dark, dots, light] = SNAKES[i % SNAKES.length];
  const pts = snakePath(jump);
  const normal = n => {
    const a = pts[Math.max(0, n - 1)];
    const b = pts[Math.min(40, n + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  };
  const width = n => (n < 4 ? 14 : 15 * (1 - (n / 40) ** 2.5) + 2.5);
  const line = list => list.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  const at = (n, k) => { const [nx, ny] = normal(n); return [pts[n][0] + nx * width(n) * k, pts[n][1] + ny * width(n) * k]; };
  const all = pts.map((_, n) => n);
  const body = `M${line([...all.map(n => at(n, 1)), ...all.map(n => at(n, -1)).reverse()])}Z`;
  const [hx, hy] = pts[0];
  // Lidah menjulur ke arah berlawanan dari badan; wajahnya selalu tegak.
  const angle = Math.atan2(pts[0][1] - pts[4][1], pts[0][0] - pts[4][0]) * 180 / Math.PI + 90;
  return `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="${body}" transform="translate(4 7)" fill="#5b3422" stroke="#5b3422" stroke-width="5" opacity=".16"/>
    <g transform="translate(${hx} ${hy}) rotate(${angle})" fill="none" stroke="#c8423f" stroke-width="3.500"><path d="M0-22V-36M0-36l-6-8M0-36l6-8"/></g>
    <path d="${body}" fill="${base}" stroke="${dark}" stroke-width="4"/>
    <path d="M${line(all.slice(3, 37).map(n => at(n, 0.55)))}" fill="none" stroke="${light}" stroke-width="6"/>
    ${all.filter(n => n > 5 && n < 35 && n % 3 === 0).map((n, k) => { const [x, y] = at(n, k % 2 ? -0.45 : -0.1); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(5 * width(n) / 17).toFixed(1)}" ry="${(3.6 * width(n) / 17).toFixed(1)}" fill="${dots}"/>`; }).join('')}
    <g transform="translate(${hx} ${hy})">
      <ellipse rx="25" ry="23" fill="${base}" stroke="${dark}" stroke-width="4"/>
      <path d="M-15-11Q-9-18 1-18" fill="none" stroke="${light}" stroke-width="5"/>
      <g fill="#fff" stroke="${dark}" stroke-width="1.500"><ellipse cx="-9" cy="-4" rx="7" ry="8"/><ellipse cx="9" cy="-4" rx="7" ry="8"/></g>
      <g fill="#2f1b16"><ellipse cx="-8" cy="-3" rx="4.300" ry="5.300"/><ellipse cx="8" cy="-3" rx="4.300" ry="5.300"/></g><g fill="#fff"><circle cx="-6.500" cy="-5.500" r="1.800"/><circle cx="9.500" cy="-5.500" r="1.800"/></g>
      <g fill="#f58c8c" opacity=".6"><ellipse cx="-17" cy="6" rx="4" ry="2.600"/><ellipse cx="17" cy="6" rx="4" ry="2.600"/></g>
      <path d="M-8 8q8 3 16 0-1 9-8 9t-8-9z" fill="#a33a48" stroke="${dark}" stroke-width="2"/><path d="M-4 14.500q4-3 8 0-2 2.500-4 2.500t-4-2.500z" fill="#f59aa5"/>
    </g></g>`;
}

const LADDERS = [['#e5525a', '#7e2430', '#f8a0a0'], ['#ee7a45', '#87391a', '#fbc09a']];

function drawLadder({ from, to }, i) {
  const [rail, dark, light] = LADDERS[i % 3 === 2 ? 1 : 0];
  const [x1, y1] = centre(from);
  const [x2, y2] = centre(to);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  const rungs = Math.round(length / 27);
  const lines = Array.from({ length: rungs }, (_, i) => `M${(i + 0.5) * length / rungs}-17v34`).join('');
  const rails = `M-8-17H${length + 8}M-8 17H${length + 8}`;
  return `<g stroke-linecap="round" fill="none"><g transform="translate(${x1 + 4} ${y1 + 7}) rotate(${angle})" stroke="#5b3422" opacity=".16"><path d="${rails}${lines}" stroke-width="11"/></g>
    <g transform="translate(${x1} ${y1}) rotate(${angle})"><path d="${lines}" stroke="${dark}" stroke-width="11"/><path d="${lines}" stroke="#f9a94f" stroke-width="7"/>
    <path d="${rails}" stroke="${dark}" stroke-width="13"/><path d="${rails}" stroke="${rail}" stroke-width="9"/><path d="M-6-19H${length + 6}M-6 15H${length + 6}" stroke="${light}" stroke-width="2.500"/></g></g>`;
}

// Papan baru hanya dibuat kalau ukuran atau jumlah tangga dan ular berubah.
function previewBoard() {
  const { size } = settings;
  const { ladders, snakes } = settings.jumps[size];
  if (preview?.size !== size || preview.ladders.length !== ladders || preview.snakes.length !== snakes) preview = makeBoard(size, { ladders, snakes });
  return preview;
}

const pieces = () => game?.players || (settings.mode === 'team' ? [settings.players[0], { token: 'monkey' }] : settings.players).map(p => ({ token: p.token, cell: 1 }));

function drawFinish() {
  const [x, y] = centre(board.last);
  const rays = [-150, -115, -65, -30, 5, 175].map((a, i) => `<path d="M0-39v-7" transform="rotate(${a + 90})" stroke="${['#ffd86b', '#8fd0f2', '#ffd86b', '#fbb6c0', '#ffd86b', '#a9e0a2'][i]}"/>`).join('');
  return `<g transform="translate(${x} ${y - 8})" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="5">${rays}</g>
    <path d="M0-31l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" fill="#ffd45c" stroke="#a8672a" stroke-width="4"/><path d="M-5-15l5-9" stroke="#fff3c0" stroke-width="4"/>
    <text class="finish" y="48" text-anchor="middle">${tx.finish}</text></g>`;
}

function drawBoard() {
  board = game ? { size: game.size, last: game.size ** 2, ladders: game.ladders, snakes: game.snakes } : previewBoard();
  const { size } = board;
  const tiles = [];
  const numbers = []; // digambar paling atas supaya tidak tertutup ular atau tangga
  for (let r = size - 1; r >= 0; r--) for (let c = 0; c < size; c++) {
    const n = r * size + 1 + (r % 2 ? size - 1 - c : c);
    tiles.push(`<div class="tile${n === board.last ? ' end' : ''}" style="background:${TINTS[(c + r * 3) % 4]}"></div>`);
    if (n !== board.last) numbers.push(`<text x="${c * 100 + 10}" y="${(size - 1 - r) * 100 + 31}">${n}</text>`);
  }
  $('board').style.setProperty('--n', size);
  $('board').classList.toggle('big', size >= 10);
  $('board').innerHTML = `<div id="tiles" style="grid:repeat(${size},minmax(0,1fr))/repeat(${size},minmax(0,1fr))">${tiles.join('')}</div>
    <svg viewBox="0 0 ${size * 100} ${size * 100}" aria-hidden="true">${board.ladders.map(drawLadder).join('')}${board.snakes.map(drawSnake).join('')}<g class="numbers">${numbers.join('')}</g>${drawFinish()}</svg>${CORNERS}
    ${pieces().map((p, i) => `<div class="token" id="token-${i}">${token(p.token)}</div>`).join('')}`;
  renderProgress();
  placeTokens();
}

// ---------- Kemajuan pemain ----------
const percent = cell => Math.round((cell - 1) / (board.last - 1) * 100);

function renderProgress() {
  $('progress').hidden = !game;
  $('map').style.setProperty('--rows', game ? game.players.length : 0);
  $('progress').innerHTML = (game?.players || []).map((p, i) => `<div class="run" id="run-${i}"><b>${esc(p.name)}</b>
    <div class="track" role="progressbar" aria-label="${esc(p.name)}" aria-valuemin="0" aria-valuemax="100"><div class="bar-fill"></div><div class="runner">${portrait(p.token)}</div></div><span></span></div>`).join('');
  game?.players.forEach((p, i) => showProgress(i, p.cell));
}

function showProgress(i, cell) {
  const run = $(`run-${i}`);
  const value = percent(cell);
  run.style.setProperty('--at', value / 100);
  run.querySelector('.track').setAttribute('aria-valuenow', value);
  run.lastElementChild.textContent = `${value}%`;
  run.classList.toggle('now', game.turn === i && game.winner == null);
}

function setToken(i, [x, y]) {
  const token = $(`token-${i}`);
  token.style.left = `${x / board.size}%`;
  token.style.top = `${y / board.size}%`;
}

// Pion yang berbagi petak digeser sedikit agar semuanya terlihat.
function placeTokens() {
  const players = pieces();
  players.forEach((p, i) => {
    const here = players.map((q, n) => (q.cell === p.cell ? n : -1)).filter(n => n >= 0);
    const [x, y] = centre(p.cell);
    const offsets = [[-15, 0], [17, 8], [-12, 22], [20, 28]];
    const [dx, dy] = here.length > 1 ? offsets[here.indexOf(i)] : [0, 8];
    setToken(i, [x + dx, y + dy]);
    $(`token-${i}`).classList.toggle('turn', Boolean(game) && game.turn === i);
    if (game) showProgress(i, p.cell);
  });
}

function glide(i, points, ms) {
  if (calm.matches) { setToken(i, points.at(-1)); return wait(300); }
  return new Promise(done => {
    const start = performance.now();
    requestAnimationFrame(function frame(now) {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      const at = t * (points.length - 1);
      const n = Math.min(points.length - 2, Math.floor(at));
      const mix = k => points[n][k] + (points[n + 1][k] - points[n][k]) * (at - n);
      setToken(i, [mix(0), mix(1)]);
      if (t < 1) requestAnimationFrame(frame); else done();
    });
  });
}

const hopPoints = (a, b) => {
  const [p, q] = [centre(a), centre(b)];
  return Array.from({ length: 9 }, (_, i) => [p[0] + (q[0] - p[0]) * i / 8, p[1] + (q[1] - p[1]) * i / 8 - Math.sin(Math.PI * i / 8) * 30]);
};

// ---------- Giliran ----------
const say = (text, options) => { $('status').textContent = [].concat(text).join(' '); speak(text, options); };

function setBusy(value) {
  busy = value;
  $('open-settings').disabled = value;
  $('lang').disabled = value;
}

// Siapa yang sekarang melempar dan menjawab.
const actor = () => (game.team && game.turn === 0 ? game.team.members[game.team.at] : game.players[game.turn]);

const childLevel = id => (settings.auto ? levelFor(profileOf(records, actor()), id, settings.skills[id].level) : settings.skills[id].level);
// Setiap lemparan tambahan menaikkan soal satu tingkat, paling tinggi Sulit.
const levelNow = id => Math.min(2, childLevel(id) + (game.bonus || 0));
const isHarder = () => actor().adult || SKILLS.some(({ id }) => settings.skills[id].on && levelNow(id) > childLevel(id));
const riskText = () => `${isHarder() ? `${tx.harder} ` : ''}${tx.risk(game.players[game.turn].cell)}`;

const throwDice = () => Array.from({ length: BOARDS[board.size].dice }, () => 1 + Math.floor(Math.random() * 6));

// Melempar dadu lalu melangkah. Untuk anak, setiap langkah dihitung dengan suara.
async function throwAndWalk({ aloud = false, queue = false } = {}) {
  const i = game.turn;
  const player = game.players[i];
  const dice = throwDice();
  const total = dice.reduce((a, b) => a + b);
  const two = dice.length > 1;
  renderPanel({ rolling: true });
  sfx.dice();
  for (let n = 0; n < 6; n++) { showDice(throwDice()); await wait(110); }
  game.dice = dice;
  renderPanel();
  say([actor().name, tx.sayDice(dice, total)], { queue, name: true });
  await wait(two ? 2800 : aloud ? 1600 : 900);

  const target = cellAfterRoll(board, player.cell, total);
  for (let step = 1; player.cell < target; step++) {
    sfx.hop(step);
    await Promise.all([glide(i, hopPoints(player.cell, player.cell + 1), two ? 240 : 320), aloud && speakAndWait(NUMBER_WORDS[settings.lang][step], 900)]);
    player.cell += 1;
    showProgress(i, player.cell);
    await wait(two ? 60 : 110);
  }
}

async function endTurn() {
  game.bonus = 0;
  if (game.team) {
    await monkeyTurn();
    if (game.winner != null) return;
    game.team.at = (game.team.at + 1) % game.team.members.length;
    game.players[0].token = actor().token; // pion tim memakai gambar yang sedang menjawab
    $('token-0').innerHTML = token(actor().token);
    renderProgress();
  } else game.turn = (game.turn + 1) % game.players.length;
  if ((game.team?.members || game.players).length > 1) say(tx.sayTurn(actor().name), { queue: true });
}

// Monyet memakai tangga dan ular seperti pemain lain, tetapi tidak menjawab soal.
async function monkeyTurn() {
  game.turn = 1;
  const monkey = game.players[1];
  placeTokens();
  await throwAndWalk({ queue: true });
  const jump = jumpAt(board, monkey.cell);
  if (jump) {
    jump.type === 'ladder' ? sfx.up() : sfx.down();
    await glide(1, jump.type === 'ladder' ? [centre(jump.from), centre(jump.to)] : snakePath(jump), 1200);
    monkey.cell = jump.to;
  }
  if (monkey.cell === board.last) win(1);
  else game.turn = 0;
}

function win(i) {
  game.winner = i;
  const players = game.team?.members || game.players;
  game.prizes = finishGame(records, { players, winner: i, team: Boolean(game.team), size: game.size, at: Date.now() });
  saveRecords();
  keepData();
  if (game.team && i === 1) say(tx.sayMonkeyWin, { queue: true });
  else {
    celebrate();
    say(game.team ? tx.sayTeamWin : tx.sayWin(game.players[i].name), { queue: true });
  }
  game.prizes.forEach(p => speak([p.name, tx.sayPrize(stickerName(p))], { queue: true, name: true }));
}
const stickerName = prize => inLang(STICKERS.find(s => s.art === prize.art).name, settings.lang);
const prizeText = prize => tx.prize(prize.name, stickerName(prize));

function settle() {
  save(GAME_KEY, game);
  setBusy(false);
  placeTokens();
  renderPanel();
  $('roll')?.focus({ preventScroll: true });
}

async function rollDice() {
  if (busy || !game || game.winner != null) return;
  setBusy(true);
  const i = game.turn;
  const player = game.players[i];
  const start = player.cell;
  await throwAndWalk({ aloud: !actor().adult });

  // Setiap langkah berakhir dengan satu pertanyaan, kecuali di garis akhir. Jawaban benar = boleh lempar lagi.
  // Lemparan tambahan berisiko: soalnya lebih sulit, dan jawaban salah mengembalikan pion ke petak semula.
  const bonus = Boolean(settings.quiz) && (game.bonus || 0) < settings.bonus;
  const jump = jumpAt(board, player.cell);
  let success = null; // null = tidak ada pertanyaan
  if (jump) success = await runJump(i, player, jump, bonus);
  else if (settings.quiz && player.cell !== board.last) success = await askChallenge('quiz', bonus);
  if (success === false && game.bonus && player.cell !== start) {
    sfx.down();
    await glide(i, [centre(player.cell), centre(start)], 900);
    player.cell = start;
    showProgress(i, start);
  }

  if (player.cell === board.last) win(i);
  else if (success && bonus) {
    game.bonus = (game.bonus || 0) + 1;
    say([tx.sayAgain, ...(isHarder() ? [tx.harder] : []), tx.sayRisk], { queue: true });
  } else await endTurn();
  settle();
}

async function runJump(i, player, jump, bonus) {
  const ladder = jump.type === 'ladder';
  const path = ladder ? [centre(jump.from), centre(jump.to)] : snakePath(jump);
  const back = [...path].reverse();
  say(ladder ? tx.sayLadder : tx.saySnake);
  ladder ? sfx.up() : sfx.down();
  await glide(i, path, 1200);
  showProgress(i, jump.to);
  await wait(700);

  const success = await askChallenge(jump.type, bonus);
  const cell = cellAfterChallenge(jump, success);
  if (cell === jump.from) {
    ladder ? sfx.down() : sfx.up();
    await glide(i, back, 1200);
    showProgress(i, jump.from);
  }
  player.cell = cell;
  return success;
}

// ---------- Tantangan ----------
const SHAPE_PATHS = {
  lingkaran: '<circle cx="50" cy="50" r="42"/>', persegi: '<path d="M12 12h76v76H12z"/>', segitiga: '<path d="M50 10 94 88H6z"/>',
  bintang: '<path d="m50 5 13 30 33 3-25 22 8 33-29-17-29 17 8-33L4 38l33-3z"/>', hati: '<path d="M50 90C-20 45 15-5 50 25 85-5 120 45 50 90z"/>',
  oval: '<ellipse cx="50" cy="50" rx="46" ry="28"/>', 'belah ketupat': '<path d="M50 4 86 50 50 96 14 50z"/>', 'persegi panjang': '<path d="M4 25h92v50H4z"/>',
};

// Jawaban berupa kata perlu huruf lebih kecil daripada emoji.
const wordy = o => Boolean(o.text) && !/^\p{Extended_Pictographic}/u.test(o.text);

function face(o) {
  if (o.text) return esc(o.text);
  if (o.photo) return `<img src="${esc(o.photo)}" alt="">`;
  if (o.art) return o.size ? `<span style="width:${o.size}%;height:${o.size}%">${art(o.art)}</span>` : art(o.art);
  if (o.color) return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 78q-9 9 0 20" fill="none" stroke="#2a1745" stroke-width="3"/><path d="M50 3C25 3 15 21 15 37c0 20 20 37 35 37s35-17 35-37C85 21 75 3 50 3zM43 80l7-9 7 9z" fill="${o.color}" stroke="#2a1745" stroke-width="3" stroke-linejoin="round"/><path d="M29 34q1-13 12-18" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/></svg>`;
  if (o.shape) return `<svg viewBox="0 0 100 100" fill="#d62a24" aria-hidden="true">${SHAPE_PATHS[o.shape]}</svg>`;
  return o.blank ? '?' : String(o.num);
}

const remember = c => { asked = [...asked.filter(p => p !== c.prompt), c.prompt].slice(-150); return c; };

// Soal dewasa tidak diulang selama masih ada yang baru.
function adultChallenge() {
  let c;
  for (let n = 0; n < 20 && (!c || (!c.medical && asked.includes(c.prompt))); n++) c = makeAdultChallenge(Math.min(2, game.bonus || 0), { lang: settings.lang, field: actor().field, bank, asked });
  return remember(c);
}

function childChallenge() {
  const profile = profileOf(records, actor());
  lastSkill = dueReview(profile, settings.skills) || nextSkill(settings.skills, lastSkill);
  return remember(makeChallenge(lastSkill, levelNow(lastSkill), { lang: settings.lang, family: settings.family, bank: bank.anak, asked: asked.slice(-12) }));
}

// again = jawaban benar memberi satu lemparan lagi.
function askChallenge(type, again) {
  const talk = tx[type];
  const more = again ? tx.whyAgain : '';
  const why = type !== 'quiz' ? `${talk.why}${more}.` : game.bonus ? `${tx.whyBonus}${more}.` : again ? talk.why : tx.whyLast;
  const { adult } = actor();
  const c = adult ? adultChallenge() : childChallenge();
  const tries = adult ? 1 : settings.tries;
  const seconds = c.medical ? settings.medSeconds : settings.seconds;
  const box = $('challenge');
  let left = tries;
  let placed = 0;
  let timer;
  const stars = () => Array.from({ length: tries }, (_, i) => `<span class="${i < left ? '' : 'gone'}">${art('star')}</span>`).join('');

  box.className = adult ? `${type} adult` : type;
  box.innerHTML = `
    <div class="why"><span>${why}</span>
      ${adult ? '<b class="clock" id="clock" aria-hidden="true"></b>' : c.kind === 'act' ? '' : `<span class="stars" id="stars" role="img" aria-label="${tx.chances}">${stars()}</span>`}</div>
    ${adult ? `<div class="time" role="img" aria-label="${tx.timeLeft}"><i id="time"></i></div>` : ''}
    <div class="ask"><h2 id="ch-prompt">${esc(c.prompt)}</h2>${adult ? '' : `<button type="button" id="again">${tx.hear}</button>`}</div>
    ${c.stimulus ? `<div class="stim">${c.stimulus.map(o => `<span class="${o.blank ? 'blank' : ''}">${face(o)}</span>`).join('')}</div>` : ''}
    ${c.kind === 'order' ? `<div class="slots" aria-hidden="true">${c.options.map(() => '<span></span>').join('')}</div>` : ''}
    ${c.kind === 'act'
      ? `<div class="act">${face(c.picture)}</div><p class="hint" style="text-align:center">${tx.judge}</p><div class="judge"><button type="button" data-judge="0">${tx.cannot}</button><button type="button" class="yes" data-judge="1">${tx.can}</button></div>`
      : `<div class="opts ${adult ? 'words' : `n${c.options.length}`}">${c.options.map((o, i) => `<button type="button" class="opt ${wordy(o) ? 'word' : ''}" data-i="${i}" aria-label="${esc(o.label)}">${face(o)}</button>`).join('')}</div>`}
    <p class="result" id="result" role="status"></p>`;
  box.showModal();
  if (!adult) speak(c.prompt, { queue: true }); // orang dewasa membaca sendiri

  return new Promise(resolve => {
    const buttons = [...box.querySelectorAll('.opt, [data-judge]')];
    async function finish(success, late) {
      clearInterval(timer);
      if (!adult) {
        recordAnswer(profileOf(records, actor()), c.skill, settings.skills[c.skill].level, !success ? 'wrong' : left === tries ? 'first' : 'later', { extra: Boolean(game.bonus) });
        saveRecords();
      }
      buttons.forEach(b => { b.disabled = true; });
      if (!success) buttons.forEach(b => { if (b.dataset.i && c.options[b.dataset.i].ok) b.classList.add('right'); });
      const text = success ? [talk.yes, ...(again ? [tx.yesAgain] : [])] : [...(late ? [tx.timeUp] : []), game.bonus ? tx.noBonus : talk.no];
      $('result').textContent = text.join(' ');
      success ? sfx.good() : sfx.bad();
      await Promise.race([Promise.all([speak(text), wait(success && !again ? 2200 : 3000)]), wait(6000)]);
      box.close();
      resolve(success);
    }
    if (adult) {
      const end = performance.now() + seconds * 1000;
      const tick = () => {
        const rest = Math.max(0, end - performance.now()) / 1000;
        $('clock').textContent = Math.ceil(rest);
        $('time').style.width = `${rest / seconds * 100}%`;
        box.classList.toggle('hurry', rest <= 3);
        if (!rest) finish(false, true);
      };
      timer = setInterval(tick, 100);
      tick();
    }
    box.onclick = e => {
      const button = e.target.closest('button');
      if (!button || button.disabled) return;
      if (button.id === 'again') return speak(c.prompt);
      if (button.dataset.judge) return finish(button.dataset.judge === '1');
      const option = c.options[button.dataset.i];
      if (c.kind === 'order' ? option.rank === placed : option.ok) {
        if (c.kind === 'choice') { button.classList.add('right'); return finish(true); }
        const slot = box.querySelectorAll('.slots > span')[placed++];
        slot.innerHTML = face(option);
        slot.className = 'full';
        button.classList.add('used');
        button.disabled = true;
        sfx.hop(placed);
        if (placed === c.options.length) return finish(true);
        if (option.num != null) speak(option.label);
        return;
      }
      left -= 1;
      if (!adult) $('stars').innerHTML = stars();
      if (left <= 0) return finish(false);
      sfx.bad();
      button.classList.remove('wrong');
      void button.offsetWidth;
      button.classList.add('wrong');
      if (c.kind === 'choice') button.disabled = true;
      else setTimeout(() => button.classList.remove('wrong'), 500);
      $('result').textContent = tx.tryAgain;
      speak([tx.tryAgain, c.prompt]);
    };
  });
}
// Tantangan tidak bisa ditutup dengan tombol Esc atau Kembali.
$('challenge').addEventListener('cancel', e => e.preventDefault());
$('challenge').addEventListener('keydown', e => { if (e.key === 'Escape') e.preventDefault(); });

// ---------- Panel samping ----------
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const pips = n => Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'p' : ''}"></i>`).join('');
const diceFaces = (dice, rolling) => dice.map(n => `<span class="die ${rolling ? 'rolling' : ''}">${pips(n)}</span>`).join('');
const showDice = dice => { $('dice').innerHTML = diceFaces(dice, true); };
const segment = (name, items, current) => `<div class="seg">${items.map(([value, label]) => `<label><input type="radio" name="${name}" id="${name}-${value}" value="${value}" ${value === current ? 'checked' : ''}>${label}</label>`).join('')}</div>`;
const commonLevel = () => { const levels = new Set(SKILLS.map(s => settings.skills[s.id].level)); return levels.size === 1 ? [...levels][0] : null; };
const levelItems = () => LEVELS[settings.lang].map((label, i) => [i, label]);
const setAllLevels = level => SKILLS.forEach(s => { settings.skills[s.id].level = level; });

function renderPanel({ rolling = false } = {}) {
  $('game').classList.toggle('setup', !game);
  if (!game) return renderSetup();
  if (game.winner != null) {
    const p = game.players[game.winner];
    const lost = game.team && game.winner === 1;
    const title = !game.team ? tx.wins(p.name) : lost ? tx.monkeyWins : tx.teamWins;
    $('panel').innerHTML = `${updateButton()}<div class="players win"><div class="cup">${lost ? portrait('monkey') : art('trophy')}</div><h2>${esc(title)}</h2><p>${lost ? tx.nextTime : tx.allGreat}</p></div>
      ${(game.prizes || []).map(prize => `<button type="button" class="prize" data-records="album" data-name="${esc(prize.name)}"><span>${art(prize.art)}</span>${esc(prizeText(prize))}</button>`).join('')}
      <button type="button" class="main" id="replay">${tx.replay}</button>${recordButtons()}<button type="button" class="add" id="new-game">${tx.change}</button>`;
    return;
  }
  const now = actor();
  const dice = game.dice.length ? game.dice : Array(BOARDS[game.size].dice).fill(1);
  const choice = Boolean(game.bonus) && !busy;
  const sum = `${dice.join(' + ')}${dice.length > 1 ? ` = ${dice.reduce((a, b) => a + b)}` : ''}`;
  $('panel').innerHTML = `
    <div class="turn-title"><div class="face">${portrait(now.token)}</div><h2>${esc(choice ? tx.again(now.name) : tx.turn(now.name))}</h2></div>
    <button type="button" class="roll" id="roll" ${busy ? 'disabled' : ''}><span class="dice" id="dice">${diceFaces(dice, rolling)}</span>${busy ? `${tx.dice}: ${rolling ? '...' : sum}` : choice ? tx.rollAgain : tx.roll}</button>
    ${choice ? `<button type="button" class="pass" id="pass">${tx.pass}</button><p class="hint">${riskText()}</p>` : ''}
    <button type="button" class="add" id="new-game" ${busy ? 'disabled' : ''}>${tx.newGame}</button>`;
}

// Versi baru hanya ditawarkan di luar permainan yang sedang berjalan.
let applyUpdate = null;
const updateButton = () => (applyUpdate ? `<button type="button" class="update" id="update">${tx.update}</button>` : '');
const recordButtons = () => `<div class="pair"><button type="button" class="add" data-records="album">${tx.album}</button><button type="button" class="add" data-records="ranks">${tx.ranks}</button></div>`;

// Pilihan soal untuk pemain dewasa. Bidang medis mengikuti isi bank soal.
const fieldName = field => tx.fields[field] || field;
const fieldItems = now => [['', tx.fieldAny], ['*', tx.fieldAll], ...[...new Set([...fieldsOf(bank), ...(now && now !== '*' ? [now] : [])])].map(f => [f, fieldName(f)])];

function renderSetup() {
  $('panel').innerHTML = `${updateButton()}
    <h2 class="paws">${ICONS.paw}${tx.who}${ICONS.paw}</h2>
    <div class="players">${settings.players.map((p, i) => `<div class="player">
      <button type="button" class="face" data-token="${i}" aria-label="${tx.changePicture(i + 1)}">${portrait(p.token)}</button>
      <input type="text" id="player-${i}" data-player="${i}" maxlength="14" value="${esc(p.name)}" aria-label="${tx.playerName(i + 1)}" autocomplete="off">
      <label class="adult-tick"><input type="checkbox" id="adult-${i}" data-adult="${i}" ${p.adult ? 'checked' : ''}>${tx.adult}</label>
      ${settings.players.length > 1 ? `<button type="button" class="off" data-remove="${i}" aria-label="${tx.removePlayer(i + 1)}">×</button>` : ''}
      ${p.adult ? `<label class="field">${tx.field}<select id="field-${i}" data-field="${i}">${fieldItems(p.field).map(([value, label]) => `<option value="${esc(value)}" ${value === (p.field || '') ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select></label>` : ''}</div>`).join('')}
      ${settings.players.length < 4 ? `<button type="button" class="add" id="add-player">${tx.addPlayer}</button>` : ''}<p class="hint">${tx.adultHint(settings.seconds)}</p></div>
    <fieldset><legend>${tx.mode}</legend>${segment('mode', [['race', tx.race], ['team', tx.team]], settings.mode)}
      ${settings.mode === 'team' ? `<p class="hint">${tx.teamHint}</p>` : ''}</fieldset>
    <fieldset><legend>${tx.cells}</legend>${segment('size', SIZES.map(s => [s, s * s]), settings.size)}
      ${BOARDS[settings.size].dice > 1 ? `<p class="hint">${tx.twoDice}</p>` : ''}</fieldset>
    <fieldset><legend>${tx.jumps(BOARDS[settings.size].max)}</legend><div class="counts">${['ladders', 'snakes'].map(kind => {
      const label = tx[kind];
      const n = settings.jumps[settings.size][kind];
      return `<div class="count" role="group" aria-label="${tx.count(label)}"><span>${label}</span>
        <button type="button" data-jump="${kind}" data-by="-1" aria-label="${tx.less(label)}" ${n === 0 ? 'disabled' : ''}>−</button><b aria-live="polite">${n}</b>
        <button type="button" data-jump="${kind}" data-by="1" aria-label="${tx.more(label)}" ${n === BOARDS[settings.size].max ? 'disabled' : ''}>+</button></div>`;
    }).join('')}</div></fieldset>
    <fieldset><legend>${tx.level}</legend>${segment('level', levelItems(), commonLevel())}
      ${commonLevel() === null ? `<p class="hint">${tx.mixed}</p>` : ''}</fieldset>
    <button type="button" class="main" id="start">${ICONS.die}<span>${tx.start}</span>${ICONS.arrow}</button>
    ${recordButtons()}`;
}

function startGame(who, team = settings.mode === 'team') {
  const { size, ladders, snakes } = previewBoard();
  preview = null; // permainan berikutnya mendapat papan baru
  const people = who.map((p, i) => ({ name: p.name.trim() || tx.player(i + 1), token: p.token, adult: Boolean(p.adult), field: p.field || '' }));
  const players = team ? [{ name: tx.teamName, token: people[0].token }, { name: tx.monkey, token: 'monkey' }] : people;
  game = { size, ladders, snakes, players: players.map(p => ({ ...p, cell: 1 })), team: team ? { members: people, at: 0 } : null, turn: 0, bonus: 0, dice: [], winner: null };
  save(GAME_KEY, game);
  drawBoard();
  renderPanel();
  say(tx.sayStart(actor().name));
  scrollTo({ top: 0 });
}

function celebrate() {
  sfx.win();
  $('confetti').innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#d62a24', '#1d4fb8', '#1f7f45', '#7d35c4', '#fff'][i % 5]};animation-delay:${Math.random() * 1.2}s"></i>`).join('');
  setTimeout(() => { $('confetti').innerHTML = ''; }, 4500);
}

$('panel').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || busy) return;
  if (b.id === 'roll') return rollDice();
  if (b.id === 'pass') {
    setBusy(true);
    return endTurn().then(settle);
  }
  if (b.id === 'start') return startGame(settings.players);
  if (b.id === 'replay') return startGame(game.team?.members || game.players, Boolean(game.team));
  if (b.id === 'update') return applyUpdate();
  if (b.dataset.records) return openRecords(b.dataset.records, b.dataset.name);
  if (b.id === 'new-game') {
    // Dua ketukan, supaya anak tidak menghapus permainan tanpa sengaja.
    if (game.winner == null && !b.dataset.sure) {
      b.dataset.sure = '1';
      b.textContent = tx.sure;
      setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = tx.newGame; } }, 3000);
      return;
    }
    game = null;
    save(GAME_KEY, null);
  } else {
    const free = TOKENS.filter(t => !settings.players.some(p => p.token === t));
    if (b.id === 'add-player') settings.players.push({ name: tx.names.find(n => !settings.players.some(p => p.name === n)) || '', token: free[0] });
    if (b.dataset.jump) settings.jumps[settings.size][b.dataset.jump] += +b.dataset.by;
    if (b.dataset.remove) settings.players.splice(+b.dataset.remove, 1);
    if (b.dataset.token) {
      const p = settings.players[b.dataset.token];
      const from = TOKENS.indexOf(p.token);
      p.token = [...TOKENS.slice(from + 1), ...TOKENS.slice(0, from)].find(t => free.includes(t));
    }
    saveSettings();
  }
  drawBoard();
  renderPanel();
  if (b.dataset.token) $('panel').querySelector(`[data-token="${b.dataset.token}"]`).focus();
  if (b.dataset.jump) {
    const pair = [...$('panel').querySelectorAll(`[data-jump="${b.dataset.jump}"]`)];
    (pair.find(x => x.dataset.by === b.dataset.by && !x.disabled) || pair.find(x => !x.disabled)).focus();
  }
});
$('panel').addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.adult) { settings.players[el.dataset.adult].adult = el.checked; renderPanel(); $(el.id).focus(); }
  if (el.dataset.field) settings.players[el.dataset.field].field = el.value;
  if (el.dataset.player) settings.players[el.dataset.player].name = el.value;
  if (el.name === 'mode') { settings.mode = el.value; drawBoard(); renderPanel(); $(`mode-${el.value}`).focus(); }
  if (el.name === 'size') { settings.size = +el.value; drawBoard(); renderPanel(); $(`size-${el.value}`).focus(); }
  if (el.name === 'level') { setAllLevels(+el.value); renderPanel(); $(`level-${el.value}`).focus(); }
  saveSettings();
});

// ---------- Pengaturan orang tua ----------
const memberPicture = m => (m.photo ? `<img src="${esc(m.photo)}" alt="">` : art(m.art));

let bankNote = '';
function bankHtml() {
  const list = bank.problems.slice(0, 12).map(p => `<li>${esc(tx.problem(p))}</li>`).join('');
  return `<section id="bank"><h3>${tx.bank}</h3><p class="hint">${tx.bankCount(bank.anak.length, bank.dewasa.length, bank.medis.length)}</p>
    <p class="hint">${tx.bankHint}</p><p class="note" id="bank-note" role="status">${esc(bankNote || (ownBank ? tx.bankOwn : ''))}</p>
    ${list ? `<p>${tx.bankSkipped(bank.problems.length)}</p><ul class="problems">${list}</ul>` : ''}
    <div class="photo"><a href="${BANK_FILE}" download="bank-soal.xlsx">${tx.bankGet}</a><label>${tx.bankTry}<input type="file" id="bank-file" accept=".xlsx" aria-label="${tx.bankTry}"></label>
    ${ownBank ? `<button type="button" id="bank-shared">${tx.bankShared}</button>` : ''}</div></section>`;
}

function renderSettings() {
  $('settings').innerHTML = `
    <div class="bar"><h2 id="set-title">${tx.setTitle}</h2><button type="button" id="close-settings">${tx.done}</button></div>
    ${!settings.voice && hasVoice() === false ? `<p class="hint">${tx.noVoice}</p>` : ''}
    <button type="button" class="add" id="open-report">${tx.openReport}</button>
    <fieldset><legend>${tx.voice}</legend>${segment('voice', [[1, tx.recorded], [0, tx.device]], settings.voice)}<p class="hint">${tx.voiceHint}</p></fieldset>
    <fieldset><legend>${tx.auto}</legend>${segment('auto', [[1, tx.on], [0, tx.off]], settings.auto)}<p class="hint">${tx.autoHint}</p></fieldset>
    <fieldset><legend>${tx.allLevels}</legend>${segment('all', levelItems(), commonLevel())}</fieldset>
    <fieldset><legend>${tx.tries}</legend>${segment('tries', [1, 2, 3].map(n => [n, tx.times(n)]), settings.tries)}</fieldset>
    <fieldset><legend>${tx.seconds}</legend>${segment('seconds', [5, 7, 10, 15].map(n => [n, tx.sec(n)]), settings.seconds)}</fieldset>
    <fieldset><legend>${tx.medSeconds}</legend>${segment('medSeconds', [10, 15, 20, 30].map(n => [n, tx.sec(n)]), settings.medSeconds)}</fieldset>
    <fieldset><legend>${tx.quizLegend}</legend>${segment('quiz', [[1, tx.quizOn], [0, tx.quizOff]], settings.quiz)}</fieldset>
    ${settings.quiz ? `<fieldset><legend>${tx.bonusLegend}</legend>${segment('bonus', [[0, tx.no], [1, tx.times(1)], [2, tx.times(2)], [99, tx.unlimited]], settings.bonus)}
      <p class="hint">${tx.bonusHint}</p></fieldset>` : ''}
    ${bankHtml()}
    <section><h3>${tx.skills}</h3><p class="hint" id="skill-note">${tx.skillsHint}</p><div class="skills">${SKILLS.map(s => {
      const { on, level } = settings.skills[s.id];
      return `<div class="skill ${on ? '' : 'no'}" id="skill-${s.id}"><div class="pic">${art(s.art)}</div><div><h3>${inLang(s.name, settings.lang)}</h3><p>${inLang(s.about[level], settings.lang)}</p></div>
        <input type="checkbox" role="switch" class="switch" id="on-${s.id}" data-skill="${s.id}" ${on ? 'checked' : ''} aria-label="${inLang(s.name, settings.lang)}">${segment(`lv-${s.id}`, levelItems(), level)}</div>`;
    }).join('')}</div></section>
    <section><h3>${tx.family}</h3><p class="hint" id="family-note">${tx.familyHint}</p>
      <div class="family">${settings.family.map((m, i) => { const role = inLang(ROLES[m.id], settings.lang); return `<div class="member"><div class="pic">${memberPicture(m)}</div>
        <input type="text" id="name-${m.id}" data-name="${i}" maxlength="20" value="${esc(m.name)}" placeholder="${tx.nameOf(role)}" aria-label="${tx.nameOf(role)}" autocomplete="off">
        <input type="checkbox" role="switch" class="switch" id="fam-${m.id}" data-member="${i}" ${m.on ? 'checked' : ''} aria-label="${tx.use(role)}">
        <div class="photo"><label>${m.photo ? tx.changePhoto : tx.photoOf(role)}<input type="file" id="photo-${m.id}" accept="image/*" data-photo="${i}" aria-label="${tx.photoOf(role)}"></label>
        ${m.photo ? `<button type="button" data-unphoto="${i}">${tx.removePhoto}</button>` : ''}</div></div>`; }).join('')}</div></section>`;
}

function rerenderSettings(focusId) {
  const top = $('settings').scrollTop;
  renderSettings();
  $('settings').scrollTop = top;
  $(focusId)?.focus({ preventScroll: true });
}

// Foto dipotong persegi dan diperkecil agar muat di penyimpanan browser.
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = Object.assign(document.createElement('canvas'), { width: 240, height: 240 });
    canvas.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 240, 240);
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}

$('settings').addEventListener('change', async e => {
  const el = e.target;
  const d = el.dataset;
  if (el.name === 'all') setAllLevels(+el.value);
  else if (['tries', 'seconds', 'medSeconds', 'quiz', 'bonus', 'auto', 'voice'].includes(el.name)) { settings[el.name] = +el.value; setVoice(settings.voice); }
  else if (el.name?.startsWith('lv-')) settings.skills[el.name.slice(3)].level = +el.value;
  else if (el.id === 'bank-file') {
    if (!el.files[0]) return;
    bankNote = '';
    try {
      const mine = readBank(await el.files[0].arrayBuffer());
      bank = ownBank = mine;
      if (!save(BANK_KEY, mine)) bankNote = tx.bankFull;
    } catch { bankNote = tx.bankBad; }
    rerenderSettings(el.id);
    return $('bank').scrollIntoView({ block: 'start' });
  } else if (d.skill) {
    if (!el.checked && SKILLS.filter(s => settings.skills[s.id].on).length === 1) {
      el.checked = true;
      $('skill-note').textContent = tx.skillsMin;
      return $('skill-note').scrollIntoView({ block: 'center' });
    }
    settings.skills[d.skill].on = el.checked;
  } else if (d.member) {
    if (!el.checked && settings.family.filter(m => m.on).length === 2) {
      el.checked = true;
      $('family-note').textContent = tx.familyMin;
      return $('family-note').scrollIntoView({ block: 'center' });
    }
    settings.family[d.member].on = el.checked;
  } else if (d.photo && el.files[0]) {
    const member = settings.family[d.photo];
    const before = member.photo;
    let problem = '';
    try {
      member.photo = await shrinkPhoto(el.files[0]);
      if (!saveSettings()) { member.photo = before; problem = tx.full; }
    } catch { problem = tx.badPhoto; }
    rerenderSettings(el.id);
    if (problem) { $('family-note').textContent = problem; $('family-note').scrollIntoView({ block: 'center' }); }
    return;
  } else return;
  saveSettings();
  rerenderSettings(el.id);
});
$('settings').addEventListener('input', e => {
  if (e.target.dataset.name) { settings.family[e.target.dataset.name].name = e.target.value; saveSettings(); }
});
$('settings').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b?.id === 'close-settings') $('settings').close();
  if (b?.id === 'open-report') openRecords('report');
  if (b?.id === 'bank-shared') { ownBank = null; bankNote = ''; localStorage.removeItem(BANK_KEY); loadBank().then(() => rerenderSettings('bank-file')); }
  if (b?.dataset.unphoto) { const m = settings.family[b.dataset.unphoto]; m.photo = ''; saveSettings(); rerenderSettings(`photo-${m.id}`); }
});
$('settings').addEventListener('close', () => { if (!game) renderPanel(); });
$('open-settings').addEventListener('click', () => { bankNote = ''; renderSettings(); $('settings').showModal(); $('settings').scrollTop = 0; });

// ---------- Album, peringkat, dan rapor ----------
let shown = {};

function openRecords(view, name) {
  shown = { view, who: name === undefined ? shown.who : profileKey(name) };
  renderRecords();
  $('records').showModal();
  $('records').scrollTop = 0;
}
function renderRecords() { $('records').innerHTML = recordsHtml(shown.view, records, shown.who, tx, settings.lang); }

$('records').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'close-records') return $('records').close();
  if (b.dataset.say) return speak(b.dataset.say);
  if (b.dataset.view) shown.view = b.dataset.view;
  if (b.dataset.who) shown.who = b.dataset.who;
  if (b.dataset.forget) {
    if (!b.dataset.sure) {
      b.dataset.sure = '1';
      b.textContent = tx.forgetSure;
      return;
    }
    delete records.players[b.dataset.forget];
    saveRecords();
  }
  renderRecords();
});

// ---------- Tombol atas: bahasa, suara, musik ----------
const navButton = (id, icon, label) => { $(id).innerHTML = `${icon}<span>${label}</span>`; };

function showNav() {
  tx = TEXT[settings.lang];
  document.documentElement.lang = settings.lang;
  document.title = tx.title;
  $('title').textContent = tx.title;
  $('title').dataset.text = tx.title;
  $('home').innerHTML = ICONS.home;
  $('mascot').innerHTML = MASCOT;
  $('home').setAttribute('aria-label', tx.home);
  $('board').setAttribute('aria-label', tx.boardLabel);
  $('panel').setAttribute('aria-label', tx.panelLabel);
  $('progress').setAttribute('aria-label', tx.progressLabel);
  navButton('sound', settings.sound ? ICONS.soundOn : ICONS.soundOff, tx.sound);
  navButton('music', ICONS.music, tx.music);
  navButton('lang', settings.lang === 'id' ? ICONS.toEn : ICONS.toId, tx.other);
  navButton('open-settings', ICONS.settings, tx.settings);
  $('sound').setAttribute('aria-pressed', settings.sound);
  $('music').setAttribute('aria-pressed', settings.music);
  setVoice(settings.voice);
  setLang(settings.lang);
  setSound(settings.sound);
  setMusic(settings.music);
}
$('sound').addEventListener('click', () => { settings.sound = !settings.sound; saveSettings(); showNav(); });
$('music').addEventListener('click', () => { settings.music = !settings.music; saveSettings(); showNav(); });
$('lang').addEventListener('click', () => {
  const before = [...tx.names, tx.teamName, tx.monkey];
  settings.lang = settings.lang === 'id' ? 'en' : 'id';
  const after = [...TEXT[settings.lang].names, TEXT[settings.lang].teamName, TEXT[settings.lang].monkey];
  // Nama bawaan ikut diterjemahkan; nama yang diketik sendiri tidak berubah.
  for (const p of [...settings.players, ...(game?.players || []), ...(game?.team?.members || []), ...(game?.prizes || [])]) if (before.includes(p.name)) p.name = after[before.indexOf(p.name)];
  saveSettings();
  if (game) save(GAME_KEY, game);
  showNav();
  drawBoard();
  renderPanel();
});

// Bank soal bersama. Sebelum terbaca, atau kalau gagal, permainan memakai soal otomatis.
async function loadBank() {
  if (ownBank) return;
  try {
    const response = await fetch(BANK_FILE, { cache: 'no-cache' });
    if (!response.ok) throw new Error(response.status);
    bank = readBank(await response.arrayBuffer());
  } catch { bank = emptyBank(); }
}

hasVoice(); // meminta browser mulai memuat daftar suara
if (!game?.players?.length || !SIZES.includes(game.size)) game = null;
// Permainan yang tersimpan dari versi lama belum menyimpan papannya sendiri.
else if (!game.ladders) game = { ...game, ...makeBoard(game.size), bonus: 0, dice: game.dice ? [game.dice] : [] };
showNav();
drawBoard();
renderPanel();
loadBank().then(() => { if (!game && !$('panel').contains(document.activeElement)) renderPanel(); });
watchUpdates(apply => {
  applyUpdate = apply;
  if (!game || game.winner != null) $('panel').insertAdjacentHTML('afterbegin', updateButton());
});
