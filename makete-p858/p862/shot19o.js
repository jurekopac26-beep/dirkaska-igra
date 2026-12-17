// v19o: seznam 30 % (cel), Europe Proge (cel), podrobnosti pokala s težavnostjo
const {chromium}=require('playwright');const D='file://'+__dirname+'/';
(async()=>{const b=await chromium.launch();const err=[];const S=+(process.env.S||1);
 const pg=async(f,h)=>{const q=await b.newPage({viewport:{width:390,height:845},deviceScaleFactor:S});q.on('pageerror',e=>err.push(e.message));await q.goto(D+f+h);await q.waitForTimeout(1200);return q};
 let q=await pg('index.html','#p30');await q.screenshot({path:'meni-v19o-seznam-30-390-cel.png',fullPage:true});
 const info=await q.evaluate(()=>[...document.querySelectorAll('.card.tc')].map(c=>c.dataset.t+':'+c.querySelector('.lap').textContent.trim()+':'+(c.querySelector('.km')||{textContent:c.querySelector('.tmin').textContent}).textContent).join(' | ')+' || '+document.querySelector('.es').textContent+' '+document.getElementById('stars2').textContent);console.log(info);await q.close();
 q=await pg('index.html','#p30d2');await q.screenshot({path:'meni-v19o-europe-pokal-30-390x845.png'});
 const sh=q.locator('.pn');await q.click('[data-tab="1"]');await q.waitForTimeout(300);
 await q.evaluate(()=>{const p=document.querySelector('.pn');p.style.maxHeight='none';p.style.height='auto';p.style.overflow='visible';const s=document.getElementById('sheet');s.style.position='absolute';s.style.overflow='visible';s.style.height='auto'});
 await sh.screenshot({path:'meni-v19o-europe-proge-30-390-cel.png'});
 console.log(await q.evaluate(()=>[...document.querySelectorAll('#rows li')].map(l=>l.querySelector('.tn span').textContent+' '+l.querySelector('.tl').textContent+' '+l.querySelector('.bx').textContent+' '+l.querySelector('.kt').textContent+' '+l.querySelector('.rs .mn').textContent).join('\n')));
 console.log(await q.evaluate(()=>document.querySelector('.meta').textContent));await q.close();
 for(const [i,n] of [[0,'asia'],[3,'world']]){q=await pg('index.html','#p30d'+i);await q.evaluate(()=>{document.querySelector('.go').scrollIntoView({block:'end'})});await q.waitForTimeout(300);await q.screenshot({path:`meni-v19o-tezavnost-${n}-30-390x845.png`});await q.close()}
 q=await pg('index.html','#p30d2');await q.click('[data-dif="2"]');await q.evaluate(()=>{document.querySelector('.go').scrollIntoView({block:'end'})});await q.waitForTimeout(300);await q.screenshot({path:'meni-v19o-tezavnost-europe-tezka-30-390x845.png'});await q.close();
 q=await pg('index.html','#p30');await q.screenshot({path:'meni-v19o-glava-30-390x845.png'});console.log('CHIP',await q.evaluate(()=>document.getElementById('kar').textContent+' | '+document.querySelector('.es').textContent));
 await q.click('#hb');await q.waitForTimeout(600);await q.screenshot({path:'meni-v19o-nazaj-atlas-390x845.png'});await q.click('.atl .hs');await q.waitForTimeout(200);console.log('ATL zaprt',await q.evaluate(()=>document.querySelector('.atl').hidden));await q.close();
 q=await pg('index.html','#p30d2');await q.click('#bk2');await q.waitForTimeout(600);console.log('POKAL->ATL',await q.evaluate(()=>!document.querySelector('.atl').hidden&&document.getElementById('sheet').hidden));await q.close();
 console.log('ERR',err);await b.close()})();
