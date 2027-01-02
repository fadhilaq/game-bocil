// Semua kalimat tetap dalam permainan yang perlu direkam. `node tools/voice-lines.mjs` mencetaknya sebagai JSON: { folder permainan: { id, en } }.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NUMBER_WORDS, SKILLS, STICKERS, inLang, makeChallenge } from '../shared/js/challenges.js';
import { readBank } from '../ular-tangga/js/bank.js';
import { TEXT } from '../ular-tangga/js/text.js';
import { TEXT as PUPFIGHT } from '../pupfight/js/text.js';
import { WORDS } from '../pupfight/js/words.js';
import { TEXT as JET } from '../jet-bocil/js/text.js';
import { WORDS as JET_WORDS } from '../jet-bocil/js/words.js';
import { TOPICS, makeQuestion } from '../shared/js/flight/quiz.js';

const bank = readBank(readFileSync(new URL('../ular-tangga/questions/bank-soal.xlsx', import.meta.url))).anak;

export function voiceLines(lang) {
  const tx = TEXT[lang];
  const lines = new Set(NUMBER_WORDS[lang].slice(1));
  for (const row of bank) lines.add(inLang(row.ask, lang));
  // Soal dibuat acak, jadi diulang sampai semua kemungkinan pasti muncul.
  for (const { id } of SKILLS) for (const level of [0, 1, 2]) for (let i = 0; i < 4000; i++) lines.add(makeChallenge(id, level, { lang }).prompt);
  for (const name of [...tx.names, tx.monkey]) lines.add(name);
  for (const name of tx.names) for (const say of [tx.sayStart, tx.sayTurn, tx.sayWin]) lines.add(say(name));
  for (let a = 1; a <= 6; a++) {
    lines.add(tx.sayDice([a], a));
    for (let b = 1; b <= 6; b++) lines.add(tx.sayDice([a, b], a + b));
  }
  for (const s of STICKERS) { const what = inLang(s.name, lang); lines.add(what); lines.add(tx.sayPrize(what)); }
  for (const type of ['ladder', 'snake', 'quiz']) { lines.add(tx[type].yes); lines.add(tx[type].no); }
  for (const key of ['sayAgain', 'harder', 'sayRisk', 'sayLadder', 'saySnake', 'sayTeamWin', 'sayMonkeyWin', 'yesAgain', 'noBonus', 'timeUp', 'tryAgain']) lines.add(tx[key]);
  return [...lines].sort();
}

// Semua kalimat sebuah permainan pesawat, termasuk soalnya.
function flightLines(text, words, lang) {
  const tx = text[lang];
  const spoken = Object.keys(tx).filter(k => /^say/.test(k)).flatMap(k => (typeof tx[k] === 'string' ? tx[k] : Object.values(tx[k])));
  const lines = new Set([tx.tryAgain, ...spoken]);
  const numbers = NUMBER_WORDS[lang];
  for (let n = 1; n <= 12; n++) lines.add(tx.sayFind(numbers[n]));
  for (let n = 1; n <= 7; n++) lines.add(tx.sayCount(numbers[n], numbers[n + 5]));
  for (const [word] of words[lang]) { lines.add(tx.sayWord(word)); for (const a of word) lines.add(tx.sayLetter(a)); }
  for (const { id } of TOPICS) for (const level of [0, 1]) for (let i = 0; i < 3000; i++) lines.add(makeQuestion({ on: { [id]: true }, level, lang }).prompt);
  return [...lines].sort();
}

// Pupfight juga memakai rekaman Ular Tangga, dan Jet Bocil memakai rekaman keduanya, jadi hanya kalimat yang belum ada di sana yang direkam.
const without = (lines, ...shared) => { const has = new Set(shared.flat()); return lines.filter(line => !has.has(line)); };
export const pupfightLines = lang => without(flightLines(PUPFIGHT, WORDS, lang), voiceLines(lang));
export const jetLines = lang => without(flightLines(JET, JET_WORDS, lang), voiceLines(lang), pupfightLines(lang));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const both = lines => ({ id: lines('id'), en: lines('en') });
  console.log(JSON.stringify({ 'ular-tangga': both(voiceLines), 'pupfight': both(pupfightLines), 'jet-bocil': both(jetLines) }));
}
