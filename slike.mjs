import fs from 'node:fs';
const [,,ROOT,oz]=process.argv,OUT=process.env.OUT;const {serve,launch,openGame,startTrack}=await import(ROOT+'/tests/browser/lib.mjs');
const CASES=JSON.parse(process.env.CASES);
const srv=await serve(ROOT),b=await launch();
const {page,errors}=await openGame(b,srv.base+'/index.html',{quality:process.env.Q||'high',detail:'low',shadows:1,camera:'chase'},{width:844,height:390},{seed:12345,context:{deviceScaleFactor:2}});
await startTrack(page,'tapini');
for(const [n,m,side,a,v] of CASES){
 const r=await page.evaluate(async([m,side,a,v])=>{const g=window.__game;g.pause&&g.phase!=='pause'&&g.pause();const R=g.race,P=R.player,T=R.track,DT=1/120;
  const drive=(stop)=>{const s=T.startS+m,i=T.idx(s),h=T.hd[i]+side*a,d=side*(T.w-1.5);P.fall=null;P.vy=0;P.air=0;P.offT=0;P.place(T.px[i]+T.nx[i]*d,T.pz[i]+T.nz[i]*d,h);P.y=P.py=T.hy[i];P.q=T.query(P.x,P.z,i,P.q);P.sPrev=P.q.s;P.vx=Math.cos(h)*v;P.vz=Math.sin(h)*v;const n0=P.offN||0;let best=0,kb=0;
   for(let k=0;k<stop;k++){P.inThr=0.6;P.inBrk=P.inSteer=0;R.step(DT);if((P.offN||0)>n0)break;const f=Math.abs(P.q.d);if(f>best){best=f;kb=k+1;}if(stop<480&&k%3===0)Render.frame(3*DT,1,P,g.S.camera,{});}return[best,kb];};
  if(!R.time){for(let k=0;k<700;k++)R.step(DT);}
  const [,k]=drive(480);const [far]=drive(k);for(let j=0;j<24;j++)Render.frame(1/12,1,P,g.S.camera,{});const c=document.querySelector('canvas');return{w:c.width,far:+far.toFixed(2),k,put:P.offN||0,url:c.toDataURL('image/png')};},[m,side,a,v]);
 fs.writeFileSync(`${OUT}/${n}-${oz}.png`,Buffer.from(r.url.split(',')[1],'base64'));console.log(n,oz,r.w,r.far,r.k,r.put);}
console.log('napake',errors.slice(0,3).join('|')||0);await b.close();srv.close();
