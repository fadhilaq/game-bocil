// Memainkan semua 20 level Pupfight di browser, empat dunia bersamaan dengan ukuran layar dan bahasa berbeda. Setiap dunia dibagi dua: level 1 sampai 3, lalu 4 dan 5 beserta menu, bengkel dan berkas; sekitar satu menit.
// Jalankan: node tools/check-play-pupfight.cjs [FOLDER_GAMBAR]. Perlu Playwright. Baris ERR, EXTERNAL, 4xx, UNRECORDED, atau "false" berarti ada masalah.
const { chromium } = require('playwright');
const path = require('path');
const { serve } = require('./serve.cjs');
const S = (process.argv[2] || require('fs').mkdtempSync(path.join(require('os').tmpdir(), 'bocil-'))) + '/';

// Waktu dipercepat: dunia dihitung beberapa kali untuk setiap layar, tetapi hanya digambar sekali.
// Suara perangkat dicatat; semestinya tidak pernah dipakai.
const init = ([settings, done, fast]) => {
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
  if (!localStorage['pupfight:settings']) {
    localStorage['pupfight:settings'] = JSON.stringify(settings);
    localStorage['pupfight:progress'] = JSON.stringify({ stars: 0, flights: 0, done });
  }
};

const look = () => ({ quiz: document.querySelector('#challenge').open, won: Boolean(document.querySelector('.spelled')), said: document.querySelector('#status').textContent, got: parseInt(document.querySelector('#count').textContent, 10), ready: document.querySelectorAll('#powers .ready').length });
const answer = () => { const o = [...document.querySelectorAll('.opt:not(:disabled)')]; o[Math.floor(Math.random() * o.length)]?.click(); };

async function play(browser, srv, { place, lang, w, h, speed, first, last: until }) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  const p = await context.newPage();
  const say = (...x) => console.log(`dunia ${place}`, lang, ...x);
  p.on('pageerror', e => say('ERR', e.message));
  p.on('response', r => r.status() >= 400 && say(r.status(), r.url()));
  p.on('request', r => !/^(http:\/\/localhost|data:)/.test(r.url()) && say('EXTERNAL', r.url()));
  const done = {};
  for (let n = 1; n < first; n++) done[`${place}-${n}`] = 1;
  for (let d = 1; d < place; d++) for (let n = 1; n <= 5; n++) done[`${d}-${n}`] = 1;
  await p.addInitScript(init, [{ lang, speed, level: speed }, done, 20]);
  await p.goto(`${srv.url}pupfight/`);
  await p.waitForSelector('#brief');
  await p.waitForTimeout(500);
  say('next level open, later ones closed', await p.$$eval('.levels .closed', x => x.length) === (first === 1 ? 4 : 1));
  await p.click('.levels button:last-child');
  say('closed level stays closed', /terkunci|locked/.test(await p.innerText('#status')) && await p.isVisible('#brief'));
  await p.click('#brief');

  let questions = 0;
  let used = 0;
  for (let n = first; n <= until; n++) {
    await p.waitForSelector('#start');
    if (n === 3) await p.screenshot({ path: `${S}${place}-brief.png` });
    await p.click('#start');
    const box = await p.locator('#sky').boundingBox();
    const end = Date.now() + 60000;
    let won = false;
    let shot = false;
    let open = false;
    for (let i = 0; Date.now() < end && !won; i++) {
      const at = await p.evaluate(look);
      won = at.won;
      const ready = n === 5 ? /raksasa!$|giant \w+( balloon)?!$/.test(at.said) : at.got >= 2;
      if (ready && !at.quiz && !won && !shot) { shot = true; await p.waitForTimeout(n === 5 ? 120 : 10); await p.screenshot({ path: `${S}${place}-${n}.png` }); }
      if (at.quiz) {
        if (!open) { questions += 1; if (questions === 1) await p.screenshot({ path: `${S}${place}-quiz.png` }); }
        await p.evaluate(answer);
        await p.waitForTimeout(40);
      } else if (!won) {
        await p.mouse.move(box.x + box.width * (0.5 + 0.42 * Math.sin(i / 8)), box.y + box.height * (0.72 + 0.1 * Math.sin(i / 11)));
        // Hadiah disimpan untuk dipakai lewat tombolnya.
        if (at.ready && i % 9 === 0) used += await p.evaluate(() => { const b = document.querySelector('#powers .ready'); b?.click(); return b ? 1 : 0; });
        await p.waitForTimeout(12);
      }
      open = at.quiz;
    }
    say(`${place}-${n}`, won);
    if (!won) return;
    if (await p.$$eval('#word i', x => !x.length || x.some(i => !i.className))) say('word not finished false');
    if (n === 1) { await p.waitForTimeout(1500); await p.screenshot({ path: `${S}${place}-won.png` }); }
    if (n < until) await p.click('#next');
  }
  if (until < 5) return context.close();
  const last = place === 4;
  say('next world offered', Boolean(await p.$('#next')) !== last);
  await p.click('#map');
  const saved = await p.evaluate(() => JSON.parse(localStorage['pupfight:progress']));
  say('saved', Object.keys(saved.done).length === place * 5 && saved.flights === until - first + 1 && saved.stars > 50, `${saved.stars} bintang, ${questions} soal, ${used} hadiah dipakai`);
  await p.screenshot({ path: `${S}${place}-map.png` });
  await p.reload();
  await p.waitForSelector('.total');
  say('kept after reload', (await p.innerText('.total')).includes(`${saved.stars}`) && (last || await p.$eval('.levels [aria-pressed=true]', x => x.innerText.trim()) === `${place + 1}-1`));

  // Bengkel: barang mahal hanya bisa dicoba; barang yang dibeli tetap ada setelah dibuka lagi.
  const store = () => p.evaluate(() => JSON.parse(localStorage['pupfight:progress']));
  await p.evaluate(() => { const o = JSON.parse(localStorage['pupfight:progress']); o.stars = 65; o.bag = { shield: 1 }; localStorage['pupfight:progress'] = JSON.stringify(o); });
  await p.reload();
  await p.click('#shop');
  await p.click('[data-shelf="engine"]');
  await p.click('[data-item="trail"]');
  await p.click('#buy');
  say('too expensive is refused', (await store()).owned.length === 0 && /belum cukup|Not enough/.test(await p.innerText('#status')));
  await p.click('[data-shelf="wings"]');
  await p.click('[data-item="triangle"]');
  await p.click('#buy');
  await p.click('[data-shelf="paint"]');
  await p.click('[data-item="blue"]');
  await p.click('#buy');
  await p.click('[data-shelf="goggles"]');
  await p.click('[data-item="heart"]');
  await p.screenshot({ path: `${S}${place}-shop.png` });
  await p.click('#map');
  const after = await store();
  say('bought', after.stars === 65 && after.spent === 40 && after.look.wings === 'triangle' && after.look.paint === 'blue' && after.look.goggles === 'pilot');
  await p.reload();
  await p.waitForSelector('.total');
  say('looks kept', (await p.innerText('.total')).includes('25') && (await store()).look.wings === 'triangle');

  // Kemajuan disimpan ke berkas, data browser dihapus, lalu berkasnya dibuka lagi.
  await p.click('#open-settings');
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#save-file')]);
  const file = `${S}${place}-${download.suggestedFilename()}`;
  await download.saveAs(file);
  await p.evaluate(() => { localStorage.removeItem('pupfight:progress'); });
  await p.reload();
  await p.waitForSelector('.total');
  say('empty after clearing', (await p.innerText('.total')).trim().endsWith('0') && !(await p.$('.finished')));
  await p.click('#open-settings');
  await p.setInputFiles('#open-file', { name: 'salah.save', mimeType: 'text/plain', buffer: Buffer.from('bukan simpanan') });
  await p.waitForSelector('#file-note .note');
  await p.setInputFiles('#open-file', file);
  await p.waitForSelector('#use-file');
  await p.waitForTimeout(100);
  await p.screenshot({ path: `${S}${place}-file.png` });
  await p.click('#use-file');
  const loaded = await store();
  say('progress back from the file', JSON.stringify(Object.entries(loaded).sort()) === JSON.stringify(Object.entries(after).sort()), download.suggestedFilename());
  await p.click('#close-settings');

  // Jeda: bisa dilanjutkan atau diakhiri.
  await p.click('#brief');
  await p.click('#start');
  const shield = await p.locator('[data-power="shield"]').boundingBox();
  await p.mouse.click(shield.x + shield.width / 2, shield.y + shield.height / 2);
  await p.waitForTimeout(100);
  say('power-up used by pressing its button', /active/.test(await p.getAttribute('[data-power="shield"]', 'class')) && (await store()).bag.shield === 0);
  await p.click('#pause');
  await p.click('#resume');
  say('resumed', await p.isVisible('#pause') && !(await p.isVisible('#resume')));
  await p.click('#pause');
  await p.click('#map');

  // Setelan: jenis soal terakhir tidak bisa dimatikan, dan semua level bisa dibuka.
  await p.click('#lang');
  await p.click('#open-settings');
  for (const box of await p.$$('.switch[data-topic]')) await box.click();
  say('one topic stays on', await p.$$eval('.switch[data-topic]:checked', x => x.length) === 1 && await p.innerText('#topic-note') !== '');
  await p.click('#open-all');
  await p.click('#close-settings');
  await p.click('[data-world="3"]');
  say('all levels open', await p.$$eval('.levels .closed', x => x.length) === 0);
  const device = await p.evaluate(() => window.__device);
  if (device.length) say('UNRECORDED', device);
  await p.reload();
  await p.waitForSelector('#brief');
  say('settings kept', await p.evaluate(l => document.documentElement.lang !== l && JSON.parse(localStorage['pupfight:settings']).openAll, lang));
  await p.click('#home');
  await p.waitForURL(/game-bocil\/$/);
  say('home', true);
  await context.close();
}

(async () => {
  const srv = await serve(path.join(__dirname, '..'));
  const browser = await chromium.launch();
  await Promise.all([
    { place: 1, lang: 'id', w: 390, h: 844, speed: 0 }, { place: 2, lang: 'en', w: 320, h: 568, speed: 0 },
    { place: 3, lang: 'id', w: 820, h: 1180, speed: 1 }, { place: 4, lang: 'en', w: 1280, h: 800, speed: 1 },
  ].flatMap(o => [{ ...o, first: 1, last: 3 }, { ...o, first: 4, last: 5 }]).map(o => play(browser, srv, o)));
  await browser.close();
  srv.close();
  console.log('gambar di', S);
})().catch(e => { console.log('FAILED', e.message.slice(0, 400)); process.exit(1); });
