const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const d=__dirname+'/';
const p=await b.newPage({viewport:{width:390,height:845},deviceScaleFactor:1});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+d+'index.html');await p.waitForTimeout(500);
await p.screenshot({path:d+'circuit-390x845.png'});
await p.screenshot({path:d+'circuit-full.png',fullPage:true});
await p.click('.card[data-i="0"]');await p.waitForTimeout(300);
await p.screenshot({path:d+'circuit-podrobnosti-390x845.png'});await b.close();})();
