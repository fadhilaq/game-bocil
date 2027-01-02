// Berkas simpanan Jet Bocil, terpisah dari Pupfight. Berkas lama harus tetap terbaca.
import { makeBackup } from '../../shared/js/flight/backup.js';
import { LEVELS } from './levels.js';
import { SHOP } from './shop.js';

export const BACKUP = makeBackup('jet-bocil', LEVELS, SHOP);
