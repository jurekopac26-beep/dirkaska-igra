// Fewer spectators on the remote mountain roads (S.fans of js/world-gore.js: a share of the usual density, in one row): Ghoufi (0.1), Krásna Hôrka
// (0.3) and Tapini (0.3) ask for it (docs/proge/). The spoj #862 had lost it, and they stood there at the full density (77, 100 and 47 people).
//   node tests/browser/gledalci-gore.test.mjs
// @run with ^js/world-(gore|ghoufi|krasnahorka|tapini)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const MOST = { ghoufi: 15, krasnahorka: 50, tapini: 30 };   // (now 3, 33 and 18, the race day's own people with them)
const T = checker('spectators');
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', zoom: 1.2 });
  for (const [id, most] of Object.entries(MOST)) {
    await startTrack(page, id);
    const n = await page.evaluate(() => { let k = 0; Render.world.root.traverse(o => { if (o.name === 'crowds') o.traverse(m => { if (m.isInstancedMesh) k += m.count; }); }); return k; });
    T.check(`${id}: a few spectators only (S.fans)`, n > 0 && n <= most, `${n}, at most ${most}`);
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
