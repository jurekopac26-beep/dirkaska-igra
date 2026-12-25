// Koli, Finland: the verge as it is drawn (js/world-koli.js, js/world-gore.js S.bankRound, S.bankInner), read from the scene's vertices: no
// step, post or rail of the stairs on the ploughed road (3810 m, right); the snow the ploughs leave on the asphalt thins out to nothing beside
// a side road's mouth instead of ending square; the bank inside the hairpin (3676-3696 m, right) low, its back not folded over itself, and full again further on.
//   node tests/browser/koli.test.mjs
// @run 60 s
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('Koli: the verge as drawn');
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=koli&t=0.5', { quality: 'high', camera: 'chase' }, { width: 480, height: 270 });
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  const r = await page.evaluate(() => {
    const T = window.__game.race.track, N = T.N, at = (m) => T.idx(T.startS + m), HALF = 3.6, V = new THREE.Vector3();
    // the samples by a 4 m grid, to find each vertex's own
    const cell = new Map(), key = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
    for (let i = 0; i < N; i++) for (let o = -16; o <= 16; o += 2) { const k = key(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o); let c = cell.get(k); if (!c) cell.set(k, c = new Set()); c.add(i); }
    const strip = [new Float32Array(N), new Float32Array(N)], crest = [new Float32Array(N).fill(-9), new Float32Array(N).fill(-9)], onRoad = [];
    const slush = (c, q) => Math.abs(c.getY(q) / c.getX(q) - 0.71 / 0.7) < 0.006 && Math.abs(c.getZ(q) / c.getX(q) - 0.74 / 0.7) < 0.006;   // (its inner edge's colour)
    const a = at(3790), b = at(3830);
    Render.scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position) return; const p = o.geometry.attributes.position, col = o.geometry.attributes.color; if (p.count < 60) return;
      o.updateWorldMatrix(true, false);
      for (let q = 0; q < p.count; q++) {
        V.fromBufferAttribute(p, q).applyMatrix4(o.matrixWorld); const c = cell.get(key(V.x, V.z)); if (!c) continue;
        for (const i of c) {
          const dx = V.x - T.px[i], dz = V.z - T.pz[i], al = dx * T.tx[i] + dz * T.tz[i], of = dx * T.nx[i] + dz * T.nz[i], si = of > 0 ? 1 : 0, ao = Math.abs(of), h = V.y - T.hy[i];
          if (i >= a && i <= b && ao < HALF && Math.abs(al) <= T.ds / 2 && h > 0.25 && h < 3) onRoad.push([+(i * T.ds - T.startS).toFixed(0), +of.toFixed(1), +h.toFixed(1)]);
          if (Math.abs(al) > 0.002) continue;   // (the road's and the verge's own rows stand exactly across it)
          const w = T.wAt ? T.wAt(i) : HALF, bar = si ? T.br[i] : T.bl[i];
          if (ao < w && ao > w - 1.6 && Math.abs(h - 0.031) < 0.0015 && col && slush(col, q)) strip[si][i] = Math.max(strip[si][i], w - ao);
          if (ao > bar + 0.32 && ao < bar + 0.8 && h > -1 && h < 2.6) crest[si][i] = Math.max(crest[si][i], h);
        }
      }
    });
    return { ds: T.ds, start: T.startS, n: N, onRoad, strip: strip.map(s => Array.from(s, v => +v.toFixed(3))), crest: Array.from(crest[1].subarray(at(3640), at(3760)), v => +v.toFixed(2)) };
  });
  T.check('3790-3830 m: nothing of the stairs stands on the road', r.onRoad.length === 0, `${r.onRoad.length} vertices, the first ${JSON.stringify(r.onRoad.slice(0, 3))}`);
  // the strip's ends: 3 samples with the strip, then 3 without it 
  const ends = []; let wide = 0;
  for (const s of r.strip) for (let i = 4; i < r.n - 4; i++) { if (s[i] > 0.3) wide++; for (const d of [-1, 1]) if ([0, 1, 2].every(k => s[i - d * k] > 0) && [1, 2, 3].every(k => s[i + d * k] === 0)) ends.push([Math.round(i * r.ds - r.start), s[i]]); }
  T.check(`the snow on the asphalt is there (${wide} samples over 0.3 m wide)`, wide > 100);
  const sq = ends.filter(e => e[1] > 0.3);
  T.check(`it thins out at its ends (${ends.length}), none square (over 0.3 m)`, ends.length > 4 && !sq.length, JSON.stringify(sq.slice(0, 12)));
  const m = (a, b) => r.crest.slice(Math.round((a - 3640) / r.ds), Math.round((b - 3640) / r.ds)).filter(v => v > -1);
  const inn = Math.max(...m(3680, 3696)), out = Math.max(...m(3644, 3660)), up = Math.max(...m(3720, 3756));
  T.check(`the bank inside the hairpin low (${inn} m), full before it (${out} m) and on the upper leg (${up} m)`, inn < 0.5 && out > 0.7 && up > 0.7);
  let jump = 0; for (let i = 1; i < Math.round((3700 - 3640) / r.ds); i++) if (r.crest[i] > -1 && r.crest[i - 1] > -1) jump = Math.max(jump, Math.abs(r.crest[i] - r.crest[i - 1]));
  T.check(`no step in its height (${jump.toFixed(2)} m from one sample to the next)`, jump < 0.4);
  // the houses by the road (js/world-koli.js, HOUSES): every wall behind the barrier, measured each half metre
  const hs = await page.evaluate(() => World.ext.koli.houses.map(q => { let m = 1e9; q.forEach((p, k) => { const e = q[(k + 1) % q.length], n = Math.ceil(Math.hypot(e[0] - p[0], e[1] - p[1]) * 2);
    for (let j = 0; j < n; j++) { const v = World.api.vrNear(p[0] + (e[0] - p[0]) * j / n, p[1] + (e[1] - p[1]) * j / n); if (v.i >= 0) m = Math.min(m, v.dd); } }); return +m.toFixed(2); }));
  T.check(`the ${hs.length} houses stand at least 1.5 m behind the barrier (${hs.join(', ')} m)`, hs.length === 8 && hs.every(d => d >= 1.5));
  const cars = await page.evaluate(() => World.ext.koli.cars);
  T.check(`none of the ${cars.length} parked cars stands in a house`, cars.length > 5 && !cars.some(c => c[2]), JSON.stringify(cars.filter(c => c[2])));
  // the second round: the pines made over, the lamps on the lit stretches (one of them at the most 60 m from the next), the foot ways, the church
  const k2 = await page.evaluate(() => { const T = World.api.T, P = World.ext.koli.plan, L = P.lamps; return { pines: P.pines, lit: L.map(l => l[2] * T.ds - T.startS), dd: L.map(l => +World.api.vrNear(l[0], l[1]).dd.toFixed(2)) }; });
  T.check(`the pines have the Scots pine's shape (${k2.pines})`, k2.pines > 20);
  const gaps = k2.lit.slice(1).map((v, i) => v - k2.lit[i]).filter(d => d < 900);
  T.check(`${k2.lit.length} lamp places, all on the lit stretches, at most ${Math.round(Math.max(...gaps))} m apart`, k2.lit.length > 40 && k2.lit.every(m => (m > 490 && m < 2307) || (m > 3351 && m < 3984)) && Math.max(...gaps) < 60);
  T.check(`every lamp stands behind the barrier (the nearest ${Math.min(...k2.dd)} m)`, k2.dd.every(d => d > 0.4));
  // the third round: the ways, steps, crossings and trails of the map are drawn, no way on the asphalt or on a side road
  const k3 = await page.evaluate(() => { const A = World.api, T = A.T, K = World.ext.koli, o = K.osm; let min = 1e9, side = 0, n = 0;
    for (const { hw, pts } of K.hoja) for (const p of pts) if (p) { n++; const q = A.vrNear(p.x, p.z); if (q.dd <= 0) min = Math.min(min, Math.abs(q.lat) - hw - (T.wAt ? T.wAt(q.i) : T.w));   // (beyond the track's end the offset alone says nothing)
      if (A.vrStubAt(p.x, p.z, 0)) side++; }
    return { n, min: +min.toFixed(2), side, drawn: { stopnice: o.stopnice, hoja: o.hoja, kolintie: o.kolintie, smucine: o.smucine, zebra: o.zebra } }; });
  T.check(`the ways of the map are drawn (${JSON.stringify(k3.drawn)})`, Object.values(k3.drawn).every(v => v > 0));
  T.check(`${k3.n} points of the foot ways, the nearest edge ${k3.min} m off the asphalt, ${k3.side} on a side road`, k3.n > 100 && k3.min > 0.5 && !k3.side);
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
