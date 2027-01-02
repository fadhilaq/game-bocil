// Memeriksa situs yang sudah tayang: semua berkas sama dengan sw.js di sini, lalu bisa dibuka tanpa internet.
// Jalankan setelah push ke main: node tools/check-live.mjs. Perlu curl dan Playwright. GitHub Pages butuh sekitar satu menit.
import {createRequire} from 'module';
import {readFileSync} from 'fs';import {createHash} from 'crypto';import {execFile} from 'child_process';
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');const F={...JSON.parse(sw.match(/^const FILES = (.*);$/m)[1]),'sw.js':'sha256-'+createHash('sha256').update(sw).digest('base64')};
const get=u=>new Promise(r=>execFile('curl',['-s',u],{encoding:'buffer',maxBuffer:1e7},(e,o)=>r(o)));
for(let i=0;i<12;i++){const bad=(await Promise.all(Object.entries(F).map(async([p,h])=>'sha256-'+createHash('sha256').update(await get(`https://fadhilaq.github.io/game-bocil/${p}?c=${Date.now()}`)).digest('base64')===h?null:p))).filter(Boolean);
console.log(bad.length?'waiting: '+bad.length:'ALL '+Object.keys(F).length+' LIVE');if(!bad.length)break;if(i===11){console.log(bad.join('\n'));process.exit(1)}await new Promise(r=>setTimeout(r,10000))}
const {chromium}=createRequire(import.meta.url)('playwright');(async()=>{const b=await chromium.launch();
await Promise.all([['game first',['ular-tangga/','','pupfight/','jet-bocil/','ular-tangga/','']],['hub first',['','ular-tangga/','pupfight/','jet-bocil/','']]].map(async([n,seq])=>{const c=await b.newContext();const p=await c.newPage();const U='https://fadhilaq.github.io/game-bocil/';const out=[];
c.on('serviceworker',w=>w.on('console',m=>out.push('SW '+m.text())));
const t=Date.now();await p.goto(U+seq[0],{timeout:20000});let st;for(let i=0;i<60;i++){st=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();const k=await caches.keys();return {inst:r?.installing?.state,act:r?.active?.state,n:k.length?(await(await caches.open(k[0])).keys()).length:0}});if(st.act==='activated')break;await p.waitForTimeout(500)}
out.push(JSON.stringify(st)+' after '+((Date.now()-t)/1000).toFixed(1)+'s');
await c.setOffline(true);for(const s of seq.slice(1)){try{const r=await p.goto(U+s,{timeout:8000});out.push((s||'hub')+' ok fromSW='+r.fromServiceWorker())}catch(e){out.push((s||'hub')+' '+e.message.split('\n')[0].slice(0,70))}if(s)out.push('start '+await p.waitForSelector(s==='ular-tangga/'?'#start':'#brief',{timeout:5000}).then(()=>true,()=>false))}
console.log(n,out);await c.close()}));await b.close()})()
