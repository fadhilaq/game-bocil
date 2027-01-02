// Mesin perang musuh, raksasa dan rintangan, dilihat dari atas. Semuanya menghadap ke bawah, ke arah pemain. nama: [lebar, tinggi, isi].
import { barrel, both, glow, hull, lamp, plate, rivets, seams, shine, tube } from './metal.js';

const GUN = ['#1d232b', '#465260', '#8d9bab'];
const RED = ['#3a0f10', '#8e2420', '#e0604a'];
const OLIVE = ['#23291c', '#55603c', '#98a468'];
const NAVY = ['#1a2430', '#4a5b6c', '#a3b4c2'];
const defs = (...list) => `<defs>${list.join('')}</defs>`;
const vents = (x, y, n, w = 10) => `<path d="${Array.from({ length: n }, (_, i) => `M${x} ${y + i * 4}h${w}`).join('')}" stroke="#0a0e14" stroke-width="2"/>`;
const engine = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1f26"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="url(#hot)" stroke="none"/><path d="M${x - r * 0.7} ${y}h${r * 1.4}M${x} ${y - r * 0.7}v${r * 1.4}" stroke-width="1" stroke-opacity=".6"/>`;
const HOT = glow('hot', '#ffb14a', '#8a1a0c');

// Jet musuh: hidung di bawah.
const fighter = `${defs(tube('b', GUN), plate('w', GUN), plate('r', RED))}
  ${both(46, '<path d="M50 74L86 42l2-10-10-2-28 12z" fill="url(#w)"/><path d="M70 50l16-14-1 7-14 13z" fill="url(#r)" stroke="none"/><path d="M50 22l18-12V4L50 8z" fill="url(#w)"/><path d="M68 60v16" stroke-width="5"/><path d="M68 61v13" stroke="#8d9bab" stroke-width="2"/>')}
  <path d="${hull(46, [[7, 4], [10, 20], [11, 56], [7, 78], [3, 96], [0, 102]])}" fill="url(#b)"/><path d="M39 4h14v6H39z" fill="#20262e"/>
  <path d="M46 62q6 3 6 13-1 9-6 14-5-5-6-14 0-10 6-13z" fill="#5a0f10"/>${shine('M43.500 70q-1 5 1 11', 1.6, 0.7)}${seams('M38 24h16M37 40h18M46 24v34M60 62L78 34')}<path d="M43 96l3 7 3-7z" fill="url(#r)"/>${lamp(46, 32, 2.6)}`;

const drone = `${defs(plate('w', GUN), tube('b', GUN))}
  <path d="${hull(40, [[0, 20], [8, 14], [37, 8], [38, 16], [16, 40], [6, 62], [0, 66]])}" fill="url(#w)"/><path d="${hull(40, [[6, 6], [9, 20], [8, 48], [0, 62]])}" fill="url(#b)"/>
  ${seams('M12 14L30 36M68 14L50 36M34 30h12')}${both(40, '<path d="M70 9l7-1 1 8-5 5z" fill="#c23327"/>')}${lamp(40, 46, 5)}<path d="M35 6h10" stroke="#ffab45" stroke-width="3"/>`;

// Helikopter; baling-balingnya digambar terpisah supaya bisa berputar.
const heli = `${defs(tube('b', OLIVE), plate('w', OLIVE))}
  <path d="M43 6h8l2 46H41z" fill="url(#b)"/><path d="M30 8l34 4v5L30 13z" fill="url(#w)"/><path d="M62 2v18" stroke-width="3"/>
  ${both(47, '<path d="M56 58h28v9H56z" fill="url(#w)"/><path d="M70 54h9v24h-9z" fill="#353d2c"/><path d="M72 78h5v4h-5z" fill="#ffab45" stroke-width="1"/><path d="M81 56h6v18h-6z" fill="#6c2018"/>')}
  <path d="${hull(47, [[7, 36], [14, 46], [15, 72], [11, 92], [5, 100], [0, 101]])}" fill="url(#b)"/>
  <path d="M47 76q9 0 9 8-2 11-9 13-7-2-9-13 0-8 9-8z" fill="#4a1012"/><path d="M47 77v19M39 86h16" stroke-width="1.200"/>${shine('M42 81q-1 4 1 8', 1.6, 0.7)}${seams('M34 62h26M35 52h24')}${vents(42, 44, 2)}
  <circle cx="47" cy="60" r="7" fill="url(#w)"/>${barrel(47, 99, 10, 4, '#465260')}`;
const rotor = `<g stroke="none"><circle cx="60" cy="60" r="57" fill="#aab6c2" fill-opacity=".16"/><path d="M56 60L53 4h9l2 56zM64 60l3 56h-9l-2-56zM60 56L116 53v9l-56 2zM60 64L4 67v-9l56-2z" fill="#141a20" fill-opacity=".78"/></g><circle cx="60" cy="60" r="7" fill="#465260"/><circle cx="60" cy="60" r="2.500" fill="#c23327"/>`;

const track = (x, w, top, bottom) => `<rect x="${x}" y="${top}" width="${w}" height="${bottom - top}" rx="5" fill="#171b20"/><path d="${Array.from({ length: Math.floor((bottom - top - 6) / 6) }, (_, i) => `M${x + 2} ${top + 6 + i * 6}h${w - 4}`).join('')}" stroke="#4b545e" stroke-width="2"/>`;
const tank = `${defs(plate('w', OLIVE), tube('b', OLIVE))}${track(5, 16, 6, 84)}${track(59, 16, 6, 84)}
  <path d="M18 10h44l3 6v56l-7 10H22l-7-10V16z" fill="url(#w)"/>${seams('M20 22h40M20 66h40M30 10v12M50 10v12')}${vents(33, 12, 3, 14)}${shine('M19 16v52', 1.6, 0.35)}${rivets([[20, 28], [60, 28], [20, 60], [60, 60]])}${lamp(23, 76, 2.2, '#ffb02e')}${lamp(57, 76, 2.2, '#ffb02e')}`;
// Menara: pusat putarannya di tengah kotak, larasnya ke bawah.
const turretTank = `${defs(plate('w', OLIVE))}${barrel(36, 44, 24, 6, '#55603c')}<path d="${hull(36, [[9, 20], [16, 28], [15, 44], [8, 52]])}" fill="url(#w)"/><circle cx="41" cy="33" r="5" fill="#353d2c"/>${lamp(31, 40, 2.4)}${shine('M24 30q1-5 5-7', 1.6, 0.5)}`;
const turretShip = `${defs(plate('w', NAVY))}${barrel(29, 40, 24, 5, '#4a5b6c')}${barrel(43, 40, 24, 5, '#4a5b6c')}<path d="${hull(36, [[11, 21], [17, 30], [16, 46], [10, 51]])}" fill="url(#w)"/>${seams('M26 34h20')}${lamp(36, 42, 2.2)}${shine('M22 32q1-6 6-8', 1.6, 0.6)}`;
const turretBig = `${defs(plate('w', GUN))}${barrel(27, 44, 36, 8, '#465260')}${barrel(45, 44, 36, 8, '#465260')}<path d="${hull(36, [[14, 14], [24, 24], [23, 46], [14, 55]])}" fill="url(#w)"/>${seams('M18 32h36M28 15v17M44 15v17')}<circle cx="45" cy="25" r="5" fill="#20262e"/>${lamp(36, 42, 4)}${shine('M15 26q2-8 9-10', 2, 0.5)}`;

const deck = (c, points) => `<path d="${hull(c, points)}" fill="url(#h)"/>`;
// Kapal: haluan di bawah. Menaranya digambar view.js.
const ship = `${defs(tube('h', NAVY), plate('w', NAVY), plate('d', ['#26323d', '#5d6f7e', '#8a9aa7']))}
  ${deck(34, [[17, 4], [22, 14], [23, 96], [15, 128], [0, 152]])}<path d="${hull(34, [[13, 10], [17, 18], [17, 94], [11, 122], [0, 140]])}" fill="url(#d)" stroke-width="1"/>
  <path d="M22 58h24v30H22z" fill="url(#w)"/><path d="M26 50h16v14H26z" fill="url(#w)"/><path d="M24 84h20" stroke="#ffd98a" stroke-width="2.500"/><path d="M29 54h10v7H29z" fill="#171b20"/>${seams('M18 26h32M18 102h32M34 128v12')}<circle cx="34" cy="74" r="5" fill="#26323d"/><path d="M26 74h16" stroke="#c4d2de" stroke-width="2"/>${lamp(21, 50, 2)}${lamp(47, 50, 2)}${vents(28, 9, 2, 12)}`;

// ---------- Raksasa kecil ----------
const gunship = `${defs(tube('b', GUN), plate('w', GUN), plate('r', RED), HOT)}
  ${both(92, `<path d="M104 62l62-16 12 8-4 26-66 12z" fill="url(#w)"/><path d="M116 64l48-12 6 5-52 13z" fill="url(#r)" stroke="none"/>${barrel(130, 80, 28, 7, '#465260')}${barrel(144, 78, 24, 7, '#465260')}<path d="M100 14l30-10 4 10-30 16z" fill="url(#w)"/>`)}
  <path d="${hull(92, [[14, 8], [20, 30], [26, 60], [25, 104], [17, 132], [7, 146], [0, 148]])}" fill="url(#b)"/>${engine(82, 24, 8)}${engine(102, 24, 8)}
  <path d="M92 104q15 1 15 14-4 16-15 21-11-5-15-21 0-13 15-14z" fill="#5a0f10"/><path d="M92 105v33M78 120h28" stroke-width="1.600"/>${shine('M84 111q-2 6 2 14', 2.2, 0.75)}
  ${seams('M70 56h44M68 72h48M68 92h48M92 40v32')}${vents(80, 78, 3, 24)}${lamp(74, 64, 3.4)}${lamp(110, 64, 3.4)}${rivets([[72, 84], [112, 84], [72, 98], [112, 98]])}${barrel(92, 144, 14, 9, '#2a323b')}`;
const megatank = `${defs(plate('w', GUN), plate('r', RED), tube('b', GUN), HOT)}${track(4, 30, 8, 148)}${track(126, 30, 8, 148)}
  <path d="M28 14h104l6 10v104l-14 20H36l-14-20V24z" fill="url(#w)"/><path d="M36 122h88l-10 20H46z" fill="url(#r)"/><path d="M50 124l-8 16M70 124l-6 18M92 124l4 18M112 124l8 16" stroke="#0a0e14" stroke-width="5" stroke-opacity=".55"/>
  ${engine(58, 32, 9)}${engine(102, 32, 9)}${vents(72, 24, 5, 16)}${seams('M28 48h104M28 112h104M48 48v64M112 48v64')}${shine('M30 30v92', 2.2, 0.3)}${rivets([[38, 56], [122, 56], [38, 104], [122, 104], [38, 80], [122, 80]])}${lamp(38, 134, 4, '#ffb02e')}${lamp(122, 134, 4, '#ffb02e')}`;
const battleship = `${defs(tube('h', NAVY), plate('w', NAVY), plate('d', ['#222c36', '#566877', '#8596a4']), plate('r', RED), HOT)}
  ${deck(70, [[36, 4], [48, 22], [50, 130], [36, 176], [0, 214]])}<path d="${hull(70, [[29, 12], [40, 28], [41, 128], [28, 170], [0, 200]])}" fill="url(#d)" stroke-width="1"/>
  <path d="M42 78h56v46H42z" fill="url(#w)"/><path d="M50 62h40v40H50z" fill="url(#w)"/><path d="M56 104h28l-4 16H60z" fill="url(#r)"/><path d="M46 100h48" stroke="#ffd98a" stroke-width="3"/>${engine(61, 76, 7)}${engine(79, 76, 7)}
  ${seams('M30 40h80M30 134h80M70 170v28M50 88h40')}${lamp(40, 70, 3.4)}${lamp(100, 70, 3.4)}${lamp(70, 190, 3.4, '#ffb02e')}${vents(60, 14, 3, 20)}${rivets([[46, 84], [94, 84], [46, 118], [94, 118]])}`;

// Benteng terbang: lambungnya lebar, mesinnya menyala, dan haluannya seperti tengkorak besi.
const fortress = `${defs(tube('b', GUN), plate('w', ['#12161c', '#39434f', '#77869a']), plate('r', RED), HOT)}
  ${both(140, `<path d="M166 52L262 30l14 14-6 54-34 22-70 20z" fill="url(#w)"/><path d="M178 62l78-20 10 7-88 24z" fill="url(#r)"/><path d="M238 46l28 54 6-4 4-52-14-14z" fill="url(#b)" fill-opacity=".8"/>
    ${barrel(196, 124, 34, 11, '#465260')}${barrel(216, 118, 34, 11, '#465260')}${barrel(252, 96, 30, 9, '#465260')}<path d="M160 18l34-14 6 14-34 22z" fill="url(#w)"/>${engine(188, 48, 10)}${engine(214, 42, 9)}${lamp(232, 84, 4.5)}${lamp(262, 62, 3.6)}${seams('M172 88l92-22M206 60l6 66M236 50l6 66')}${rivets([[184, 96], [200, 92], [222, 86], [184, 114], [248, 78]])}`)}
  <path d="${hull(140, [[24, 6], [34, 30], [42, 70], [42, 130], [34, 166], [18, 190], [0, 194]])}" fill="url(#b)"/>${engine(126, 22, 11)}${engine(154, 22, 11)}
  ${seams('M102 58h76M98 78h84M98 104h84M140 40v60')}${vents(122, 44, 4, 36)}<path d="M112 84h56l-6 20h-44z" fill="url(#r)"/><path d="M128 84l-6 20M146 84l-2 20M160 84l2 20" stroke="#0a0e14" stroke-width="5" stroke-opacity=".5"/>
  <path d="M106 122l28 14v10l-28-7zM174 122l-28 14v10l28-7z" fill="#ff3b2f"/><path d="M110 126l20 10v5l-20-5zM170 126l-20 10v5l20-5z" fill="#ffd27a" stroke="none"/>
  <path d="M116 160h48l-6 14-10 10h-16l-10-10z" fill="#12161c"/><path d="M124 160v18M132 160v23M140 160v24M148 160v23M156 160v18" stroke="#8d9bab" stroke-width="3"/>${shine('M106 64q-2 30 2 50', 2.4, 0.3)}${rivets([[104, 112], [176, 112], [110, 152], [170, 152]])}`;

// ---------- Rintangan, hadiah dan lainnya ----------
const CLOUD = 'M28 68C6 68 4 42 24 40 24 14 56 8 64 26c14-9 30 2 26 18 20 2 18 24 0 24z';
const storm = lit => `${defs(`<linearGradient id="c" x2="0" y2="1"><stop offset="0" stop-color="${lit ? '#c9b67a' : '#5d6878'}"/><stop offset="1" stop-color="${lit ? '#6a5f4a' : '#1e2530'}"/></linearGradient>`)}<path d="${CLOUD}" fill="url(#c)"/><path d="M28 36q4-12 17-13M67 32q9-5 15 1" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`;
const mine = `${defs('<radialGradient id="m" cx=".35" cy=".3"><stop offset="0" stop-color="#9aa8b6"/><stop offset=".5" stop-color="#414c58"/><stop offset="1" stop-color="#12161c"/></radialGradient>')}<path d="M35 3v64M3 35h64M12 12l46 46M58 12L12 58" stroke="#2a323b" stroke-width="7"/><path d="M35 3v64M3 35h64M12 12l46 46M58 12L12 58" stroke="#8d9bab" stroke-width="2.500"/><circle cx="35" cy="35" r="21" fill="url(#m)"/><path d="M15 35h40" stroke-opacity=".6"/>${lamp(35, 35, 5)}`;
const canopy = `<path d="M10 32L32 62M62 32L40 62M36 32v28" fill="none" stroke="#c4cdd6" stroke-width="1.300"/><path d="M4 34Q6 4 36 4t32 30q-5-5-10 0-5-5-11 0-5-5-11 0-6-5-11 0-6-5-11 0-5-5-10 0z" fill="#e06a24"/><path d="M25 34Q25 12 36 4q11 8 11 30-5-5-11 0-6-5-11 0z" fill="#eef2f5"/>${shine('M12 24q4-11 13-15', 2.4, 0.55)}`;
const capsule = `${defs(tube('b', NAVY))}${canopy}<path d="M22 62h28l5 26q-4 12-19 12T17 88z" fill="url(#b)"/><circle cx="36" cy="80" r="8" fill="#7fe0ff"/><path d="M31 78q2-4 6-4" stroke="#fff" fill="none"/>${lamp(23, 90, 2.4, '#4be36f')}${lamp(49, 90, 2.4, '#4be36f')}`;
const gift = `${defs(plate('w', ['#3a4a2a', '#71884a', '#b6c683']))}${canopy}<path d="M14 60h44v40H14z" fill="url(#w)"/><path d="M14 60l44 40M58 60L14 100" stroke-opacity=".35"/><path d="M14 60h7v40h-7zM51 60h7v40h-7z" fill="#20262e"/><circle cx="36" cy="80" r="13" fill="#ffc933"/><path d="M31.500 76q0-5 5-5t5 5q0 3-4.500 5v3M37 88.500v.2" fill="none" stroke="#20262e" stroke-width="3.600"/>`;
const STAR = 'M30 3l8 17.500 19 2.200-14 13 3.800 19L30 45.200l-16.800 9.500L17 35.700 3 22.700l19-2.200z';
const star = `${defs('<linearGradient id="a" x2=".4" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffbf24"/><stop offset="1" stop-color="#a85a08"/></linearGradient>')}<path d="${STAR}" fill="url(#a)" stroke="#5c2f04"/><path d="M30 3v26M57 22.700L30 29M46.800 54.700L30 29M13.200 54.700L30 29M3 22.700L30 29" stroke="#7a4206" stroke-opacity=".45" stroke-width="1"/><path d="M30 3v26l-8-8.500zM3 22.700L30 29l-13 6.700z" fill="#fff" fill-opacity=".35" stroke="none"/>`;
const heart = `${defs('<linearGradient id="a" x2=".3" y2="1"><stop offset="0" stop-color="#ff9a86"/><stop offset=".45" stop-color="#e0342a"/><stop offset="1" stop-color="#6e0f12"/></linearGradient>')}<path d="M30 54C-8 28 10 0 30 16 50 0 68 28 30 54z" fill="url(#a)"/><path d="M26 22h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff" stroke="none"/>${shine('M13 24q1-8 9-8', 3, 0.8)}`;
const round = (x, y) => `<path d="M${x - 5} ${y}q0-12 5-17 5 5 5 17v17h-10z" fill="#ffc53d"/><path d="M${x - 5} ${y + 10}h10v9h-10z" fill="#8d6a2a"/><path d="M${x - 2} ${y - 6}v14" stroke="#fff6d0" stroke-width="2"/>`;
const shield = `${defs('<linearGradient id="a" x2=".4" y2="1"><stop offset="0" stop-color="#c6f0ff"/><stop offset=".5" stop-color="#3a9fdc"/><stop offset="1" stop-color="#123a66"/></linearGradient>')}<path d="M30 4q12 7 24 7 1 32-24 46Q5 43 6 11q12 0 24-7z" fill="url(#a)"/><path d="M30 12q8 4 16 5 0 21-16 31z" fill="#fff" fill-opacity=".25" stroke="none"/>`;
const magnet = `${defs(tube('a', RED))}<path d="M8 8h15v22q0 8 7 8t7-8V8h15v22q0 23-22 23T8 30z" fill="url(#a)"/><path d="M8 8h15v11H8zM37 8h15v11H37z" fill="#dfe7ee"/>`;
const field = `${defs('<radialGradient id="a"><stop offset=".6" stop-color="#4bb8ff" stop-opacity="0"/><stop offset=".9" stop-color="#4bb8ff" stop-opacity=".35"/><stop offset="1" stop-color="#c6f0ff" stop-opacity=".9"/></radialGradient>')}<circle cx="40" cy="40" r="37" fill="url(#a)" stroke="#9fe2ff" stroke-width="1.600"/><path d="M14 30q6-15 20-19" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.500"/>`;
const hex = 'M50 5l39 22.500v45L50 95 11 72.500v-45z';
const armor = `<path d="${hex}" fill="#ff8a1f" fill-opacity=".16" stroke="#ffb14a" stroke-width="4"/><path d="M50 5v90M11 27.500l78 45M89 27.500l-78 45" stroke="#ffb14a" stroke-opacity=".3" stroke-width="2"/><path d="M19 33l20-12" stroke="#fff" stroke-opacity=".8" stroke-width="3.500"/>`;
const cracked = `<path d="${hex}" fill="#ff8a1f" fill-opacity=".07" stroke="#ffb14a" stroke-opacity=".8" stroke-width="3" stroke-dasharray="20 9"/><path d="M70 17l-8 16 12 7-10 15M20 64l15-3 3 13 13-4" fill="none" stroke="#ffd9a0" stroke-width="2.500"/>`;
const shot = `${defs('<radialGradient id="a"><stop offset="0" stop-color="#fff6d0"/><stop offset=".35" stop-color="#ff7a2e"/><stop offset=".62" stop-color="#d81f14"/><stop offset="1" stop-color="#d81f14" stop-opacity="0"/></radialGradient>')}<circle cx="23" cy="23" r="22" fill="url(#a)" stroke="none"/><circle cx="23" cy="23" r="11" fill="none" stroke="#ffd0a0" stroke-width="1.600"/>`;

export const MACHINES = {
  fighter: [92, 106, fighter], drone: [80, 70, drone], heli: [94, 114, heli], rotor: [120, 120, rotor], tank: [80, 90, tank], ship: [68, 156, ship],
  'turret-tank': [72, 72, turretTank], 'turret-ship': [72, 72, turretShip], 'turret-big': [72, 86, turretBig],
  gunship: [184, 164, gunship], megatank: [160, 156, megatank], battleship: [140, 218, battleship], fortress: [280, 198, fortress],
  storm: [112, 76, storm(false)], 'storm-warn': [112, 76, storm(true)], bolt: [54, 200, '<path d="M30 3L8 84h18L10 138h15L16 196l32-78H31l17-54H30L42 3z" fill="#bfe6ff" stroke="#3a7fd0"/><path d="M28 14L16 76" stroke="#fff" stroke-width="4"/>'],
  mine: [70, 70, mine], shot: [46, 46, shot], armor: [100, 100, armor], 'armor-cracked': [100, 100, cracked], field: [80, 80, field],
  'friend-capsule': [72, 104, capsule], gift: [72, 104, gift], star: [60, 58, star], heart: [60, 58, heart],
  triple: [60, 58, `${round(30, 22)}<g transform="rotate(-18 14 34)">${round(13, 32)}</g><g transform="rotate(18 46 34)">${round(47, 32)}</g>`], shield: [60, 60, shield], magnet: [60, 58, magnet],
  lock: [48, 54, `${defs(tube('a', GUN))}<path d="M13 24V16q0-11 11-11t11 11v8" fill="none" stroke="#8d9bab" stroke-width="5"/><rect x="6" y="23" width="36" height="27" rx="5" fill="url(#a)"/>${lamp(24, 36, 3.5)}`],
  hand: [60, 64, '<path d="M22 32V11q0-6 5-6t5 6v15l16 4q7 2 6 9l-3 14q-1 7-8 7H27q-5 0-8-5L8 40q-2-5 2-7t7 2z" fill="#5d6f7e"/><path d="M24 8h6v7h-6zM22 56h24v5H24z" fill="#ffc933"/>'],
  // Gambar untuk kata lima huruf.
  radar: [90, 84, `${defs(plate('w', NAVY))}<path d="M38 50h10l10 28H28z" fill="url(#w)"/><path d="M12 14q-6 44 42 46 10 0 14-4z" fill="url(#w)"/><path d="M40 36L60 14" stroke-width="3"/>${lamp(62, 12, 4)}<path d="M72 8q8 8 8 18M66 20q3 3 3 8" fill="none" stroke="#7fe0ff" stroke-width="3"/>`],
  engine: [90, 84, `${defs(tube('a', GUN), HOT)}<path d="M12 18h46l20 12v24L58 66H12z" fill="url(#a)"/><path d="M26 18v48M40 18v48" stroke-width="3"/>${engine(70, 42, 15)}`],
  wing: [100, 70, `${defs(plate('w', GUN))}<path d="M6 8h24l64 40v12H18z" fill="url(#w)"/>${seams('M14 22h34M20 50h62M44 18l6 42')}<circle cx="36" cy="36" r="9" fill="#d8402f"/><circle cx="36" cy="36" r="4" fill="#fff" stroke="none"/>`],
  pilot: [80, 84, `${defs(plate('w', ['#8a2018', '#d8402f', '#ff9a86']))}<path d="M40 5q32 0 32 36 0 22-10 34H18Q8 63 8 41 8 5 40 5z" fill="url(#w)"/><path d="M14 34q26-10 52 0 2 20-8 26-18 6-36 0-10-6-8-26z" fill="#123a66"/>${shine('M20 38q8-4 18-4', 4, 0.8)}<path d="M36 6h8v18h-8z" fill="#eef2f5"/>`],
  'moon-night': [80, 80, '<circle cx="40" cy="40" r="35" fill="#cfd8e2"/><g fill="#9aa8b6" stroke="none"><circle cx="28" cy="30" r="8"/><circle cx="52" cy="50" r="11"/><circle cx="28" cy="58" r="5"/></g>'],
  robot: [80, 84, `${defs(tube('a', NAVY))}<path d="M40 16V5" stroke-width="3"/>${lamp(40, 6, 3.5)}<rect x="12" y="16" width="56" height="40" rx="8" fill="url(#a)"/><circle cx="29" cy="34" r="7" fill="#7fe0ff"/><circle cx="51" cy="34" r="7" fill="#7fe0ff"/><path d="M28 48h24" stroke-width="3"/><path d="M22 60h36v20H22z" fill="url(#a)"/>`],
};
