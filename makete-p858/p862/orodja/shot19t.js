const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const [n,i] of [['asia',0],['world',3]]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+'#p30d'+i);await p.waitForTimeout(800);

await p.evaluate(()=>document.querySelector('.tab[data-tab="1"]').click());await p.waitForTimeout(500);
await p.evaluate(()=>window.scrollTo(0,0));
console.log(n,await p.evaluate(()=>[...document.querySelectorAll('.th img')].map(x=>x.getAttribute('src')).join(' ')));
await p.screenshot({path:`meni-v19-proge-${n}-390x845.png`});await p.screenshot({path:`meni-v19-proge-${n}-cela.png`,fullPage:true});await p.close()}
console.log(JSON.stringify(err));await b.close()})();
