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
