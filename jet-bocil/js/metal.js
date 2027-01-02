// Alat menggambar mesin perang: lempeng logam, garis sambungan, loreng dan kaca. Semuanya menghasilkan potongan SVG.
export const LINE = '#0a0e14';

// Gradasi mendatar yang membuat bentuk datar tampak seperti tabung logam.
export const tube = (id, [dark, mid, light]) => `<linearGradient id="${id}"><stop offset="0" stop-color="${dark}"/><stop offset=".3" stop-color="${mid}"/><stop offset=".44" stop-color="${light}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
export const plate = (id, [dark, mid, light]) => `<linearGradient id="${id}" x2=".35" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;
export const glow = (id, core, edge) => `<radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${core}"/><stop offset="1" stop-color="${edge}"/></radialGradient>`;

// Bentuk setangkup dari titik sisi kanannya. c = garis tengah; titik: [jarak dari tengah, y].
export function hull(c, points) {
  const right = points.map(([x, y]) => `${c + x} ${y}`);
  const left = [...points].reverse().map(([x, y]) => `${c - x} ${y}`);
  return `M${[...right, ...left].join('L')}z`;
}
// Menggambar `body` dan cerminannya di sisi lain garis tengah.
export const both = (c, body) => `${body}<g transform="matrix(-1 0 0 1 ${c * 2} 0)">${body}</g>`;
export const seams = (d, color = '#0a0e14', alpha = 0.55) => `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${alpha}" stroke-width="1"/>`;
export const shine = (d, width = 1.4, alpha = 0.6) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${alpha}" stroke-width="${width}"/>`;
export const rivets = points => `<g fill="#0a0e14" fill-opacity=".55" stroke="none">${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1"/>`).join('')}</g>`;
// Lampu merah atau kuning yang berpendar.
export const lamp = (x, y, r = 3, color = '#ff3b2f') => `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="${color}" fill-opacity=".28" stroke="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#0a0e14" stroke-width="1"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#fff" stroke="none"/>`;
// Laras meriam tegak, ujungnya di bawah.
export const barrel = (x, y, long, wide, fill) => `<path d="M${x - wide / 2} ${y}h${wide}v${long}h${-wide}z" fill="${fill}"/><path d="M${x - wide / 2 - 1.5} ${y + long - 6}h${wide + 3}v8h${-wide - 3}z" fill="#20262e"/>`;

// Warna logam: [gelap, sedang, terang].
export const GUN = ['#1d232b', '#465260', '#8d9bab'];
export const RED = ['#3a0f10', '#8e2420', '#e0604a'];
export const OLIVE = ['#23291c', '#55603c', '#98a468'];
export const SNOW = ['#4a5660', '#a9b6c0', '#eef4f8'];
export const SAND = ['#3f321f', '#8d744c', '#d2b986'];
export const VOID = ['#15172a', '#454b78', '#a3abe0'];
export const NAVY = ['#1a2430', '#4a5b6c', '#a3b4c2'];
export const defs = (...list) => `<defs>${list.join('')}</defs>`;
export const vents = (x, y, n, w = 10) => `<path d="${Array.from({ length: n }, (_, i) => `M${x} ${y + i * 4}h${w}`).join('')}" stroke="#0a0e14" stroke-width="2"/>`;
export const engine = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1f26"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="url(#hot)" stroke="none"/><path d="M${x - r * 0.7} ${y}h${r * 1.4}M${x} ${y - r * 0.7}v${r * 1.4}" stroke-width="1" stroke-opacity=".6"/>`;
export const HOT = glow('hot', '#ffb14a', '#8a1a0c');
export const track = (x, w, top, bottom) => `<rect x="${x}" y="${top}" width="${w}" height="${bottom - top}" rx="5" fill="#171b20"/><path d="${Array.from({ length: Math.floor((bottom - top - 6) / 6) }, (_, i) => `M${x + 2} ${top + 6 + i * 6}h${w - 4}`).join('')}" stroke="#4b545e" stroke-width="2"/>`;
