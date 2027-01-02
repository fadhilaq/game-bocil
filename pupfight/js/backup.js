// Berkas simpanan Pupfight. Caranya ada di shared/js/flight/backup.js; berkas lama harus tetap terbaca.
import { makeBackup } from '../../shared/js/flight/backup.js';
import { LEVELS } from './levels.js';
import { SHOP } from './shop.js';

export const BACKUP = makeBackup('pupfight', LEVELS, SHOP);
export const { readProgress, pack, unpack, fileName } = BACKUP;
