// v19k: samo dirkališča v CIRCUIT — glava, seznam (0 % in 30 %), Asia in World podrobnosti + zavihek Proge
const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const n of ['0','30']){const p=await b.newPage({viewport:{width:390,height:845}});p.on('pageerror',e=>err.push(e.message));
 await p.goto(U+'#p'+n);await p.waitForTimeout(900);
 await p.screenshot({path:`meni-v19k-glava-${n}-390x845.png`});
 await p.screenshot({path:`meni-v19k-seznam-${n}-cela.png`,fullPage:true});
 console.log(n,await p.evaluate(()=>[document.getElementById('stars2').textContent,document.querySelector('.es').textContent,document.querySelectorAll('.tc').length,document.querySelectorAll('.tc.lkd').length,[...document.querySelectorAll('.tc.lkd')].map(e=>e.dataset.need).slice(0,3).join(',')]));
 for(const [c,i] of [['asia',0],['world',3]]){const q=await b.newPage({viewport:{width:390,height:845}});q.on('pageerror',e=>err.push(e.message));
  await q.goto(U+'#p'+n+'d'+i);await q.waitForTimeout(900);await q.screenshot({path:`meni-v19k-${c}-podrobnosti-${n}-390x845.png`});
  await q.evaluate(()=>document.querySelector('.tab[data-tab="1"]').click());await q.waitForTimeout(400);
  const ex=await q.evaluate(()=>{let m=0;document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+5)m=Math.max(m,e.scrollHeight-e.clientHeight)});return m});
  await q.setViewportSize({width:390,height:845+ex});await q.waitForTimeout(300);
  await q.screenshot({path:`meni-v19k-${c}-proge-${n}-cela.png`});await q.close()}
 await p.close()}
console.log(JSON.stringify(err));await b.close()})();
