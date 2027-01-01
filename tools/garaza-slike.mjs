// The garage's ready-made small car pictures for its « » buttons: assets/garaza/avti/<id>.webp, 160 x 72, each vehicle that is not
// retired in its factory colour, without upgrades, drawn by the garage itself (Garage3D.thumb, the same as js/garage.js thumbArg). The
// page shows them at once, until the car's own picture (its colour, stripe, upgrades) is drawn. Run it again for a new vehicle or a
// changed model; a picture of a vehicle no longer there is removed (tests/garaza-slike.test.js checks that every one has its own).
//   node tools/garaza-slike.mjs [id …]        (no id: all of them)
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'assets', 'garaza', 'avti'), Q = 0.8;
const only = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(ROOT), browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 240, height: 400 }, serviceWorkers: 'block' })).newPage();
  page.on('pageerror', e => { console.error(String(e)); process.exitCode = 1; });
  await page.goto(srv.base + '/garaza.html'); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 300000, polling: 200 });
  const order = await page.evaluate(() => __garage.ORDER);
  // (a new visitor's profile: every car in its factory colour, no upgrades; the page's own clock stopped)
  await page.evaluate(() => { __garage.hold = true; });
  for (const id of order) {
    if (only.length && !only.includes(id)) continue;
    const b = await page.evaluate(async ({ id, Q }) => {
      const im = new Image(); im.src = Garage3D.thumb(...__garage.thumbArg(id, __garage.S.cars[id].color)); await im.decode();
      const c = document.createElement('canvas'); c.width = 160; c.height = 72; c.getContext('2d').drawImage(im, 0, 0, 160, 72);
      return c.toDataURL('image/webp', Q).split(',')[1];
    }, { id, Q });
    fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(b, 'base64'));
  }
  for (const f of fs.readdirSync(OUT)) if (!order.includes(f.replace(/\.webp$/, ''))) fs.unlinkSync(path.join(OUT, f));
  const all = fs.readdirSync(OUT), sum = all.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);
  console.log(all.length + ' pictures, ' + (sum / 1024).toFixed(0) + ' KB together');
} finally { await browser.close(); srv.close(); }
