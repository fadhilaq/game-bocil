// Membaca file Excel (.xlsx) tanpa pustaka tambahan, supaya bank soal bisa diedit langsung di Excel.
// readXlsx(bytes) menghasilkan { 'Nama lembar': [[sel, sel, ...], ...] }; semua sel berupa teks.

// File .xlsx adalah arsip zip yang isinya XML terkompresi (deflate).
const LENGTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LENGTH_BITS = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DISTANCES = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

function huffman(lengths) {
  const count = new Uint16Array(16);
  for (const n of lengths) count[n] += 1;
  count[0] = 0;
  const start = new Uint16Array(16);
  for (let i = 1; i < 16; i++) start[i] = start[i - 1] + count[i - 1];
  const symbols = [];
  lengths.forEach((n, symbol) => { if (n) symbols[start[n]++] = symbol; });
  return { count, symbols };
}
const FIXED = [huffman(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))), huffman(Array(30).fill(5))];

export function inflate(data, size) {
  const out = new Uint8Array(size);
  let at = 0;
  let pos = 0;
  let bit = 0;
  const bits = n => {
    let value = 0;
    for (let i = 0; i < n; i++) {
      if (pos >= data.length) throw new Error('zip');
      value |= ((data[pos] >> bit) & 1) << i;
      if (++bit === 8) { bit = 0; pos += 1; }
    }
    return value;
  };
  const symbol = ({ count, symbols }) => {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let n = 1; n < 16; n++) {
      code |= bits(1);
      if (code - count[n] < first) return symbols[index + code - first];
      index += count[n];
      first = (first + count[n]) << 1;
      code <<= 1;
    }
    throw new Error('zip');
  };
  for (let last = 0; !last;) {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      if (bit) { bit = 0; pos += 1; }
      const length = data[pos] | (data[pos + 1] << 8);
      out.set(data.subarray(pos + 4, pos + 4 + length), at);
      pos += 4 + length;
      at += length;
      continue;
    }
    if (type === 3) throw new Error('zip');
    let [codes, distances] = FIXED;
    if (type === 2) {
      const [nCodes, nDistances, nLengths] = [bits(5) + 257, bits(5) + 1, bits(4) + 4];
      const lengths = Array(19).fill(0);
      for (let i = 0; i < nLengths; i++) lengths[ORDER[i]] = bits(3);
      const tree = huffman(lengths);
      const all = [];
      while (all.length < nCodes + nDistances) {
        const s = symbol(tree);
        if (s < 16) all.push(s);
        else {
          const [value, times] = s === 16 ? [all.at(-1), 3 + bits(2)] : [0, s === 17 ? 3 + bits(3) : 11 + bits(7)];
          for (let i = 0; i < times; i++) all.push(value);
        }
      }
      codes = huffman(all.slice(0, nCodes));
      distances = huffman(all.slice(nCodes));
    }
    for (let s = symbol(codes); s !== 256; s = symbol(codes)) {
      if (s < 256) { out[at++] = s; continue; }
      const length = LENGTHS[s - 257] + bits(LENGTH_BITS[s - 257]);
      const d = symbol(distances);
      const back = DISTANCES[d] + bits(d < 2 ? 0 : (d >> 1) - 1);
      for (let i = 0; i < length; i++, at++) out[at] = out[at - back];
    }
  }
  return out;
}

function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end -= 1;
  if (end < 0) throw new Error('zip');
  const files = {};
  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0; n--) {
    const [method, packed, size] = [view.getUint16(at + 10, true), view.getUint32(at + 20, true), view.getUint32(at + 24, true)];
    const [nameLength, extra, comment, local] = [view.getUint16(at + 28, true), view.getUint16(at + 30, true), view.getUint16(at + 32, true), view.getUint32(at + 42, true)];
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    files[name] = () => {
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = bytes.subarray(start, start + packed);
      return new TextDecoder().decode(method ? inflate(data, size) : data);
    };
    at += 46 + nameLength + extra + comment;
  }
  return files;
}

const plain = xml => xml.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(lt|gt|quot|apos|amp));/gi, (_, hex, dec, name) => (name ? { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[name.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : +dec)));
const attr = (tag, name) => { const m = tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)); return m ? plain(m[1] ?? m[2]) : ''; };
const blocks = (xml, name) => [...xml.matchAll(new RegExp(`<(?:\\w+:)?${name}(\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</(?:\\w+:)?${name}>)`, 'g'))].map(m => [m[1] || '', m[2] || '']);
// Teks dengan beberapa gaya huruf tersimpan dalam beberapa potongan <t>; <rPh> hanya cara baca.
const words = xml => blocks(xml.replace(/<rPh[\s\S]*?<\/rPh>/g, ''), 't').map(([, text]) => plain(text)).join('');
const column = ref => [...ref.replace(/\d/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

export function readXlsx(buffer) {
  const files = unzip(buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer));
  const shared = files['xl/sharedStrings.xml'] ? blocks(files['xl/sharedStrings.xml'](), 'si').map(([, xml]) => words(xml)) : [];
  const paths = Object.fromEntries(blocks(files['xl/_rels/workbook.xml.rels'](), 'Relationship').map(([tag]) => [attr(tag, 'Id'), attr(tag, 'Target')]));
  return Object.fromEntries(blocks(files['xl/workbook.xml'](), 'sheet').map(([tag]) => {
    const target = paths[attr(tag, 'r:id')];
    const rows = [];
    for (const [row, cells] of blocks(files[target.startsWith('/') ? target.slice(1) : `xl/${target}`]?.() || '', 'row')) {
      const line = [];
      for (const [cell, xml] of blocks(cells, 'c')) {
        const type = attr(cell, 't');
        const value = plain(blocks(xml, 'v')[0]?.[1] || '');
        const text = type === 's' ? shared[+value] : type === 'inlineStr' ? words(xml) : type === 'e' ? '' : type || value === '' ? value : String(+(+value).toPrecision(12));
        line[attr(cell, 'r') ? column(attr(cell, 'r')) : line.length] = (text || '').trim();
      }
      rows[(+attr(row, 'r') || rows.length + 1) - 1] = Array.from(line, v => v || '');
    }
    return [attr(tag, 'name').trim(), Array.from(rows, r => r || [])];
  }));
}
