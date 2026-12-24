// The ground let down under the run-offs for the time of the drawing (nrPodCono, js/world.js; Houli, Cromwell, Mogyoród: »trava ne sega več
// skozi izletne cone in boks«). The world built as in the game, with every call watched (World.api.nrPodCono wrapped as js/world.js loads,
// before the worlds' own files take it):
// 1. after the build the grid's heights are, to the last bit, what they were before the first let-down (a corner not put back would leave
//    the scenery, the props and the falling cars over a wrong ground)
// 2. there was ground above the road in the run-offs, and while it was let down none of it (between the function's own samples too)
// 3. the tiles were drawn from the let-down grid, not after it was put back
//   node tests/browser/pod-cono.test.mjs
// @run 90 s
// @run with ^js/world(-houli|-cromwell|-mogyorod|-rbring)?\.js$
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, serve, launch, openGame, startTrack, checker } from './lib.mjs';

const watch = `
;(() => {
  const A = World.api, orig = A.nrPodCono, C = A.NRC;
  A.nrPodCono = (opt) => {
    const G = A.NR.G, T = A.T, skip = opt && opt.skip;
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) A.nrGH(i, j);   // (every height worked out first: they are made when first asked for)
    const over = () => { let n = 0, worst = -1e9, all = 0;   // the run-offs' points above the road at their place
      for (let i = 0; i < T.N; i++) { if (skip && skip(i)) continue;
        for (const s of [-1, 1]) { const f = s > 0 ? T.gravR : T.gravL; if (!f || !f[i]) continue; const e = (s > 0 ? T.br : T.bl)[i] - 0.4;
          for (let o = T.w + 1; o <= e; o += 0.5) { const d = A.nrGround(T.px[i] + T.nx[i] * s * o, T.pz[i] + T.nz[i] * s * o) - T.hy[i]; all++; if (d > 0) n++; if (d > worst) worst = d; } } }
      return { n, all, worst }; };
    const r = { id: T.def.id, G, h0: G.h.slice(), before: over() }, back = orig(opt);
    r.h1 = G.h.slice(); r.during = over(); (window.__podCono = window.__podCono || []).push(r);
    return back;
  };
})();
`;
const T = checker('Tla pod izletnimi conami: spuščena samo med risanjem');
const srv = await serve();
const browser = await launch();
// (openGame makes its own context: js/world.js in it with the watch at its end)
const watched = { newContext: async (o) => { const c = await browser.newContext(o);
  await c.route(/\/js\/world\.js(\?|$)/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(ROOT, 'js', 'world.js'), 'utf8') + watch })); return c; } };
try {
  const { page, errors } = await openGame(watched, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase' });
  for (const [id, calls] of [['houli', 2], ['cromwell', 1], ['mogyorod', 1]]) {
    await page.evaluate(() => { window.__podCono = []; });
    await startTrack(page, id);
    const r = await page.evaluate((id) => {
      const L = window.__podCono.filter(q => q.id === id); if (!L.length) return { calls: 0 };
      const G = L[0].G, a = L[0].h0, last = L[L.length - 1], C = World.api.NRC, diff = (p, q) => { let n = 0; for (let k = 0; k < p.length; k++) if (!Object.is(p[k], q[k])) n++; return n; };
      let tv = 0, low = 0, off = 0;   // (the tiles' vertices against the grid as it was let down for them)
      Render.world.ground.traverse(m => { const P = m.isMesh && m.geometry.index && m.geometry.attributes.position; if (!P) return;
        for (let k = 0; k < P.count; k++) { const i = (P.getX(k) - G.x0) / C, j = (P.getZ(k) - G.z0) / C, ii = Math.round(i), jj = Math.round(j);
          if (Math.abs(i - ii) > 0.01 || Math.abs(j - jj) > 0.01 || ii < 0 || jj < 0 || ii >= G.nx || jj >= G.nz) continue;
          const q = jj * G.nx + ii; tv++; if (last.h1[q] !== last.h0[q]) { low++; if (P.getY(k) !== last.h1[q]) off++; } } });
      return { calls: L.length, left: diff(a, G.h), lowered: L.map(q => diff(q.h0, q.h1)), before: L.map(q => q.before), during: L.map(q => q.during), tv, low, off };
    }, id);
    T.check(`${id}: the ground let down for the drawing`, r.calls === calls && r.lowered.every(n => n > 0), `${r.calls} times, corners ${r.lowered}`);
    if (!r.calls) continue;
    T.check(`${id}: after the build every height is back`, r.left === 0, `${r.left} corners differ`);
    T.check(`${id}: no ground above the road in the run-offs while it is drawn`, r.before.every(q => q.n > 0) && r.during.every(q => q.n === 0),
      r.before.map((q, k) => `${q.n} of ${q.all} points (up to ${q.worst.toFixed(2)} m) -> ${r.during[k].n} (${r.during[k].worst.toFixed(2)} m)`).join('; '));
    T.check(`${id}: the tiles drawn from the let-down ground`, r.low > 0 && r.off === 0, `${r.low} lowered of ${r.tv} vertices, ${r.off} elsewhere`);
  }
  T.check('no errors in the browser', errors.length === 0, errors.join('; '));
} finally { await browser.close(); await srv.close(); }
T.done();
