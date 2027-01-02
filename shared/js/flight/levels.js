// Urutan level, kunci level dan kata yang dieja, dipakai semua permainan pesawat.
// Setiap dunia punya lima level: 1, 2, 4 kumpulkan bintang, 3 misi khusus, 5 lawan raksasa.
// type: fly (bintang), rescue (selamatkan teman sesuai urutan angka), show (lewati ring), fire (padamkan api), boss (raksasa di akhir).
export const STAGES = 5;
export const labelOf = i => `${Math.floor(i / STAGES) + 1}-${i % STAGES + 1}`;

const GOALS = { 1: 20, 2: 25, 4: 30, 5: 16 };
const MISSION_GOALS = { rescue: 6, show: 8, fire: 18 };
// Bos kecil muncul setelah bagian ini dari tujuan tercapai.
const MINIS = { 1: [0.5], 2: [0.5], 4: [0.35, 0.7], 5: [0.5] };

// worlds: daftar dunia permainan itu. Isi sebuah dunia (place, enemies, minis, hazards) bisa diganti untuk satu level lewat dunia.stages[1..5].
// lane (boleh kosong) = lebar layar => [kiri, kanan], jalur kapal dan kendaraan di tempat itu.
// miniFrom = level pertama yang punya bos kecil.
export function makeLevels(worlds, { miniFrom = 1 } = {}) {
  const COUNT = worlds.length * STAGES;
  function levelAt(i) {
    const world = worlds[Math.floor(i / STAGES)];
    const stage = i % STAGES + 1;
    const type = stage === 3 ? world.mission : stage === 5 ? 'boss' : 'fly';
    const { place, enemies, minis, hazards, lane } = { place: world.id, ...world, ...world.stages?.[stage] };
    return { i, label: labelOf(i), world, place, stage, type, enemies, hazards, lane, miniKinds: minis, goal: MISSION_GOALS[type] || GOALS[stage], minis: (i >= miniFrom && MINIS[stage]) || [] };
  }
  // done = { '1-1': 2, ... } berapa kali setiap level selesai. Level terbuka kalau level sebelumnya sudah selesai.
  const isOpen = (i, done, all = false) => all || i === 0 || Boolean(done[labelOf(i)]) || Boolean(done[labelOf(i - 1)]);
  function nextLevel(done) {
    for (let i = 0; i < COUNT; i++) if (!done[labelOf(i)]) return i;
    return 0;
  }
  return { WORLDS: worlds, STAGES, COUNT, labelOf, levelAt, isOpen, nextLevel };
}

// Kata yang hurufnya dikumpulkan di sebuah level. words = { id: [[kata, gambar], ...], en: [...] }.
// Level yang diulang mendapat kata lain, supaya tidak itu-itu saja.
export function wordFor(words, level, times, lang) {
  const list = words[lang];
  const [word, picture] = list[(level + times * 7) % list.length];
  return { word, picture };
}
