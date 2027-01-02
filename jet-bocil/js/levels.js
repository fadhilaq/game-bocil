// Medan perang Jet Bocil. Satu dunia dengan lima level; setiap level punya tempat dan mesin perang sendiri.
// Urutan dan kuncinya diatur di shared/js/flight/levels.js. Dunia baru cukup ditambahkan di sini.
import { makeLevels } from '../../shared/js/flight/levels.js';

export const WORLDS = [
  {
    id: 'front', boss: 'fortress', mission: 'rescue', hazards: ['storm', 'mine'], friends: ['capsule'],
    stages: {
      1: { place: 'hills', enemies: ['drone', 'fighter', 'heli'], minis: ['gunship'] },
      2: { place: 'desert', enemies: ['tank', 'fighter', 'heli'], minis: ['megatank'] },
      3: { place: 'storm', enemies: ['drone', 'drone', 'heli'], minis: [] },
      4: { place: 'sea', enemies: ['ship', 'fighter', 'heli'], minis: ['battleship', 'gunship'] },
      5: { place: 'base', enemies: ['fighter', 'tank', 'heli'], minis: ['megatank'] },
    },
  },
];

export const LEVELS = makeLevels(WORLDS, { miniFrom: 0 });
