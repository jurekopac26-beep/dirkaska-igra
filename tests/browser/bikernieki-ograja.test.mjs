// Biķernieki's own chain-link fence (js/world-bikernieki-ograje.js): in OpenStreetMap it follows the circuit nearly all the way round, 6-13 m from
// the centre line. The game's barrier stands farther out in places, so the fence stands just behind it there. Measured on the built meshes: how
// much of the lap has it on either side (not counted: the builder's own mesh on the concrete and tyre walls, the pits, the stands), and that no piece of it stands where the cars can drive or on a drawn side road or path.
//   node tests/browser/bikernieki-ograja.test.mjs
// @run 30 s
// @run with ^js/world(-bikernieki(-ograje|-poti|-obcestje)?|-realizem15-bikernieki|-rbring)?\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Biķernieki: the fence round the circuit');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
  await startTrack(page, 'bikernieki');
  const r = await page.evaluate(() => {
    const TR = window.__game.race.track, near = World.api.nrNear, LK = World.api.rbLook.bikernieki;
    const N = Math.ceil(TR.len / 10), has = { '-1': new Uint8Array(N), '1': new Uint8Array(N) }; let pieces = 0, inside = 0, way = 0, least = 1e9;
    Render.world.root.traverse(m => {
      if (m.name !== 'ograje') return;
      const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count;
      for (let k = 0; k < n; k += 3) {
        const q = [0, 1, 2].map(j => { const v = I ? I.getX(k + j) : k + j; return [P.getX(v), P.getZ(v)]; });
        const x = (Math.min(...q.map(p => p[0])) + Math.max(...q.map(p => p[0]))) / 2, zs = q.map(p => p[1]), z = (Math.min(...zs) + Math.max(...zs)) / 2;
        const e = near(x, z); pieces += 0.5; if (e.i < 0) continue;
        least = Math.min(least, e.dd); if (e.dd < 1) inside++;
        if (LK.onWay && LK.onWay(x, z) && e.dd < 3) way++;
        if (e.dd < 12) has[e.lat < 0 ? -1 : 1][Math.floor((((e.i * TR.ds - TR.startS) % TR.len + TR.len) % TR.len) / 10)] = 1;
      }
    });
    // where the fence is not wanted: more than half of the 10 m has the builder's walls with their own mesh, the pit lane or a stand
    const own = (sd) => { const o = new Uint8Array(N), c = new Uint16Array(N), t = new Uint16Array(N); for (let i = 0; i < TR.N; i++) {
      let s = ((i * TR.ds - TR.startS) % TR.len + TR.len) % TR.len; const b = Math.floor(s / 10), k = Render.world.barKind(i, sd), p = TR.pitAt(i * TR.ds); if (s > TR.len / 2) s -= TR.len;
      t[b]++; if (k === 1 || k === 2 || (p && p.sd === sd) || (TR.def.stands || []).some(q => q[2] === sd && s >= q[0] - 3 && s <= q[1] + 3)) c[b]++; }
      for (let b = 0; b < N; b++) o[b] = c[b] * 2 > t[b] ? 1 : 0; return o; };
    const ownL = own(-1), ownR = own(1), share = (a, o) => { let s = 0, n = 0; for (let b = 0; b < N; b++) if (!o[b]) { n++; s += a[b]; } return s / n; };
    const any = (o) => o.reduce((q, v) => q + v, 0) * 10;
    for (let b = 0; b < N; b++) { if (ownL[b]) has[-1][b] = has[-1][b] || 2; if (ownR[b]) has[1][b] = has[1][b] || 2; }
    const holes = (a) => { const o = []; for (let k = 0; k < N; k++) if (!a[k]) { const l = o[o.length - 1]; if (l && l[1] === k * 10) l[1] += 10; else o.push([k * 10, k * 10 + 10]); } return o.map(h => h.join('-')).join(' '); };
    return { pieces, inside, way, least, left: share(has[-1], ownL), ownL: any(ownL), ownR: any(ownR), right: share(has[1], ownR), hl: holes(has[-1]), hr: holes(has[1]) };
  });
  console.log(`  not counted: left ${r.ownL} m, right ${r.ownR} m\n  without it (m): left ${r.hl}\n                  right ${r.hr}`);
  T.check('the fence follows most of the lap', r.left > 0.6 && r.right > 0.6, `left ${(r.left * 100).toFixed(0)} %, right ${(r.right * 100).toFixed(0)} %, ${r.pieces} pieces`);
  T.check('all of it behind the barrier', r.inside === 0, `${r.inside} triangles nearer than 1 m, the nearest ${r.least.toFixed(2)} m`);
  T.check('none of it across a side road or path by the barrier', r.way === 0, `${r.way} triangles`);
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
