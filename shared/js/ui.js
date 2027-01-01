// Potongan tampilan yang dipakai semua permainan.
import { art } from './art.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const SHAPE_PATHS = {
  lingkaran: '<circle cx="50" cy="50" r="42"/>', persegi: '<path d="M12 12h76v76H12z"/>', segitiga: '<path d="M50 10 94 88H6z"/>',
  bintang: '<path d="m50 5 13 30 33 3-25 22 8 33-29-17-29 17 8-33L4 38l33-3z"/>', hati: '<path d="M50 90C-20 45 15-5 50 25 85-5 120 45 50 90z"/>',
  oval: '<ellipse cx="50" cy="50" rx="46" ry="28"/>', 'belah ketupat': '<path d="M50 4 86 50 50 96 14 50z"/>', 'persegi panjang': '<path d="M4 25h92v50H4z"/>',
};

// Jawaban berupa kata perlu huruf lebih kecil daripada emoji.
export const wordy = o => Boolean(o.text) && !/^\p{Extended_Pictographic}/u.test(o.text);

export function face(o) {
  if (o.letter) return `<span class="letter">${esc(o.letter)}</span>`;
  if (o.text) return esc(o.text);
  if (o.photo) return `<img src="${esc(o.photo)}" alt="">`;
  if (o.art) return o.size ? `<span style="width:${o.size}%;height:${o.size}%">${art(o.art)}</span>` : art(o.art);
  if (o.color) return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 78q-9 9 0 20" fill="none" stroke="#2a1745" stroke-width="3"/><path d="M50 3C25 3 15 21 15 37c0 20 20 37 35 37s35-17 35-37C85 21 75 3 50 3zM43 80l7-9 7 9z" fill="${o.color}" stroke="#2a1745" stroke-width="3" stroke-linejoin="round"/><path d="M29 34q1-13 12-18" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/></svg>`;
  if (o.shape) return `<svg viewBox="0 0 100 100" fill="#d62a24" aria-hidden="true">${SHAPE_PATHS[o.shape]}</svg>`;
  return o.blank ? '?' : String(o.num);
}

export const segment = (name, items, current) => `<div class="seg">${items.map(([value, label]) => `<label><input type="radio" name="${name}" id="${name}-${value}" value="${value}" ${value === current ? 'checked' : ''}>${label}</label>`).join('')}</div>`;
export const navButton = (id, icon, label) => { document.getElementById(id).innerHTML = `${icon}<span>${label}</span>`; };

export function confetti() {
  const box = document.getElementById('confetti');
  box.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#d62a24', '#1d4fb8', '#1f7f45', '#7d35c4', '#fff'][i % 5]};animation-delay:${Math.random() * 1.2}s"></i>`).join('');
  setTimeout(() => { box.innerHTML = ''; }, 4500);
}
