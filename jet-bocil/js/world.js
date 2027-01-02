// Mesin perang Jet Bocil dan kekuatannya. Cara kerjanya ada di shared/js/flight/world.js.
import { makeRules } from '../../shared/js/flight/world.js';
import { LEVELS } from './levels.js';

// Ukuran semua gambar dan sasarannya. Hanya raja yang memakai ukuran penuh, supaya terasa besar.
export const SIZES = { player: 0.72, enemy: 0.72, giant: 0.85, shot: 0.6 };
export const sizeOf = kind => (kind === 'boss' || !('r' in KINDS[kind]) ? 1 : KINDS[kind].big ? SIZES.giant : SIZES.enemy);

const KINDS = {
  drone: { hp: 2, r: 25, speed: 1.15, sway: 18, move: 'drift' },
  fighter: { hp: 3, r: 30, speed: 1.05, sway: 36, move: 'drift', shoot: 'aim' },
  heli: { hp: 4, r: 32, speed: 0.85, sway: 0, move: 'cross', shoot: 'aim' },
  tank: { hp: 4, r: 32, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  launcher: { hp: 4, r: 36, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  cannon: { hp: 5, r: 36, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  boat: { hp: 3, r: 32, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  ship: { hp: 6, r: 40, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  sub: { hp: 5, r: 38, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  satellite: { hp: 2, r: 32, speed: 1, sway: 20, move: 'drift' },
  raider: { hp: 3, r: 30, speed: 1.1, sway: 40, move: 'drift', shoot: 'aim' },
  orb: { hp: 4, r: 32, speed: 0.8, sway: 0, move: 'cross', shoot: 'beam' },
  gunship: { r: 54, big: 34 },
  megatank: { r: 60, big: 40, low: true },
  bomber: { r: 60, big: 36 },
  howitzer: { r: 62, big: 40, low: true },
  megasub: { r: 62, big: 42, low: true },
  cruiser: { r: 60, big: 38 },
  sentinel: { r: 58, big: 40 },
  battleship: { r: 62, big: 44, low: true },
  boss: { hp: 130, r: 84, speed: 1, sway: 0, move: 'boss' },
  // Setiap raja menyerang dengan caranya sendiri. Raja darat dan laut ada jauh di bawah, jadi tidak bisa ditabrak.
  fortress: {},
  colossus: { low: true, plan: ['rain', 'fan', 'beam'] },
  leviathan: { low: true, plan: ['fan', 'crew', 'beam'], crew: 'drone' },
  mothership: { plan: ['crew', 'beam', 'fan', 'rain'], crew: 'satellite' },
};

export const ENEMIES = Object.fromEntries(Object.entries(KINDS).map(([kind, own]) => [kind, own.r ? { ...own, r: own.r * sizeOf(kind) } : own]));

const HAZARDS = {
  storm: { r: 32, speed: 0.95, sway: 16 },
  zeppelin: { r: 32, speed: 0.8, sway: 22 },
  spout: { r: 32, speed: 0.95, sway: 42 },
  rock: { r: 30, speed: 1.15, sway: 0 },
  mine: { r: 28, speed: 0.85, sway: 30 },
};

// Soal dibuat jarang: hatinya lima, peti soal datang setiap 34 detik. Hadiah dari raksasa kecil langsung didapat.
export const RULES = makeRules({
  hearts: 5, levelAt: LEVELS.levelAt, enemies: ENEMIES, hazards: HAZARDS, armed: true, rush: 0.85, spread: 1.9, party: 7, sizes: SIZES, reach: 18,
  guns: { every: 0.17, speed: 760 }, missiles: { every: 2.2, power: 4, speed: 470 }, gifts: { first: 16, every: 34, bonus: true },
});
