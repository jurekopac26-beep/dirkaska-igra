// Silkeborg, Danska: the circuit on the heath at Skellerup by Silkeborg (its long layout, 2.3 km, anticlockwise; docs/proge/silkeborg.md).
// The layout at its real length, anticlockwise, twisty (hardly a straight); its corners by plain descriptions in their order round the lap,
// each turning its way; the heights (nearly flat, the south loop lowest); the pits on the right of the finish straight past the start line;
// the scenery data (terrain, land cover, the sand, the burial mounds, the buildings and the fences); a whole AI race to the finish in the
// dry and in the rain.
//   node tests/silkeborg.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'silkeborg'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };

// 1. the track: its name (a place and its country), a closed circuit of 6 laps, 2.3 km within 3 % (realKm 2.3), anticlockwise, not a
// test track; twisty: at least 550 degrees of turning a kilometre (the game's smoothed line: about 606; the plan's 789 is of the OSM points 5 m apart)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: positive = anticlockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Silkeborg, Danska" (English "Silkeborg, Denmark"), a closed circuit, 6 laps, 2.3 km within 3 % (realKm 2.3), anticlockwise, not a test track, at least 550 °/km of turning',
    def.name === 'Silkeborg, Danska' && def.en.name === 'Silkeborg, Denmark' && !T.open && def.laps === 6 && Math.abs(T.len / 2300 - 1) < 0.03 && def.realKm === 2.3 && area > 0 && !def.test && !def.pending && perKm > 550,
    `${T.len.toFixed(1)} m (${((T.len / 2300 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, each
// turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place; the tightest radius on the centre line, the
// nearest legs of the lap apart
{
  const want = { 'Dvojni levi': [1, 60], 'Hitri desni': [-1, 20], 'Ovinek pri tribunah': [1, 90], 'Dvojni desni': [-1, 60], 'S-zavoji': [1, 60], 'Gozdni ovinek': [1, 90],
    'Dolgi levi': [1, 50], 'Ovinek pri gomili': [1, 90], 'Ovinek ob resavi': [-1, 50], 'Zadnji ovinek': [1, 60] };
  const order = ['Dvojni levi', 'Hitri desni', 'Ovinek pri tribunah', 'Dvojni desni', 'S-zavoji', 'Gozdni ovinek', 'Dolgi levi', 'Ovinek pri gomili', 'Ovinek ob resavi', 'Zadnji ovinek', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };   // (Track.k > 0: a right-hander; here + left)
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 11 named places in their order round the lap (the double left ... the finish straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: left at the double left, the grandstand corner, the esses, the forest corner, the long left, barrow corner and the last corner; right at the fast right, the double right and the heath corner',
    cs.length === 10 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: no bend under a 12 m radius; the legs of the lap at least 40 m apart (room for the run-offs between them)', 1 / kmax >= 12 && legs >= 40, `tightest radius ${(1 / kmax).toFixed(1)} m, nearest legs ${legs.toFixed(1)} m`);
  check('track: the 14 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 14 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: nearly flat, 3-4.5 m from the highest (by the start, on the straight or the run to the double left) to the lowest (the
// south loop: between the long left and the heath corner); the steepest grade under 4 %
{
  let lo = 1e9, hi = -1e9, iLo = 0, iHi = 0, g = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } g = Math.max(g, Math.abs(T.grade[i])); }
  const dLo = dS(iLo * T.ds), dHi = dS(iHi * T.ds);
  check('heights: 3-4.5 m from the highest (within 300 m of the start line) to the lowest (the south loop, 1.4-1.9 km), the steepest grade under 4 %',
    hi - lo > 3 && hi - lo < 4.5 && (dHi < 300 || dHi > T.len - 300) && dLo > 1400 && dLo < 1900 && g < 0.04, `${(hi - lo).toFixed(1)} m, highest at ${Math.round(dHi)} m, lowest at ${Math.round(dLo)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 4. the pits: the lane on the right of the finish straight from before the start line to after it, the straight no tighter than a 250 m
// radius along the boxes, the 13 crews' boxes in the lane, the pit wall along it; the start line on the finish straight's sign side
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = P[1] + 60; d <= P[2] - 30; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the finish straight past the start line, the straight no tighter than a 250 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall along it',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -100 && P[2] > 100 && 1 / kmax > 250 && dfs > T.len - 200 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === 1),
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
}
// 5. the scenery data (tools/silkeborg/build.py): terrain and land cover round the track, the six small grandstands (OSM's, each on its own
// front line at its real place, 36-49 m from the centre line), the sand round the circuit (OSM), the three burial mounds (one by barrow corner, within 60 m of the road), the buildings and the fences
{
  const sk = def.sk, gomila = def.names.find(c => c[0] === 'Ovinek pri gomili'), dG = near(gomila[1], gomila[2]).d;
  const mounds = sk.mounds.map(([x, z, r, h]) => ({ ...near(x, z), r, h })), byCorner = mounds.find(m => m.off < 60 && Math.abs(m.d - dG) < 80);
  const tr = def.stands.map(s => { const [x0, z0, x1, z1] = s[9]; return { ...near((x0 + x1) / 2, (z0 + z1) / 2), L: Math.hypot(x1 - x0, z1 - z0) }; });
  const inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  check('scenery: terrain and land cover 300 m and more round the whole track; the 6 small OSM grandstands 11.9 m long at their real places, two by the double left and four before the grandstand corner; the sand (5 or more outlines), 3 burial mounds 2-3 m high (one by barrow corner, within 60 m of the road), buildings and fences',
    inGrid(def.dem) && inGrid(def.lc) && def.stands.length === 6 && tr.every(q => Math.abs(q.L - 11.9) < 0.2 && q.off > 30 && q.off < 46) && tr.filter(q => q.d > 200 && q.d < 235).length === 2 && tr.filter(q => q.d > 520 && q.d < 610).length === 4 && sk.sand.length >= 5 && sk.sand.every(p => p.length >= 8)
      && sk.mounds.length === 3 && mounds.every(m => m.h >= 2 && m.h <= 3) && !!byCorner && sk.bld.length / 6 >= 8 && sk.fence.length >= 8,
    `${sk.sand.length} sand outlines, mounds ${mounds.map(m => Math.round(m.off) + ' m off at ' + Math.round(m.d) + ' m').join(', ')}, ${sk.bld.length / 6} buildings, ${sk.fence.length} fences`);
}
// 4b. the barrier before the building by the back section (wide: chosen by the user, a gentle transition): 15-16 m from the centre line at the building's
// corner, back on its own line before 1120 m and after 1196 m, nowhere there more than 36 degrees to the road; the axis and the right edge untouched
{
  const T0 = new C.Track({ ...def, wide: undefined }), at = (s) => T.idx(T.startS + s), ch = []; let turn = 0, other = 0;
  for (let i = 0; i < T.N; i++) { if (Math.abs(T.bl[i] - T0.bl[i]) > 1e-6) ch.push(dS(i * T.ds)); if (T.br[i] !== T0.br[i] || T.px[i] !== T0.px[i] || T.pz[i] !== T0.pz[i]) other++; }
  const P = (i) => [T.px[i] - T.nx[i] * T.bl[i], T.pz[i] - T.nz[i] * T.bl[i]];
  for (let s = 1115; s < 1200; s += T.ds) { const i = at(s), [x0, z0] = P(i), [x1, z1] = P((i + 1) % T.N), c = Math.cos(T.hd[i]), q = Math.sin(T.hd[i]), dx = x1 - x0, dz = z1 - z0; turn = Math.max(turn, Math.abs(Math.atan2(dz * c - dx * q, dx * c + dz * q)) * 180 / Math.PI); }
  check('the barrier by the building (1156 m, left): 15-16 m off the centre line there, eased in and out between 1120 and 1196 m, at most 36 degrees to the road, nothing else moved',
    T.bl[at(1156)] > 15 && T.bl[at(1156)] < 16 && Math.min(...ch) >= 1119 && Math.max(...ch) <= 1197 && turn < 36 && !other, `${T.bl[at(1156)].toFixed(1)} m, ${Math.min(...ch).toFixed(0)}-${Math.max(...ch).toFixed(0)} m, ${turn.toFixed(1)} degrees, other samples ${other}`);
}
// 5b. off the lap (tools/silkeborg/okolica.py, OpenStreetMap): the circuit's asphalt inside it (pads) with both ends of its short cuts at the lap,
// the dirt tracks and paths and the fences within the 62 m strip, none of them through a building or a mound; the gate on the side road
{
  const sk = def.sk, pts = (p) => { const o = []; for (let k = 2; k < p.length; k += 2) { const n = Math.max(1, Math.ceil(Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]) / 2)); for (let q = 0; q <= n; q++) o.push([p[k - 2] + (p[k] - p[k - 2]) * q / n, p[k - 1] + (p[k + 1] - p[k - 1]) * q / n]); } return o; };
  const inBld = (x, z, m) => { for (let k = 0; k < sk.bld.length; k += 6) { const [bx, bz, L, W, deg] = sk.bld.slice(k, k + 5), c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), u = (x - bx) * c + (z - bz) * s, v = -(x - bx) * s + (z - bz) * c; if (Math.abs(u) < L / 2 + m && Math.abs(v) < W / 2 + m) return true; } return false; };
  const hit = [...sk.pads, ...sk.poti].filter(([, hw, p]) => pts(p).some(([x, z]) => inBld(x, z, hw - 0.5) || sk.mounds.some(([mx, mz, r]) => Math.hypot(x - mx, z - mz) < r)));
  const far = (l) => Math.max(...l.map(p => Math.max(...pts(p).map(([x, z]) => near(x, z).off)))), len = (l) => l.reduce((a, p) => { for (let k = 2; k < p.length; k += 2) a += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); return a; }, 0);
  const own = sk.pads.filter(q => !q[0]).map(q => q[2]), ends = own.filter(p => near(p[0], p[1]).off < 3 || near(p[p.length - 2], p[p.length - 1]).off < 3).length;
  const L = [len(own), len(sk.poti.map(q => q[2])), len(sk.fence)], [gx, gz] = sk.vrata[0];
  check('off the lap: over 1.2 km of the circuit\'s own asphalt inside it (at least 8 of its pieces join the lap), over 1 km of dirt tracks and paths and 2 km of fences within 63 m of the road, none through a building or a mound; the gate on the side road',
    L[0] > 1200 && ends >= 8 && L[1] > 1000 && L[2] > 2000 && far(sk.poti.map(q => q[2])) < 63 && far(sk.fence) < 63 && !hit.length && sk.vrata.length === 1 && def.stranske.length > 0 && near(gx, gz).off < 40,
    `asphalt ${Math.round(L[0])} m (${ends} pieces join), dirt ${Math.round(L[1])} m, fences ${Math.round(L[2])} m, through buildings or mounds: ${hit.length}`);
}
const pts2 = (p) => { const o = []; for (let k = 0; k < p.length; k += 2) o.push([p[k], p[k + 1]]); return o; };
// 5c. the surroundings (OSM too): the four car parks clear of the road, the mast 160 m off, the row of trees, the mown lawns, the seven buildings added; farther off
// the metal wall going on where js/world-realizem13.js's one ends, the paddock's fences and roads, the fields beyond the woods, none on the road
{
  const sk = def.sk, area = (p) => { let a = 0; for (let k = 0; k < p.length; k += 2) { const j = (k + 2) % p.length; a += p[k] * p[j + 1] - p[j] * p[k + 1]; } return Math.abs(a) / 2; };
  const A = sk.park.reduce((a, p) => a + area(p), 0), off = Math.min(...sk.park.flatMap(p => pts2(p).map(([x, z]) => near(x, z).off))), m = near(...sk.jambor.flat());
  check('the surroundings: 4 car parks of 2.5-2.8 ha together, none on the road; the lattice mast 150-170 m off; a row of trees, over 20 mown lawns, 7 buildings more',
    sk.park.length === 4 && A > 25000 && A < 28000 && off > 14 && m.off > 150 && m.off < 170 && sk.drevored.length === 1 && sk.trava.length > 20 && sk.hise.length === 42,
    `${Math.round(A)} m2, ${off.toFixed(0)} m from the road's middle, mast ${m.off.toFixed(0)} m off at ${Math.round(m.d)} m, ${sk.trava.length} lawns`);
  const len = (p) => { let a = 0; for (let k = 2; k < p.length; k += 2) a += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]); return a; }, sum = (l) => l.reduce((a, p) => a + len(p), 0), min = (l) => Math.min(...l.flatMap(p => pts2(p).map(([x, z]) => near(x, z).off)));
  const W = sk.zid[0], C = sk.ceste.map(q => q[2]), D = [min(sk.zid), min(sk.fence2), min(C), min(sk.njive)], F = sk.njive.reduce((a, p) => a + area(p), 0) / 1e4;
  check('farther off: the metal wall\'s other 110-130 m, over 500 m of fences and over 300 m of roads round the paddock and the car parks, over 10 ha of fields; the wall, the fences and the fields over 40 m from the road\'s middle, the roads clear of the barriers (over 20 m)',
    sk.zid.length === 1 && len(W) > 110 && len(W) < 130 && sum(sk.fence2) > 500 && sum(C) > 300 && F > 10 && Math.min(D[0], D[1], D[3]) > 40 && D[2] > 20,
    `wall ${Math.round(len(W))} m, fences ${Math.round(sum(sk.fence2))} m, roads ${Math.round(sum(C))} m, fields ${F.toFixed(1)} ha; the nearest ${D.map(d => d.toFixed(0)).join(', ')} m off`);
}
// 5d. the heath (OSM natural=heath) and what the world plants on it: three outlines, the nearest 10-40 m from the road's middle, none reaching the asphalt; the heather, the plantations' floor
// and the young trees at their edge in js/world-silkeborg.js, each on random draws of its own (the trees that stood before stay where they are), no flowers in the winter
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/world-silkeborg.js'), 'utf8'), R = def.sk.resa, off = R.map(p => Math.min(...pts2(p).map(([x, z]) => near(x, z).off))), seeds = [...src.matchAll(/\brng\((\d+)\)/g)].map(m => m[1]);
  check('the heath: 3 outlines, the nearest 10-40 m from the road\'s middle, none on the road; the heather, the forest floor and the young trees on their own random draws, no flowers in the winter',
    R.length === 3 && Math.min(...off) > 10 && Math.min(...off) < 40 && /function heather\(/.test(src) && /winter \? 0 : resaCvet/.test(src) && /IGLICE/.test(src) && ['9137', '4421'].every(s => seeds.filter(q => q === s).length === 1),
    `${off.map(o => o.toFixed(0)).join(', ')} m off, seeds ${seeds.join(', ')}`);
}
// 5e. the sand traps are drawn on OSM's outlines (sandStrips of js/world-silkeborg.js): clear of the asphalt and the barrier, grass before or behind them, no sand on a good part of
// the run-offs (OSM has none there); the grip stays the run-off's flags' (no def.traps: that would change the physics)
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/world-silkeborg.js'), 'utf8'), a = src.indexOf('  const inPoly ='), b = src.indexOf('  function sandTraps(');
  const strips = new Function(src.slice(a, b) + '; return sandStrips;')(); let bad = 0, sandW = 0, roW = 0, m = 0, roS = 0, bare = 0, step = 0;
  for (const side of [-1, 1]) {
    const E = strips(T, side), bar = side > 0 ? T.br : T.bl, flag = side > 0 ? T.gravR : T.gravL;
    E.forEach((q, i) => {
      if (q) { if (!(q[0] > T.w && q[1] > q[0] && q[1] < bar[i])) bad++; m += T.ds; const n = E[(i + 1) % T.N]; if (n) step = Math.max(step, Math.abs((n[0] + n[1] - q[0] - q[1]) / 2)); }
      if (flag[i]) { roS++; roW += bar[i] - T.w; if (q) sandW += q[1] - q[0]; else bare++; }
    });
  }
  check('the sand traps: on OSM\'s outlines, clear of the asphalt and the barrier, 15-60 % of the run-offs\' ground, their middle moving under 2.5 m from sample to sample; a part of the run-offs without sand; the flags of the grip as they were',
    !bad && m > 700 && sandW / roW > 0.15 && sandW / roW < 0.6 && bare > 0 && step < 2.5 && !def.traps,
    `${Math.round(m)} m of traps, ${(sandW / roW * 100).toFixed(0)} % of the run-offs' ground, ${(bare / roS * 100).toFixed(0)} % of their length without sand, step ${step.toFixed(2)} m, ds ${T.ds.toFixed(2)}, bad ${bad}`);
}
// 5f. how the strips and the tufts look from the car: no slivers, no cut or kinked edges, the shared files' grass and flowers off the sand, their cones drawn as blades, the asphalt off the lap up to the road's edge
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../js/world-silkeborg.js'), 'utf8'), a = src.indexOf('  const inPoly ='), b = src.indexOf('  function sandTraps(');
  const strips = new Function(src.slice(a, b) + '; return sandStrips;')(); let short = 1e9, thin = 1e9, tip = 0, kink = 0;
  for (const side of [-1, 1]) {
    const E = strips(T, side), N = T.N;
    for (let i = 0; i < N; i++) if (E[i] && !E[(i - 1 + N) % N]) {
      let n = 0, W = 0; while (n < N && E[(i + n) % N]) { const q = E[(i + n) % N], p = E[(i + n - 1 + N) % N]; W = Math.max(W, q[1] - q[0]); if (p && n > 9 && E[(i + n + 9) % N]) kink = Math.max(kink, Math.abs(q[0] - p[0])); n++; }
      short = Math.min(short, n * T.ds); thin = Math.min(thin, W); for (const j of [i, (i + n - 1) % N]) tip = Math.max(tip, (E[j][1] - E[j][0]) / W);
    }
  }
  check('the strips of sand: none under 14 m long or 1.5 m wide, their ends at most 0.7 of the width, the inner edge moving under 0.8 m from sample to sample between the ends; the shared tufts off the sand and drawn as blades, put back after the build',
    short >= 14 && thin >= 1.5 && tip <= 0.7 && kink < 0.8 && /API\.skSand = \(x, z\) => onStrip/.test(src) && /ctx\.out\.cestaKrogi/.test(src) && /finally \{ BT\.snop = s0; BT\.bush = b0; \}/.test(src),
    `shortest ${short.toFixed(0)} m, narrowest ${thin.toFixed(1)} m, ends ${tip.toFixed(2)}, inner edge ${kink.toFixed(2)} m`);
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 420 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 1.5-3 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 90 && d.win < 180, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
