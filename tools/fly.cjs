// Dipakai check-play-pupfight.cjs dan check-play-jet.cjs: mempercepat waktu, membaca keadaan permainan dan menjawab soal.
// Waktu dipercepat: dunia dihitung beberapa kali untuk setiap layar, tetapi hanya digambar sekali.
// Suara perangkat dicatat; semestinya tidak pernah dipakai.
exports.init = ([game, settings, progress, fast]) => {
  const raf = window.requestAnimationFrame.bind(window);
  let count = 0;
  window.requestAnimationFrame = f => {
    count += 1;
    const now = count * 1000 / 60;
    return count % fast ? queueMicrotask(() => f(now)) : raf(() => f(now));
  };
  for (const name of ['drawImage', 'fillRect', 'fill', 'stroke']) {
    const real = CanvasRenderingContext2D.prototype[name];
    CanvasRenderingContext2D.prototype[name] = function (...x) { if (this.canvas.id !== 'sky' || count % fast === 0) real.apply(this, x); };
  }
  const later = window.setTimeout;
  window.setTimeout = (f, ms, ...a) => later(f, ms / 5, ...a);
  window.__device = [];
  speechSynthesis.getVoices = () => [{ lang: 'id-ID', name: 'x' }];
  speechSynthesis.speak = u => { window.__device.push(u.text); later(() => u.onend?.(), 5); };
  Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { set() {}, get() { return null; } });
  if (!localStorage[`${game}:settings`]) {
    localStorage[`${game}:settings`] = JSON.stringify(settings);
    localStorage[`${game}:progress`] = JSON.stringify({ stars: 0, flights: 0, ...progress });
  }
};

exports.look = () => ({ quiz: document.querySelector('#challenge').open, won: Boolean(document.querySelector('.spelled')), said: document.querySelector('#status').textContent, got: parseInt(document.querySelector('#count').textContent, 10), ready: document.querySelectorAll('#powers .ready').length });
exports.answer = () => { const o = [...document.querySelectorAll('.opt:not(:disabled)')]; o[Math.floor(Math.random() * o.length)]?.click(); };
