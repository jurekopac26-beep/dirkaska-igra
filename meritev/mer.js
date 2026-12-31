// node mer.js <root> <mode> ; own grid
'use strict';
const path=require('path'),fs=require('fs');const ROOT=path.resolve(process.argv[2]),mode=process.argv[3],only=process.argv[4];
process.env.GAME_ROOT=ROOT;
const {loadCore}=require(ROOT+'/tests/lib/core.js'),{PROGA}=require(ROOT+'/tests/lib/proga.js'),{DT,seeded,makeRace}=require(ROOT+'/tests/lib/sim.js');
const C=loadCore();global.Core=C;global.SOLA_DEF=new Function(fs.readFileSync(ROOT+'/js/tracks/sola.js','utf8')+'\n;return SOLA_DEF;')();
global.Lang=require(ROOT+'/js/lang.js');const S=global.Sola=require(ROOT+'/js/sola.js'),B=require(ROOT+'/js/sola/telesa.js');
S.init({start(){},act(){},msg(){}});S.go(PROGA);C.setTest({cv:6});
const drive=m=>{const r=makeRace(C,'sola',()=>Object.assign({numAI:0,playerGrid:1,laps:1,playerModel:C.MODELS.find(x=>x.id===m),assist:0,seed:9,difficulty:1,damage:0,phys:'cs'},S.opts()));S.made(r);S.begin(r);return r;};
const F=global.SOLA_DEF; let K=0;const T0=drive('kaze').track.free,X0=Math.round((T0[0]+T0[1])/2),Z0=Math.round((T0[2]+T0[3])/2);
const step=(r,t,b,st)=>{const P=r.player;Math.random=seeded(1000+K++);P.inThr=t;P.inBrk=b;P.inSteer=st||0;P.inHand=0;r.step(DT);};
const R=Math.PI/180,out={};
const put=(P,x,z,h,v)=>{P.place(x,z,h);P.vx=Math.cos(h)*v;P.vz=Math.sin(h)*v;P.w=0;P.steer=0;};
module.exports={C,S,B,drive,step,put,X0,Z0,R,DT,reset(){K=0;}};
if(require.main!==module)return;
for(const m of (only||'kaze,kamen,formula,mravlja,goljat').split(',')){const r=drive(m),P=r.player,o=out[m]={};
 if(mode==='wall'){ // 21 speeds x 15 angles x 3 thicknesses = 945
  for(let v=20;v<=100;v+=4)for(let a=0;a<=70;a+=5)for(const hx of[.1,.25,.5]){K=0;const b=B.add(B.box(X0+20+hx,Z0,hx,150,0));const h=a*R;put(P,X0+20-6*Math.cos(h)-P.m.len/2-.3,Z0-6*Math.sin(h),h,v);for(let k=0;k<180;k++)step(r,0,0);B.remove(b);o[v+'/'+a+'/'+hx]=[(P.h-h)/R,P.speed,P.x,P.z];}
 }else{ // corner grids: narrow (170) and wide
  const A=mode==='kot'?[-4,-2,0,2,4]:[-35,-26,-18,-10,-5,0,5,10,18,26,35],OF=mode==='kot'?[0,.35]:[0,.5,-.5],V=mode==='kot'?Array.from({length:17},(_,i)=>20+5*i):[30,45,60,75,90,100];
  for(const v of V)for(const a of A)for(const of of OF){K=0;const bs=[B.box(X0+20.1,Z0,.1,40,0),B.box(X0,Z0+20.1,40,.1,0)].map(b=>B.add(b));const h=(45+a)*R;
   const d=14;put(P,X0+20-d*Math.cos(h)-of*Math.SQRT1_2,Z0+20-d*Math.sin(h)+of*Math.SQRT1_2,h,v);for(let k=0;k<180;k++)step(r,1,0);let w=0;for(let k=0;k<600;k++){const x=P.x,z=P.z;step(r,k<360?0:1,k<360?1:0);if(P.speed>.3)w+=Math.hypot(P.x-x,P.z-z);}
   for(const b of bs)B.remove(b);o[v+'/'+a+'/'+of]=w;}
 }}
fs.writeFileSync(process.argv[5],JSON.stringify(out));
