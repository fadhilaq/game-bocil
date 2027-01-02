// Pupfight. Jalannya permainan ada di shared/js/flight/app.js; di sini hanya bagian khusus Pupfight.
import { ICONS } from '../../shared/js/icons.js';
import { sfx, tone } from '../../shared/js/sound.js';
import { startFlight } from '../../shared/js/flight/app.js';
import { BACKUP } from './backup.js';
import { LEVELS } from './levels.js';
import { SHOP } from './shop.js';
import { itemPicture, loadSprites, svg } from './sprites.js';
import { TEXT } from './text.js';
import { makeView } from './view.js';
import { WORDS } from './words.js';
import { RULES } from './world.js';

const effects = {
  pop({ kind, x, y }, view) { view.puff(x, y, kind === 'boss' ? 3.2 : kind === 'mini' ? 1.8 : 1); tone(420, 0, 0.16, 760); },
  hit() { tone(300, 0, 0.06, 360); },
  star() { tone(880, 0, 0.1); tone(1175, 0.07, 0.16); },
  bump({ x, y }, view) { sfx.bad(); view.puff(x, y, 0.8); },
  tired({ x, y }, view) { sfx.down(); view.puff(x, y, 1); },
  rescue() { [523, 659, 880].forEach((f, i) => tone(f, i * 0.08, 0.16)); },
  crack() { tone(620, 0, 0.08, 980); tone(980, 0.06, 0.12); },
  block() { tone(520, 0, 0.1, 260); },
  shoot() { tone(240, 0, 0.09, 150); },
  mini() { tone(165, 0, 0.3, 120); tone(165, 0.35, 0.3, 120); },
  angry() { tone(110, 0, 0.6, 60); },
  out({ x, y }, view) { view.puff(x, y, 0.8); tone(700, 0, 0.25, 300); tone(880, 0.15, 0.16); },
  letter(event, view, world) { (world.spelled === world.word.length ? [659, 784, 988, 1319] : [659, 988]).forEach((f, i) => tone(f, i * 0.09, 0.16)); },
  zap() { tone(180, 0, 0.3, 70); },
  boss() { [0, 0.55, 1.1].forEach(at => tone(98, at, 0.45, 73)); },
};

startFlight({
  id: 'pupfight', text: TEXT, rules: RULES, levels: LEVELS, shop: SHOP, backup: BACKUP, words: WORDS,
  sprites: { svg, itemPicture, loadSprites }, makeView, effects,
  pictureOf: ({ type, world }) => ({ boss: world.boss, rescue: world.hazards[0], show: 'friend-hoop', fly: 'star', fire: 'fire' })[type],
  mark: ICONS.paw, plane: 'puppy', badge: 'paint',
  voices: [new URL('../voice/', import.meta.url).href],
});
