// Soal untuk pemain dewasa: jauh lebih sulit dan dijawab dengan batas waktu.
// Hasilnya sama bentuknya dengan makeChallenge, dengan pilihan berupa teks.
import { pick, shuffle } from './challenges.js';

// Jawaban pertama selalu yang benar. Teks yang sama di kedua bahasa ditulis sekali.
export const FACTS = [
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
    ['Apa ibu kota Brasil?', 'What is the capital of Brazil?', ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador']],
    ['Apa ibu kota Spanyol?', 'What is the capital of Spain?', ['Madrid', 'Barcelona', ['Sevilla', 'Seville'], 'Valencia']],
    ['Apa ibu kota Vietnam?', 'What is the capital of Vietnam?', ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Hue']],
    ['Benua apa yang terkecil?', 'Which continent is the smallest?', ['Australia', ['Eropa', 'Europe'], ['Antarktika', 'Antarctica'], ['Amerika Selatan', 'South America']]],
    ['Samudra apa yang terluas?', 'Which ocean is the largest?', [['Pasifik', 'Pacific'], ['Atlantik', 'Atlantic'], ['Hindia', 'Indian'], ['Arktik', 'Arctic']]],
    ['Apa simbol kimia perak?', 'What is the chemical symbol for silver?', ['Ag', 'Au', 'Al', 'Si']],
    ['Apa mata uang Thailand?', 'What is the currency of Thailand?', ['Baht', 'Dong', 'Kip', 'Riel']],
    ['Siapa pelukis Mona Lisa?', 'Who painted the Mona Lisa?', ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Donatello']],
    ['Siapa penulis novel Laskar Pelangi?', 'Who wrote the novel The Rainbow Troops?', ['Andrea Hirata', 'Tere Liye', 'Pramoedya Ananta Toer', 'Ahmad Tohari']],
    ['Di provinsi mana Candi Borobudur?', 'Which province is Borobudur Temple in?', [['Jawa Tengah', 'Central Java'], 'DI Yogyakarta', ['Jawa Timur', 'East Java'], ['Jawa Barat', 'West Java']]],
    ['Selat apa di antara Jawa dan Sumatra?', 'Which strait lies between Java and Sumatra?', ['Sunda', 'Bali', ['Malaka', 'Malacca'], 'Makassar']],
    ['Hewan darat apa yang tercepat?', 'Which land animal is the fastest?', [['Citah', 'Cheetah'], ['Singa', 'Lion'], ['Kuda', 'Horse'], ['Antelop', 'Antelope']]],
    ['Hewan apa yang terbesar di dunia?', 'What is the largest animal in the world?', [['Paus biru', 'Blue whale'], ['Gajah Afrika', 'African elephant'], ['Paus sperma', 'Sperm whale'], ['Hiu paus', 'Whale shark']]],
    ['Berapa menit dalam satu hari?', 'How many minutes are in a day?', ['1440', '1240', '1640', '2400']],
    ['Tahun berapa manusia pertama mendarat di Bulan?', 'In which year did people first land on the Moon?', ['1969', '1959', '1965', '1972']],
    ['Vitamin apa yang dibentuk kulit dari sinar matahari?', 'Which vitamin does skin make from sunlight?', ['Vitamin D', 'Vitamin A', 'Vitamin C', 'Vitamin K']],
    ['Negara apa yang wilayahnya terluas?', 'Which country is the largest by area?', [['Rusia', 'Russia'], ['Kanada', 'Canada'], ['Tiongkok', 'China'], ['Amerika Serikat', 'United States']]],
    ['Negara apa yang wilayahnya terkecil?', 'Which country is the smallest by area?', [['Vatikan', 'Vatican City'], ['Monako', 'Monaco'], 'Nauru', 'San Marino']],
    ['Gurun panas apa yang terluas?', 'What is the largest hot desert?', ['Sahara', 'Gobi', 'Kalahari', ['Arab', 'Arabian']]],
    ['Mineral alami apa yang paling keras?', 'What is the hardest natural mineral?', [['Intan', 'Diamond'], ['Kuarsa', 'Quartz'], 'Topaz', ['Korundum', 'Corundum']]],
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
    ['Apa ibu kota Maroko?', 'What is the capital of Morocco?', ['Rabat', 'Casablanca', 'Marrakesh', 'Fes']],
    ['Apa ibu kota Nigeria?', 'What is the capital of Nigeria?', ['Abuja', 'Lagos', 'Kano', 'Ibadan']],
    ['Apa ibu kota Pakistan?', 'What is the capital of Pakistan?', ['Islamabad', 'Karachi', 'Lahore', 'Peshawar']],
    ['Apa simbol kimia besi?', 'What is the chemical symbol for iron?', ['Fe', 'Ir', 'Be', 'F']],
    ['Apa simbol kimia timbal?', 'What is the chemical symbol for lead?', ['Pb', 'Ld', 'Pt', 'Pd']],
    ['Gunung apa yang tertinggi di Pulau Jawa?', 'What is the highest mountain on Java?', ['Semeru', 'Slamet', 'Merbabu', 'Merapi']],
    ['Gunung apa yang tertinggi di Afrika?', 'What is the highest mountain in Africa?', ['Kilimanjaro', 'Kenya', 'Elgon', 'Meru']],
    ['Berapa titik didih air dalam Fahrenheit?', 'What is the boiling point of water in Fahrenheit?', ['212', '180', '200', '232']],
    ['Berapa suhu nol mutlak?', 'What is absolute zero?', ['−273 °C', '−173 °C', '−237 °C', '−373 °C']],
    ['Golongan darah apa yang disebut donor universal?', 'Which blood type is the universal donor?', [['O negatif', 'O negative'], ['O positif', 'O positive'], ['AB positif', 'AB positive'], ['AB negatif', 'AB negative']]],
    ['Organ dalam apa yang terbesar?', 'What is the largest internal organ?', [['Hati', 'Liver'], ['Otak', 'Brain'], ['Ginjal', 'Kidney'], ['Jantung', 'Heart']]],
    ['Tahun berapa Tembok Berlin runtuh?', 'In which year did the Berlin Wall fall?', ['1989', '1985', '1987', '1991']],
    ['Tahun berapa Titanic tenggelam?', 'In which year did the Titanic sink?', ['1912', '1905', '1915', '1921']],
    ['Tahun berapa PBB didirikan?', 'In which year was the United Nations founded?', ['1945', '1919', '1948', '1950']],
    ['Tahun berapa Amerika Serikat menyatakan kemerdekaan?', 'In which year did the United States declare independence?', ['1776', '1756', '1789', '1812']],
    ['Siapa penulis novel 1984?', 'Who wrote the novel 1984?', ['George Orwell', 'Aldous Huxley', 'Ray Bradbury', 'H. G. Wells']],
    ['Siapa penemu penisilin?', 'Who discovered penicillin?', ['Alexander Fleming', 'Louis Pasteur', 'Robert Koch', 'Edward Jenner']],
    ['Berapa simfoni karya Beethoven?', 'How many symphonies did Beethoven complete?', ['9', '5', '7', '12']],
    ['Mana yang bilangan prima?', 'Which one is a prime number?', ['97', '87', '91', '93']],
    ['Berapa nilai angka Romawi XLIV?', 'What is the Roman numeral XLIV?', ['44', '46', '54', '64']],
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
    ['Apa ibu kota Burkina Faso?', 'What is the capital of Burkina Faso?', ['Ouagadougou', 'Bamako', 'Niamey', 'Accra']],
    ['Apa ibu kota Mongolia?', 'What is the capital of Mongolia?', ['Ulaanbaatar', 'Erdenet', 'Darkhan', 'Bishkek']],
    ['Apa ibu kota Bhutan?', 'What is the capital of Bhutan?', ['Thimphu', 'Paro', 'Punakha', 'Kathmandu']],
    ['Apa ibu kota Slovenia?', 'What is the capital of Slovenia?', ['Ljubljana', 'Bratislava', 'Zagreb', 'Maribor']],
    ['Apa ibu kota Ekuador?', 'What is the capital of Ecuador?', ['Quito', 'Guayaquil', 'Cuenca', 'Lima']],
    ['Apa simbol kimia timah?', 'What is the chemical symbol for tin?', ['Sn', 'Tn', 'Ti', 'Sb']],
    ['Apa simbol kimia raksa?', 'What is the chemical symbol for mercury?', ['Hg', 'Mr', 'Hs', 'Mg']],
    ['Unsur apa yang bernomor atom 26?', 'Which element has atomic number 26?', [['Besi', 'Iron'], ['Tembaga', 'Copper'], ['Nikel', 'Nickel'], ['Kobalt', 'Cobalt']]],
    ['Logam apa yang paling banyak di kerak Bumi?', "Which metal is most common in Earth's crust?", ['Aluminium', ['Besi', 'Iron'], ['Kalsium', 'Calcium'], ['Tembaga', 'Copper']]],
    ['Satelit alami apa yang terbesar di tata surya?', 'What is the largest moon in the solar system?', [['Ganimede', 'Ganymede'], 'Titan', ['Kalisto', 'Callisto'], 'Europa']],
    ['Tahun berapa Magna Carta disahkan?', 'In which year was Magna Carta sealed?', ['1215', '1066', '1314', '1415']],
    ['Tahun berapa Revolusi Prancis dimulai?', 'In which year did the French Revolution begin?', ['1789', '1776', '1799', '1804']],
    ['Tahun berapa Kerajaan Majapahit berdiri?', 'In which year was the Majapahit kingdom founded?', ['1293', '1222', '1350', '1478']],
    ['Tahun berapa VOC didirikan?', 'In which year was the Dutch East India Company founded?', ['1602', '1596', '1619', '1799']],
    ['Tahun berapa Perjanjian Renville ditandatangani?', 'In which year was the Renville Agreement signed?', ['1948', '1946', '1947', '1949']],
    ['Mana yang bilangan prima?', 'Which one is a prime number?', ['113', '117', '119', '121']],
    ['Berapa nilai angka Romawi CDXC?', 'What is the Roman numeral CDXC?', ['490', '510', '590', '610']],
    ['Berapa 2 pangkat 12?', 'What is 2 to the power of 12?', ['4096', '1024', '2048', '8192']],
    ['Siapa pelukis The Night Watch?', 'Who painted The Night Watch?', ['Rembrandt', 'Vermeer', 'Rubens', 'Van Eyck']],
    ['Siapa penulis Seratus Tahun Kesunyian?', 'Who wrote One Hundred Years of Solitude?', ['Gabriel García Márquez', 'Isabel Allende', 'Jorge Luis Borges', 'Mario Vargas Llosa']],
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
