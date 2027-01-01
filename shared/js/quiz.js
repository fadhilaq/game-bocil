// Kotak pertanyaan yang dipakai semua permainan. c = hasil makeChallenge (lihat challenges.js).
import { art } from './art.js';
import { esc, face, wordy } from './ui.js';
import { speak, sfx } from './sound.js';

const wait = ms => new Promise(r => setTimeout(r, ms));

// tx: teks chances, timeLeft, hear, judge, cannot, can, tryAgain. seconds > 0 berarti soal orang dewasa yang berbatas waktu.
// guard: ketukan diabaikan sekian milidetik pertama, untuk permainan yang layarnya sedang disentuh saat soal muncul.
// answered(benar, { first, late }) dipanggil sekali dan mengembalikan { say: [kalimat], hold: milidetik }.
// Hasilnya true atau false setelah kotaknya tertutup.
export function askQuiz(box, c, { tx, type = 'quiz', why, tries = 2, seconds = 0, guard = 0, answered }) {
  const adult = seconds > 0;
  const el = id => box.querySelector(`#${id}`);
  const opened = performance.now();
  let left = tries;
  let placed = 0;
  let timer;
  const stars = () => Array.from({ length: tries }, (_, i) => `<span class="${i < left ? '' : 'gone'}">${art('star')}</span>`).join('');

  box.className = adult ? `${type} adult` : type;
  box.innerHTML = `
    <div class="why"><span>${why}</span>
      ${adult ? '<b class="clock" id="clock" aria-hidden="true"></b>' : c.kind === 'act' ? '' : `<span class="stars" id="stars" role="img" aria-label="${tx.chances}">${stars()}</span>`}</div>
    ${adult ? `<div class="time" role="img" aria-label="${tx.timeLeft}"><i id="time"></i></div>` : ''}
    <div class="ask"><h2 id="ch-prompt">${esc(c.prompt)}</h2>${adult ? '' : `<button type="button" id="again">${tx.hear}</button>`}</div>
    ${c.stimulus ? `<div class="stim">${c.stimulus.map(o => `<span class="${o.blank ? 'blank' : ''}">${face(o)}</span>`).join('')}</div>` : ''}
    ${c.kind === 'order' ? `<div class="slots" aria-hidden="true">${c.options.map(() => '<span></span>').join('')}</div>` : ''}
    ${c.kind === 'act'
      ? `<div class="act">${face(c.picture)}</div><p class="hint" style="text-align:center">${tx.judge}</p><div class="judge"><button type="button" data-judge="0">${tx.cannot}</button><button type="button" class="yes" data-judge="1">${tx.can}</button></div>`
      : `<div class="opts ${adult ? 'words' : `n${c.options.length}`}">${c.options.map((o, i) => `<button type="button" class="opt ${wordy(o) ? 'word' : ''}" data-i="${i}" aria-label="${esc(o.label)}">${face(o)}</button>`).join('')}</div>`}
    <p class="result" id="result" role="status"></p>`;
  // Tantangan tidak bisa ditutup dengan tombol Esc atau Kembali.
  box.oncancel = e => e.preventDefault();
  box.onkeydown = e => { if (e.key === 'Escape') e.preventDefault(); };
  box.showModal();
  if (!adult) speak(c.prompt, { queue: true }); // orang dewasa membaca sendiri

  return new Promise(resolve => {
    const buttons = [...box.querySelectorAll('.opt, [data-judge]')];
    async function finish(success, late) {
      clearInterval(timer);
      const { say, hold } = answered(success, { first: left === tries, late: Boolean(late) });
      buttons.forEach(b => { b.disabled = true; });
      if (!success) buttons.forEach(b => { if (b.dataset.i && c.options[b.dataset.i].ok) b.classList.add('right'); });
      el('result').textContent = say.join(' ');
      success ? sfx.good() : sfx.bad();
      await Promise.race([Promise.all([speak(say), wait(hold)]), wait(6000)]);
      box.close();
      resolve(success);
    }
    if (adult) {
      const end = performance.now() + seconds * 1000;
      const tick = () => {
        const rest = Math.max(0, end - performance.now()) / 1000;
        el('clock').textContent = Math.ceil(rest);
        el('time').style.width = `${rest / seconds * 100}%`;
        box.classList.toggle('hurry', rest <= 3);
        if (!rest) finish(false, true);
      };
      timer = setInterval(tick, 100);
      tick();
    }
    box.onclick = e => {
      const button = e.target.closest('button');
      if (!button || button.disabled || performance.now() - opened < guard) return;
      if (button.id === 'again') return speak(c.prompt);
      if (button.dataset.judge) return finish(button.dataset.judge === '1');
      const option = c.options[button.dataset.i];
      if (c.kind === 'order' ? option.rank === placed : option.ok) {
        if (c.kind === 'choice') { button.classList.add('right'); return finish(true); }
        const slot = box.querySelectorAll('.slots > span')[placed++];
        slot.innerHTML = face(option);
        slot.className = 'full';
        button.classList.add('used');
        button.disabled = true;
        sfx.hop(placed);
        if (placed === c.options.length) return finish(true);
        if (option.num != null) speak(option.label);
        return;
      }
      left -= 1;
      if (!adult) el('stars').innerHTML = stars();
      if (left <= 0) return finish(false);
      sfx.bad();
      button.classList.remove('wrong');
      void button.offsetWidth;
      button.classList.add('wrong');
      if (c.kind === 'choice') button.disabled = true;
      else setTimeout(() => button.classList.remove('wrong'), 500);
      el('result').textContent = tx.tryAgain;
      speak([tx.tryAgain, c.prompt]);
    };
  });
}
