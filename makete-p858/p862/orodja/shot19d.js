const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='file://'+process.cwd()+'/index.html';const err=[];
const J=[['v19-asia-0','#d0'],['v19-asia-30','#p30d0'],['v19-america-30','#p30d1'],['v19-world-30','#p30d3'],['v19-glava','']];
for(const [n,h] of J){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));await p.goto(U+h);await p.waitForTimeout(800);
await p.screenshot({path:`meni-${n}-390x845.png`});
if(h){await p.evaluate(()=>{const r=document.getElementById('rows');const li=r.querySelector('.nx')||r.children[2];r.scrollTop=Math.max(0,li.offsetTop-r.offsetTop-(r.querySelector('.nx')?r.children[0].offsetHeight*2:0))});await p.waitForTimeout(200);
await p.screenshot({path:`meni-${n}-vrstice-390x845.png`})}
await p.close()}
console.log(JSON.stringify(err));await b.close()})()
