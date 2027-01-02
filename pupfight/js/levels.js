// Dunia dan level. Empat dunia, masing-masing lima level: 1, 2, 4 kumpulkan bintang, 3 misi khusus, 5 lawan raksasa.
// type: fly (bintang), rescue (selamatkan teman sesuai urutan angka, hanya menghindar), show (pertunjukan udara: lewati ring, hanya menghindar), fire (padamkan api), boss (raksasa di akhir).
export const WORLDS = [
  { id: 'sky', enemies: ['cat', 'monkey', 'frog'], boss: 'boss-sky', minis: ['monkey', 'frog'], mission: 'rescue', hazards: ['storm', 'tornado'], friends: ['rabbit-face', 'panda', 'tiger-face'] },
  { id: 'ocean', enemies: ['penguin', 'seal', 'crab'], boss: 'boss-ocean', minis: ['seal', 'crab'], mission: 'show', hazards: ['paraglider', 'parachute', 'banner'], friends: ['hoop'] },
  { id: 'land', enemies: ['tank', 'bunker', 'truck'], boss: 'boss-land', minis: ['tank', 'truck'], mission: 'fire', hazards: ['smoke'], friends: [] },
  { id: 'space', enemies: ['rocket', 'asteroid', 'ufo'], boss: 'boss-space', minis: ['rocket', 'ufo'], mission: 'rescue', hazards: ['rock', 'rock'], friends: ['cat-face', 'panda', 'rabbit-face'] },
];
export const STAGES = 5;
const GOALS = { 1: 20, 2: 25, 4: 30, 5: 16 };
const MISSION_GOALS = { rescue: 6, show: 8, fire: 18 };
// Bos kecil muncul setelah bagian ini dari tujuan tercapai.
const MINIS = { 1: [0.5], 2: [0.5], 4: [0.35, 0.7], 5: [0.5] };

// Urutan level 0 sampai 19; labelnya 1-1 sampai 4-5.
export const COUNT = WORLDS.length * STAGES;
export const labelOf = i => `${Math.floor(i / STAGES) + 1}-${i % STAGES + 1}`;

export function levelAt(i) {
  const world = WORLDS[Math.floor(i / STAGES)];
  const stage = i % STAGES + 1;
  const type = stage === 3 ? world.mission : stage === 5 ? 'boss' : 'fly';
  return { i, label: labelOf(i), world, place: world.id, stage, type, goal: MISSION_GOALS[type] || GOALS[stage], minis: (i && MINIS[stage]) || [] };
}

// done = { '1-1': 2, ... } berapa kali setiap level selesai. Level terbuka kalau level sebelumnya sudah selesai.
export const isOpen = (i, done, all = false) => all || i === 0 || Boolean(done[labelOf(i)]) || Boolean(done[labelOf(i - 1)]);
export function nextLevel(done) {
  for (let i = 0; i < COUNT; i++) if (!done[labelOf(i)]) return i;
  return 0;
}
