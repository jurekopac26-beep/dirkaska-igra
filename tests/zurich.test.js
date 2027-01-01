// Zürich, Švica (track 'zurich', docs/proge/zurich.md): a city race from the lake up the hill and through the town (OpenStreetMap,
// tools/proga-podatki.py, tools/zurich/build.py), no browser. The track: a closed circuit named after the place, not a test track any more (the
// user's choice 14. 12. 2026: the new course and back in the game), one lap of 7.03 km, the quay by the lake and the climb of ~78 m up the hill,
// the places in the order of the lap, no names of people, the widths, the two bridges (Walchebrücke, Quaibrücke), the bends rounded to at least
// 13 m; then the world built here (its flat roofs, no wall and no
// side street's kerb in front of the barriers), the game's race: the field of 12 over 3 laps on the autopilot, no NaN, every car to the flag,
// and one car through the free ways where the tram tracks leave the road (the user's decision 1. 1. 2027).
//   node tests/zurich.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const d = C.TRACKS.find(t => t.id === 'zurich'), T = new C.Track(d), N = T.N;
const dOf = (label) => { const p = T.names.find(q => q.n === label); return p ? p.d : -1; };

// ---- 1. the track ----
check('track: a closed circuit named after the place (Zürich, Švica / Zürich, Switzerland), 3 laps, its own world, not a test track (the user\'s choice 14. 12. 2026)',
  d && d.name === 'Zürich, Švica' && d.en && d.en.name === 'Zürich, Switzerland' && !d.open && d.laps === 3 && d.theme === 'zurich' && !d.test && !d.pending,
  d ? `${d.name} / ${d.en && d.en.name}, ${d.laps} laps, theme ${d.theme}` : 'no track');
check('track: the lap 7.03 km within 1 % (the course the user chose 14. 12. 2026)', Math.abs(T.len / 7033 - 1) < 0.01, `${T.len.toFixed(1)} m`);
let crossings = 0; for (const c of T.cross || []) crossings++;
check('track: the centre line does not cross itself', crossings === 0, `${crossings}`);
{
  let lo = 1e9, hi = -1e9, g = 0;
  for (let i = 0; i < N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  const hq = T.hy[0], hTop = T.hy[T.idx(T.startS + dOf('Dolderstrasse'))];
  check('heights: the quay by the lake 2-3.5 m above it, the top of the hill 65-85 m above the lake (by Römerhof and Dolderstrasse), the grades at most 13 %',
    lo > 1.8 && lo < 3.5 && hq < 3.5 && hi > 65 && hi < 85 && hTop > 60 && g < 0.13, `lowest ${lo.toFixed(1)} m, highest ${hi.toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
{
  const order = ['Utoquai', 'Feldeggstrasse', 'Kreuzplatz', 'Klosbachstrasse', 'Römerhof', 'Dolderstrasse', 'Hottingerstrasse', 'Heimplatz', 'Seilergraben', 'Central',
    'Walchebrücke', 'Bahnhofquai', 'Bahnhofstrasse', 'Paradeplatz', 'Quaibrücke', 'Bellevue'], D = order.map(dOf);
  check('places in the order of the lap: Utoquai, Feldeggstrasse, Kreuzplatz, Klosbachstrasse, Römerhof, Dolderstrasse, Hottingerstrasse, Heimplatz, Seilergraben, Central, Walchebrücke, Bahnhofquai, Bahnhofstrasse, Paradeplatz, Quaibrücke, Bellevue',
    D.every((v, k) => v >= 0 && (!k || v > D[k - 1])), order.map((p, k) => p + ' ' + Math.round(D[k])).join(', '));
}
{
  // the HUD's names: the places as they are, any descriptive ones (Slovenian words) with their English in js/lang.js; no names of people
  const PLACES = new Set(['Utoquai', 'Feldeggstrasse', 'Kreuzplatz', 'Klosbachstrasse', 'Römerhof', 'Dolderstrasse', 'Hottingerstrasse', 'Heimplatz', 'Seilergraben',
    'Central', 'Neumühlequai', 'Walchebrücke', 'Bahnhofquai', 'Uraniastrasse', 'Bahnhofstrasse', 'Paradeplatz', 'Fraumünsterstrasse', 'Quaibrücke', 'Bellevue']);
  const lang = fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8'), miss = [];
  for (const p of T.names) if (!PLACES.has(p.n) && !lang.includes(`'${p.n}':`)) miss.push(p.n);
  const people = /Brun|Guisan|Bürkli|Escher|Zwingli|Pestalozzi/;
  check('names on the HUD: places, and plain descriptions with their English (js/lang.js); every one with the commentator\'s lines; no people\'s names',
    !miss.length && T.names.every(p => p.say && p.say.length >= 2) && !T.names.some(p => people.test(p.n) || (p.say || []).some(l => people.test(l))),
    miss.length ? 'no English: ' + miss.join(', ') : T.names.length + ' names');
}
{
  let wmin = 1e9, wmax = 0; for (let i = 0; i < N; i++) { wmin = Math.min(wmin, T.wAt(i)); wmax = Math.max(wmax, T.wAt(i)); }
  check('widths: the streets 10.8-12 m (Bergstrasse, Dolderstrasse and the narrow streets down to the lake the narrowest, the quays, Central, Bahnhofstrasse and the Quaibrücke the widest)',
    wmin > 5.3 && wmin < 5.5 && wmax > 5.9 && wmax < 6.1, `${(2 * wmin).toFixed(1)}-${(2 * wmax).toFixed(1)} m`);
}
{
  const br = d.bridgesS || [];
  const wa = dOf('Walchebrücke'), qb = dOf('Quaibrücke');
  check('bridges: two on the lap, over the Limmat (Walchebrücke, ~45 m) and the Quaibrücke (~120 m); the culvert on Bergstrasse no bridge',
    br.length === 2 && br[0][0] > wa - 100 && br[0][1] < wa + 150 && br[0][1] - br[0][0] > 35 && br[0][1] - br[0][0] < 60
      && br[1][0] > qb - 100 && br[1][1] < qb + 200 && br[1][1] - br[1][0] > 100 && br[1][1] - br[1][0] < 140,
    br.map(([a, b]) => `${a.toFixed(0)}-${b.toFixed(0)} m`).join(', ') || 'none');
  let kmax = 0; for (let i = 0; i < N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  check('bends: the tightest radius at least ~12 m (the street corners rounded for the race)', 1 / kmax > 11.5, `${(1 / kmax).toFixed(1)} m`);
}

// ---- 2. the world (built here, tests/lib/svet.js): the flat roofs there, nothing upright in front of the race's barriers ----
{
  // (every polygon cut into triangles, as its caller reads the answer: the indices name the corners as they were handed over. THREE's r128 drops a
  // ring's last point when it equals the first, so a doubled corner shifts every index after it: 248 roof faces lay wrong on 24. 12. 2026)
  const SU = require('../js/vendor/three.r128.min.js').ShapeUtils, cut0 = SU.triangulateShape, cuts = { n: 0, dbl: 0, off: [] };
  const areaR = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p.x * q.y - q.x * p.y; }, 0)) / 2;
  SU.triangulateShape = function (con, holes) {
    const R = [con, ...holes].map(r => r.slice()), P = [].concat(...R), ix = cut0.call(SU, con, holes), want = R.reduce((a, r, k) => k ? a - areaR(r) : areaR(r), 0); let got = 0;
    for (const t of ix) got += areaR(t.map(i => P[i]));
    cuts.n++; if (R.some(r => r.length > 1 && r[0].x === r[r.length - 1].x && r[0].y === r[r.length - 1].y)) cuts.dbl++;
    if (Math.abs(got - want) > Math.max(0.5, want * 0.02)) cuts.off.push([got - want, want]);
    return ix; };
  const { T: W, scene, out, ctx } = buildWorld(C, 'zurich'), ZD = require('vm').runInContext('ZH_DATA', ctx), CELL = 20;
  SU.triangulateShape = cut0;
  const key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL), line = new Map(), flat = new Map();
  for (let i = 0; i < W.N; i++) { const k = key(W.px[i], W.pz[i]); (line.get(k) || line.set(k, []).get(k)).push(i); }
  const near = (x, z) => { let q = 1e9, j = -1; const a = Math.floor(x / CELL), b = Math.floor(z / CELL);
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const i of line.get((a + u) + ',' + (b + v)) || []) { const e = (x - W.px[i]) ** 2 + (z - W.pz[i]) ** 2; if (e < q) { q = e; j = i; } }
    return j; };
  // the houses tagged with a flat roof in OSM, by the cell of their centre (the world leaves out outlines under 20 m²)
  // (one with its measured roof, swissBUILDINGS3D: looked for where it stands, up to 6 m back from the road, and as measured, level or pitched)
  const houses = []; ZD.bld.forEach((b, k) => { if (ZD.roof[k] !== '4' || b[2] * b[3] < 20) return; const m = out.roofAt.get(k) || null; houses.push({ n: k, x: b[0] + (m ? m[0] : 0), z: b[1] + (m ? m[1] : 0), rf: !!m, lo: 1e9, up: [] }); });
  for (const h of houses) { const k = key(h.x, h.z); (flat.get(k) || flat.set(k, []).get(k)).push(h); }
  // the yards: the points in the box of a house with its own outline (ZD.out) that stand 2.5 m or more off every house's outline; no roof belongs over them
  const outOf = new Map(ZD.out.map(([n, f]) => [n, Array.from({ length: f.length / 2 }, (_, k) => [f[2 * k], f[2 * k + 1]])])), yard = new Map(), yards = [], byCell = new Map();
  const foot = ZD.bld.map((b, n) => outOf.get(n) || [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => [b[0] + Math.cos(b[4]) * u * b[2] / 2 - Math.sin(b[4]) * v * b[3] / 2, b[1] + Math.sin(b[4]) * u * b[2] / 2 + Math.cos(b[4]) * v * b[3] / 2]));
  const off = (P, x, z) => { let q = 1e9, ins = false;   // (how far off an outline, 0 inside it)
    for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [xa, za] = P[a], [xb, zb] = P[b], dx = xb - xa, dz = zb - za; if ((za > z) !== (zb > z) && x < xa + (z - za) / dz * dx) ins = !ins;
      const t = Math.max(0, Math.min(1, ((x - xa) * dx + (z - za) * dz) / (dx * dx + dz * dz || 1))); q = Math.min(q, Math.hypot(x - xa - dx * t, z - za - dz * t)); }
    return ins ? 0 : q; };
  ZD.bld.forEach((b, n) => { const r = Math.hypot(b[2], b[3]) / 2 + 3;
    for (let u = Math.floor((b[0] - r) / CELL); u <= Math.floor((b[0] + r) / CELL); u++) for (let v = Math.floor((b[1] - r) / CELL); v <= Math.floor((b[1] + r) / CELL); v++) (byCell.get(u + ',' + v) || byCell.set(u + ',' + v, []).get(u + ',' + v)).push(n); });
  for (const [n] of outOf) { const b = ZD.bld[n], co = Math.cos(b[4]), si = Math.sin(b[4]);
    for (let u = -b[2] / 2 + 1.5; u < b[2] / 2 - 1; u += 3) for (let v = -b[3] / 2 + 1.5; v < b[3] / 2 - 1; v += 3) { const x = b[0] + co * u - si * v, z = b[1] + si * u + co * v, k = key(x, z);
      if ((byCell.get(k) || []).some(m => off(foot[m], x, z) < 2.5)) continue;
      const h = { x, z, n, lo: 1e9, hi: -1e9 }; yards.push(h); (yard.get(k) || yard.set(k, []).get(k)).push(h); } }
  const front = new Map(), kerbs = new Map(), KERB = [[0.72, 0.71, 0.68], [0.36, 0.36, 0.35], [0.47, 0.46, 0.44]];   // (a side street's kerb: its granite, face and setts, js/world-zurich.js)
  const place = (i, lat) => Math.round(((i - W.idx(W.startS)) * W.ds + W.len) % W.len / 5) * 5 + (lat > 0 ? ' right' : ' left');
  scene.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.name === 'brakeBoards') return;   // (the braking boards, js/world.js: every circuit's, hung over the barrier)
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, e = m.matrixWorld.elements;
    const at = (k) => { const q = ix ? ix.getX(k) : k, x = p.getX(q), y = p.getY(q), z = p.getZ(q); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
    const col = m.geometry.attributes.color, sheet = !!(Array.isArray(m.material) ? m.material[0] : m.material).map;   // (a side street's granite is drawn plain: slabs of the same tone with the paving's sheet are the strips' own)
    for (let t = 0; t + 2 < n; t += 3) {
      const A = at(t), B = at(t + 1), D = at(t + 2);
      if (col) { const q = ix ? ix.getX(t) : t, c = [col.getX(q), col.getY(q), col.getZ(q)];
        if (KERB.some((K, j) => (j || !sheet) && K.every((v, k) => Math.abs(v - c[k]) < 0.012))) { const x = (A[0] + B[0] + D[0]) / 3, z = (A[2] + B[2] + D[2]) / 3, y = (A[1] + B[1] + D[1]) / 3, i = near(x, z);
          if (i >= 0) { const lat = (x - W.px[i]) * W.nx[i] + (z - W.pz[i]) * W.nz[i], bar = lat > 0 ? W.br[i] : W.bl[i], o = Math.abs(lat);
            // (from 0.6 m off the race's asphalt, past the race's own kerb, to the barrier)
            if (o < bar - 0.1 && o > W.wAt(i) + 0.6 && Math.abs(y - W.hy[i]) < 1) kerbs.set(place(i, lat), o); } } }
      const nx = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), ny = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), nz = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
      const l = Math.hypot(nx, ny, nz); if (l < 1e-3) continue;
      if (Math.abs(ny) / l > 0.6) {   // (a face that covers a house's centre: the lowest is the ground, a level one well above it its roof)
        const x0 = Math.floor(Math.min(A[0], B[0], D[0]) / CELL), x1 = Math.floor(Math.max(A[0], B[0], D[0]) / CELL), z0 = Math.floor(Math.min(A[2], B[2], D[2]) / CELL), z1 = Math.floor(Math.max(A[2], B[2], D[2]) / CELL);
        if ((x1 - x0) * (z1 - z0) > 100) continue;
        for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) for (const h of yard.get(a + ',' + b) || []) {
          const s = (P, Q) => (Q[0] - P[0]) * (h.z - P[2]) - (Q[2] - P[2]) * (h.x - P[0]), u = s(A, B), v = s(B, D), w = s(D, A), sum = u + v + w;
          if (!(u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0) || Math.abs(sum) < 1e-9) continue;
          const y = (v * A[1] + w * B[1] + u * D[1]) / sum; h.lo = Math.min(h.lo, y); h.hi = Math.max(h.hi, y);
        }
        for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) for (const h of flat.get(a + ',' + b) || []) {
          const s = (P, Q) => (Q[0] - P[0]) * (h.z - P[2]) - (Q[2] - P[2]) * (h.x - P[0]), u = s(A, B), v = s(B, D), w = s(D, A);
          if (!(u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0)) continue;
          h.lo = Math.min(h.lo, A[1], B[1], D[1]); if (h.rf || Math.abs(ny) / l > 0.999) h.up.push(Math.min(A[1], B[1], D[1]));
        }
        continue;
      }
      const lo = Math.min(A[1], B[1], D[1]), hi = Math.max(A[1], B[1], D[1]); if (Math.abs(ny) / l > 0.3 || hi - lo < 0.9) continue;   // (from 0.9 m: OSM's low walls, fences and railings too)
      for (const [P, Q] of [[A, B], [B, D], [D, A]]) { const c = Math.max(1, Math.ceil(Math.hypot(P[0] - Q[0], P[2] - Q[2])));
        for (let q = 0; q <= c; q++) { const x = P[0] + (Q[0] - P[0]) * q / c, z = P[2] + (Q[2] - P[2]) * q / c, i = near(x, z); if (i < 0) continue;
          const lat = (x - W.px[i]) * W.nx[i] + (z - W.pz[i]) * W.nz[i], bar = lat > 0 ? W.br[i] : W.bl[i];
          if (Math.abs(lat) >= bar - 0.1 || lo - W.hy[i] > 4 || hi < W.hy[i]) continue;   // (overhead: the wires, the gantries; below the road: the bridges' own sides)
          const k = place(i, lat), v = front.get(k); if (!v || v[0] > Math.abs(lat)) front.set(k, [Math.abs(lat), bar]); } }
    }
  });
  const roofed = houses.filter(h => h.up.some(y => y > h.lo + 2.5)).length;
  check('the world: the flat roofs are in the scene (over the centre of at least 9 in 10 of the houses OSM tags roof:shape=flat)', houses.length > 20 && roofed / houses.length >= 0.9,
    `${roofed} of ${houses.length}; none over ${houses.filter(h => !h.up.some(y => y > h.lo + 2.5)).map(h => h.n).join(', ') || '-'}`);
  // (the halls with their own outline whose roof the yard's points fall under count too: 10 on 24. 12. 2026, 108 houses while a pitched roof stood on the outline's box)
  const hung = new Set(yards.filter(h => h.hi > h.lo + 5).map(h => h.n));
  cuts.off.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  check('the world: the triangles of every roof and square cover its outline, no ring with a doubled corner (THREE would shift the indices after it), at most 25 off',
    cuts.n > 9000 && !cuts.dbl && cuts.off.length <= 25,   // (16 on 24. 12. 2026: 12 of them outlines in pieces, which js/world-zurich.js sees itself and cuts again piece by piece)
    `${cuts.n} polygons, ${cuts.dbl} with a doubled corner, ${cuts.off.length} off: ${cuts.off.slice(0, 6).map(([d, w]) => d.toFixed(1) + ' of ' + w.toFixed(0) + ' m²').join(', ') || '-'}`);
  check('the world: a pitched roof stands over its house\'s own outline, not over the yard in the outline\'s box (at most 20 houses with a face 5 m over a yard\'s ground)',
    yards.length > 3000 && hung.size <= 20 && out.stats.roofsFit + out.stats.realRoofs >= 1300,
    `${hung.size} houses over ${yards.length} yard points, ${out.stats.realRoofs} measured roofs, ${out.stats.roofsFit} cut to the outline`);
  check('the world: the dormers of the measured roofs have windows in their fronts and cheeks clad as the roof (at least 500 of each)', out.stats.dormerFronts >= 500 && out.stats.dormerCheeks >= 500,
    `${out.stats.dormerFronts} fronts, ${out.stats.dormerCheeks} cheeks`);
  // (the real ground beside the lap, ZD.tla, docs/proge/zurich.md, the 25th round: no hollow behind the Bahnhofstrasse's houses, where the coarse model fell away,
  // no hill where there is none, and no step where the shared blend of the road's samples ends, 64 m from the axis)
  const over = (m, o) => { const i = Math.round(m / 2) % W.px.length; return out.groundH(W.px[i] + W.nx[i] * o, W.pz[i] + W.nz[i] * o) - W.hy[i]; }, lap = (a, b, f) => { const r = []; for (let m = a; m <= b; m += 10) r.push(f(m)); return r; };
  const level = lap(5600, 6240, m => Math.min(over(m, -28), over(m, -44))), hill = lap(4700, 4760, m => over(m, 52)), step = lap(1200, 1400, m => Math.abs(over(m, 66) - over(m, 62)));
  check('the world: the ground beside the lap is the measured one (no hollow behind the Bahnhofstrasse, no hill at 4700-4760 m right, no step 64 m from the axis)',
    level.filter(v => v > -2).length >= level.length * 0.9 && Math.max(...hill) < 4 && Math.max(...step) < 1.2,
    `${level.filter(v => v > -2).length} of ${level.length} no lower than 2 m under the road, at most ${Math.max(...hill).toFixed(1)} m over it, step at most ${Math.max(...step).toFixed(1)} m`);
  // (three buildings by plans of their own, docs/proge/zurich.md, the 23rd round: none of their corners nearer than a metre behind the barrier)
  const own = out.ownB || {}, behind = P => { let m = 1e9; for (const [x, z] of P) for (let i = 0; i < W.px.length; i++) { const dx = x - W.px[i], dz = z - W.pz[i];
    m = Math.min(m, Math.hypot(dx, dz) - (dx * W.nx[i] + dz * W.nz[i] > 0 ? W.br : W.bl)[i]); } return m; };
  const all3 = own.rib && own.bath && own.ramp, gaps = all3 ? [own.rib, own.bath, own.ramp].map(o => behind(o.P)) : [], top = all3 ? Math.max(...own.ramp.hs.flat()) - own.ramp.up : 0;   // (the ramp goes up with the ground, which the game's road lifts)
  check('the world: the pale block with its stone ribs, the bathing house on its piles and the spiral ramp of the car park stand, all behind the barriers',
    all3 && own.rib.ribs >= 80 && Math.abs(own.rib.y - 38.9) < 0.3 && own.bath.wings === 5 && top >= 11 && top < 13 && own.ramp.up >= 0 && own.ramp.up < 5 && gaps.every(v => v >= 1),
    all3 ? `${own.rib.ribs} ribs, roof at ${own.rib.y.toFixed(1)} m, ${own.bath.wings} wings, ramp up to ${top.toFixed(1)} m (and ${own.ramp.up.toFixed(1)} m with the ground), ${gaps.map(v => v.toFixed(1)).join(', ')} m behind the barrier` : 'missing');
  // (the user's choice, 25. 12. 2026: no sedum, no foil; the covering's texture is the one some mesh wears with the gravel's hue on every corner)
  const cov = new Map();
  scene.traverse(o => { const c = o.isMesh && o.material && o.material.map && o.geometry.attributes.color; if (!c) return;
    let g = 0; for (let i = 0; i < c.count; i++) if (Math.abs(c.getX(i) / c.getY(i) - 0.61 / 0.6) < 0.004 && Math.abs(c.getZ(i) / c.getY(i) - 0.56 / 0.6) < 0.004) g++;
    const e = cov.get(o.material.map) || { g: 0, n: 0, all: 0 }; e.g += g; e.n += c.count; if (g === c.count) e.all++; cov.set(o.material.map, e); });
  const grv = [...cov.values()].sort((a, b) => b.all - a.all)[0];
  check('the world: the flat roofs without a colour in OSM are gravel everywhere (at least 97 % of their covering\'s corners in its hue, the rest OSM\'s own colours)', grv && grv.all >= 20 && grv.g / grv.n >= 0.97,
    grv ? `${grv.g} of ${grv.n} corners, ${grv.all} chunks` : 'none');
  check('the world: no wall, fence or railing stands in front of the race\'s barriers (T.bl, T.br), where the cars are stopped', !front.size,
    [...front].slice(0, 12).map(([k, v]) => `${k} ${v[0].toFixed(1)} m of ${v[1].toFixed(1)}`).join(', ') + (front.size > 12 ? ` and ${front.size - 12} more` : ''));
  check('the world: no side street\'s kerb crosses the run-off in front of the race\'s barriers', !kerbs.size, [...kerbs.keys()].slice(0, 12).join(', ') + (kerbs.size > 12 ? ` and ${kerbs.size - 12} more` : ''));
  { // the marks on the road at their measured places (tools/zurich/zurich-oznake.json), on the asphalt, each arrow in the lanes of its own direction
    const M = out.marks, of = (k) => M.filter(m => m[0] === k), X = of('cross'), A = of('arrow'), at = (s, o) => Math.abs(o) <= W.wAt(W.idx(W.startS + s)) + 0.2;
    const miss = ZD.cross.filter(c => !X.some(m => Math.abs(m[1] - c[0]) < 2.5)), off = M.filter(([, s, o]) => !at(s, o)), wrong = A.filter(a => A.some(b => a[3] > b[3] && Math.abs(a[1] - b[1]) < 12 && a[2] < b[2]));
    { const H = out.hedges || [], close = H.filter(([i, a]) => !(a - W.br[i] >= 0.4)), deep = H.filter(([, a, b]) => b - a >= 1.5).length;   // (the samples' rail on the lake side)
      // OSM's benches stand in the hedges' niches and behind them, with their backs to the leaves: no seat in the hedge itself
      const sat = ((ZD.street || {}).bench || []).filter(([x, z]) => H.some(([i, a, b, , on]) => { const dx = x - T.px[i], dz = z - T.pz[i], o = dx * T.nx[i] + dz * T.nz[i]; return Math.abs(dx * T.nz[i] - dz * T.nx[i] - on) <= 0.8 && o > a && o < b; }));
      check('the world: no bench of the lake promenade stands in a hedge', !sat.length, JSON.stringify(sat.slice(0, 4)));
      check('the world: the clipped hedges between the Utoquai and the lake stand in their measured breadth behind the barrier', ZD.paint.hedges.length >= 6 && H.length > 100 && !close.length && deep > H.length * 0.9,
        `${ZD.paint.hedges.length} hedges, ${H.length} rows, ${Math.min(...H.map(([, a, b]) => b - a)).toFixed(1)}-${Math.max(...H.map(([, a, b]) => b - a)).toFixed(1)} m deep${close.length ? '; too near the barrier: ' + JSON.stringify(close.slice(0, 4)) : ''}`); }
    check('the world: the zebra crossings, arrows, stop lines, words and concrete slabs on the road stand where they were measured, all on the asphalt, no arrow on the left of one against it',
      ZD.cross.length >= 55 && !miss.length && A.length >= 40 && of('stop').length >= 15 && of('word').length >= 20 && of('slab').length === ZD.paint.slabs.length && !off.length && !wrong.length,
      `${X.length} crossings, ${A.length} arrows, ${of('stop').length} stop lines, ${of('word').length} words, ${of('slab').length} slabs${miss.length || off.length || wrong.length ? '; not right: ' + JSON.stringify([miss, off, wrong]).slice(0, 300) : ''}`);
  }
  check('the world: the planes of the Neumühlequai stand in a row between the road and the river (at least 12 of the measured ones)', out.stats.quayTrees >= 12, `${out.stats.quayTrees} trees`);
  // the streets and gardens above the road (ZD.ter, docs/proge/zurich.md, the 24th round): the ground over the road as measured on swissALTI3D behind the walls, the road's own level at their foot;
  // no wall nearer than 0.3 m behind a barrier, none higher than 1.5 m in a street's mouth (the service way at 4520-4545 m is an underpass)
  { const over = (m, o) => { const k = Math.round(m / W.ds); return out.groundH(W.px[k] + W.nx[k] * o, W.pz[k] + W.nz[k] * o) - W.hy[k]; }, RT = out.retain || [], ST = out.stairs || [];
    const H = [[1260, 21, 5.3], [2590, 18, 3.9], [2700, -21, 2.8], [4200, 18, 2.7], [4300, 18, 3.7], [4440, 18, 5.7], [4480, 18, 6.8]].map(([m, o, h]) => [m, over(m, o) - h, over(m, o > 0 ? 9 : -9)]);
    const len = RT.reduce((a, r) => a + r[4], 0), near = RT.length ? behind(RT) : 0, over2 = (r, L) => { for (let q = 0; q + 3 < L.length; q += 2) { const dx = L[q + 2] - L[q], dz = L[q + 3] - L[q + 1],
      t = Math.max(0, Math.min(1, ((r[0] - L[q]) * dx + (r[1] - L[q + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(r[0] - L[q] - dx * t, r[1] - L[q + 1] - dz * t) < 2) return true; } return false; };
    const across = RT.filter(r => r[3] - r[2] > 1.5 && ZD.roads.some(w => !/footway|steps|path|cycleway|service/.test(w[0]) && over2(r, w.find(v => Array.isArray(v)))));
    check('the world: the streets and gardens above the road stand at their measured heights behind stone walls, the walls behind the barriers and across no street',
      H.every(([, d, f]) => Math.abs(d) < 0.6 && f > -0.5 && f < -0.1) && len > 900 && len < 1150 && near > 0.3 && !across.length,
      `${RT.length} pieces, ${len.toFixed(0)} m, the nearest ${near.toFixed(2)} m behind a barrier; to the measured height ${H.map(([m, d]) => m + ' m ' + d.toFixed(2)).join(', ')}${across.length ? '; across a street: ' + JSON.stringify(across.slice(0, 4)) : ''}`);
    const se = ST.map(([, kind, R]) => [kind, Math.min(...R.map(r => r[4] - r[3])), Math.min(...R.map(r => r[5] - r[4])), behind(R.map(r => r[1]))]);
    check('the world: the steps and the ramp along the Seilergraben\'s wall lead from the pavement up to the street above, behind the barriers',
      se.length === 2 && se[0][0] === 1 && se[1][0] === 0 && se.every(([, a, b, c]) => a >= 0 && a < 0.2 && b >= 0 && b < 0.2 && c > 0.3), se.map(v => v.map(q => q.toFixed(2)).join('/')).join(', ')); }
  // the race's street is wider than the true one: a house that reaches over its barriers stands back whole, with its real front and roof, not cut
  { const far = new Map([...out.roofAt].map(([n, [x, z]]) => [n, Math.hypot(x, z)]).filter(q => q[1] > 6)), want = [231, 257, 673, 1575, 1585, 1636, 1638, 1640, 2069, 2122, 2245].filter(n => !far.has(n));
    check('the world: both churches with a measured roof carry it, and the houses over the race\'s barriers stand back whole with their real roofs (18 and more of them by 6 to 13 m)',
      out.roofAt.has(979) && out.roofAt.has(612) && far.size >= 18 && far.size === out.stats.movedFar && Math.max(...far.values()) < 13 && !want.length, `${far.size} houses, the farthest ${Math.max(...far.values()).toFixed(1)} m${want.length ? '; not: ' + want : ''}`); }
  // the houses' heights over their own ground, as measured (tools/zurich/visine.py): a real roof's eaves and ridge (ZD.rf: stavbe.py's strings, set down) with the wall's measured top between them
  { const num = new Map(), v = (s, i) => num.get(s[i]) * 90 + num.get(s[i + 1]); for (let i = 35; i < 127 && num.size < 90; i++) if (i !== 92) num.set(String.fromCharCode(i), num.size);
    let n = 0; const off = []; ZD.bld.forEach((b, k) => { const s = ZD.rf[k]; if (!s || b[5] < 3.2) return; n++;
      const nv = v(s, 4), P = Array.from({ length: nv }, (_, i) => [v(s, 8 + 4 * i) / 10, v(s, 10 + 4 * i) / 10]); let p = 8 + 4 * nv, lo = 1e9, hi = -1e9;
      for (let f = v(s, 6); f--;) { const gx = (v(s, p) - 4050) / 500, gz = (v(s, p + 2) - 4050) / 500, h = (v(s, p + 4) - 4050) / 10; let r = v(s, p + 6); p += 8;
        for (; r--;) { let m = v(s, p); p += 2; for (; m--; p += nv > 90 ? 2 : 1) { const q = P[nv > 90 ? v(s, p) : num.get(s[p])], y = h + gx * q[0] + gz * q[1]; lo = Math.min(lo, y); hi = Math.max(hi, y); } } }
      if (b[5] < lo - 2.5 || b[5] > hi + 2) off.push(k); });
    const gone = ZD.bld.reduce((a, b, k) => b[5] < 0 ? a.concat(k) : a, []);
    check('the houses stand as high over their ground as measured: a real roof\'s eaves and ridge on both sides of the wall\'s measured top (97 % and more), the houses that are no longer there left out',
      n > 1100 && off.length < 0.03 * n && gone.length === 19 && gone.every(k => !out.roofAt.has(k)), `${n} houses, ${off.length} off; ${gone.length} left out`); }
  // the strips between the road and the barriers: as grey as the road on the average (measured: 0.97 of its tone, as neutral), and the lawns that reach the road never on it
  { const V = out.verge; check('the world: the strips beside the road in the road\'s own tone, as the aerial image shows them, and the lawns along them beside the road', V.tone > 0.9 && V.tone < 1.05 && V.warm > 0.97 && V.warm < 1.05 && V.beds >= 150 && V.bedIn >= 0, `tone ${V.tone.toFixed(3)}, warmth ${V.warm.toFixed(3)}, ${V.beds} pieces of lawn, the nearest ${V.bedIn.toFixed(2)} m beside the road`); }
}

// ---- 3. the race: the field over 3 laps ----
{
  const orig = Math.random, M = C.MODELS[4];
  try {
    Math.random = seeded(7);
    const r = new C.Race(T, { numAI: d.rivals, playerGrid: d.rivals, laps: 3, tt: false, playerModel: M, playerNum: M.num || 1, assist: 2,
      phys: 'cs', seed: 11, difficulty: 1, chars: true, slip: true, flags: true, damage: 2 });
    r.start();
    const n0 = r.cars.length;
    let k = 0, t = 0, nan = false, resc = 0, side = 0;
    for (; t < 1500 && !r.cars.every(c => c.finished); t += DT) {
      Math.random = seeded(5000 + (++k)); C.aiControl(r.player, r, DT); r.step(DT);
      for (const c of r.cars) { if (!c.finished && c.q.k >= 0 && Math.abs(c.q.d) > T.w + 1) side++; if (!c.finished && (c.stuckT > 3 || c.wrongT > 3)) { r.rescue(c); resc++; } }
      if (k % 600 === 0 && !r.cars.every(c => [c.x, c.z, c.y || 0, c.speed, c.dist].every(Number.isFinite))) { nan = true; break; }
    }
    const fin = r.cars.filter(c => c.finished).length, best = Math.min(...r.cars.map(c => c.finishTime || 1e9));
    check('the race: the field of 12 over 3 laps on the autopilot, no NaN, every car to the flag, few rescues, none strays into a free way across the rails',
      n0 === 12 && !nan && fin === n0 && resc <= 6 && side < 120,
      `${fin}/${n0} at the flag in ${t.toFixed(0)} s, the winner ${best.toFixed(1)} s (${(3 * T.len / best * 3.6).toFixed(0)} km/h), ${resc} rescues, ${side} steps in the free ways`);
  } finally { Math.random = orig; }
}

// ---- 4. the free ways across the rails (def.prehodi; the user's decision 1. 1. 2027, P26): one car on its own ----
{
  const orig = Math.random;
  try {
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 9, playerModel: C.MODELS[4], assist: 0, phys: 'cs', seed: 11, difficulty: 1, damage: 0 }), P = r.player; r.start();
    let k = 0; const step = (st, thr, brk) => { Math.random = seeded(5000 + (++k)); P.digitalSteer = false; P.inSteer = st; P.inThr = thr; P.inBrk = brk; P.inHand = 0; r.step(DT); };
    while (r.state !== 'race' && k < 2000) step(0, 0, 1);
    const put = (x, z, h, v, i) => { P.place(x, z, h); P.q = T.query(x, z, i, {}); P.y = P.py = P.roadY = T.yAt(P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; P.w = 0; P.stuckT = P.wrongT = 0; };
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = () => P.vx * Math.cos(P.h) + P.vz * Math.sin(P.h), q = {}, pt = {};
    // how far the car's corners are past the limits (m; 0 inside the barriers or in a way), and how far the car is off Core's ground
    let past = 0, off = 0; const watch = () => { for (const [a, b] of P.corners) { const x = P.x + Math.cos(P.h) * a - Math.sin(P.h) * b, z = P.z + Math.sin(P.h) * a + Math.cos(P.h) * b;
      T.query(x, z, P.q.i, q); const bar = (q.d > 0 ? T.br : T.bl)[q.a], o = q.deep ? 9 : Math.abs(q.d) - bar; past = Math.max(past, Math.min(Math.max(0, o), q.k >= 0 ? Math.max(0, T.stubPen(q, 0, [])) : 9)); }
      off = Math.max(off, Math.abs(P.y - T.yAt(P.q))); };
    // from the road to a way's end and in reverse back to the road
    const rs = [];
    for (const S of T.stubs) { T.stubPt(S.k, S.te - 2, pt); put(pt.x, pt.z, Math.atan2(pt.tz, pt.tx), 5, S.i0); past = off = 0; let t = 0, far = 0;
      while (t < 25 && far < S.L - 3.6) { T.stubPt(S.k, Math.min((P.q.k === S.k ? P.q.st : S.te) + 5, S.Lend), pt); step(Math.max(-1, Math.min(1, wrap(Math.atan2(pt.z - P.z, pt.x - P.x) - P.h) * 2.5)), V() < 5 ? 0.6 : 0, 0); watch(); t += DT; if (P.q.k === S.k) far = Math.max(far, P.q.st); }
      const out = Math.abs(T.query(P.x, P.z, S.i0, q).d) - T.w, tin = t;
      while (t < 60 && !(Math.abs(P.q.d) < T.w - 0.5 && !P.q.deep)) { T.stubPt(S.k, Math.max((P.q.k === S.k ? P.q.st : S.te) - 6, 0), pt); step(Math.max(-1, Math.min(1, -wrap(Math.atan2(P.z - pt.z, P.x - pt.x) - P.h) * 2.5)), V() < -4 ? 0.3 : 0, V() > -4 ? 0.7 : 0); watch(); t += DT; }
      rs.push({ m: Math.round(S.s0), side: S.side, tin, t, out, past, off, ok: tin < 25 && t < 60 && past < 0.3 && off < 0.3 }); }
    check('the free ways across the rails: 21, where the tram tracks leave the road; into every one of them 10 m and more off the asphalt and in reverse back, never past a limit, on the ground all the way', rs.length === 21 && rs.every(x => x.ok && x.out > 10),
      rs.filter(x => !(x.ok && x.out > 10)).map(x => JSON.stringify(x)).join(' ') || `${Math.min(...rs.map(x => x.out)).toFixed(0)}-${Math.max(...rs.map(x => x.out)).toFixed(0)} m off the asphalt, the slowest there and back ${Math.max(...rs.map(x => x.t)).toFixed(1)} s`);
    // the barriers' ends and the ways' edges: at every mouth aimed 4 m before its middle, at it and 4 m after it, at 45, 90 and 135 degrees, 8 and 25 m/s, on the throttle for 2 s, then away: in reverse, to and fro on the lock
    let nk = 0, top = 0, where = '', lift = 0; const stuck = [];
    for (const S of T.stubs) for (const o of [-4, 0, 4]) for (const an of [45, 90, 135]) for (const v of [8, 25]) { const i = T.idx(S.s0 + o - 5 / Math.tan(an * Math.PI / 180)), h = T.hd[i] + S.side * an * Math.PI / 180;
      put(T.px[i] + T.nx[i] * S.side, T.pz[i] + T.nz[i] * S.side, h, v, i); past = off = 0; for (let n = 0; n < 240; n++) { step(0, 0.7, 0); watch(); } nk++; const wo = `${Math.round(S.s0)}${S.side > 0 ? 'r' : 'l'}/${o}/${an}/${v}`; if (past > top) { top = past; where = wo; } lift = Math.max(lift, off);
      for (let n = 0; n < 480 && V() > 0.2; n++) { step(0, 0, 1); watch(); } const x0 = P.x, z0 = P.z; let w = 0;
      for (const [st, back] of [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]]) { if (w >= 1) break; for (let n = 0; n < 24; n++) step(0, 0, 0); for (let n = 0; n < 180 && w < 1; n++) { step(st, back ? 0 : 0.6, back ? 1 : 0); watch(); w = Math.hypot(P.x - x0, P.z - z0); } }
      if (w < 1) stuck.push(wo); }
    check('the barriers\' ends and the edges of the ways stop a car: none past them, from each it gets away by itself', top < 0.5 && lift < 0.5 && !stuck.length, `${nk} hits, at most ${top.toFixed(2)} m past (${where}), off the ground ${lift.toFixed(2)} m, stuck ${stuck.length} ${stuck.slice(0, 6).join(' ')}`);
  } finally { Math.random = orig; }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
