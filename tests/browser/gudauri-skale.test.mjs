// @run 90 s
// @run with ^js\/(world-prelaz|world-vrsic|world-caracoles)\.js$|^js\/tracks\/gudauri\.js$|^tests\/lib\/gudauri-skale\.json$
// Gudauri: the big rocks (crags) stay where they stood before the road's third phase (docs/proge/gudauri.md, B553, B576). The builder of the
// passes (js/world-prelaz.js) draws the blocks at the foot of the cuts and then the crags from one row of random numbers, so a block more or
// fewer moves every crag on the track. PL_LOOK.gudauri.cragDraws starts the crags' numbers where they started before that phase; the third
// phase changed the ground by the finish, so the blocks of today draw another count, and the number cannot be compared with theirs.
// tests/lib/gudauri-skale.json holds what the world before the third phase (commit 05ac59adb) really did, measured in the browser, on each tier
// of the graphics: n = the numbers its blocks drew, c = its crags as [s of the build, x, z] up to `do` m (past it the ground is another on
// purpose). Checked: cragDraws is that count, and every crag up to there stands where it stood, none added.
//   node tests/browser/gudauri-skale.test.mjs            (GAME_ROOT=<another copy of the game>: also one of before cragDraws)
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, checker, ROOT, NAV_MS } from './lib.mjs';

const T = checker('Gudauri: the big rocks where they stood before the third phase');
const REF = JSON.parse(fs.readFileSync(new URL('../lib/gudauri-skale.json', import.meta.url), 'utf8'));
// the builder's own loops, told to note what they draw: the count of the numbers when the crags begin, the crags. A changed line stops the test
const swap = (src, a, b) => { if (src.split(a).length !== 2) throw new Error(`js/world-prelaz.js: not once in the file, the test needs the new line: ${a}`); return src.replace(a, () => b); };
function noted(src) {
  const old = 'const RV = rng(L.seed + 81), rc = L.rockCols;', row = src.includes(old) ? old : 'let RV = rng(L.seed + 81); const rc = L.rockCols;', skip0 = 'if (vrNear(qx, qz).dd < r0 + 1) continue;',
    skip = src.includes(skip0) ? skip0 : 'if (vrNear(qx, qz).dd < (L.cragSeat ? rF : r0) + 1) continue;';   // (the second with L.cragSeat, Šipka's, #2296: Gudauri has none, r0 as before)
  src = swap(src, row, 'const SK = window.__skale = { n: 0, c: [], tier: LOD.tier, cd: (L.cragDraws || [])[LOD.tier] }; let RV = (r => () => { SK.n++; return r(); })(rng(L.seed + 81)); const rc = L.rockCols;');
  src = swap(src, 'for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {   // crags', 'if (!L.cragDraws) SK.b = SK.n; for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {   // crags');
  if (src.includes('if (L.cragDraws) {')) src = swap(src, 'if (L.cragDraws) {', 'if (L.cragDraws) { SK.b = SK.n;');
  return swap(src, skip, skip + ' SK.c.push([s, +qx.toFixed(1), +qz.toFixed(1)]);');
}

const srv = await serve(), browser = await launch();
for (const [tier, name] of ['low', 'med', 'high'].entries()) {
  const ref = REF[name], ctx = await browser.newContext({ viewport: { width: 480, height: 270 }, serviceWorkers: 'block' }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/\/js\/world-prelaz\.js/, r => r.fulfill({ contentType: 'text/javascript', body: noted(fs.readFileSync(path.join(ROOT, 'js/world-prelaz.js'), 'utf8')) }));
  await page.addInitScript(d => localStorage.setItem('tdgp-settings', JSON.stringify({ detail: d, sound: 0, comm: 0 })), name);
  await page.goto(srv.base + '/index.html?proga=gudauri&t=0.5', { timeout: NAV_MS });
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done && Render.world, null, { timeout: 400000 });
  const w = await page.evaluate(() => window.__skale);
  if (!w) { T.check(`${name}: the builder of the passes ran`, false, errors.join(' | ')); await ctx.close(); continue; }
  T.check(`${name}: PL_LOOK.gudauri.cragDraws is the count the blocks drew before the third phase`, w.tier === tier && (w.cd === undefined ? w.b : w.cd) === ref.n, `${w.cd === undefined ? 'none' : w.cd}, before ${ref.n}; the blocks of today draw ${w.b}`);
  // (as far as 0.15 m: the last bit of Math.sin differs between the browsers' versions)
  const now = w.c.filter(c => c[0] < REF.do), at = (a, b) => a[0] === b[0] && Math.hypot(a[1] - b[1], a[2] - b[2]) < 0.15;
  const gone = ref.c.filter(a => !now.some(b => at(a, b))), added = now.filter(a => !ref.c.some(b => at(a, b)));
  T.check(`${name}: every big rock up to ${REF.do} m of the build where it stood`, !gone.length && !added.length && now.length === ref.c.length && ref.c.length > 40,
    `${ref.c.length - gone.length} of ${ref.c.length}, ${added.length} new${gone.length ? '; the first moved at ' + Math.min(...gone.map(c => c[0])) + ' m' : ''}`);
  T.check(`${name}: no page errors`, !errors.length, errors.slice(0, 3).join(' | '));
  await ctx.close();
}
await browser.close(); await srv.close();
T.done();
