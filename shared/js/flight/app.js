// Seluruh jalannya permainan pesawat: peta, bengkel, penerbangan, soal, setelan dan simpanan.
// Setiap permainan memanggil startFlight dengan gambar, tulisan, aturan dan bunyinya sendiri. Contohnya pupfight/js/app.js.
import { LEVELS, NUMBER_WORDS, inLang } from '../challenges.js';
import { art, hasArt } from '../art.js';
import { ICONS } from '../icons.js';
import { segment, navButton, confetti } from '../ui.js';
import { askQuiz } from '../quiz.js';
import { speak, setSound, setMusic, setLang, addVoices, sfx, hasVoice } from '../sound.js';
import { watchUpdates, keepData } from '../../../pwa.js';
import { H, POWERS, POWER_TIME, canUse, collect, newWorld, step, steer, resize, giveStars, revive, rest, usePower } from './world.js';
import { wordFor } from './levels.js';
import { TOPICS, makeQuestion } from './quiz.js';
import { purse } from './shop.js';
import { saveFile } from './backup.js';
import { LETTER_COLORS } from './paint.js';

const $ = id => document.getElementById(id);
const STEP = 1 / 60;
const load = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* penyimpanan penuh atau dimatikan */ } };

// game:
//   id         nama folder, dipakai untuk kunci localStorage
//   text       tulisan dua bahasa; yang umum ada di text.js di folder ini
//   rules      dari makeRules; levels dari makeLevels; shop dari makeShop; backup dari makeBackup
//   words      kata yang dieja, { id, en }
//   sprites    { svg, itemPicture, loadSprites }; makeView(canvas) menggambar dunianya
//   effects    { kejadian: (kejadian, view, world) => gambar dan bunyinya }
//   pictureOf  (level) => nama gambar di peta; mark = ikon di tombol utama; plane = gambar pesawat; badge = rak yang tampil di tombol bengkel
//   voices     folder rekaman tambahan
//   quick      true = soal lebih cepat: paling banyak tiga pilihan dan tanggapan yang singkat
export async function startFlight(game) {
  const { text: TEXT, rules, levels: { COUNT, STAGES, WORLDS, isOpen, labelOf, levelAt, nextLevel }, sprites: { itemPicture, loadSprites, svg } } = game;
  const { SHELVES, buy, itemOf, owns, wear } = game.shop;
  const { fileName, pack, readProgress, unpack } = game.backup;
  const SETTINGS_KEY = `${game.id}:settings`;
  const PROGRESS_KEY = `${game.id}:progress`;

  // ---------- Setelan dan kemajuan ----------
  const saved = load(SETTINGS_KEY);
  const settings = {
    lang: TEXT[saved.lang] ? saved.lang : 'id',
    sound: saved.sound ?? true,
    music: saved.music ?? true,
    speed: saved.speed === 1 ? 1 : 0,
    level: saved.level === 1 ? 1 : 0,
    openAll: saved.openAll === true,
    topics: Object.fromEntries(TOPICS.map(t => [t.id, saved.topics?.[t.id] ?? true])),
  };
  if (!Object.values(settings.topics).some(Boolean)) settings.topics.warna = true;
  const progress = readProgress(load(PROGRESS_KEY)); // done: { '1-1': berapa kali selesai }
  const saveSettings = () => save(SETTINGS_KEY, settings);

  let tx = TEXT[settings.lang];
  let state = 'menu'; // menu, shop, brief, fly, quiz, pause, won
  let chosen = nextLevel(progress.done); // level yang dipilih di peta
  let world = newWorld(rules, { level: chosen });
  let last = {}; // soal sebelumnya
  let applyUpdate = null;
  let goalPicture = '';
  let spell = null; // { word, picture } di level ini; null di misi penyelamatan, yang memakai angka
  let lastFrom = 0; // angka pertama misi sebelumnya
  let shelf = SHELVES[0].id; // rak bengkel yang terbuka
  let tried = null; // barang yang sedang dilihat; boleh dicoba sebelum dibeli
  const view = game.makeView($('sky'));
  const say = (text, options) => { $('status').textContent = [].concat(text).join(' '); return speak(text, options); };

  // ---------- Kartu di atas langit ----------
  const mainButton = (id, label) => `<button type="button" class="main" id="${id}">${game.mark}${label}${ICONS.arrow}</button>`;

  const open = i => isOpen(i, progress.done, settings.openAll);

  function mapCard() {
    const level = levelAt(chosen);
    const first = chosen - level.stage + 1;
    const worlds = WORLDS.map((w, i) => `<button type="button" data-world="${i}" aria-pressed="${w === level.world}"><span>${svg(w.icon || levelAt(i * STAGES).enemies[0])}</span>${tx.worlds[w.id]}</button>`).join('');
    const levels = Array.from({ length: STAGES }, (_, n) => {
      const l = levelAt(first + n);
      const done = progress.done[l.label];
      const label = `${tx.levelName(l.label, done)}, ${tx.kinds[l.type]}${open(l.i) ? '' : `, ${tx.locked}`}`;
      return `<button type="button" data-level="${l.i}" class="${open(l.i) ? '' : 'closed'} ${done ? 'finished' : ''}" aria-pressed="${l.i === chosen}" aria-label="${label}"><span>${svg(open(l.i) ? game.pictureOf(l) : 'lock')}</span>${l.label}</button>`;
    }).join('');
    const choose = WORLDS.length > 1 ? `<div class="worlds" role="group" aria-label="${tx.chooseWorld}">${worlds}</div>` : `<h2>${tx.worlds[level.world.id]}</h2>`;
    return `${choose}<div class="levels" role="group" aria-label="${tx.chooseLevel}">${levels}</div><div class="go">${mainButton('brief', tx.play(level.label))}<button type="button" class="total" id="shop" aria-label="${tx.shop}, ${tx.purse(purse(progress))}">${itemPicture(game.badge, progress.look[game.badge], progress.look)}<span>${tx.shop}</span>${svg('star')}<b>${purse(progress)}</b></button></div>`;
  }

  // Gambar kecil menjelaskan apa yang dicari dan apa yang dihindari.
  function briefCard() {
    const { label, type, hazards, world: w } = levelAt(chosen);
    const gift = [svg('gift'), tx.howGift];
    const avoid = [...new Set(hazards)].map(h => `<span class="no">${svg(h)}</span>`).join('');
    const how = {
      fly: () => [[svg('hand'), tx.howMove], [svg('star'), tx.howStar], gift],
      rescue: () => [[svg(`friend-${w.friends[0]}`), tx.howRescue], [avoid, tx.howAvoid], gift],
      show: () => [[svg('friend-hoop'), tx.howShow], [avoid, tx.howAvoid], gift],
      fire: () => [[svg('fire'), tx.howFire], [avoid, tx.howAvoid], gift],
      boss: () => [[svg('star'), tx.howStar], [svg(w.boss), tx.howBoss], gift],
    }[type]();
    return `<h2>${label} · ${tx.kinds[type]}</h2><ul class="how">${how.map(([pic, text]) => `<li><span class="pics">${pic}</span>${text}</li>`).join('')}</ul>${mainButton('start', tx.start)}<button type="button" id="map">${tx.back}</button>`;
  }

  const trying = () => (tried ? { ...progress.look, [shelf]: tried } : progress.look);
  function shopCard() {
    const look = trying();
    const shelves = SHELVES.map(s => `<button type="button" data-shelf="${s.id}" aria-pressed="${s.id === shelf}"><span>${itemPicture(s.id, look[s.id], look)}</span>${tx.shelves[s.id]}</button>`).join('');
    const items = SHELVES.find(s => s.id === shelf).items.map(({ id, price }) => {
      const mine = owns(progress, id);
      const worn = progress.look[shelf] === id;
      const label = `${tx.sayItem[id]}, ${worn ? tx.worn : mine ? tx.mine : tx.price(price)}`;
      return `<button type="button" data-item="${id}" class="${worn ? 'finished' : ''}" aria-pressed="${look[shelf] === id}" aria-label="${label}"><span>${itemPicture(shelf, id, look)}</span><b>${mine ? '' : `${svg('star')}${price}`}</b></button>`;
    }).join('');
    const now = look[shelf];
    const missing = itemOf(now).price - purse(progress);
    const action = owns(progress, now) ? '' : `<button type="button" class="main ${missing > 0 ? 'short' : ''}" id="buy">${missing > 0 ? tx.short(missing) : `${tx.buy} ${itemOf(now).price}`}${svg('star')}</button>`;
    return `<div class="purse"><span class="mini">${svg(game.plane)}</span><b class="name">${tx.sayItem[now]}</b><span class="have" role="img" aria-label="${tx.purse(purse(progress))}">${svg('star')}${purse(progress)}</span></div><div class="worlds" role="group" aria-label="${tx.shop}">${shelves}</div><div class="items" role="group" aria-label="${tx.shelves[shelf]}">${items}</div><div class="deal">${action}<button type="button" id="map">${tx.finish}</button></div>`;
  }

  function wonCard() {
    const next = chosen + 1 < COUNT ? chosen + 1 : null;
    const letters = signs().map((a, i) => `<i style="--c:${LETTER_COLORS[i % 5]};--i:${i}">${a}</i>`).join('');
    const picture = !spell ? svg(`friend-${world.level.world.friends[0]}`) : hasArt(spell.picture) ? art(spell.picture) : svg(spell.picture);
    return `<h2>${tx.won}</h2><button type="button" class="spelled" id="hear-word" aria-label="${signs().join(spell ? '' : ' ')}. ${tx.hear}"><span class="pic">${picture}</span><span class="tiles ${spell ? '' : 'six'}">${letters}</span></button><p class="cup">${svg('star')}${tx.wonStars(world.coins)}</p>${next != null ? mainButton('next', tx.next(labelOf(next))) : ''}<div class="pair"><button type="button" id="start">${tx.again}</button><button type="button" id="map">${tx.back}</button></div>`;
  }

  function showCard() {
    const update = applyUpdate ? `<button type="button" class="update" id="update">${tx.update}</button>` : '';
    const make = {
      menu: () => `${update}${mapCard()}`,
      shop: shopCard,
      brief: briefCard,
      pause: () => `<h2>${world.level.label} · ${tx.paused}</h2>${mainButton('resume', tx.resume)}<button type="button" id="map">${tx.quit}</button>`,
      won: () => `${update}${wonCard()}`,
    }[state];
    $('card').innerHTML = make ? make() : '';
  }

  function setState(next) {
    state = next;
    if (state !== 'shop' && tried) { tried = null; view.wear(progress.look); }
    const flying = ['fly', 'quiz', 'pause'].includes(state);
    document.body.classList.toggle('flying', flying);
    document.body.classList.toggle('shopping', state === 'shop');
    $('hud').hidden = !flying;
    $('word').hidden = !flying;
    $('powers').hidden = !flying;
    showCard();
    fit();
  }

  function showHud() {
    const { hearts } = world.player;
    if ($('hearts').dataset.n !== `${hearts}`) {
      $('hearts').dataset.n = hearts;
      $('hearts').innerHTML = Array.from({ length: rules.hearts }, (_, i) => svg('heart').replace('class="pic"', `class="${i < hearts ? '' : 'gone'}"`)).join('');
    }
    $('hearts').setAttribute('aria-label', tx.hearts(hearts));
    $('stars-got').setAttribute('aria-label', tx.progress(world.got, world.goal));
    $('bar').style.setProperty('--at', Math.min(1, world.got / world.goal));
    $('count').innerHTML = `${goalPicture}${world.got}`;
  }

  // Huruf yang belum didapat tampak samar, jadi anak bisa melihat huruf apa yang dicari.
  function showWord() {
    const got = spell ? world.spelled : world.got;
    const all = signs();
    $('word').innerHTML = all.map((a, i) => `<i class="${i < got ? 'got' : ''}" style="--c:${LETTER_COLORS[i % 5]}">${a}</i>`).join('');
    $('word').setAttribute('aria-label', spell ? tx.spelling(world.word, got) : tx.counting(all[0], all.at(-1), got));
  }
  // Yang dikumpulkan di level ini: huruf dari sebuah kata, atau angka berurutan.
  const signs = () => (spell ? [...spell.word] : Array.from({ length: world.goal }, (_, i) => world.from + i));
  const numberWord = n => NUMBER_WORDS[settings.lang][n];
  const sayResult = () => (spell ? tx.sayWord(spell.word) : tx.sayCount(numberWord(world.from), numberWord(world.from + world.goal - 1)));

  // ---------- Simpanan hadiah ----------
  // Hadiah disimpan di tombol bawah dan dipakai saat ditekan. Simpanannya dibawa ke level berikutnya.
  function showPowers() {
    $('powers').setAttribute('aria-label', tx.powerBar);
    $('powers').innerHTML = POWERS.map(p => `<button type="button" data-power="${p}" aria-label="${tx.powers[p]}, ${tx.has(world.bag[p])}">${svg(p)}<b>${world.bag[p] || ''}</b></button>`).join('');
    markPowers();
  }
  function markPowers() {
    for (const button of $('powers').children) {
      const p = button.dataset.power;
      const left = world.powers[p] || 0;
      button.classList.toggle('empty', !world.bag[p] && !left);
      button.classList.toggle('ready', canUse(world, p));
      button.classList.toggle('active', left > 0);
      button.style.setProperty('--left', left / POWER_TIME);
    }
  }
  function trigger(p) {
    if (state !== 'fly' || !usePower(world, p)) return;
    saveBag();
    showPowers();
    showHud();
    sfx.up();
    say(tx.sayPower[p]);
  }
  function saveBag() { progress.bag = { ...world.bag }; save(PROGRESS_KEY, progress); }

  // ---------- Menu, mulai, jeda ----------
  const idleWorld = () => { const w = newWorld(rules, { w: view.fit(), level: chosen }); steer(w, w.w / 2, H * 0.2); w.player.y = w.player.toY; w.player.safe = 0; return w; };

  function showMap() {
    setState('menu');
    view.clear();
    world = idleWorld();
  }

  // Barang yang belum dibeli boleh dicoba di pesawat; setelah bengkel ditutup, pesawat kembali memakai barang miliknya.
  function showShop() {
    setState('shop');
    say(tx.sayShop);
  }
  function tryOn(id) {
    tried = id;
    wear(progress, id);
    save(PROGRESS_KEY, progress);
    refreshShop(`[data-item="${id}"]`);
    say(tx.sayItem[id]);
  }
  function purchase() {
    if (!buy(progress, tried)) return say(tx.sayShort);
    save(PROGRESS_KEY, progress);
    sfx.win();
    confetti();
    refreshShop(`[data-item="${tried}"]`);
    say(tx.sayBought);
  }
  function refreshShop(selector) {
    view.wear(trying());
    showCard();
    $('card').querySelector(selector)?.focus({ preventScroll: true });
  }

  const introOf = ({ type, place }) => (type === 'boss' ? tx.sayBossLevel : type === 'fly' ? tx.sayWorld[place] : tx.sayMission[place]);
  function brief(i) {
    chosen = i;
    setState('brief');
    view.clear();
    world = idleWorld();
    say(introOf(world.level));
  }

  function start() {
    setState('fly');
    view.clear();
    const numbers = levelAt(chosen).type === 'rescue';
    spell = numbers ? null : wordFor(game.words, chosen, progress.done[labelOf(chosen)] || 0, settings.lang);
    // Urutan angka mulai dari 1 sampai 5 (tingkat mudah) atau 1 sampai 7, dan tidak sama dua kali berturut-turut.
    const starts = Array.from({ length: settings.level ? 7 : 5 }, (_, i) => i + 1).filter(n => n !== lastFrom);
    const from = numbers ? starts[Math.floor(Math.random() * starts.length)] : 1;
    if (numbers) lastFrom = from;
    world = newWorld(rules, { w: view.fit(), pace: settings.speed, level: chosen, word: spell?.word, from, bag: progress.bag });
    const { type, world: w } = world.level;
    goalPicture = svg(w.friends.length && type !== 'fly' && type !== 'boss' ? `friend-${w.friends[0]}` : type === 'fire' ? 'tree-happy' : 'star');
    showHud();
    showWord();
    showPowers();
    if (numbers) say(tx.sayFind(numberWord(from)));
    keepData();
    $('sky').focus({ preventScroll: true });
  }

  function pause() { if (state === 'fly') setState('pause'); }
  function resume() { rest(world); setState('fly'); $('sky').focus({ preventScroll: true }); }

  // Kartu digambar ulang setelah memilih, jadi fokus papan ketik dikembalikan ke tombol yang sama.
  function choose(i, selector) {
    chosen = i;
    world = idleWorld();
    showCard();
    $('card').querySelector(selector)?.focus({ preventScroll: true });
  }

  $('card').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const { level, world: place } = button.dataset;
    if (place != null) {
      const first = place * STAGES;
      let i = first;
      for (let n = 0; n < STAGES; n++) if (open(first + n)) { i = first + n; if (!progress.done[labelOf(i)]) break; }
      return choose(i, `[data-world="${place}"]`);
    }
    if (level != null) {
      if (!open(+level)) return say(tx.sayLocked);
      return choose(+level, `[data-level="${level}"]`);
    }
    if (button.dataset.shelf) { tried = null; shelf = button.dataset.shelf; return refreshShop(`[data-shelf="${shelf}"]`); }
    if (button.dataset.item) return tryOn(button.dataset.item);
    if (button.id === 'shop') return showShop();
    if (button.id === 'buy') return purchase();
    if (button.id === 'brief') return open(chosen) ? brief(chosen) : say(tx.sayLocked);
    if (button.id === 'next') brief(chosen + 1);
    if (button.id === 'hear-word') say(sayResult());
    if (button.id === 'start') start();
    if (button.id === 'resume') resume();
    if (button.id === 'map') { if (state === 'won' && chosen + 1 < COUNT) chosen += 1; showMap(); }
    if (button.id === 'update') applyUpdate();
  });
  $('pause').addEventListener('click', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // ---------- Soal ----------
  // Kado: jawaban benar membuka hadiahnya. Pesawat lelah: selalu bisa terbang lagi, jawaban benar memberi hati penuh.
  async function ask(power) {
    const { quick } = game;
    setState('quiz');
    held.clear();
    const c = makeQuestion({ on: settings.topics, level: settings.level, lang: settings.lang, last, most: quick ? 3 : undefined });
    last = c;
    if (!power && !quick) say(tx.sayTired);
    const right = await askQuiz($('challenge'), c, {
      tx, why: power ? tx.whyGift : tx.whyTired, guard: 500,
      answered(success) {
        const good = power ? tx.sayGot[power] : tx.sayFull;
        return { say: !success ? [power ? tx.sayGiftNo : tx.sayTiredNo] : quick ? [good] : [tx.sayRight, good], hold: quick ? 800 : 1800 };
      },
    });
    if (!power) revive(world, right);
    else if (right) { collect(world, power); saveBag(); showPowers(); sfx.up(); } else giveStars(world, 3);
    rest(world, 2.5);
    showHud();
    setState('fly');
    if (document.hidden) pause();
    else $('sky').focus({ preventScroll: true });
  }

  // ---------- Kejadian di langit ----------
  // game.effects mengurus gambar dan bunyinya; di sini hanya akibatnya untuk permainan.
  function react(event) {
    const { type, power, letter, n } = event;
    game.effects[type]?.(event, view, world);
    if (['star', 'bump', 'tired', 'out', 'rescue'].includes(type)) showHud();
    if (type === 'tired') ask();
    if (type === 'gift') ask(power);
    if (type === 'bonus') { saveBag(); showPowers(); say(tx.sayGot[power], { queue: true }); }
    if (type === 'rescue') { showWord(); if (n) say(numberWord(n), { queue: true }); }
    if (type === 'wrong') say(tx.sayFind(numberWord(n)));
    if (type === 'mini') say(tx.sayMini, { queue: true });
    if (type === 'angry') say(tx.sayAngry);
    if (type === 'letter') { showWord(); say(tx.sayLetter(letter), { queue: true }); }
    if (type === 'boss') say(tx.sayBoss[world.level.place], { queue: true });
    if (type === 'won') {
      progress.stars += world.coins;
      progress.flights += 1;
      progress.done[world.level.label] = (progress.done[world.level.label] || 0) + 1;
      save(PROGRESS_KEY, progress);
      setState('won');
      sfx.win();
      confetti();
      say([chosen === COUNT - 1 ? tx.sayAllDone : tx.sayWon[world.level.type], sayResult()]);
    }
  }

  let before = 0;
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - before) / 1000));
    before = now;
    if (state === 'fly') {
      moveByKeys(dt);
      for (let left = dt; left > 0.0001 && state === 'fly'; left -= STEP) step(world, Math.min(left, STEP)).forEach(react);
      markPowers();
    } else if (state === 'shop') {
      world.t += dt;
      Object.assign(world.player, { x: world.w / 2, y: H * 0.12, tilt: Math.sin(world.t * 1.2) * 0.08 });
    } else if (state === 'menu' || state === 'brief') {
      world.t += dt;
      steer(world, world.w / 2 + Math.sin(world.t * 0.9) * world.w * 0.22, H * 0.2 + Math.sin(world.t * 1.7) * 14);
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
    steer(world, x, y - (e.pointerType === 'mouse' ? 0 : 78));
  }
  for (const type of ['pointerdown', 'pointermove']) $('sky').addEventListener(type, point);

  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const held = new Set();
  addEventListener('keydown', e => {
    if (state !== 'fly') return;
    if (ARROWS[e.key]) { held.add(e.key); e.preventDefault(); }
    if (e.key === 'Escape') pause();
    if (POWERS[e.key - 1]) trigger(POWERS[e.key - 1]);
  });
  addEventListener('keyup', e => held.delete(e.key));
  addEventListener('blur', () => held.clear());
  function moveByKeys(dt) {
    for (const key of held) steer(world, world.player.toX + ARROWS[key][0] * 380 * dt, world.player.toY + ARROWS[key][1] * 380 * dt);
  }

  // Langsung dipakai saat disentuh, sementara jari lain tetap menggerakkan pesawat. click hanya untuk papan ketik.
  const powerOf = e => e.target.closest('[data-power]')?.dataset.power;
  $('powers').addEventListener('pointerdown', e => trigger(powerOf(e)));
  $('powers').addEventListener('click', e => { if (!e.detail) trigger(powerOf(e)); });

  function fit() { resize(world, view.fit()); }
  new ResizeObserver(fit).observe($('stage'));

  // ---------- Setelan ----------
  function showSettings() {
    $('settings').innerHTML = `
      <div class="bar"><h2 id="set-title">${tx.setTitle}</h2><button type="button" id="close-settings">${tx.done}</button></div>
      <fieldset><legend>${tx.speed}</legend>${segment('speed', tx.speeds.map((label, i) => [i, label]), settings.speed)}</fieldset>
      <fieldset><legend>${tx.level}</legend>${segment('level', LEVELS[settings.lang].slice(0, 2).map((label, i) => [i, label]), settings.level)}</fieldset>
      <label class="skill open"><span><b>${tx.openAll}</b><p>${tx.openHint}</p></span><input type="checkbox" class="switch" id="open-all" ${settings.openAll ? 'checked' : ''}></label>
      <section id="backup"><h3>${tx.backup}</h3><p>${tx.backupHint}</p><div class="pair"><button type="button" id="save-file">${tx.saveFile}</button><label class="file">${tx.openFile}<input type="file" id="open-file" aria-label="${tx.openFile}"></label></div><div id="file-note" role="status"></div></section>
      <section><h3>${tx.topics}</h3><p class="note" id="topic-note" role="status"></p><div class="skills">${TOPICS.map(t => `
        <label class="skill"><span class="pic ${t.letter ? 'letter' : ''}">${t.letter || art(t.art)}</span><b>${inLang(t.name, settings.lang)}</b><input type="checkbox" class="switch" data-topic="${t.id}" ${settings.topics[t.id] ? 'checked' : ''}></label>`).join('')}</div></section>`;
  }

  // ---------- Simpan kemajuan ke berkas ----------
  let waiting = null; // isi berkas yang menunggu persetujuan
  const sumOf = p => tx.sum(Object.keys(p.done).length, purse(p), p.owned.length);
  async function exportFile() {
    const name = fileName();
    if (await saveFile(await pack(progress), name)) $('file-note').innerHTML = `<p>${tx.fileSaved(name)}</p>`;
  }
  async function importFile(input) {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    waiting = await unpack(await file.arrayBuffer());
    const date = waiting?.saved?.toLocaleDateString(settings.lang === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    $('file-note').innerHTML = waiting
      ? `<p><b>${tx.inFile(date)}:</b> ${sumOf(waiting.progress)}</p><p><b>${tx.inGame}:</b> ${sumOf(progress)}</p><p>${tx.replace}</p><div class="pair"><button type="button" id="use-file">${tx.useFile}</button><button type="button" id="cancel-file">${tx.cancel}</button></div>`
      : `<p class="note">${tx.fileBad}</p>`;
    $('file-note').scrollIntoView({ block: 'nearest' });
  }
  function applyFile() {
    Object.assign(progress, waiting.progress);
    waiting = null;
    save(PROGRESS_KEY, progress);
    chosen = nextLevel(progress.done);
    view.wear(progress.look);
    showMap();
    $('file-note').innerHTML = `<p>${tx.fileLoaded}</p>`;
  }
  $('open-settings').addEventListener('click', () => { showSettings(); $('settings').showModal(); });
  $('settings').addEventListener('click', ({ target: { id } }) => {
    if (id === 'close-settings') $('settings').close();
    if (id === 'save-file') exportFile();
    if (id === 'use-file') applyFile();
    if (id === 'cancel-file') { waiting = null; $('file-note').innerHTML = ''; }
  });
  $('settings').addEventListener('change', ({ target }) => {
    if (target.id === 'open-file') return importFile(target);
    const { topic } = target.dataset;
    if (target.id === 'open-all') { settings.openAll = target.checked; if (!open(chosen)) chosen = nextLevel(progress.done); showMap(); } else if (topic) {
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
  game.voices.forEach(addVoices);
  showNav();
  await loadSprites();
  await view.wear(progress.look);
  view.fit(true);
  showMap();
  requestAnimationFrame(now => { before = now; frame(now); });
  // Versi baru hanya ditawarkan di luar penerbangan.
  watchUpdates(apply => { applyUpdate = apply; if (state === 'menu' || state === 'won') showCard(); });
}
