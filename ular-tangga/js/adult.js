// Soal untuk pemain dewasa: jauh lebih sulit dan dijawab dengan batas waktu.
// Hasilnya sama bentuknya dengan makeChallenge, dengan pilihan berupa teks.
// Hitungan dibuat di sini; pengetahuan umum dan soal medis ada di questions/bank-soal.xlsx.
import { pick, shuffle } from '../../shared/js/challenges.js';

const between = (min, max, rng) => min + Math.floor(rng() * (max - min + 1));

// Pilihan salah dibuat dekat dengan jawabannya supaya tidak mudah ditebak.
function numbers(answer, steps, rng) {
  const wrong = [...new Set(shuffle(steps.flatMap(s => [answer + s, answer - s]), rng))].filter(n => n > 0 && n !== answer).slice(0, 3);
  return [answer, ...wrong].map(String);
}

const MAKERS = {
  multiply(level, rng) {
    const [a, b] = [[between(12, 19, rng), between(6, 9, rng)], [between(23, 49, rng), between(6, 9, rng)], [between(13, 29, rng), between(12, 19, rng)]][level];
    return { ask: [`${a} × ${b} = ?`], answers: numbers(a * b, [10, 20, 2, b], rng) };
  },
  percent(level, rng) {
    const part = pick([[20, 25, 40, 75], [15, 35, 45, 65], [12, 18, 36, 48]][level], rng);
    const whole = [between(3, 12, rng) * 20, between(4, 15, rng) * 20, between(3, 11, rng) * 50][level];
    return { ask: [`${part}% dari ${whole} = ?`, `${part}% of ${whole} = ?`], answers: numbers(part * whole / 100, [2, 5, 4, 10], rng) };
  },
  series(level, rng) {
    const list = [between(2, 9, rng)];
    if (level === 2) list.push(list[0] + between(1, 6, rng));
    const step = between(2, 4, rng);
    while (list.length < 6) {
      const last = list.at(-1);
      list.push([last + step + list.length, last * 2 + step - 3, last + list.at(-2)][level]);
    }
    const answer = list.pop();
    return { ask: [`Angka berikutnya? ${list.join(', ')}, …`, `What comes next? ${list.join(', ')}, …`], answers: numbers(answer, [1, 2, 3, 5], rng) };
  },
  solve(level, rng) {
    const x = between(6, 16, rng);
    const [a, b, c] = [between(6, 9, rng), between(3, 11, rng), between(2, 4, rng)];
    const text = [`? × ${a} = ${a * x}`, `${a} × ? + ${b} = ${a * x + b}`, `${a} × ? − ${b} = ${c} × ? + ${(a - c) * x - b}`][level];
    return { ask: [`Berapa nilai ?   ${text}`, `Find the missing number:   ${text}`], answers: numbers(x, [1, 2, 3], rng) };
  },
};
export const ADULT_KINDS = Object.keys(MAKERS);

// field: '' = soal umum, '*' = semua bidang medis, atau nama satu bidang.
export function makeAdultChallenge(level, { rng = Math.random, lang = 'id', field = '', bank = { dewasa: [], medis: [] }, asked = [], kind } = {}) {
  const at = lang === 'en' ? 1 : 0;
  let rows = field ? bank.medis.filter(q => field === '*' || q.field === field) : [];
  const medical = rows.length > 0;
  // Soal medis mencampur dua tingkat yang berdekatan, supaya tidak cepat berulang.
  const near = rows.filter(q => q.level === level || q.level === level + 1);
  if (medical) rows = near.length ? near : rows;
  else rows = bank.dewasa.filter(q => q.level === level);
  const use = kind ?? (medical ? 'bank' : pick([...ADULT_KINDS, ...(rows.length ? ['bank', 'bank'] : [])], rng));
  let made;
  if (use === 'bank') {
    const last = q => asked.lastIndexOf(q.ask[at]);
    const fresh = rows.filter(q => last(q) < 0);
    // Kalau semua sudah keluar, pakai yang paling lama tidak muncul.
    made = fresh.length ? pick(fresh, rng) : [...rows].sort((a, b) => last(a) - last(b))[0];
  } else made = MAKERS[use](level, rng);
  const options = made.answers.map((a, i) => { const text = Array.isArray(a) ? a[at] : a; return { text, label: text, ok: i === 0 }; });
  return { prompt: made.ask[at] ?? made.ask[0], kind: 'choice', medical, options: shuffle(options, rng) };
}
