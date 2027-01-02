// Medan perang Jet Bocil: udara, darat, laut dan luar angkasa, masing-masing lima level dengan rajanya sendiri di level terakhir.
// Urutan dan kuncinya diatur di shared/js/flight/levels.js. Setiap level punya tempat (terrain.js) dan mesin perang sendiri; musuh pertama adalah yang paling sering datang.
import { makeLevels } from '../../shared/js/flight/levels.js';

export const WORLDS = [
  {
    id: 'air', icon: 'fighter', boss: 'fortress', mission: 'rescue', hazards: ['storm', 'mine'], friends: ['capsule'],
    stages: {
      1: { place: 'hills', enemies: ['drone', 'fighter', 'heli'], minis: ['gunship'] },
      2: { place: 'clouds', enemies: ['fighter', 'drone', 'heli'], minis: ['bomber'] },
      3: { place: 'storm', enemies: ['drone', 'drone', 'heli'], minis: [] },
      4: { place: 'canyon', enemies: ['heli', 'fighter', 'drone'], minis: ['bomber', 'gunship'] },
      5: { place: 'sunset', enemies: ['fighter', 'drone', 'heli'], minis: ['gunship'] },
    },
  },
  {
    id: 'ground', icon: 'tank', boss: 'colossus', mission: 'rescue', hazards: ['zeppelin', 'mine'], friends: ['capsule'],
    stages: {
      1: { place: 'desert', enemies: ['tank', 'fighter', 'heli'], minis: ['megatank'] },
      2: { place: 'snow', enemies: ['launcher', 'tank', 'heli'], minis: ['howitzer'] },
      3: { place: 'volcano', enemies: ['drone', 'drone', 'heli'], minis: [] },
      4: { place: 'forest', enemies: ['cannon', 'launcher', 'heli'], minis: ['megatank', 'howitzer'] },
      5: { place: 'base', enemies: ['tank', 'launcher', 'fighter'], minis: ['megatank'] },
    },
  },
  {
    id: 'water', icon: 'ship', boss: 'leviathan', mission: 'rescue', hazards: ['storm', 'spout'], friends: ['capsule'],
    stages: {
      1: { place: 'sea', enemies: ['boat', 'ship', 'heli'], minis: ['battleship'] },
      2: { place: 'ice', enemies: ['sub', 'boat', 'drone'], minis: ['megasub'] },
      3: { place: 'squall', enemies: ['drone', 'drone', 'heli'], minis: [] },
      4: { place: 'harbor', enemies: ['ship', 'boat', 'fighter'], minis: ['megasub', 'battleship'] },
      5: { place: 'deep', enemies: ['boat', 'sub', 'heli'], minis: ['battleship'] },
    },
  },
  {
    id: 'space', icon: 'raider', boss: 'mothership', mission: 'rescue', hazards: ['rock', 'rock', 'mine'], friends: ['capsule'],
    stages: {
      1: { place: 'stars', enemies: ['satellite', 'raider', 'orb'], minis: ['cruiser'] },
      2: { place: 'moon', enemies: ['raider', 'satellite', 'orb'], minis: ['sentinel'] },
      3: { place: 'belt', enemies: ['satellite', 'satellite', 'raider'], minis: [] },
      4: { place: 'mars', enemies: ['orb', 'raider', 'satellite'], minis: ['sentinel', 'cruiser'] },
      5: { place: 'station', enemies: ['raider', 'orb', 'satellite'], minis: ['cruiser'] },
    },
  },
];

export const LEVELS = makeLevels(WORLDS, { miniFrom: 0 });
