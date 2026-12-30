// Nalaganje prog na telefonu (O-1-31, točka 6): za vsako pravo progo (brez test: true) izmeri čas od izbire proge (Start v meniju)
// do prve sličice dirke, v Chromiumu (Playwright) kot na srednjem telefonu: zaslon 844 × 390, dotik, procesor upočasnjen (CDP
// Emulation.setCPUThrottlingRate, privzeto 4×), omrežje počasno 4G (1,47 Mbit/s, 562,5 ms), 2D platna na procesorju
// (--disable-accelerated-2d-canvas, bližje telefonu kot platna v procesu GPU; docs/hitro-nalaganje.md v #758), kakovost Normalna in
// detajli Srednji (srednji telefon: lowEnd, autoTier 1). Vsaka proga v svežem zavihku (prvo nalaganje: brez senčilnikov in tekstur
// prog pred njo); igra se odpre na Jezeru (za Jezero na Toskani) brez upočasnitve, upočasnitev se vklopi tik pred izbiro.
// Deli časa: »svet« = World.build, »senčilniki« = Render.precompile, »ostalo« = postavitev dirke, avti in prva sličica.
//   node tools/nalaganje-telefon.mjs [--cpu 4] [--net slow4g|none] [--samo a,b] [--out datoteka.json] [--from datoteka.json]
// Igre ne spreminja; izpiše tabelo (najpočasnejše prve), --out zapiše JSON po vsaki progi (če datoteka obstaja, izmerjene proge
// preskoči in nadaljuje); če se brskalnik sesuje, ga zažene znova.
import fs from 'node:fs';
import { serve, launch, openGame, startTrack, trackIds, PROGA, DRUGA } from '../tests/browser/lib.mjs';

const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const CPU = +arg('--cpu', 4), NET = arg('--net', 'slow4g'), SAMO = arg('--samo', ''), OUT = arg('--out', ''), FROM = arg('--from', '');
const NETS = { slow4g: { latency: 562.5, downloadThroughput: 1.47e6 / 8, uploadThroughput: 675e3 / 8 }, none: null };
const s = (ms) => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

function table(rows) {
  rows = rows.slice().sort((a, b) => b.total - a.total);
  console.log('| proga | izbira → prva sličica | svet (World.build) | senčilniki | ostalo |');
  console.log('|---|---|---|---|---|');
  for (const r of rows) console.log(`| \`${r.id}\` | ${r.err ? 'napaka: ' + r.err : s(r.total)} | ${r.err ? '' : s(r.world)} | ${r.err ? '' : s(r.pre)} | ${r.err ? '' : s(r.total - r.world - r.pre)} |`);
}

if (FROM) { table(JSON.parse(fs.readFileSync(FROM, 'utf8')).tracks); process.exit(0); }

const srv = await serve(); let browser = await launch(['--disable-accelerated-2d-canvas']);
const out = { when: new Date().toISOString(), cpu: CPU, net: NET, chromium: browser.version(), tracks: [] };
if (OUT && fs.existsSync(OUT)) out.tracks = JSON.parse(fs.readFileSync(OUT, 'utf8')).tracks.filter(r => !r.err);
const done = new Set(out.tracks.map(r => r.id));
const phone = { width: 844, height: 390 }, settings = { track: PROGA, quality: 'normal', detail: 'med', shadows: 1, camera: 'chase' };
let ids;
{ const { ctx, page } = await openGame(browser, srv.base + '/index.html', settings, phone, { touch: true, context: { isMobile: true } }); ids = await trackIds(page); await ctx.close(); }
if (SAMO) ids = SAMO.split(',');
console.log(`${ids.length} prog, CPU ${CPU}×, omrežje ${NET}`);
for (const id of ids) {
  if (done.has(id)) continue;
  if (!browser.isConnected()) browser = await launch(['--disable-accelerated-2d-canvas']);
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', Object.assign({}, settings, { track: id === PROGA ? DRUGA : PROGA }), phone, { touch: true, context: { isMobile: true } });
  const row = { id };
  try {
    await page.waitForFunction(() => window.__game && window.__game.screen && typeof World !== 'undefined' && typeof Render !== 'undefined', null, { timeout: 180000 });
    await page.evaluate(() => {
      const M = window.__nal = { world: 0, pre: 0, first: 0, t0: 0, id: '' };
      const wb = World.build; World.build = function (...a) { const t = performance.now(); try { return wb.apply(this, a); } finally { M.world += performance.now() - t; } };
      const pc = Render.precompile; Render.precompile = function (...a) { const t = performance.now(); try { return pc.apply(this, a); } finally { M.pre += performance.now() - t; } };
      const fr = Render.frame; Render.frame = function (...a) { const r = fr.apply(this, a); const g = window.__game; if (M.t0 && !M.first && g.race && g.race.track.def.id === M.id) M.first = performance.now(); return r; };
    });
    const cdp = await ctx.newCDPSession(page);
    if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (NETS[NET]) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', Object.assign({ offline: false }, NETS[NET])); }
    // (startTrack taps Start right after the card: the clock starts there, World.build and the precompile counted from then on)
    await page.evaluate((id) => { const M = window.__nal; M.id = id; const g = window.__game, oa = g.onAction; g.onAction = function (a, ...r) { if (a === 'start' && !M.t0) { M.t0 = performance.now(); M.world = M.pre = 0; } return oa.call(this, a, ...r); }; }, id);
    await startTrack(page, id);
    await page.waitForFunction(() => window.__nal.first > 0, null, { timeout: 600000, polling: 100 });
    const m = await page.evaluate(() => window.__nal);
    Object.assign(row, { total: Math.round(m.first - m.t0), world: Math.round(m.world), pre: Math.round(m.pre) });
  } catch (e) { row.err = String(e.message || e).split('\n')[0].slice(0, 120); }
  if (errors.length) row.errors = errors.slice(0, 3);
  out.tracks.push(row);
  console.log(row.err ? `${id}: napaka ${row.err}` : `${id}: ${s(row.total)} (svet ${s(row.world)}, senčilniki ${s(row.pre)})`);
  await ctx.close().catch(() => {});
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
}
await browser.close().catch(() => {}); await srv.close();
console.log(''); table(out.tracks);
