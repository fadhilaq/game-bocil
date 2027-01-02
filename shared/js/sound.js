// Suara: membacakan soal, efek bunyi sederhana, dan musik latar.
// Kalimat yang ada rekamannya diputar dari berkas voice/; sisanya (misalnya nama) memakai suara perangkat.
const synth = window.speechSynthesis;
let on = true;
let audio;
let lang = 'id';

function openAudio() {
  // Supaya suara tetap terdengar di iPhone yang tombol senyapnya aktif.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* tidak didukung */ }
  audio ||= new AudioContext();
  audio.resume();
  return audio;
}

export const setSound = value => { on = value; if (!on) hush(); };
export const setLang = value => { if (value !== lang) hush(); lang = value; loadPack(value); };

const voice = () => (synth?.getVoices() || []).find(v => (lang === 'en' ? /^en\b/i : /^(id|in)\b/i).test(v.lang.replace('_', '-')));

// true = ada, false = tidak ada, null = belum diketahui (daftar suara belum dimuat).
export const hasVoice = () => (synth && !synth.getVoices().length ? null : Boolean(voice()));

// ---------- Rekaman ----------
// Ada satu folder rekaman bersama, dan setiap permainan boleh menambah foldernya sendiri lewat addVoices.
// Satu paket untuk setiap bahasa: id.bin berisi semua potongan MP3, id.json berisi { kalimat: [mulai, panjang] }.
const folders = [new URL('../../ular-tangga/voice/', import.meta.url).href];
export const addVoices = url => { folders.push(url); loadPack(lang); };
const packs = {}; // { 'folder + bahasa': { key, index, bytes } }
const decoded = new Map();
let recorded = true;
export const setVoice = value => { recorded = Boolean(value); loadPack(lang); };

const loadPack = id => { if (recorded) folders.forEach(folder => loadFolder(folder + id)); };

async function loadFolder(key) {
  if (packs[key]) return;
  packs[key] = { key, index: {} };
  try {
    const get = async (name, type) => { const r = await fetch(`${key}.${name}`); if (!r.ok) throw new Error(r.status); return r[type](); };
    const [index, bytes] = await Promise.all([get('json', 'json'), get('bin', 'arrayBuffer')]);
    packs[key] = { key, index, bytes };
  } catch { delete packs[key]; }
}

function clipOf(text) {
  const pack = recorded && folders.map(folder => packs[folder + lang]).find(p => p?.index[text]);
  return pack ? { pack, at: pack.index[text] } : null;
}

async function decode({ pack, at: [start, length] }) {
  const key = `${pack.key}${start}`;
  if (!decoded.has(key)) {
    if (decoded.size > 60) decoded.delete(decoded.keys().next().value);
    decoded.set(key, await openAudio().decodeAudioData(pack.bytes.slice(start, start + length)));
  }
  return decoded.get(key);
}

// ---------- Antrean ucapan ----------
let line = []; // yang menunggu
let current = null; // yang sedang diucapkan

function hush() {
  const stopped = [current, ...line].filter(Boolean);
  line = [];
  current = null;
  stopped.forEach(item => { item.stop?.(); item.done?.(); });
  synth?.cancel();
}

function next() {
  if (current || !line.length) return;
  const item = line.shift();
  current = item;
  const finish = () => {
    if (current !== item) return;
    current = null;
    item.done?.();
    next();
  };
  if (item.clip) playClip(item, finish).catch(() => { if (current === item) sayWithDevice(item, finish); });
  else sayWithDevice(item, finish);
}

async function playClip(item, finish) {
  const buffer = await decode(item.clip);
  if (current !== item) return;
  const source = openAudio().createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.onended = finish;
  item.stop = () => source.stop();
  source.start();
  setTimeout(finish, buffer.duration * 1000 + 700); // kalau browser menahan bunyinya
}

function sayWithDevice(item, finish) {
  if (!synth) return finish();
  const words = new SpeechSynthesisUtterance(item.text);
  words.lang = lang === 'en' ? 'en-US' : 'id-ID';
  words.rate = item.rate;
  words.pitch = 1.15;
  const match = voice();
  if (match) words.voice = match;
  words.onend = finish;
  words.onerror = finish;
  item.words = words; // disimpan supaya tidak dibuang browser sebelum selesai
  synth.speak(words);
  setTimeout(finish, 2500 + item.text.length * 130);
}

// text boleh berupa beberapa bagian yang diucapkan berurutan. Dengan name: true, bagian pertama
// adalah nama pemain: kalau tidak ada rekamannya, nama dilewati dan sisanya tetap memakai rekaman.
export function speak(text, { queue = false, rate = 0.85, name = false } = {}) {
  if (!on) return Promise.resolve();
  if (!queue) hush();
  let parts = [].concat(text);
  if (name && !clipOf(parts[0]) && parts.slice(1).every(clipOf)) parts = parts.slice(1);
  else if (!parts.every(clipOf)) parts = [parts.join(' ')];
  return new Promise(done => {
    parts.forEach((part, i) => line.push({ text: part, clip: clipOf(part), rate, done: i === parts.length - 1 ? done : null }));
    next();
  });
}

// Selesai saat ucapannya selesai, atau paling lama setelah limit milidetik.
export function speakAndWait(text, limit) {
  const spoken = speak(text, { rate: 1.1 });
  if (!on || (!clipOf(text) && !synth?.getVoices().length)) return null;
  return Promise.race([spoken, new Promise(done => setTimeout(done, limit))]);
}

export function tone(freq, at = 0, length = 0.15, to = freq) {
  if (!on) return;
  try {
    openAudio();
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

// Ledakan: desis yang makin berat, ditambah dentuman rendah. size 0,5 = kecil, 1 = biasa, 3 = raksasa.
// Semuanya lewat pembatas, jadi beberapa ledakan bersamaan tidak pecah. Selama ada ucapan, bunyinya lebih pelan.
let hiss;
let limiter;
export function boom(size = 1, at = 0) {
  if (!on) return;
  try {
    openAudio();
    const start = audio.currentTime + at;
    const length = 0.45 + size * 0.4;
    const loud = Math.min(0.9, 0.3 + size * 0.2) * (current ? 0.4 : 1);
    if (!hiss) {
      hiss = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
      const data = hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      limiter = audio.createDynamicsCompressor();
      limiter.connect(audio.destination);
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const fade = audio.createGain();
    source.buffer = hiss;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900 / Math.sqrt(size), start);
    filter.frequency.exponentialRampToValueAtTime(70, start + length);
    fade.gain.setValueAtTime(0.001, start);
    fade.gain.linearRampToValueAtTime(loud, start + 0.02);
    fade.gain.exponentialRampToValueAtTime(0.001, start + length);
    source.connect(filter).connect(fade).connect(limiter);
    source.start(start);
    source.stop(start + length);
    const low = audio.createOscillator();
    const body = audio.createGain();
    low.frequency.setValueAtTime(130 / Math.sqrt(size), start);
    low.frequency.exponentialRampToValueAtTime(36, start + length * 0.8);
    body.gain.setValueAtTime(0.001, start);
    body.gain.linearRampToValueAtTime(loud, start + 0.02);
    body.gain.exponentialRampToValueAtTime(0.001, start + length * 0.9);
    low.connect(body).connect(limiter);
    low.start(start);
    low.stop(start + length);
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
// Permainan boleh memakai lagunya sendiri lewat setTune. bass = jarak nada bas dalam ketukan; lead = [bentuk gelombang, kerasnya].
let tune = { melody: MELODY, chords: CHORDS, harmony: HARMONY, beat: 0.27, bass: 4, lead: ['triangle', 0.07] };
export const setTune = own => { tune = { ...tune, ...own }; step = 0; };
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
  volume.gain.setTargetAtTime(current ? LOUD * 0.25 : LOUD, audio.currentTime, 0.12);
  if (audio.state !== 'running') return;
  if (nextAt < audio.currentTime) nextAt = audio.currentTime + 0.05;
  for (; nextAt < audio.currentTime + 0.6; nextAt += tune.beat, step = (step + 1) % tune.melody.length) {
    const chord = tune.chords[tune.harmony[Math.floor(step / 8)]];
    const [shape, level] = tune.lead;
    if (tune.melody[step]) note(tune.melody[step], nextAt, 0.45, level, shape);
    if (step % tune.bass === 0) note(chord[0], nextAt, 0.6, 0.12, 'triangle');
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
    openAudio();
    if (!volume) { volume = audio.createGain(); volume.gain.value = 0; volume.connect(audio.destination); }
    timer = setInterval(playAhead, 200);
    playAhead();
  } catch { /* tanpa musik pun permainan tetap jalan */ }
}

export const setMusic = value => { musicOn = value; updateMusic(); };
document.addEventListener('visibilitychange', updateMusic);
for (const type of ['pointerup', 'keydown']) document.addEventListener(type, () => { if (musicOn && (!timer || audio?.state !== 'running')) updateMusic(); });
