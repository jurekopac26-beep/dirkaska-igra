// Upodobi slike pokalov: node render.cjs <izhodna mapa> [regije] [png]
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error'||m.type()=='warning')console.log(m.text())});
await p.goto('file://'+path.join(__dirname,'render.html'));
const out=process.argv[2]||path.join(__dirname,'../g');const png=process.argv[4]=='png';
for(const k of (process.argv[3]||'evropa,azija,amerike,cas,svet').split(',')){const t=Date.now();
 await p.goto('file://'+path.join(__dirname,'render.html'));const d=await p.evaluate(([k,f])=>art(k,1074,663,{fmt:f}),[k,png?'image/png':'image/webp']);
 const f=path.join(out,k+(png?'.png':'.webp'));fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(f,Date.now()-t,'ms')}
await b.close()})();
