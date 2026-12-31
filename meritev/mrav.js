const q=require('./mer.js');const fs=require('fs');const {B,drive,step,put,X0,Z0,R}=q;const r=drive(process.argv[4]),P=r.player;
const run=(v,a,of,tr)=>{q.reset();const bs=[B.box(X0+20.1,Z0,.1,40,0),B.box(X0,Z0+20.1,40,.1,0)].map(b=>B.add(b));const h=(45+a)*R;put(P,X0+20-14*Math.cos(h)-of*Math.SQRT1_2,Z0+20-14*Math.sin(h)+of*Math.SQRT1_2,h,v);let w=0,sl=0;const T=[];
 for(let k=0;k<780;k++){const x=P.x,z=P.z;step(r,k<180?1:k<540?0:1,k>=180&&k<540?1:0);const d=Math.hypot(P.x-x,P.z-z);if(k>=180){sl+=d;if(P.speed>.3)w+=d;}if(tr&&(k%60==59||k==179))T.push([k+1,+(P.x-X0-20).toFixed(2),+(P.z-Z0-20).toFixed(2),+((P.h/R)).toFixed(1),+P.speed.toFixed(2)]);}
 for(const b of bs)B.remove(b);return{w,sl,T};};
if(process.argv[5]==='t'){for(const[v,a,of]of JSON.parse(process.argv[6])){const o=run(v,a,of,1);console.log(v,a,of,'way',o.w.toFixed(2),'\n  '+o.T.map(t=>t.join(' ')).join(' | '));}}
else{let n=0,N=0,h=new Array(8).fill(0);for(let v=20;v<=100;v+=2)for(let a=-4;a<=4;a+=1)for(const of of[0,.1,.2,.35,.5]){const o=run(v,a,of);N++;if(o.w<3)n++;h[Math.min(7,Math.floor(o.w))]++;}console.log(process.argv[3],process.argv[4],n+'/'+N,(100*n/N).toFixed(1)+'%','po metrih 0..7+:',h.join(' '));}
