// Soal untuk pemain dewasa: jauh lebih sulit dan dijawab dengan batas waktu.
// Hasilnya sama bentuknya dengan makeChallenge, dengan pilihan berupa teks.
import { pick, shuffle } from './challenges.js';

// Jawaban pertama selalu yang benar. Teks yang sama di kedua bahasa ditulis sekali.
const FACTS = [
  [ // Mudah (untuk orang dewasa)
    ['Apa ibu kota Australia?', 'What is the capital of Australia?', ['Canberra', 'Sydney', 'Melbourne', 'Perth']],
    ['Apa ibu kota Kanada?', 'What is the capital of Canada?', ['Ottawa', 'Toronto', 'Vancouver', 'Montreal']],
    ['Planet apa yang paling panas?', 'Which planet is the hottest?', ['Venus', ['Merkurius', 'Mercury'], 'Mars', 'Jupiter']],
    ['Apa simbol kimia emas?', 'What is the chemical symbol for gold?', ['Au', 'Ag', 'Fe', 'Gd']],
    ['Gas apa yang paling banyak di atmosfer Bumi?', "Which gas is most common in Earth's atmosphere?", ['Nitrogen', ['Oksigen', 'Oxygen'], ['Karbon dioksida', 'Carbon dioxide'], 'Argon']],
    ['Tahun berapa Sumpah Pemuda?', "In which year was Indonesia's Youth Pledge?", ['1928', '1908', '1926', '1945']],
    ['Pulau apa yang terbesar di dunia?', 'What is the largest island in the world?', ['Greenland', ['Papua', 'New Guinea'], ['Kalimantan', 'Borneo'], ['Madagaskar', 'Madagascar']]],
    ['Siapa penulis novel Bumi Manusia?', 'Who wrote the novel This Earth of Mankind?', ['Pramoedya Ananta Toer', 'Andrea Hirata', 'Chairil Anwar', 'Mochtar Lubis']],
    ['Apa mata uang Vietnam?', 'What is the currency of Vietnam?', ['Dong', 'Baht', 'Kip', 'Ringgit']],
  ],
  [ // Sedang
    ['Apa ibu kota Turki?', 'What is the capital of Turkey?', ['Ankara', 'Istanbul', 'Izmir', 'Antalya']],
    ['Apa ibu kota Selandia Baru?', 'What is the capital of New Zealand?', ['Wellington', 'Auckland', 'Christchurch', 'Hamilton']],
    ['Apa simbol kimia kalium?', 'What is the chemical symbol for potassium?', ['K', 'P', 'Ka', 'Po']],
    ['Tahun berapa Perang Dunia I dimulai?', 'In which year did World War I begin?', ['1914', '1912', '1916', '1918']],
    ['Organ apa yang menghasilkan insulin?', 'Which organ produces insulin?', [['Pankreas', 'Pancreas'], ['Hati', 'Liver'], ['Ginjal', 'Kidney'], ['Limpa', 'Spleen']]],
    ['Berapa jumlah tulang orang dewasa?', 'How many bones does an adult have?', ['206', '186', '226', '256']],
    ['Danau apa yang terdalam di dunia?', 'What is the deepest lake in the world?', ['Baikal', 'Tanganyika', 'Superior', 'Toba']],
    ['Siapa pelukis Guernica?', 'Who painted Guernica?', ['Pablo Picasso', 'Salvador Dalí', 'Claude Monet', 'Joan Miró']],
    ['Unsur apa yang bernomor atom 6?', 'Which element has atomic number 6?', [['Karbon', 'Carbon'], 'Nitrogen', ['Oksigen', 'Oxygen'], 'Boron']],
  ],
  [ // Sulit
    ['Apa ibu kota Myanmar?', 'What is the capital of Myanmar?', ['Naypyidaw', 'Yangon', 'Mandalay', 'Bago']],
    ['Apa ibu kota Kazakhstan?', 'What is the capital of Kazakhstan?', ['Astana', 'Almaty', 'Tashkent', 'Bishkek']],
    ['Apa simbol kimia tungsten?', 'What is the chemical symbol for tungsten?', ['W', 'Tu', 'Tg', 'Ti']],
    ['Tahun berapa Konstantinopel jatuh ke tangan Utsmaniyah?', 'In which year did Constantinople fall to the Ottomans?', ['1453', '1389', '1492', '1517']],
    ['Planet apa yang harinya paling singkat?', 'Which planet has the shortest day?', ['Jupiter', 'Mars', ['Bumi', 'Earth'], ['Merkurius', 'Mercury']]],
    ['Apa mata uang Hungaria?', 'What is the currency of Hungary?', ['Forint', 'Koruna', 'Zloty', 'Leu']],
    ['Di mana tulang terkecil manusia?', 'Where is the smallest human bone?', [['Telinga', 'Ear'], ['Jari kaki', 'Toe'], ['Jari tangan', 'Finger'], ['Pergelangan tangan', 'Wrist']]],
    ['Siapa komponis The Four Seasons?', 'Who composed The Four Seasons?', ['Vivaldi', 'Bach', 'Mozart', 'Handel']],
    ['Selat apa yang memisahkan Asia dan Amerika?', 'Which strait separates Asia and America?', ['Bering', 'Magellan', 'Gibraltar', 'Hormuz']],
  ],
];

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
  fact(level, rng) {
    const [id, en, answers] = pick(FACTS[level], rng);
    return { ask: [id, en], answers };
  },
};
export const ADULT_KINDS = Object.keys(MAKERS);

export function makeAdultChallenge(level, { rng = Math.random, lang = 'id', kind = pick([...ADULT_KINDS, 'fact'], rng) } = {}) {
  const at = lang === 'en' ? 1 : 0;
  const { ask, answers } = MAKERS[kind](level, rng);
  const options = answers.map((a, i) => { const text = Array.isArray(a) ? a[at] : a; return { text, label: text, ok: i === 0 }; });
  return { prompt: ask[at] ?? ask[0], kind: 'choice', options: shuffle(options, rng) };
}
