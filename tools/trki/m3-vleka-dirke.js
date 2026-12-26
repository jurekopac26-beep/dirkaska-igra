// Trki M3, dvom 10: vsaka suha dirka Simulacije z vleko krmila za vse avte in brez nje (pull: 0); vrstice JSON.
//   node tools/trki/m3-vleka-dirke.js <kos> <kosov>
const R=require('path').join(__dirname,'..','..')+'/';
const { loadCore } = require(R+'tests/lib/core.js');
const { DT, trackIds, NEW_CARS, seeded } = require(R+'tests/lib/sim.js');
const C=loadCore();const sh=+process.argv[2],n=+process.argv[3];
const model=id=>C.MODELS.find(m=>m.id===id);
function race(tid,phys,v,pull0){C.setTest(pull0?{pull:0}:{});const orig=Math.random;try{Math.random=seeded(3);
 const T=new C.Track(C.TRACKS.find(d=>d.id===tid)),tt=!!T.def.timeTrial;if(tt)return null;
 const laps=tid==='nring'||tid==='livorno'||tid==='hakone'?1:2;
 const m=v==='formula'||v==='lm'?model(v):v==='car'?model(NEW_CARS[C.TRACKS.findIndex(d=>d.id===tid)%NEW_CARS.length]):null;
 const r=new C.Race(T,{numAI:12,playerGrid:12,laps,playerModel:m||C.MODELS[4],assist:2,phys,seed:11,difficulty:1,rain:0});r.start();
 const P=r.player,st=new Map(r.cars.map(c=>[c,{sp:false,last:-99}]));let t=0,k=0,raw=0,inc=0,walls=0,resc=0,fast=0;
 while(t<T.len*laps/12+120&&r.cars.some(c=>!c.finished)){Math.random=seeded(5000+(++k));C.aiControl(P,r,DT);r.step(DT);t+=DT;
  for(const c of r.cars){if(c.finished)continue;const s=st.get(c),b=Math.abs(c.beta||0);
   if(b>1.05&&!s.sp){s.sp=true;raw++;if(t-s.last>5){inc++;if(c.speed>12)fast++;}s.last=t;}if(b<0.5)s.sp=false;
   if(c.hitWall>3)walls++;c.hitWall=0;c.hitCar=0;if(c.isPlayer&&(c.stuckT>3||c.wrongT>3)){r.rescue(c);resc++;}}}
 const fin=r.cars.filter(c=>c.finished).sort((a,b)=>a.finishTime-b.finishTime);
 const dmg=r.cars.filter(c=>c.cd[0]!==c.cd[1]&&Math.abs(c.cd[0]-c.cd[1])>0.3).length;
 return{fin:fin.length,cars:r.cars.length,win:fin[0]?+fin[0].finishTime.toFixed(2):null,last:fin.length?+fin[fin.length-1].finishTime.toFixed(2):null,raw,inc,fast,walls,resc,dmg};}finally{Math.random=orig;}}
let i=0;for(const tid of trackIds(C))for(const v of ['','lm','car']){if((i++)%n!==sh)continue;
 for(const p0 of [0,1]){let r;try{r=race(tid,'cs',v,p0);}catch(e){r={err:String(e).slice(0,80)};}if(r)console.log(JSON.stringify(Object.assign({key:tid+'/cs/'+v,p0},r)));}}
