// Catatan pemain: jawaban, tingkat otomatis, soal ulangan, stiker, dan hasil permainan.
// Fungsi di sini murni (tanpa DOM dan tanpa penyimpanan) supaya mudah diuji.
import { SKILLS, STICKERS, pick } from '../../shared/js/challenges.js';
import { TEXT } from './text.js';

export const newRecords = () => ({ players: {}, history: [] });

// Nama bawaan (Adik/Kiddo) tetap pemain yang sama dalam kedua bahasa.
export function profileKey(name) {
  const clean = name.trim();
  for (const { names } of Object.values(TEXT)) if (names.includes(clean)) return `#${names.indexOf(clean)}`;
  return clean.toLowerCase();
}

export function profileOf(records, { name, token, adult }) {
  const profile = records.players[profileKey(name)] ??= { games: 0, wins: 0, teamWins: 0, stickers: {}, skills: {}, review: [] };
  return Object.assign(profile, { name: name.trim(), token, adult: Boolean(adult) });
}

// ---------- Tingkat otomatis ----------
export const UP_AFTER = 3; // benar berturut-turut
export const DOWN_AFTER = 2; // salah berturut-turut

// base = tingkat pilihan orang tua. Kalau diganti, tingkat otomatis mulai lagi dari sana.
export function levelFor(profile, id, base) {
  const skill = profile.skills[id];
  return skill && skill.base === base ? skill.level : base;
}

// result: 'first' = langsung benar, 'later' = benar setelah mencoba lagi, 'wrong' = salah.
// Soal lemparan tambahan sengaja lebih sulit, jadi tidak mengubah tingkat.
export function recordAnswer(profile, id, base, result, { extra = false } = {}) {
  const skill = profile.skills[id] ??= { base, level: base, up: 0, down: 0, recent: [] };
  if (skill.base !== base) Object.assign(skill, { base, level: base, up: 0, down: 0 });
  skill.recent = [...skill.recent, result === 'first' ? 1 : 0].slice(-10);
  if (result === 'wrong' && !profile.review.some(r => r.id === id)) profile.review.push({ id, wait: 3 });
  if (extra) return;
  skill.up = result === 'first' ? skill.up + 1 : 0;
  skill.down = result === 'wrong' ? skill.down + 1 : 0;
  const move = skill.up >= UP_AFTER ? 1 : skill.down >= DOWN_AFTER ? -1 : 0;
  if (move) Object.assign(skill, { level: Math.min(2, Math.max(0, skill.level + move)), up: 0, down: 0 });
}

// Jenis soal yang tadi salah keluar lagi beberapa soal kemudian. Dipanggil sekali untuk setiap soal.
export function dueReview(profile, skills) {
  profile.review = profile.review.filter(r => skills[r.id].on).map(r => ({ ...r, wait: r.wait - 1 }));
  const due = profile.review.find(r => r.wait <= 0);
  profile.review = profile.review.filter(r => r !== due);
  return due?.id ?? null;
}

export function reportOf(profile) {
  return SKILLS.map(({ id }) => {
    const { recent = [], level = null } = profile.skills[id] || {};
    const right = recent.filter(Boolean).length;
    const state = recent.length < 4 ? 'few' : right / recent.length >= 0.8 ? 'strong' : right / recent.length < 0.5 ? 'practise' : 'growing';
    return { id, recent, right, level, state };
  });
}

// ---------- Stiker dan hasil ----------
// Stiker baru didahulukan; setelah album penuh, stiker yang sama bertambah jumlahnya.
export function giveSticker(profile, rng = Math.random) {
  const fresh = STICKERS.filter(s => !profile.stickers[s.art]);
  const { art } = pick(fresh.length ? fresh : STICKERS, rng);
  profile.stickers[art] = (profile.stickers[art] || 0) + 1;
  return art;
}

// winner = nomor pemain yang menang; untuk tim, 0 = tim menang dan 1 = monyet menang.
// Setiap anak mendapat stiker, menang atau kalah. Main sendirian tidak masuk hitungan peringkat.
export function finishGame(records, { players, winner, team, size, at }, rng = Math.random) {
  const prizes = [];
  players.forEach((player, i) => {
    const profile = profileOf(records, player);
    if (team) profile.teamWins += winner === 0 ? 1 : 0;
    else if (players.length > 1) {
      profile.games += 1;
      profile.wins += winner === i ? 1 : 0;
    }
    if (!player.adult) prizes.push({ name: player.name, art: giveSticker(profile, rng) });
  });
  records.history = [{ at, size, team: Boolean(team), won: team ? winner === 0 : players[winner].name, names: players.map(p => p.name) }, ...records.history].slice(0, 30);
  return prizes;
}

export const ranking = records => Object.values(records.players).filter(p => p.games || p.teamWins)
  .sort((a, b) => b.wins - a.wins || a.games - b.games || b.teamWins - a.teamWins);
