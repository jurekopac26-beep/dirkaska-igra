// Rally hatchback (Three.js r128), brez logotipov in znamk. Spredaj je +z.
(function(){
const T=THREE;
// zaobljen kvader: segmentiran BoxGeometry, točke potisnjene na zaobljen rob (skupine ploskev ostanejo)
function rbox(w,h,d,r,seg=6,def){const g=new T.BoxGeometry(w,h,d,seg,seg,seg),p=g.attributes.position,v=new T.Vector3(),c=new T.Vector3();
 const ix=w/2-r,iy=h/2-r,iz=d/2-r;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(Math.max(-ix,Math.min(ix,v.x)),Math.max(-iy,Math.min(iy,v.y)),Math.max(-iz,Math.min(iz,v.z)));
  const dd=v.clone().sub(c);if(dd.lengthSq()>1e-9)dd.normalize().multiplyScalar(r);v.copy(c).add(dd);if(def)def(v,w,h,d);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return g}
function stripeTex(col,stripe,n){const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,256,256);
 if(n){x.fillStyle=stripe;const w=n==2?22:16,g=10;[-1,1].forEach(s=>x.fillRect(128+s*(g/2)+(s<0?-w:0),0,w,256))}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.15,'rgba(230,245,255,.85)');g.addColorStop(.45,'rgba(190,220,255,.22)');g.addColorStop(1,'rgba(190,220,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
let GLOW;
// opts: color, stripe (barva črt ali null), env (PMREM tekstura), roofLight (barva)
function makeCar(o){GLOW=GLOW||glowTex();const G=new T.Group(),env=o.env;
 const paint=new T.MeshPhysicalMaterial({color:o.color,metalness:.2,roughness:.26,clearcoat:1,clearcoatRoughness:.03,envMap:env,envMapIntensity:1.7});
 const tex=stripeTex(o.color,o.stripe||'#ffffff',o.stripe?2:0);
 const paintTop=paint.clone();paintTop.map=tex;paintTop.color=new T.Color('#ffffff');
 const trim=new T.MeshPhysicalMaterial({color:'#2b3036',metalness:.2,roughness:.55,envMap:env,envMapIntensity:.6});
 const grey=new T.MeshPhysicalMaterial({color:'#4a5058',metalness:.25,roughness:.4,clearcoat:.5,envMap:env,envMapIntensity:.8});
 const glass=new T.MeshPhysicalMaterial({color:'#0c121b',metalness:.2,roughness:.04,clearcoat:1,clearcoatRoughness:0,envMap:env,envMapIntensity:1.1,reflectivity:1});
 const chrome=new T.MeshPhysicalMaterial({color:'#e9edf2',metalness:1,roughness:.18,envMap:env,envMapIntensity:1.3});
 const rim=new T.MeshPhysicalMaterial({color:'#dfe4ea',metalness:.85,roughness:.22,envMap:env,envMapIntensity:1.2});
 const tyre=new T.MeshStandardMaterial({color:'#24272b',roughness:.85,metalness:0});
 const lamp=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#f2f8ff',emissiveIntensity:2.2});
 const lampRed=new T.MeshStandardMaterial({color:'#ff3030',emissive:'#ff2020',emissiveIntensity:1.4});
 const amber=new T.MeshStandardMaterial({color:'#ffb030',emissive:'#ff9a10',emissiveIntensity:1.2});
 const add=(g,m,x,y,z,sh=true)=>{const me=new T.Mesh(g,m);me.position.set(x,y,z);me.castShadow=sh;me.receiveShadow=true;G.add(me);return me};
 const W=1.8,L=3.62;
 // spodnji del karoserije: pokrov motorja se rahlo spušča naprej
 const bodyG=rbox(W,.62,L,.13,8,(v)=>{if(v.y>0&&v.z>.9)v.y-=(v.z-.9)*.09;if(v.y<0)v.x*=.985});
 add(bodyG,[paint,paint,paintTop,paint,paint,paint],0,.6,0);
 // razširjeni blatniki
 for(const sx of[-1,1])for(const sz of[-1,1]){const f=rbox(.22,.36,1.02,.1,6,v=>{v.y-=Math.pow(Math.abs(v.z)/.51,2)*.07});add(f,paint,sx*(W/2-.0),.68,sz*1.14)}
 // kabina (steklo) z deformacijo: vetrobransko steklo nagnjeno, zgoraj ožje
 const cab=(v,w,h,d)=>{const t=(v.y+h/2)/h;v.x*=1-.13*t;if(v.z>0)v.z-=t*.62*(v.z/(d/2));else v.z+=t*.1*(-v.z/(d/2))};
 const CY=1.13,CZ=-.32,CH=.52,CW=1.58,CD=1.95;
 add(rbox(CW,CH,CD,.09,8,cab),glass,0,CY,CZ);
 // streha v barvi karoserije (z črtami)
 const roofDef=(v,w,h,d)=>{v.x*=.87};
 const roof=add(rbox(CW*.98,.07,CD*.7,.035,6,roofDef),[paint,paint,paintTop,paint,paint,paint],0,CY+CH/2+.005,CZ-.12);
 // stebrički (A, B, C) v barvi karoserije
 const cp=(x,y,z)=>{const v=new T.Vector3(x,y,z);cab(v,CW,CH,CD);return v.add(new T.Vector3(0,CY,CZ))};
 const pillar=(a,b,th=.07)=>{const len=a.distanceTo(b),g=new T.BoxGeometry(th,th*.75,len),m=add(g,paint,0,0,0);m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b)};
 for(const s of[-1,1]){const x=s*(CW/2+.003),y0=-CH/2+.02,y1=CH/2-.01;
  pillar(cp(x,y0,CD/2-.02),cp(x*.99,y1,CD/2-.04),.08);pillar(cp(x,y0,.02),cp(x,y1,.0),.085);pillar(cp(x,y0,-CD/2+.1),cp(x,y1,-CD/2+.07),.2);
  // vrata: tanke reže in kljuka
  add(new T.BoxGeometry(.004,.5,.008),trim,s*(W/2+.002),.6,.38,false);add(new T.BoxGeometry(.004,.5,.008),trim,s*(W/2+.002),.6,-.62,false);
  add(new T.BoxGeometry(.03,.035,.16),chrome,s*(W/2+.01),.82,-.45,false);
  // ogledalo
  const mi=add(rbox(.2,.12,.16,.04,4),paint,s*(CW/2+.14),1.0,.58);add(new T.BoxGeometry(.06,.04,.08),trim,s*(CW/2+.04),.98,.6);
  // pragovi
  add(rbox(.08,.12,1.6,.03,3),trim,s*(W/2-.0),.31,-.0);}
 // odbijača
 add(rbox(W+.04,.26,.3,.1,6),grey,0,.36,L/2-.06);add(rbox(W+.04,.24,.26,.09,6),grey,0,.36,-L/2+.05);
 // spojler spredaj (spodnja ustnica)
 add(rbox(W-.1,.06,.2,.03,4),trim,0,.22,L/2+.02);
 // maska (brez znaka) z rebri
 const gz=L/2+.02;add(rbox(1.0,.17,.04,.02,3),trim,0,.7,gz-.02,false);for(let i=-3;i<=3;i++)add(new T.BoxGeometry(.012,.13,.02),grey,i*.13,.7,gz+.005,false);
 // žarometi in sij
 for(const s of[-1,1]){add(rbox(.3,.15,.05,.03,3),chrome,s*.65,.71,gz-.03,false);const h=add(rbox(.26,.12,.04,.025,3),lamp,s*.65,.71,gz,false);
  const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:'#ffffff',transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.75}));sp.scale.set(.8,.5,1);sp.position.set(s*.65,.71,gz+.12);G.add(sp);
  // meglenki
  add(new T.CylinderGeometry(.06,.06,.04,20).rotateX(Math.PI/2),lamp,s*.55,.37,L/2+.1,false);
  const sp2=sp.clone();sp2.scale.set(.35,.26,1);sp2.position.set(s*.55,.37,L/2+.18);G.add(sp2);
  // zadnje luči
  add(rbox(.34,.16,.04,.03,3),lampRed,s*.6,.72,-L/2-.005,false);
  // smerniki
  add(rbox(.1,.06,.03,.015,2),amber,s*.86,.56,L/2-.02,false)}
 // registrska tablica brez napisov
 add(new T.BoxGeometry(.5,.12,.01),new T.MeshStandardMaterial({color:'#e8ecef',roughness:.6}),0,.38,L/2+.1,false);
 // zadnji spojler na strehi
 const sy=CY+CH/2-.02,sz=CZ-CD/2+.22;
 add(rbox(CW*.94,.045,.34,.02,4),trim,0,sy+.13,sz-.12);for(const s of[-1,1]){add(new T.BoxGeometry(.05,.12,.16),trim,s*.55,sy+.06,sz-.02);add(new T.BoxGeometry(.04,.12,.36),trim,s*CW*.46,sy+.14,sz-.12)}
 // svetlobni lok na strehi
 add(rbox(.95,.07,.12,.03,3),trim,0,CY+CH/2+.08,CZ+CD*.25);for(let i=-3;i<=3;i++){add(rbox(.11,.05,.03,.012,2),o.roofLight?new T.MeshStandardMaterial({color:'#fff',emissive:o.roofLight,emissiveIntensity:2}):lamp,i*.125,CY+CH/2+.085,CZ+CD*.25+.06,false)}
 const rs=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:o.roofLight||'#ffffff',transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.4}));rs.scale.set(1.5,.35,1);rs.position.set(0,CY+CH/2+.09,CZ+CD*.25+.1);G.add(rs);
 // kolesa: guma (lathe), platišče z 8 kraki
 const prof=[];const R=.38,Wd=.29;for(let i=0;i<=16;i++){const a=i/16*Math.PI;prof.push(new T.Vector2(R-.07+Math.sin(a)*.07,(i/16-.5)*Wd))}prof.unshift(new T.Vector2(.22,-Wd/2));prof.push(new T.Vector2(.22,Wd/2));
 const tyreG=new T.LatheGeometry(prof,40);tyreG.rotateZ(Math.PI/2);
 for(const sx of[-1,1])for(const sz of[-1,1]){const wg=new T.Group();wg.position.set(sx*(W/2-.03),.38,sz*1.14);G.add(wg);
  const ty=new T.Mesh(tyreG,tyre);ty.castShadow=true;wg.add(ty);
  // temno ohišje kolesa na boku
  const well=new T.Mesh(new T.CircleGeometry(.43,32),new T.MeshBasicMaterial({color:'#15181c'}));well.rotation.y=sx*Math.PI/2;well.position.set(-sx*.06,.04,0);wg.add(well);
  const face=sx*(Wd/2-.02);
  const disc=new T.Mesh(new T.CylinderGeometry(.25,.25,.03,40).rotateZ(Math.PI/2),trim);disc.position.x=face-sx*.04;wg.add(disc);
  const lip=new T.Mesh(new T.TorusGeometry(.265,.02,8,40).rotateY(Math.PI/2),rim);lip.position.x=face;wg.add(lip);
  for(let k=0;k<8;k++){const sp=new T.Mesh(new T.BoxGeometry(.03,.22,.05),rim);sp.position.set(face-sx*.015,Math.cos(k/8*Math.PI*2)*.13,Math.sin(k/8*Math.PI*2)*.13);sp.rotation.x=k/8*Math.PI*2;wg.add(sp)}
  const hub=new T.Mesh(new T.CylinderGeometry(.07,.07,.05,20).rotateZ(Math.PI/2),rim);hub.position.x=face-sx*.01;wg.add(hub)}
 // r128 nima upravljanja barv: hex barve pretvori v linearne (sicer so avti pastelni)
 const seen=new Set();G.traverse(m=>{[].concat(m.material||[]).forEach(mt=>{if(seen.has(mt))return;seen.add(mt);if(mt.color)mt.color.convertSRGBToLinear();if(mt.emissive)mt.emissive.convertSRGBToLinear()})});
 return G}
window.Cars={makeCar,rbox};
})();
