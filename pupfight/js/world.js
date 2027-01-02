// Musuh dan rintangan Pupfight. Cara kerjanya ada di shared/js/flight/world.js.
import { makeRules, newWorld as makeWorld } from '../../shared/js/flight/world.js';
import { levelAt } from './levels.js';

// move: drift = turun sambil bergoyang, cross = masuk dari samping, ground = diam di tanah.
// shoot: aim = melempar ke arah pesawat, beam = sinar lurus ke bawah yang didahului peringatan.
export const ENEMIES = {
  cat: { hp: 1, r: 27, speed: 1.15, sway: 14, move: 'drift' },
  monkey: { hp: 2, r: 32, speed: 0.75, sway: 38, move: 'drift', shoot: 'aim' },
  frog: { hp: 2, r: 30, speed: 0.9, sway: 0, move: 'cross', shoot: 'beam' },
  penguin: { hp: 1, r: 30, speed: 1, sway: 20, move: 'drift' },
  seal: { hp: 2, r: 30, speed: 0.9, sway: 36, move: 'drift', shoot: 'aim' },
  crab: { hp: 1, r: 30, speed: 1.1, sway: 0, move: 'cross', shoot: 'beam' },
  tank: { hp: 2, r: 32, speed: 1, sway: 10, move: 'drift', shoot: 'aim' },
  bunker: { hp: 2, r: 32, speed: 1, sway: 0, move: 'ground', shoot: 'beam' },
  truck: { hp: 1, r: 32, speed: 1.1, sway: 0, move: 'cross' },
  rocket: { hp: 1, r: 28, speed: 1.3, sway: 8, move: 'drift', shoot: 'aim' },
  asteroid: { hp: 1, r: 29, speed: 0.9, sway: 24, move: 'drift' },
  ufo: { hp: 2, r: 30, speed: 1, sway: 0, move: 'cross', shoot: 'beam' },
  fire: { hp: 2, r: 34, speed: 1, sway: 0, move: 'ground' },
  boss: { hp: 60, r: 80, speed: 1, sway: 0, move: 'boss' },
};

// Rintangan tidak bisa dipukul, hanya dihindari.
export const HAZARDS = {
  storm: { r: 32, speed: 0.95, sway: 16 },
  tornado: { r: 32, speed: 1.05, sway: 46 },
  paraglider: { r: 32, speed: 0.75, sway: 0, cross: 0.9 },
  parachute: { r: 32, speed: 0.9, sway: 34 },
  banner: { r: 22, speed: 0.7, sway: 0, cross: 1.25, long: 82 },
  smoke: { r: 30, speed: 1, sway: 30 },
  rock: { r: 30, speed: 1.35, sway: 10 },
};

export const RULES = makeRules({ levelAt, enemies: ENEMIES, hazards: HAZARDS });
export const newWorld = options => makeWorld(RULES, options);
