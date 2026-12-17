const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const [n,h,y] of [['seznam','#p30ik1',420],['seznam-2','#p30ik1',1000],['podrobnosti','#p30d0',0],['podrobnosti-america','#p30d1',0]]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+h);await p.waitForTimeout(700);await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(150);await p.screenshot({path:`meni-v19-nadaljuj-${n}-390x845.png`});
console.log(n,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.open.st2,.go')].map(x=>x.innerText.replace(/\s+/g,' ').trim()).filter(t=>!/km$/.test(t)||/NADALJUJ|ZNOVA/.test(t)).slice(0,6))));await p.close()}
console.log(JSON.stringify(err));await b.close()})();
