const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='file://'+process.cwd()+'/index.html';const err=[];const out={};
// 1) Nadaljuj kariero: prej/potem, brez localStorage (kot v artifactu)
{const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push('kar: '+e.message));
await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})});
await p.goto(U);await p.waitForTimeout(700);await p.evaluate(()=>window.scrollTo(0,1400));await p.waitForTimeout(100);
await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:'meni-v19-kariera-prej-390x845.png'});
await p.evaluate(()=>window.scrollTo(0,1400));await p.evaluate(()=>document.getElementById('kar').click());await p.waitForTimeout(500);
out.y=await p.evaluate(()=>scrollY);out.btn=await p.evaluate(()=>document.getElementById('kar').textContent);out.stars=await p.evaluate(()=>document.getElementById('stars2').textContent);
out.played=await p.evaluate(()=>document.querySelectorAll('.tc .best').length);
await p.screenshot({path:'meni-v19-kariera-potem-390x845.png'});
await p.evaluate(()=>window.scrollTo(0,700));await p.waitForTimeout(100);await p.screenshot({path:'meni-v19-kariera-potem2-390x845.png'});
await p.evaluate(()=>document.querySelector('.card[data-i="0"]').click());await p.waitForTimeout(300);await p.screenshot({path:'meni-v19-kariera-asia-390x845.png'});
await p.keyboard.press('Escape');await p.evaluate(()=>document.getElementById('kar').click());await p.waitForTimeout(300);
out.back=await p.evaluate(()=>[document.getElementById('kar').textContent,document.getElementById('stars2').textContent,document.querySelectorAll('.tc .best').length,scrollY]);
await p.close()}
// 2) zavihka pokala 0 % in 30 %
for(const [n,h] of [['0','#d0'],['30','#p30d0'],['america-30','#p30d1'],['world-30','#p30d3']]){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(n+': '+e.message));
await p.goto(U+h);await p.waitForTimeout(700);await p.screenshot({path:`meni-v19-zavihek-info-${n}-390x845.png`});
await p.evaluate(()=>document.querySelector('.tab[data-tab="1"]').click());await p.waitForTimeout(200);await p.screenshot({path:`meni-v19-zavihek-proge-${n}-390x845.png`});await p.close()}
console.log(JSON.stringify({err,out}));await b.close()})()
