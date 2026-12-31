'use strict';const crypto=require('crypto'),ROOT=process.argv[2];process.env.GAME_ROOT=ROOT;
const {loadCore}=require(ROOT+'/tests/lib/core.js'),{DT,seeded,makeRace}=require(ROOT+'/tests/lib/sim.js');const C=loadCore();
for(const cv of[0,6])for(const t of process.argv[4].split(',')){if(cv)C.setTest({cv});else C.setTest({});for(const n of[0,8]){const r=makeRace(C,t,()=>({numAI:n,playerGrid:n+1,laps:2,playerModel:C.MODELS.find(m=>m.id===(n?'formula':'kaze')),assist:0,seed:7,difficulty:1,damage:2,phys:'cs'}));const h=crypto.createHash('sha1');let hits=0,v=0;
for(let k=0;k<120*30;k++){const P=r.player;Math.random=seeded(1000+k);P.inThr=1;P.inBrk=0;P.inSteer=Math.sin(k/90)*.6;P.inHand=0;r.step(DT);if(P.hitWall>.5)hits++;h.update(Float64Array.from(r.cars.flatMap(c=>[c.x,c.z,c.h,c.vx,c.vz,c.w])));}
console.log(t,'cv'+cv,'tekmeci'+n,h.digest('hex').slice(0,16),'koraki v ograji',hits);}}
