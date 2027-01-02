// Dunia Pupfight: empat dunia, masing-masing lima level. Urutan dan kuncinya diatur di shared/js/flight/levels.js.
import { makeLevels } from '../../shared/js/flight/levels.js';

export const WORLDS = [
  { id: 'sky', enemies: ['cat', 'monkey', 'frog'], boss: 'boss-sky', minis: ['monkey', 'frog'], mission: 'rescue', hazards: ['storm', 'tornado'], friends: ['rabbit-face', 'panda', 'tiger-face'] },
  { id: 'ocean', enemies: ['penguin', 'seal', 'crab'], boss: 'boss-ocean', minis: ['seal', 'crab'], mission: 'show', hazards: ['paraglider', 'parachute', 'banner'], friends: ['hoop'] },
  { id: 'land', enemies: ['tank', 'bunker', 'truck'], boss: 'boss-land', minis: ['tank', 'truck'], mission: 'fire', hazards: ['smoke'], friends: [] },
  { id: 'space', enemies: ['rocket', 'asteroid', 'ufo'], boss: 'boss-space', minis: ['rocket', 'ufo'], mission: 'rescue', hazards: ['rock', 'rock'], friends: ['cat-face', 'panda', 'rabbit-face'] },
];

export const LEVELS = makeLevels(WORLDS);
export const { COUNT, STAGES, labelOf, levelAt, isOpen, nextLevel } = LEVELS;
