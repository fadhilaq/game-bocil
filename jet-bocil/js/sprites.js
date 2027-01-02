// Semua gambar Jet Bocil. Mesin perang ada di machines.js, jet pemain di jets.js.
import { makeSheets, ownIds } from '../../shared/js/flight/sheets.js';
import { BOX, WEAPONS, jetBody, missileBody, shelfPicture, shotBody } from './jets.js';
import { MACHINES } from './machines.js';
import { LINE } from './metal.js';

const FIRST = { jet: 'falcon', paint: 'steel', weapon: 'gold' };
const sheets = makeSheets({
  ...MACHINES,
  // Ketiganya diganti oleh dress().
  jet: [...BOX, jetBody(FIRST)], bullet: [24, 34, shotBody(WEAPONS.gold)], missile: [24, 56, missileBody(WEAPONS.gold)],
}, { line: LINE, width: 1.8, shadows: true });
export const { hasSprite, svg, loadSprites, sizeSprites, draw } = sheets;

export const itemPicture = (...item) => ownIds(shelfPicture(...item));
// Memakaikan barang dari hanggar.
export const dress = look => Promise.all([
  sheets.redraw('jet', jetBody(look)), sheets.redraw('bullet', shotBody(WEAPONS[look.weapon])), sheets.redraw('missile', missileBody(WEAPONS[look.weapon])),
]);
