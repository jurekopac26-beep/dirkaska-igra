// Montréal, Kanada: the kerbs are felt where they are drawn, and the ground beside Turns 8 and 9 is asphalt (the user's decision of 1. 1. 2027;
// docs/proge/montreal.md, docs/odlocitve.md). Before it the tyres felt the shared rule's kerbs (both sides of every bend: 1182 m left and 1208 m
// right) against the 390 and 432 m drawn, and the chicane's verges drove as grass. Without the browser: the track from Core, the world built in Node.
//   node tests/montreal-robniki.test.js
// @run 60 s
// @run with ^js/(tracks/montreal|world-montreal)\.js$
// @run with ^js/(core|world)\.js$
// Checked here:
// - the table (js/tracks/montreal.js KERBS -> def.kerbs, def.curbAt): 16 kerbs, each on one side, the same samples for both physics
// - felt = table: a wheel 0.75 m past the road's edge is on a kerb exactly on the table's samples, with Klasična and with Nova, on each side
// - drawn = felt: the world's kerb meshes have a row of vertices on exactly those samples and sides, and nowhere else
// - the shared rule is gone: where it had kerbs and OpenStreetMap has none (712-758 m, 1104-1286 m) no wheel feels one
// - Turns 8 and 9 (2192-2296 m, both sides): from the kerb (or the road's edge) to the barrier the ground drives as the track's asphalt run-offs
//   (paving: more grip than grass), nowhere grass, and the world draws asphalt there
// - everywhere else the run-offs are where the shared rule has them (the wall more than 11 m past the road's edge)
// - nothing else moved: the track built without the three fields has the same road, width, walls, heights and pit lane
'use strict';
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore(), def = C.TRACKS.find(d => d.id === 'montreal');
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (detail ? ': ' + detail : '')); };
const { T, scene } = buildWorld(C, 'montreal'), N = T.N, ds = T.ds, w = T.w, q = {};
// (a probe in the middle of the stretch from the sample i to the next, lat metres from the centre line: the stretch the sample's flags stand for)
const probe = (i, side, lat, nova) => { const j = (i + 1) % N, x = (T.px[i] + T.px[j]) / 2 + (T.nx[i] + T.nx[j]) / 2 * lat * side, z = (T.pz[i] + T.pz[j]) / 2 + (T.nz[i] + T.nz[j]) / 2 * lat * side; return T.surface(T.query(x, z, i, q), nova); };
const at = (i, side, lat) => probe(i, side, lat, false), atN = (i, side, lat) => probe(i, side, lat, true);
const runs = (f) => { const r = []; for (let i = 0; i < N; i++) if (f(i)) { if (r.length && r[r.length - 1][1] === i - 1) r[r.length - 1][1] = i; else r.push([i, i]); } return r.map(([a, b]) => Math.round(a * ds) + '-' + Math.round(b * ds)).join(', '); };
const SIDES = [[-1, 0, 'left'], [1, 1, 'right']];

// the table
{ const K = def.kerbs || [], A = def.curbAt || [];
  check('the table: 16 kerbs, each on one side, the classic physics\' rows beside them', K.length === 16 && A.length === 16 && K.every((r, k) => Math.abs(r[2]) === 1 && A[k][2] === r[2] && A[k][0] === r[0]), `${K.length} rows`);
  check('Core has a kerb array a side for each physics, the same samples in both', !!(T.kerbLR && T.curbS) && [0, 1].every(h => T.kerbLR[h].every((v, i) => !v === !T.curbS[h][i])));
  const m = [0, 1].map(h => T.kerbLR ? T.kerbLR[h].reduce((s, v) => s + v, 0) * ds : 0);
  check('the kerbs\' length: 380-400 m left, 425-445 m right (OpenStreetMap: 790 m together)', m[0] > 380 && m[0] < 400 && m[1] > 425 && m[1] < 445, `${m[0].toFixed(0)} m left, ${m[1].toFixed(0)} m right`);
  for (const [a, b, sd] of K) { const h = sd > 0 ? 1 : 0, i0 = Math.round(a / ds), i1 = Math.floor(b / ds); let n = 0; for (let i = i0; i <= i1; i++) if (!T.kerbLR[h][i] || T.kerbLR[1 - h][i] && !K.some(r => r[2] === -sd && r[0] <= i * ds + 1 && r[1] >= i * ds - 1)) n++;
    if (n) check(`the kerb ${Math.round(a)}-${b} m on its side only`, false, `${n} samples off`); }
}

if (!T.kerbLR || !T.curbS) { console.log(`FAIL: ${bad} checks (the track has no table of kerbs: the rest is not checked)`); process.exit(1); }

// felt = table, both physics
for (const [side, h, name] of SIDES) {
  const cs = runs(i => (at(i, side, w + 0.75) === 1) !== !!T.kerbLR[h][i]), nv = runs(i => (atN(i, side, w + 0.75) === 1) !== !!T.kerbLR[h][i]);
  check(`felt = table, ${name}, Klasična`, !cs, cs || `${T.kerbLR[h].reduce((s, v) => s + v, 0)} samples`);
  check(`felt = table, ${name}, Nova`, !nv, nv);
  const past = runs(i => at(i, side, w + T.curbW + 0.4) === 1 || atN(i, side, w + T.curbW + 0.4) === 1);
  check(`no kerb is felt past its width (${T.curbW} m), ${name}`, !past, past);
}

// drawn = felt: the kerb meshes' rows
{ const D = [new Uint8Array(N), new Uint8Array(N)]; let n = 0, far = 0;
  scene.traverse((m) => { const g = m.geometry, mt = m.material; if (!m.isMesh || m.name !== 'mtRoad' || !mt || !mt.map || mt.map.name !== 'curb') return;
    const P = g.attributes.position, E = m.matrixWorld.elements;
    for (let v = 0; v < P.count; v++) { const x0 = P.getX(v), y0 = P.getY(v), z0 = P.getZ(v), x = E[0] * x0 + E[4] * y0 + E[8] * z0 + E[12], z = E[2] * x0 + E[6] * y0 + E[10] * z0 + E[14];
      let B = 1e9, j = 0; for (let i = 0; i < N; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < B) { B = d; j = i; } }
      const lat = (x - T.px[j]) * T.nx[j] + (z - T.pz[j]) * T.nz[j]; D[lat > 0 ? 1 : 0][j] = 1; n++; if (Math.abs(lat) < w - 0.3 || Math.abs(lat) > w + T.curbW + 0.3) far++; } });
  check('the world draws kerbs', n > 500, `${n} vertices`);
  check('the drawn kerbs lie on the road\'s edge (from the edge to the kerbs\' width past it)', far === 0, `${far} vertices elsewhere`);
  for (const [side, h, name] of SIDES) {
    const miss = runs(i => T.kerbLR[h][i] && !D[h][i]), extra = runs(i => !T.kerbLR[h][i] && D[h][i]);
    check(`drawn = felt, ${name}: every felt kerb is drawn`, !miss, miss && 'felt, not drawn (m): ' + miss);
    check(`drawn = felt, ${name}: every drawn kerb is felt`, !extra, extra && 'drawn, not felt (m): ' + extra);
  }
}

// the shared rule's kerbs where there are none
for (const [a, b] of [[712, 758], [1104, 1286]]) { let n = 0, bend = 0;
  for (let s = a; s <= b; s += 2) { const i = T.idx(s); if (Math.abs(T.k[i]) > 1 / 190) bend++; for (const side of [-1, 1]) if (at(i, side, w + 0.75) === 1 || atN(i, side, w + 0.75) === 1) n++; }
  check(`${a}-${b} m: a bend (the shared rule had kerbs on both sides), OpenStreetMap has none, none is felt`, n === 0 && bend > 0, `${n} kerb samples, ${bend} in the bend`); }

// Turns 8 and 9: asphalt from the kerb to the barrier
{ const A = 2192, B = 2296, S = C.CSSURF, I0 = Math.ceil(A / ds), I1 = Math.floor(B / ds);   // (the samples 1096-1147: 2192.4-2296.4 m)
  check('paving (the asphalt run-offs) grips more than grass and less than the road', S && S[4].lat > S[2].lat && S[4].lat < S[0].lat && S[4].tr > S[2].tr, S && `side grip ${S[4].lat} against grass ${S[2].lat}, traction ${S[4].tr} against ${S[2].tr}`);
  check('the track\'s run-offs are asphalt (def.runoffTarmac)', def.runoffTarmac === true);
  for (const [side, h, name] of SIDES) { const sf = {}; let grass = 0, n = 0, widest = 0;
    for (let i = I0; i <= I1; i++) { const bar = Math.min(side > 0 ? T.br[i] : T.bl[i], side > 0 ? T.br[i + 1] : T.bl[i + 1]), e0 = w + (T.kerbLR[h][i] ? T.curbW : 0); widest = Math.max(widest, bar - e0);
      for (let lat = e0 + 0.2; lat < bar - 0.3; lat += 0.5) for (const f of [at, atN]) { const c = f(i, side, lat); sf[c] = (sf[c] || 0) + 1; n++; if (c !== 4) grass++; } }
    check(`Turns 8 and 9, ${name}: from the kerb to the barrier the ground is paving, with both physics`, n > 300 && grass === 0, `${n} points, by kind ${JSON.stringify(sf)}, the verge up to ${widest.toFixed(1)} m wide`);
    const fl = side > 0 ? T.gravR : T.gravL; let un = 0; for (let i = I0; i <= I1; i++) if (!fl[i]) un++;
    check(`Turns 8 and 9, ${name}: every sample is a run-off`, un === 0, `${un} not`); }
  // drawn: an asphalt vertex at the foot of the barrier (0.3 m before it) on each sample's own cross-section
  const V = [];
  scene.traverse((m) => { const g = m.geometry, mt = m.material; if (!m.isMesh || m.name !== 'mtRoad' || !mt || (mt.map && mt.map.name) !== 'asphalt') return;
    const P = g.attributes.position, E = m.matrixWorld.elements, c = T.idx((A + B) / 2);
    for (let v = 0; v < P.count; v++) { const x0 = P.getX(v), y0 = P.getY(v), z0 = P.getZ(v), x = E[0] * x0 + E[4] * y0 + E[8] * z0 + E[12], z = E[2] * x0 + E[6] * y0 + E[10] * z0 + E[14];
      if ((x - T.px[c]) ** 2 + (z - T.pz[c]) ** 2 < 120 * 120) V.push(x, z); } });
  for (const [side, h, name] of SIDES) { let n = 0, miss = 0; const D = new Uint8Array(N);
    for (let i = I0; i <= I1; i++) { const lat = (side > 0 ? T.br[i] : T.bl[i]) - 0.3, x = T.px[i] + T.nx[i] * lat * side, z = T.pz[i] + T.nz[i] * lat * side; n++;
      for (let v = 0; v < V.length; v += 2) if ((V[v] - x) ** 2 + (V[v + 1] - z) ** 2 < 0.25) { D[i] = 1; break; } if (!D[i]) miss++; }
    const gap = runs(i => i >= I0 && i <= I1 && !D[i]);
    check(`Turns 8 and 9, ${name}: the world draws asphalt out to the barrier`, miss <= (side > 0 ? 12 : 0) && (!gap || /^22[5-9]\d-22[5-9]\d$/.test(gap)), `${n - miss} of ${n} samples` + (gap ? ', not at ' + gap + ' m (the mouth of the side road at 2270 m, asphalt of its own)' : '')); }
}

// the run-offs elsewhere: the shared rule's; the road, the walls and the pit lane as without the three fields
{ const prej = Object.assign({}, def); delete prej.kerbs; delete prej.curbAt; delete prej.gravelAt;
  const P = new C.Track(prej), out = (i) => { const s = i * ds; return s < 2191 || s > 2298; };
  let d = 0, r = 0; for (let i = 0; i < N; i++) if (out(i)) { if (T.gravL[i] !== P.gravL[i] || T.gravR[i] !== P.gravR[i]) d++; if (T.gravL[i] !== (T.bl[i] > w + 11 ? 1 : 0) || T.gravR[i] !== (T.br[i] > w + 11 ? 1 : 0)) r++; }
  check('outside Turns 8 and 9 the run-offs are the shared rule\'s (the wall more than 11 m past the edge), to the sample', d === 0 && r === 0, `${d} samples differ from the track without the table, ${r} from the rule`);
  const same = (k) => { const a = T[k], b = P[k]; if (!a || !b || a.length !== b.length) return a === b; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const moved = ['px', 'pz', 'nx', 'nz', 'k', 'hy', 'bl', 'br', 'rl'].filter(k => !same(k));
  check('the road, its width, the walls, the heights and the racing line did not move', P.N === N && P.len === T.len && P.w === w && !moved.length, moved.join(', ') || `${N} samples, ${T.len.toFixed(1)} m`);
  check('the pit lane is where it was', JSON.stringify(P.pitJ()) === JSON.stringify(T.pitJ()), JSON.stringify(T.pitJ()));
  check('the road is one kind of road still (no verges, widths or surfaces of its own per sample)', !T.wa && !T.sf && !T.vg && !T.gk);
}

console.log(bad ? `FAIL: ${bad} checks` : 'OK: all checks');
process.exit(bad ? 1 : 0);
