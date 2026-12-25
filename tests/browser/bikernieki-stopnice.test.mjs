// Biķernieki's steps, fallen pole and block (js/world-bikernieki-poti.js) and the gates in its fences (js/world-bikernieki-ograje.js), from
// OpenStreetMap: how many the built world has, and that none of them stands where the cars can drive.
//   node tests/browser/bikernieki-stopnice.test.mjs
// @run 30 s
// @run with ^js/world(-bikernieki(-ograje|-poti)?|-rbring)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: the steps and the gates');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
  await startTrack(page, 'bikernieki');
  const r = await page.evaluate(() => {
    const near = World.api.nrNear, { poti, ograje } = Render.world.stats.extra;
    const least = (P) => { let d = 1e9; for (let k = 0; k + 1 < P.length; k += 2) { const n = near(P[k], P[k + 1]); if (n.i >= 0) d = Math.min(d, n.dd); } return d; };
    const wide = []; for (let k = 0; k < ograje.gateAt.length; k += 4) wide.push(Math.hypot(ograje.gateAt[k + 2] - ograje.gateAt[k], ograje.gateAt[k + 3] - ograje.gateAt[k + 1]));
    return { poti: { ...poti, at: 0 }, gates: ograje.gates, at: ograje.gateAt, wide, step: least(poti.at), gate: least(ograje.gateAt) };
  });
  const p = r.poti;
  console.log('  gates at', r.at.map(v => v.toFixed(1)).join(' '));
  T.check('the flights behind the barrier drawn step by step, three with a handrail; the pole, the block', p.steps === 5 && p.treads > 80 && p.rails === 3 && p.poles === 1 && p.blocks === 1, JSON.stringify(p));
  T.check('the gates in the fences, 3-6 m wide', r.gates === 3 && r.wide.every(w => w > 3 && w < 6), `${r.gates}: ${r.wide.map(w => w.toFixed(1)).join(', ')} m`);
  T.check('all of them behind the barrier', r.step > 1.4 && r.gate > 1, `steps, pole, block ${r.step.toFixed(2)} m, gates ${r.gate.toFixed(2)} m`);
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
