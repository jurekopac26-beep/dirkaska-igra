// Šola vožnje T3 (svet-steza): the circuit's world in the game. The drive starts from the school's card; the steza zone's chunk groups
// are drawn; the autopilot drives the whole lap and the exit (s 0 → 1180) on finite ground, with no drop at the joins (the car's y 0
// at the parking and town ends); Sola.info() on 5 points of the lap stays under the zone's limit (170 draw calls, 600k vertices) and the
// circuit's own share (the groups taken out of the scene) under ~110 / 400k; no page errors.
//   node tests/browser/sola-steza.test.mjs
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const T = checker('sola-steza');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: PROGA, line: 0, autoGas: 0 }, { width: 390, height: 844 });
  await page.evaluate(() => window.__game.onAction('to-school'));
  await page.evaluate(() => window.__game.onAction('sola-go', document.querySelector('[data-act="sola-go"]')));
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola'; }, null, { timeout: 90000 });
  const gr = await page.evaluate(() => { const gs = (window.SolaSteza && SolaSteza.groups()) || []; return { n: gs.length, meshes: gs.reduce((a, g) => a + g.children.length, 0) }; });
  T.check('the circuit is drawn: chunk groups with meshes', gr.n >= 5 && gr.meshes >= 20, JSON.stringify(gr));
  await page.evaluate(() => Sola.info());

  const S0 = await page.evaluate(() => SolaSteza.consts.S0), targets = [S0 + 20, S0 + 140, S0 + 250, S0 + 580, S0 + 800];
  const meas = [], ys = []; let ti = 0, nan = false, end = null;
  let lastR = null;
  for (let step = 0; step < 400; step++) {
    const r = await page.evaluate(async () => { const g = window.__game; g.sim(0.5, true); await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r));
      const P = g.race.player; if (!P.finished && (P.stuckT > 3 || P.wrongT > 3)) g.race.rescue(P);   // (like driveToResults: a knock can leave the autopilot against a barrier)
      return { s: P.q.s, y: P.y, ph: g.phase, v: P.speed, ok: Number.isFinite(P.x) && Number.isFinite(P.z) && Number.isFinite(P.speed) }; });
    if (!r.ok) nan = true; lastR = r;
    if ((r.s > S0 - 30 && r.s < S0 - 5) || (r.s > S0 + 852 && r.s < S0 + 880)) ys.push(Math.abs(r.y || 0));
    if (ti < targets.length && r.s >= targets[ti]) {
      meas.push(await page.evaluate(async (s) => { const a = Sola.info(), gs = SolaSteza.groups() || [], par = gs.map(g => g.parent); gs.forEach(g => g.parent && g.parent.remove(g));
        await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r)); const b = Sola.info(); gs.forEach((g, i) => par[i] && par[i].add(g));
        await new Promise(r => requestAnimationFrame(r)); await new Promise(r => requestAnimationFrame(r)); return { s: Math.round(s), calls: a.calls, verts: a.verts, own: [a.calls - b.calls, a.verts - b.verts] }; }, r.s));
      ti++;
    }
    if (r.s > S0 + 855 + 10) { end = r.s; break; }
  }
  T.check('the autopilot drives the whole lap and out to the town on finite ground', !nan && end != null, 'end s ' + end + ' last ' + JSON.stringify(lastR));
  T.check('no drop at the joins: the car\'s height ~0 before the lap and after it', ys.length > 2 && Math.max(...ys) < 0.15, 'max |y| ' + Math.max(0, ...ys).toFixed(3));
  T.check('Sola.info() on 5 points of the lap under the zone limit (170 calls, 600k vertices)', meas.length === 5 && meas.every(m => m.calls <= 170 && m.verts <= 600000), JSON.stringify(meas));
  T.check('the circuit\'s own share under ~110 calls and 400k vertices', meas.length === 5 && meas.every(m => m.own[0] <= 110 && m.own[1] <= 400000), JSON.stringify(meas.map(m => m.own)));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
