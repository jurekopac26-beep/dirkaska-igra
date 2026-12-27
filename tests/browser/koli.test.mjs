// Koli, Finland: what js/world-koli.js draws, read from the scene's vertices: no step, post or rail of the stairs on the ploughed road
// (3810 m, right); the houses, parked cars, lamps, pines and the map's ways where they belong.
//   node tests/browser/koli.test.mjs
// @run 60 s
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('Koli: the places as drawn');
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=koli&t=0.5', { quality: 'high', camera: 'chase' }, { width: 480, height: 270 });
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  const r = await page.evaluate(() => {
    const T = window.__game.race.track, N = T.N, at = (m) => T.idx(T.startS + m), HALF = 4.5, V = new THREE.Vector3();
    // the samples by a 4 m grid, to find each vertex's own
    const cell = new Map(), key = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
    for (let i = 0; i < N; i++) for (let o = -16; o <= 16; o += 2) { const k = key(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o); let c = cell.get(k); if (!c) cell.set(k, c = new Set()); c.add(i); }
    const strip = [new Float32Array(N), new Float32Array(N)], onRoad = [];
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
          const w = T.wAt ? T.wAt(i) : HALF;
          if (ao < w && ao > w - 1.6 && Math.abs(h - 0.031) < 0.0015 && col && slush(col, q)) strip[si][i] = Math.max(strip[si][i], w - ao);
        }
      }
    });
    return { onRoad, strip: strip.map(s => Array.from(s, v => +v.toFixed(3))) };
  });
  T.check('3790-3830 m: nothing of the stairs stands on the road', r.onRoad.length === 0, `${r.onRoad.length} vertices, the first ${JSON.stringify(r.onRoad.slice(0, 3))}`);
  let wide = 0; for (const q of r.strip) for (const v of q) if (v > 0.3) wide++;
  T.check(`the snow on the asphalt is there (${wide} samples over 0.3 m wide)`, wide > 100);
  // the houses by the road (js/world-koli.js, HOUSES): every wall behind the barrier, measured each half metre
  const hs = await page.evaluate(() => World.ext.koli.houses.map(q => { let m = 1e9; q.forEach((p, k) => { const e = q[(k + 1) % q.length], n = Math.ceil(Math.hypot(e[0] - p[0], e[1] - p[1]) * 2);
    for (let j = 0; j < n; j++) { const v = World.api.vrNear(p[0] + (e[0] - p[0]) * j / n, p[1] + (e[1] - p[1]) * j / n); if (v.i >= 0) m = Math.min(m, v.dd); } }); return +m.toFixed(2); }));
  T.check(`the ${hs.length} houses stand at least 1.5 m behind the barrier (${hs.join(', ')} m)`, hs.length === 8 && hs.every(d => d >= 1.5));
  // the seventh round: the cliff lines as unbroken walls: neighbouring stations close together, the top without steps, nothing nearer than 1.5 m to the
  // barrier, and the one right of the road at ~3570-3600 m a single piece
  const zid = await page.evaluate(() => { const A = World.api, T = A.T, Z = World.ext.koli.plan.zid; return Z.map(st => { let gap = 0, step = 0, near = 1e9, high = 0, m0 = 1e9, m1 = -1e9;
    st.forEach((p, k) => { const v = A.vrNear(p[0], p[1]); if (v.i >= 0) { near = Math.min(near, v.dd); const m = v.i * T.ds - T.startS; m0 = Math.min(m0, m); m1 = Math.max(m1, m); } high = Math.max(high, p[5] - p[4]);
      if (k) { const q = st[k - 1]; gap = Math.max(gap, Math.hypot(p[0] - q[0], p[1] - q[1])); if (k > 5 && k < st.length - 5) step = Math.max(step, Math.abs(p[5] - q[5])); } });
    return { n: st.length, gap, step, near, high, m0, m1 }; }); });
  T.check(`the ${zid.length} cliff walls have no gap and no step (${zid.map(z => `${z.m0.toFixed(0)}-${z.m1.toFixed(0)} m: ${z.n} stations, ${z.gap.toFixed(2)} m apart, top ${z.step.toFixed(2)} m, ${z.near.toFixed(1)} m behind the barrier`).join('; ')})`,
    zid.length >= 3 && zid.every(z => z.gap < 2.2 && z.step < 0.7 && z.near > 1.5 && z.high > 1.2));
  T.check('the wall right of the road at 3580-3600 m is one piece', zid.filter(z => z.m0 < 3602 && z.m1 > 3578).length === 1);
  // the sixth round: the plain houses of the map (VAS): each wing behind the barrier, one ruin, and no ski-run nets (only cross-country tracks come to the road)
  const vas = await page.evaluate(() => [...World.ext.koli.vas, { q: [World.ext.koli.osm.rusevina], ruin: true }].map(H => { let m = 1e9; for (const q of H.q) q.forEach((p, k) => { const e = q[(k + 1) % q.length], n = Math.ceil(Math.hypot(e[0] - p[0], e[1] - p[1]) * 2);
    for (let j = 0; j < n; j++) { const v = World.api.vrNear(p[0] + (e[0] - p[0]) * j / n, p[1] + (e[1] - p[1]) * j / n); if (v.i >= 0) m = Math.min(m, v.dd); } }); return { m, ruin: !!H.ruin, wings: H.q.length, bad: H.q.some(q => q.length !== 4) }; }));
  T.check(`the ${vas.length - 1} plain houses and the ruin stand at least 1.5 m behind the barrier (the nearest ${Math.min(...vas.map(v => v.m)).toFixed(2)} m)`, vas.length > 20 && vas.every(v => v.m >= 1.5 && !v.bad));
  T.check('five of them are drawn wing by wing, one is a ruin', vas.filter(v => v.wings === 2).length === 5 && vas.filter(v => v.ruin).length === 1);
  T.check('no ski-run nets beside the cross-country tracks', await page.evaluate(() => Render.world.stats.nets === 0));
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
  // the fourth round: packed snow on the asphalt (in its own material), the March sun, the mires' pines and the scrub inside the map's outlines
  const k4 = await page.evaluate(() => {
    const A = World.api, T = A.T, K = World.ext.koli, P = K.plan, L = T.def.look, s = L.sunOff; let near = 1e9, side = 0, road = 0; const mats = new Set();
    for (const [x, z] of [...P.bog, ...P.scrub]) { const q = A.vrNear(x, z); if (q.i >= 0) near = Math.min(near, q.dd); if (A.vrStubAt(x, z, 0)) side++; }
    Render.scene.traverse(o => { if (o.isMesh && o.visible && o.material && o.material.userData && o.material.userData.koliSnow) { road++; mats.add(o.material.customProgramCacheKey()); } });
    return { bog: P.bog.length, scrub: P.scrub.length, near: +near.toFixed(2), side, road, keys: [...mats].map(k => k.includes('koliSneg|')), wear: T.def.roadWear,
      up: Math.atan2(s[1], Math.hypot(s[0], s[2])) * 180 / Math.PI, az: (Math.atan2(s[0], -s[2]) * 180 / Math.PI + 360) % 360 };
  });
  T.check(`packed snow on the road (${k4.road} meshes), no tar patches over it`, k4.road > 0 && k4.keys.every(Boolean) && k4.wear === 0);
  T.check(`the sun as in March at 63 N: ${k4.up.toFixed(0)} degrees up, azimuth ${k4.az.toFixed(0)}`, k4.up > 15 && k4.up < 30 && k4.az > 150 && k4.az < 230);
  T.check(`${k4.bog} pines on the mires, ${k4.scrub} bushes, the nearest ${k4.near} m behind the barrier, ${k4.side} on a side road`, k4.bog > 100 && k4.scrub > 50 && k4.near >= 2.5 && !k4.side);
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
