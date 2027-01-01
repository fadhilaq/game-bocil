// Kata lima huruf, satu untuk setiap level. Hurufnya dikumpulkan berurutan, lalu katanya muncul di akhir level.
// [kata, gambar]: gambar dari shared/js/art.js, atau dari sprites.js kalau tidak ada di sana.
export const WORDS = {
  id: [
    ['BALON', 'balloon'], ['RUMAH', 'house'], ['SINGA', 'lion'], ['BULAN', 'moon'], ['GAJAH', 'elephant'],
    ['KAPAL', 'boat'], ['BEBEK', 'duck'], ['PULAU', 'island'], ['KATAK', 'frog'], ['PIALA', 'trophy'],
    ['MOBIL', 'automobile'], ['POHON', 'tree'], ['BUNGA', 'sunflower'], ['KURSI', 'chair'], ['ZEBRA', 'zebra'],
    ['ROKET', 'rocket'], ['PANDA', 'panda'], ['KUNCI', 'key'], ['KASUR', 'bed'], ['ALIEN', 'alien-face'],
  ],
  en: [
    ['PLANE', 'airplane'], ['CLOUD', 'puff'], ['STORM', 'storm'], ['HOUSE', 'house'], ['TIGER', 'tiger-face'],
    ['APPLE', 'red-apple'], ['SPOON', 'spoon'], ['LEMON', 'lemon'], ['CLOCK', 'mantelpiece-clock'], ['HEART', 'heart'],
    ['TRUCK', 'truck'], ['SNAKE', 'snake'], ['TRAIN', 'train'], ['CHAIR', 'chair'], ['ZEBRA', 'zebra'],
    ['BREAD', 'bread'], ['PANDA', 'panda'], ['TEDDY', 'teddy-bear'], ['SHIRT', 't-shirt'], ['ALIEN', 'alien-face'],
  ],
};

// Level yang diulang mendapat kata lain, supaya tidak itu-itu saja.
export function wordFor(level, times, lang) {
  const list = WORDS[lang];
  const [word, picture] = list[(level + times * 7) % list.length];
  return { word, picture };
}
