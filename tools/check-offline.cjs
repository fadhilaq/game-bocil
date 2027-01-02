// Menguji pemakaian tanpa internet dan pembaruan versi, dengan salinan sementara dari situs ini.
// Jalankan: node tools/check-offline.cjs. Perlu Playwright. Berkas proyek tidak diubah.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { serve } = require('./serve.cjs');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'bocil-')) + '/';
fs.cpSync(path.join(__dirname, '..'), D, { recursive: true, filter: f => !/[\\/](\.git|node_modules)$/.test(f) });
process.on('exit', () => fs.rmSync(D, { recursive: true, force: true }));
(async()=>{const srv=await serve(D);
const U=srv.url+'ular-tangga/?sw';const b=await chromium.launch();const c=await b.newContext();const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
const ready=async()=>{for(let i=0;i<40;i++){if(await p.evaluate(async()=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'))return;await p.waitForTimeout(200)}throw new Error('never activated')};
const title=()=>p.textContent('#title');
await p.goto(U);await ready();await p.evaluate(()=>localStorage['ular-tangga:records']=JSON.stringify({players:{x:{name:'X'}},history:[]}));
srv.up=false;await p.goto(U);console.log('offline game:',await title(),await p.isVisible('#start'));await p.goto(srv.url+'?sw');console.log('offline hub:',await p.title(),'logo',await p.$eval('h1 img',i=>i.decode().then(()=>i.naturalWidth)),'font',await p.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('700 20px "Baloo 2"')}));for(const g of ['pupfight','jet-bocil']){await p.goto(srv.url+g+'/?sw');await p.waitForSelector('#brief');console.log('offline '+g+':',await p.title())}srv.up=true;
const T=D+'ular-tangga/js/text.js';const orig=fs.readFileSync(T,'utf8');const build=()=>execFileSync('node',[D+'tools/build-sw.mjs']);
const v=n=>orig.replace(/title: '[^']*'/,`title: 'Versi ${n}'`);
// half-finished publish: new sw.js, old file
fs.writeFileSync(T,v(2));build();fs.writeFileSync(T,orig);
await p.goto(U);await p.waitForTimeout(1200);console.log('half publish:',await title(),'update button',await p.$$eval('#update',x=>x.length));await p.reload();await p.waitForTimeout(4000);/* pemeriksaan versi oleh browser baru jalan sekitar 2 detik setelah halaman dibuka */console.log(' reload:',await title());
// complete: button while open
fs.writeFileSync(T,v(2));await p.reload();await p.waitForSelector('#update',{timeout:8000});console.log('complete: still',await title(),'button:',await p.innerText('#update'));await p.click('#update');await p.waitForFunction(()=>document.querySelector('#title')?.textContent==='Versi 2',null,{timeout:8000});console.log('after button:',await title());
// ignored button -> next refresh
fs.writeFileSync(T,v(3));build();await p.reload();await p.waitForSelector('#update');await p.reload();await p.waitForFunction(()=>document.querySelector('#title')?.textContent==='Versi 3',null,{timeout:8000});console.log('ignored then refresh:',await title());
// mid-game no button
fs.writeFileSync(T,v(4));build();await p.click('#start');await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});await p.waitForTimeout(1200);console.log('mid-game button',await p.$$eval('#update',x=>x.length));
srv.up=false;await p.reload();await p.waitForFunction(()=>document.querySelector('#title')?.textContent==='Versi 4',null,{timeout:8000});await p.waitForSelector('#roll',{timeout:8000});console.log('offline after update:',await title(),'game kept',await p.isVisible('#roll'),'records',await p.evaluate(()=>localStorage['ular-tangga:records'].includes('"X"')),'caches',(await p.evaluate(()=>caches.keys())).length);
await b.close();srv.close();process.exit()})().catch(e=>{console.log('FAILED',e.message.slice(0,400));process.exit(1)})
