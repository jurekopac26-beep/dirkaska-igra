const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const [n,h,y,tab] of [['seznam-30','#p30',420],['seznam-0','#p0',420],['podrobnosti-30','#p30d0',0],['proge-30','#p30d0',0,1]]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+h);await p.waitForTimeout(700);if(tab)await p.evaluate(()=>document.querySelector('.tab[data-tab="1"]').click());await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(150);await p.screenshot({path:`meni-v19-ikonaB-${n}-390x845.png`});await p.close()}
console.log(JSON.stringify(err));await b.close()})();
