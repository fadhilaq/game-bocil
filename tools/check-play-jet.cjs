// Memainkan kedua puluh level Jet Bocil di browser dengan ukuran layar dan bahasa berbeda, lalu hanggar, berkas simpanan dan setelan; sekitar satu menit.
// Jalankan: node tools/check-play-jet.cjs [FOLDER_GAMBAR]. Perlu Playwright. Baris ERR, EXTERNAL, 4xx, UNRECORDED, atau "false" berarti ada masalah.
const { chromium } = require('playwright');
const path = require('path');
const { serve } = require('./serve.cjs');
const { init, look, answer } = require('./fly.cjs');
const S = (process.argv[2] || require('fs').mkdtempSync(path.join(require('os').tmpdir(), 'bocil-'))) + '/';
const PUPFIGHT = JSON.stringify({ stars: 77, spent: 10, flights: 5, done: { '1-1': 2 }, owned: ['blue'], look: { paint: 'blue' }, bag: { shield: 1 } });

async function open(browser, srv, { lang, w, h, speed, done, save }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  const p = await context.newPage();
  const say = (...x) => console.log(`${w}x${h}`, lang, ...x);
  p.on('pageerror', e => say('ERR', e.message));
  p.on('response', r => r.status() >= 400 && say(r.status(), r.url()));
  p.on('request', r => !/^(http:\/\/localhost|data:)/.test(r.url()) && say('EXTERNAL', r.url()));
  await p.addInitScript(x => { localStorage['pupfight:progress'] ||= x; }, PUPFIGHT);
  await p.addInitScript(init, ['jet-bocil', { lang, speed, level: speed }, { done, ...save }, 12]);
  await p.goto(`${srv.url}jet-bocil/`);
  await p.waitForSelector('#brief');
  await p.waitForTimeout(400);
  const finish = async () => {
    const device = await p.evaluate(() => window.__device);
    if (device.length) say('UNRECORDED', device);
    say('pupfight progress untouched', await p.evaluate(x => localStorage['pupfight:progress'] === x, PUPFIGHT));
    await context.close();
  };
  return { p, say, finish };
}

async function play(browser, srv, o) {
  const nameOf = i => `${Math.ceil(i / 5)}-${(i - 1) % 5 + 1}`;
  const label = nameOf(o.n);
  const done = Object.fromEntries(Array.from({ length: o.n - 1 }, (_, i) => [nameOf(i + 1), 1]));
  const { p, say, finish } = await open(browser, srv, { ...o, done });
  say('later levels closed', await p.$$eval('.levels .closed', x => x.length) === 4 - (o.n - 1) % 5);
  say('nothing wider than the screen', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.click('#brief');
  await p.screenshot({ path: `${S}${o.w}-${label}-brief.png` });
  await p.click('#start');
  const box = await p.locator('#sky').boundingBox();
  const end = Date.now() + 110000;
  let won = false; let quizzes = 0; let wasOpen = false; let shots = 0;
  for (let i = 0; Date.now() < end && !won; i++) {
    const at = await p.evaluate(look);
    won = at.won;
    if (at.quiz) {
      if (!wasOpen) { quizzes += 1; if (quizzes === 1) await p.screenshot({ path: `${S}${o.w}-${label}-quiz.png` }); }
      await p.evaluate(answer);
      await p.waitForTimeout(40);
    } else if (!won) {
      if (i % 110 === 60 && shots < 3) { shots += 1; await p.screenshot({ path: `${S}${o.w}-${label}-${shots}.png` }); }
      await p.mouse.move(box.x + box.width * (0.5 + 0.42 * Math.sin(i / 8)), box.y + box.height * (0.74 + 0.1 * Math.sin(i / 11)));
      if (at.ready && i % 9 === 0) await p.evaluate(() => document.querySelector('#powers .ready')?.click());
      await p.waitForTimeout(12);
    }
    wasOpen = at.quiz;
  }
  say(label, won, `${quizzes} soal`);
  if (won) {
    const saved = await p.evaluate(() => JSON.parse(localStorage['jet-bocil:progress']));
    say('saved', saved.done[label] === 1 && saved.stars > 5, `${saved.stars} bintang`);
    say('next level offered', Boolean(await p.$('#next')) === o.n < 20);
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${S}${o.w}-${label}-won.png` });
  }
  await finish();
}

async function menus(browser, srv, o) {
  const { p, say, finish } = await open(browser, srv, { ...o, done: { '1-1': 1 }, save: { stars: 70, bag: { shield: 1 } } });
  const store = () => p.evaluate(() => JSON.parse(localStorage['jet-bocil:progress']));
  await p.screenshot({ path: `${S}${o.w}-map.png` });
  await p.click('.levels button:last-child');
  say('closed level stays closed', /terkunci|locked/.test(await p.innerText('#status')));
  await p.click('#shop');
  await p.click('[data-item="stealth"]');
  await p.click('#buy');
  say('too expensive is refused', (await store()).owned.length === 0);
  await p.click('[data-item="delta"]');
  await p.click('#buy');
  await p.click('[data-shelf="paint"]');
  await p.click('[data-item="arctic"]');
  await p.screenshot({ path: `${S}${o.w}-shop.png` });
  await p.click('#buy');
  await p.click('[data-shelf="weapon"]');
  await p.click('[data-item="plasma"]');
  await p.screenshot({ path: `${S}${o.w}-weapons.png` });
  await p.click('#map');
  const after = await store();
  say('bought', after.spent === 60 && after.look.jet === 'delta' && after.look.paint === 'arctic' && after.look.weapon === 'gold');

  await p.click('#open-settings');
  await p.screenshot({ path: `${S}${o.w}-settings.png` });
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#save-file')]);
  const file = `${S}${o.w}-${download.suggestedFilename()}`;
  await download.saveAs(file);
  await p.evaluate(() => { localStorage.removeItem('jet-bocil:progress'); });
  await p.reload();
  await p.waitForSelector('.total');
  await p.click('#open-settings');
  await p.setInputFiles('#open-file', { name: 'pupfight.save', mimeType: 'text/plain', buffer: Buffer.from(JSON.stringify({ game: 'pupfight', progress: { stars: 9 } })) });
  await p.waitForSelector('#file-note .note');
  await p.setInputFiles('#open-file', file);
  await p.click('#use-file');
  say('progress back from the file', JSON.stringify(Object.entries(await store()).sort()) === JSON.stringify(Object.entries(after).sort()), download.suggestedFilename());
  await p.click('#close-settings');

  await p.click('#brief');
  await p.click('#start');
  const shield = await p.locator('[data-power="shield"]').boundingBox(); // tombolnya bergerak sedikit, jadi ditekan lewat letaknya
  await p.mouse.click(shield.x + shield.width / 2, shield.y + shield.height / 2);
  await p.waitForTimeout(100);
  say('power-up used', /active/.test(await p.getAttribute('[data-power="shield"]', 'class')));
  await p.click('#pause');
  await p.screenshot({ path: `${S}${o.w}-pause.png` });
  await p.click('#resume');
  say('resumed', !(await p.isVisible('#resume')));
  await p.click('#pause');
  await p.click('#map');
  say('touch targets', (await p.$$eval('button, #home', x => x.filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(r => r.height < 48 || r.width < 47).length)) === 0);
  await p.click('#lang');
  say('language changed', await p.evaluate(l => document.documentElement.lang !== l, o.lang));
  await p.click('#home');
  await p.waitForURL(/game-bocil\/$/);
  say('home', await p.isVisible('a[href="jet-bocil/"]'));
  await finish();
}

(async () => {
  const srv = await serve(path.join(__dirname, '..'));
  const browser = await chromium.launch();
  const SIZES = [{ lang: 'id', w: 390, h: 844, speed: 0 }, { lang: 'en', w: 320, h: 568, speed: 0 }, { lang: 'id', w: 820, h: 1180, speed: 1 }, { lang: 'en', w: 1280, h: 800, speed: 1 }];
  // Ukuran layarnya bergeser di setiap dunia, jadi setiap raja dilawan di layar yang berbeda.
  const jobs = [
    ...Array.from({ length: 20 }, (_, i) => () => play(browser, srv, { ...SIZES[i % 4], n: i + 1 })).reverse(),
    () => menus(browser, srv, { lang: 'id', w: 390, h: 844 }), () => menus(browser, srv, { lang: 'en', w: 320, h: 568 }), () => menus(browser, srv, { lang: 'id', w: 1280, h: 800 }),
  ];
  await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.shift()(); }));
  await browser.close();
  srv.close();
  console.log('gambar di', S);
})().catch(e => { console.log('FAILED', e.message.slice(0, 400)); process.exit(1); });
