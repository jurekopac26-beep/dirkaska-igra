// v19m (maketa P862): slike kartic kariere iz pogona igre — avto od blizu (3/4 spredaj), proga v ozadju, 1200×675.
import fs from 'node:fs';import path from 'node:path';import url from 'node:url';
import { serve, launch } from '../tests/browser/lib.mjs';
const REPO=path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'..');
const OUT=process.env.OUT, W=+(process.env.W||1200), H=+(process.env.H||675);
const ids=process.argv[2].split(','), PROBE=process.argv.includes('--probe');
const srv=await serve(), browser=await launch();
for(const id of ids){const t0=Date.now();
 const ctx=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});const page=await ctx.newPage();
 page.on('pageerror',e=>console.log(id,'pageerror',e.message.slice(0,150)));
 const raw=JSON.stringify({track:id,sound:0,comm:0,codrv:0,quali:0,faults:0,hlv:0,damage:0,quality:'high',detail:'high',carDet:'high',shadows:1,weather:'dry',tod:'day',season:'summer',intro:2,music:0});
 await page.addInitScript((raw)=>{for(const k of ['tdgp-defaults-v2','tdgp-defaults-v3','tdgp-defaults-v4','tdgp-defaults-v5','tdgp-noadapt'])localStorage.setItem(k,'1');
  localStorage.setItem('tdgp-settings',raw);
  const SP=new Set(['HITROLET','KAZE OIL','GRIP+','KOLOTEK TYRES','KRESILO','RADIO JEZERO','BENCINKO','ŠUMKA COLA']);const ft=CanvasRenderingContext2D.prototype.fillText,st=CanvasRenderingContext2D.prototype.strokeText;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(SP.has(String(t).trim().toUpperCase()))return;return ft.call(this,t,...a)};CanvasRenderingContext2D.prototype.strokeText=function(t,...a){if(SP.has(String(t).trim().toUpperCase()))return;return st.call(this,t,...a)};localStorage.setItem('tdgp-menu','old');
  let vt=0,q=[];performance.now=()=>vt;window.requestAnimationFrame=(cb)=>{q.push(cb);return q.length};window.cancelAnimationFrame=()=>{};
  window.__step=(ms)=>{vt+=ms;const cbs=q;q=[];for(const cb of cbs){try{cb(vt)}catch(e){console.error(e)}}};window.__pump=setInterval(()=>window.__step(1000/60),16);},raw);
 try{
 await page.goto(srv.base+'/index.html',{timeout:180000});
 await page.waitForFunction((id)=>window.__game&&window.__game.demo&&window.__game.demo.track.def.id===id&&typeof Render!=='undefined'&&Render.world,id,{timeout:300000});
 await new Promise(r=>setTimeout(r,2500));await page.evaluate(()=>clearInterval(window.__pump));
 await page.addScriptTag({url:'/tools/menu-corner-page.js'});
 const res=await page.evaluate(([D,A,HC,FOV,SEC])=>{MC.setup({seed:11,numAI:21,fps:30});MC.run(SEC);const R=MC.race,cars=R.cars;
  const hsl=(c)=>{const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));return {s,l}};
  const clear=(c)=>Math.min(...cars.filter(o=>o!==c).map(o=>Math.hypot(o.x-c.x,o.z-c.z)));
  const sc=cars.map(c=>{const h=hsl(c.color);return {c,k:(h.l<0.38?-9:0)+h.s*5+Math.min(clear(c),14)/7}}).sort((a,b)=>b.k-a.k);
  const T=R.track||window.__game.demo.track;let mx=0,mz=0;for(let i=0;i<T.N;i++){mx+=T.px[i];mz+=T.pz[i]}mx/=T.N;mz/=T.N;
  const segD=(ax,az,bx,bz,x,z)=>{const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L));return Math.hypot(ax+dx*t-x,az+dz*t-z)};
  let best=null;
  for(const e of sc.slice(0,10)){if(e.k<0)continue;const c=e.c,v=Math.hypot(c.vx,c.vz)||1,fx=c.vx/v,fz=c.vz/v,rx=-fz,rz=fx;
   const out=Math.sign(rx*(c.x-mx)+rz*(c.z-mz))||1;
   for(const side of [out,-out]){const ax=Math.cos(A)*fx+side*Math.sin(A)*rx,az=Math.cos(A)*fz+side*Math.sin(A)*rz;
    const px=c.x+ax*D,pz=c.z+az*D;const occ=Math.min(99,...cars.filter(o=>o!==c).map(o=>segD(px,pz,c.x+fx*4,c.z+fz*4,o.x,o.z)));
    const sco=e.k+Math.min(occ,6)*1.5+(side===out?0.5:0);
    if(!best||sco>best.sco){const g=Render.world&&Render.world.groundH?Render.world.groundH(px,pz):c.y;const py=Math.max(c.y,Number.isFinite(g)?g:c.y)+HC;
     best={sco,occ,c,px,py,pz,tx:c.x+fx*0.6,ty:c.y+0.5,tz:c.z+fz*0.6,fov:FOV,side}}}}
  const c=best.c;
  Render.setShot({px:best.px,py:best.py,pz:best.pz,tx:best.tx,ty:best.ty,tz:best.tz,fov:best.fov,near:0.3,fogD:1400,sky:true,noCut:true,blur:0});
  for(let k=0;k<3;k++)Render.frame(1/30,1,c,'chase',{});
  return {url:document.getElementById('gl').toDataURL('image/jpeg',0.94),color:c.color.toString(16),k:best.sco,side:best.side,occ:best.occ}},
  [+(process.env.D||6.2),+(process.env.A||0.62),+(process.env.HC||1.25),+(process.env.FOV||34),+(process.env.SEC||6)]);
 fs.writeFileSync(path.join(OUT,id+'.jpg'),Buffer.from(res.url.split(',')[1],'base64'));console.log(id,'barva',res.color,'stran',res.side,'occ',res.occ&&res.occ.toFixed(1));
 }catch(e){console.log(id,'FAILED',e.message.split('\n')[0])}
 await ctx.close();console.log(id,((Date.now()-t0)/1000|0)+' s')}
await browser.close();srv.close&&srv.close();process.exit(0);
