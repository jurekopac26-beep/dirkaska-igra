// tlorisi prog (kamera 1) za maketo: top-<id>.webp z main + pot iz js/routes.js, kot miniMap v js/menu.js
const fs=require('fs'),vm=require('vm'),{chromium}=require('playwright');
const S=__dirname, ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(S+'/main/routes.js','utf8'),ctx);
const RT=ctx.window.ROUTES;
const _r=fs.readFileSync(S+'/main/roadc.js','utf8');const ROADC=eval('('+_r.slice(_r.indexOf('{'),_r.indexOf('};')+1)+')');
const ids=process.argv.slice(2);
const pathD=p=>'M'+p.map(q=>q[0]+' '+q[1]).join('L');
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:248,height:184}});
for(const id of ids){const R=RT[id];if(!R||!R.top){console.log('BREZ',id);continue}
 const T=R.top,W=T.W,H=T.H,p=T.route;let turn=0;
 if(0){const a=p[0],e=p[p.length-1];const q=Math.round((-90-Math.atan2(e[1]-a[1],e[0]-a[0])*180/Math.PI)/90)*90;turn=((q%360)+540)%360-180;}
 const A=turn*Math.PI/180,cx=W/2,cy=H/2,co=Math.cos(A),si=Math.sin(A);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const q of p){const dx=q[0]-cx,dy=q[1]-cy,X=cx+dx*co-dy*si,Y=cy+dx*si+dy*co;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 let w=(x1-x0)*1.18||1,h=(y1-y0)*1.18||1;const ar=248/184;if(w/h>ar)h=w/ar;else w=h*ar;
 const vx=(x0+x1)/2-w/2,vy=(y0+y1)/2-h/2;
 const img='data:image/webp;base64,'+fs.readFileSync(S+'/main/maps/top-'+id+'.webp').toString('base64');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="248" height="184" viewBox="${[vx,vy,w,h].map(v=>v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice"><g${turn?` transform="rotate(${turn} ${cx} ${cy})"`:''}><image href="${img}" width="${W}" height="${H}" preserveAspectRatio="none"/><path d="${pathD(p)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="8" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/><path d="${pathD(p)}" fill="none" stroke="#${ROADC[id]||'5c5e63'}" stroke-width="4.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
 await pg.setContent(`<html><body style="margin:0;background:#1a2a3a">${svg}</body></html>`);await pg.waitForTimeout(60);
 await pg.screenshot({path:S+'/tt/'+id+'.png'});console.log('ok',id,turn)}
await b.close()})();
