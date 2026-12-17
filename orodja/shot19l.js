// v19l: dirke v pokalih 7–10 min — zavihek Proge (Asia, Europe, World), cel zaslon, 30 %
const {chromium}=require('playwright');const U='file://'+__dirname+'/index.html';
(async()=>{const b=await chromium.launch();const err=[];
for(const [c,i] of [['asia',0],['europe',2],['world',3],['america',1],['electric',4]]){const q=await b.newPage({viewport:{width:390,height:845}});q.on('pageerror',e=>err.push(e.message));
 await q.goto(U+'#p30d'+i);await q.waitForTimeout(900);
 await q.evaluate(()=>document.querySelector('.tab[data-tab="1"]').click());await q.waitForTimeout(400);
 const ex=await q.evaluate(()=>{let m=0;document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+5)m=Math.max(m,e.scrollHeight-e.clientHeight)});return m});
 await q.setViewportSize({width:390,height:845+ex});await q.waitForTimeout(300);
 if(['asia','europe','world'].includes(c))await q.screenshot({path:`meni-v19l-${c}-proge-30-cela.png`});
 console.log(c,await q.evaluate(()=>[...document.querySelectorAll('#sheet li')].map(l=>l.innerText.replace(/\s+/g,' ').replace(/^.*?([A-ZČŠŽ])/,'$1').slice(0,90)).join('\n  ')));await q.close()}
console.log(JSON.stringify(err));await b.close()})();
