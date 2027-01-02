// Jet Bocil. Jalannya permainan ada di shared/js/flight/app.js; di sini hanya bagian khusus Jet Bocil.
import { boom, setTune, sfx, tone } from '../../shared/js/sound.js';
import { startFlight } from '../../shared/js/flight/app.js';
import { BACKUP } from './backup.js';
import { CHAIN } from './blast.js';
import { LEVELS } from './levels.js';
import { SHOP } from './shop.js';
import { itemPicture, loadSprites, svg } from './sprites.js';
import { TEXT } from './text.js';
import { makeView } from './view.js';
import { WORDS } from './words.js';
import { ENEMIES, RULES } from './world.js';

const effects = {
  pop({ kind, model, x, y }, view) {
    if (!CHAIN[kind]) { view.burst(x, y, model === 'ship' ? 1.3 : model === 'drone' ? 0.75 : 1, ENEMIES[model]); boom(model === 'ship' ? 1.3 : 0.9); return; }
    view.chain(x, y, model, kind);
    for (const [at, , , size] of CHAIN[kind]) boom(size, at);
  },
  hit({ x, y }, view) { view.spark(x, y); tone(210, 0, 0.04, 150); },
  blast({ x, y }, view) { view.burst(x, y, 0.4); boom(0.4); },
  launch() { tone(700, 0, 0.3, 180); },
  star() { tone(880, 0, 0.1); tone(1175, 0.07, 0.16); },
  bonus() { sfx.up(); },
  bump({ x, y }, view) { view.burst(x, y, 0.6); boom(0.7); },
  tired({ x, y }, view) { view.burst(x, y, 0.8); boom(1); sfx.down(); },
  rescue() { [523, 659, 880].forEach((f, i) => tone(f, i * 0.08, 0.16)); },
  crack() { tone(620, 0, 0.08, 980); tone(980, 0.06, 0.12); },
  block() { tone(520, 0, 0.1, 260); },
  shoot() { tone(190, 0, 0.12, 90); },
  // Sirene pelan saat raksasa datang.
  mini() { [0, 0.5].forEach(at => tone(220, at, 0.45, 330)); },
  angry() { boom(1.6); },
  letter(event, view, world) { (world.spelled === world.word.length ? [659, 784, 988, 1319] : [659, 988]).forEach((f, i) => tone(f, i * 0.09, 0.16)); },
  zap() { tone(180, 0, 0.3, 70); },
  boss() { [0, 0.7, 1.4].forEach(at => { tone(196, at, 0.6, 294); tone(98, at, 0.6, 73); }); },
};

// Lagu mars sendiri dalam nada minor. Angka = nada MIDI, 0 = diam.
setTune({
  beat: 0.19, bass: 2, lead: ['square', 0.022],
  chords: { Am: [45, 57, 60], F: [41, 57, 60], G: [43, 59, 62], Dm: [38, 57, 62], E: [40, 56, 59] },
  harmony: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'Dm', 'E', 'F', 'G', 'Am', 'Am', 'Dm', 'F', 'E', 'Am'],
  melody: [
    [69, 0, 69, 69, 72, 0, 76, 0], [74, 0, 72, 0, 69, 0, 0, 0], [65, 0, 69, 0, 72, 0, 69, 0], [71, 0, 74, 0, 67, 0, 0, 0],
    [69, 0, 69, 69, 72, 0, 76, 0], [79, 0, 76, 0, 72, 0, 0, 0], [74, 0, 77, 0, 74, 0, 72, 0], [71, 0, 68, 0, 64, 0, 0, 0],
    [77, 0, 77, 76, 72, 0, 69, 0], [79, 0, 79, 77, 74, 0, 71, 0], [76, 0, 72, 0, 69, 0, 72, 0], [76, 0, 0, 0, 0, 0, 0, 0],
    [74, 0, 77, 0, 81, 0, 77, 0], [76, 0, 72, 0, 69, 0, 0, 0], [71, 0, 74, 0, 76, 0, 80, 0], [81, 0, 0, 0, 0, 0, 0, 0],
  ].flat(),
});

// Ikon jet di tombol utama, mengikuti warna tulisannya.
const MARK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l2 6.500 8 7v2.500l-7.500-1.500-.5 3.500 3 2v1.500L12 22l-5 1v-1.500l3-2-.5-3.500L2 17.500V15l8-7z" fill="currentColor"/></svg>';
const PICTURES = { hills: 'fighter', desert: 'tank', sea: 'ship', storm: 'friend-capsule' };

startFlight({
  id: 'jet-bocil', text: TEXT, rules: RULES, levels: LEVELS, shop: SHOP, backup: BACKUP, words: WORDS,
  sprites: { svg, itemPicture, loadSprites }, makeView, effects, quick: true,
  pictureOf: ({ type, place, world }) => (type === 'boss' ? world.boss : PICTURES[place]),
  mark: MARK, plane: 'jet', badge: 'jet',
  // Kalimat yang sama dengan Pupfight memakai rekamannya.
  voices: [new URL('../voice/', import.meta.url).href, new URL('../../pupfight/voice/', import.meta.url).href],
});
