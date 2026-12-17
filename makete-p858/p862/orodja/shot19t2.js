const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const [n,i] of [['asia',0],['world',3]]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+'#p30d'+i);await p.waitForTimeout(800);
await p.evaluate(()=>document.querySelector('.tab[data-tab="1"]').click());await p.waitForTimeout(500);
const ex=await p.evaluate(()=>{let m=0;document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+5)m=Math.max(m,e.scrollHeight-e.clientHeight)});return m});
await p.setViewportSize({width:390,height:845+ex});await p.waitForTimeout(400);
await p.screenshot({path:`meni-v19-proge-${n}-cela.png`});console.log(n,ex);await p.close()}
console.log(JSON.stringify(err));await b.close()})();
