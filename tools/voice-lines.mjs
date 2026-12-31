// Semua kalimat tetap dalam permainan yang perlu direkam. `node tools/voice-lines.mjs` mencetaknya sebagai JSON.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NUMBER_WORDS, SKILLS, STICKERS, inLang, makeChallenge } from '../ular-tangga/js/challenges.js';
import { readBank } from '../ular-tangga/js/bank.js';
import { TEXT } from '../ular-tangga/js/text.js';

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

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify({ id: voiceLines('id'), en: voiceLines('en') }));
