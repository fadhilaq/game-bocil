// Suara: membacakan soal, efek bunyi sederhana, dan musik latar.
const synth = window.speechSynthesis;
let on = true;
let audio;
let lang = 'id';

export const setLang = value => { lang = value; synth?.cancel(); };

export const setSound = value => { on = value; if (!on) synth?.cancel(); };

const voice = () => (synth?.getVoices() || []).find(v => (lang === 'en' ? /^en\b/i : /^(id|in)\b/i).test(v.lang.replace('_', '-')));

// true = ada, false = tidak ada, null = belum diketahui (daftar suara belum dimuat).
export const hasVoice = () => (synth && !synth.getVoices().length ? null : Boolean(voice()));

// Selesai saat ucapannya selesai, atau paling lama setelah limit milidetik.
export function speakAndWait(text, limit) {
  if (!on || !synth?.getVoices().length) return speak(text);
  return new Promise(done => {
    const line = speak(text, { rate: 1.1 });
    line.onend = done;
    line.onerror = done;
    setTimeout(done, limit);
  });
}

export function speak(text, { queue = false, rate = 0.85 } = {}) {
  if (!on || !synth) return null;
  if (!queue) synth.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = lang === 'en' ? 'en-US' : 'id-ID';
  line.rate = rate;
  line.pitch = 1.15;
  const match = voice();
  if (match) line.voice = match;
  synth.speak(line);
  return line;
}

function tone(freq, at = 0, length = 0.15, to = freq) {
  if (!on) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    const start = audio.currentTime + at;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.18, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + length);
  } catch { /* tanpa bunyi pun permainan tetap jalan */ }
}

export const sfx = {
  dice: () => [0, 0.1, 0.2, 0.3].forEach((t, i) => tone(200 + 60 * (i % 2), t, 0.07)),
  hop: step => tone(330 * 2 ** (step / 12 * 2), 0, 0.14),
  up: () => tone(300, 0, 0.9, 1000),
  down: () => tone(800, 0, 0.9, 200),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.11, 0.25)),
  bad: () => tone(260, 0, 0.3, 180),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.35)),
};

// ---------- Musik latar ----------
// Lagu sendiri, 16 birama x 8 ketukan. Angka = nada MIDI, 0 = diam.
const MELODY = [
  [72, 0, 76, 0, 79, 0, 76, 0], [81, 0, 79, 76, 72, 0, 0, 0], [77, 0, 81, 0, 84, 0, 81, 0], [79, 0, 77, 74, 71, 0, 0, 0],
  [72, 0, 76, 79, 84, 0, 79, 0], [81, 0, 84, 81, 76, 0, 0, 0], [77, 81, 79, 77, 74, 0, 71, 0], [72, 0, 0, 0, 67, 0, 0, 0],
  [81, 0, 81, 0, 79, 77, 81, 0], [79, 0, 76, 0, 72, 0, 0, 0], [74, 0, 74, 76, 77, 0, 74, 0], [76, 0, 79, 0, 76, 0, 0, 0],
  [81, 0, 84, 0, 81, 77, 81, 0], [79, 0, 84, 0, 79, 0, 76, 0], [74, 76, 77, 79, 74, 0, 71, 0], [72, 0, 0, 0, 0, 0, 0, 0],
].flat();
const CHORDS = { C: [48, 64, 67], Am: [45, 60, 64], F: [41, 60, 65], G: [43, 59, 62] };
const HARMONY = ['C', 'Am', 'F', 'G', 'C', 'Am', 'G', 'C', 'F', 'C', 'G', 'C', 'F', 'C', 'G', 'C'];
const BEAT = 0.27;
const LOUD = 0.5;
let musicOn = false;
let volume; // GainNode untuk seluruh musik
let timer;
let step = 0;
let nextAt = 0;

function note(midi, at, length, level, type) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0005, at + length);
  osc.connect(gain).connect(volume);
  osc.start(at);
  osc.stop(at + length);
}

function playAhead() {
  // Musik mengecil selama soal dibacakan supaya tetap jelas terdengar.
  volume.gain.setTargetAtTime(synth?.speaking ? LOUD * 0.25 : LOUD, audio.currentTime, 0.12);
  if (audio.state !== 'running') return;
  if (nextAt < audio.currentTime) nextAt = audio.currentTime + 0.05;
  for (; nextAt < audio.currentTime + 0.6; nextAt += BEAT, step = (step + 1) % MELODY.length) {
    const chord = CHORDS[HARMONY[Math.floor(step / 8)]];
    if (MELODY[step]) note(MELODY[step], nextAt, 0.45, 0.07, 'triangle');
    if (step % 4 === 0) note(chord[0], nextAt, 0.6, 0.12, 'triangle');
    if (step % 4 === 2) chord.slice(1).forEach(n => note(n, nextAt, 0.3, 0.03, 'sine'));
  }
}

function updateMusic() {
  clearInterval(timer);
  timer = null;
  const play = musicOn && !document.hidden;
  if (volume) volume.gain.cancelScheduledValues(0);
  if (!play) { volume?.gain.setTargetAtTime(0, audio.currentTime, 0.05); return; }
  // Browser baru mengizinkan bunyi setelah layar disentuh.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    if (!volume) { volume = audio.createGain(); volume.gain.value = 0; volume.connect(audio.destination); }
    timer = setInterval(playAhead, 200);
    playAhead();
  } catch { /* tanpa musik pun permainan tetap jalan */ }
}

export const setMusic = value => { musicOn = value; updateMusic(); };
document.addEventListener('visibilitychange', updateMusic);
for (const type of ['pointerup', 'keydown']) document.addEventListener(type, () => { if (musicOn && (!timer || audio?.state !== 'running')) updateMusic(); });
