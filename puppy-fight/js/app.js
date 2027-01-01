import { LEVELS, inLang } from '../../shared/js/challenges.js';
import { art } from '../../shared/js/art.js';
import { ICONS } from '../../shared/js/icons.js';
import { segment, navButton, confetti } from '../../shared/js/ui.js';
import { askQuiz } from '../../shared/js/quiz.js';
import { speak, setSound, setMusic, setLang, addVoices, sfx, tone, hasVoice } from '../../shared/js/sound.js';
import { watchUpdates, keepData } from '../../pwa.js';
import { H, HEARTS, newWorld, step, steer, resize, givePower, giveStars, revive, rest } from './world.js';
import { TOPICS, makeQuestion } from './quiz.js';
import { loadSprites, svg } from './sprites.js';
import { makeView } from './view.js';
import { TEXT } from './text.js';

const $ = id => document.getElementById(id);
const SETTINGS_KEY = 'puppy-fight:settings';
const PROGRESS_KEY = 'puppy-fight:progress';
const STEP = 1 / 60;

// ---------- Penyimpanan (hanya di browser ini) ----------
const load = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* penyimpanan penuh atau dimatikan */ } };

const saved = load(SETTINGS_KEY);
const settings = {
  lang: TEXT[saved.lang] ? saved.lang : 'id',
  sound: saved.sound ?? true,
  music: saved.music ?? true,
  speed: saved.speed === 1 ? 1 : 0,
  level: saved.level === 1 ? 1 : 0,
  topics: Object.fromEntries(TOPICS.map(t => [t.id, saved.topics?.[t.id] ?? true])),
};
if (!Object.values(settings.topics).some(Boolean)) settings.topics.warna = true;
const progress = { stars: 0, flights: 0, ...load(PROGRESS_KEY) };
const saveSettings = () => save(SETTINGS_KEY, settings);

let tx = TEXT[settings.lang];
let state = 'menu'; // menu, fly, quiz, pause, won
let world = newWorld();
let last = {}; // soal sebelumnya
let applyUpdate = null;
const view = makeView($('sky'));
const say = (text, options) => { $('status').textContent = [].concat(text).join(' '); return speak(text, options); };

// ---------- Kartu di atas langit ----------
const mainButton = (id, label) => `<button type="button" class="main" id="${id}">${ICONS.paw}${label}${ICONS.arrow}</button>`;

function showCard() {
  const update = applyUpdate ? `<button type="button" class="update" id="update">${tx.update}</button>` : '';
  const total = progress.stars ? `<p class="total">${svg('star')}${tx.total(progress.stars)}</p>` : '';
  const how = [['hand', tx.howMove], ['star', tx.howStar], ['gift', tx.howGift]].map(([pic, text]) => `<li>${svg(pic)}${text}</li>`).join('');
  $('card').innerHTML = {
    menu: `${update}<ul class="how">${how}</ul>${mainButton('start', tx.start)}${total}`,
    pause: `<h2>${tx.paused}</h2>${mainButton('resume', tx.resume)}<button type="button" id="quit">${tx.quit}</button>`,
    won: `${update}<div class="cup">${art('trophy')}</div><h2>${tx.won}</h2><p>${tx.wonStars(world.got)}</p>${mainButton('start', tx.again)}<button type="button" id="quit">${tx.toMenu}</button>`,
  }[state] || '';
}

function setState(next) {
  state = next;
  const flying = ['fly', 'quiz', 'pause'].includes(state);
  document.body.classList.toggle('flying', flying);
  $('hud').hidden = !flying;
  showCard();
  fit();
}

function showHud() {
  const { hearts } = world.player;
  if ($('hearts').dataset.n !== `${hearts}`) {
    $('hearts').dataset.n = hearts;
    $('hearts').innerHTML = Array.from({ length: HEARTS }, (_, i) => svg('heart').replace('class="pic"', `class="${i < hearts ? '' : 'gone'}"`)).join('');
  }
  $('hearts').setAttribute('aria-label', tx.hearts(hearts));
  $('stars-got').setAttribute('aria-label', tx.progress(world.got, world.goal));
  $('bar').style.setProperty('--at', Math.min(1, world.got / world.goal));
  $('count').innerHTML = `${svg('star')}${world.got}`;
}

// ---------- Menu, mulai, jeda ----------
const idleWorld = () => { const w = newWorld({ w: view.fit(), sky: progress.flights % 3 }); steer(w, w.w / 2, H * 0.3); w.player.y = H * 0.3; w.player.safe = 0; return w; };

function showMenu() {
  setState('menu');
  view.clear();
  world = idleWorld();
}

function start() {
  setState('fly');
  view.clear();
  world = newWorld({ w: view.fit(), pace: settings.speed, sky: progress.flights % 3 });
  showHud();
  say(tx.sayStart);
  keepData();
  $('sky').focus({ preventScroll: true });
}

function pause() { if (state === 'fly') setState('pause'); }
function resume() { rest(world); setState('fly'); $('sky').focus({ preventScroll: true }); }

$('card').addEventListener('click', e => {
  const id = e.target.closest('button')?.id;
  if (id === 'start') start();
  if (id === 'resume') resume();
  if (id === 'quit') showMenu();
  if (id === 'update') applyUpdate();
});
$('pause').addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---------- Soal ----------
// Kado: jawaban benar membuka hadiahnya. Pesawat lelah: selalu bisa terbang lagi, jawaban benar memberi hati penuh.
async function ask(power) {
  setState('quiz');
  held.clear();
  const c = makeQuestion({ on: settings.topics, level: settings.level, lang: settings.lang, last });
  last = c;
  if (!power) say(tx.sayTired);
  const right = await askQuiz($('challenge'), c, {
    tx, why: power ? tx.whyGift : tx.whyTired, guard: 500,
    answered: success => ({ say: success ? [tx.sayRight, power ? tx.sayPower[power] : tx.sayFull] : [power ? tx.sayGiftNo : tx.sayTiredNo], hold: 1800 }),
  });
  if (!power) revive(world, right);
  else if (right) { givePower(world, power); sfx.up(); } else giveStars(world, 3);
  rest(world, 2.5);
  showHud();
  setState('fly');
  if (document.hidden) pause();
  else $('sky').focus({ preventScroll: true });
}

// ---------- Kejadian di langit ----------
function react({ type, kind, power, x, y }) {
  if (type === 'pop') { view.puff(x, y, kind === 'boss' ? 2.4 : 1); tone(420, 0, 0.16, 760); }
  if (type === 'hit') tone(300, 0, 0.06, 360);
  if (type === 'star') { tone(880, 0, 0.1); tone(1175, 0.07, 0.16); showHud(); }
  if (type === 'bump') { sfx.bad(); view.puff(x, y, 0.8); showHud(); }
  if (type === 'tired') { sfx.down(); view.puff(x, y, 1); showHud(); ask(); }
  if (type === 'gift') ask(power);
  if (type === 'boss') say(tx.sayBoss, { queue: true });
  if (type === 'won') {
    progress.stars += world.got;
    progress.flights += 1;
    save(PROGRESS_KEY, progress);
    setState('won');
    sfx.win();
    confetti();
    say(tx.sayWon);
  }
}

let before = 0;
function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - before) / 1000));
  before = now;
  if (state === 'fly') {
    moveByKeys(dt);
    for (let left = dt; left > 0.0001 && state === 'fly'; left -= STEP) step(world, Math.min(left, STEP)).forEach(react);
  } else if (state === 'menu') {
    world.t += dt;
    steer(world, world.w / 2 + Math.sin(world.t * 0.9) * world.w * 0.22, H * 0.25 + Math.sin(world.t * 1.7) * 14);
    world.player.x = world.player.toX;
    world.player.y = world.player.toY;
    world.player.tilt = Math.cos(world.t * 0.9) * 0.15;
  }
  view.paint(world, state === 'quiz' || state === 'pause' ? 0 : dt);
  requestAnimationFrame(frame);
}

// ---------- Kendali ----------
// Dengan jari, pesawat terbang sedikit di atas jari supaya tetap terlihat.
// Kalau beberapa jari menempel, yang terakhir menyentuh yang memegang kendali.
let finger;
function point(e) {
  if (e.type === 'pointerdown') finger = e.pointerId;
  if (state !== 'fly' || (e.pointerType !== 'mouse' && e.pointerId !== finger)) return;
  const [x, y] = view.toWorld(e);
  steer(world, x, y - (e.pointerType === 'mouse' ? 0 : 62));
}
for (const type of ['pointerdown', 'pointermove']) $('sky').addEventListener(type, point);

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const held = new Set();
addEventListener('keydown', e => {
  if (state !== 'fly') return;
  if (ARROWS[e.key]) { held.add(e.key); e.preventDefault(); }
  if (e.key === 'Escape') pause();
});
addEventListener('keyup', e => held.delete(e.key));
addEventListener('blur', () => held.clear());
function moveByKeys(dt) {
  for (const key of held) steer(world, world.player.toX + ARROWS[key][0] * 380 * dt, world.player.toY + ARROWS[key][1] * 380 * dt);
}

function fit() { resize(world, view.fit()); }
new ResizeObserver(fit).observe($('stage'));

// ---------- Setelan ----------
function showSettings() {
  $('settings').innerHTML = `
    <div class="bar"><h2 id="set-title">${tx.setTitle}</h2><button type="button" id="close-settings">${tx.done}</button></div>
    <fieldset><legend>${tx.speed}</legend>${segment('speed', tx.speeds.map((label, i) => [i, label]), settings.speed)}</fieldset>
    <fieldset><legend>${tx.level}</legend>${segment('level', LEVELS[settings.lang].slice(0, 2).map((label, i) => [i, label]), settings.level)}</fieldset>
    <section><h3>${tx.topics}</h3><p class="note" id="topic-note" role="status"></p><div class="skills">${TOPICS.map(t => `
      <label class="skill"><span class="pic ${t.letter ? 'letter' : ''}">${t.letter || art(t.art)}</span><b>${inLang(t.name, settings.lang)}</b><input type="checkbox" class="switch" data-topic="${t.id}" ${settings.topics[t.id] ? 'checked' : ''}></label>`).join('')}</div></section>`;
}
$('open-settings').addEventListener('click', () => { showSettings(); $('settings').showModal(); });
$('settings').addEventListener('click', e => { if (e.target.id === 'close-settings') $('settings').close(); });
$('settings').addEventListener('change', ({ target }) => {
  const { topic } = target.dataset;
  if (topic) {
    settings.topics[topic] = target.checked;
    const empty = !Object.values(settings.topics).some(Boolean);
    if (empty) { settings.topics[topic] = true; target.checked = true; }
    $('topic-note').textContent = empty ? tx.topicsMin : '';
  } else settings[target.name] = Number(target.value);
  saveSettings();
});

// ---------- Tombol atas ----------
function showNav() {
  tx = TEXT[settings.lang];
  document.documentElement.lang = settings.lang;
  document.title = tx.title;
  $('title').textContent = tx.title;
  $('title').dataset.text = tx.title;
  $('home').innerHTML = ICONS.home;
  $('home').setAttribute('aria-label', tx.home);
  $('sky').setAttribute('aria-label', tx.stage);
  $('pause').innerHTML = ICONS.pause;
  $('pause').setAttribute('aria-label', tx.pause);
  navButton('sound', settings.sound ? ICONS.soundOn : ICONS.soundOff, tx.sound);
  navButton('music', ICONS.music, tx.music);
  navButton('lang', settings.lang === 'id' ? ICONS.toEn : ICONS.toId, tx.other);
  navButton('open-settings', ICONS.settings, tx.settings);
  $('sound').setAttribute('aria-pressed', settings.sound);
  $('music').setAttribute('aria-pressed', settings.music);
  setSound(settings.sound);
  setMusic(settings.music);
  setLang(settings.lang);
}
for (const id of ['sound', 'music']) $(id).addEventListener('click', () => { settings[id] = !settings[id]; saveSettings(); showNav(); });
$('lang').addEventListener('click', () => { settings.lang = settings.lang === 'id' ? 'en' : 'id'; saveSettings(); showNav(); showCard(); });

hasVoice(); // meminta browser mulai memuat daftar suara
addVoices(new URL('../voice/', import.meta.url).href);
showNav();
await loadSprites();
view.fit(true);
showMenu();
requestAnimationFrame(now => { before = now; frame(now); });
// Versi baru hanya ditawarkan di luar penerbangan.
watchUpdates(apply => { applyUpdate = apply; if (state === 'menu' || state === 'won') showCard(); });
