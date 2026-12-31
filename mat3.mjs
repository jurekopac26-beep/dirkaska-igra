const K=process.argv[2]||'nova';const { serve, launch, openGame, startTrack }=await import(`./${K}/tests/browser/lib.mjs`);
Error.stackTraceLimit=30;const srv=await serve(),b=await launch();
{const id=process.argv[3]||'ouninpohja';
 const {ctx,page}=await openGame(b,srv.base+'/index.html',{quality:'normal',detail:'low',shadows:1,camera:'chase',rivals:11,track:id},{width:863,height:360},{seed:12345,touch:true});
 await startTrack(page,id);
 console.log(JSON.stringify(await page.evaluate(()=>{Error.stackTraceLimit=30;const g=window.__game;g.onAction('restart');g.pause();g.autoDrive=true;for(let k=0;k<1500;k++)g.sim(1/60,true);
  const draw=()=>Render.frame(1/60,1,g.race.player,'chase',{});for(let i=0;i<5;i++)draw();
  const R=Render.scene;let v=R.matrixWorldNeedsUpdate;const st={};
  Object.defineProperty(R,'matrixWorldNeedsUpdate',{get:()=>v,set:x=>{if(x){const k=new Error().stack.split('\n').slice(2,14).filter(l=>!/three.r128/.test(l)).slice(0,3).map(l=>l.trim().replace(/http.*\/js/,'js')).join(' | ');st[k]=(st[k]||0)+1}v=x},configurable:true});
  const e0=[...R.matrix.elements];const P=THREE.Object3D.prototype,uw=P.updateMatrixWorld;const cl={};P.updateMatrixWorld=function(f){if(this===R){const k='UMW '+f+' '+new Error().stack.split('\n').slice(2,5).map(l=>l.trim().replace(/http.*\/js/,'js')).join(' | ');cl[k]=(cl[k]||0)+1}return uw.call(this,f)};
  for(let i=0;i<10;i++){g.sim(1/60,true);draw()}
  const nf={};let auto=0,vis=0;for(const c of R.children){if(c.matrixAutoUpdate)auto++;if(c.visible)vis++;const k=(c.name||c.type)+'/'+(c.material&&c.material.type)+(c.matrixAutoUpdate?'/auto':'');nf[k]=(nf[k]||0)+1}
  return {cl,st,e0,auto,vis,avto:R.matrixAutoUpdate,sceneAuto:R.autoUpdate,own:R.updateMatrixWorld===THREE.Object3D.prototype.updateMatrixWorld,ch:Object.entries(nf).sort((a,b)=>b[1]-a[1]).slice(0,8)}})));
 await ctx.close();}
await b.close();srv.close();
