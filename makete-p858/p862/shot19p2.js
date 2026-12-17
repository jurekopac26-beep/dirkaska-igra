const {chromium}=require('playwright');const D='file://'+__dirname+'/';
(async()=>{const b=await chromium.launch();const H=+(process.env.H||1900);
 const q=await b.newPage({viewport:{width:390,height:H},deviceScaleFactor:1});await q.goto(D+'index.html#p30d2');await q.waitForTimeout(1200);
 await q.click('[data-tab="1"]');await q.waitForTimeout(300);await q.screenshot({path:'meni-v19p-europe-proge-30-390-cel.png'});await b.close()})();
