// Papan ular tangga. Koordinat [kolom, baris] dihitung dari kiri bawah.

// max = batas jumlah tangga, dan juga batas jumlah ular, supaya papan tidak terlalu penuh.
export const BOARDS = {
  5: { dice: 1, max: 4, ladders: 3, snakes: 3 },
  6: { dice: 1, max: 5, ladders: 4, snakes: 4 },
  8: { dice: 1, max: 8, ladders: 5, snakes: 6 },
  10: { dice: 2, max: 12, ladders: 8, snakes: 8 },
};
export const SIZES = Object.keys(BOARDS).map(Number);

// Jarak terdekat antara dua ular atau tangga, dalam petak. Lebih dari ini gambarnya tidak bersentuhan.
export const GAP = 0.55;

export const cellAt = (size, [col, row]) => row * size + 1 + (row % 2 ? size - 1 - col : col);

export function coordOf(size, cell) {
  const row = Math.floor((cell - 1) / size);
  const i = (cell - 1) % size;
  return [row % 2 ? size - 1 - i : i, row];
}

function pointToLine([px, py], [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

export function lineDistance([a, b], [c, d]) {
  const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
  return Math.min(pointToLine(a, c, d), pointToLine(b, c, d), pointToLine(c, a, b), pointToLine(d, a, b));
}

// Semua garis [bawah, atas] yang boleh dipakai: tidak menyentuh petak pertama dan terakhir.
function allLines(size) {
  const lines = [];
  const reach = Math.ceil(size / 2) - 1;
  for (let from = 2; from < size * size; from++) for (let to = from + 1; to < size * size; to++) {
    const [a, b] = [coordOf(size, from), coordOf(size, to)];
    const rows = b[1] - a[1];
    if (rows >= 1 && rows <= reach && Math.abs(b[0] - a[0]) <= 2) lines.push([a, b]);
  }
  return lines;
}

function placeLines(size, count, rng) {
  let best = [];
  for (let attempt = 0; attempt < 300 && best.length < count; attempt++) {
    let free = allLines(size);
    const placed = [];
    while (placed.length < count && free.length) {
      const line = free[Math.floor(rng() * free.length)];
      placed.push(line);
      free = free.filter(other => lineDistance(line, other) >= GAP);
    }
    if (placed.length > best.length) best = placed;
  }
  return best;
}

export function makeBoard(size, { ladders = BOARDS[size].ladders, snakes = BOARDS[size].snakes, rng = Math.random } = {}) {
  const jumps = placeLines(size, ladders + snakes, rng).map(line => line.map(at => cellAt(size, at)));
  // Bagi garis-garis itu secara acak menjadi tangga dan ular.
  let need = ladders;
  const board = { size, last: size * size, ladders: [], snakes: [] };
  jumps.forEach(([low, high], i) => {
    if (rng() * (jumps.length - i) < need) { need -= 1; board.ladders.push({ from: low, to: high }); }
    else board.snakes.push({ from: high, to: low });
  });
  return board;
}

export function jumpAt(board, cell) {
  const ladder = board.ladders.find(j => j.from === cell);
  if (ladder) return { type: 'ladder', ...ladder };
  const snake = board.snakes.find(j => j.from === cell);
  return snake ? { type: 'snake', ...snake } : null;
}

// Tangga: berhasil = tetap di atas, gagal = kembali turun.
// Ular: berhasil = kembali naik, gagal = tetap di bawah.
export const cellAfterChallenge = (jump, success) =>
  jump.type === 'ladder' ? (success ? jump.to : jump.from) : (success ? jump.from : jump.to);

// Tidak perlu angka dadu yang pas untuk menang.
export const cellAfterRoll = (board, cell, dice) => Math.min(board.last, cell + dice);
