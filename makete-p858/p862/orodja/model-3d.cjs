const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:390,height:300},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('file://'+__dirname+'/r.html');console.log(await p.evaluate(id=>go(id),process.argv[2]||'circuit'));
await (await p.$('#c')).screenshot({path:__dirname+'/'+(process.argv[2]||'circuit')+'.png',omitBackground:true});console.log(errs.slice(0,3));await b.close()})();
