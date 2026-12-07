// Cusco: the ground of the hill of Sacsayhuamán above the road as the game builds it (the world's groundH, every 2 m over the walls and the
// ruins' foundations), for the model in Blender (tools/znamenitost/cusco.py), so its walls stand on the game's own ground.
//   node tools/znamenitost/cusco-tla.mjs <out.json>
import fs from 'node:fs';
import { serve, launch, openGame, startTrack } from '../../tests/browser/lib.mjs';
const out = process.argv[2];
if (!out) { console.error('usage: node tools/znamenitost/cusco-tla.mjs <out.json>'); process.exit(2); }
const srv = await serve(), browser = await launch();
try {
  const { page } = await openGame(browser, srv.base + '/index.html', {}, { width: 480, height: 270 });
  await startTrack(page, 'cusco');
  const r = await page.evaluate(() => {
    const x0 = -216, x1 = 186, z0 = -612, z1 = -4;   // (the walls x -190..160, z -290..-195; the foundations x -160..146, z -582..-21; and a margin)
    const st = 2, nx = Math.ceil((x1 - x0) / st) + 1, nz = Math.ceil((z1 - z0) / st) + 1, h = [], g = Render.world.groundH;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h.push(Math.round(g(x0 + i * st, z0 + j * st) * 100) / 100);
    return { x0, z0, st, nx, nz, h };
  });
  fs.writeFileSync(out, JSON.stringify(r));
  console.log('grid', r.nx, 'x', r.nz, 'ground', Math.min(...r.h), '..', Math.max(...r.h), 'm');
} finally { await browser.close(); await srv.close(); }
