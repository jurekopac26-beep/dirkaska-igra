const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto('file://'+__dirname+'/bg.html');const out=process.argv[2]||'/tmp/claude-0/s/339368431427/scratchpad';
for(const k of (process.argv[3]||'evropa,azija,amerike,cas,svet').split(',')){const t=Date.now();const d=await p.evaluate(k=>bg(k,1074,900),k);fs.writeFileSync(out+'/bg-'+k+'.png',Buffer.from(d.split(',')[1],'base64'));console.log(k,Date.now()-t,'ms')}
await b.close()})();
