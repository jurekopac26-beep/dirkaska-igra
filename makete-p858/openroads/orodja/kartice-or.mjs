// v19o (maketa P862): večji avto, ozadje 2× in zmanjšano, brez točk ob startu (oznake na tleh), močnejša luč
// v19n (maketa P862): ozadje prazne proge + avto iz garaže (Render.garageCar), sestavljeno s senco.
// prej v19m: slike kartic kariere iz pogona igre — avto od blizu (3/4 spredaj), proga v ozadju, 1200×675.
import fs from 'node:fs';import path from 'node:path';import url from 'node:url';
import { serve, launch } from '../../../tests/browser/lib.mjs';
const REPO=path.resolve(path.dirname(url.fileURLToPath(import.meta.url)),'../../..');
const OUT=process.env.OUT, W=+(process.env.W||1200), H=+(process.env.H||675);
const SPEC=process.argv[2].split(',').map(x=>x.split(':')),ids=SPEC.map(x=>x[0]), PROBE=process.argv.includes('--probe');
const srv=await serve(), browser=await launch();
for(const [id,MID,COL,FR] of SPEC){const t0=Date.now();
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
 const res=await page.evaluate(([MID,COL,D,A,HC,FOV,SEC,CI,FR])=>{MC.setup({seed:11,numAI:21,fps:30});MC.run(SEC);const R=MC.race,cars=R.cars;
  const hsl=(c)=>{const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));return {s,l}};
  const pick=cars.map(c=>({c,h:hsl(c.color)})).filter(e=>e.h.l>=0.38&&e.h.s>0.45).sort((a,b)=>b.h.s-a.h.s);const PC=(pick[CI%Math.max(1,pick.length)]||{c:cars[0]}).c;const COLR=COL?parseInt(COL,16):PC.color;
  const T=R.track||window.__game.demo.track;let mx=0,mz=0;for(let i=0;i<T.N;i++){mx+=T.px[i];mz+=T.pz[i]}mx/=T.N;mz/=T.N;
  // ozadje: točka proge daleč od vseh avtov (prazna proga)
  let bi=0,bd=-1;for(let i=0;i<T.N;i+=3){const fr=i/T.N;if(fr<0.12||fr>0.92)continue;const d=Math.min(...cars.map(o=>Math.hypot(o.x-T.px[i],o.z-T.pz[i])));if(d>bd){bd=d;bi=i}}if(FR)bi=Math.floor(+FR*T.N)%T.N;
  const j=(bi+2)%T.N,cx=T.px[bi],cz=T.pz[bi];let fx=T.px[j]-cx,fz=T.pz[j]-cz;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;const rx=-fz,rz=fx;
  const side=Math.sign(rx*(cx-mx)+rz*(cz-mz))||1;
  const gH=(x,z,d)=>{const g=Render.world&&Render.world.groundH?Render.world.groundH(x,z):d;return Number.isFinite(g)?g:d};
  const cy=gH(cx,cz,PC.y);const ax=Math.cos(A)*fx+side*Math.sin(A)*rx,az=Math.cos(A)*fz+side*Math.sin(A)*rz;
  const px=cx+ax*D,pz=cz+az*D,py=Math.max(cy,gH(px,pz,cy))+HC;
  Render.setShot({px,py,pz,tx:cx+fx*0.6,ty:cy+0.5,tz:cz+fz*0.6,fov:FOV,near:0.3,fogD:1400,sky:true,noCut:true,blur:0});
  for(let k=0;k<3;k++)Render.frame(1/30,1,PC,'chase',{});
  const bg=document.getElementById('gl').toDataURL('image/jpeg',0.95);
  // avto v »garaži«: isti model in barva, ista relativna kamera, 2× ločljivost, prozorno
  const W=innerWidth*2,H=innerHeight*2,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const rr=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});rr.setClearColor(0,0);rr.setSize(W,H,false);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe4eeff,0x55606e,+(window.__HK||0.8)));const k1=new THREE.DirectionalLight(0xfff2dd,1.25);k1.position.set(-6,10,7*side);sc.add(k1);const k2=new THREE.DirectionalLight(0xa8d0ff,0.7);k2.position.set(6,4,-8*side);sc.add(k2);
  const M0=(MID&&Core.MODELS.find(m=>m.id===MID))||PC.M||PC.model||Core.MODELS[0];const M=Core.heirOf?Core.heirOf(M0):M0;
  const v=Render.garageCar(M,COLR,PC.num||0,true);if(v.blob)v.blob.visible=false;sc.add(v.grp);v.grp.updateMatrixWorld(true);v.grp.traverse(m=>{if(!m.isMesh)return;const bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3());if(sz.y<0.08&&Math.max(sz.x,sz.z)>1.2&&bb.max.y<0.15)m.visible=false});/* v19o: brez talne plošče (rally) */
  const hc=py-cy;const cam=new THREE.PerspectiveCamera(FOV,W/H,0.3,200);cam.position.set(Math.cos(A)*D,hc,side*Math.sin(A)*D);cam.lookAt(0.6,0.5,0);
  Render.garageLight({x:-6,y:10,z:7*side},0xfff2dd,0.6,0xffffff);rr.render(sc,cam);const car=cv.toDataURL('image/png');
  // senca: avto sploščen na tla, črn
  const blk=new THREE.MeshBasicMaterial({color:0});v.grp.traverse(m=>{if(m.isMesh)m.material=blk});v.grp.scale.set(1.04,0.002,1.1);v.grp.position.y=0.01;rr.render(sc,cam);const sh=cv.toDataURL('image/png');
  return {bg,car,sh,color:COLR.toString(16),model:M.id,gap:bd|0}},
  [MID||'',COL||'',+(process.env.D||11),+(process.env.A||0.62),+(process.env.HC||1.7),+(process.env.FOV||34),+(process.env.SEC||14),+(process.env.CI||0),FR||'']);
 for(const k of ['bg','car','sh'])fs.writeFileSync(path.join(OUT,id+'-'+k+(k==='bg'?'.jpg':'.png')),Buffer.from(res[k].split(',')[1],'base64'));
 console.log(id,'barva',res.color,'model',res.model,'prazno',res.gap,'m');
 }catch(e){console.log(id,'FAILED',e.message.split('\n')[0])}
 await ctx.close();console.log(id,((Date.now()-t0)/1000|0)+' s')}
await browser.close();srv.close&&srv.close();process.exit(0);
