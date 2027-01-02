// Hanggar: bintang ditukar dengan jet, cat loreng dan tampilan senjata. Kekuatannya sama; hanya tampilannya yang berbeda.
// Gambarnya ada di jets.js dan namanya di sayItem dalam text.js. Cara belinya diatur di shared/js/flight/shop.js.
import { makeShop } from '../../shared/js/flight/shop.js';

export const SHOP = makeShop([
  { id: 'jet', items: [['falcon', 0], ['eagle', 25], ['delta', 40], ['shark', 60], ['stealth', 90]] },
  { id: 'paint', items: [['steel', 0], ['jungle', 10], ['sand', 15], ['arctic', 20], ['ocean', 30], ['tiger', 50]] },
  { id: 'weapon', items: [['gold', 0], ['azure', 15], ['emerald', 25], ['sharkjaw', 40], ['plasma', 60]] },
]);
