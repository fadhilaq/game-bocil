// Bank soal: mengubah isi questions/bank-soal.xlsx menjadi soal, dan mencatat baris yang tidak bisa dipakai.
// Murni (tanpa DOM) supaya mudah diuji.
import { LEVELS, SKILLS, pictureOf } from '../../shared/js/challenges.js';
import { readXlsx } from './xlsx.js';

export const emptyBank = () => ({ anak: [], dewasa: [], medis: [], problems: [] });

const clean = text => (text || '').trim().toLowerCase().replace(/\s+/g, ' ');
const levelOf = text => Math.max(...Object.values(LEVELS).map(names => names.findIndex(n => clean(n) === clean(text))));
const WRONG = [1, 2, 3];

// Setiap pembaca baris mengembalikan soal, atau teks: alasan baris itu dilewati.
const READERS = {
  Anak: ['anak', ['jenis', 'tingkat', 'soal', 'benar'], cell => {
    const skill = SKILLS.find(s => [s.id, ...s.name].some(n => clean(n) === clean(cell('jenis'))))?.id;
    if (!skill) return 'jenis';
    const right = cell('benar');
    const wrong = WRONG.map(n => cell(`salah ${n}`)).filter(Boolean);
    if (skill !== 'gerak' && !right) return 'benar';
    const labels = [right, ...wrong].map(text => clean(pictureOf(text, 'id').label));
    if (right && new Set(labels).size !== labels.length) return 'sama';
    return { skill, picture: cell('gambar'), right, wrong };
  }],
  Dewasa: ['dewasa', ['tingkat', 'soal', 'benar', 'salah 1', 'salah 2', 'salah 3'], cell => fourAnswers(cell)],
  Medis: ['medis', ['bidang', 'tingkat', 'soal', 'benar', 'salah 1', 'salah 2', 'salah 3'], cell => (cell('bidang') ? fourAnswers(cell, { field: cell('bidang') }) : 'bidang')],
};

function fourAnswers(cell, more) {
  const columns = ['benar', ...WRONG.map(n => `salah ${n}`)];
  const answers = columns.map(name => [cell(name), cell(`${name} (inggris)`) || cell(name)]);
  if (!answers[0][0]) return 'benar';
  if (answers.some(a => !a[0])) return 'salah';
  if ([0, 1].some(lang => new Set(answers.map(a => clean(a[lang]))).size < 4)) return 'sama';
  return { ...more, answers };
}

export function readBank(bytes) {
  const sheets = readXlsx(bytes);
  const bank = emptyBank();
  for (const [name, [key, needed, read]] of Object.entries(READERS)) {
    const rows = Object.entries(sheets).find(([title]) => clean(title) === clean(name))?.[1];
    if (!rows) { bank.problems.push({ sheet: name, why: 'lembar' }); continue; }
    const heads = (rows[0] || []).map(clean);
    const missing = needed.filter(h => !heads.includes(h));
    if (missing.length) { bank.problems.push({ sheet: name, why: 'kolom', what: missing.join(', ') }); continue; }
    rows.slice(1).forEach((row, i) => {
      const cell = head => (row[heads.indexOf(head)] || '').trim();
      if (!heads.some((h, n) => h !== 'aktif' && row[n]) || ['tidak', 'no'].includes(clean(cell('aktif')))) return;
      const level = levelOf(cell('tingkat'));
      const found = !cell('soal') ? 'soal' : level < 0 ? 'tingkat' : read(cell);
      if (typeof found === 'string') bank.problems.push({ sheet: name, row: i + 2, why: found });
      else bank[key].push({ level, ask: [cell('soal'), cell('soal (inggris)') || cell('soal')], ...found });
    });
  }
  if (!bank.anak.length && !bank.dewasa.length && !bank.medis.length && bank.problems.filter(p => p.why === 'lembar').length === 3) throw new Error('bukan bank soal');
  return bank;
}

// Bidang medis yang ada di bank soal, menurut urutan di file.
export const fieldsOf = bank => [...new Set(bank.medis.map(q => q.field))];
