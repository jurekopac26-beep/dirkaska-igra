// Trki M3, F3: vodilni avto po T0 s obstane počez na cesti (Realistična); 30 s štejemo dotike razbitine in škodo polja za njo; vrstice JSON.
//   node tools/trki/m3-razbitina-dirke.js <kos> <kosov>            (ta veja)
//   GAME_ROOT=<mapa M1> node tools/trki/m3-razbitina-dirke.js <kos> <kosov>   (prej)
const R=require('path').join(__dirname,'..','..')+'/';
const { loadCore } = require(R+'tests/lib/core.js');
const { DT, trackIds, seeded } = require(R+'tests/lib/sim.js');
const C=loadCore();const sh=+process.argv[2]||0,n=+process.argv[3]||1,T0=20,T1=30;
function race(tid,seed){C.setTest({cv:6});const orig=Math.random;try{Math.random=seeded(3);
 const T=new C.Track(C.TRACKS.find(d=>d.id===tid));if(T.def.timeTrial||T.def.test||T.def.pending)return null;
 const r=new C.Race(T,{numAI:15,playerGrid:15,laps:3,playerModel:C.MODELS[4],assist:2,phys:'cs',seed,difficulty:1,rain:0,damage:2});r.start();
 const P=r.player;let t=0,k=0,w=null,hold=null,d0=null,hits=0,on=false,vmax=0,back=null,resc=0;
 const pin=()=>{w.x=hold.x;w.z=hold.z;w.h=hold.h;w.speed=0;w.vx=0;w.vz=0;};
 while(t<T0+T1){Math.random=seeded(5000+(++k));C.aiControl(P,r,DT);
  if(w){const near=r.cars.filter(c=>c!==w&&Math.hypot(c.x-w.x,c.z-w.z)<6);r.step(DT);const h=w.hitCar>0;if(h&&!on){hits++;for(const c of near)vmax=Math.max(vmax,c.speed);}on=h;pin();}else r.step(DT);
  t+=DT;for(const c of r.cars){c.hitWall=0;c.hitCar=0;if(c.isPlayer&&c!==w&&(c.stuckT>3||c.wrongT>3)){r.rescue(c);resc++;}}
  if(!w&&t>=T0){w=r.cars.filter(c=>c!==P).sort((a,b)=>b.dist-a.dist)[0];hold={x:w.x,z:w.z,h:T.hd[w.q.i]+Math.PI/2};C.wreckCar(w);pin();d0=new Map(r.cars.map(c=>[c,c.dmg]));back=r.cars.filter(c=>c!==w&&c.dist<w.dist);}}
 const dm=back.map(c=>c.dmg-d0.get(c));
 return{cars:back.length,hits,vmax:+vmax.toFixed(1),dmgN:dm.filter(x=>x>0.02).length,dmgSum:+dm.reduce((a,b)=>a+b,0).toFixed(2),past:back.filter(c=>c.dist>w.dist+8).length,out:back.filter(c=>c.dmg>=1).length,resc,wd:+w.q.d.toFixed(1),hw:+(T.wa?T.wa[w.q.i]:T.w).toFixed(1)};}finally{Math.random=orig;}}
let i=0;for(const tid of trackIds(C))for(const seed of [11,12]){if((i++)%n!==sh)continue;
 let r;try{r=race(tid,seed);}catch(e){r={err:String(e).slice(0,120)};}if(r)console.log(JSON.stringify(Object.assign({key:tid+'/'+seed},r)));}
