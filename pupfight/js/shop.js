// Bengkel: bintang ditukar dengan hiasan pesawat. Hanya mengubah tampilan, tidak membuat permainan lebih mudah atau sulit.
// Barang pertama di setiap rak selalu gratis. Nama barang ada di sayItem dalam text.js.
export const SHELVES = [
  { id: 'goggles', items: [['pilot', 0], ['dark', 15], ['redblue', 25], ['diving', 30], ['heart', 40], ['starry', 60]] },
  { id: 'paint', items: [['red', 0], ['blue', 10], ['green', 10], ['yellow', 15], ['purple', 20], ['rainbow', 60]] },
  { id: 'wings', items: [['straight', 0], ['tapered', 20], ['triangle', 30], ['vee', 35], ['double', 50], ['butterfly', 70]] },
  { id: 'engine', items: [['propeller', 0], ['rocket', 30], ['rockets', 50], ['trail', 80]] },
].map(({ id, items }) => ({ id, items: items.map(([item, price]) => ({ id: item, price })) }));

const ALL = new Map(SHELVES.flatMap(s => s.items.map(i => [i.id, { ...i, shelf: s.id }])));
export const itemOf = id => ALL.get(id);

// Melengkapi data tersimpan, termasuk dari versi sebelum ada bengkel. `stars` tetap jumlah seluruh bintang yang pernah didapat.
export function readShop({ stars, spent, owned, look }) {
  const mine = [...new Set(Array.isArray(owned) ? owned : [])].filter(id => ALL.get(id)?.price);
  const wear = Object.fromEntries(SHELVES.map(({ id, items }) => {
    const item = ALL.get(look?.[id]);
    return [id, item?.shelf === id && (!item.price || mine.includes(item.id)) ? item.id : items[0].id];
  }));
  return { stars: Number(stars) || 0, spent: Number(spent) || 0, owned: mine, look: wear };
}

export const purse = p => Math.max(0, p.stars - p.spent);
export const owns = (p, id) => !ALL.get(id).price || p.owned.includes(id);

export function wear(p, id) {
  if (owns(p, id)) p.look[ALL.get(id).shelf] = id;
}

export function buy(p, id) {
  const { price } = ALL.get(id);
  if (owns(p, id) || purse(p) < price) return false;
  p.spent += price;
  p.owned.push(id);
  wear(p, id);
  return true;
}
