// Realizem G, Quezaltepeque: the builder's ground multiplier in both looks (green season, dry winter) against QZ_TLA and QZ_TLA_ZIMA
import fs from 'node:fs';
import { serve, launch, openGame, startTrack } from '../../tests/browser/lib.mjs';
const src = fs.readFileSync(new URL('../../js/world-quezaltepeque.js', import.meta.url), 'utf8');
const srv = await serve(); const browser = await launch(); let slabo = false;
const meri = async (season, ime) => {
  const { ctx, page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', season });
  await startTrack(page, 'quezaltepeque');
  const tla = await page.evaluate(() => Render.world.rastje && Render.world.rastje.tla);
  const K = new RegExp('\\b' + ime + ' = \\[([^\\]]+)\\]').exec(src)[1].split(',').map(Number);
  const ok = !!tla && tla.every((v, k) => Math.abs(v - K[k]) <= 0.005); if (!ok) slabo = true;
  console.log(ok ? 'ok' : 'OPOZORILO', season, ime, K, 'graditelj', tla && tla.map(v => +v.toFixed(4)));
  await ctx.close();
};
try { await Promise.all([meri('summer', 'QZ_TLA'), meri('winter', 'QZ_TLA_ZIMA')]); } finally { await browser.close(); srv.close && srv.close(); }
process.exitCode = slabo ? 1 : 0;
