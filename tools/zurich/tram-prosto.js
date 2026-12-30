// What the built world of Zürich draws in the way of the moving trams (js/tramvaj.js): every triangle within 1.2 m of the middle of a route and 0.5-3.5 m over
// the rail, by mesh and place (docs/proge/zurich.md, »Tramvaji«). Known and fine: kerb slabs under 0.6 m, a sign or two. ~30 s.
//   node tools/zurich/tram-prosto.js
'use strict';
const R=require('path').join(__dirname,'..','..')+'/';const C=require(R+'tests/lib/core.js').loadCore();const {buildWorld}=require(R+'tests/lib/svet.js');const Tr=require(R+'js/tramvaj.js');
const {T,scene,out}=buildWorld(C,'zurich'),L=Tr.lay(T,Tr.NET.zurich).routes;scene.updateMatrixWorld(true);
// all triangles above 1.6 m over the rail and under 3.4, by cell, against a tram's half width
const cell=new Map(),K=(x,z)=>Math.floor(x/4)+','+Math.floor(z/4);
L.forEach((r,ri)=>{const Y=out.tramY[ri];for(let u=0;u<r.len;u++){const k=K(r.X[u],r.Z[u]);(cell.get(k)||cell.set(k,[]).get(k)).push([ri,u,r.X[u],r.Z[u],Y[u]])}});

const hits=[];const bbox=new Map();
const test=(x,y,z,nm,col)=>{for(const q of cell.get(K(x,z))||[])if(y>q[4]+0.5&&y<q[4]+3.5&&Math.hypot(x-q[2],z-q[3])<1.2)hits.push([q[0],q[1],y-q[4],nm,col])};
const tri=(p,ix,e,nm,ca,ic)=>{const n=ix?ix.count:p.count;const g=(q)=>{const x=p.getX(q),y=p.getY(q),z=p.getZ(q);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]};
for(let t=0;t+2<n;t+=3){const qa=ix?ix.getX(t):t,A=g(qa),B=g(ix?ix.getX(t+1):t+1),D=g(ix?ix.getX(t+2):t+2);const l=Math.max(Math.hypot(A[0]-B[0],A[2]-B[2]),Math.hypot(A[0]-D[0],A[2]-D[2]),Math.hypot(B[0]-D[0],B[2]-D[2]));const st=Math.max(1,Math.min(60,Math.ceil(l/0.8)));const col=ca?[ca.getX(qa),ca.getY(qa),ca.getZ(qa)].map(v=>v.toFixed(2)).join(','):'';
for(let i=0;i<=st;i++)for(let j=0;j<=st-i;j++){const a=i/st,b=j/st,c=1-a-b;test(A[0]*a+B[0]*b+D[0]*c,A[1]*a+B[1]*b+D[1]*c,A[2]*a+B[2]*b+D[2]*c,nm,col)}}};
const THREE=require(R+'js/vendor/three.r128.min.js'),M=new THREE.Matrix4();
scene.traverse(m=>{if(!m.isMesh)return;for(let q=m;q;q=q.parent)if(q===out.tramStand||(out.tramGates&&[].concat(out.tramGates).includes(q)))return;const g=m.geometry,p=g.attributes.position;if(!p)return;const nm=(m.isInstancedMesh?'I:':'')+(m.name||m.material.name||m.material.type)+(m.parent&&m.parent.name?'<'+m.parent.name:'');
if(!m.isInstancedMesh)return tri(p,g.index,m.matrixWorld.elements,nm,g.attributes.color);
g.computeBoundingSphere();const rr=g.boundingSphere.radius;for(let k=0;k<m.count;k++){m.getMatrixAt(k,M);M.premultiply(m.matrixWorld);const e=M.elements,sc=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10])),r=Math.min(30,rr*sc+2);let nr=false;for(let a=-r;a<=r&&!nr;a+=4)for(let b=-r;b<=r;b+=4)if(cell.has(K(e[12]+a,e[14]+b))){nr=true;break}if(nr)tri(p,g.index,e,nm+'#'+p.count,null)}});
const G={};for(const [ri,u,y,nm,col] of hits){const k=ri+'|'+nm+'|'+col;(G[k]=G[k]||[]).push([u,y])}
for(const k in G){const a=G[k].sort((p,q)=>p[0]-q[0]);const g=[];for(const [u,y] of a){const w=g[g.length-1];if(w&&u-w[1]<6){w[1]=u;w[2]=Math.min(w[2],y);w[3]=Math.max(w[3],y)}else g.push([u,u,y,y])}const ri=+k.split('|')[0];
console.log(k,g.map(w=>{const u=(w[0]+w[1])>>1,i=T.query(L[ri].X[u],L[ri].Z[u],-1,{}).i,d=(L[ri].X[u]-T.px[i])*T.nx[i]+(L[ri].Z[u]-T.pz[i])*T.nz[i];return `${w[0]}-${w[1]}(y${w[2].toFixed(1)}..${w[3].toFixed(1)} s${i*2} d${d.toFixed(0)})`}).join(' '))}
