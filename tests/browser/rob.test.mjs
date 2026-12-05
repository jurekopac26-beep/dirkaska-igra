// Plastni rob ceste (realizem »rob«, js/world-rob.js, js/world-rob-data.js from tools/rob/rob.py): every track of ROB_DATA is a track of
// the game, neither frozen nor a test, its data on the track, one class every 10 m on each side; option c is
// built by default on the tracks a–k (Kanaba: one mesh, one draw, under 40 000 vertices), not on the others of ROB_DATA (Mapileng);
// with ?rob=0 none; with ?rob=b one mesh on Kanaba; Jezero is built as before.
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('plastni rob ceste');
const srv = await serve();
const browser = await launch();
const count = (page) => page.evaluate(() => { let n = 0, v = 0; Render.world.root.traverse(o => { if (o.isMesh && o.name === 'robPlast') { n++; v += o.geometry.attributes.position.count; } }); return { n, v }; });
try {
  const a = await openGame(browser, srv.base + '/index.html', { camera: 'chase' }, { width: 320, height: 180 });
  const tab = await a.page.evaluate(() => { const by = new Map(Core.TRACKS.map(d => [d.id, d])), r = [];
    for (const [id, D] of Object.entries(ROB_DATA)) { const d = by.get(id); r.push({ id, ok: !!d && !d.test && !d.pending, n: D.L.length === D.R.length && D.L.length === Math.floor(D.len / D.step) + 1, cls: /^[-bmckpgj]+$/.test(D.L + D.R) }); }
    return r; });
  T.check('the tracks of ROB_DATA are in the game, none frozen; one class every 10 m on each side', tab.length >= 5 && tab.every(t => t.ok && t.n && t.cls), JSON.stringify(tab));
  const onTrack = (page, id) => page.evaluate((id) => { const Tr = window.__game.race.track, X = ROB_DATA[id].xz; let n = 0, m = 0;
    for (let i = Tr.startIdx; i <= Tr.finishIdx; i += 20) { let b = 1e18; for (let k = 0; k < X.length; k += 2) b = Math.min(b, (X[k] - Tr.px[i]) ** 2 + (X[k + 1] - Tr.pz[i]) ** 2); n++; if (b > 625) m++; }
    return m / n; }, id);
  await startTrack(a.page, 'ella');
  const fe = await onTrack(a.page, 'ella');
  T.check('Ella (its data from the first route point, shifted): the data on the race (every sample within 25 m of it)', fe === 0, String(fe));
  await startTrack(a.page, 'kanaba');
  const fk = await onTrack(a.page, 'kanaba');
  T.check('Kanaba: the data on the race (nearly every sample within 25 m of it)', fk < 0.03, String(fk));
  const kc = await count(a.page);
  T.check('without ?rob (option c), Kanaba: one mesh, under 40 000 vertices', kc.n === 1 && kc.v > 0 && kc.v < 40000, JSON.stringify(kc));
  await startTrack(a.page, 'mapileng');
  T.check('without ?rob, Mapileng (not a–k): no mesh of it', (await count(a.page)).n === 0);
  T.check('no errors without ?rob', !a.errors.length, a.errors.slice(0, 3).join(' | '));
  await a.page.close();

  const z = await openGame(browser, srv.base + '/index.html?rob=0', { camera: 'chase' }, { width: 320, height: 180 });
  await startTrack(z.page, 'kanaba');
  T.check('?rob=0, Kanaba: no mesh of it', (await count(z.page)).n === 0);
  await z.page.close();

  const b = await openGame(browser, srv.base + '/index.html?rob=b', { camera: 'chase' }, { width: 320, height: 180 });
  await startTrack(b.page, 'kanaba');
  const k = await count(b.page);
  T.check('?rob=b, Kanaba: one mesh, under 40 000 vertices', k.n === 1 && k.v > 0 && k.v < 40000, JSON.stringify(k));
  await startTrack(b.page, 'jezero');
  T.check('?rob=b, Jezero: built as before', (await count(b.page)).n === 0);
  T.check('no errors with ?rob=b', !b.errors.length, b.errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
