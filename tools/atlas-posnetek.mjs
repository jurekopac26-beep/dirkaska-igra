// Kariera Atlas: a picture of the map as the plan shows it (docs/kariera-atlas.md, »Stanje«; PR #1744). The map opened as the menu
// opens it (MenuDolina.open with the game's view) at 1920 × 1080, its first view (the plan's camera, AtlasSvet.CAM), with the stars of
// the plan's picture (7 ★, CLUB next) or a new career; prints the renderer's count (draw calls, triangles, the world's vertices) and saves
// the picture (.png, or .webp through PIL). --mesto <id>: the close view of a place (js/kariera-atlas-blizu.js), when there is one.
// --primerjava <plan.webp>: the plan on the left, the picture on the right, each 960 × 540 (as docs/kariera-atlas/primerjava/nacrt-zdaj.webp).
// Run: node tools/atlas-posnetek.mjs <out.webp> [--novo] [--mesto club] [--sij circuit] [--primerjava docs/kariera-atlas/zemljevid.webp]
import { serve, launch, openGame } from '../tests/browser/lib.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), out = args.find(a => !a.startsWith('--') && /\.(png|webp)$/.test(a));
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
if (!out) { console.log('node tools/atlas-posnetek.mjs <out.webp> [--novo] [--mesto <id>] [--primerjava <plan.webp>]'); process.exit(1); }
const srv = await serve(), browser = await launch();
const U = { motor: 0, gume: 0, zavore: 0, aero: 0 };
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html' + (opt('--pokoncno') ? '?atlas-pokoncno=' + opt('--pokoncno') : '') + (args.includes('--hrib') ? (opt('--pokoncno') ? '&' : '?') + 'atlas-hrib=1' : '') + (args.includes('--narava') ? (opt('--pokoncno') || args.includes('--hrib') ? '&' : '?') + 'atlas-narava=1' : ''), { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', car: 0 }, args.includes('--telefon') ? { width: 390, height: 845 } : { width: 1920, height: 1080 }, { menu: true });   // (--telefon: an upright phone; --pokoncno <a|b|c|n>: a proposed upright layout; --narava: the reshaped nature)
  const reload = async (save) => { await page.evaluate((j) => localStorage.setItem('tdgp-career', JSON.stringify(j)), save); await page.reload(); await page.waitForFunction(() => window.__game && window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot, null, { timeout: 120000 }); };
  let save = { v: 2, on: true, money: 50900, earned: 0, races: 0, wins: 0, cars: ['pico'], upg: { pico: U }, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } };
  await reload(save);
  if (!args.includes('--novo')) {   // (the plan's picture: 7 ★ of 9 to CLUB, two events won and one second place)
    const ids = await page.evaluate(() => window.__game.kariera().atlas.stopnje[0].dogodki.filter(e => e.vrsta !== 'razred').slice(0, 3).map(e => e.id));
    save = { ...save, pot: { ...save.pot, pokali: { [ids[0]]: 1, [ids[1]]: 1, [ids[2]]: 3 } } };
    await reload(save);
  }
  const t0 = Date.now();
  const r = await page.evaluate(async ([mesto, sij]) => {
    const v = window.__game.kariera(), h = document.getElementById('menu-host'), root = h && h.shadowRoot && h.shadowRoot.getElementById('mn');
    if (!v || !v.atlas || !window.MenuDolina) return { err: 'no view or no valley' };
    MenuDolina.open({ root, view: v, izid: null, start: () => false, close: () => {} });
    const wait = async () => { const t = performance.now(); while (performance.now() - t < 20000) { const R = window.MenuAtlas && MenuAtlas._R(); if (R && R.frames >= 1 && !R.moving) { await new Promise(q => setTimeout(q, 300)); return MenuAtlas._R(); } await new Promise(q => setTimeout(q, 100)); } return window.MenuAtlas && MenuAtlas._R(); };
    let R = await wait();
    if (sij && MenuAtlas._sij) { MenuAtlas._sij(sij); await new Promise(q => setTimeout(q, 400)); R = await wait(); }   // (--sij <id>: the NEXT glow at another place)
    if (mesto) { if (!MenuAtlas.blizu) return { err: 'no close view (MenuAtlas.blizu)' }; await MenuAtlas.blizu(mesto); await new Promise(q => setTimeout(q, 400)); R = await wait(); }
    return R;
  }, [opt('--mesto'), opt('--sij')]);
  if (r.err) throw new Error(r.err);
  const png = path.join(os.tmpdir(), 'atlas-' + process.pid + '.png');
  await page.screenshot({ path: png });
  const plan = opt('--primerjava');
  const py = plan
    ? `from PIL import Image\na=Image.open(${JSON.stringify(path.resolve(plan))}).convert('RGB').resize((960,540),Image.LANCZOS)\nb=Image.open(${JSON.stringify(png)}).convert('RGB').resize((960,540),Image.LANCZOS)\nc=Image.new('RGB',(1928,540),(14,18,28))\nc.paste(a,(0,0));c.paste(b,(968,0))\nc.save(${JSON.stringify(path.resolve(out))},quality=82)`
    : `from PIL import Image\nImage.open(${JSON.stringify(png)}).convert('RGB').save(${JSON.stringify(path.resolve(out))},quality=84)`;
  execFileSync('python3', ['-I', '-c', py]);
  fs.rmSync(png, { force: true });
  console.log(JSON.stringify({ out, calls: r.calls, tris: r.tris, verts: r.verts, geo: r.geo, fitd: r.fitd, frames: r.frames, ms: Date.now() - t0, errors: errors.slice(0, 3) }));
} finally {
  await browser.close();
  await srv.close();
}
