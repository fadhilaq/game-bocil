// Ikon tombol dan hiasan, digambar dengan garis cokelat yang sama.
const icon = (body, box = 24) => `<svg class="icon" viewBox="0 0 ${box} ${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const flag = body => icon(`<g stroke="none">${body}</g><circle cx="12" cy="12" r="10" stroke="#0003" stroke-width="1"/>`);
const speaker = '<path d="M4 9.500h3.500L12.500 5v14l-5-4.500H4z" fill="currentColor"/>';

export const ICONS = {
  // Tombol bahasa menampilkan bahasa tujuan.
  toId: flag('<path d="M2 12a10 10 0 0 1 20 0z" fill="#e0403f"/><path d="M2 12a10 10 0 0 0 20 0z" fill="#fff"/>'),
  toEn: flag('<circle cx="12" cy="12" r="10" fill="#2f4f9e"/><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="3.500"/><path d="M5 5l14 14M19 5L5 19" stroke="#e0403f" stroke-width="1.400"/><path d="M12 2v20M2 12h20" stroke="#fff" stroke-width="5.500"/><path d="M12 2v20M2 12h20" stroke="#e0403f" stroke-width="3"/>'),
  soundOn: icon(`${speaker}<path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/>`),
  soundOff: icon(`${speaker}<path d="M16 9.500l5 5M21 9.500l-5 5"/>`),
  music: icon('<path d="M9 18V5.500l11-2V16"/><path d="M9 9.500l11-2"/><ellipse cx="6.500" cy="18" rx="2.700" ry="2.200" fill="currentColor"/><ellipse cx="17.500" cy="16" rx="2.700" ry="2.200" fill="currentColor"/>'),
  settings: icon('<path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100" stroke-width="3.600"/><circle cx="12" cy="12" r="5.200" stroke-width="3.400"/>'),
  home: icon('<path d="M3.500 11.500L12 4l8.500 7.500M6 10v9.500h12V10" fill="none"/><path d="M10 19.500V14h4v5.500"/>'),
  die: icon('<path d="M12 2.500l8.500 4.500v10L12 21.500 3.500 17V7z" fill="#fff" stroke="#7d2a24" stroke-width="1.400"/><path d="M3.500 7l8.500 4.500L20.500 7M12 11.500v10" stroke="#c9a99a" stroke-width="1.200"/><g fill="#7d2a24" stroke="none"><circle cx="12" cy="7" r="1.400"/><circle cx="6.500" cy="12" r="1.200"/><circle cx="9.200" cy="16.500" r="1.200"/><circle cx="15" cy="14" r="1.100"/><circle cx="17.800" cy="12.500" r="1.100"/><circle cx="15" cy="17.500" r="1.100"/><circle cx="17.800" cy="16" r="1.100"/></g>'),
  pause: icon('<g fill="currentColor" stroke="none"><rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/></g>'),
  arrow: icon('<path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500" stroke-width="3"/>'),
  paw: icon('<g fill="currentColor" stroke="none"><ellipse cx="4.500" cy="11" rx="2.200" ry="3" transform="rotate(-25 4.500 11)"/><ellipse cx="9" cy="6" rx="2.300" ry="3.200"/><ellipse cx="15" cy="6" rx="2.300" ry="3.200"/><ellipse cx="19.500" cy="11" rx="2.200" ry="3" transform="rotate(25 19.500 11)"/><path d="M12 11c4 0 6.500 4 6 7-.5 2.500-3.500 2-6 2s-5.500.5-6-2c-.5-3 2-7 6-7z"/></g>'),
};

// Ular emas di samping judul.
export const MASCOT = `<svg viewBox="0 0 64 72" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M50 58Q36 68 20 62 8 54 22 50 44 50 44 38 44 28 32 26" stroke="#8a5326" stroke-width="15"/><path d="M50 58Q36 68 20 62 8 54 22 50 44 50 44 38 44 28 32 26" stroke="#f3bb5a" stroke-width="11"/><path d="M47 60Q36 66 22 61M26 51Q46 50 46 38" stroke="#fce0a0" stroke-width="3.500"/></g>
  <ellipse cx="28" cy="18" rx="16" ry="14" fill="#f3bb5a" stroke="#8a5326" stroke-width="2.400"/><g fill="#fff"><circle cx="22" cy="16" r="4.600"/><circle cx="34" cy="16" r="4.600"/></g><g fill="#3a2119"><circle cx="22.600" cy="16.600" r="2.800"/><circle cx="33.400" cy="16.600" r="2.800"/></g><path d="M22 24q6 5 12 0" fill="none" stroke="#8a5326" stroke-width="2.200" stroke-linecap="round"/></svg>`;

// Sudut bingkai papan: kiri atas, kanan atas, kanan bawah, kiri bawah.
export const CORNERS = [['#ee6b6b', '#a33d3d'], ['#fbc750', '#a8722a'], ['#5fa6dc', '#32658f'], ['#fbc750', '#a8722a']].map(([fill, line], i) =>
  `<svg class="cap cap-${i}" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M15 65V34Q15 15 34 15H65" stroke="${line}" stroke-width="28"/><path d="M15 65V34Q15 15 34 15H65" stroke="${fill}" stroke-width="23"/><path d="M11 58V34Q11 11 34 11H58" stroke="#fff" stroke-width="4" opacity=".4"/></svg>`).join('');
