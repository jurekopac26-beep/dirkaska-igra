// Sosnová: the barriers' course (28 Dec 2026, "the fence winds too much, straighten it after OpenStreetMap"). Works out the line and writes it into
// js/tracks/sosnova.js (const OGRAJA) and tools/sosnova/ograja.txt, which build.py puts into the track file it makes.
//   node tools/sosnova/ograja.js
// Outer bound: the fence round the circuit (OSM way 1532982736, © OpenStreetMap contributors, ODbL; the track's metres), 1.4 m inside it, and never farther
// from the road than the line without it (def.walls' own entries); inner bound 3.5 m past the asphalt; between them the smoothest line (its bending the least).
// The finish straight's left (the paddock's barrier, 4 m past the road) and right (the wide asphalt, def.wide) stay as they are.
'use strict';
const fs = require('fs'), path = require('path'), { loadCore } = require('../../tests/lib/core.js');
const LAMBDA = 400, OWN = 9;   // (OWN: how many entries def.walls has before OGRAJA)
const FENCE = [[-284.3, -56.7], [-277.6, -115], [-254, -189], [-230.2, -238.4], [-205.5, -283.2], [-191.9, -295.8], [-170, -295.8], [-14.8, -250.9], [45, -200.6], [86, -138], [112.2, -83.3],
  [146.8, -46.8], [178, -8.4], [172.6, 9.4], [166.1, 31.1], [132, 43.4], [91, 55.7], [74.9, 54.2], [4, 47.3], [-128, 34.5], [-244.7, 25.6], [-271.4, 3.9], [-284.3, -56.7]];
const C = loadCore(), def = C.TRACKS.find(d => d.id === 'sosnova'); def.walls = def.walls.slice(0, OWN);
const T = new C.Track(def), N = T.N, W = (i) => ((i % N) + N) % N, wi = (i) => T.wAt(i);
const toFence = (i, side) => {   // along the sample's normal to the real fence, m
  let b = 1e9; const px = T.px[i], pz = T.pz[i], dx = T.nx[i] * side, dz = T.nz[i] * side;
  for (let k = 0; k + 1 < FENCE.length; k++) { const [x, z] = FENCE[k], ex = FENCE[k + 1][0] - x, ez = FENCE[k + 1][1] - z, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue;
    const t = ((x - px) * ez - (z - pz) * ex) / D, u = ((x - px) * dz - (z - pz) * dx) / D; if (t > 0 && u >= 0 && u <= 1 && t < b) b = t; }
  return b; };
const runs = [];
for (const side of [-1, 1]) {
  const old = Array.from(side > 0 ? T.br : T.bl), lo = old.map((o, i) => Math.min(o, wi(i) + 3.5)), hi = old.map((o, i) => Math.max(lo[i], Math.min(o, toFence(i, side) - 1.4)));
  if (side < 0) for (let i = 0; i < N; i++) { const d = i * T.ds; if (d < 40 || d > T.len - 109) lo[i] = hi[i] = old[i]; }
  else for (let i = 0; i < N; i++) { const d = i * T.ds; if (d < 26 || d > 1618) lo[i] = hi[i] = old[i]; }   // (def.wide by the start is added after def.walls; smooth already)
  const o = hi.slice(), nx = (i) => T.nx[W(i)] * side, nz = (i) => T.nz[W(i)] * side, X = (i) => T.px[W(i)] + nx(i) * o[W(i)], Z = (i) => T.pz[W(i)] + nz(i) * o[W(i)];
  const bend = (A, i) => A(i - 2) - 4 * A(i - 1) + 6 * A(i) - 4 * A(i + 1) + A(i + 2);
  for (let it = 0; it < 40000; it++) for (let q = 0; q < N; q++) { const i = it & 1 ? N - 1 - q : q, g = LAMBDA * (bend(X, i) * nx(i) + bend(Z, i) * nz(i)) + o[i] - hi[i]; o[i] = Math.min(hi[i], Math.max(lo[i], o[i] - g / (6 * LAMBDA + 1))); }
  let a = -1, gap = 0;
  for (let i = 0; i <= N; i++) { const c = i < N && Math.abs(o[i] - old[i]) > 0.1;
    if (c) { if (a < 0) a = i; gap = 0; } else if (a >= 0 && (++gap > 4 || i === N)) { const v = []; for (let j = a; j <= i - gap; j++) v.push(Math.round((o[j] - wi(j)) * 10)); runs.push(`[${a}, ${side}, [${v.join(',')}]]`); a = -1; gap = 0; } }
}
const txt = `  // The barriers' course (made by tools/sosnova/ograja.js, 28 Dec; the user: "the fence winds too much, straighten it after OpenStreetMap"): the entries of
  // def.walls below made short teeth in the line, and on the left it ran up to 15 m outside the real fence round the circuit (OSM w1532982736). On the outside
  // it now keeps inside that fence, elsewhere (OSM has no barrier in the infield: assumed) it is the same line drawn smooth; nowhere farther from the road
  // than before, nowhere nearer than 3.5 m past the asphalt. [first sample, side (-1 left, 1 right), decimetres past the road's edge, one a sample]
  const OGRAJA = [
    ${runs.join(',\n    ')},
  ].flatMap(([i0, side, dm]) => dm.map((v, k) => [(i0 + k) * ${T.ds}, (i0 + k) * ${T.ds}, side, v / 10, 2]));
`;
fs.writeFileSync(path.join(__dirname, 'ograja.txt'), txt);
const f = path.join(__dirname, '..', '..', 'js', 'tracks', 'sosnova.js'); let s = fs.readFileSync(f, 'utf8');
if (s.includes('const OGRAJA = [')) s = s.replace(/  \/\/ The barriers' course[\s\S]*?side, v \/ 10, 2\]\)\);\n/, () => txt);
else s = s.replace('  TRACK_DEFS.push({\n', () => txt + '  TRACK_DEFS.push({\n').replace('[1114, 1126, 1, 3.5, 8]],', '[1114, 1126, 1, 3.5, 8]].concat(OGRAJA),');
fs.writeFileSync(f, s); console.log(runs.length, 'runs,', txt.length, 'characters');
