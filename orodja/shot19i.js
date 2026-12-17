const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const n of ['0','30']){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+'#p'+n);await p.waitForTimeout(800);
console.log(n,await p.evaluate(()=>document.getElementById('stars2').textContent+' | odklenjenih '+document.querySelectorAll('.tc:not(.lkd)').length+'/'+document.querySelectorAll('.tc').length+' | '+[...document.querySelectorAll('.tc')].map(x=>x.dataset.need).join(',')));
await p.screenshot({path:`meni-v19-odklep-${n}-cela.png`,fullPage:true});
const y=await p.evaluate(()=>{const c=document.querySelector('.tc.lkd');return c.getBoundingClientRect().top+scrollY-480});
await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(150);await p.screenshot({path:`meni-v19-odklep-meja-${n}-390x845.png`});
const yw=await p.evaluate(()=>document.querySelector('.card[data-i="3"]').getBoundingClientRect().top+scrollY-300);
await p.evaluate(y=>window.scrollTo(0,y),yw);await p.waitForTimeout(150);await p.screenshot({path:`meni-v19-world-${n}-390x845.png`});
await p.evaluate(()=>document.querySelector('.card[data-i="3"]').click());await p.waitForTimeout(400);await p.evaluate(()=>window.scrollTo(0,0));
await p.screenshot({path:`meni-v19-world-podrobnosti-${n}-390x845.png`});await p.close()}
console.log(JSON.stringify(err));await b.close()})();
