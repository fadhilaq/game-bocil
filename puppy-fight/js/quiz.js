// Soal untuk Puppy Fight. Sebagian besar memakai soal bersama; angka dan huruf ditambahkan di sini.
import { NUMBER_WORDS, SKILLS, inLang, makeChallenge, pick, shuffle } from '../../shared/js/challenges.js';

const shared = id => { const { name, art } = SKILLS.find(s => s.id === id); return { id, name, art }; };
export const TOPICS = [
  { id: 'angka', name: ['Angka dan berhitung', 'Numbers and counting'], art: 'input-numbers' },
  { id: 'huruf', name: ['Huruf', 'Letters'], letter: 'A' },
  shared('warna'), shared('hewan'), shared('benda'), shared('bentuk'),
];

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
// Huruf yang mirip tidak muncul bersama di tingkat mudah.
const ALIKE = ['BDPR', 'CGOQ', 'EF', 'IJLT', 'MNW', 'UV', 'KX', 'VWY', 'SZ'];
const alike = (a, b) => ALIKE.some(set => set.includes(a) && set.includes(b));

const MAKERS = {
  angka(level, rng, lang) {
    if (rng() < 0.5) return makeChallenge('hitung', level, { rng, lang });
    const numbers = shuffle(Array.from({ length: level ? 10 : 5 }, (_, i) => i + 1), rng).slice(0, 3 + level);
    const answer = pick(numbers, rng);
    const word = NUMBER_WORDS[lang][answer];
    return { prompt: inLang([`Mana angka ${word}?`, `Where is the number ${word}?`], lang), options: numbers.map(n => ({ num: n, label: NUMBER_WORDS[lang][n], ok: n === answer })) };
  },
  huruf(level, rng, lang) {
    const answer = pick(level ? LETTERS : LETTERS.slice(0, 10), rng);
    const others = shuffle(LETTERS.filter(l => l !== answer && (level || !alike(l, answer))), rng).slice(0, 2 + level);
    return { prompt: inLang([`Mana huruf ${answer}?`, `Where is the letter ${answer}?`], lang), options: shuffle([answer, ...others], rng).map(l => ({ letter: l, label: l, ok: l === answer })) };
  },
};

// level: 0 mudah, 1 sedang. last = soal sebelumnya, supaya topik dan soalnya berganti.
export function makeQuestion({ on, level = 0, lang = 'id', last = {}, rng = Math.random }) {
  const active = TOPICS.map(t => t.id).filter(id => on[id]);
  const fresh = active.filter(id => id !== last.topic);
  const topic = pick(fresh.length ? fresh : active, rng);
  let c;
  for (let i = 0; i < 20 && (!c || c.prompt === last.prompt); i++) c = MAKERS[topic] ? MAKERS[topic](level, rng, lang) : makeChallenge(topic, level, { rng, lang });
  return { ...c, kind: 'choice', topic };
}
