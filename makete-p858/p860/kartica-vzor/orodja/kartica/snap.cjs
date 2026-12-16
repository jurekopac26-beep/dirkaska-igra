const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:860,height:580},deviceScaleFactor:2});
await p.goto('file://'+__dirname+'/kartica.html');await p.waitForTimeout(400);
await p.screenshot({path:__dirname+'/kartica-vzor.png'});await b.close();})();
