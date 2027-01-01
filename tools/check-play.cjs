// Memainkan Ular Tangga sampai selesai di browser (ponsel: balapan, laptop: satu tim), sekitar satu menit.
// Jalankan: node tools/check-play.cjs [FOLDER_GAMBAR]. Perlu Playwright. Baris ERR, EXTERNAL, PRIZES, 4xx, atau "false" berarti ada masalah.
const { chromium } = require('playwright');
const { serve } = require('./serve.cjs');
const S = (process.argv[2] || require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'bocil-'))) + '/';
let U;

const init=s=>{const o=setTimeout;window.setTimeout=(f,ms,...a)=>o(f,ms/25,...a);window.__say=[];const D=AudioContext.prototype.decodeAudioData;const S=ArrayBuffer.prototype.slice;const at=new WeakMap();ArrayBuffer.prototype.slice=function(a,z){const r=S.call(this,a,z);at.set(r,a);return r};const name=new WeakMap();let idx={};if(location.pathname.includes('ular-tangga'))fetch('voice/id.json').then(r=>r.json()).then(j=>{for(const t in j)idx[j[t][0]]=t});BaseAudioContext.prototype.decodeAudioData=async function(b){const a=at.get(b);const r=await D.call(this,b);name.set(r,idx[a]);return r};const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...x){const n=name.get(this.buffer);if(n)window.__say.push(n);return st.apply(this,x)};const v=speechSynthesis;v.getVoices=()=>[{lang:'id-ID',name:'x'}];v.speak=u=>{__say.push(u.text);o(()=>u.onend&&u.onend(),5)};
 Object.defineProperty(SpeechSynthesisUtterance.prototype,'voice',{set(){},get(){return null}});
 if(!localStorage.seeded){localStorage.seeded=1;for(const k in s)localStorage['ular-tangga:'+k]=JSON.stringify(s[k])}};
const finish=async(p,ms=22000)=>{const end=Date.now()+ms;while(Date.now()<end){if(await p.$('#replay'))return true;await p.evaluate(()=>{const d=document.querySelector('#challenge');if(d.open){(d.querySelector('[data-judge="1"]:not(:disabled)')||(o=>o[Math.floor(Math.random()*o.length)])([...d.querySelectorAll('.opt:not(:disabled)')]))?.click();return}const r=document.querySelector('#roll:not(:disabled)'),q=document.querySelector('#pass');(q&&Math.random()<.4?q:r)?.click()});await p.waitForTimeout(15)}return false};
(async()=>{const srv=await serve(require('path').join(__dirname,'..'));U=srv.url+'ular-tangga/';const b=await chromium.launch();const open=async(w,h,s)=>{const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',w,e.message));p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url()));p.on('request',r=>!r.url().startsWith('http://localhost')&&!r.url().startsWith('data:')&&console.log('EXTERNAL',r.url()));await p.addInitScript(init,s);await p.goto(U);return p};
const R=p=>p.evaluate(()=>JSON.parse(localStorage['ular-tangga:records']));
await Promise.all([
(async()=>{const p=await open(390,844,{settings:{players:[{name:'Adik',token:'cat-face'},{name:'Ibu',token:'rabbit-face',adult:true}]}});
 await p.screenshot({path:S+'n-setup.png',fullPage:true});await p.click('#start');console.log('race1',await finish(p));await p.screenshot({path:S+'n-win.png',fullPage:true});
 await new Promise(r=>setTimeout(r,9000));const said=await p.evaluate(()=>__say);console.log(said.slice(-6));console.log('counted',said.filter(t=>/^(satu|dua|tiga|empat|lima|enam)$/.test(t)).length,'prize said',said.some(t=>/dapat stiker/.test(t)));
 await p.click('#replay');console.log('race2',await finish(p));const r=await R(p);console.log(Object.entries(r.players).map(([k,v])=>[k,v.name,v.games,v.wins,Object.keys(v.stickers).length,Object.keys(v.skills).length].join('/')),r.history.length);
 await p.click('[data-records=album]:not(.prize)');await p.screenshot({path:S+'n-album.png'});await p.click('[data-view=ranks]');await p.screenshot({path:S+'n-ranks.png'});await p.click('#close-records');
 await p.click('#lang');console.log(await p.innerText('.prize'));await p.click('#open-settings');await p.click('#open-report');await p.screenshot({path:S+'n-report.png'});
 console.log('ID words left',(await p.innerText('#records')).match(/\b(yang|dan|Belum|Tingkat|Hapus|jawaban)\b/g));await p.click('[data-forget]');console.log(await p.innerText('[data-forget]'));await p.click('[data-forget]');console.log('left',Object.keys((await R(p)).players));await p.click('#close-records');await p.click('#close-settings')})(),
(async()=>{const p=await open(1100,800,{settings:{lang:'en',mode:'team',size:8,players:[{name:'Kiddo',token:'cat-face'},{name:'Mom',token:'rabbit-face',adult:true},{name:'Budi',token:'frog'}]}});
 await p.click('#start');const seen=new Set;const end=Date.now()+3000;while(Date.now()<end&&!(await p.$('#replay'))){await finish(p,60);seen.add(await p.innerText('#panel h2'))}console.log([...seen]);await p.waitForTimeout(100);
 await p.reload();await p.screenshot({path:S+'n-team.png'});
 let wins=0,n=0;const stop=Date.now()+20000;while(Date.now()<stop){if(!await finish(p,15000))break;n++;const g=await p.evaluate(()=>JSON.parse(localStorage['ular-tangga:game']));wins+=g.winner===0;if(g.prizes.length!==2)console.log('PRIZES',g.prizes);await p.click('#replay')}
 console.log('team games',n,'won',wins,Object.values((await R(p)).players).map(v=>v.name+':'+v.teamWins+'/'+v.games));
 await p.click('#home').catch(()=>{});console.log('home',p.url())})()]);await b.close();srv.close();console.log('gambar di',S)})().catch(e=>{console.log('FAILED',e.message.slice(0,400));process.exit(1)})
