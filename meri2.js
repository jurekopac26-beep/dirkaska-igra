// node meri.js ROOT id model STEP speeds(m/s) unf|- part/parts  -> JSON
const path=require('path');const [,,ROOT,id,model,STEP,sp,unf,pp]=process.argv;const [p0,pn]=pp.split('/').map(Number);
const {loadCore}=require(path.join(ROOT,'tests/lib/core.js')),{buildWorld}=require(path.join(ROOT,'tests/lib/svet.js')),{seeded,DT}=require(path.join(ROOT,'tests/lib/sim.js'));
const C=loadCore(),lg=console.log;console.log=console.warn=()=>{};
if(unf!=='-'){C.TRACKS.find(t=>t.id===id).unfenced=JSON.parse(unf);}
const W=buildWorld(C,id,{podatki:true}),T=W.T,G0=W.out.groundH;console.log=lg;if(T.ovire)T.ovire('2');
const CL=2,GR=new Map();W.scene.updateMatrixWorld(true);let nt=0;W.scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material,K=m.customProgramCacheKey?String(m.customProgramCacheKey()):'';if(o.name!=='tapini-breg'&&!/\|cesta$/.test(K))return;const p=o.geometry.attributes.position,ix=o.geometry.index,e=o.matrixWorld.elements,n=ix?ix.count:p.count,V=k=>{k=ix?ix.getX(k):k;const x=p.getX(k),y=p.getY(k),z=p.getZ(k);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]};for(let k=0;k+2<n;k+=3){const t=[V(k),V(k+1),V(k+2)];nt++;const X=t.map(q=>q[0]),Z=t.map(q=>q[2]);for(let a=Math.floor(Math.min(...X)/CL);a<=Math.floor(Math.max(...X)/CL);a++)for(let b=Math.floor(Math.min(...Z)/CL);b<=Math.floor(Math.max(...Z)/CL);b++){const q=a+','+b;GR.has(q)||GR.set(q,[]);GR.get(q).push(t);}}});
console.error('risanih trikotnikov brega in ceste',nt);
const G=(x,z)=>{let g=G0(x,z);for(const[a,b,c]of GR.get(Math.floor(x/CL)+','+Math.floor(z/CL))||[]){const D=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(D)<1e-9)continue;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/D,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/D;if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue;g=Math.max(g,u*a[1]+v*b[1]+(1-u-v)*c[1]);}return g;};
const M=model==='4'?C.MODELS[4]:C.MODELS.find(m=>m.id===model),rows=[];let j=0;const rnd=Math.random;
const end=T.open&&T.finS?T.finS:T.len;
for(let s=T.startS||0;s<T.len-5;s+=+STEP)for(const side of[-1,1])for(const a of[0.15,0.35,0.7])for(const v of sp.split(',').map(Number)){
 if(j++%pn!==p0)continue;Math.random=seeded(3);
 const r=new C.Race(T,{numAI:0,playerGrid:1,laps:1,tt:true,playerModel:M,assist:2,phys:'cs',seed:11,difficulty:1,damage:2}),P=r.player;r.start();
 const i=T.idx(s),h=T.hd[i]+side*a,d=side*(T.w-1.5);P.place(T.px[i]+T.nx[i]*d,T.pz[i]+T.nz[i]*d,h);P.y=P.py=T.hy[i];P.q=T.query(P.x,P.z,i,P.q);P.sPrev=P.q.s;P.vx=Math.cos(h)*v;P.vz=Math.sin(h)*v;
 let air=0,gfar=0,hov=0,bur=0,th=0,tb=0,far=0,mh=0,mb=0,wall=0,fall=false,k=0,e=0;
 for(;k<480&&!P.offN;k++){Math.random=seeded(100+k);P.inThr=0.6;P.inBrk=0;P.inSteer=0;P.hitWall=0;r.step(DT);if(P.offN)break;wall=Math.max(wall,P.hitWall||0);fall=fall||!!P.fall;
  const o=Math.abs(P.q.d);far=Math.max(far,o);if(o<=T.w){th=tb=0;continue;}
  const g=G(P.x,P.z);if(P.y-g>1.3)air=1;e=P.roadY-g;if(o>=far)gfar=+e.toFixed(2);hov=Math.max(hov,e);bur=Math.max(bur,-e);th=e>1.3?th+DT:0;tb=-e>0.9?tb+DT:0;mh=Math.max(mh,th);mb=Math.max(mb,tb);}
 Math.random=rnd;const q=T.query(P.x,P.z,P.q.i,{});
 rows.push({air,gfar,m:+(s-(T.startS||0)).toFixed(0),side,a,v,hov,bur,mh,mb,far,wall,fall,put:P.offN||0,on:Math.abs(q.d)<T.w,stop:!P.offN&&Math.hypot(P.vx,P.vz)<0.5,e:P.offN?0:e});}
console.log(JSON.stringify(rows));
