// The NOSOROG MT's twin rear doors (#2098, js/cars/nosorogmt.js; js/render.js capWin, xtPanes): a window each, RL left and RR right. The doors'
// paint and lining have an opening behind each window (caps.rear.win), so a broken one shows the cabin and no panel; a pane out breaks
// the glass on its own side (left: z < 0) and leaves the other's.
//   node tests/browser/sipe-nosorogmt.test.mjs
// @run 30 s
// @run with ^js\/(render|cars\/nosorogmt)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('sipe-nosorogmt');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { camera: 'chase', damage: 1, rivals: 0 }, undefined, { seed: 777 });
  for (const first of ['RL', 'RR']) {
    await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'nosorogmt'); });
    await startTrack(page, 'jezero');
    const r = await page.evaluate((first) => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, 'chase', {}); fr(); fr();
      const v = Render.viewOf(P), p = v.body.geometry.attributes.position.array, rear = v.glassTris[1].slice(), all = new Set(v.glassTris.flat());
      const PL = Core.panesOf(P.m), i = PL.findIndex(q => q.k === first); P.pane.out[i] = 1; fr();
      const X = v.xtP || {}, mid = (k) => { const L = (X[k] && X[k].tris) || [], z = L.flatMap(t => [p[t * 9 + 2], p[t * 9 + 5], p[t * 9 + 8]]), y = L.flatMap(t => [p[t * 9 + 1], p[t * 9 + 4], p[t * 9 + 7]]); return { n: L.length, z0: Math.min(...z), z1: Math.max(...z), y: (Math.min(...y) + Math.max(...y)) / 2, st: X[k] && X[k].st }; };
      const W = { RL: mid('RL'), RR: mid('RR') };
      // the body's other triangles across the middle of a window, at the rear end (within 15 cm of it), seen along the car
      const behind = (w) => { const z = (w.z0 + w.z1) / 2, y = w.y, xs = rear.map(t => p[t * 9]), x0 = Math.min(...xs) - 0.15, x1 = Math.max(...xs) + 0.15; let n = 0;
        for (let t = 0; t < p.length / 9; t++) { if (all.has(t)) continue; const o = t * 9; if ([0, 3, 6].some(q => p[o + q] < x0 || p[o + q] > x1)) continue;
          const s = (a, b) => (p[o + b + 1] - p[o + a + 1]) * (z - p[o + a + 2]) - (p[o + b + 2] - p[o + a + 2]) * (y - p[o + a + 1]), d = [s(0, 3), s(3, 6), s(6, 0)];
          if (d.every(q => q > 1e-6) || d.every(q => q < -1e-6)) n++; } return n; };
      const out = { model: P.m.id, W, lz: PL.filter(q => q.g === 1).map(q => [q.k, q.lz]), rear: rear.length, behind: [behind(W.RL), behind(W.RR)] };
      g.resume(); return out;
    }, first);
    const j = JSON.stringify(r), o = first === 'RL' ? 'RR' : 'RL';
    T.check(first + ': the rear glass is two windows, no triangle in both or in none', r.model === 'nosorogmt' && r.W.RL.n > 0 && r.W.RR.n > 0 && r.W.RL.n + r.W.RR.n === r.rear, j);
    T.check(first + ': RL is drawn on the left (z < 0), RR on the right, as on the list', r.W.RL.z1 < 0 && r.W.RR.z0 > 0 && r.lz.every(([k, lz]) => lz * (r.W[k].z0 + r.W[k].z1) > 0), j);
    T.check(first + ': an opening in the doors behind each window: no paint, no lining there', r.behind.join() === '0,0', j);
    T.check(first + ' out: that window broken, the other whole', r.W[first].st > 0 && !r.W[o].st, j);
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
