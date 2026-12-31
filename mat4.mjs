const K=process.argv[2]||'nova';const { serve, launch, openGame, startTrack }=await import(`./${K}/tests/browser/lib.mjs`);
Error.stackTraceLimit=30;const srv=await serve(),b=await launch();
{const id=process.argv[3]||'ouninpohja';
 const {ctx,page}=await openGame(b,srv.base+'/index.html',{quality:'normal',detail:'low',shadows:1,camera:'chase',rivals:11,track:id},{width:863,height:360},{seed:12345,touch:true});
 await startTrack(page,id);
 console.log(JSON.stringify(await page.evaluate(()=>{Error.stackTraceLimit=30;const g=window.__game;g.onAction('restart');g.pause();g.autoDrive=true;for(let k=0;k<1500;k++)g.sim(1/60,true);
  const draw=()=>Render.frame(1/60,1,g.race.player,'chase',{});for(let i=0;i<5;i++)draw();
  let bad=0,all=0,mx=0;const ex={};for(let i=0;i<300;i++){g.sim(1/60,true);draw();if(i%30)continue;const L=[];Render.scene.traverse(o=>L.push([o,o.matrixWorld.elements.slice()]));Render.scene.updateMatrixWorld(true);for(const [o,e] of L){all++;let d=0;for(let k=0;k<16;k++)d=Math.max(d,Math.abs(e[k]-o.matrixWorld.elements[k]));if(d>1e-4){bad++;mx=Math.max(mx,d);const k=(o.name||o.type)+'<'+(o.parent&&(o.parent.name||o.parent.type))+' vis='+o.visible;ex[k]=(ex[k]||0)+1}}}
  return {all,bad,mx,ex}})));
 await ctx.close();}
await b.close();srv.close();
