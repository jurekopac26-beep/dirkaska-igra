// v19n: slike kartic iz pogona igre — glava, kartice, primerjava prej/potem (Batangas), 390×845, 30 %
const {chromium}=require('playwright');const D='file://'+__dirname+'/';
(async()=>{const b=await chromium.launch();const err=[];
 const pg=async(f,h)=>{const q=await b.newPage({viewport:{width:390,height:845},deviceScaleFactor:2});q.on('pageerror',e=>err.push(e.message));await q.goto(D+f+h);await q.waitForTimeout(1200);return q};
 let q=await pg('index.html','#p30');await q.screenshot({path:'meni-v19n-glava-30-390x845.png'});
 await q.evaluate(()=>{const c=document.querySelectorAll('.card')[2];c&&c.scrollIntoView({block:'start'})});await q.waitForTimeout(500);await q.screenshot({path:'meni-v19n-pokali-30-390x845.png'});await q.close();
 q=await pg('index.html','#p30d0');const n=await q.$$eval('.card.tc',a=>a.length);console.log('tc kartic asia',n);
 await q.evaluate(()=>{const c=document.querySelector('.card.tc');c&&c.scrollIntoView({block:'start'});const s=c&&c.parentElement;});await q.waitForTimeout(500);await q.screenshot({path:'meni-v19n-asia-kartice-30-390x845.png'});
 await q.close();
 for(const [f,o] of [['index.html','potem'],['index-v19l.html','prej']]){q=await pg(f,'#p30');const L=q.locator('.card.tc[data-t="batangas"]:visible').first();await L.scrollIntoViewIfNeeded();await q.waitForTimeout(400);await L.screenshot({path:'v19n/'+o+'.png'});await q.close()}
 q=await pg('index.html','#p30');await q.close();
 console.log(JSON.stringify(err));await b.close()})();
