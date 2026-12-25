// Mombasa's buildings and the other carriageway (OSM way 734532813, the opposite carriageway of the avenue, js/world-mombasa-obcestje.js):
// no drawn building stands on its asphalt (3.5 m each side of its axis), not the whole ones, not the cut-back ones, not the invented
// ones of the old town, on the whole road and on the straight 270-510 m beside it; the six of OSM's buildings that reach onto it in the
// source are still there, cut back by the world's own rule (none removed; docs/proge/mombasa.md).
// And the drawn centre line: yellow on the two-way streets, white on the one-way ones.
//   node tests/browser/mombasa-stavbe.test.mjs
import fs from 'node:fs';
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Mombasa: no building on the other carriageway');
const OPP = JSON.parse(fs.readFileSync(new URL('../../js/world-mombasa-obcestje.js', import.meta.url), 'utf8').match(/const OPP = (\[\[[\s\S]*?\]\]);/)[1]);
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', camera: 'chase' });
  await startTrack(page, 'mombasa');
  const r = await page.evaluate((OPP) => {
    const W = Render.world, TL = W.tlorisi || [], Tr = window.__game.race.track, LD = MO_DATA, HW = 3.5;
    const dist = (x, z) => { let b = 1e9; for (const w of OPP) for (let k = 1; k + 3 < w.length; k += 2) { const ax = w[k], az = w[k + 1], dx = w[k + 2] - ax, dz = w[k + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); b = Math.min(b, Math.hypot(x - ax - t * dx, z - az - t * dz)); } return b; };
    const sOf = (x, z) => { let b = 1e9, i = 0; for (let k = 0; k < Tr.N; k++) { const d = (Tr.px[k] - x) ** 2 + (Tr.pz[k] - z) ** 2; if (d < b) { b = d; i = k; } } return i * Tr.ds - Tr.startS; };
    // every drawn footprint (a box, or a circle where its sixth number is 1): the nearest of its points, every 0.5 m, to the carriageway's axis
    let min = 1e9, minS = 1e9, nS = 0; const on = [];
    for (const [bx, bz, L, Wd, ang, rnd] of TL) {
      const ca = Math.cos(ang), sa = Math.sin(ang), nx = Math.ceil(L / 0.5), nz = Math.ceil(Wd / 0.5); let b = 1e9;
      for (let p = 0; p <= nx; p++) for (let q = 0; q <= nz; q++) { const a = -L / 2 + L * p / nx, c = -Wd / 2 + Wd * q / nz; if (rnd && Math.hypot(a, c) > L / 2) continue; b = Math.min(b, dist(bx + ca * a - sa * c, bz + sa * a + ca * c)); }
      min = Math.min(min, b); if (b < HW) on.push([+bx.toFixed(1), +bz.toFixed(1), +b.toFixed(2)]);
      const s = sOf(bx, bz); if (s >= 270 && s <= 510 && b < 40) { nS++; minS = Math.min(minS, b); }
    }
    // the six of OSM's buildings that reach onto the asphalt in the source: what is drawn of each (the blocks whose centres lie in its outline,
    // LD.bldO, or in its box where OSM has a rectangle: a neighbour within the box of an L-shaped house is not its own) against the outline's area
    const OUT = new Map(LD.bldO || []), inP = (p, x, z) => { let c = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if ((p[a + 1] > z) !== (p[b + 1] > z) && x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) c = !c; return c; };
    const areaP = (p) => { let t = 0; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) t += p[b] * p[a + 1] - p[a] * p[b + 1]; return Math.abs(t) / 2; };
    const six = [32, 38, 39, 41, 49, 50].map(k => {
      const [x, z, L, Wd, a] = LD.bld[k], ca = Math.cos(a), sa = Math.sin(a), o = OUT.get(k), full = o ? areaP(o) : L * Wd;
      const parts = TL.filter(([bx, bz]) => { const dx = bx - x, dz = bz - z; return o ? inP(o, bx, bz) : Math.abs(dx * ca + dz * sa) <= L / 2 + 0.01 && Math.abs(-dx * sa + dz * ca) <= Wd / 2 + 0.01; });
      let src = 1e9; for (const [a1, b1] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) src = Math.min(src, dist(x + ca * a1 * L / 2 - sa * b1 * Wd / 2, z + sa * a1 * L / 2 + ca * b1 * Wd / 2));
      return { k, n: parts.length, area: parts.reduce((t, p) => t + p[2] * p[3], 0), full, box: L * Wd, src };
    });
    return { n: TL.length, min, on: on.slice(0, 6), nOn: on.length, nS, minS, six, st: W.stats };
  }, OPP);
  T.check('the world gives its buildings\' footprints, whole, cut back and invented', r.n > 200, `${r.n} footprints`);
  T.check('no building on the other carriageway\'s asphalt (3.5 m each side of the axis of the source)', r.nOn === 0 && r.min >= 3.5, `nearest ${r.min.toFixed(2)} m from the axis; on it ${r.nOn} ${JSON.stringify(r.on)}`);
  T.check('nor on the straight beside it, 270-510 m, where the buildings stand along it', r.nS >= 5 && r.minS >= 3.5, `${r.nS} buildings within 40 m of it, the nearest ${r.minS.toFixed(2)} m from the axis`);
  T.check('the six of OSM\'s buildings that reach onto it in the source are cut back, none removed: at least half of each one\'s outline stands, in at most three blocks',
    r.six.every(b => b.src < 3.5 && b.n >= 1 && b.n <= 3 && b.area >= 0.5 * b.full && b.area <= 1.05 * b.full) && r.st.cutOpp === 6 && r.st.cutNo.join(',') === '78,79',
    r.six.map(b => `${b.k}: ${b.n} blocks, ${Math.round(b.area)} of ${Math.round(b.full)} m2 = ${Math.round(b.area / b.full * 100)} % (box ${Math.round(b.area / b.box * 100)} %)`).join('; ') + `; cutOpp ${r.st.cutOpp}, cutNo ${r.st.cutNo.join(',')}`);
  // the drawn line in the middle of the road: where its colour changes (m from the start line), against the streets of OpenStreetMap under
  // the lap: white on the one-way ones, yellow on the two-way ones (World.ext.mombasaCrta gets metres, not samples)
  const crta = await page.evaluate(() => {
    const Tr = window.__game.race.track, rows = [], out = [], je = (C, k, c) => Math.abs(C.getX(k) - c[0]) < 0.01 && Math.abs(C.getY(k) - c[1]) < 0.01 && Math.abs(C.getZ(k) - c[2]) < 0.01;
    Render.world.root.traverse((m) => {
      const g = m.geometry; if (!g || !g.attributes || !g.attributes.color) return; const P = g.attributes.position, C = g.attributes.color;
      for (let k = 0; k < P.count; k++) {
        const y = je(C, k, [0.86, 0.66, 0.16]); if (!y && !je(C, k, [0.9, 0.9, 0.86])) continue;
        let b = 0.12, i = -1; for (let j = 0; j < Tr.N; j++) { const d = Math.hypot(Tr.px[j] - P.getX(k), Tr.pz[j] - P.getZ(k)); if (d < b) { b = d; i = j; } }
        if (i >= 0) rows.push([i * Tr.ds - Tr.startS, y ? 'Y' : 'W']);
      }
    });
    rows.sort((a, b) => a[0] - b[0]); let l = ''; for (const [d, c] of rows) if (c !== l) { out.push([Math.round(d), c]); l = c; } return out;
  });
  const CRTA = [[-120, 'W'], [576, 'Y'], [930, 'W'], [1002, 'Y'], [1212, 'W'], [1230, 'Y'], [1290, 'W'], [1326, 'Y']];
  T.check('the centre line yellow on the two-way streets, white on the one-way ones, as drawn', crta.length === CRTA.length && CRTA.every(([d, c], k) => crta[k][1] === c && Math.abs(crta[k][0] - d) < 12), crta.map(q => q.join('')).join(' '));
  T.check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); await srv.close();
}
T.done();
