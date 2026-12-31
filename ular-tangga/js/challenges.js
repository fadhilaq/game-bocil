// Semua tantangan. Fungsi di sini murni (tanpa DOM) supaya mudah diuji.
// Hasil: { skill, prompt, kind: 'choice' | 'order' | 'act', options, stimulus?, picture? }
// Soal berupa kalimat ada di questions/bank-soal.xlsx; soal lainnya dibuat otomatis di sini.
// choice: satu pilihan atau lebih punya ok: true. order: options punya rank 0..n-1.

// Setiap teks ditulis sebagai [Indonesia, Inggris]; lang memilih salah satunya.
const LANGS = ['id', 'en'];
export const inLang = (text, lang) => text[LANGS.indexOf(lang)];

export const LEVELS = { id: ['Mudah', 'Sedang', 'Sulit'], en: ['Easy', 'Medium', 'Hard'] };

export const SKILLS = [
  { id: 'angka', art: 'input-numbers', name: ['Mengurutkan angka', 'Number order'], about: [['Urutkan 1 sampai 3', 'Order 1 to 3'], ['Urutkan 1 sampai 5', 'Order 1 to 5'], ['Urutkan 5 angka acak dari 1 sampai 10', 'Order 5 random numbers from 1 to 10']] },
  { id: 'hitung', art: 'red-apple', name: ['Menghitung benda', 'Counting'], about: [['1 sampai 3 benda', '1 to 3 things'], ['1 sampai 5 benda', '1 to 5 things'], ['4 sampai 10 benda', '4 to 10 things']] },
  { id: 'warna', art: 'artist-palette', name: ['Warna', 'Colours'], about: [['3 pilihan warna dasar', '3 basic colours'], ['4 pilihan dari 8 warna', '4 choices from 8 colours'], ['6 pilihan dari 11 warna', '6 choices from 11 colours']] },
  { id: 'benda', art: 'soccer-ball', name: ['Nama benda', 'Things'], about: [['Cari benda, 3 pilihan', 'Find the thing, 3 choices'], ['Cari benda, 4 pilihan', 'Find the thing, 4 choices'], ['Tebak benda dari kegunaannya', 'Guess the thing from its use']] },
  { id: 'keluarga', art: 'woman', name: ['Keluarga', 'Family'], about: [['Cari ayah, ibu, dan lainnya', 'Find Dad, Mom and others'], ['Kenali nama anggota keluarga', 'Know family names'], ['Hubungan keluarga: ibunya Ayah siapa?', "How we are related: who is Dad's mom?"]] },
  { id: 'hewan', art: 'cat-face', name: ['Hewan', 'Animals'], about: [['Cari hewan, 3 pilihan', 'Find the animal, 3 choices'], ['Tebak hewan dari suaranya', 'Guess the animal from its sound'], ['Tebak hewan dari cirinya', 'Guess the animal from a clue']] },
  { id: 'bentuk', art: 'star', name: ['Bentuk', 'Shapes'], about: [['Lingkaran, persegi, segitiga', 'Circle, square, triangle'], ['Ditambah bintang dan hati', 'Plus star and heart'], ['Ditambah oval, belah ketupat, persegi panjang', 'Plus oval, diamond, rectangle']] },
  { id: 'ukuran', art: 'elephant', name: ['Besar dan kecil', 'Big and small'], about: [['Pilih dari 2 ukuran', 'Choose from 2 sizes'], ['Paling besar atau paling kecil dari 3', 'Biggest or smallest of 3'], ['Urutkan 4 benda dari yang kecil', 'Order 4 things from the smallest']] },
  { id: 'pola', art: 'watermelon', name: ['Mencocokkan dan pola', 'Matching and patterns'], about: [['Cari gambar yang sama', 'Find the same picture'], ['Lanjutkan pola selang-seling', 'Continue an alternating pattern'], ['Lanjutkan pola 3 gambar', 'Continue a pattern of 3 pictures']] },
  { id: 'umum', art: 'house', name: ['Sehari-hari', 'Everyday life'], about: [['Benda di sekitar kita, 3 pilihan', 'Things around us, 3 choices'], ['Benda di sekitar kita, 4 pilihan', 'Things around us, 4 choices'], ['Tebak dari petunjuk', 'Guess from a clue']] },
  { id: 'gerak', art: 'woman-dancing', name: ['Bergerak dan bicara', 'Move and speak'], about: [['Tepuk tangan, pegang hidung', 'Clap hands, touch your nose'], ['Lompat 3 kali, sebut nama', 'Jump 3 times, say your name'], ['Berdiri satu kaki, bernyanyi', 'Stand on one foot, sing']] },
];

export const COLORS = [
  ['#e3262e', 'merah', 'red'], ['#ffd21a', 'kuning', 'yellow'], ['#1f6be0', 'biru', 'blue'], ['#1f9d45', 'hijau', 'green'],
  ['#ff8208', 'oranye', 'orange'], ['#7d35c4', 'ungu', 'purple'], ['#ffffff', 'putih', 'white'], ['#1c1a1f', 'hitam', 'black'],
  ['#ff8fc0', 'merah muda', 'pink'], ['#85502a', 'cokelat', 'brown'], ['#9b9ba3', 'abu-abu', 'grey'],
].map(([hex, ...name]) => ({ hex, name }));

const THINGS = [
  ['red-apple', 'apel', 'apple'], ['banana', 'pisang', 'banana'], ['automobile', 'mobil', 'car'], ['house', 'rumah', 'house'], ['soccer-ball', 'bola', 'ball'],
  ['closed-book', 'buku', 'book'], ['umbrella', 'payung', 'umbrella'], ['key', 'kunci', 'key'], ['bed', 'tempat tidur', 'bed'], ['spoon', 'sendok', 'spoon'],
  ['chair', 'kursi', 'chair'], ['scissors', 'gunting', 'scissors'], ['toothbrush', 'sikat gigi', 'toothbrush'], ['mantelpiece-clock', 'jam', 'clock'], ['balloon', 'balon', 'balloon'],
  ['running-shoe', 'sepatu', 'shoe'], ['t-shirt', 'baju', 'shirt'], ['pencil', 'pensil', 'pencil'], ['airplane', 'pesawat', 'airplane'], ['bus', 'bus', 'bus'],
].map(([art, ...name]) => ({ art, name }));

const ANIMALS = [
  ['cat-face', 'kucing', 'cat'], ['dog-face', 'anjing', 'dog'], ['cow-face', 'sapi', 'cow'], ['rooster', 'ayam', 'rooster'], ['duck', 'bebek', 'duck'], ['frog', 'katak', 'frog'],
  ['lion', 'singa', 'lion'], ['tropical-fish', 'ikan', 'fish'], ['elephant', 'gajah', 'elephant'], ['giraffe', 'jerapah', 'giraffe'], ['monkey', 'monyet', 'monkey'], ['turtle', 'kura-kura', 'turtle'], ['rabbit-face', 'kelinci', 'rabbit'],
].map(([art, ...name]) => ({ art, name }));

const MORE_ANIMALS = [
  ['goat', 'kambing', 'goat'], ['bird', 'burung', 'bird'], ['kangaroo', 'kanguru', 'kangaroo'], ['zebra', 'zebra', 'zebra'],
].map(([art, ...name]) => ({ art, name }));

// Semua stiker yang bisa dikumpulkan di album.
export const STICKERS = [
  ...ANIMALS, ...MORE_ANIMALS, ...THINGS,
  ...[['strawberry', 'stroberi', 'strawberry'], ['watermelon', 'semangka', 'watermelon'], ['cookie', 'kue kering', 'cookie'], ['teddy-bear', 'boneka beruang', 'teddy bear'], ['sunflower', 'bunga matahari', 'sunflower'],
    ['star', 'bintang', 'star'], ['trophy', 'piala', 'trophy']].map(([art, ...name]) => ({ art, name })),
];

// id bentuk dipakai untuk menggambar.
export const SHAPES = [
  ['lingkaran', 'circle'], ['persegi', 'square'], ['segitiga', 'triangle'], ['bintang', 'star'], ['hati', 'heart'], ['oval', 'oval'], ['belah ketupat', 'diamond'], ['persegi panjang', 'rectangle'],
].map(name => ({ id: name[0], name }));

export const NUMBER_WORDS = {
  id: ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
};

// Gambar lain yang bisa ditulis di bank soal.
const MORE_PICTURES = [
  ['clapping-hands', 'tepuk tangan', 'clapping hands'], ['nose', 'hidung', 'nose'], ['waving-hand', 'lambaian tangan', 'waving hand'], ['ear', 'telinga', 'ear'], ['eyes', 'mata', 'eyes'], ['microphone', 'mikrofon', 'microphone'],
  ['raising-hands', 'angkat tangan', 'raised hands'], ['woman-dancing', 'menari', 'dancing'], ['foot', 'kaki', 'foot'], ['artist-palette', 'palet warna', 'paint palette'], ['input-numbers', 'angka', 'numbers'],
].map(([art, ...name]) => ({ art, name }));

// Jawaban di bank soal: nama gambar, warna, bentuk, atau angka. Yang lain (kata atau emoji) tampil apa adanya.
export function pictureOf(text, lang) {
  const word = text.trim().toLowerCase();
  const named = list => list.find(item => item.name.includes(word));
  const label = item => inLang(item.name, lang);
  const picture = named([...STICKERS, ...MORE_PICTURES]);
  if (picture) return { art: picture.art, label: label(picture) };
  const color = named(COLORS);
  if (color) return { color: color.hex, label: label(color) };
  const shape = named(SHAPES);
  if (shape) return { shape: shape.id, label: label(shape) };
  if (/^\d+$/.test(word) && +word <= 20) return { num: +word, label: NUMBER_WORDS[lang][+word] || String(+word) };
  return { text: text.trim(), label: text.trim() };
}

export const ROLES = {
  ayah: ['Ayah', 'Dad'], ibu: ['Ibu', 'Mom'], kakak: ['Kakak', 'Big sibling'], adik: ['Adik', 'Little sibling'],
  kakek: ['Kakek', 'Grandpa'], nenek: ['Nenek', 'Grandma'], paman: ['Paman', 'Uncle'], bibi: ['Bibi', 'Aunt'],
};

export const DEFAULT_FAMILY = [
  { id: 'ayah', art: 'man', on: true }, { id: 'ibu', art: 'woman', on: true }, { id: 'kakak', art: 'girl', on: true }, { id: 'adik', art: 'boy', on: true },
  { id: 'kakek', art: 'old-man', on: true }, { id: 'nenek', art: 'old-woman', on: true }, { id: 'paman', art: 'man-beard', on: false }, { id: 'bibi', art: 'woman-curly-hair', on: false },
].map(m => ({ name: '', photo: '', ...m }));

const RELATIONS = {
  ayah: ['Siapa suaminya Ibu?', "Who is Mom's husband?"], ibu: ['Siapa istrinya Ayah?', "Who is Dad's wife?"],
  kakek: ['Siapa ayahnya Ayah?', "Who is Dad's dad?"], nenek: ['Siapa ibunya Ayah?', "Who is Dad's mom?"],
  kakak: ['Siapa saudara yang lebih tua?', 'Who is the older sibling?'], adik: ['Siapa saudara yang lebih muda?', 'Who is the younger sibling?'],
};

export const pick = (list, rng) => list[Math.floor(rng() * list.length)];

export function shuffle(list, rng = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function choose(pool, count, rng, view) {
  const chosen = shuffle(pool, rng).slice(0, count);
  const answer = pick(chosen, rng);
  return { answer, options: chosen.map(item => ({ ...view(item), ok: item === answer })) };
}

// Angka diacak, tetapi tidak pernah langsung tersusun benar.
function scramble(items, rng) {
  const ranked = items.map((item, rank) => ({ ...item, rank }));
  const mixed = shuffle(ranked, rng);
  return mixed.every((item, i) => item.rank === i) ? [...ranked.slice(1), ranked[0]] : mixed;
}

const picture = lang => item => ({ art: item.art, label: inLang(item.name, lang) });
const find = (name, lang) => (lang === 'en' ? `${name === 'scissors' ? 'Where are' : 'Where is'} the ${name}?` : `Mana ${name}?`);
const findPicture = (pool, count, rng, lang) => {
  const { answer, options } = choose(pool, count, rng, picture(lang));
  return { prompt: find(inLang(answer.name, lang), lang), kind: 'choice', options };
};

const MAKERS = {
  angka(level, rng, lang) {
    const numbers = level === 2 ? shuffle(range(1, 10), rng).slice(0, 5).sort((a, b) => a - b) : range(1, level ? 5 : 3);
    const prompt = level === 2 ? ['Urutkan angka dari yang paling kecil!', 'Put the numbers in order, smallest first!']
      : [`Urutkan angka dari 1 sampai ${numbers.length}!`, `Put the numbers in order from 1 to ${numbers.length}!`];
    return { prompt: inLang(prompt, lang), kind: 'order', options: scramble(numbers.map(n => ({ num: n, label: NUMBER_WORDS[lang][n] })), rng) };
  },
  hitung(level, rng, lang) {
    const [min, max] = [[1, 3], [1, 5], [4, 10]][level];
    const count = pick(range(min, max), rng);
    const thing = pick(THINGS.filter(t => ['red-apple', 'soccer-ball', 'balloon', 'automobile', 'banana'].includes(t.art)), rng);
    const near = shuffle(range(min, max).filter(n => n !== count), rng).sort((a, b) => Math.abs(a - count) - Math.abs(b - count)).slice(0, 2);
    return {
      prompt: inLang([`Ada berapa ${thing.name[0]}?`, `How many ${thing.name[1]}s do you see?`], lang), kind: 'choice', stimulus: Array(count).fill({ art: thing.art }),
      options: [count, ...near].sort((a, b) => a - b).map(n => ({ num: n, label: NUMBER_WORDS[lang][n], ok: n === count })),
    };
  },
  warna(level, rng, lang) {
    const { answer, options } = choose(COLORS.slice(0, [4, 8, 11][level]), [3, 4, 6][level], rng, c => ({ color: c.hex, label: inLang([`balon ${c.name[0]}`, `${c.name[1]} balloon`], lang) }));
    return { prompt: inLang([`Mana balon warna ${answer.name[0]}?`, `Which balloon is ${answer.name[1]}?`], lang), kind: 'choice', options };
  },
  benda: (level, rng, lang) => findPicture(THINGS, level ? 4 : 3, rng, lang),
  hewan: (level, rng, lang) => findPicture(ANIMALS, level ? 4 : 3, rng, lang),
  keluarga(level, rng, lang, family) {
    const role = m => inLang(ROLES[m.id], lang);
    const members = family.filter(m => m.on);
    const named = members.filter(m => m.name.trim());
    const related = members.filter(m => RELATIONS[m.id]);
    const answer = pick(level === 1 && named.length ? named : level === 2 && related.length ? related : members, rng);
    const byName = level === 1 && answer.name.trim();
    const same = m => byName && m.name.trim().toLowerCase() === answer.name.trim().toLowerCase();
    const others = shuffle(members.filter(m => m !== answer && !same(m)), rng).slice(0, [2, 3, 4][level]);
    const who = role(answer).includes('sibling') ? `the ${role(answer).toLowerCase()}` : role(answer);
    return {
      prompt: byName ? inLang([`Mana yang namanya ${byName}?`, `Who is called ${byName}?`], lang)
        : level === 2 && RELATIONS[answer.id] ? inLang(RELATIONS[answer.id], lang) : inLang([`Mana ${role(answer)}?`, `Where is ${who}?`], lang),
      kind: 'choice', options: shuffle([answer, ...others], rng).map(m => ({ art: m.art, photo: m.photo, label: role(m), ok: m === answer })),
    };
  },
  bentuk(level, rng, lang) {
    const { answer, options } = choose(SHAPES.slice(0, [3, 5, 8][level]), [3, 4, 5][level], rng, s => ({ shape: s.id, label: inLang(s.name, lang) }));
    return { prompt: find(inLang(answer.name, lang), lang), kind: 'choice', options };
  },
  ukuran(level, rng, lang) {
    const thing = pick([...THINGS.slice(0, 5), ...ANIMALS.slice(0, 4)], rng);
    const [id, en] = thing.name;
    const sizes = [[45, 100], [40, 68, 100], [34, 54, 76, 100]][level];
    const items = sizes.map((size, i) => ({ art: thing.art, size, label: inLang([`${id} ukuran ${i + 1}`, `${en}, size ${i + 1}`], lang) }));
    if (level === 2) return { prompt: inLang([`Urutkan ${id} dari yang paling kecil!`, `Put the ${en}s in order, smallest first!`], lang), kind: 'order', options: scramble(items, rng) };
    const big = rng() < 0.5;
    return {
      prompt: inLang([`Mana ${id} yang ${level ? 'paling ' : ''}${big ? 'besar' : 'kecil'}?`, `Which ${en} is ${level ? 'the ' : ''}${big ? 'big' : 'small'}${level ? (big ? 'gest' : 'est') : (big ? 'ger' : 'er')}?`], lang), kind: 'choice',
      options: shuffle(items.map(o => ({ ...o, ok: o.size === (big ? 100 : sizes[0]) })), rng),
    };
  },
  pola(level, rng, lang) {
    const view = picture(lang);
    const things = shuffle([...THINGS.slice(0, 5), ...ANIMALS.slice(0, 5)], rng).slice(0, 3);
    if (level === 0) {
      return { prompt: inLang(['Mana gambar yang sama?', 'Which picture is the same?'], lang), kind: 'choice', stimulus: [view(things[0])], options: shuffle(things, rng).map(t => ({ ...view(t), ok: t === things[0] })) };
    }
    const unit = level === 1 ? 2 : 3;
    const shown = range(0, level === 1 ? 4 : 6).map(i => things[i % unit]);
    const next = things[shown.length % unit];
    return { prompt: inLang(['Setelah ini gambar apa?', 'Which picture comes next?'], lang), kind: 'choice', stimulus: [...shown.map(view), { blank: true }], options: shuffle(things, rng).map(t => ({ ...view(t), ok: t === next })) };
  },
};

// ---------- Soal dari bank soal ----------
// Jenis dan tingkat ini seluruhnya dari bank soal. Yang lain dibuat otomatis, dengan soal bank ikut dicampurkan.
const BANK_ONLY = { hewan: [1, 2], benda: [2], gerak: [0, 1, 2], umum: [0, 1, 2] };
const MIX = 0.35;

function fromBank(row, rows, rng, lang) {
  const prompt = inLang(row.ask, lang);
  const view = picture(lang);
  const shown = row.picture && pictureOf(row.picture, lang);
  if (row.skill === 'gerak') return { prompt, picture: shown || pictureOf('tepuk tangan', lang), kind: 'act', options: [] };
  const right = pictureOf(row.right, lang);
  // Tanpa jawaban salah, pilihannya diambil dari jawaban soal lain yang sejenis.
  const others = row.wrong.length ? row.wrong : shuffle(rows.filter(r => r !== row && r.right).map(r => r.right), rng);
  const wrong = [];
  for (const o of others.map(text => pictureOf(text, lang))) if (wrong.length < (row.level ? 3 : 2) + (row.wrong.length ? 1 : 0) && ![right, ...wrong].some(x => x.label === o.label)) wrong.push(o);
  while (!wrong.length) { const o = view(pick(THINGS, rng)); if (o.label !== right.label) wrong.push(o); }
  return { prompt, kind: 'choice', stimulus: shown ? [shown] : undefined, options: shuffle([{ ...right, ok: true }, ...wrong.map(o => ({ ...o, ok: false }))], rng) };
}

// asked = soal yang baru saja keluar, supaya tidak langsung berulang.
export function makeChallenge(skill, level, { rng = Math.random, lang = 'id', family = DEFAULT_FAMILY, bank = [], asked = [] } = {}) {
  const only = BANK_ONLY[skill]?.includes(level);
  const mine = bank.filter(r => r.skill === skill);
  const same = mine.filter(r => r.level === level);
  const rows = same.length || MAKERS[skill] ? same : mine;
  if (rows.length && (only || rng() < MIX)) {
    const fresh = rows.filter(r => !asked.includes(inLang(r.ask, lang)));
    return { skill, ...fromBank(pick(fresh.length ? fresh : rows, rng), rows, rng, lang) };
  }
  // Bank soal tidak terbaca (misalnya belum terunduh): pakai soal nama benda.
  return { skill, ...(MAKERS[skill] || MAKERS.benda)(level, rng, lang, family) };
}

// Pilih keahlian yang aktif, sebisa mungkin berbeda dari tantangan sebelumnya.
export function nextSkill(skills, lastId, rng = Math.random) {
  const on = SKILLS.map(s => s.id).filter(id => skills[id].on);
  const fresh = on.filter(id => id !== lastId);
  return pick(fresh.length ? fresh : on, rng);
}
