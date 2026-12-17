const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='file://'+process.cwd()+'/index.html';const err=[];
const J=[['v18-glava','',null],['v18-vrh','','#list'],['v18-sredina','','mid'],['v18-pikes','','[data-t="pikes"]'],['v18-dno-world','','#world'],
 ['v18-p30-glava','#p30',null],['v18-p30-sredina','#p30','mid'],['v18-p30-dno-world','#p30','#world']];
for(const [n,h,sel] of J){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));await p.goto(U+h);await p.waitForTimeout(800);
await p.evaluate(sel=>{if(!sel)return;if(sel==='mid'){document.querySelector('[data-i="2"]').scrollIntoView({block:'center'});return}
 const c=document.querySelector(sel);c.scrollIntoView({block:sel==='#world'?'end':'start'});if(sel==='#list')window.scrollBy(0,-14);else if(sel!=='#world')window.scrollBy(0,-70);else window.scrollBy(0,40)},sel);await p.waitForTimeout(300);
await p.screenshot({path:`meni-${n}-390x845.png`});await p.close()}
console.log(JSON.stringify(err));await b.close()})()
