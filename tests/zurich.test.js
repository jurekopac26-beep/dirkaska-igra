// Zürich, Švica (track 'zurich', docs/proge/zurich.md): a city race from the lake up the hill and through the town (OpenStreetMap,
// tools/proga-podatki.py, tools/zurich/build.py), no browser. The track: a closed circuit named after the place, not a test track any more (the
// user's choice 14. 12. 2026: the new course and back in the game), one lap of 7.03 km, the quay by the lake and the climb of ~78 m up the hill,
// the places in the order of the lap, no names of people, the widths, the two bridges (Walchebrücke, Quaibrücke), the bends rounded to at least
// 13 m; then the world built here (its flat roofs, no wall and no
// side street's kerb in front of the barriers) and the game's race: the field of 12 over 3 laps on the autopilot, no NaN, every car to the flag.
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
    if (!m.isMesh || m.isInstancedMesh || m.name === 'brakeBoards') return;   // (the braking boards, js/world.js: a circuit's; here none, the city's streets: tests/boards.test.js)
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, e = m.matrixWorld.elements;
    const at = (k) => { const q = ix ? ix.getX(k) : k, x = p.getX(q), y = p.getY(q), z = p.getZ(q); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
    const col = m.geometry.attributes.color;
    for (let t = 0; t + 2 < n; t += 3) {
      const A = at(t), B = at(t + 1), D = at(t + 2);
      if (col) { const q = ix ? ix.getX(t) : t, c = [col.getX(q), col.getY(q), col.getZ(q)];
        if (KERB.some(K => K.every((v, k) => Math.abs(v - c[k]) < 0.012))) { const x = (A[0] + B[0] + D[0]) / 3, z = (A[2] + B[2] + D[2]) / 3, y = (A[1] + B[1] + D[1]) / 3, i = near(x, z);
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
    let k = 0, t = 0, nan = false, resc = 0;
    for (; t < 1500 && !r.cars.every(c => c.finished); t += DT) {
      Math.random = seeded(5000 + (++k)); C.aiControl(r.player, r, DT); r.step(DT);
      for (const c of r.cars) if (!c.finished && (c.stuckT > 3 || c.wrongT > 3)) { r.rescue(c); resc++; }
      if (k % 600 === 0 && !r.cars.every(c => [c.x, c.z, c.y || 0, c.speed, c.dist].every(Number.isFinite))) { nan = true; break; }
    }
    const fin = r.cars.filter(c => c.finished).length, best = Math.min(...r.cars.map(c => c.finishTime || 1e9));
    check('the race: the field of 12 over 3 laps on the autopilot, no NaN, every car to the flag, few rescues',
      n0 === 12 && !nan && fin === n0 && resc <= 6,
      `${fin}/${n0} at the flag in ${t.toFixed(0)} s, the winner ${best.toFixed(1)} s (${(3 * T.len / best * 3.6).toFixed(0)} km/h), ${resc} rescues`);
  } finally { Math.random = orig; }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
