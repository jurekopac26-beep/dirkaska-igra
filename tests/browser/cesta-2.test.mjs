// The road's look (js/world-cesta.js), the second part of cesta.test.mjs (in two since 22. 12. 2026: ~21 min in one on GitHub, longer with
// every track): the side roads of OpenStreetMap for the look (package E, docs/realizem/paket-e.md) on the tracks of groups 569e, 762a, 762b,
// N11 and #788; the same checks as before, each group's own described at it.
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the road\'s look, part 2');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  // (a track whose roads main's roadside draws: none of this package; as in cesta.test.mjs)
  const noRoads = (name, q, posts) => T.check(`${name}: no side road of this package (main's roadside draws the roads off the track there): no row in the track's data, no strip, no mouth, no post; the track's model as a track built alone has it`,
    !q.n && q.mouths === 0 && q.strips === 0 && !posts && q.model, JSON.stringify(q));

  // the side roads of OpenStreetMap for the look on the tracks of group 569e (docs/realizem/paket-e.md »569e«): Sakhir and Sepang
  // (circuits, js/world-rbring.js) and Seoul (a street circuit: its blocks, its fence and its edge lines open at each mouth; Santo Antão
  // has none within 60 m): every row of the track's data built, a strip through an opening at each mouth, a row of orange posts across
  // it on the fence line (evenly, two or more, on the surface drawn under it, off the road's asphalt); Seoul's white edge line broken
  // across each mouth (a ray down at the line's place in the mouth's middle meets no paint) and whole beside it (12 m before or after the
  // mouth it meets the paint's material); no paint at a mouth (Bahrain's and Malaysia's rows are service roads, Korea has no row of
  // markings in CRTE); the track's model as a track built alone has it; no errors
  for (const [id, name] of [['sakhir', 'Sakhir'], ['sepang', 'Sepang'], ['seoul', 'Seoul']]) {
    await startTrack(page, id);
    const sx = await page.evaluate((id) => {
      const W = Render.world, T = window.__game.race.track, F = new Core.Track(Core.TRACKS.find(d => d.id === id));
      const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
      const M = (W.cestaRob || []).filter(u => u[2] !== 0), wid = M.map(u => u[1] - u[0]), V = [], meshes = []; let strips = 0, verts = 0;
      W.root.updateMatrixWorld(true);
      W.root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; verts += o.geometry.attributes.position.count; if (!o.isInstancedMesh && !o.isSkinnedMesh && o.visible) meshes.push(o);
        if (!o.userData.stranska) return; strips++; const P = o.geometry.attributes.position; for (let k = 0; k < P.count; k++) V.push(P.getX(k), P.getZ(k)); });
      let far = 0, worst = 0;
      for (const [a, b, sd] of M) {   // (the fence line about the mouth: the strip's vertices pass through it, a road leaving at a slant some metres on)
        let m = 1e9; const nj = Math.ceil(b - a + 40);
        for (let j = 0; j <= nj; j++) { const i = T.idx(a - 20 + (b - a + 40) * j / nj), o = sd * (sd > 0 ? T.br[i] : T.bl[i]), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
          for (let k = 0; k < V.length; k += 2) { const d = (V[k] - x) ** 2 + (V[k + 1] - z) ** 2; if (d < m) m = d; } }
        m = Math.sqrt(m); if (m > worst) worst = m; if (m > 4.5) far++;
      }
      // (the posts by rows: the gaps, each one's distance from the road's asphalt, and the highest surface under it but its own top and foot)
      const P = W.stebricki || [], np = P.length / 4, rows = new Map(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
      for (let k = 0; k < np; k++) { const r = P[k * 4 + 3]; if (!rows.has(r)) rows.set(r, []); rows.get(r).push(k); }
      let gMin = 1e9, gMax = 0, lone = 0, road = 1e9, none = 0, off = 0;
      for (const ks of rows.values()) { if (ks.length < 2) lone++; for (let j = 1; j < ks.length; j++) { const a = ks[j - 1] * 4, b = ks[j] * 4, g = Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]); gMin = Math.min(gMin, g); gMax = Math.max(gMax, g); } }
      for (let k = 0; k < np; k++) {
        const x = P[k * 4], y0 = P[k * 4 + 1], z = P[k * 4 + 2]; let m = 1e18, mi = 0, top = -1e9;
        for (let i = 0, e = T.open ? T.N - 1 : T.N; i < e; i++) { const j = (i + 1) % T.N, dx = T.px[j] - T.px[i], dz = T.pz[j] - T.pz[i], t = Math.max(0, Math.min(1, ((x - T.px[i]) * dx + (z - T.pz[i]) * dz) / (dx * dx + dz * dz))), d = (x - T.px[i] - dx * t) ** 2 + (z - T.pz[i] - dz * t) ** 2; if (d < m) { m = d; mi = i; } }
        road = Math.min(road, Math.sqrt(m) - T.wAt(mi));
        rc.set(from.set(x, y0 + 3, z), dn); rc.far = 6;
        for (const h of rc.intersectObjects(meshes, false)) { const y = h.point.y; if (Math.abs(y - (y0 + 1)) > 2e-3 && Math.abs(y - (y0 + 0.04)) > 2e-3 && y < y0 + 0.6 && y > top) top = y; }
        if (top < -1e8) none++; else off = Math.max(off, Math.abs(y0 - top));
      }
      // (the edge line's middle 0.3 m inside the asphalt's edge: the material of the highest surface there)
      const tp = (s, sd) => { const i = T.idx(s), o = sd * (T.wAt(i) - 0.3), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; rc.set(from.set(x, T.hy[i] + 1.5, z), dn); rc.far = 4;
        const h = rc.intersectObjects(meshes, false)[0]; return h ? h.object.material : null; };
      const side = [], mid = []; for (const [a, b, sd] of M) { side.push(tp(a - 12, sd), tp(b + 12, sd)); mid.push(tp((a + b) / 2, sd)); }
      const tally = new Map(); for (const m of side) if (m) tally.set(m, (tally.get(m) || 0) + 1);
      const line = ([...tally.entries()].sort((p, q) => q[1] - p[1])[0] || [null])[0];
      let whole = 0, broken = 0; M.forEach((u, k) => { if (side[2 * k] === line || side[2 * k + 1] === line) whole++; if (mid[k] && mid[k] !== line) broken++; });
      return { n: W.stranske, osm: (T.def.stranske || []).length, stats: W.stats.stranske, mouths: M.length, wMin: +Math.min(...wid).toFixed(1), wMax: +Math.max(...wid).toFixed(1), strips, stripV: V.length / 2,
        worldV: verts, far, worst: +worst.toFixed(2), posts: W.stats.stebricki, np, rows: rows.size, lone, gMin: +gMin.toFixed(2), gMax: +gMax.toFixed(2), road: +road.toFixed(1), none, off: +off.toFixed(3),
        whole, broken, paint: !!(line && line.isMeshLambertMaterial && !line.map && line !== W.asphaltMat), model: ['px', 'pz', 'hy', 'nx', 'nz', 'bl', 'br'].every(k => same(T[k], F[k])) };
    }, id);
    T.check(`${name}: OpenStreetMap's side roads for the look (every row of the track's data: a strip of asphalt through an opening at each mouth, 3 to 40 m wide, a row of orange posts across it, evenly on the fence line, each on the surface drawn under it, none within 1 m of the road's asphalt)${id === 'seoul' ? '; the white edge line broken across each mouth and whole beside it' : ''}; the track's model as a track built alone has it`,
      sx.osm >= 3 && sx.n === sx.osm && sx.stats === sx.n && sx.mouths === sx.n && sx.wMin >= 3 && sx.wMax <= 40 && sx.strips >= 1 && sx.stripV > sx.n * 20 && sx.stripV <= sx.worldV * 0.05 && sx.far === 0 &&
      sx.posts === sx.np && sx.posts >= sx.n * 2 && sx.posts <= sx.n * 27 && sx.rows === sx.n && sx.lone === 0 && sx.gMin >= 1 && sx.gMax <= 2.2 && sx.none === 0 && sx.off <= 0.03 && sx.road >= 1 &&
      (id !== 'seoul' || (sx.whole === sx.n && sx.broken === sx.n && sx.paint)) && sx.model, JSON.stringify(sx));
  }
  T.check('no errors on the tracks of group 569e', errors.length === 0, errors.slice(0, 3).join(' | '));

  // group 762a (package E, docs/realizem/paket-e.md): the side roads of OpenStreetMap on Canaries and Kanaba (the pass builder,
  // js/world-prelaz.js) and Koli (the mountain builder, js/world-gore.js; its winter: each strip packed snow on the ground's material, the
  // snowbank open across each mouth); a strip through each mouth, a row of posts across it, the track's model untouched, nothing of the
  // world's on a road past the fence line (no tree, rock, parked car, rail or bank); no paint (Saint Lucia's and Uganda's rows in
  // World.cesta.CRTE are the main road's look, not a published rule for a mouth's lines; Kanaba's roads unpaved in OpenStreetMap, drawn
  // as gravel, class 0 in tools/cesta/izvoz.py; Finland's Koli: its roads under snow, as its own road); Aguascalientes: no side roads in
  // OpenStreetMap by the circuit, none built
  for (const id of ['koli', 'aguascalientes']) {
    await startTrack(page, id);
    const q = await page.evaluate((id) => {
      const W = Render.world, T = window.__game.race.track, d = Core.TRACKS.find(t => t.id === id), F = new Core.Track(d), dr = d.name.slice(d.name.lastIndexOf(',') + 1).trim(), S = d.stranske || [];
      const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
      const M = (W.cestaRob || []).filter(u => u[2] !== 0), wid = M.map(u => u[1] - u[0]), V = [], strip = new Set(); let strips = 0, verts = 0, painted = 0, onAsph = 0, lum = 0, nc = 0;
      let yLo = 1e9, yHi = -1e9;
      W.root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; verts += o.geometry.attributes.position.count; if (!o.userData.stranska) return; strips++; strip.add(o);
        if (o.geometry.attributes.paint) painted++; if (o.material === W.asphaltMat || (o.material.map && o.material.map === W.asphaltMat.map)) onAsph++;
        const C = o.geometry.attributes.color; if (C) for (let k = 0; k < C.count; k++, nc++) lum += Math.min(C.getX(k), C.getY(k), C.getZ(k));
        const P = o.geometry.attributes.position; for (let k = 0; k < P.count; k++) { V.push(P.getX(k), P.getZ(k)); yLo = Math.min(yLo, P.getY(k)); yHi = Math.max(yHi, P.getY(k)); } });
      const segD = (x, z, L) => { let b = 1e9; for (let k = 2; k < L.length; k += 2) { const ax = L[k - 2], az = L[k - 1], dx = L[k] - ax, dz = L[k + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b; };
      const past = (x, z) => { let m = 1e18, mi = 0; for (let i = 0; i < T.N; i++) { const e = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (e < m) { m = e; mi = i; } }   // (how far past the barrier of its side)
        const o = (x - T.px[mi]) * T.nx[mi] + (z - T.pz[mi]) * T.nz[mi]; return Math.abs(o) - (o > 0 ? T.br[mi] : T.bl[mi]); };
      let far = 0;
      for (const [a, b, sd] of M) { let m = 1e9;   // (the strip's rows of vertices pass through the fence line across the mouth)
        for (let j = 0; j <= 8; j++) { const i = T.idx(a + (b - a) * j / 8), o = sd * (sd > 0 ? T.br[i] : T.bl[i]), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
          for (let k = 0; k < V.length; k += 2) { const e = (V[k] - x) ** 2 + (V[k + 1] - z) ** 2; if (e < m) m = e; } }
        if (Math.sqrt(m) > 4.5) far++; }
      const P = W.stebricki || [], n = P.length / 4, rows = new Map(); let gMin = 1e9, gMax = 0, lone = 0;
      for (let k = 0; k < n; k++) { const r = P[k * 4 + 3]; if (!rows.has(r)) rows.set(r, []); rows.get(r).push(k); }
      for (const ks of rows.values()) { if (ks.length < 2) lone++;
        for (let j = 1; j < ks.length; j++) { const a = ks[j - 1] * 4, b = ks[j] * 4, g = Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]); gMin = Math.min(gMin, g); gMax = Math.max(gMax, g); } }
      const box = [1e9, -1e9, 1e9, -1e9]; for (const r of S) for (let k = 0; k < r[6].length; k += 2) { const L = r[6], m = r[3] / 2 + 1;
        box[0] = Math.min(box[0], L[k] - m); box[1] = Math.max(box[1], L[k] + m); box[2] = Math.min(box[2], L[k + 1] - m); box[3] = Math.max(box[3], L[k + 1] + m); }
      const onRoad = (x, z, m) => x > box[0] && x < box[1] && z > box[2] && z < box[3] && S.some(r => segD(x, z, r[6]) < r[3] / 2 - m) && past(x, z) >= 1;   // (on its asphalt, 1 m past the fence line: the posts stand on it)
      const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(), SM = [...strip];
      const yAt = (x, z) => { rc.set(from.set(x, yHi + 6, z), dn); rc.far = yHi - yLo + 9; const R = rc.intersectObjects(SM, false); return R.length ? R[0].point.y : null; };
      const mat = new THREE.Matrix4(), v = new THREE.Vector3(); let inst = 0, hit = 0, rays = 0; const which = [], what = [];
      W.root.updateMatrixWorld(true);
      // (nothing of the world's stands on a road past the fence line: no tree, rock, car or snow gun where an instance stands, no vertex of the
      // merged geometry, a rail, a bank of snow, the ground, from 15 cm to 3 m above the strip)
      W.root.traverse(o => { if (!o.isMesh || !o.visible || o.isSkinnedMesh || strip.has(o) || !o.geometry.attributes.position) return; const A = o.geometry.attributes.position;
        if (o.isInstancedMesh) { for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, mat); v.setFromMatrixPosition(mat.premultiply(o.matrixWorld));
          if (onRoad(v.x, v.z, 0.2) && yAt(v.x, v.z) !== null) { inst++; if (which.length < 4) which.push([+v.x.toFixed(1), +v.z.toFixed(1), o.name || o.geometry.type]); } } return; }
        for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k).applyMatrix4(o.matrixWorld); if (!onRoad(v.x, v.z, 0.2)) continue; const y = yAt(v.x, v.z);
          if (y !== null && v.y > y + 0.15 && v.y < y + 3) { hit++; if (what.length < 4) what.push([+v.x.toFixed(1), +v.z.toFixed(1), +(v.y - y).toFixed(2), o.name || o.geometry.type]); } } });
      for (const r of S) { const L = r[6], hw = r[3] / 2;   // (the strip covers each road past the fence line: a ray down at every metre, its middle and either side)
        for (let k = 2; k < L.length; k += 2) { const ax = L[k - 2], az = L[k - 1], dx = L[k] - ax, dz = L[k + 1] - az, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
          for (let u = 0; u < l; u += 1) for (const e of [-0.66, 0, 0.66]) { const x = ax + dx * u / l + nx * e * hw, z = az + dz * u / l + nz * e * hw; if (past(x, z) >= 3 && yAt(x, z) !== null) rays++; } } }
      return { n: W.stranske || 0, osm: S.length, mouths: M.length, wMin: M.length ? +Math.min(...wid).toFixed(1) : 0, wMax: M.length ? +Math.max(...wid).toFixed(1) : 0, strips, stripV: V.length / 2, verts, far,
        posts: n, stats: (W.stats && W.stats.stebricki) || 0, rows: rows.size, lone, gMin: +gMin.toFixed(2), gMax: +gMax.toFixed(2), inst, which, rays, hit, what, painted, onAsph, lum: nc ? +(lum / nc).toFixed(3) : 0,
        model: ['px', 'pz', 'hy', 'nx', 'nz', 'bl', 'br'].every(k => same(T[k], F[k])), drzava: dr, crte: !!World.cesta.CRTE[dr] };
    }, id);
    const want = {   // (Canaries, Kanaba and the other passes with def.sideRoads: their side roads are drawn by js/world-prelaz.js stubGeo, js/tracks/<id>.js sideRoads)
      koli: [9, 'Finland\'s winter: its roads under snow, as its own road'], aguascalientes: [0, ''] }[id];
    if (q.osm) T.check(`${id}: OpenStreetMap's side roads by the road (${q.n} of ${q.osm}; the builder drops a road it finds no mouth for), each a strip through its mouth, a row of posts across it, nothing of the world's on it past the fence line, the track's model untouched, no paint (${want[1]})` +
      ({ koli: ', packed snow on the ground\'s material, not the asphalt', kanaba: ', pale gravel, not grey asphalt' }[id] || ''),
      q.n === want[0] && q.n <= q.osm && q.mouths === q.n && q.wMin >= 3 && q.wMax <= 40 && q.strips >= 1 && q.stripV > q.n * 20 && q.stripV <= q.verts * 0.1 && q.far === 0 &&
      q.posts === q.stats && q.rows === q.n && q.lone === 0 && q.gMin >= 1 && q.gMax <= 2.2 && q.inst === 0 && q.rays >= q.n * 40 && q.hit === 0 && q.model && q.painted === 0 &&
      (id !== 'koli' || q.onAsph === 0 && q.lum > 0.7) && (id !== 'kanaba' || q.lum > 1), JSON.stringify(q));
    else T.check(`${id}: no side roads in its data, none built (no strip, no mouth, no post), the track's model untouched`,
      q.n === 0 && q.mouths === 0 && q.strips === 0 && q.posts === 0 && q.model, JSON.stringify(q));
  }
  T.check('group 762a: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));

  // the side roads of OpenStreetMap for the look on the tracks of group 762b (docs/realizem/paket-e.md »762b«): Koror and Savusavu (open
  // roads, js/world-prelaz.js) and Quezaltepeque (a circuit, js/world-rbring.js; its rows are tracks of the venue): every row of the track's
  // data built (as many as js/tracks/ holds today, 1, 12 and 2), a strip through an opening at each mouth, a row of orange posts across it
  // on the fence line (evenly, two or more, on the surface drawn under it, off the road's asphalt); on the passes the white edge line broken
  // across each mouth (a ray down at the line's place in the mouth's middle meets no paint) and whole beside it (12 m before or after the
  // mouth it meets the paint's material); no paint at a mouth (Palau's and Fiji's rows in CRTE hold the main road's lines only, El Salvador
  // has none); the track's model as a track built alone has it; no errors
  // The same on the circuits of group N11 (docs/realizem/paket-e.md
  // »N11«): Mogyoród (js/world-rbring.js) and Tocancipá (its own builder, js/world-tocancipa.js), 4 and 2 rows (service roads and tracks
  // of the venue), the edge lines whole as on Quezaltepeque (a circuit's). And on the roads of PR #788 (docs/realizem/paket-e.md »#788«):
  // Musandam and Darvaz (js/world-prelaz.js), Viñales (js/world-gore.js), Livingstone and Atimpoku (their own builders, js/world-livingstone.js
  // and js/world-atimpoku.js), 2, 1, 2, 11 and 24 rows (since the export of 8. 12. 2026: »prave širine« there), the edge line broken at each mouth as on the passes (no country's colours: Oman,
  // Tajikistan, Cuba, Zambia and Ghana are not in CRTE); Darvaz is a gravel road (def.roadSurface 'makadam', as OpenStreetMap has it) without an edge line: its strip and posts only
  for (const [id, name, rob, least] of [['koror', 'Koror', 0.375, 1], ['savusavu', 'Savusavu', 0.375, 12], ['quezaltepeque', 'Quezaltepeque', 0, 2],
    ['rbring', 'Štajerska', 0, 8], ['hiva', 'Hiva', 0.3, 20],
    ['mogyorod', 'Mogyoród', 0, 4], ['tocancipa', 'Tocancipá', 0, 2], ['musandam', 'Musandam', 0.375, 2], ['darvaz', 'Darvaz', 0, 1],
    ['vinales', 'Viñales', 0.375, 2], ['livingstone', 'Livingstone', 0.3, 11], ['atimpoku', 'Atimpoku', 0.3, 24]]) {   // (Štajerska's service roads and Hiva's streets: docs/realizem/paket-e.md »Preostale proge«)
    await startTrack(page, id);
    const sx = await page.evaluate(([id, rob]) => {
      const W = Render.world, T = window.__game.race.track, F = new Core.Track(Core.TRACKS.find(d => d.id === id));
      const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
      const M = (W.cestaRob || []).filter(u => u[2] !== 0), wid = M.map(u => u[1] - u[0]), V = [], meshes = []; let strips = 0, verts = 0;
      W.root.updateMatrixWorld(true);
      W.root.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; verts += o.geometry.attributes.position.count; if (!o.isInstancedMesh && !o.isSkinnedMesh && o.visible) meshes.push(o);
        if (!o.userData.stranska) return; strips++; const P = o.geometry.attributes.position; for (let k = 0; k < P.count; k++) V.push(P.getX(k), P.getZ(k)); });
      let far = 0, worst = 0;
      for (const [a, b, sd] of M) {   // (the fence line about the mouth: the strip's vertices pass through it, a road leaving at a slant some metres on)
        let m = 1e9; const nj = Math.ceil(b - a + 40);
        for (let j = 0; j <= nj; j++) { const i = T.idx(a - 20 + (b - a + 40) * j / nj), o = sd * (sd > 0 ? T.br[i] : T.bl[i]), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
          for (let k = 0; k < V.length; k += 2) { const d = (V[k] - x) ** 2 + (V[k + 1] - z) ** 2; if (d < m) m = d; } }
        m = Math.sqrt(m); if (m > worst) worst = m; if (m > 4.5) far++;
      }
      // (the posts by rows: the gaps, each one's distance from the road's asphalt, and the highest surface under it but its own top and foot)
      const P = W.stebricki || [], np = P.length / 4, rows = new Map(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
      for (let k = 0; k < np; k++) { const r = P[k * 4 + 3]; if (!rows.has(r)) rows.set(r, []); rows.get(r).push(k); }
      let gMin = 1e9, gMax = 0, lone = 0, road = 1e9, none = 0, off = 0;
      for (const ks of rows.values()) { if (ks.length < 2) lone++; for (let j = 1; j < ks.length; j++) { const a = ks[j - 1] * 4, b = ks[j] * 4, g = Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]); gMin = Math.min(gMin, g); gMax = Math.max(gMax, g); } }
      for (let k = 0; k < np; k++) {
        const x = P[k * 4], y0 = P[k * 4 + 1], z = P[k * 4 + 2]; let m = 1e18, mi = 0, top = -1e9;
        for (let i = 0, e = T.open ? T.N - 1 : T.N; i < e; i++) { const j = (i + 1) % T.N, dx = T.px[j] - T.px[i], dz = T.pz[j] - T.pz[i], t = Math.max(0, Math.min(1, ((x - T.px[i]) * dx + (z - T.pz[i]) * dz) / (dx * dx + dz * dz))), d = (x - T.px[i] - dx * t) ** 2 + (z - T.pz[i] - dz * t) ** 2; if (d < m) { m = d; mi = i; } }
        road = Math.min(road, Math.sqrt(m) - T.wAt(mi));
        rc.set(from.set(x, y0 + 3, z), dn); rc.far = 6;
        for (const h of rc.intersectObjects(meshes, false)) { const y = h.point.y; if (Math.abs(y - (y0 + 1)) > 2e-3 && Math.abs(y - (y0 + 0.04)) > 2e-3 && y < y0 + 0.6 && y > top) top = y; }
        if (top < -1e8) none++; else off = Math.max(off, Math.abs(y0 - top));
      }
      // (the edge line's middle rob m inside the asphalt's edge: the material of the highest surface there, under the rail's height)
      let whole = 0, broken = 0, bare = 0, paint = false;
      if (rob) {
        const tp = (s, sd) => { const i = T.idx(s), o = sd * (T.wAt(i) - rob), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; rc.set(from.set(x, T.hy[i] + 1.5, z), dn); rc.far = 4;
          const h = rc.intersectObjects(meshes, false)[0]; return h ? h.object.material : null; };
        const side = [], mid = []; for (const [a, b, sd] of M) { side.push(tp(a - 12, sd), tp(b + 12, sd)); mid.push(tp((a + b) / 2, sd)); }
        const tally = new Map(); for (const m of side) if (m) tally.set(m, (tally.get(m) || 0) + 1);
        const line = ([...tally.entries()].sort((p, q) => q[1] - p[1])[0] || [null])[0];   // (the paint's material: the commonest highest surface beside the mouths)
        // (Hiva's road is paving stones or earth on two stretches, World.api.hvSurf: no line is painted there, so by a mouth on them there must be none)
        const S = id === 'hiva' && World.api.hvSurf, un = (s) => !!S && S(T.idx(s) * T.ds) !== 0;
        M.forEach((u, k) => { const a = side[2 * k] === line, b = side[2 * k + 1] === line; if (un(u[0] - 12) && un(u[1] + 12)) { if (!a && !b) bare++; } else if (a || b) whole++; if (mid[k] && mid[k] !== line) broken++; });
        paint = !!(line && line.isMeshLambertMaterial && !line.map && line !== W.asphaltMat);
      }
      return { n: W.stranske, osm: (T.def.stranske || []).length, stats: W.stats.stranske, mouths: M.length, wMin: +Math.min(...wid).toFixed(1), wMax: +Math.max(...wid).toFixed(1), strips, stripV: V.length / 2,
        worldV: verts, far, worst: +worst.toFixed(2), posts: W.stats.stebricki, np, rows: rows.size, lone, gMin: +gMin.toFixed(2), gMax: +gMax.toFixed(2), road: +road.toFixed(1), none, off: +off.toFixed(3),
        whole, broken, bare, paint, model: ['px', 'pz', 'hy', 'nx', 'nz', 'bl', 'br'].every(k => same(T[k], F[k])) };
    }, [id, rob]);
    if (!sx.osm) { noRoads(name, sx, sx.posts); continue; }
    T.check(`${name}: OpenStreetMap's side roads for the look (every row of the track's data: a strip of asphalt through an opening at each mouth, 3 to 40 m wide, a row of orange posts across it, evenly on the fence line, each on the surface drawn under it, none within 1 m of the road's asphalt)${rob ? '; the white edge line broken across each mouth and whole beside it (none where the road is not asphalt)' : ''}; the track's model as a track built alone has it`,
      sx.osm >= least && sx.n === sx.osm && sx.stats === sx.n && sx.mouths === sx.n && sx.wMin >= 3 && sx.wMax <= 40 && sx.strips >= 1 && sx.stripV > sx.n * 20 && sx.stripV <= sx.worldV * 0.05 && sx.far === 0 &&
      sx.posts === sx.np && sx.posts >= sx.n * 2 && sx.posts <= sx.n * 27 && sx.rows === sx.n && sx.lone === 0 && sx.gMin >= 1 && sx.gMax <= 2.2 && sx.none === 0 && sx.off <= 0.03 && sx.road >= 1 &&
      (!rob || (sx.whole + sx.bare === sx.n && sx.broken === sx.n && sx.paint)) && sx.model, JSON.stringify(sx));
  }
  // (group N11's other four: on Sindia, Yahuarcocha and Houli OpenStreetMap holds no road that meets their line; Pärnu's three cross
  // run-offs to a barrier 20-27 m out and are left out (izpusti in tools/cesta/izvoz.py): none is built. The same on Cromwell, Hinboun and
  // Lima Limo of PR #788: OpenStreetMap holds no road that meets their line)
  for (const id of ['sindia', 'yahuarcocha', 'houli', 'parnu', 'cromwell', 'hinboun', 'limalimo']) {
    await startTrack(page, id);
    const q = await page.evaluate(() => { const W = Render.world, T = window.__game.race.track; let strips = 0; W.root.traverse(o => { if (o.isMesh && o.userData.stranska) strips++; });
      return { osm: (T.def.stranske || []).length, n: W.stranske || 0, mouths: (W.cestaRob || []).length, strips, posts: (W.stebricki || []).length }; });
    T.check(`${id}: no side roads in its data, none built (no strip, no mouth, no post)`, q.osm === 0 && q.n === 0 && q.mouths === 0 && q.strips === 0 && q.posts === 0, JSON.stringify(q));
  }
  T.check('no errors on the tracks of groups 762b, N11 and #788', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  T.check('the test ran', false, String(e && e.stack || e).slice(0, 600));
} finally {
  await browser.close(); srv.close();
}
T.done();
