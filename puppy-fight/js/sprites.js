// Gambar untuk permainan ini: garis cokelat gelap, warna cerah, sedikit kilau. Wajah hewannya memakai avatars.js.
import { token } from '../../shared/js/avatars.js';

const LINE = '#5b3422';
const head = (id, x, y, size) => token(id).replace('class="art"', `x="${x}" y="${y}" width="${size}" height="${size}"`);
const goggles = '<path d="M25 46q25-15 50 0" fill="none" stroke-width="5"/><g fill="#bfe8fb"><circle cx="41" cy="38" r="8"/><circle cx="59" cy="38" r="8"/></g><path d="M37 37q1-3 4-3M55 37q1-3 4-3" stroke="#fff" stroke-width="2" fill="none"/>';
const BONE = '<path d="M10 11C2 12 1 3 8 3c1-4 8-4 8 1 0-5 7-5 8-1 7 0 6 9-2 8v16c8-1 9 8 2 8-1 4-8 4-8-1 0 5-7 5-8 1-7 0-6-9 2-8z" fill="#fffaf0"/>';
const HEART = '<path d="M30 53C-8 28 10 0 30 16 50 0 68 28 30 53z" fill="#ef5f5f"/><path d="M15 24q1-8 8-8" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4"/>';
const STAR = '<path d="M30 4l7.500 16 17.500 2-13 12 3.500 17.500L30 43l-15.500 8.500L18 34 5 22l17.500-2z" fill="#ffd21a"/><path d="M18 24l7-1 3-7" fill="none" stroke="#fff6c4" stroke-width="3"/><g fill="#5b3422" stroke="none"><circle cx="25" cy="29" r="2.200"/><circle cx="35" cy="29" r="2.200"/></g><path d="M26 34q4 4 8 0" fill="none" stroke-width="2"/>';
const CLOUD = '<path d="M24 62C4 62 2 38 20 36 20 14 48 8 56 24c12-8 28 2 24 16 18 2 16 22 0 22z"';
const MAGNET = '<path d="M8 8h15v22q0 8 7 8t7-8V8h15v22q0 23-22 23T8 30z" fill="#ef5f5f"/><path d="M8 8h15v11H8zM37 8h15v11H37z" fill="#f4f4f4"/>';
const BUBBLE = '<circle cx="30" cy="30" r="25" fill="#9fdcf8" fill-opacity=".22" stroke="#2b6cc4"/><path d="M15 26q3-10 13-12" fill="none" stroke="#fff" stroke-width="5"/>';

// nama: [lebar, tinggi, isi]
const DRAW = {
  puppy: [100, 104, `
    <path d="M32 84h36q7 0 7 7t-7 7H32q-7 0-7-7t7-7z" fill="#ffca54"/>
    <path d="M14 42h72q11 1 11 12t-11 12H14Q3 65 3 54t11-12z" fill="#ef5f5f"/><path d="M14 47h72" stroke="#ffb3a8" stroke-width="4"/>
    <path d="M16 42v24M84 42v24" stroke="#fffaf0" stroke-width="6"/><path d="M12.500 42v24M19.500 42v24M80.500 42v24M87.500 42v24" stroke-width="1.500"/>
    <path d="M50 9q15 2 16 28v28q-3 30-16 34-13-4-16-34V37q1-26 16-28z" fill="#ef5f5f"/>
    <path d="M37 27q3-16 13-18 10 2 13 18z" fill="#ffca54"/>
    ${head('dog-face', 17, 24, 66)}${goggles}`],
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
  boss: [190, 170, `
    <path d="M50 58Q8 36 12 74q-4 38 38 22zM140 58q42-22 38 16 4 38-38 22z" fill="#9a72d6"/>
    <path d="M66 126l6 18M124 126l-6 18" stroke-width="3"/><path d="M66 140h58l-5 22q-24 7-48 0z" fill="#d9a05c"/><path d="M69 150h52" stroke-width="2"/>
    ${head('cat-face', 22, -4, 146)}<path d="M50 62q4-18 20-26" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7"/>`],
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

export const svg = name => {
  const [w, h, body] = DRAW[name];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="pic" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g stroke="${LINE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
};

// Setiap gambar disiapkan sekali pada ukuran layar, jadi menggambarnya ringan di ponsel lama.
const sheets = {};
export async function loadSprites() {
  await Promise.all(Object.entries(DRAW).map(async ([name, [w, h]]) => {
    const img = new Image(w, h);
    img.src = `data:image/svg+xml,${encodeURIComponent(svg(name))}`;
    await img.decode().catch(() => {});
    sheets[name] = { img, w, h };
  }));
}

export function sizeSprites(scale) {
  for (const s of Object.values(sheets)) {
    s.ready = document.createElement('canvas');
    s.ready.width = Math.ceil(s.w * scale);
    s.ready.height = Math.ceil(s.h * scale);
    s.ready.getContext('2d').drawImage(s.img, 0, 0, s.ready.width, s.ready.height);
  }
}

// Menggambar dengan titik tengah di x, y.
export function draw(ctx, name, x, y, { size = 1, turn = 0, alpha = 1 } = {}) {
  const s = sheets[name];
  if (!s?.ready) return;
  ctx.save();
  ctx.translate(x, y);
  if (turn) ctx.rotate(turn);
  ctx.globalAlpha = alpha;
  ctx.drawImage(s.ready, -s.w * size / 2, -s.h * size / 2, s.w * size, s.h * size);
  ctx.restore();
}
