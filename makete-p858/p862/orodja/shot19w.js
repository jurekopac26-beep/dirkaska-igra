const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const [n,h] of [['0','#p0'],['30','#p30']]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+h);await p.waitForTimeout(700);
const y=await p.evaluate(()=>{const c=document.querySelector('.card[data-i="3"]');const r=c.getBoundingClientRect();return r.top+scrollY-260});
await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(150);await p.screenshot({path:`meni-v19-world-${n}-390x845.png`});
console.log(n,await p.evaluate(()=>document.getElementById('stars2').textContent+' | '+document.querySelector('.es').textContent));
const i=await p.evaluate(()=>[...document.querySelectorAll('.card')].findIndex(x=>x.innerText.includes('World Cup')));
await p.evaluate(()=>{document.querySelector('.card[data-i="3"]').click()});await p.waitForTimeout(400);
await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:`meni-v19-world-podrobnosti-${n}-390x845.png`});await p.close()}
console.log(JSON.stringify(err));await b.close()})();
