// Bengkel: bintang ditukar dengan hiasan pesawat. Hanya mengubah tampilan, tidak membuat permainan lebih mudah atau sulit.
export const purse = p => Math.max(0, p.stars - p.spent);

// list: [{ id: rak, items: [[barang, harga], ...] }]. Barang pertama di setiap rak selalu gratis, dan nama barang tidak boleh sama di dua rak.
export function makeShop(list) {
  const shelves = list.map(({ id, items }) => ({ id, items: items.map(([item, price]) => ({ id: item, price })) }));
  const ALL = new Map(shelves.flatMap(s => s.items.map(i => [i.id, { ...i, shelf: s.id }])));
  const itemOf = id => ALL.get(id);

  // Melengkapi data tersimpan, termasuk dari versi sebelum ada bengkel. `stars` tetap jumlah seluruh bintang yang pernah didapat.
  function readShop({ stars, spent, owned, look }) {
    const mine = [...new Set(Array.isArray(owned) ? owned : [])].filter(id => ALL.get(id)?.price);
    const wear = Object.fromEntries(shelves.map(({ id, items }) => {
      const item = ALL.get(look?.[id]);
      return [id, item?.shelf === id && (!item.price || mine.includes(item.id)) ? item.id : items[0].id];
    }));
    return { stars: Number(stars) || 0, spent: Number(spent) || 0, owned: mine, look: wear };
  }

  const owns = (p, id) => !ALL.get(id).price || p.owned.includes(id);

  function wear(p, id) {
    if (owns(p, id)) p.look[ALL.get(id).shelf] = id;
  }

  function buy(p, id) {
    const { price } = ALL.get(id);
    if (owns(p, id) || purse(p) < price) return false;
    p.spent += price;
    p.owned.push(id);
    wear(p, id);
    return true;
  }

  return { SHELVES: shelves, itemOf, readShop, owns, wear, buy };
}
