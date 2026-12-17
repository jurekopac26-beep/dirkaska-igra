const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='file://'+process.cwd()+'/index.html';const err=[];
for(const k of [1,2,3]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(k+': '+e.message));
await p.goto(U+'#p30ik'+k);await p.waitForTimeout(700);await p.evaluate(()=>window.scrollTo(0,420));await p.waitForTimeout(150);
await p.screenshot({path:`meni-v19-ikona-${k}-390x845.png`});
const el=await p.$('.tc .lap');await el.screenshot({path:`g/lap-${k}.png`,scale:'device'});await p.close()}
console.log(JSON.stringify(err));await b.close()})()
