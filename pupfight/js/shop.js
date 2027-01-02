// Bengkel: bintang ditukar dengan hiasan pesawat. Hanya mengubah tampilan, tidak membuat permainan lebih mudah atau sulit.
// Nama barang ada di sayItem dalam text.js. Cara belinya diatur di shared/js/flight/shop.js.
import { makeShop } from '../../shared/js/flight/shop.js';

export const SHOP = makeShop([
  { id: 'goggles', items: [['pilot', 0], ['dark', 15], ['redblue', 25], ['diving', 30], ['heart', 40], ['starry', 60]] },
  { id: 'paint', items: [['red', 0], ['blue', 10], ['green', 10], ['yellow', 15], ['purple', 20], ['rainbow', 60]] },
  { id: 'wings', items: [['straight', 0], ['tapered', 20], ['triangle', 30], ['vee', 35], ['double', 50], ['butterfly', 70]] },
  { id: 'engine', items: [['propeller', 0], ['rocket', 30], ['rockets', 50], ['trail', 80]] },
]);
export const { SHELVES, itemOf, readShop, owns, wear, buy } = SHOP;
