// Jet pemain: lima bentuk badan, enam cat dan lima tampilan senjata dari hanggar (shop.js). Kotak gambar 124 x 136, hidung di atas.
import { both, hull, plate, rivets, seams, shine, tube } from './metal.js';

export const BOX = [124, 136];
const C = 62;

// Titik sisi kanan: [jarak dari tengah, y]. nozzles = letak mesin, juga dipakai view.js untuk semburan apinya.
export const JETS = {
  falcon: {
    wings: [[5, 46], [14, 56], [52, 86], [54, 95], [34, 97], [10, 99]], tail: [[6, 104], [25, 119], [25, 127], [7, 124]],
    body: [[0, 3], [3, 14], [6, 28], [9, 42], [11, 60], [11, 92], [9, 122], [0, 124]],
    fins: 'M66 98L70 92 71 122 66 124z', seams: 'M72 60L104 94M84 72L82 97M51 66h22M52 82h20M53 100h18', nozzles: [[0, 125]], pods: [[30, 78]],
  },
  eagle: {
    wings: [[10, 44], [20, 52], [55, 80], [56, 92], [40, 95], [14, 97]], tail: [[14, 102], [36, 114], [37, 125], [16, 124]],
    body: [[0, 3], [4, 14], [7, 30], [9, 40], [17, 46], [18, 92], [16, 124], [3, 124], [2, 112], [0, 112]],
    fins: 'M76 92L82 88 84 120 77 124z', seams: 'M80 56L112 88M92 66L90 95M46 62h32M45 80h34M62 62v50', nozzles: [[-9, 126], [9, 126]], pods: [[30, 72], [42, 80]],
  },
  delta: {
    wings: [[5, 40], [12, 52], [50, 104], [50, 113], [12, 117]], tail: [[5, 30], [25, 41], [26, 47], [6, 46]],
    body: [[0, 2], [3, 14], [6, 28], [9, 40], [13, 54], [13, 100], [10, 125], [0, 127]],
    fins: 'M60 88L64 88 65 126 59 126z', seams: 'M74 62L104 106M86 78L84 114M50 62h24M49 84h26M50 104h24', nozzles: [[-5, 127], [5, 127]], pods: [[26, 84], [37, 96]],
  },
  shark: {
    wings: [[9, 72], [50, 50], [56, 52], [55, 60], [30, 92], [10, 102]], tail: [[6, 106], [30, 117], [30, 126], [8, 125]],
    body: [[0, 2], [4, 14], [7, 26], [11, 38], [15, 52], [15, 94], [12, 124], [0, 126]],
    fins: 'M72 96L80 92 80 122 73 125z', seams: 'M74 78L112 58M92 66L86 90M48 60h28M47 80h30M49 100h26', nozzles: [[-7, 127], [7, 127]], pods: [[30, 72], [43, 64]],
  },
  stealth: {
    wings: [[4, 30], [14, 46], [58, 88], [56, 96], [40, 92], [30, 106], [12, 100]], tail: [[10, 104], [32, 118], [26, 129], [9, 122]],
    body: [[0, 2], [5, 14], [10, 30], [16, 50], [18, 74], [15, 106], [9, 120], [0, 114]],
    fins: 'M76 96L88 104 84 118 76 116z', seams: 'M76 56L106 90M62 54L78 74 74 104M62 54L46 74 50 104M62 54v58M78 74L94 90', nozzles: [[-6, 120], [6, 120]], pods: [[26, 66]],
  },
};

// Cat: [gelap, tengah, terang], lalu dua warna loreng dan warna hiasan.
export const PAINTS = {
  steel: { base: ['#4c5866', '#93a2b1', '#e8eff5'], camo: [], trim: '#d8402f' },
  jungle: { base: ['#35442a', '#6c8048', '#aebd7c'], camo: ['#2c3b22', '#4a3b26'], trim: '#e8b33a' },
  sand: { base: ['#7a6340', '#c2a572', '#f0dcae'], camo: ['#8a6238', '#5d6a44'], trim: '#b8321f' },
  arctic: { base: ['#74879a', '#c6d5e2', '#ffffff'], camo: ['#8298ac', '#4f6479'], trim: '#e2542c' },
  ocean: { base: ['#1c3350', '#3d6c9c', '#8fc0e6'], camo: ['#17304c', '#7fb4d6'], trim: '#ffcf3f' },
  tiger: { base: ['#8a4510', '#e0832a', '#ffc46b'], camo: ['#17130f'], trim: '#17130f', stripes: true },
};

// Senjata: warna peluru [pendar, badan, inti] dan warna peluru kendali.
export const WEAPONS = {
  gold: { shot: ['#ff8a1f', '#ffc53d', '#fff6d0'], missile: ['#8d99a6', '#eef3f7', '#d8402f'] },
  azure: { shot: ['#1e7dff', '#57c4ff', '#eafaff'], missile: ['#1c4f86', '#7fc4f5', '#ffffff'] },
  emerald: { shot: ['#12a84c', '#58ee83', '#eafff0'], missile: ['#2c5a30', '#9bdc86', '#ffd23f'] },
  sharkjaw: { shot: ['#e0281f', '#ff7466', '#fff0ec'], missile: ['#2b3b4a', '#8aa2b6', '#d8402f'], teeth: true },
  plasma: { shot: ['#9a2cf0', '#d98bff', '#fdf2ff'], missile: ['#4c2380', '#c48cf2', '#54f0e0'] },
};

export const BLOBS = [
  'M8 92q10-12 22-6t16-4 4 14-18 12-28-2zM70 50q8-8 16 2t18 14-6 12-18-8-14-14zM52 14q10 4 16 0t2 14-14 6zM84 92q12-6 24 0t12 8-22 8-18-8zM44 104q10-4 14 6t16 6-4 14-20 0-10-24z',
  'M22 76q8-10 18-4t10 12-16 6-16-8zM54 58q10-6 16 4t-2 14-16-2-4-14zM92 74q10 0 14 10t-10 4-12-8zM54 34q8-4 14 4t-6 12-12-6zM30 112q8-6 14 2t-6 14-14-4zM76 112q8-8 16 0t-4 14-14-2z',
];
export const STRIPES = 'M44 30l18 7 18-7-18 13zM42 48l20 8 20-8-20 15zM6 84l34-8-28 14zM118 84l-34-8 28 14zM20 70l26-4-22 12zM104 70l-26-4 22 12zM42 72l20 8 20-8-20 15zM34 92l28 4 28-4-28 13zM40 108l22 6 22-6-22 14zM8 98l30-8-20 14zM116 98l-30-8 20 14z';
const camoOf = ({ camo, stripes }, clip) => (camo.length ? `<g clip-path="url(#${clip})" stroke="none">${stripes ? `<path d="${STRIPES}" fill="${camo[0]}"/>` : camo.map((c, i) => `<path d="${BLOBS[i]}" fill="${c}"/>`).join('')}</g>` : '');

// Peluru kendali tegak dengan hidung di atas; juga tergantung di bawah sayap.
function missile({ missile: [dark, light, tip], teeth }, x, y, k = 1) {
  return `<g transform="translate(${x} ${y}) scale(${k})" stroke-width="1.400"><path d="M-3 15l-6 7v6l6-3zM3 15l6 7v6l-6-3z" fill="${tip}"/><path d="M-4-10Q-3-20 0-22 3-20 4-10V26H-4z" fill="${dark}"/><path d="M-2.200-10h2.700V25h-2.700z" fill="${light}" stroke="none"/><path d="M-4-10Q-3-20 0-22 3-20 4-10z" fill="${teeth ? '#fff' : tip}"/>${teeth ? '<path d="M-4-8l2 4 2-4 2 4 2-4" fill="none" stroke="#d8402f" stroke-width="1.800"/>' : ''}</g>`;
}

export function jetBody({ jet, paint, weapon }) {
  const shape = JETS[jet];
  const look = PAINTS[paint];
  const [dark, mid, light] = look.base;
  const wings = hull(C, shape.wings);
  const tail = hull(C, shape.tail);
  const body = hull(C, shape.body);
  const arms = shape.pods.map(([x, y]) => both(C, missile(WEAPONS[weapon], C + x, y, 0.72))).join('');
  const fire = shape.nozzles.map(([x, y]) => `<path d="M${C + x - 5.5} ${y - 9}h11l-1.500 10h-8z" fill="#2a3038"/><path d="M${C + x - 3.5} ${y - 1}h7" stroke="#ffab45" stroke-width="2"/>`).join('');
  return `<defs>${plate('w', [dark, mid, light])}${tube('b', look.base)}<linearGradient id="g" y2="1" x2=".6"><stop offset="0" stop-color="#dff6ff"/><stop offset=".35" stop-color="#4fa3cf"/><stop offset="1" stop-color="#0c2740"/></linearGradient>
    <linearGradient id="s"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity=".3"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
    <clipPath id="cw"><path d="${wings}${tail}"/></clipPath><clipPath id="cb"><path d="${body}"/></clipPath></defs>
    ${arms}<path d="${tail}" fill="url(#w)"/><path d="${wings}" fill="url(#w)"/>${camoOf(look, 'cw')}
    <path d="${tail}${wings}" fill="none"/>${seams(shape.seams)}
    ${fire}<path d="${body}" fill="url(#b)"/>${camoOf(look, 'cb')}<path d="${body}" fill="url(#s)"/>
    <path d="M${C - 4} 15L${C} 3l4 12z" fill="${look.trim}" stroke-width="1"/>
    <path d="M${C} 22q7 5 6.500 19-1.500 9-6.500 12-5-3-6.500-12Q55 27 ${C} 22z" fill="url(#g)"/><path d="M${C - 6} 38h12" stroke-width="1.400"/>${shine(`M${C - 2.5} 28q-2 4-2 8`, 1.8, 0.9)}
    ${both(C, `<path d="${shape.fins}" fill="url(#w)" stroke-width="1.400"/>`)}
    ${seams(`M${C - 5} 60v44M${C + 5} 60v44M${C - 5} 70h10M${C - 5} 92h10`)}${rivets([[C - 8, 66], [C + 8, 66], [C - 8, 86], [C + 8, 86]])}
    <path d="M${C - 4} 76h8v5h-8z" fill="${look.trim}" stroke="none"/>`;
}

export function shotBody({ shot: [halo, color, core] }) {
  return both(12, `<g stroke="none"><ellipse cx="5" cy="17" rx="4.800" ry="16" fill="${halo}" fill-opacity=".4"/><path d="M5 1q3 5 3 14 0 9-3 17-3-8-3-17 0-9 3-14z" fill="${color}"/><path d="M5 4q1.400 5 1.400 11T5 26q-1.400-5-1.400-11T5 4z" fill="${core}"/></g>`);
}
export const missileBody = weapon => missile(weapon, 12, 26);

// Gambar barang di rak hanggar.
const cut = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" class="pic" viewBox="${box}" aria-hidden="true"><g stroke="#0a0e14" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
export function shelfPicture(shelf, id, look, draw = jetBody) {
  if (shelf === 'weapon') return cut('0 0 76 56', `<g transform="translate(8 8) scale(1.200)">${shotBody(WEAPONS[id])}</g>${missile(WEAPONS[id], 55, 26)}`);
  const wanted = { ...look, [shelf]: id };
  return cut(`0 0 ${BOX.join(' ')}`, draw(wanted));
}
