// v19s: brez izbire težavnosti; okna pokalov (Pokal) do dna + posamična dirka
const {chromium}=require('playwright');const D='file://'+__dirname+'/';
(async()=>{const b=await chromium.launch();const err=[];const N=['asia','america','europe','world','electric'];
 for(let i=0;i<5;i++){const q=await b.newPage({viewport:{width:390,height:845}});q.on('pageerror',e=>err.push(e.message));await q.goto(D+'index.html#p30d'+i);await q.waitForTimeout(1000);
  await q.screenshot({path:`meni-v19s-pokal-${N[i]}-30-390x845.png`});
  await q.evaluate(()=>document.querySelector('.go').scrollIntoView({block:'end'}));await q.waitForTimeout(250);await q.screenshot({path:`meni-v19s-pokal-${N[i]}-dno-30-390x845.png`});
  console.log(N[i],await q.evaluate(()=>{const m=document.querySelector('.im img');return m?m.getAttribute('src')+' '+m.naturalWidth:'svg'}));await q.close()}
 const q=await b.newPage({viewport:{width:390,height:845}});q.on('pageerror',e=>err.push(e.message));await q.goto(D+'index.html#p30');await q.waitForTimeout(1000);
 const n=await q.evaluate(()=>{const c=[...document.querySelectorAll('[data-i]')];return c.length});console.log('kartic',n);
 console.log('ERR',err);await b.close()})();
