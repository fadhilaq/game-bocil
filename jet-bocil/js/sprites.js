// Semua gambar Jet Bocil. Mesin perang ada di machines.js, jet pemain di jets.js.
import { makeSheets, ownIds } from '../../shared/js/flight/sheets.js';
import { hasPhoto, loadJets, paintJet } from './camo.js';
import { BOX, WEAPONS, jetBody, missileBody, shelfPicture, shotBody } from './jets.js';
import { MACHINES } from './machines.js';
import { LINE } from './metal.js';

const FIRST = { jet: 'falcon', paint: 'steel', weapon: 'gold' };
// Mesin perang yang sudah punya gambar jadi di img/units/: [lebar, tinggi]. Yang belum tetap digambar machines.js dan fleet.js.
export const UNITS = { tank: [80, 99], fortress: [290, 220] };
const ON_TOP = { tank: `<g transform="translate(-3.2 6.3) scale(1.2)">${MACHINES['turret-tank'][2]}</g>` };
const units = Object.fromEntries(Object.entries(UNITS).map(([name, size]) => [name, [...size, MACHINES[name][2], new URL(`../img/units/${name}.webp`, import.meta.url).href, ON_TOP[name]]]));
const sheets = makeSheets({
  ...MACHINES, ...units,
  // Ketiganya diganti oleh dress().
  jet: [...BOX, jetBody(FIRST)], bullet: [24, 34, shotBody(WEAPONS.gold)], missile: [24, 56, missileBody(WEAPONS.gold)],
}, { line: LINE, width: 1.8, shadows: true });
export const { hasSprite, svg, sizeSprites, draw } = sheets;
export const loadSprites = () => Promise.all([sheets.loadSprites(), loadJets()]);
const jetOf = look => (hasPhoto(look.jet) ? paintJet(look) : { body: jetBody(look) });

export const itemPicture = (...item) => ownIds(shelfPicture(...item, look => jetOf(look).body));
// Memakaikan barang dari hanggar.
export const dress = (look, { body, canvas } = jetOf(look)) => Promise.all([
  sheets.redraw('jet', body, canvas), sheets.redraw('bullet', shotBody(WEAPONS[look.weapon])), sheets.redraw('missile', missileBody(WEAPONS[look.weapon])),
]);
