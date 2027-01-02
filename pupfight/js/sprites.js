// Gambar untuk permainan ini: garis cokelat gelap, warna cerah, sedikit kilau. Wajah hewannya memakai avatars.js.
import { token } from '../../shared/js/avatars.js';

const LINE = '#5b3422';
const eyes = (y = 34, gap = 10) => [32 - gap, 32 + gap].map(x => `<ellipse cx="${x}" cy="${y}" rx="3.600" ry="4.300" fill="#3a2119" stroke="none"/><circle cx="${x + 1.3}" cy="${y - 1.7}" r="1.400" fill="#fff" stroke="none"/>`).join('');
const cheeks = (y, gap = 17) => `<g fill="#f58c8c" stroke="none" opacity=".6"><ellipse cx="${32 - gap}" cy="${y}" rx="3.800" ry="2.500"/><ellipse cx="${32 + gap}" cy="${y}" rx="3.800" ry="2.500"/></g>`;
const smile = y => `<path d="M26 ${y}q6 6 12 0" fill="none" stroke-width="2"/>`;
// Hewan yang belum ada di avatars.js, dengan gaya yang sama. Kotak gambar 64 x 64.
const HEADS = {
  penguin: `<ellipse cx="32" cy="34" rx="25" ry="24" fill="#3d5a8a"/><path d="M32 26q4-10 12-8 10 3 9 17-1 18-21 20-20-2-21-20-1-14 9-17 8-2 12 8z" fill="#fffaf4" stroke="none"/>${eyes(33)}${cheeks(43, 15)}<path d="M26 39h12l-6 8z" fill="#f59d3d" stroke-width="2"/>`,
  seal: `<ellipse cx="32" cy="35" rx="26" ry="23" fill="#9fb6c9"/><path d="M14 24q4-9 13-11" fill="none" stroke="#d3e1ec" stroke-width="4"/><ellipse cx="24" cy="44" rx="9" ry="7" fill="#eaf2f8"/><ellipse cx="40" cy="44" rx="9" ry="7" fill="#eaf2f8"/>${eyes(31, 12)}<ellipse cx="32" cy="39" rx="5" ry="3.600" fill="#4b2c20" stroke="none"/><path d="M20 44H9M21 48l-10 4M44 44h11M43 48l10 4" stroke-width="1.600"/>`,
  crab: `<path d="M10 24Q0 20 4 9l6 5 5-7q7 9-1 17zM54 24q10-4 6-15l-6 5-5-7q-7 9 1 17z" fill="#ef6a4c"/><path d="M24 26V14M40 26V14" stroke-width="3"/><ellipse cx="32" cy="41" rx="26" ry="17" fill="#ef6a4c"/><path d="M14 36q5-7 14-8" fill="none" stroke="#ffb39c" stroke-width="4"/><g fill="#fff"><circle cx="24" cy="13" r="7"/><circle cx="40" cy="13" r="7"/></g><g fill="#2f1d17" stroke="none"><circle cx="25" cy="14" r="3.400"/><circle cx="39" cy="14" r="3.400"/></g>${cheeks(44)}${smile(43)}`,
  octopus: `<path d="M10 44q-6 14 3 16 7 0 7-9 1 11 8 11 5 0 4-9 0 9 5 9 7 0 7-11 1 9 8 9 8-3 2-16z" fill="#e872b4"/><path d="M32 3q25 0 25 27 0 21-25 21T7 30Q7 3 32 3z" fill="#e872b4"/><path d="M15 21q4-10 14-12" fill="none" stroke="#fbc3dc" stroke-width="4.500"/>${eyes(30, 11)}${cheeks(38, 18)}${smile(38)}`,
  pig: `<path d="M10 9l16 5-11 13zM54 9l-16 5 11 13z" fill="#f59bb0"/><ellipse cx="32" cy="35" rx="26" ry="23" fill="#fbb6c6"/><path d="M13 27q4-9 13-11" fill="none" stroke="#ffe0e7" stroke-width="4"/>${eyes(30, 13)}<ellipse cx="32" cy="41" rx="11" ry="8" fill="#f58ca6"/><path d="M28 40v3M36 40v3" stroke-width="3.500"/><path d="M26 53q6 4 12 0" fill="none" stroke-width="2"/>`,
  elephant: `<ellipse cx="11" cy="31" rx="11" ry="17" fill="#8fa3bd"/><ellipse cx="53" cy="31" rx="11" ry="17" fill="#8fa3bd"/><ellipse cx="11" cy="32" rx="5.500" ry="10" fill="#f6b6c0" stroke="none"/><ellipse cx="53" cy="32" rx="5.500" ry="10" fill="#f6b6c0" stroke="none"/><ellipse cx="32" cy="29" rx="21" ry="23" fill="#a9bbd1"/><path d="M17 20q4-9 12-10" fill="none" stroke="#dbe5f0" stroke-width="4"/><path d="M26 36q0 20 1 23 5 5 10 0 1-3 1-23z" fill="#a9bbd1"/><path d="M27.500 46h9M27.500 52h9" stroke-width="1.600"/>${eyes(28, 11)}${cheeks(37, 14)}`,
  alien: `<path d="M22 16L15 7M42 16L49 7" fill="none"/><circle cx="14" cy="7" r="4" fill="#ffd45c"/><circle cx="50" cy="7" r="4" fill="#ffd45c"/><path d="M32 9q27 0 27 23 0 26-27 29Q5 58 5 32 5 9 32 9z" fill="#a6e06a"/><path d="M13 25q4-9 13-11" fill="none" stroke="#dcf7b8" stroke-width="4"/><g fill="#3a2119" stroke="none"><ellipse cx="20" cy="34" rx="6.500" ry="8.500" transform="rotate(-14 20 34)"/><ellipse cx="44" cy="34" rx="6.500" ry="8.500" transform="rotate(14 44 34)"/></g><g fill="#fff" stroke="none"><circle cx="22" cy="31" r="2.400"/><circle cx="46" cy="31" r="2.400"/></g>${cheeks(46, 16)}${smile(48)}`,
};
const head = (id, x, y, size) => {
  const box = `x="${x}" y="${y}" width="${size}" height="${size}"`;
  return HEADS[id] ? `<svg ${box} viewBox="0 0 64 64"><g stroke-width="2.200">${HEADS[id]}</g></svg>` : token(id).replace('class="art"', box);
};
// ---------- Hiasan dari bengkel (shop.js) ----------
const shine = '<path d="M36 36q1-4 5-4M56 36q1-4 5-4" stroke="#fff" stroke-width="2" fill="none"/>';
const strap = (width = 5) => `<path d="M25 46q25-15 50 0" fill="none" stroke-width="${width}"/>`;
const lens = (d, left, right = left) => `<path d="${d}" fill="${left}"/><path d="${d}" fill="${right}" transform="translate(20 0)"/>`;
const GOGGLES = {
  pilot: `${strap()}<g fill="#bfe8fb"><circle cx="41" cy="38" r="8"/><circle cx="59" cy="38" r="8"/></g><path d="M37 37q1-3 4-3M55 37q1-3 4-3" stroke="#fff" stroke-width="2" fill="none"/>`,
  dark: `${strap(4)}<path d="M46 35h8"/>${lens('M30 31h19v6q-1 9-9.500 9T30 37z', '#3b3f58')}${shine}`,
  redblue: `${strap(4)}<path d="M26 29h48v19H56l-6-5-6 5H26z" fill="#fffaf0"/><path d="M31 33h15v9l-3 2H31z" fill="#ef4f4f"/><path d="M54 33h15v11H57l-3-2z" fill="#3c8fe0"/>`,
  diving: `${strap()}<path d="M34 27h32q9 0 9 10t-9 11H56l-6-5-6 5H34q-9 0-9-11t9-10z" fill="#ffca3a"/><path d="M35 31h30q6 0 6 6t-6 7h-8l-7-5-7 5h-8q-6 0-6-7t6-6z" fill="#aee6f7" stroke-width="2"/><path d="M33 37q1-3 5-3" stroke="#fff" fill="none"/>`,
  heart: `${strap(4)}${lens('M40 50C22 39 29 25 40 33 51 25 58 39 40 50z', '#ff6fa5')}<path d="M33 37q0-4 4-4M53 37q0-4 4-4" stroke="#fff" stroke-width="2" fill="none"/>`,
  starry: `${strap(4)}${lens('M40 26l3.500 7.500 8 1-6 5.500 1.600 8-7.100-4-7.100 4 1.600-8-6-5.500 8-1z', '#ffd21a', '#ff8fc0')}`,
};
const RAINBOW = '<defs><linearGradient id="pelangi" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="84"><stop offset="0" stop-color="#f25f5f"/><stop offset=".2" stop-color="#ffa53d"/><stop offset=".4" stop-color="#ffd93b"/><stop offset=".6" stop-color="#5cc46a"/><stop offset=".8" stop-color="#4a9be8"/><stop offset="1" stop-color="#a06be0"/></linearGradient></defs>';
// Warna badan, kilau, dan warna pasangan untuk hidung dan ekor.
const PAINTS = {
  red: ['#ef5f5f', '#ffb3a8', '#ffca54'], blue: ['#4a93e6', '#b5d8fb', '#ffca54'], green: ['#55b865', '#b9ebbd', '#ffca54'],
  yellow: ['#ffcb3d', '#fff0b3', '#4a93e6'], purple: ['#9a6fdc', '#d8c2f8', '#ff9fc6'], rainbow: ['url(#pelangi)', '#ffffff', '#fffaf0'],
};
// Sayap kiri saja; sayap kanan adalah cerminannya. [bentuk, kilau, garis hias]
const WINGS = {
  straight: ['M50 42H14Q3 43 3 54t11 12h36z', 'M14 47h36', 'M16 42v24'],
  tapered: ['M50 32L0 47q-7 2-7 8t7 7l50 12z', 'M2 52l48-14', 'M8 45v19'],
  triangle: ['M50 12L-6 74q-4 7 4 8h52z', 'M4 70L50 20', 'M8 59v23'],
  vee: ['M50 40L2 74q-9 6-5 13t15 3l38-22z', 'M4 79l46-32', 'M13 66l6 18'],
  double: ['M50 28H6q-10 0-10 8t10 8h44zM50 58H6q-10 0-10 8t10 8h44z', 'M6 32h44M6 62h44', 'M7 44v14M15 44v14'],
  butterfly: ['M50 52C30 8-2 8-7 26c-3 16 9 26 23 28C2 56-6 68 1 80c9 14 30 6 49-18z', 'M0 30q3-10 14-9M6 70q2-6 9-7', ''],
};
const ENGINES = {
  propeller: '',
  rocket: '<path d="M39 76h22v22q0 6-11 6t-11-6z" fill="#c9d3de"/><path d="M39 93h22" stroke="#ef5f5f" stroke-width="5"/>',
  rockets: [17, 83].map(x => `<path d="M${x - 8} 66q0-12 8-18 8 6 8 18v26H${x - 8}z" fill="#e6ecf2"/><path d="M${x - 8} 66q0-12 8-18 8 6 8 18z" fill="#ef5f5f"/><path d="M${x - 5} 92h10v6H${x - 5}z" fill="#8d9aa8"/>`).join(''),
  trail: '<g stroke="none"><circle cx="50" cy="98" r="8" fill="#5b3422"/><circle cx="50" cy="98" r="5" fill="#fff6c4"/></g>',
};
// Semua bagian digambar dalam kotak 100 x 104; kotak yang lebih lebar memberi tempat untuk ujung sayap.
const frame = body => `<g transform="translate(12 6)">${body}</g>`;
function wingsOf({ paint, wings }) {
  const [color, light] = PAINTS[paint];
  const [shape, glow, band] = WINGS[wings];
  const side = `<path d="${shape}" fill="${color}"/><path d="${glow}" stroke="${light}" stroke-width="4" fill="none"/>${band ? `<path d="${band}" stroke="#5b3422" stroke-width="9"/><path d="${band}" stroke="#fffaf0" stroke-width="5"/>` : `<g fill="${light}" stroke-width="2"><circle cx="5" cy="39" r="5"/><circle cx="10" cy="74" r="4"/></g>`}`;
  return `${side}<g transform="matrix(-1 0 0 1 100 0)">${side}</g>`;
}
function bodyOf({ paint }) {
  const [color, , trim] = PAINTS[paint];
  return `<path d="M50 9q15 2 16 28v28q-3 30-16 34-13-4-16-34V37q1-26 16-28z" fill="${color}"/><path d="M37 27q3-16 13-18 10 2 13 18z" fill="${trim}"/>`;
}
const tailOf = ({ paint }) => `<path d="M32 84h36q7 0 7 7t-7 7H32q-7 0-7-7t7-7z" fill="${PAINTS[paint][2]}"/>`;
const plane = look => frame(`${look.paint === 'rainbow' ? RAINBOW : ''}${tailOf(look)}${wingsOf(look)}${bodyOf(look)}${ENGINES[look.engine]}${head('dog-face', 17, 24, 66)}${GOGGLES[look.goggles]}`);

// Gambar barang di rak. Sayap memakai warna pesawat yang sedang dicoba.
export function itemPicture(shelf, id, look) {
  const rainbow = id === 'rainbow' || (shelf === 'wings' && look.paint === 'rainbow') ? RAINBOW : '';
  const [box, body] = {
    goggles: () => ['20 18 60 40', GOGGLES[id]],
    paint: () => ['0 0 100 84', `<path d="M24 30q26-34 52 0" fill="none"/><path d="M20 32h60l-5 44q-25 8-50 0z" fill="#e6ecf2"/><path d="M20 32q30-12 60 0v10q-4 8-9 0-5-4-7 6-1 14-8 12t-7-14q-3-6-7 0-4 8-9 1-4-6-7 0-4 2-6-5z" fill="${PAINTS[id][0]}"/>`],
    wings: () => ['-12 4 124 100', wingsOf({ ...look, wings: id }) + bodyOf(look)],
    engine: () => ({
      propeller: ['0 0 100 84', '<g fill="#fffaf0"><ellipse cx="26" cy="42" rx="24" ry="9"/><ellipse cx="74" cy="42" rx="24" ry="9"/></g><circle cx="50" cy="42" r="10" fill="#ffca54"/>'],
      rocket: ['8 40 84 76', `<g transform="translate(33 0)">${SHELF_ROCKET}</g>`],
      rockets: ['8 40 84 76', `<g transform="translate(12 0)">${SHELF_ROCKET}</g><g transform="translate(54 0)">${SHELF_ROCKET}</g>`],
      trail: ['0 0 100 84', BANDS.map((c, i) => `<path d="M8 ${76 - i * 9}q42-46 84 0" transform="translate(0 -6)" fill="none" stroke="${c}" stroke-width="9"/>`).join('')],
    })[id],
  }[shelf]();
  return ownIds(`<svg xmlns="http://www.w3.org/2000/svg" class="pic" viewBox="${box}" aria-hidden="true"><g stroke="${LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${rainbow}${body}</g></svg>`);
}
const SHELF_ROCKET = '<path d="M9 92q8 22 8 22t8-22z" fill="#ffb23d"/><path d="M5 68q0-16 12-24 12 8 12 24v24H5z" fill="#e6ecf2"/><path d="M5 68q0-16 12-24 12 8 12 24z" fill="#ef5f5f"/>';
export const BANDS = ['#f25f5f', '#ffa53d', '#ffd93b', '#5cc46a', '#4a9be8'];

const BONE = '<path d="M10 11C2 12 1 3 8 3c1-4 8-4 8 1 0-5 7-5 8-1 7 0 6 9-2 8v16c8-1 9 8 2 8-1 4-8 4-8-1 0 5-7 5-8 1-7 0-6-9 2-8z" fill="#fffaf0"/>';
const HEART = '<path d="M30 53C-8 28 10 0 30 16 50 0 68 28 30 53z" fill="#ef5f5f"/><path d="M15 24q1-8 8-8" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4"/>';
const STAR = '<path d="M30 4l7.500 16 17.500 2-13 12 3.500 17.500L30 43l-15.500 8.500L18 34 5 22l17.500-2z" fill="#ffd21a"/><path d="M18 24l7-1 3-7" fill="none" stroke="#fff6c4" stroke-width="3"/><g fill="#5b3422" stroke="none"><circle cx="25" cy="29" r="2.200"/><circle cx="35" cy="29" r="2.200"/></g><path d="M26 34q4 4 8 0" fill="none" stroke-width="2"/>';
const CLOUD = '<path d="M24 62C4 62 2 38 20 36 20 14 48 8 56 24c12-8 28 2 24 16 18 2 16 22 0 22z"';
const MAGNET = '<path d="M8 8h15v22q0 8 7 8t7-8V8h15v22q0 23-22 23T8 30z" fill="#ef5f5f"/><path d="M8 8h15v11H8zM37 8h15v11H37z" fill="#f4f4f4"/>';
const BUBBLE = '<circle cx="30" cy="30" r="25" fill="#9fdcf8" fill-opacity=".22" stroke="#2b6cc4"/><path d="M15 26q3-10 13-12" fill="none" stroke="#fff" stroke-width="5"/>';

// nama: [lebar, tinggi, isi]
const DANGER = '<circle cx="22" cy="22" r="20" fill="#ff3b30" fill-opacity=".35" stroke="#e0281f" stroke-width="2.500"/>';
// Alis marah, mata menyala dan gigi runcing supaya boss tampak galak.
const fierce = (left, right, y, mouth, wide) => {
  const mid = (left + right) / 2;
  const teeth = wide ? `<path d="M${mid - wide} ${mouth}q${wide} 12 ${wide * 2} 0-4 24-${wide} 24t-${wide}-24z" fill="#5a1626"/><path d="M${mid - wide + 5} ${mouth + 3}l7 11 7-7zM${mid + wide - 5} ${mouth + 3}l-7 11-7-7z" fill="#fff" stroke-width="2"/>` : '';
  const eye = x => `<circle cx="${x}" cy="${y}" r="10" fill="#ffe14a"/><path d="M${x} ${y - 7}v14" stroke-width="6"/>`;
  return `${eye(left)}${eye(right)}<path d="M${left - 17} ${y - 24}l32 15v9l-33-13zM${right + 17} ${y - 24}l-32 15v9l33-13z" fill="#3a2119"/>${teeth}`;
};
const cannons = (left, right, y) => [left, right].map(x => `<path d="M${x + 2} ${y}h20v34H${x + 2}z" fill="#4a4f63"/><path d="M${x - 2} ${y + 30}h28v12H${x - 2}z" fill="#6d7488"/>`).join('');
const HOOP = d => `<path d="${d}" fill="none" stroke="#5b3422" stroke-width="15"/><path d="${d}" fill="none" stroke="#ffca3a" stroke-width="9"/><path d="${d}" fill="none" stroke="#ef5f5f" stroke-width="9" stroke-dasharray="15 15" stroke-linecap="butt"/>`;
const DRAW = {
  puppy: [124, 116, ''], // diisi oleh dress()
  cat: [92, 96, `
    <path d="M30 6h32q6 0 6 6t-6 6H30q-6 0-6-6t6-6z" fill="#ffca54"/>
    <path d="M13 36h66q10 1 10 11T79 58H13Q3 57 3 47t10-11z" fill="#9a72d6"/><path d="M13 41h66" stroke="#c3a4ee" stroke-width="4"/>
    <path d="M46 90q-14-2-15-26V36q3-24 15-28 12 4 15 28v28q-1 24-15 26z" fill="#9a72d6"/><path d="M34 73h24q-3 15-12 17-9-2-12-17z" fill="#8fdccb"/>
    ${head('cat-face', 20, 20, 52)}`],
  monkey: [92, 116, `
    <path d="M30 62l6 20M62 62l-6 20" stroke-width="2.500"/>
    <path d="M46 4q36 0 36 32 0 18-22 30H32Q10 54 10 36 10 4 46 4z" fill="#48b8a6"/>
    <path d="M46 4q16 4 16 32 0 18-7 30H37q-7-12-7-30Q30 8 46 4z" fill="#fff0c2"/><path d="M19 30q2-12 11-17" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5"/>
    <path d="M28 88h36l-4 22q-14 5-28 0z" fill="#d9a05c"/><path d="M30 97h32M31 104h30" stroke-width="1.800"/>
    ${head('monkey', 25, 54, 42)}`],
  frog: [108, 84, `
    <path d="M24 46Q24 6 54 6t30 40z" fill="#bfe8fb"/>${head('frog', 32, 11, 44)}<path d="M33 26q4-12 14-15" fill="none" stroke="#fff" stroke-width="4"/>
    <ellipse cx="54" cy="55" rx="50" ry="17" fill="#f59d3d"/><path d="M14 51q40 14 80 0" fill="none" stroke="#fcd093" stroke-width="4"/>
    <g fill="#ffe08a"><circle cx="24" cy="61" r="4.500"/><circle cx="44" cy="66" r="4.500"/><circle cx="64" cy="66" r="4.500"/><circle cx="84" cy="61" r="4.500"/></g>`],
  'boss-sky': [190, 170, `
    <path d="M50 58Q8 36 12 74q-4 38 38 22zM140 58q42-22 38 16 4 38-38 22z" fill="#6b3fa8"/>
    <path d="M66 126l6 18M124 126l-6 18" stroke-width="3"/><path d="M66 140h58l-5 22q-24 7-48 0z" fill="#8a5326"/><path d="M69 150h52" stroke-width="2"/>
    ${head('cat-face', 22, -4, 146)}<path d="M50 62q4-18 20-26" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7"/>${fierce(70, 120, 74, 104, 34) + cannons(6, 158, 96)}`],

  // ---------- Laut ----------
  penguin: [96, 92, `<path d="M62 8v42" stroke-width="4"/><path d="M64 10q24 12 24 34H64z" fill="#fff0c2"/>${head('penguin', 15, 8, 50)}<path d="M6 54h84l-12 24q-3 5-9 5H27q-6 0-9-5z" fill="#ef5f5f"/><path d="M12 62h72" stroke="#fffaf0" stroke-width="5"/><path d="M4 84q9-7 18 0t18 0 18 0 18 0 16 0" fill="none" stroke="#fff" stroke-width="4"/>`],
  seal: [108, 92, `<path d="M70 20V7h14" fill="none" stroke-width="5"/><path d="M28 40Q28 10 52 10t24 30z" fill="#bfe8fb"/>${head('seal', 31, 11, 42)}<path d="M8 44l-4-8M8 66l-4 8" stroke-width="5"/><rect x="8" y="38" width="94" height="40" rx="20" fill="#ffca54"/><path d="M22 45h62" stroke="#fff0c2" stroke-width="4"/><g fill="#bfe8fb"><circle cx="30" cy="60" r="7"/><circle cx="54" cy="60" r="7"/><circle cx="78" cy="60" r="7"/></g>`],
  crab: [104, 84, `<path d="M62 36l10-18h6l-4 20z" fill="#bfe8fb"/>${head('crab', 18, 0, 50)}<path d="M4 40h96q-6 30-30 30H20Q6 68 4 40z" fill="#48b8a6"/><path d="M9 48h86" stroke="#a5e4d9" stroke-width="5"/><path d="M4 76q9-7 18 0t18 0 18 0 18 0 20 0" fill="none" stroke="#fff" stroke-width="4"/>`],
  'boss-ocean': [200, 176, `<path d="M30 20v104M30 24q34 10 0 30z" fill="#3a2f45"/>${head('octopus', 34, -2, 132)}<path d="M8 104h184l-20 48q-4 14-20 14H48q-16 0-20-14z" fill="#7d4a2a"/><path d="M14 118h172M20 134h160" stroke="#8a5326" stroke-width="3"/><g fill="#ffca54"><circle cx="56" cy="148" r="8"/><circle cx="100" cy="148" r="8"/><circle cx="144" cy="148" r="8"/></g><path d="M4 168q12-9 24 0t24 0 24 0 24 0 24 0 24 0 24 0 18 0" fill="none" stroke="#fff" stroke-width="5"/>${fierce(79, 121, 60, 84, 30) + cannons(4, 172, 82)}`],
  // ---------- Darat ----------
  tank: [100, 100, `<path d="M44 62h12v30q0 5-6 5t-6-5z" fill="#6f9a55"/><rect x="6" y="38" width="20" height="50" rx="9" fill="#6a5a50"/><rect x="74" y="38" width="20" height="50" rx="9" fill="#6a5a50"/><path d="M7 50h18M7 62h18M7 74h18M75 50h18M75 62h18M75 74h18" stroke-width="2"/><rect x="18" y="34" width="64" height="46" rx="12" fill="#8fc26a"/><path d="M28 41h44" stroke="#cdeaa8" stroke-width="4"/><path d="M44 74h12v20q0 4-6 4t-6-4z" fill="#8fc26a"/>${head('tiger-face', 22, 12, 56)}`],
  bunker: [104, 88, `<path d="M8 80V52Q8 14 52 14t44 38v28z" fill="#c9b79c"/><path d="M18 44q6-20 24-24" fill="none" stroke="#efe4d0" stroke-width="5"/><path d="M26 42h52v28H26z" fill="#4b3a33"/>${head('pig', 30, 32, 44)}<path d="M24 66h56v10H24z" fill="#a8947a"/><g fill="#e3cfa4"><rect x="2" y="70" width="26" height="14" rx="7"/><rect x="27" y="74" width="26" height="12" rx="6"/><rect x="51" y="74" width="26" height="12" rx="6"/><rect x="76" y="70" width="26" height="14" rx="7"/></g>`],
  truck: [112, 84, `<path d="M4 22h56v42H4z" fill="#ffca54"/><path d="M10 29h44" stroke="#fff0c2" stroke-width="5"/><path d="M18 64V36M32 64V36M46 64V36" stroke-width="1.800"/><path d="M60 14h30q6 0 8 6l8 22v22H60z" fill="#4283d6"/><path d="M66 20h22l8 24H66z" fill="#bfe8fb"/>${head('panda', 60, 12, 38)}<path d="M62 48h44" stroke="#a9cbf2" stroke-width="3"/><g fill="#4b3a33"><circle cx="24" cy="68" r="12"/><circle cx="84" cy="68" r="12"/></g><g fill="#f4f4f4" stroke-width="2"><circle cx="24" cy="68" r="5"/><circle cx="84" cy="68" r="5"/></g>`],
  'boss-land': [196, 176, `<rect x="4" y="70" width="36" height="94" rx="16" fill="#6a5a50"/><rect x="156" y="70" width="36" height="94" rx="16" fill="#6a5a50"/><path d="M5 90h34M5 108h34M5 126h34M5 144h34M157 90h34M157 108h34M157 126h34M157 144h34" stroke-width="2.500"/><rect x="26" y="82" width="144" height="74" rx="20" fill="#c9502f"/><path d="M42 94h112" stroke="#f0936f" stroke-width="6"/><path d="M84 138h28v28q0 7-14 7t-14-7z" fill="#c9502f"/>${head('elephant', 30, -2, 136)}${fierce(77, 119, 62, 0, 0) + cannons(30, 142, 92) + '<path d="M76 104q-12 10-10 30 12-6 20-24zM120 104q12 10 10 30-12-6-20-24z" fill="#fffaf0"/>'}`],
  // ---------- Luar angkasa ----------
  rocket: [84, 108, `<path d="M30 20l12-18 12 18z" fill="#ffca54"/><path d="M16 26L2 12v32zM68 26l14-14v32z" fill="#ef5f5f"/><path d="M42 106Q12 84 14 48q2-24 12-32h32q10 8 12 32 2 36-28 58z" fill="#f4f4f4"/><path d="M42 106q-13-10-20-22h40q-7 12-20 22z" fill="#ef5f5f"/><circle cx="42" cy="50" r="24" fill="#bfe8fb"/>${head('alien', 23, 28, 38)}`],
  asteroid: [72, 70, `<path d="M20 6l22-3 20 11 7 22-9 22-24 9-22-7L3 38l4-20z" fill="#b39a8a"/><path d="M14 20l10-8 14-2" fill="none" stroke="#dccabd" stroke-width="5"/><g fill="#93796a" stroke="none"><circle cx="52" cy="20" r="6"/><circle cx="18" cy="48" r="5"/><circle cx="50" cy="54" r="4"/></g><g fill="#3a2119" stroke="none"><circle cx="27" cy="33" r="3.500"/><circle cx="43" cy="33" r="3.500"/></g><path d="M29 42q6 5 12 0" fill="none" stroke-width="2.500"/>`],
  ufo: [108, 84, `<path d="M24 46Q24 6 54 6t30 40z" fill="#bfe8fb"/>${head('alien', 33, 8, 42)}<ellipse cx="54" cy="55" rx="50" ry="17" fill="#9a72d6"/><path d="M14 51q40 14 80 0" fill="none" stroke="#c3a4ee" stroke-width="4"/><g fill="#ffe08a"><circle cx="24" cy="61" r="4.500"/><circle cx="44" cy="66" r="4.500"/><circle cx="64" cy="66" r="4.500"/><circle cx="84" cy="61" r="4.500"/></g>`],
  'boss-space': [200, 164, `<path d="M40 96Q36 6 100 6t60 90z" fill="#bfe8fb"/>${head('alien', 47, 4, 106)}<path d="M54 40q10-20 26-25" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="100" cy="116" rx="94" ry="32" fill="#4d3a94"/><path d="M20 108q80 28 160 0" fill="none" stroke="#8b77d6" stroke-width="7"/><g fill="#ffe08a"><circle cx="38" cy="126" r="8"/><circle cx="78" cy="136" r="8"/><circle cx="122" cy="136" r="8"/><circle cx="162" cy="126" r="8"/></g>${fierce(80, 122, 58, 84, 26) + cannons(14, 162, 92)}`],
  // ---------- Misi khusus ----------
  storm: [112, 76, `<path d="M28 68C6 68 4 42 24 40 24 14 56 8 64 26c14-9 30 2 26 18 20 2 18 24 0 24z" fill="#6d7a94"/><path d="M28 34q4-12 16-12" fill="none" stroke="#a5b1c6" stroke-width="5"/><g fill="#2f2436" stroke="none"><circle cx="46" cy="46" r="3.500"/><circle cx="66" cy="46" r="3.500"/></g><path d="M40 38l9 3M72 38l-9 3" stroke-width="3"/><path d="M50 57q6-5 12 0" fill="none" stroke-width="2.500"/>`],
  'storm-warn': [112, 76, `<path d="M28 68C6 68 4 42 24 40 24 14 56 8 64 26c14-9 30 2 26 18 20 2 18 24 0 24z" fill="#ffe27a"/><path d="M28 34q4-12 16-12" fill="none" stroke="#fff" stroke-width="5"/><g fill="#2f2436" stroke="none"><circle cx="46" cy="46" r="3.500"/><circle cx="66" cy="46" r="3.500"/></g><circle cx="56" cy="57" r="4" fill="#5b3422"/>`],
  bolt: [54, 200, `<path d="M30 3L8 84h18L10 138h15L16 196l32-78H31l17-54H30L42 3z" fill="#ffd21a"/><path d="M28 14L16 76" stroke="#fff6c4" stroke-width="4"/>`],
  tornado: [88, 100, `<path d="M6 14q38-16 76 0-2 12-12 18 2 9-8 15 2 9-8 14 0 9-6 13 2 12-10 22-4-12-8-16 0-8-6-14-8-4-6-14-10-6-7-16Q8 28 6 14z" fill="#9fb0c8"/><path d="M14 18q30 9 60 0M22 36q22 7 42 0M30 53q14 5 26 0M36 68q8 4 15 0" fill="none" stroke="#dbe4f0" stroke-width="4"/><g fill="#2f2436" stroke="none"><circle cx="35" cy="28" r="3.400"/><circle cx="53" cy="28" r="3.400"/></g>`],
  // Pertunjukan udara. Ringnya digambar dua kali, separuh di belakang pesawat dan separuh di depan, supaya tampak dilewati.
  paraglider: [104, 112, `<path d="M8 34L44 84M96 34L60 84M34 26l14 56M70 26L56 82" fill="none" stroke-width="1.800"/><path d="M4 38Q10 4 52 4t48 34q-10-8-20-3-9-8-18-3-10-6-20 0-9-5-18 3-10-5-20 3z" fill="#ff8a3d"/><path d="M34 33Q32 12 44 5h16q12 7 10 28-4-3-8-1-10-6-20 0-4-2-8 1z" fill="#ffe27a"/><path d="M14 24q8-12 20-15" fill="none" stroke="#ffd0ab" stroke-width="4"/><path d="M36 92q16 16 32 0l-4 14H40z" fill="#4a93e6"/>${head('rabbit-face', 33, 66, 38)}`],
  parachute: [92, 116, `<path d="M8 42l32 34M84 42L52 76M46 42v30" fill="none" stroke-width="1.800"/><path d="M4 44Q6 4 46 4t42 40q-7-7-14 0-7-7-14 0-7-7-14 0-7-7-14 0-7-7-14 0-7-7-14 0z" fill="#a26be0"/><path d="M32 44Q32 16 46 4q14 12 14 40-7-7-14 0-7-7-14 0z" fill="#ffd0e4"/><path d="M14 28q5-11 15-16" fill="none" stroke="#d8c2f8" stroke-width="4"/><path d="M34 94q12 8 24 0l3 16H31z" fill="#5cc46a"/>${head('monkey', 25, 62, 42)}`],
  banner: [236, 64, `<path d="M118 32h42" stroke-width="2"/><path d="M6 14q28 10 56 0t56 0v36q-28 10-56 0T6 50l12-18z" fill="#fffaf0"/><path d="M12 19q25 7 50-1t56 0M12 45q25 7 50-1t56 0" fill="none" stroke="#ef5f5f" stroke-width="3"/><g stroke-width="2"><path d="M42 23l3 6 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1z" fill="#ffd21a"/><path d="M67 41c-16-10-8-20 0-13 8-7 16 3 0 13z" fill="#ff6fa5"/><path d="M93 23l3 6 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1z" fill="#4a93e6"/></g><path d="M158 32q2-16 30-18 34 0 36 18-2 18-36 18-28-2-30-18z" fill="#ffca3a"/><path d="M152 12h10l12 16h-16z" fill="#ef5f5f"/><path d="M182 40h24q6 0 6 6t-6 6h-24q-6 0-6-6t6-6z" fill="#ef5f5f"/>${head('cat-face', 180, 2, 32)}<path d="M228 14v36" stroke="#fffaf0" stroke-width="7"/><path d="M228 14v36" stroke-width="2"/>`],
  // Yang dilempar musuh. Semuanya berpinggir merah supaya mudah dibedakan dari bintang dan huruf.
  'shot-sky': [44, 44, `${DANGER}<circle cx="22" cy="22" r="12" fill="#a26be0"/><path d="M12 17q10 2 18 12M11 24q8 1 12 9M19 11q9 4 14 13" fill="none" stroke="#e3d1fb" stroke-width="2"/>`],
  'shot-ocean': [44, 44, `${DANGER}<circle cx="22" cy="22" r="12" fill="#3d4f7d"/><path d="M15 19q2-5 7-5" fill="none" stroke="#a9bbe6" stroke-width="3"/>`],
  'shot-land': [44, 44, `${DANGER}<circle cx="22" cy="23" r="12" fill="#e8553f"/><path d="M22 14l-6-3M22 14l6-3M22 14v-4" stroke="#3f8a3f" stroke-width="3"/><path d="M15 21q1-4 5-5" fill="none" stroke="#ffc1b0" stroke-width="2.500"/>`],
  'shot-space': [44, 44, `${DANGER}<circle cx="22" cy="22" r="12" fill="#7ed957"/><circle cx="18" cy="18" r="3.500" fill="#e0ffcf" stroke="none"/><circle cx="26" cy="26" r="2.500" fill="#4ea12f" stroke="none"/>`],
  armor: [100, 100, `<circle cx="50" cy="50" r="45" fill="#ffb23d" fill-opacity=".25" stroke="#c96a10" stroke-width="5"/><path d="M22 42q5-17 22-22" fill="none" stroke="#fff" stroke-width="6"/>`],
  'armor-cracked': [100, 100, `<circle cx="50" cy="50" r="45" fill="#ffb23d" fill-opacity=".12" stroke="#c96a10" stroke-width="4" stroke-dasharray="22 9"/><path d="M70 12l-8 16 11 6-9 15M20 62l14-3 3 12 13-4" fill="none" stroke="#c96a10" stroke-width="3"/>`],
  crown: [60, 44, `<path d="M6 38L3 12l15 11L30 4l12 19 15-11-3 26z" fill="#ffca3a"/><path d="M10 31h40" stroke="#fff0b3" stroke-width="4"/><circle cx="30" cy="26" r="4" fill="#ef5f5f" stroke-width="2"/>`],
  'hoop-back': [124, 64, HOOP('M8 32a54 24 0 0 1 108 0')],
  'hoop-front': [124, 64, HOOP('M8 32a54 24 0 0 0 108 0')],
  'friend-hoop': [124, 64, HOOP('M8 32a54 24 0 0 1 108 0a54 24 0 0 1-108 0')],
  // Gambar untuk kata lima huruf yang belum ada di shared/js/art.js.
  boat: [84, 84, `<path d="M42 8v48" stroke-width="4"/><path d="M46 10q28 18 30 40H46z" fill="#fffaf0"/><path d="M38 18q-20 14-24 32h24z" fill="#ffca3a"/><path d="M6 56h72q-4 20-18 22H24Q10 76 6 56z" fill="#ef5f5f"/><path d="M14 63h56" stroke="#ffb3a8" stroke-width="4"/>`],
  bread: [88, 76, `<path d="M10 34Q0 10 26 8h36q26 2 16 26l-2 30q-1 6-8 6H20q-7 0-8-6z" fill="#d98e43"/><path d="M19 34Q10 17 28 16h32q18 1 9 18l-2 24q-1 4-5 4H26q-4 0-5-4z" fill="#ffe3ad"/><path d="M33 28l4 6M49 26l4 6M39 44l4 6" stroke="#d98e43"/>`],
  lemon: [88, 72, `<path d="M8 40q-6-8 4-12Q26 6 48 8q18 2 26 16 10 2 8 12-2 6-8 8-10 20-32 20Q20 64 8 40z" fill="#ffe14a"/><path d="M22 28q8-11 20-12" fill="none" stroke="#fff8c0" stroke-width="5"/><path d="M48 8q6-10 20-4-4 10-20 4z" fill="#5cb85c"/>`],
  snake: [88, 80, `<path d="M70 66H22q-14 0-14-11t14-11h34q10 0 10-9t-10-9H40" fill="none" stroke="#5b3422" stroke-width="21"/><path d="M70 66H22q-14 0-14-11t14-11h34q10 0 10-9t-10-9H40" fill="none" stroke="#6cc25a" stroke-width="15" transform="translate(0 0)"/><path d="M26 66h.1M44 66h.1M62 66h.1M34 44h.1M50 44h.1" stroke="#ffe27a" stroke-width="7"/><path d="M15 27H5M5 27l-4-4M5 27l-4 4" stroke="#ef4f4f"/><ellipse cx="31" cy="24" rx="17" ry="14" fill="#6cc25a"/><g fill="#3a2119" stroke="none"><circle cx="25" cy="20" r="3.500"/><circle cx="37" cy="20" r="3.500"/></g><path d="M25 29q6 4 11 0" fill="none" stroke-width="2"/>`],
  train: [96, 80, `<path d="M52 12h34v44H52z" fill="#4a93e6"/><path d="M48 6h42v9H48z" fill="#ef5f5f"/><path d="M60 22h18v15H60z" fill="#dff1fa"/><path d="M12 32h42v26H12z" fill="#ef5f5f"/><path d="M18 14h14l-3 18h-8z" fill="#ffca3a"/><path d="M6 56h84v8H6z" fill="#ffca3a"/><path d="M17 39h28" stroke="#ffb3a8" stroke-width="4"/><g fill="#8d9aa8"><circle cx="22" cy="66" r="9"/><circle cx="46" cy="66" r="9"/><circle cx="74" cy="64" r="12"/></g>`],
  'alien-face': [64, 64, head('alien', 0, 0, 64)],
  rock: [72, 70, `<path d="M18 7l24-5 20 13 7 24-12 22-24 7L8 56 3 32z" fill="#7d6a78"/><path d="M14 22l9-9 15-4" fill="none" stroke="#b3a1ae" stroke-width="5"/><g fill="#5f4f5b" stroke="none"><circle cx="48" cy="24" r="8"/><circle cx="23" cy="42" r="6"/><circle cx="46" cy="50" r="5"/></g>`],
  smoke: [100, 72, `<path d="M24 64C4 64 2 40 20 38 18 16 46 8 56 24c12-10 30 0 25 17 18 2 16 23 0 23z" fill="#7d7480"/><path d="M28 34q3-10 13-12M66 34q7 0 9 7" fill="none" stroke="#aaa1ad" stroke-width="5"/><g fill="#2f2436" stroke="none"><circle cx="42" cy="44" r="3.200"/><circle cx="60" cy="44" r="3.200"/></g><path d="M46 54q5-4 10 0" fill="none" stroke-width="2.500"/>`],
  fire: [88, 100, `<path d="M36 62h16l4 32H32z" fill="#8a5a3c"/><path d="M44 3q4 16 16 24 4-6 2-12 20 18 20 42 0 26-38 27Q6 83 6 56q0-16 12-28 0 10 7 13Q26 18 44 3z" fill="#f59d3d"/><path d="M44 36q16 14 16 29 0 15-16 15T28 65q0-12 8-17 0 6 4 7 0-11 4-19z" fill="#ffe27a" stroke="none"/><g fill="#3a2119" stroke="none"><circle cx="37" cy="62" r="3"/><circle cx="51" cy="62" r="3"/></g><path d="M40 70q4-3 8 0" fill="none" stroke-width="2.500"/>`],
  'tree-happy': [88, 100, `<path d="M37 62h14l4 32H33z" fill="#a8703f"/><path d="M44 5q20 0 22 18 18 6 14 24-4 18-22 17-14 8-28 0Q12 65 8 47 4 29 22 23 24 5 44 5z" fill="#58bd7b"/><path d="M20 38q2-9 12-10 3-11 12-13" fill="none" stroke="#a7e3b0" stroke-width="5"/><g fill="#3a2119" stroke="none"><circle cx="36" cy="42" r="3.200"/><circle cx="52" cy="42" r="3.200"/></g><path d="M38 50q6 6 12 0" fill="none" stroke-width="2.500"/>`],
  drop: [30, 40, `<path d="M15 3q12 16 12 24 0 10-12 10T3 27Q3 19 15 3z" fill="#5fb8ee"/><path d="M9 25q0-5 4-10" fill="none" stroke="#e2f5ff" stroke-width="3"/>`],
  // ---------- Pemandangan (garis tipis supaya tidak tertukar dengan lawan) ----------
  island: [150, 110, `<g stroke="none"><ellipse cx="75" cy="64" rx="72" ry="42" fill="#bdeaf0"/><ellipse cx="75" cy="60" rx="60" ry="33" fill="#f7e0a8"/><ellipse cx="72" cy="54" rx="42" ry="21" fill="#8fd08a"/></g><g stroke-width="2"><path d="M72 54q-2-20 6-30" fill="none" stroke="#a8703f" stroke-width="6"/><path d="M78 24q-22-10-30 6 18-4 30-6zM78 24q16-16 30 0-18-2-30 0zM78 24q-10 4-10 20 10-8 10-20zM78 24q14 4 16 18-14-6-16-18z" fill="#58bd7b"/></g>`],
  tree: [70, 84, `<g stroke="#4c7a45" stroke-width="2"><path d="M30 54h10l3 24H27z" fill="#a8703f"/><path d="M35 4q17 0 18 15 14 5 11 19-3 15-18 14-11 7-22 0Q9 53 6 38 3 24 17 19 18 4 35 4z" fill="#7cc46c"/></g>`],
  field: [170, 110, `<g stroke="none"><rect x="5" y="5" width="160" height="100" rx="22" fill="#bfe08a"/><path d="M28 18v74M54 18v74M80 18v74M106 18v74M132 18v74" stroke="#a5cf70" stroke-width="8"/></g>`],
  farm: [110, 92, `<g stroke="#9a7050" stroke-width="2"><path d="M18 42h74v44H18z" fill="#fff0d8"/><path d="M8 44L55 8l47 36z" fill="#e88a78"/><path d="M46 58h18v28H46z" fill="#b98d6b"/></g>`],
  pond: [140, 84, `<g stroke="none"><ellipse cx="70" cy="42" rx="66" ry="38" fill="#cfe8a0"/><ellipse cx="70" cy="42" rx="56" ry="30" fill="#8fd3ee"/><path d="M40 34h26M76 50h24" stroke="#d6f2fb" stroke-width="4"/></g>`],
  planet: [150, 110, `<g stroke="#3a2f66" stroke-width="2"><circle cx="75" cy="55" r="40" fill="#e9a06b"/><path d="M38 44q36 12 74-2M40 66q36 12 70-2" fill="none" stroke="#f6c79d" stroke-width="7"/><path d="M36 64Q2 82 10 88q14 8 76-18T140 24q-6-8-34 4" fill="none" stroke="#f2e2b0" stroke-width="7"/></g>`],
  moon: [90, 90, `<g stroke="none"><circle cx="45" cy="45" r="40" fill="#cfd4ea"/><circle cx="32" cy="34" r="9" fill="#b2b9d8"/><circle cx="58" cy="54" r="12" fill="#b2b9d8"/><circle cx="32" cy="62" r="6" fill="#b2b9d8"/></g>`],
  lock: [48, 54, `<path d="M13 24V16q0-11 11-11t11 11v8" fill="none" stroke-width="5"/><rect x="6" y="23" width="36" height="27" rx="8" fill="#ffd45c"/><circle cx="24" cy="35" r="3.500" fill="#5b3422"/>`],
  bone: [32, 38, BONE],
  star: [60, 56, STAR],
  cloud: [100, 68, `<g stroke="none">${CLOUD} fill="#fff"/><path d="M24 62C12 62 6 54 8 46q12 10 76 6-2 10-4 10z" fill="#dff1fa"/></g>`],
  puff: [100, 68, `${CLOUD} fill="#fff" stroke="#8cb9d6"/><g fill="#5b3422" stroke="none"><circle cx="40" cy="40" r="3"/><circle cx="58" cy="40" r="3"/></g><path d="M43 47q6 6 12 0" fill="none" stroke-width="2.500"/><g fill="#f58c8c" stroke="none" opacity=".6"><circle cx="33" cy="47" r="4"/><circle cx="65" cy="47" r="4"/></g>`],
  gift: [76, 100, `
    <path d="M22 44L10 24M54 44l12-20M38 42V26" stroke-width="2"/><path d="M4 26Q6 4 38 4t34 22q-6-5-11 0-6-5-12 0-5-5-11 0-6-5-11 0-6-5-12 0-5-5-11 0z" fill="#58bd7b"/><path d="M27 26Q28 8 38 4q10 4 11 22-5-5-11 0-6-5-11 0z" fill="#fffaf0"/>
    <path d="M16 54h44v40H16z" fill="#4283d6"/><path d="M12 44h52v13H12z" fill="#5fa6ec"/><path d="M33 44h10v50H33z" fill="#ffd45c"/>
    <path d="M38 44q-16-2-12-10 8-4 12 10 4-14 12-10 4 8-12 10z" fill="#ffd45c"/>`],
  heart: [60, 58, HEART],
  triple: [60, 58, `<g transform="translate(20 1) scale(.66)">${BONE}</g><g transform="translate(4 18) rotate(-16 10 12) scale(.62)">${BONE}</g><g transform="translate(36 13) rotate(16 10 12) scale(.62)">${BONE}</g>`],
  shield: [60, 60, BUBBLE],
  magnet: [60, 58, MAGNET],
  hand: [60, 64, '<path d="M22 32V11q0-6 5-6t5 6v15l16 4q7 2 6 9l-3 14q-1 7-8 7H27q-5 0-8-5L8 40q-2-5 2-7t7 2z" fill="#fff5e4"/>'],
};

// Teman yang diselamatkan: melambai dari dalam balon udara kecil.
for (const id of ['cat-face', 'rabbit-face', 'panda', 'tiger-face', 'monkey']) {
  DRAW[`friend-${id}`] = [72, 104, `<path d="M36 50L22 74M36 50l14 24" stroke-width="2"/><path d="M36 3q22 0 22 23 0 17-22 26Q14 43 14 26 14 3 36 3z" fill="#ff8fc0"/><path d="M21 23q2-11 10-14" fill="none" stroke="#ffe0ee" stroke-width="4"/>${head(id, 14, 56, 44)}`];
}
export const hasSprite = name => name in DRAW;

// Setiap gambar memakai nama gradasi sendiri; kalau sama, warnanya hilang saat gambar pertama sedang disembunyikan.
let serial = 0;
const ownIds = text => (text.includes('pelangi') ? text.replaceAll('pelangi', `pelangi${++serial}`) : text);

export const svg = name => {
  const [w, h, body] = DRAW[name];
  return ownIds(`<svg xmlns="http://www.w3.org/2000/svg" class="pic" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g stroke="${LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`);
};

// Setiap gambar disiapkan sekali pada ukuran layar, jadi menggambarnya ringan di ponsel lama.
const sheets = {};
let sheetScale = 0;
async function load(name) {
  const [w, h] = DRAW[name];
  const img = new Image(w, h);
  img.src = `data:image/svg+xml,${encodeURIComponent(svg(name))}`;
  await img.decode().catch(() => {});
  return { img, w, h };
}
function prepare(s) {
  s.ready = document.createElement('canvas');
  s.ready.width = Math.ceil(s.w * sheetScale);
  s.ready.height = Math.ceil(s.h * sheetScale);
  s.ready.getContext('2d').drawImage(s.img, 0, 0, s.ready.width, s.ready.height);
}
export async function loadSprites() {
  await Promise.all(Object.keys(DRAW).map(async name => { sheets[name] = await load(name); }));
}
export function sizeSprites(scale) {
  sheetScale = scale;
  Object.values(sheets).forEach(prepare);
}

// Memakaikan hiasan. Kalau hiasan diganti cepat-cepat, yang terakhir dipilih yang dipakai.
let turn = 0;
export async function dress(look) {
  const mine = ++turn;
  DRAW.puppy[2] = plane(look);
  const sheet = await load('puppy');
  if (mine !== turn) return;
  if (sheetScale) prepare(sheet);
  sheets.puppy = sheet;
}

// Menggambar dengan titik tengah di x, y.
export function draw(ctx, name, x, y, { size = 1, turn = 0, alpha = 1, flip = false } = {}) {
  const s = sheets[name];
  if (!s?.ready) return;
  ctx.save();
  ctx.translate(x, y);
  if (turn) ctx.rotate(turn);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  ctx.drawImage(s.ready, -s.w * size / 2, -s.h * size / 2, s.w * size, s.h * size);
  ctx.restore();
}
