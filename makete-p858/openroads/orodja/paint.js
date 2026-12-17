// Risalnik ozadij pokalov OPEN ROADS (Canvas 2D, postopkovno; brez zunanjih slik).
(function(){
const R=s=>{s>>>=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function N1(seed){const r=R(seed),g=[];for(let i=0;i<4096;i++)g.push(r()*2-1);
 const v=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return g[i&4095]*(1-u)+g[(i+1)&4095]*u};
 return (x,o=5,p=.5)=>{let a=0,m=1,s=0,fr=1;for(let k=0;k<o;k++){a+=v(x*fr+k*31.7)*m;s+=m;m*=p;fr*=2.03}return a/s}}
function N2(seed){const r=R(seed),P=new Uint8Array(512),G=[];for(let i=0;i<256;i++){P[i]=i;G.push(r()*2-1)}for(let i=255;i>0;i--){const j=r()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i];
 const h=(x,y)=>G[P[P[x&255]+(y&255)]];
 const v=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy);
  const a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return (a*(1-u)+b*u)*(1-w)+(c*(1-u)+d*u)*w};
 return (x,y,o=4)=>{let a=0,m=1,s=0,f=1;for(let k=0;k<o;k++){a+=v(x*f,y*f)*m;s+=m;m*=.5;f*=2.1}return a/s}}
const hex=c=>{c=c.replace('#','');return [parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]};
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'};
const rgba=(c,a)=>{c=hex(c);return `rgba(${c[0]},${c[1]},${c[2]},${a})`};

function sky(c,W,H,stops,sun){const g=c.createLinearGradient(0,0,0,H*.75);stops.forEach(([t,col])=>g.addColorStop(t,col));c.fillStyle=g;c.fillRect(0,0,W,H);
 if(sun){const r=c.createRadialGradient(sun.x,sun.y,0,sun.x,sun.y,sun.r*7);r.addColorStop(0,rgba(sun.c,.95));r.addColorStop(.08,rgba(sun.c,.7));r.addColorStop(.35,rgba(sun.c,.22));r.addColorStop(1,rgba(sun.c,0));
  c.fillStyle=r;c.fillRect(0,0,W,H);if(sun.disc){c.fillStyle='#fffbe8';c.beginPath();c.arc(sun.x,sun.y,sun.r,0,7);c.fill()}}}
function stars(c,W,H,n,rng,ymax){for(let i=0;i<n;i++){const x=rng()*W,y=rng()*ymax,a=(1-y/ymax)*.9*rng();c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(x,y,rng()<.1?2:1.2,rng()<.1?2:1.2)}}
// oblak: skupek krogov, senca spodaj, svetloba proti soncu
function cloud(c,x,y,w,h,rng,col,sh,hi,sunx){const n=14+rng()*16|0,bl=[];for(let i=0;i<n;i++){const t=rng(),bx=x+(t-.5)*w,by=y-Math.sin(t*Math.PI)*h*(.3+rng()*.7)+rng()*h*.2,br=h*(.25+rng()*.45)*Math.sin(t*Math.PI*.9+.2);bl.push([bx,by,Math.max(br,h*.12)])}
 c.save();c.filter='blur(1.2px)';c.fillStyle=sh;bl.forEach(([a,b,r])=>{c.beginPath();c.arc(a,b+r*.18,r,0,7);c.fill()});
 c.fillStyle=col;bl.forEach(([a,b,r])=>{c.beginPath();c.arc(a,b,r*.92,0,7);c.fill()});
 const dx=Math.sign((sunx??x)-x)*.25;c.fillStyle=hi;bl.forEach(([a,b,r])=>{c.beginPath();c.arc(a+r*dx,b-r*.3,r*.55,0,7);c.fill()});c.restore()}
function clouds(c,W,rng,n,y0,y1,col,sh,hi,sunx,sc=1){for(let i=0;i<n;i++){const y=y0+(y1-y0)*rng(),w=(60+rng()*200)*sc*(1+(y-y0)/(y1-y0+1)*.3);cloud(c,rng()*W,y,w,w*.22,rng,col,sh,hi,sunx)}}
// gorska plast: greben f(x) -> y; senčenje z navpičnimi potezami, sneg nad mejo
function range(c,W,H,f,o){const {top,bot,lit,shade,snow,snowY,sunL=true,haze,hazeA=0,streak=1,base=H,seed=1}=o;const n2=N2(seed);
 c.save();c.beginPath();c.moveTo(0,base);for(let x=0;x<=W;x+=2)c.lineTo(x,f(x));c.lineTo(W,base);c.closePath();
 const g=c.createLinearGradient(0,Math.min(...[0,W/4,W/2,W*.75,W].map(f)),0,base);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fill();c.clip();
 if(streak){for(let x=0;x<=W;x+=1.5){const y=f(x),s=(f(x+3)-f(x-3))/6,face=sunL?s>0:s<0,len=Math.min(140,(base-y)*(.06+.3*Math.abs(n2(x*.03,7))))*streak;
  const k=Math.min(1,Math.abs(s)*1.6);c.strokeStyle=face?rgba(lit,.08+.28*k):rgba(shade,.1+.3*k);c.lineWidth=2;c.beginPath();c.moveTo(x,y);
  const w=n2(x*.02,3)*14;c.quadraticCurveTo(x+w*.5,y+len*.5,x+w,y+len);c.stroke();
  // žlebovi
  const gq=n2(x*.09,y*.01+2);if(gq>.25){c.strokeStyle=rgba(shade,.18*gq);c.beginPath();c.moveTo(x,y+4);c.lineTo(x+w*.7,y+len*.8);c.stroke()}}}
 if(snow){for(let x=0;x<=W;x+=1.2){const y=f(x);if(y>snowY)continue;const s=(f(x+3)-f(x-3))/6,face=sunL?s>0:s<0;
  const d=(snowY-y)*(.35+.65*Math.max(0,.5+n2(x*.05,11)))+n2(x*.3,5)*6;c.strokeStyle=face?rgba('#ffffff',.92):rgba(snow,.85);c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+n2(x*.03,9)*6,y+Math.max(0,d));c.stroke()}}
 if(haze){const h=c.createLinearGradient(0,0,0,base);h.addColorStop(0,rgba(haze,hazeA*.4));h.addColorStop(1,rgba(haze,hazeA));c.fillStyle=h;c.fillRect(0,0,W,base)}
 c.restore()}
function mist(c,W,y,h,col,a){const g=c.createLinearGradient(0,y-h,0,y+h);g.addColorStop(0,rgba(col,0));g.addColorStop(.5,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(0,y-h,W,h*2)}
// drevesa
function pine(c,x,y,h,dk,md,lt,rng){c.fillStyle='#4a3424';c.fillRect(x-h*.03,y-h*.18,h*.06,h*.2);const n=5+rng()*3|0;
 for(let i=0;i<n;i++){const t=i/n,yy=y-h*.12-t*h*.86,w=h*(.36*(1-t)+.06);c.fillStyle=dk;c.beginPath();c.moveTo(x-w,yy);c.lineTo(x,yy-h*.26);c.lineTo(x+w,yy);c.quadraticCurveTo(x,yy+h*.05,x-w,yy);c.fill();
  c.fillStyle=md;c.beginPath();c.moveTo(x-w*.9,yy-1);c.lineTo(x,yy-h*.25);c.lineTo(x+w*.15,yy-h*.03);c.fill();c.fillStyle=lt;c.beginPath();c.moveTo(x-w*.55,yy-h*.06);c.lineTo(x-w*.05,yy-h*.22);c.lineTo(x-w*.05,yy-h*.08);c.fill()}}
function bush(c,x,y,r,dk,md,lt,rng,n=9){for(let i=0;i<n;i++){const a=rng()*Math.PI,rr=r*(.45+rng()*.45),bx=x+Math.cos(a)*r*.7*(rng()*2-1),by=y-r*.5-Math.sin(a)*r*.5;
 c.fillStyle=dk;c.beginPath();c.arc(bx,by,rr,0,7);c.fill()}
 for(let i=0;i<n;i++){const bx=x+(rng()-.6)*r*1.1,by=y-r*.75-rng()*r*.5,rr=r*(.25+rng()*.3);c.fillStyle=md;c.beginPath();c.arc(bx,by,rr,0,7);c.fill();c.fillStyle=lt;c.beginPath();c.arc(bx-rr*.25,by-rr*.3,rr*.5,0,7);c.fill()}}
function tree(c,x,y,h,dk,md,lt,rng){c.strokeStyle='#4b3526';c.lineWidth=h*.06;c.beginPath();c.moveTo(x,y);c.lineTo(x+h*.02,y-h*.5);c.stroke();bush(c,x,y-h*.35,h*.42,dk,md,lt,rng,12)}
function acacia(c,x,y,s,dk,md,lt,rng){c.strokeStyle='#3d2c22';c.lineCap='round';
 const br=[[0,-.45,-.32,-.78],[0,-.45,.36,-.74],[-.05,-.55,-.05,-.8],[.12,-.6,.2,-.82]];c.lineWidth=s*.05;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*.04,y-s*.25,x,y-s*.45);c.stroke();
 c.lineWidth=s*.028;br.forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(x+a*s,y+b*s);c.quadraticCurveTo(x+(a+d)/2*s,y+(b+e)/2*s-s*.05,x+d*s,y+e*s);c.stroke()});
 for(let L=0;L<3;L++){const col=[dk,md,lt][L];c.fillStyle=col;for(let i=0;i<26;i++){const t=rng()*2-1,cx=x+t*s*.62,cy=y-s*.8-(1-t*t)*s*.12-(L*s*.035)+rng()*s*.05,w=s*(.18+rng()*.14)*(1-L*.25),hh=w*.32;
  if(L==2&&t>.1)continue;c.beginPath();c.ellipse(cx,cy,w,hh,0,0,7);c.fill()}}}
function palm(c,x,y,h,lean,dk,md,rng){c.strokeStyle='#6b543c';c.lineWidth=h*.045;c.lineCap='round';const tx=x+lean*h*.35,ty=y-h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+lean*h*.05,y-h*.6,tx,ty);c.stroke();
 c.strokeStyle='rgba(60,45,30,.6)';c.lineWidth=1;for(let i=1;i<10;i++){const t=i/10,px=x+(tx-x)*t*t,py=y-h*t;c.beginPath();c.moveTo(px-h*.02,py);c.lineTo(px+h*.02,py-2);c.stroke()}
 for(let i=0;i<9;i++){const a=-Math.PI/2+(i/8-.5)*3.6+rng()*.2,L=h*(.38+rng()*.12),ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L*.55+L*.25;
  for(const [col,wd] of [[dk,3.2],[md,1.6]]){c.strokeStyle=col;c.lineWidth=wd;c.beginPath();c.moveTo(tx,ty);const mx=(tx+ex)/2,my=Math.min(ty,ey)-L*.2;c.quadraticCurveTo(mx,my,ex,ey);c.stroke();
   for(let k=2;k<12;k++){const t=k/12,u=1-t,px=u*u*tx+2*u*t*mx+t*t*ex,py=u*u*ty+2*u*t*my+t*t*ey,ll=L*.16*(1-t*.6);c.lineWidth=wd*.7;c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a+1.6)*ll*.4,py+ll);c.moveTo(px,py);c.lineTo(px+Math.cos(a-1.6)*ll*.4,py+ll*.9);c.stroke()}}}}
function grass(c,x,y,h,cols,rng,n=7){for(let i=0;i<n;i++){c.strokeStyle=cols[rng()*cols.length|0];c.lineWidth=1+rng()*1.2;const dx=(rng()-.5)*h*.8;c.beginPath();c.moveTo(x+(rng()-.5)*h*.3,y);c.quadraticCurveTo(x+dx*.3,y-h*.6,x+dx,y-h*(.6+rng()*.5));c.stroke()}}
function speckle(c,W,y0,y1,n,cols,rng,sz=2){for(let i=0;i<n;i++){const y=y0+(y1-y0)*Math.pow(rng(),.8),s=sz*(.4+(y-y0)/(y1-y0))*(.5+rng());c.fillStyle=cols[rng()*cols.length|0];c.beginPath();c.ellipse(rng()*W,y,s*1.6,s*.6,0,0,7);c.fill()}}
function rock(c,x,y,s,lt,dk){c.fillStyle=dk;c.beginPath();c.moveTo(x-s,y);c.lineTo(x-s*.7,y-s*.55);c.lineTo(x-s*.1,y-s*.8);c.lineTo(x+s*.6,y-s*.5);c.lineTo(x+s,y);c.fill();c.fillStyle=lt;c.beginPath();c.moveTo(x-s*.7,y-s*.55);c.lineTo(x-s*.1,y-s*.8);c.lineTo(x+s*.2,y-s*.35);c.lineTo(x-s*.5,y-s*.2);c.fill()}
// cesta v perspektivi: seznam točk (x,y,polširina)
function road(c,pts,asph,edge,line,dash=true){c.save();c.fillStyle=edge;c.beginPath();pts.forEach(([x,y,w],i)=>i?c.lineTo(x-w*1.12,y):c.moveTo(x-w*1.12,y));for(let i=pts.length-1;i>=0;i--){const[x,y,w]=pts[i];c.lineTo(x+w*1.12,y)}c.fill();
 c.fillStyle=asph;c.beginPath();pts.forEach(([x,y,w],i)=>i?c.lineTo(x-w,y):c.moveTo(x-w,y));for(let i=pts.length-1;i>=0;i--){const[x,y,w]=pts[i];c.lineTo(x+w,y)}c.fill();
 if(line){c.strokeStyle=line;for(let i=1;i<pts.length;i++){const[a,b,w]=pts[i-1],[d,e]=pts[i];if(dash&&i%2)continue;c.lineWidth=Math.max(.6,w*.035);c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}}c.restore()}
function curve(p0,p1,p2,p3,n){const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([0,1,2].map(k=>u*u*u*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t*t*t*p3[k]))}return o}
function vign(c,W,H,a=.35){const g=c.createRadialGradient(W/2,H*.55,H*.3,W/2,H*.55,H*1.05);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,10,30,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
function ground(c,W,H,y0,top,bot){const g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,y0,W,H-y0)}
function texture(c,W,y0,H,seed,a,cols){const n=N2(seed);for(let y=y0;y<H;y+=2){const sc=.004+.03*(1-(y-y0)/(H-y0));for(let x=0;x<W;x+=3){const v=n(x*sc*3,y*.05);if(Math.abs(v)<.12)continue;c.fillStyle=rgba(v>0?cols[0]:cols[1],a*Math.min(1,Math.abs(v)*2));c.fillRect(x,y,3,2)}}}

const P={};
// 1) Evropa in Kavkaz: Alpe, smrekovi gozdovi, travniki, serpentina; popoldansko sonce
P.evropa=(c,W,H)=>{const r=R(11),n=N1(3),HZ=H*.5;
 sky(c,W,H,[[0,'#2d64b8'],[.45,'#6fa2dc'],[.8,'#d9e6f2'],[1,'#f6e9d0']],{x:W*.82,y:H*.16,r:16,c:'#fff3c8',disc:1});
 clouds(c,W,r,7,H*.07,H*.24,'#f4f7fb','#b9c8dc','#ffffff',W*.82,1.2);
 range(c,W,H,x=>H*.27+n(x*.004+1.5,6)*90-Math.abs(n(x*.011,3))*80,{top:'#8ea6c4',bot:'#b8c9dc',lit:'#ffffff',shade:'#5d7396',snow:'#c9d8ea',snowY:H*.34,base:HZ,seed:4,sunL:false});
 range(c,W,H,x=>H*.33+n(x*.006+9,6)*70-Math.abs(n(x*.017+4,2))*45,{top:'#6d8aa8',bot:'#7f9a8c',lit:'#f5f0de',shade:'#465a78',snow:'#b8cbe0',snowY:H*.36,base:HZ+20,seed:5,sunL:false,haze:'#bcd0e4',hazeA:.25});
 range(c,W,H,x=>H*.43+n(x*.005+20,5)*40,{top:'#5f8a4a',bot:'#3f6a38',lit:'#b8d27a',shade:'#2a4a2c',base:H*.62,seed:6,sunL:false,haze:'#a9c2d6',hazeA:.18,streak:.5});
 // gozdovi na pobočju
 for(let i=0;i<260;i++){const x=r()*W,y=H*.43+n(x*.005+20,5)*40+8+r()*60,h=12+r()*10;pine(c,x,y,h,'#1f3d27','#2f5a35','#4f7d43',r)}
 // zaselek (hiške brez napisov)
 for(let i=0;i<5;i++){const x=W*.12+i*26+r()*10,y=H*.535+r()*6;c.fillStyle='#efe6d4';c.fillRect(x,y-12,20,12);c.fillStyle='#a9483a';c.beginPath();c.moveTo(x-3,y-12);c.lineTo(x+10,y-21);c.lineTo(x+23,y-12);c.fill();c.fillStyle='#6b5040';c.fillRect(x+4,y-8,4,5)}
 // travnik
 range(c,W,H,x=>H*.55+n(x*.004+33,4)*18,{top:'#7fae4a',bot:'#4f8a36',lit:'#cfe08a',shade:'#3f6a2c',base:H,seed:8,streak:.3,sunL:false});
 // serpentina v daljavi
 road(c,curve([W*.98,H*.47,3],[W*.6,H*.5,5],[W*.95,H*.55,8],[W*.55,H*.6,14],18),'#6f7378','#d9d2c0','#f4f4f0');
 for(let i=0;i<90;i++){const x=r()*W,y=H*.57+r()*H*.05;pine(c,x,y,22+r()*16,'#1c3a24','#2c5532','#4c7a40',r)}
 for(let i=0;i<14;i++){const x=r()*W,y=H*.6+r()*14;tree(c,x,y,40+r()*20,'#2c5a2a','#4a8a3a','#8fc05a',r)}
 // cesta spredaj (avti stojijo na njej)
 ground(c,W,H,H*.63,'#77a645','#3f7a2c');texture(c,W,H*.63,H,9,.35,['#a8cc64','#2f5a22']);
 const RD=[[W*.5,H*.63,W*.36],[W*.5,H,W*.95]];c.fillStyle='#d8cfb8';c.beginPath();c.moveTo(-W*.1,H*.66);c.lineTo(W*1.1,H*.64);c.lineTo(W*1.1,H);c.lineTo(-W*.1,H);c.fill();
 const ag=c.createLinearGradient(0,H*.66,0,H);ag.addColorStop(0,'#6c7076');ag.addColorStop(1,'#3d4249');c.fillStyle=ag;c.beginPath();c.moveTo(-W*.1,H*.672);c.lineTo(W*1.1,H*.652);c.lineTo(W*1.1,H);c.lineTo(-W*.1,H);c.fill();
 texture(c,W,H*.66,H,12,.18,['#9aa0a8','#2a2e33']);speckle(c,W,H*.67,H,900,['rgba(255,255,255,.08)','rgba(0,0,0,.12)'],r,1.4);
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=4;c.beginPath();c.moveTo(-W*.1,H*.69);c.lineTo(W*1.1,H*.67);c.stroke();
 // varnostna ograja ob cesti
 c.strokeStyle='#c9ced4';c.lineWidth=5;c.beginPath();c.moveTo(-10,H*.648);c.lineTo(W+10,H*.628);c.stroke();for(let x=0;x<W;x+=46){c.fillStyle='#8e959c';c.fillRect(x,H*.648-(x/W)*H*.02-2,4,16)}
 for(let i=0;i<60;i++)grass(c,r()*W,H*.655-r()*8,10+r()*14,['#5d9a3a','#8cbc56','#3f7a2c'],r);
 // cvetlice
 for(let i=0;i<140;i++){c.fillStyle=['#fff','#f5d64a','#c77dd6','#ff8f8f'][i%4];c.beginPath();c.arc(r()*W,H*.6+r()*H*.04,1.4+r()*1.2,0,7);c.fill()}
 vign(c,W,H,.3)};
// 2) Azija in Tihi ocean: kraški stolpi v megli, terase, palme, morje
P.azija=(c,W,H)=>{const r=R(21),n=N1(7),n2=N2(8);
 sky(c,W,H,[[0,'#3a6fae'],[.4,'#8fb7d8'],[.75,'#f2d9b8'],[1,'#ffe8c2']],{x:W*.25,y:H*.3,r:14,c:'#ffe7b0',disc:1});
 clouds(c,W,r,6,H*.06,H*.2,'#fbf2e6','#c9bfc6','#fffaf0',W*.25,1.1);
 const tower=(cx,base,w,h,col,lit,shd,veg,hz)=>{const f=x=>{const t=(x-cx)/w;if(Math.abs(t)>1)return base;const s=Math.pow(1-Math.pow(Math.abs(t),2.6),.55);return base-h*s-n(x*.05+cx)*h*.06};
  range(c,W,H,f,{top:col,bot:col,lit,shade:shd,base,seed:(cx|0)+3,sunL:true,haze:hz,hazeA:.0});
  c.save();for(let x=cx-w;x<cx+w;x+=2){const y=f(x);if(y>=base-2)continue;for(let k=0;k<3;k++){c.fillStyle=rgba(veg[k%3],.7);c.beginPath();c.arc(x+r()*4,y+2+r()*(base-y)*.35*(k?r():.3),2+r()*3,0,7);c.fill()}}c.restore()};
 const L=[[H*.52,'#a9b9c8','#c6d3de','#8a9db2',['#9fb2b0','#b6c6c2','#8aa0a0'],8],[H*.58,'#7e98a4','#a8c0c4','#5e7889',['#6f9284','#8ab092','#5a7c70'],7],[H*.66,'#53706a','#8fb39a','#3b5650',['#3f6e48','#5d9256','#2e5838'],6]];
 L.forEach(([b,col,lit,shd,veg,k],li)=>{for(let i=0;i<k;i++){const cx=r()*W*1.1-W*.05,w=28+r()*55+li*12,h=90+r()*140+li*30;tower(cx,b,w,h,col,lit,shd,veg)}mist(c,W,b-10,38,'#e9eef0',.75-li*.15)});
 // terase riža
 const ty=H*.66;for(let i=0;i<9;i++){const y=ty+i*9;c.fillStyle=i%2?'#7fb24a':'#9cc65a';c.beginPath();c.moveTo(-10,y);for(let x=0;x<=W+10;x+=10)c.lineTo(x,y+Math.sin(x*.01+i*.7)*6);c.lineTo(W+10,H);c.lineTo(-10,H);c.fill();
  c.strokeStyle='rgba(255,255,230,.5)';c.lineWidth=1.2;c.beginPath();for(let x=0;x<=W+10;x+=10)c[x?'lineTo':'moveTo'](x,y+Math.sin(x*.01+i*.7)*6);c.stroke()}
 // morski zaliv desno
 c.fillStyle='#5aa8c8';c.beginPath();c.moveTo(W*.62,H*.665);c.quadraticCurveTo(W*.8,H*.64,W+5,H*.655);c.lineTo(W+5,H*.71);c.quadraticCurveTo(W*.8,H*.7,W*.62,H*.665);c.fill();
 for(let i=0;i<40;i++){c.fillStyle='rgba(255,255,255,.6)';c.fillRect(W*.66+r()*W*.34,H*.66+r()*H*.04,6+r()*10,1)}
 // tla in cesta (rdečkast asfalt, mokri robovi)
 ground(c,W,H,H*.72,'#6e9a3e','#355c25');texture(c,W,H*.72,H,13,.3,['#9cc65a','#24461c']);
 const ag=c.createLinearGradient(0,H*.74,0,H);ag.addColorStop(0,'#77706c');ag.addColorStop(1,'#43403f');c.fillStyle=ag;c.beginPath();c.moveTo(-10,H*.75);c.lineTo(W+10,H*.735);c.lineTo(W+10,H);c.lineTo(-10,H);c.fill();
 texture(c,W,H*.74,H,14,.16,['#a7a09a','#2a2624']);speckle(c,W,H*.75,H,700,['rgba(255,255,255,.07)','rgba(0,0,0,.1)'],r,1.3);
 c.strokeStyle='#f2c230';c.lineWidth=3;c.beginPath();c.moveTo(-10,H*.762);c.lineTo(W+10,H*.748);c.stroke();
 // odsevi (mokra cesta)
 for(let i=0;i<20;i++){c.fillStyle='rgba(200,220,240,.06)';c.beginPath();c.ellipse(r()*W,H*.8+r()*H*.18,40+r()*60,3+r()*3,0,0,7);c.fill()}
 // palme in grmi
 for(let i=0;i<18;i++)bush(c,r()*W,H*.735+r()*6,10+r()*10,'#1f4a26','#2f6e34','#6aa84a',r);
 [[W*.04,H*.75,170,.35],[W*.13,H*.74,130,.2],[W*.93,H*.745,160,-.35],[W*.84,H*.74,110,-.15],[W*.7,H*.735,80,.1]].forEach(([x,y,h,l])=>palm(c,x,y,h,l,'#1d4a22','#3d7f36',r));
 vign(c,W,H,.3)};
// 3) Amerike in Afrika: savana, mizaste gore, akacije, v daljavi zasnežen vulkan
P.amerike=(c,W,H)=>{const r=R(31),n=N1(13);
 sky(c,W,H,[[0,'#1f4f9c'],[.4,'#5d8fd0'],[.72,'#e9c79a'],[1,'#f7c27a']],{x:W*.7,y:H*.4,r:15,c:'#ffd79a',disc:1});
 clouds(c,W,r,8,H*.08,H*.33,'#f8efe2','#c99a8e','#fff6ea',W*.7,1.15);
 // vulkan
 const vx=W*.28;range(c,W,H,x=>{const t=Math.abs(x-vx)/(W*.33);return H*.5-Math.max(0,(1-Math.pow(t,1.2)))*H*.24+Math.max(0,.06-t*.0)*0+n(x*.02)*4-(t<.12?0:0)+(t<.1?H*.012:0)},{top:'#8a93b4',bot:'#b4a7a6',lit:'#ffeedd',shade:'#6c6f92',snow:'#c8cde4',snowY:H*.32,base:H*.56,seed:3,sunL:false,haze:'#e4c9a8',hazeA:.3});
 // mizaste gore
 const mesa=(cx,w,h,b)=>x=>{const t=Math.abs(x-cx)/w;if(t>1.6)return b;const top=b-h;if(t<1)return top+n(x*.03+cx)*5+(t>.85?(t-.85)*h*.6:0);return top+h*Math.pow((t-1)/.6,.7)+n(x*.05)*6};
 [[W*.55,W*.17,H*.13,H*.58],[W*.95,W*.14,H*.11,H*.58]].forEach(([cx,w,h,b],i)=>range(c,W,H,mesa(cx,w,h,b),{top:'#a8674e',bot:'#7a5a50',lit:'#f1b98a',shade:'#5d4550',base:b+4,seed:20+i,sunL:false,haze:'#dcb594',hazeA:.18}));
 range(c,W,H,x=>H*.575+n(x*.007+40,4)*10,{top:'#8a8458',bot:'#b49a5e',lit:'#e8d090',shade:'#6c6448',base:H*.7,seed:9,streak:.3,sunL:false,haze:'#e2c59c',hazeA:.25});
 // savana: zlata trava
 ground(c,W,H,H*.6,'#c9a35a','#9a6e3a');texture(c,W,H*.6,H,15,.35,['#e6c47a','#6e4a2a']);
 for(let i=0;i<45;i++){const x=r()*W,y=H*.6+r()*H*.03;acacia(c,x,y,14+r()*12,'#3b4a22','#5d6e30','#7e8f42',r)}
 for(let i=0;i<30;i++)bush(c,r()*W,H*.61+r()*H*.03,5+r()*5,'#5a5a2a','#7a7638','#9a9448',r,6);
 [[W*.1,H*.68,120],[W*.86,H*.665,100],[W*.66,H*.64,46]].forEach(([x,y,s])=>acacia(c,x,y,s,'#2f3d1c','#4d6128','#7c8f3e',r));
 // prašna zemljena tla (avti)
 const dg=c.createLinearGradient(0,H*.68,0,H);dg.addColorStop(0,'#b07a48');dg.addColorStop(1,'#6e4428');c.fillStyle=dg;c.beginPath();c.moveTo(-10,H*.7);
 for(let x=0;x<=W+10;x+=20)c.lineTo(x,H*.69+n(x*.01+70,3)*10);c.lineTo(W+10,H);c.lineTo(-10,H);c.fill();
 texture(c,W,H*.7,H,16,.3,['#d9a56a','#4a2c18']);speckle(c,W,H*.7,H,1200,['#5e3a22','#d6a774','#8a5a36','#f0c896'],r,1.6);
 for(let i=0;i<40;i++)rock(c,r()*W,H*.72+r()*H*.28,3+r()*6,'#c8a07a','#6a4a34');
 for(let i=0;i<90;i++)grass(c,r()*W,H*.69+r()*12,10+r()*16,['#d6b066','#b8903e','#e8cc84'],r);
 // prah
 for(let i=0;i<10;i++){const g=c.createRadialGradient(0,0,0,0,0,1);c.save();const x=r()*W,y=H*.74+r()*H*.08;c.translate(x,y);c.scale(90+r()*80,20+r()*16);g.addColorStop(0,'rgba(240,210,170,.28)');g.addColorStop(1,'rgba(240,210,170,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}
 vign(c,W,H,.3)};
// 4) Na čas (vzponi): strma gorska stena s serpentinami, mrak
P.cas=(c,W,H)=>{const r=R(41),n=N1(17);
 sky(c,W,H,[[0,'#1c2350'],[.35,'#5a4a8a'],[.62,'#e0798a'],[.85,'#ffb070'],[1,'#ffd08a']],{x:W*.18,y:H*.46,r:15,c:'#ffb070',disc:0});
 stars(c,W,H,90,r,H*.2);clouds(c,W,r,6,H*.12,H*.3,'#e78a8e','#7a4f86','#ffc08a',W*.18,1.3);
 range(c,W,H,x=>H*.2+Math.abs(x-W*.62)*.32+n(x*.01,6)*35-Math.abs(n(x*.03,3))*25,{top:'#6a5a86',bot:'#8a6a7a',lit:'#ffb48a',shade:'#3a3560',snow:'#a99cc8',snowY:H*.3,base:H*.72,seed:41,sunL:true});
 // serpentina na steni (osvetljena cesta)
 const z=[];let x=W*.42,y=H*.66;for(let i=0;i<9;i++){const nx=i%2?W*.42+i*6:W*.8-i*10,ny=y-H*.045;z.push([x,y],[nx,ny]);x=nx;y=ny}
 c.lineCap='round';c.strokeStyle='rgba(60,40,60,.6)';c.lineWidth=7;c.beginPath();z.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](a,b));c.stroke();
 c.strokeStyle='#cfb9b8';c.lineWidth=4;c.stroke();c.strokeStyle='rgba(255,220,150,.9)';c.lineWidth=1.2;c.setLineDash([3,4]);c.stroke();c.setLineDash([]);
 for(let i=0;i<26;i++){const t=r(),k=(z.length-1)*t|0,[a,b]=z[k],[d,e]=z[k+1],f=r();c.fillStyle='rgba(255,236,190,.95)';c.beginPath();c.arc(a+(d-a)*f,b+(e-b)*f,1.4,0,7);c.fill()}
 range(c,W,H,x=>H*.62+n(x*.006+50,5)*30,{top:'#4a3c5a',bot:'#2e2a40',lit:'#d88a7a',shade:'#221d33',base:H,seed:42,sunL:true});
 for(let i=0;i<70;i++)pine(c,r()*W,H*.64+r()*H*.06,14+r()*14,'#1a1a2c','#262640','#4a3a5a',r);
 // skalnata tla in cesta s startno črto
 const ag=c.createLinearGradient(0,H*.7,0,H);ag.addColorStop(0,'#5d5566');ag.addColorStop(1,'#2e2b36');c.fillStyle=ag;c.beginPath();c.moveTo(-10,H*.715);c.lineTo(W+10,H*.7);c.lineTo(W+10,H);c.lineTo(-10,H);c.fill();
 texture(c,W,H*.71,H,18,.18,['#9a8aa0','#1c1a22']);speckle(c,W,H*.72,H,700,['rgba(255,220,200,.07)','rgba(0,0,0,.12)'],r,1.3);
 // šahovnica starta
 for(let i=0;i<34;i++)for(let j=0;j<2;j++){if((i+j)%2)continue;const x0=i*W/30-10,y0=H*.77+j*7-i*.4;c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+W/30,y0-.4);c.lineTo(x0+W/30-2,y0+7);c.lineTo(x0-2,y0+7);c.fill()}
 for(let i=0;i<20;i++)rock(c,r()*W,H*.7+r()*6,4+r()*10,'#8a6a7a','#3a3046');
 vign(c,W,H,.35)};
// 5) Svetovni pokal: modra ura, vulkan nad morjem, gozd, mestne luči
P.svet=(c,W,H)=>{const r=R(51),n=N1(19);
 sky(c,W,H,[[0,'#0b1840'],[.35,'#25407a'],[.6,'#9a6a8a'],[.78,'#f09a6a'],[1,'#ffc27a']],{x:W*.62,y:H*.52,r:14,c:'#ff9e5a',disc:0});
 stars(c,W,H,220,r,H*.35);clouds(c,W,r,5,H*.18,H*.36,'#d98a86','#4a3e70','#ffb08a',W*.62,1.6);
 const vx=W*.6;range(c,W,H,x=>{const t=Math.abs(x-vx)/(W*.42);return H*.55-Math.max(0,1-Math.pow(t,1.15))*H*.29+(t<.07?H*.008:0)+n(x*.02)*3},{top:'#4a4f84',bot:'#6a5a86',lit:'#ffc6a0',shade:'#2a2d5a',snow:'#9ea4d4',snowY:H*.38,base:H*.6,seed:51,sunL:false,haze:'#e0907a',hazeA:.25});
 // morje z odsevom
 const sg=c.createLinearGradient(0,H*.58,0,H*.68);sg.addColorStop(0,'#c87a7a');sg.addColorStop(1,'#3a3f74');c.fillStyle=sg;c.fillRect(0,H*.585,W,H*.1);
 for(let i=0;i<120;i++){const y=H*.59+r()*H*.08,w=4+r()*18;c.fillStyle=`rgba(255,200,150,${.15+.5*r()*(1-Math.abs(r()-.5))})`;c.fillRect(vx-60+r()*120*(1+(y-H*.59)/30),y,w,1)}
 range(c,W,H,x=>H*.63+n(x*.006+60,5)*22,{top:'#1e2a44',bot:'#141c30',lit:'#6a5a7a',shade:'#0c1222',base:H,seed:52,streak:.4});
 // obalno mesto z lučmi
 for(let i=0;i<260;i++){const x=r()*W,y=H*.6+r()*H*.035;c.fillStyle=['#ffd98a','#ffefc0','#ffb060','#bfe0ff'][r()*4|0];c.globalAlpha=.5+r()*.5;c.fillRect(x,y,1.6,1.6);c.globalAlpha=1}
 for(let i=0;i<90;i++)pine(c,r()*W,H*.65+r()*H*.05,18+r()*18,'#0e1626','#18233a','#2e3a5a',r);
 // tla in cesta, svetlobne sledi
 const ag=c.createLinearGradient(0,H*.7,0,H);ag.addColorStop(0,'#3a3f56');ag.addColorStop(1,'#1c2030');c.fillStyle=ag;c.beginPath();c.moveTo(-10,H*.715);c.lineTo(W+10,H*.7);c.lineTo(W+10,H);c.lineTo(-10,H);c.fill();
 texture(c,W,H*.71,H,19,.15,['#8a90b0','#0a0c14']);speckle(c,W,H*.72,H,800,['rgba(255,200,160,.08)','rgba(0,0,0,.14)'],r,1.3);
 for(const [y,col] of [[H*.705,'rgba(255,80,60,.9)'],[H*.712,'rgba(255,240,200,.9)']]){c.strokeStyle=col;c.lineWidth=2;c.shadowColor=col;c.shadowBlur=10;c.beginPath();c.moveTo(-10,y);c.lineTo(W+10,y-H*.012);c.stroke()}c.shadowBlur=0;
 c.strokeStyle='rgba(255,220,140,.8)';c.lineWidth=3;c.setLineDash([40,30]);c.beginPath();c.moveTo(-10,H*.86);c.lineTo(W+10,H*.84);c.stroke();c.setLineDash([]);
 vign(c,W,H,.4)};
window.Paint={P,mix,rgba};
})();
