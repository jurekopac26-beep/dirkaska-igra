// node m.mjs <mode img|cas> <tier,..> <weather,..> <rounds> [sites] [A=main] [B=krog]
import fs from 'node:fs';
const S='/tmp/claude-0/s/857232252673/scratchpad';
const { serve, launch, openGame, startTrack } = await import('/workspace/dirkaska-igra/tests/browser/lib.mjs');
const [mode,tiers,ws,n='8',sites='150,1450,1500,3420,3500,4042,4200,4700',A='main',B='nov']=process.argv.slice(2);
const P=n=>{const p=n==='nov'?'/workspace/dirkaska-igra':S+'/'+n;if(!fs.existsSync(p+'/index.html'))throw Error('koren '+p);return p;};
const Q={low:'normal',med:'normal',high:'high'}, SS=sites.split(',').map(Number);
const med=a=>{a=[...a].sort((x,y)=>x-y);const k=a.length>>1;return a.length%2?a[k]:(a[k-1]+a[k])/2;};
for(const t of tiers.split(',')) for(const w of ws.split(',')){
  const t0=Date.now();
  const side=async(name)=>{
    const srv=await serve(P(name)), br=await launch();
    const {page,errors}=await openGame(br,srv.base+'/index.html',{quality:Q[t],detail:t,shadows:1,camera:'chase',weather:w,season:process.env.SEZ||'summer'},{width:844,height:390},{seed:12345,init:()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__hold?0:r(q=>{if(!window.__hold)f(q);});}});
    await startTrack(page,'sipka');
    await page.evaluate(async()=>{ if(Render.world.landmarkLoad)await Render.world.landmarkLoad; const g=window.__game; g.onAction('restart'); g.pause(); Render.setShot(null); Render.startCamStop(); window.__hold=true;
      window.__gl0=document.querySelector('canvas').getContext('webgl2')||document.querySelector('canvas').getContext('webgl');
      window.__at=(m)=>{const g=window.__game,T=g.race.track,c=g.race.player,i=T.idx(m);c.place(T.px[i],T.pz[i],T.hd[i]);c.vx=c.vz=0;if(T.hasElev)c.y=c.py=T.hy[i];c.roadY=T.hy[i];c.q=T.query(c.x,c.z,i,c.q);Render.resetCam();};
      window.__fr=()=>{const g=window.__game,b=new Uint8Array(4),G=window.__gl0,t=performance.now();Render.frame(1/60,1,g.race.player,'chase',{});G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,b);return performance.now()-t;};
      for(const m of [150,1500,4200]){__at(m);__fr();} });
    console.log(name,await page.evaluate(()=>{const T=window.__game.race.track;return 'startS '+T.startS+' ds '+T.ds+' idx150 '+T.idx(150)+' avti '+window.__game.race.cars.length;}));
    return {name,srv,br,page,errors};
  };
  const [a,b]=await Promise.all([side(A),side(B)]);
  if(mode==='img'){
    for(const s of [a,b]) for(const m of SS){ const d=await s.page.evaluate(m=>{__at(m);for(let i=0;i<6;i++)__fr();const g=window.__game;Render.frame(1/60,1,g.race.player,'chase',{});return document.querySelector('canvas').toDataURL('image/png');},m); fs.writeFileSync(`${S}/img/${process.env.SEZ||'summer'}-${process.env.TAG||''}${t}-${w}-${m}-${s.name}.png`,Buffer.from(d.split(',')[1],'base64')); }
  } else {
    const R={}; SS.forEach(m=>R[m]={[a.name]:[],[b.name]:[]});
    for(let k=0;k<+n;k++) for(const m of SS) for(const s of (k%2?[b,a]:[a,b])) R[m][s.name].push(await s.page.evaluate(m=>{__at(m);__fr();__fr();const x=[__fr(),__fr(),__fr()].sort((p,q)=>p-q);return x[1];},m));
    for(const m of SS){const x=med(R[m][A]),y=med(R[m][B]),p=med(R[m][A].map((v,k)=>R[m][B][k]/v));console.log(t,w,m,x.toFixed(1),y.toFixed(1),((y/x-1)*100).toFixed(1)+'%','pari',((p-1)*100).toFixed(1)+'%');}
    fs.appendFileSync(S+'/b/raw.jsonl',JSON.stringify({t,w,A,B,R})+'\n');
  }
  console.log('#',t,w,'napake',a.errors.length,b.errors.length,[...a.errors,...b.errors].slice(0,3).join('|'),((Date.now()-t0)/1000).toFixed(0)+'s');
  for(const s of [a,b]){await s.br.close();await s.srv.close();}
}
process.exit(0);
