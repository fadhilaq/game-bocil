// Memainkan Puppy Fight sampai selesai di browser (ponsel: Indonesia, laptop: Inggris), kurang dari satu menit.
// Jalankan: node tools/check-play-puppy.cjs [FOLDER_GAMBAR]. Perlu Playwright. Baris ERR, EXTERNAL, 4xx, UNRECORDED, atau "false" berarti ada masalah.
const { chromium } = require('playwright');
const path = require('path');
const { serve } = require('./serve.cjs');
const S = (process.argv[2] || require('fs').mkdtempSync(path.join(require('os').tmpdir(), 'bocil-'))) + '/';

// Waktu dipercepat: setiap layar dihitung beberapa kali. Suara perangkat dicatat; semestinya tidak pernah dipakai.
const init = ([settings, fast]) => {
  const raf = window.requestAnimationFrame.bind(window);
  let count = 0;
  window.requestAnimationFrame = f => {
    count += 1;
    const now = count * 1000 / 60;
    return count % fast ? queueMicrotask(() => f(now)) : raf(() => f(now));
  };
  // Gambar hanya dibuat untuk layar yang benar-benar tampil.
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (...x) { if (this.canvas.id !== 'sky' || count % fast === 0) draw.apply(this, x); };
  const fill = CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect = function (...x) { if (count % fast === 0) fill.apply(this, x); };
  const later = window.setTimeout;
  window.setTimeout = (f, ms, ...a) => later(f, ms / 4, ...a);
  window.__device = [];
  speechSynthesis.getVoices = () => [{ lang: 'id-ID', name: 'x' }];
  speechSynthesis.speak = u => { window.__device.push(u.text); later(() => u.onend?.(), 5); };
  Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { set() {}, get() { return null; } });
  if (!localStorage['puppy-fight:settings']) localStorage['puppy-fight:settings'] = JSON.stringify(settings);
};

const look = () => ({
  quiz: document.querySelector('#challenge').open,
  won: Boolean(document.querySelector('.cup')),
  said: document.querySelector('#status').textContent,
  why: document.querySelector('.why span')?.textContent,
  ask: document.querySelector('#ch-prompt')?.textContent,
});

const answer = () => {
  const options = [...document.querySelectorAll('.opt:not(:disabled)')];
  options[Math.floor(Math.random() * options.length)]?.click();
};

async function play(browser, srv, { lang, w, h, speed }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  const p = await context.newPage();
  const name = `${S}puppy-${lang}-`;
  p.on('pageerror', e => console.log('ERR', lang, e.message));
  p.on('response', r => r.status() >= 400 && console.log(r.status(), r.url()));
  p.on('request', r => !/^(http:\/\/localhost|data:)/.test(r.url()) && console.log('EXTERNAL', r.url()));
  await p.addInitScript(init, [{ lang, speed, level: speed }, 10]);
  await p.goto(`${srv.url}puppy-fight/`);
  await p.waitForSelector('#start');
  await p.waitForTimeout(500);
  const asked = new Set();
  const seen = { gift: 0, tired: 0, boss: 0 };

  for (let flight = 1; flight <= 2; flight++) {
    await p.click('#start');
    const box = await p.locator('#sky').boundingBox();
    const end = Date.now() + 45000;
    let won = false;
    for (let i = 0; Date.now() < end && !won; i++) {
      const at = await p.evaluate(look);
      won = at.won;
      if (/raksasa|giant/.test(at.said) && !at.quiz && !seen.boss) {
        seen.boss = 1;
        await p.waitForTimeout(450);
        await p.screenshot({ path: `${name}boss.png` });
      }
      if (at.quiz) {
        const kind = /terbang|fly/.test(at.why) ? 'tired' : 'gift';
        if (!asked.has(at.ask)) {
          asked.add(at.ask);
          seen[kind] += 1;
          if (seen[kind] === 1) { await p.waitForTimeout(150); await p.screenshot({ path: `${name}${kind}.png` }); }
        }
        await p.evaluate(answer);
        await p.waitForTimeout(60);
      } else if (!won) {
        await p.mouse.move(box.x + box.width * (0.5 + 0.42 * Math.sin(i / 8)), box.y + box.height * (0.72 + 0.1 * Math.sin(i / 11)));
        await p.waitForTimeout(12);
      }
    }
    if (flight === 1) { await p.waitForTimeout(300); await p.screenshot({ path: `${name}won.png` }); }
    console.log(lang, 'flight', flight, won);
    if (!won) break;
  }

  const saved = await p.evaluate(() => JSON.parse(localStorage['puppy-fight:progress']));
  console.log(lang, 'saved', saved.flights === 2 && saved.stars >= 60, saved, 'questions', asked.size, seen);
  await p.click('#quit');
  await p.reload();
  await p.waitForSelector('.total');
  console.log(lang, 'kept after reload', (await p.innerText('.total')).includes(saved.stars));

  // Jeda: bisa dilanjutkan atau diakhiri.
  await p.click('#start');
  await p.click('#pause');
  await p.screenshot({ path: `${name}pause.png` });
  await p.click('#resume');
  console.log(lang, 'resumed', await p.isVisible('#pause') && !(await p.isVisible('#resume')));
  await p.click('#pause');
  await p.click('#quit');

  // Bahasa lain dan setelan tersimpan; jenis soal terakhir tidak bisa dimatikan.
  await p.click('#lang');
  await p.click('#open-settings');
  for (const box of await p.$$('.switch')) await box.click();
  console.log(lang, 'one topic stays on', await p.$$eval('.switch:checked', x => x.length) === 1 && await p.innerText('#topic-note') !== '');
  await p.click('#close-settings');
  const device = await p.evaluate(() => window.__device);
  if (device.length) console.log('UNRECORDED', device);
  await p.reload();
  await p.waitForSelector('#start');
  console.log(lang, 'settings kept', await p.evaluate(l => document.documentElement.lang !== l && Object.values(JSON.parse(localStorage['puppy-fight:settings']).topics).filter(Boolean).length === 1, lang));
  await p.click('#home');
  await p.waitForURL(/game-bocil\/$/);
  console.log(lang, 'home true');
}

(async () => {
  const srv = await serve(path.join(__dirname, '..'));
  const browser = await chromium.launch();
  await Promise.all([
    play(browser, srv, { lang: 'id', w: 390, h: 844, speed: 0 }),
    play(browser, srv, { lang: 'en', w: 1280, h: 800, speed: 1 }),
  ]);
  await browser.close();
  srv.close();
  console.log('gambar di', S);
})().catch(e => { console.log('FAILED', e.message.slice(0, 400)); process.exit(1); });
