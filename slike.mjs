import fs from 'node:fs';
const [,,ROOT,oz]=process.argv,OUT=process.env.OUT;const {serve,launch,openGame,startTrack}=await import(ROOT+'/tests/browser/lib.mjs');
const CASES=JSON.parse(process.env.CASES);
const srv=await serve(ROOT),b=await launch();
const {page,errors}=await openGame(b,srv.base+'/index.html',{quality:process.env.Q||'high',detail:'low',shadows:1,camera:'chase'},{width:844,height:390},{seed:12345,context:{deviceScaleFactor:2}});
await startTrack(page,'tapini');
for(const [n,m,side,a,v] of CASES){
 const r=await page.evaluate(async([m,side,a,v])=>{const g=window.__game;g.pause&&g.phase!=='pause'&&g.pause();const R=g.race,P=R.player,T=R.track,DT=1/120;
  if(!R.time)for(let k=0;k<700;k++)R.step(DT);
  R.cars.forEach(c=>{if(c!==P){const q=T.idx(T.startS+20+c.id%5*8);c.place(T.px[q],T.pz[q],T.hd[q]);c.vx=c.vz=0;}});   // (tekmeci stran od izleta)
  const s=T.startS+m,i=T.idx(s),h=T.hd[i]+side*a,d=side*(T.w-1.5);P.fall=null;P.vy=0;P.air=0;P.offT=0;P.place(T.px[i]+T.nx[i]*d,T.pz[i]+T.nz[i]*d,h);P.y=P.py=T.hy[i];P.q=T.query(P.x,P.z,i,P.q);P.sPrev=P.q.s;P.vx=Math.cos(h)*v;P.vz=Math.sin(h)*v;
  const meja=T.w+T.unf[0]-0.12;let k=0,far=0,wall=0;for(;k<360;k++){P.inThr=0.6;P.inBrk=P.inSteer=0;P.hitWall=0;R.step(DT);wall=Math.max(wall,P.hitWall||0);if(k%3===0)Render.frame(3*DT,1,P,g.S.camera,{});const f=side*P.q.d;if(f>meja||f<far-0.15||(k>30&&Math.hypot(P.vx,P.vz)<1))break;far=Math.max(far,f);}
  for(let j=0;j<24;j++)Render.frame(1/12,1,P,g.S.camera,{});const c=document.querySelector('canvas');return{w:c.width,far:+far.toFixed(2),k,put:+(P.q.s-T.startS).toFixed(0),wall:+wall.toFixed(1),url:c.toDataURL('image/png')};},[m,side,a,v]);
 fs.writeFileSync(`${OUT}/${n}-${oz}.png`,Buffer.from(r.url.split(',')[1],'base64'));console.log(n,oz,r.w,r.far,r.k,'s',r.put,'udar',r.wall);}
console.log('napake',errors.slice(0,3).join('|')||0);await b.close();srv.close();
