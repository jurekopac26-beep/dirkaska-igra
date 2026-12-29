// Lombok, Indonezija: the circuit by the beaches of the south coast of Lombok near Kuta (4.31 km, clockwise; docs/proge/lombok.md).
// The layout at its real length, clockwise; its 17 corners by plain descriptions in their order round the lap, each turning its way (the
// tight right of Turn 16 the tightest); the heights (a coastal plain: under 5 m from the lowest to the highest, the main straight level);
// the pits on the left of the main straight; the wide run-offs; the scenery data (terrain, land cover, the sea to the south, the hills on
// the horizon, the grandstands in ten groups named after the places round it, the service roads, the streams and the bridges; no names of the
// circuit); a whole AI race in the dry and in the rain.
//   node tests/lombok.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'lombok'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };

// 1. the track: its name (a place and its country), a closed circuit of 3 laps, 4.31 km within 3 % (realKm 4.31), clockwise, not a test
// track nor one waiting for a choice; at least 250 degrees of turning a kilometre (the game's smoothed line: about 307)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Lombok, Indonezija" (English "Lombok, Indonesia"), a closed circuit, 3 laps, 4.31 km within 3 % (realKm 4.31), clockwise, not a test track, at least 250 °/km of turning',
    def.name === 'Lombok, Indonezija' && def.en.name === 'Lombok, Indonesia' && !T.open && def.laps === 3 && Math.abs(T.len / 4310 - 1) < 0.03 && def.realKm === 4.31 && area < 0 && !def.test && !def.pending && perKm > 250,
    `${T.len.toFixed(1)} m (${((T.len / 4310 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, each
// turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place; the tightest radius on the centre line (Turn 16,
// the tight right), the nearest legs of the lap apart; the 17 apexes (the number boards) in their order
{
  const want = { 'Desni na koncu ravnine': [-1, 85], 'Desni pred esom': [-1, 70], 'Dvojni levi': [1, 90], 'Desni pod hribom': [-1, 40], 'Hitri desni': [-1, 32], 'Desni proti zahodu': [-1, 38],
    'Levi ob tribunah': [1, 28], 'Desni ob morju': [-1, 95], 'Desni pod gričem': [-1, 52], 'Levi na sever': [1, 52], 'Levi proti zahodu': [1, 65], 'Desni na zahodni strani': [-1, 24],
    'Dolgi desni': [-1, 24], 'Ostri desni': [-1, 120], 'Zadnji levi': [1, 95] };
  const order = ['Desni na koncu ravnine', 'Desni pred esom', 'Dvojni levi', 'Desni pod hribom', 'Hitri desni', 'Desni proti zahodu', 'Levi ob tribunah', 'Ravnina proti morju', 'Desni ob morju',
    'Desni pod gričem', 'Levi na sever', 'Levi proti zahodu', 'Desni na zahodni strani', 'Dolgi desni', 'Ostri desni', 'Zadnji levi', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 17 named places in their order round the lap (the right at the end of the straight ... the main straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: 10 rights (the end of the straight, before the esses, under the hill, the fast one, to the west, by the sea, under the knoll, the west side, the long one, the tight one) and 5 lefts (the double left, by the stands, to the north, to the west, the last one)',
    cs.length === 15 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0, ik = 0; for (let i = 0; i < T.N; i++) if (Math.abs(T.k[i]) > kmax) { kmax = Math.abs(T.k[i]); ik = i; }
  const t16 = near(...def.turns[15]).d, dk = dS(ik * T.ds);
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: the tightest bend Turn 16 (the tight right), no bend under a 20 m radius; the legs of the lap at least 40 m apart', 1 / kmax >= 20 && Math.abs(dk - t16) < 40 && T.k[ik] > 0 && legs >= 40,
    `tightest radius ${(1 / kmax).toFixed(1)} m at ${Math.round(dk)} m (Turn 16 at ${Math.round(t16)} m), nearest legs ${legs.toFixed(1)} m`);
  check('track: the 17 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 17 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: a coastal plain only a few metres above the sea, 3-5 m from the lowest to the highest, nowhere steeper than 3 %; the main
// straight level (the pits and the big grandstands beside it: under 0.5 % from 330 m before the start line to 340 m after it)
{
  let lo = 1e9, hi = -1e9, g = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  let gm = 0; for (let d = -330; d <= 340; d += T.ds) gm = Math.max(gm, Math.abs(T.grade[T.idx(T.startS + d)]));
  check('heights: 3-5 m from the lowest to the highest, nowhere steeper than 3 %, the main straight under 0.5 %', hi - lo > 3 && hi - lo < 5 && g <= 0.03 && gm < 0.005,
    `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %, the main straight ${(gm * 100).toFixed(2)} %`);
}
// 4. the pits: the lane on the left of the main straight from before the start line to after it, the straight no tighter than a 300 m
// radius along the boxes, the 13 crews' boxes in the lane, the pit wall on the left along it; the start line on the main straight's sign
// side; the run-offs: the barriers more than 3 m past the asphalt along more than 90 % of the lap (both sides; the pit wall is the nearest, 2.5 m)
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = P[1] + 60; d <= P[2] - 30; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the left of the main straight past the start line, the straight no tighter than a 300 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall on the left along it',
    !!p0 && p0.t > 0.99 && P[0] < 0 && P[1] < -100 && P[2] > 100 && 1 / kmax > 300 && dfs > T.len - 400 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === -1),
    `lane ${P[1]} .. ${P[2]} m, ${-P[0]} m to the left, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 90 % of the lap, nowhere nearer than the pit wall (2.5 m)', wide / all > 0.9 && min >= 2.4, `${(wide / all * 100).toFixed(0)} % past 3 m, nearest ${min.toFixed(1)} m`);
}
// 5. the scenery data (tools/lombok/build.py): terrain and land cover round the track, the sea (its level the finish line's height below it,
// the terrain's sea cells under it all south of the circuit), the hills on the horizon, the 36 grandstands (OSM's; ten groups named after the places
// round it: the main one roofed) where they really stand (the barriers moved out for them: def.wide), the building, the service roads and the dirt tracks,
// the streams and the bridges (OSM); only place names
{
  const sk = def.sk, inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  const names = 'LOMBOK,KUTA,PRAYA,PUJUT,SEGER,SENGKOL,GERUPUK,MERESE,TANJUNG,RINJANI', roofed = def.stands.filter(s => s[4]).map(s => s[7]).join();
  // the grandstands: OSM's 36, each with its front (s[8], m from the centre line) where OSM has it, clear of the barrier; no two overlap; one named in each of the ten groups
  let farIn = 0, close = 0; const rail = (d, sd) => { const i = T.idx(((T.startS + d) % T.len + T.len) % T.len); return sd > 0 ? T.br[i] : T.bl[i]; };
  for (const [a, b, sd] of def.wide) for (let d = a + 5; d <= b - 5; d += 5) if (rail(d, sd) < 17.5) farIn++;
  for (const [a, b, sd, , , , , , f] of def.stands) { if (!(f >= 35 && f <= 115)) close++; for (let d = a; d <= b; d += 5) if (rail(d, sd) + 2.6 > f) close++; }
  let over = 0; for (const sd of [1, -1]) { const q = def.stands.filter(s => s[2] === sd).sort((a, b) => a[0] - b[0]); for (let k = 1; k < q.length; k++) if (q[k][0] < q[k - 1][1] + 1) over++; }
  check('scenery: terrain and land cover 300 m and more round the whole track; 36 grandstands (OSM) in ten named groups (' + names + '), LOMBOK roofed, their fronts 35-115 m from the centre line, 2.6 m or more past the barrier, none over another; the barriers moved out for them (def.wide) 17.5 m or more; 11 buildings (OSM)',
    inGrid(def.dem) && inGrid(def.lc) && def.stands.length === 36 && def.stands.map(s => s[7]).filter(Boolean).join() === names && roofed === 'LOMBOK' && !farIn && !close && !over && sk.bld.length / 6 === 11, `${sk.bld.length / 6} buildings, roofed ${roofed}, ${def.stands.length} stands, ${close} places too near, ${over} over another, ${farIn} barrier places nearer`);
  // the paved car parks (OSM), all of them clear of the asphalt, and the ground's classes (Sentinel-2): the run lengths fill the grid exactly, the bare grey belt where the scenes have it
  { const parks = []; for (let k = 0; k < sk.park.length; k += 1 + sk.park[k] * 2) parks.push(sk.park.slice(k + 1, k + 1 + sk.park[k] * 2)); let pmin = 1e9; for (const p of parks) for (let q = 0; q < p.length; q += 2) pmin = Math.min(pmin, near(p[q], p[q + 1]).off);
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', L = sk.tla, g = []; for (let p = 0; p < L.rle.length;) { const v = A.indexOf(L.rle[p++]); let n = (v & 15) + 1; if ((v & 15) === 15) { let e; do { e = A.indexOf(L.rle[p++]); n += e; } while (e === 63); } for (let k = 0; k < n; k++) g.push(v >> 4); }
    const grey = g.filter(v => v === 1).length / g.length;
    check('scenery: 8 paved car parks (OSM) 20 m or more from the asphalt; the ground\'s classes (Sentinel-2, 10 m) fill their grid, a tenth to a third of it the bare grey belt', parks.length === 8 && pmin > 20 && g.length === L.nx * L.nz && L.cell === 10 && grey > 0.1 && grey < 0.34, `${parks.length} parks, nearest ${pmin.toFixed(0)} m; ${g.length} of ${L.nx * L.nz} cells, ${(grey * 100).toFixed(0)} % grey`); }
  const D = def.dem, bin = Buffer.from(D.b64, 'base64'); let nSea = 0, north = 0;
  for (let j = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++) if (D.lo + bin[j * D.nx + i] * D.step < sk.sea.y - 0.5) { nSea++; if (D.z0 + j * D.cell < sk.sea.z0) north++; }
  check('scenery: the sea at the finish line\'s height below it (4-5 m), the terrain\'s sea cells under it (1000 or more, none north of the plane\'s edge), the hills on the horizon (def.far, 10 rings to 11.5 km)',
    sk.sea.y < -4 && sk.sea.y > -5 && nSea >= 1000 && !north && def.far && def.far.r.length === 10 && def.far.r[9] === 11500, `sea ${sk.sea.y} m, ${nSea} cells under it, ${north} north of z ${sk.sea.z0}`);
  const polys = (S) => { let n = 0; for (let k = 0; k < (S || []).length; k += 1 + S[k] * 2) n++; return n; }, nB = polys(sk.beach), nK = polys(sk.cliff);
  check('scenery: the coast (OSM): the beaches\' outlines (3 or more, the sand) and the cliffs (1 or more, the rock) on the terrain, the sea\'s plane over the bay to the west (its north edge z < 200 m)',
    nB >= 3 && nK >= 1 && sk.sea.z0 < 200 && sk.sea.d > 4600, `${nB} beaches, ${nK} cliffs, the sea from z ${sk.sea.z0} (${sk.sea.d} m)`);
  // the tidal bay west of the lap (OSM natural=bay, way 127738544): its outline, how near the lap it comes, the terrain in it partly under the sea's plane
  const M = sk.mud || [], bay = []; for (let q = 0; q < (M[0] || 0); q++) bay.push([M[1 + q * 2], M[2 + q * 2]]);
  let bo = { off: 1e9 }, wet = 0, inBay = 0; for (const [x, z] of bay) { const q = near(x, z); if (q.off < bo.off) bo = q; }
  for (let j = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++) { const x = D.x0 + i * D.cell, z = D.z0 + j * D.cell; let ins = false;
    for (let q = 0, r = bay.length - 1; q < bay.length; r = q++) { const [ax, az] = bay[q], [bx, bz] = bay[r]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) ins = !ins; }
    if (ins) { inBay++; if (D.lo + bin[j * D.nx + i] * D.step < sk.sea.y) wet++; } }
  check('scenery: the tidal bay west of the lap (OSM): one outline, 80-105 m left of the road at its nearest, between 2400 and 2520 m, 15-60 % of its ground under the sea\'s level, the rest mud flats',
    polys(M) === 1 && bay.length > 50 && bo.off > 80 && bo.off < 105 && bo.lat < 0 && bo.d > 2400 && bo.d < 2520 && inBay > 300 && wet / inBay > 0.15 && wet / inBay < 0.6, `${bay.length} points, ${bo.off.toFixed(0)} m at ${Math.round(bo.d)} m, ${wet} of ${inBay} cells under the sea`);
  const ways = (S) => { let nr = 0, np = 0, inb = 0, short = 0; for (let k = 0; k < S.length;) { const m = S[k]; nr++; if (m < 2) short++;
    for (let q = 0; q < m; q++) { const qq = near(S[k + 1 + q * 2], S[k + 2 + q * 2]); np++; if (Math.abs(qq.lat) < (qq.lat > 0 ? T.br[qq.i] : T.bl[qq.i])) inb++; } k += 1 + m * 2; } return { nr, np, inb, short }; };
  const sv = ways(sk.svc), tr = ways(sk.trk);
  check('scenery: 20 or more service roads and 3 or more dirt tracks (OSM), each of 2 points or more, at most 6 % of their points inside the barriers (the marshals\' ways to the track, the perimeter road behind the moved-out barrier of the main straight: none of it drawn there, World draws the roads only past the barriers)',
    sv.nr >= 20 && tr.nr >= 3 && !sv.short && !tr.short && (sv.inb + tr.inb) / (sv.np + tr.np) <= 0.06, `${sv.nr} roads, ${tr.nr} tracks, ${sv.np + tr.np} points, ${sv.inb + tr.inb} inside the barriers`);
  const st = { nr: 0, cul: 0, inb: 0, short: 0 }, S = sk.str, bg = ways(sk.brg);
  for (let k = 0; k < S.length;) { const m = S[k], cul = S[k + 1]; st.nr++; if (m < 2) st.short++; if (cul) st.cul++;
    for (let q = 0; q < m && !cul; q++) { const qq = near(S[k + 2 + q * 2], S[k + 3 + q * 2]); if (Math.abs(qq.lat) < (qq.lat > 0 ? T.br[qq.i] : T.bl[qq.i])) st.inb++; } k += 2 + m * 2; }
  check('scenery: 10 or more streams (OSM waterway=stream), each of 2 points or more, 5 or more of them in culverts under the roads, no open stream inside the barriers; 1 or more bridges (bridge=yes), each of 2 points or more',
    st.nr >= 10 && !st.short && st.cul >= 5 && !st.inb && bg.nr >= 1 && !bg.short, `${st.nr} streams, ${st.cul} in culverts, ${st.inb} open points inside the barriers, ${bg.nr} bridges`);
  const open = []; for (let k = 0; k < S.length; k += 2 + S[k] * 2) if (!S[k + 1]) for (let q = 0; q + 1 < S[k]; q++) open.push([0, 1, 2, 3].map(j => S[k + 2 + q * 2 + j]));   // (the open streams' pieces)
  const Z = def.zivali, eg = (Z.prizori || []).map(e => { const i = T.idx((T.startS || 0) + e.m), o = e.side * ((e.side > 0 ? T.br[i] : T.bl[i]) + e.b), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
    return Math.min(...open.map(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t); })); });
  check('animals: none by the track but the egrets: one flock or more, each within 3 m of an open stream, 3-20 m past the barrier',
    !Z.a.length && eg.length >= 1 && Z.prizori.every(e => e.kind === 'egret' && !e.with && e.n >= 3 && e.b >= 3 && e.b <= 20) && eg.every(d => d <= 3), eg.map((d, j) => `${Z.prizori[j].n} at ${Z.prizori[j].m} m, ${d.toFixed(1)} m from the stream`).join('; '));
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, def.stands.map(s => s[7])]);
  check('names: only places and plain descriptions (no name of the circuit, its area, its races or sponsors)', !/mandalika|pertamina|formula|grand prix|\bgp\b|motogp|superbike|sirkuit/i.test(words));
}
// 5b. the review's points (partyslo, #1640): far2 (Rinjani), sk.pb (the pit building's annexes), comm (the commentator), noSnow
{
  const f = def.far2, bin = f && Buffer.from(f.b64, 'base64');
  let mx = 0, mr = 0; if (f) for (let i = 0; i < bin.length; i++) if (bin[i] > mx) { mx = bin[i]; mr = f.r[Math.floor(i / f.na)]; }
  const top = mx * f.step + f.lo, ringsUp = f.r.every((v, i) => !i || v > f.r[i - 1]);
  check('far2: 11 rings from 14 to 112 km, 180 azimuths, one byte each (step 15 m); Rinjani the highest ground, 3600-3800 m, 40-80 km out',
    f && f.r.length === 11 && f.r[0] === 14000 && f.r[10] === 112000 && ringsUp && f.na === 180 && f.step === 15 && bin.length === f.na * f.r.length && top >= 3600 && top <= 3800 && mr >= 40000 && mr <= 80000,
    `${f.r.length} rings, ${bin.length} bytes, highest ${top} m at ${mr / 1000} km`);
  const pb = def.sk.pb, pbN = pb.length / 6; let pbOk = pb.length % 6 === 0, pbNear = 0;
  for (let k = 0; k < pbN; k++) { const [x, z, len, wid, , s] = pb.slice(k * 6, k * 6 + 6); pbOk = pbOk && len > 5 && wid > 5 && len < 100 && wid < 100 && isFinite(x + z + s); if (Math.abs(s) < 400 && near(x, z).off < 120) pbNear++; }
  check('sk.pb: the pit building\'s paddock half and its annexes: 6 numbers each, sizes 5-100 m, all by the pit lane (within 120 m of the lap)',
    pbOk && pbN >= 8 && pbNear === pbN, `${pbN} outlines, ${pbNear} by the pit lane`);
  const cm = def.comm, keys = ['intro', 'introOne', 'go'];
  check('comm: the commentator\'s lines (intro, introOne, go), 2 or more each; the intro lines between them {track}, {laps}, {cars} and {grid}, introOne {track}, {cars} and {grid}; no name of the circuit',
    keys.every(k => Array.isArray(cm[k]) && cm[k].length >= 2 && cm[k].every(l => typeof l === 'string' && l.length > 10))
      && cm.intro.some(l => l.includes('{track}')) && cm.introOne.some(l => l.includes('{track}')) && ['laps', 'cars', 'grid'].every(p => cm.intro.some(l => l.includes('{' + p + '}'))) && ['cars', 'grid'].every(p => cm.introOne.some(l => l.includes('{' + p + '}')))
      && !/mandalika|pertamina|formula|grand prix|motogp|sirkuit/i.test(JSON.stringify(cm)),
    keys.map(k => k + ' ' + cm[k].length).join(', '));
  const fs = require('fs'), src = fs.readFileSync(require('path').join(__dirname, '..', 'js', 'world-lombok.js'), 'utf8'), rd = fs.readFileSync(require('path').join(__dirname, '..', 'js', 'render.js'), 'utf8');
  check('noSnow: the world sets out.noSnow and out.ownSeason (8.9 degrees south: rain in winter, never snow); the render\'s snowy() honours world.noSnow',
    /out\.noSnow\s*=\s*true/.test(src) && /out\.ownSeason\s*=\s*true/.test(src) && /snowy\s*=\s*\(\)\s*=>\s*atmos\.season === 'winter' && !\(world && world\.noSnow\)/.test(rd));
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 900 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 2.5-4.5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 150 && d.win < 270, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

// 7. the look: the far horizon (far2, Copernicus DEM: Rinjani's 3705 m about 60 km north-north-east, Agung's summit ridge on Bali west-north-west
// past 100 km); the pit building's paddock half and its 7 annexes (sk.pb, OSM) behind the garages on the left of the main straight, each at
// its own place along it; the commentator's own lines; the tropics: no snow, rain in winter, no autumn leaves (world-lombok.js)
{
  const F = def.far2, b = Buffer.from(F.b64, 'base64'); let top = [0], west = [0];
  for (let k = 0; k < F.r.length; k++) for (let a = 0; a < F.na; a++) { const h = F.lo + b[k * F.na + a] * F.step, az = a * 360 / F.na; if (h > top[0]) top = [h, F.r[k], az]; if (az > 250 && az < 320 && h > west[0]) west = [h, F.r[k], az]; }
  check('horizon: far2 of 11 rings from 14 to 112 km, 180 directions; its highest 3690-3720 m (Rinjani) 50-70 km away north-north-east (5-35 deg); over 2500 m west-north-west 90 km or more away (Agung on Bali)',
    b.length === F.na * F.r.length && F.na === 180 && F.r.length === 11 && F.r[0] === 14000 && F.r[10] === 112000 && top[0] >= 3690 && top[0] <= 3720 && top[1] >= 50000 && top[1] <= 70000 && top[2] >= 5 && top[2] <= 35 && west[0] > 2500 && west[1] >= 90000,
    `highest ${top[0]} m at ${top[1] / 1000} km, ${top[2]} deg; west ${west[0]} m at ${west[1] / 1000} km, ${west[2]} deg`);
  const pb = def.sk.pb, bad6 = []; let big = 0, small = 0;
  for (let k = 0; k < pb.length; k += 6) {
    const [x, z, L, W, , q] = pb.slice(k, k + 6), p = near(x, z), d = p.d > T.len / 2 ? p.d - T.len : p.d;
    if (L >= 30) big++; else small++;
    if (!(p.lat < -(T.bl[p.i] + 20) && Math.abs(d - q) <= 3 && q > -220 && q < 125 && W > 5 && W < 25)) bad6.push(k / 6);
  }
  check('pit building: 15 blocks (sk.pb, OSM): its paddock half in 8 blocks of 30 m or more and 7 annexes, all behind the garages on the left of the main straight (20 m or more past the barrier), each within 3 m of its own place along the straight, between 220 m before the line and 125 m after it',
    pb.length === 90 && big === 8 && small === 7 && !bad6.length, `${pb.length / 6} blocks, ${big} long, ${small} annexes, off: ${bad6.join(' ') || 'none'}`);
  const cm = def.comm || {}, lines = [].concat(cm.intro || [], cm.introOne || [], cm.go || []);
  check('commentator: its own intro (2 or more, with {laps} and {grid}), introOne (2 or more) and start lines (3 or more); a line for each of the 17 places; the knolls of Turn 5 and Turn 11',
    (cm.intro || []).length >= 2 && cm.intro.every(l => /\{laps\}|\{grid\}/.test(l)) && (cm.introOne || []).length >= 2 && (cm.go || []).length >= 3 && lines.every(l => typeof l === 'string' && l.length > 10)
      && def.names.length === 17 && def.names.every(nm => Array.isArray(nm[3]) && nm[3].length >= 2) && /hill/i.test(def.names[3][3].join(' ')) && /knoll/i.test(def.names[9][3].join(' ')),
    `${(cm.intro || []).length}/${(cm.introOne || []).length}/${(cm.go || []).length} lines`);
  const w = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-lombok.js'), 'utf8');
  check('tropics: world-lombok.js sets noSnow (rain instead of snow in winter) and ownSeason (no autumn leaves)', /out\.noSnow\s*=\s*true/.test(w) && /out\.ownSeason\s*=\s*true/.test(w));
  // (lbLise finds the shared builders' patches of bare ground by the colour of their rim: the same sum in both, or the hard outlines come back)
  const vir = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', 'js', f), 'utf8'), rob = 'rim = [col[0] * 0.9 + 0.05, col[1] * 0.9 + 0.07, col[2] * 0.9 + 0.03]';
  check('soft patches: lbLise knows the rim colour of the shared patches (soil in world-chase-bt6.js and world-realizem-bt3.js)',
    ['world-chase-bt6.js', 'world-realizem-bt3.js'].every(f => vir(f).includes(rob)) && w.includes('c[a] * 0.9 - 0.05') && w.includes('c[a + 1] * 0.9 - 0.07') && w.includes('c[a + 2] * 0.9 - 0.03') && /out\.lise = lbLise\(out\.root\)/.test(w));
  // (lbKupi finds the shared pass's smooth grass cones by the foot's colour from the tip's: the same shares in both, or the pyramids come back)
  check('grass: lbKupi knows the shared cones by their colours (tuft in world-realizem-bt3.js)',
    /0\.62[^\n]{0,60}0\.66[^\n]{0,60}0\.6\b/.test(vir('world-realizem-bt3.js')) && ['c[t] * 0.62', 'c[t + 1] * 0.66', 'c[t + 2] * 0.6)'].every(a => w.includes(a)) && /out\.kupi = lbKupi\(out\.root\)/.test(w));
  // (lbKonci finds the loose ends of the shared builder's debris fences: its bays of six vertices on the fence's picture, posts only at every third mark)
  check('fences: lbKonci knows the shared builder\'s netting (tex.fence, a post at every third mark in world-rbring.js)',
    /map: tex\.fence/.test(vir('world-rbring.js')) && /i % 3 === 0/.test(vir('world-rbring.js')) && w.includes('m.material.map !== tex.fence') && /out\.konci = lbKonci\(out\.root, tex\)/.test(w));
  const pol = JSON.parse(w.match(/LB_POLJA = (\[\[.*?\]\])/)[1]), PT = new C.Track(def), roL = (s) => PT.gravL[PT.idx(PT.startS + s)];
  check('painted run-offs (LB_POLJA, Sentinel-2): four fields, each on an asphalt run-off left of the track along 90 % or more of its length',
    pol.length === 4 && pol.every(([a, b]) => { let on = 0, m = 0; for (let s = a; s < b; s += 2, m++) if (roL(s)) on++; return on >= 0.9 * m; }), JSON.stringify(pol));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
