// node m.mjs img|cas|stanje tier weather lite rounds sites A,B[,C]
import fs from 'node:fs';
const S='/tmp/claude-0/s/560386180002/scratchpad';
const { serve, launch, openGame, startTrack } = await import('/workspace/dirkaska-igra/tests/browser/lib.mjs');
const [mode,t,w,lite,n,sites,names]=process.argv.slice(2);
const P=x=>x==='nov'?'/workspace/dirkaska-igra':S+'/'+x, SS=sites.split(',').map(Number), t0=Date.now();
const med=a=>{a=[...a].sort((x,y)=>x-y);const k=a.length>>1;return a.length%2?a[k]:(a[k-1]+a[k])/2;};
const side=async(name)=>{
  const srv=await serve(P(name)), br=await launch();
  const {page,errors}=await openGame(br,srv.base+'/index.html',{quality:t==='high'?'high':'normal',detail:t,shadows:1,shadowLite:+lite,camera:'chase',weather:w,season:'summer'},{width:844,height:390},{seed:12345,init:()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__hold?0:r(q=>{if(!window.__hold)f(q);});}});
  await startTrack(page,'sipka');
  const st=await page.evaluate(async(SS)=>{ if(Render.world.landmarkLoad)await Render.world.landmarkLoad; const g=window.__game; g.onAction('restart'); g.pause(); Render.setShot(null); Render.startCamStop(); window.__hold=true;
    const cv=document.querySelector('canvas'),G=cv.getContext('webgl2')||cv.getContext('webgl');
    window.__at=(m)=>{const T=g.race.track,c=g.race.player,i=T.idx(m);c.place(T.px[i],T.pz[i],T.hd[i]);c.vx=c.vz=0;if(T.hasElev)c.y=c.py=T.hy[i];c.roadY=T.hy[i];c.q=T.query(c.x,c.z,i,c.q);Render.resetCam();};
    window.__fr=()=>{const b=new Uint8Array(4),t=performance.now();Render.frame(1/60,1,g.race.player,'chase',{});G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,b);return performance.now()-t;};
    for(const m of SS){__at(m);__fr();__fr();}
    const W=Render.world,M=W.cestaMat; return {cesta:W.cesta,nebo:M?!!M.userData.nebo:null,asLook:M?!!M.userData.asLook:null,tier:World.api.LOD.tier,avti:g.race.cars.length,key:M?M.customProgramCacheKey().slice(0,120):null};},SS);
  console.log(t,w,'lite'+lite,name,JSON.stringify(st));
  return {name,srv,br,page,errors};
};
const L=await Promise.all(names.split(',').map(side));
if(mode==='img') for(const s of L) for(const m of SS){ const d=await s.page.evaluate(m=>{__at(m);for(let i=0;i<6;i++)__fr();Render.frame(1/60,1,window.__game.race.player,'chase',{});return document.querySelector('canvas').toDataURL('image/png');},m); fs.writeFileSync(`${S}/img/${t}-${w}-${m}-${s.name}.png`,Buffer.from(d.split(',')[1],'base64')); }
if(mode==='cas'){ const [a,b]=L; for(const m of SS){ const X=[],Y=[]; for(const s of L)await s.page.evaluate(m=>{__at(m);for(let i=0;i<4;i++)__fr();},m);
  for(let k=0;k<+n;k++) for(const s of (k%2?[b,a]:[a,b])) (s===a?X:Y).push(await s.page.evaluate(()=>{__fr();return __fr();}));
  const r=X.map((v,k)=>Y[k]/v).sort((p,q)=>p-q); console.log('CAS',t,w,'lite'+lite,m,a.name,med(X).toFixed(1),b.name,med(Y).toFixed(1),'mediani',((med(Y)/med(X)-1)*100).toFixed(1)+'%','pari',((med(r)-1)*100).toFixed(1)+'%','q1-q3',((r[n>>2]-1)*100).toFixed(1),((r[3*n>>2]-1)*100).toFixed(1),'n',n);} }
for(const s of L)console.log('napake',s.name,s.errors.length,s.errors.slice(0,2).join('|'));
for(const s of L){await s.br.close();await s.srv.close();}
console.log(((Date.now()-t0)/1000).toFixed(0)+'s');process.exit(0);
