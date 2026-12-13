import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const W = process.argv[2], extra = process.argv.slice(3);
const br = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...extra] });
const ctx = await br.newContext({ viewport: { width: 384, height: 832 }, deviceScaleFactor: 1 });
const pg = await ctx.newPage();
let n = 0;
pg.on('console', (m) => { if (n++ < 25) console.log('[' + m.type() + ']', m.text().slice(0, 300)); });
pg.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 400)));
pg.on('requestfailed', (r) => console.log('[failed]', r.url().slice(-80), r.failure() && r.failure().errorText));
const t0 = Date.now();
await pg.goto('file://' + W + '/game_k28/garaza.html?proga=Jezero&pcm=-0.5&ttd=1.4&cl=arc&c4=1&dm=a&rr=4.1&rs=1.1&pcz=1&zp=1&zh=6&zk=0.8&zg=1.3&zn=0.132&zm=0.055&zi=0.14');
for (let i = 0; i < 12; i++) {
  await pg.waitForTimeout(5000);
  const s = await pg.evaluate(() => ({ G: typeof window.Garage3D, ready: window.Garage3D && Garage3D.ready, g: typeof window.__garage, three: typeof window.THREE, load: document.getElementById('g-load') && document.getElementById('g-load').className }));
  console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(s));
  if (s.ready && s.g === 'object') break;
}
await br.close();
