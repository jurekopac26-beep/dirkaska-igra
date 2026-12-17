// v19q: primerjava oken pokalov (zavihek Pokal) – slogi in posnetki
const {chromium}=require('playwright');const D='file://'+__dirname+'/';const V=process.env.V||'v19q';
(async()=>{const b=await chromium.launch();const err=[];const N=['asia','america','europe','world','electric'];const out={};
 for(let i=0;i<5;i++){const q=await b.newPage({viewport:{width:390,height:845},deviceScaleFactor:+(process.env.S||1)});q.on('pageerror',e=>err.push(e.message));await q.goto(D+'index.html#p30d'+i);await q.waitForTimeout(1000);
  out[N[i]]=await q.evaluate(()=>{const g=(s,p)=>{const el=document.querySelector(s);if(!el)return '∅';const c=getComputedStyle(el);return p.map(k=>c[k]).join(' / ')};
   return {pn:document.querySelector('.pn').getAttribute('style'),art:document.querySelector('.art').className,
    tabs:g('.tab.on',['color','backgroundColor','borderBottomColor']),tab2:g('.tab:not(.on)',['color','backgroundColor']),go:g('.go',['color','backgroundColor','backgroundImage']),
    nm:g('.nm',['color','fontSize']),meta:g('.meta',['color']),ln:g('.ln',['backgroundColor','backgroundImage']),cls:g('.cls',['color','backgroundColor','borderColor']),
    dsg:g('.dsg .on',['color','backgroundColor']),badge:g('.badge',['color','backgroundColor']),struct:[...document.querySelector('.pn').querySelectorAll('*')].filter(x=>x.className&&typeof x.className==='string').map(x=>x.className.split(' ')[0]).filter((v,i,a)=>a.indexOf(v)===i).join(',')}});
  await q.screenshot({path:`meni-${V}-pokal-${N[i]}-30-390x845.png`});await q.close()}
 const k=Object.keys(out.asia);for(const f of k){const vals=N.map(n=>out[n][f]);if(new Set(vals).size>1){console.log('RAZLIKA',f);N.forEach(n=>console.log('  ',n,String(out[n][f]).slice(0,300)))}}
 console.log('ERR',err);await b.close()})();
