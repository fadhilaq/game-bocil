// Mesin perang Jet Bocil dan kekuatannya. Cara kerjanya ada di shared/js/flight/world.js.
import { makeRules } from '../../shared/js/flight/world.js';
import { LEVELS } from './levels.js';

export const ENEMIES = {
  drone: { hp: 2, r: 25, speed: 1.15, sway: 18, move: 'drift' },
  fighter: { hp: 3, r: 30, speed: 1.05, sway: 36, move: 'drift', shoot: 'aim' },
  heli: { hp: 4, r: 32, speed: 0.85, sway: 0, move: 'cross', shoot: 'aim' },
  tank: { hp: 4, r: 32, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  ship: { hp: 6, r: 40, speed: 1, sway: 0, move: 'ground', shoot: 'aim', low: true },
  gunship: { r: 54, big: 34 },
  megatank: { r: 60, big: 40, low: true },
  battleship: { r: 62, big: 44, low: true },
  boss: { hp: 130, r: 84, speed: 1, sway: 0, move: 'boss' },
};

const HAZARDS = {
  storm: { r: 32, speed: 0.95, sway: 16 },
  mine: { r: 28, speed: 0.85, sway: 30 },
};

// Soal dibuat jarang: hatinya lima, peti soal datang setiap 34 detik. Hadiah dari raksasa kecil langsung didapat.
export const RULES = makeRules({
  hearts: 5, levelAt: LEVELS.levelAt, enemies: ENEMIES, hazards: HAZARDS, armed: true, rush: 0.85, spread: 1.9, party: 7,
  guns: { every: 0.17, speed: 760 }, missiles: { every: 2.2, power: 4, speed: 470 }, gifts: { first: 16, every: 34, bonus: true },
});
