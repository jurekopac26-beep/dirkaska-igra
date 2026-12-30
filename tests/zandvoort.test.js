// Zandvoort, Nizozemska: the circuit in the dunes by the North Sea north of Zandvoort (4.26 km, clockwise; docs/proge/zandvoort.md).
// The layout at its real length, clockwise; its corners by plain descriptions in their order round the lap, each turning its way; its two
// banked corners (the banked left after the pits, the banked last corner onto the straight), the road tilted up to the outside of each;
// the heights (the dunes: the highest after the crest, the lowest by the chicane); the pits on the right of the main straight past the start
// line; the run-offs (wider than 3 m past the asphalt along most of the lap); the scenery data (terrain, land cover, the ponds in the dune
// valleys off the road, the sand, the buildings, the big ones on their outlines, their walls reaching into the ground, the tyre walls); the mown verges that are grass to the tyres of the nova physics and to its loose parts; a whole AI race in the dry and in the rain.
//   node tests/zandvoort.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore, ROOT, pageScripts } = require('./lib/core.js');
const crypto = require('crypto');
const { DT, seeded, stateLine } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'zandvoort'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };

// 1. the track: its name (a place and its country), a closed circuit of 3 laps, 4.26 km within 3 % (realKm 4.259), clockwise, not a test
// track nor one waiting for a choice; twisty: at least 330 degrees of turning a kilometre (the game's smoothed line: about 378)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Zandvoort, Nizozemska" (English "Zandvoort, Netherlands"), a closed circuit, 3 laps, 4.26 km within 3 % (realKm 4.259), clockwise, not a test track, at least 330 °/km of turning',
    def.name === 'Zandvoort, Nizozemska' && def.en.name === 'Zandvoort, Netherlands' && !T.open && def.laps === 3 && Math.abs(T.len / 4259 - 1) < 0.03 && def.realKm === 4.259 && area < 0 && !def.test && !def.pending && perKm > 330,
    `${T.len.toFixed(1)} m (${((T.len / 4259 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms, the circuit or its races), in their order round the lap from the start
// line, each turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place (the crest, the esses and the chicane
// turn both ways); the tightest radius on the centre line, the nearest legs of the lap apart
{
  const want = { 'Lasnica na koncu ravnine': [-1, 120], 'Desni za boksi': [-1, 50], 'Nagnjeni levi': [1, 120], 'Desni v dolino': [-1, 45], 'Ostri desni': [-1, 50], 'Desni ob ribniku': [-1, 90],
    'Levi okoli sipine': [1, 100], 'Desni pred zadnjim': [-1, 75], 'Nagnjeni zadnji ovinek': [-1, 35] };
  const order = ['Lasnica na koncu ravnine', 'Desni za boksi', 'Nagnjeni levi', 'Greben sipine', 'Hitra esa', 'Desni v dolino', 'Ostri desni', 'Igrišče za golf', 'Desni ob ribniku', 'Levi okoli sipine', 'Stolp v sipinah', 'Šikana',
    'Desni pred zadnjim', 'Nagnjeni zadnji ovinek', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };   // (Track.k > 0: a right-hander; here + left)
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 15 named places in their order round the lap (the hairpin at the end of the straight ... the golf course, the mast in the dunes ... the finish straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: right at the hairpin, behind the pits, into the valley, the sharp right, by the ponds, before the last and the banked last corner; left at the banked left and round the dune',
    cs.length === 9 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: no bend under a 15 m radius; the legs of the lap at least 30 m apart', 1 / kmax >= 15 && legs >= 30, `tightest radius ${(1 / kmax).toFixed(1)} m, nearest legs ${legs.toFixed(1)} m`);
  check('track: the 13 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 13 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the two banked corners (def.bank, Track.bankAt): the banked left (by its name, 800-900 m) and the banked last corner (3.65-3.86 km),
// each tilted 15-20 degrees across, the road's outside edge up (the left's on the right, the last corner's on the left), nowhere else
{
  const bk = {}, tilt = (d) => { const i = T.idx(T.startS + d), s = i * T.ds; T.bankAt(s, T.w, bk); const r = bk.dy; T.bankAt(s, -T.w, bk); return { r, l: bk.dy, k: T.k[i] }; };
  const L = def.names.find(c => c[0] === 'Nagnjeni levi'), Z = def.names.find(c => c[0] === 'Nagnjeni zadnji ovinek'), dL = near(L[1], L[2]).d, dZ = near(Z[1], Z[2]).d;
  const a = tilt((def.bank[0][0] + def.bank[0][1]) / 2), b = tilt((def.bank[1][0] + def.bank[1][1]) / 2), deg = (t) => Math.atan((Math.abs(t.r - t.l)) / (2 * T.w)) * 180 / Math.PI;
  let flat = true; for (let d = 0; d < T.len; d += 10) if (!def.bank.some(([p, q]) => d > p - 30 && d < q + 30)) { const t = tilt(d); if (t.r !== 0 || t.l !== 0) flat = false; }
  check('banking: the banked left and the banked last corner, each 15-20° across, the outside edge up (the left\'s on the right, the last corner\'s on the left); the rest of the lap level across',
    def.bank.length === 2 && dL > def.bank[0][0] && dL < def.bank[0][1] && dZ > def.bank[1][0] - 20 && dZ < def.bank[1][1] && a.k < 0 && a.r > a.l && b.k > 0 && b.l > b.r
      && deg(a) > 15 && deg(a) < 20 && deg(b) > 15 && deg(b) < 20 && flat,
    `${def.bank.map(([p, q]) => p + '-' + q + ' m').join(', ')}: ${deg(a).toFixed(1)}° and ${deg(b).toFixed(1)}°`);
}
// 4. the heights: 6-11 m from the lowest (by the chicane, 2.9-3.4 km) to the highest (in the dunes past the crest, 1.3-1.8 km); the
// steepest grade under 6 %
{
  let lo = 1e9, hi = -1e9, iLo = 0, iHi = 0, g = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } g = Math.max(g, Math.abs(T.grade[i])); }
  const dLo = dS(iLo * T.ds), dHi = dS(iHi * T.ds);
  check('heights: 6-11 m from the lowest (by the chicane, 2.9-3.4 km) to the highest (in the dunes past the crest, 1.3-1.8 km), the steepest grade under 6 %',
    hi - lo > 6 && hi - lo < 11 && dLo > 2900 && dLo < 3400 && dHi > 1300 && dHi < 1800 && g < 0.06, `${(hi - lo).toFixed(1)} m, lowest at ${Math.round(dLo)} m, highest at ${Math.round(dHi)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 5. the pits: the lane on the right of the main straight from before the start line to after it, the straight no tighter than a 500 m
// radius along the boxes, the 18 crews' boxes in the lane, the pit wall along it; the start line on the finish straight's sign side; the
// run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap (both sides; the pit wall is the nearest, 2.5 m)
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = P[1] + 60; d <= P[2] - 30; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the main straight past the start line, the straight no tighter than a 500 m radius along the boxes, 18 boxes in the lane (the player\'s among them), the pit wall along it',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -200 && P[2] > 200 && 1 / kmax > 500 && dfs > T.len - 200 && nBox === 18 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === 1),
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap, nowhere nearer than the pit wall (2.5 m)', wide / all > 0.85 && min >= 2.4, `${(wide / all * 100).toFixed(0)} % past 3 m, nearest ${min.toFixed(1)} m`);
  // the mown verges (def.mown, five strips no source has as gravel): grass to the tyres of the 'nova' physics (Track.surface(q, true) 2)
  // from past the kerb to the barrier on every sample of each, as the stripes drawn there; to the 'cs' physics (Track.surface(q)) what the
  // same track without the fields mown, traps and kerbs gives at every point (T0: gravel where flagged), as before; the gravel flags as they were (the world builders read them); the gravel
  // that OSM has stays gravel to the nova physics (the left at 3485-3645 m, surface 3), and so does every other gravel trap of the lap
  const surf = (i, o, nova) => T.surface(T.query(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i, {}), nova), T0 = new C.Track(Object.assign({}, def, { mown: null, traps: null, kerbs: null })), M = def.mown || [], on = [new Uint8Array(T.N), new Uint8Array(T.N)];
  let notGrass = 0, flagged = 0, seen = 0, csOther = 0, csGravel = 0;
  for (const [a, b, sd] of M) for (let d = a; d <= b; d += T.ds) { const i = T.idx(T.startS + d), bar = sd > 0 ? T.br[i] : T.bl[i], in0 = T.w + T.curbW + 0.3; on[sd > 0 ? 1 : 0][i] = 1; seen++; flagged += (sd > 0 ? T.gravR : T.gravL)[i];
    for (const o of [in0, (in0 + bar) / 2, bar - 0.5]) { if (surf(i, sd * o, true) !== 2) notGrass++; const cs = surf(i, sd * o); if (cs === 3) csGravel++; const x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o; if (cs !== T0.surface(T0.query(x, z, i, {})) || cs !== T0.surface(T0.query(x, z, i, {}), true)) csOther++; } }
  let kept = 0, lost = 0, osm = 0, osmN = 0;
  for (let i = 0; i < T.N; i++) for (const sd of [-1, 1]) { if (!(sd > 0 ? T.gravR : T.gravL)[i] || on[sd > 0 ? 1 : 0][i]) continue; const h = sd > 0 ? 1 : 0, o = (Math.max(T.trI[h][i], T.w + (T.curb[i] ? T.curbW : 0)) + T.trO[h][i]) / 2, g = surf(i, sd * o, true) === 3; if (g) kept++; else lost++;
    const d = dS(i * T.ds); if (sd < 0 && d >= 3485 && d < 3636) { osmN++; if (g) osm++; } }
  check('the mown verges: five strips (3 right, 2 left), grass to the tyres of the nova physics on every sample from the kerb to the barrier, to the cs physics as the track without the field (gravel where flagged), the gravel flags still set along them; the other gravel traps gravel to the nova physics, the left at 3485-3636 m (OSM) whole',
    M.length === 5 && M.filter(m => m[2] > 0).length === 3 && notGrass === 0 && csOther === 0 && csGravel > 1000 && flagged / seen > 0.8 && lost === 0 && kept > 500 && osmN > 70 && osm === osmN,
    `${seen} samples, nova ${notGrass} not grass, cs ${csGravel} gravel points (${csOther} not as without the field), ${(flagged / seen * 100).toFixed(0)} % flagged; gravel elsewhere ${kept} samples (${lost} lost), 3485-3636 m left ${osm}/${osmN}`);
  // the gravel on the outlines of OSM (def.traps, eight of them): Core's edges per sample (trI, trO) are those of the data, cut 0.7 m before the
  // barrier; at every 0.5 m from the kerb to the barrier gravel inside them and grass outside to the 'nova' physics; both ends come to a point (no
  // step from the kerb to the barrier: the width there under half the trap's widest); the barrier's line is that of the track without the field
  const TP = def.traps || []; let bad = 0, pts = 0, area = 0, blunt = 0, barD = 0;
  for (let i = 0; i < T.N; i++) { if (T.bl[i] !== T0.bl[i] || T.br[i] !== T0.br[i]) barD++;
    for (const sd of [-1, 1]) { const h = sd > 0 ? 1 : 0; if (on[h][i]) continue; const bar = sd > 0 ? T.br[i] : T.bl[i], e = T.w + (T.curb[i] ? T.curbW : 0), a = T.trI[h][i], b = T.trO[h][i];
      if (b > bar - 0.69) bad++; area += Math.max(0, b - Math.max(a, e)) * T.ds;
      if (on[h][(i + 1) % T.N]) continue; const d = dS((i + 0.5) * T.ds), j = (i + 1) % T.N, cut = Math.min(bar, sd > 0 ? T.br[j] : T.bl[j]) - 0.7;   // (halfway to the next sample; the edges read from the data anew)
      const P = (TP.find(t => t[0] === sd && d >= t[1][0][0] - 2 && d <= t[1][t[1].length - 1][0] + 2) || [])[1]; let A = 0, B = 0, sl = 0;
      if (P) { if (d < P[0][0] + 2 || d > P[P.length - 1][0] - 2) continue; const at = (x) => { const k = Math.max(1, P.findIndex(p => p[0] >= x)), u = P[k - 1], v = P[k], t = (x - u[0]) / (v[0] - u[0]); return [u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t]; },
          a = at(d - T.ds / 2), b = at(d + T.ds / 2); A = (a[0] + b[0]) / 2; B = Math.min((a[1] + b[1]) / 2, cut); sl = Math.abs(a[1] - b[1]) / 2; }   // (Core: straight between its samples)
      for (let o = T.w + T.curbW + 0.05; o < Math.min(bar, cut + 0.7); o += 0.5) { if (P && (Math.abs(o - A) < 1 || Math.abs(o - B) < 1 + sl || B - A < 1)) continue;   // (1 m: the outline bends between the samples; sl: a steep end, a point far out on a bend lies nearer one of the two)
        const x = (T.px[i] + T.px[j]) / 2 + T.nx[i] * sd * o, z = (T.pz[i] + T.pz[j]) / 2 + T.nz[i] * sd * o, q = T.query(x, z, i, {}), g = T.surface(q, true); if (g === 0 || g === 4) continue;   // (the pit road)
        const want = P && o >= A && o <= B ? 3 : 2; pts++; if (g !== want) bad++; } } }
  for (const [sd, P] of TP) { const W = P.map(p => { const i = T.idx(T.startS + p[0]); return Math.max(0, Math.min(p[2], (sd > 0 ? T.br[i] : T.bl[i]) - 0.7) - p[1]); }), mx = Math.max(...W); if (W[0] > mx / 2 || W[W.length - 1] > mx / 2) blunt++; }
  check('the gravel traps on their OSM outlines: eight, 7 left and 1 right, gravel inside the outline and grass between it and the kerb and behind it to the nova physics, both ends tapering, none past the barrier, the barrier as without the field',
    TP.length === 8 && TP.filter(t => t[0] > 0).length === 1 && bad === 0 && blunt === 0 && barD === 0 && area > 8000 && area < 20000, `${TP.length} traps, ${Math.round(area)} m2, ${bad} of ${pts} points wrong, ${blunt} blunt ends, ${barD} barrier samples moved`);
  // the kerbs where OSM has them (def.kerbs): kerb under the tyres on every sample of a stretch, on its own side only, none anywhere else, to the
  // 'nova' physics; the barrier's line, the gravel flags, the pit lane's ends and the braking boards those of the track without the field
  const K = def.kerbs || [], TK = new C.Track(Object.assign({}, def, { kerbs: null })), J = JSON.stringify, mid = (i, o, nova) => { const j = (i + 1) % T.N; return T.surface(T.query((T.px[i] + T.px[j]) / 2 + T.nx[i] * o, (T.pz[i] + T.pz[j]) / 2 + T.nz[i] * o, i, {}), nova); };   // (mid: halfway to the next sample, on the segment that is sample i's)
  let kBad = 0, kN = [0, 0], one = 0, moved = 0;
  for (let i = 0; i < T.N; i++) { if (T.bl[i] !== TK.bl[i] || T.br[i] !== TK.br[i] || T.gravL[i] !== TK.gravL[i] || T.gravR[i] !== TK.gravR[i]) moved++;
    const d = dS(i * T.ds), S = [-1, 1].map(sd => K.some(([a, b, s]) => s === sd && d >= a - 0.01 && d <= b + 0.01)); if (S[0] !== S[1]) one++;
    for (const h of [0, 1]) { if (S[h]) kN[h]++; for (const o of [0.1, 0.75, 1.4]) { const g = mid(i, (h ? 1 : -1) * (T.w + o), true); if (g !== 0 && g !== 4 && (g === 1) !== S[h]) kBad++; if (S[h] && g !== 1) kBad++; } } }
  const BD = T.brakeBoards().flatMap((z, m) => z.boards.filter((b, n) => J(b) !== J(TK.brakeBoards()[m].boards[n])));
  check('the kerbs where OSM has them: 27 stretches, 16 left and 11 right, kerb on their own side only and nowhere else to the nova physics; the barrier, the gravel flags, the pit lane\'s ends and the braking boards as without the field, but the 300 board by the left kerb at 2782-2806 m, which is the smaller plate, on the verge between the kerb and the barrier',
    K.length === 27 && K.filter(k => k[2] < 0).length === 16 && kBad === 0 && one > 400 && moved === 0 && J(T.pitJ()) === J(TK.pitJ()) && T.brakeBoards().length === TK.brakeBoards().length && BD.length === 1 && BD[0].side === -1 && Math.abs(dS(BD[0].s) - 2790) < 3 && BD[0].kind === 0 && BD[0].pw === 1.4,
    `${kN[0] * 2} m left, ${kN[1] * 2} m right, ${kBad} points wrong, ${moved} samples moved`);
  // the classic physics keeps the track it had: def.mown, def.traps and def.kerbs are the 'nova' physics' alone. Every 0.5 m from barrier to barrier
  // on every sample Track.surface(q) is that of the track without the three fields (T0); the world's builder ('look') sees the traps and kerbs of
  // 'nova' and gravel on the flagged mown strips; and a race of 13 cars, 30 s, every car's whole state after every step the same on both tracks
  let cN = 0, cBad = 0, cNova = 0, lBad = 0;
  for (let i = 0; i < T.N; i++) for (let o = -Math.floor(T.bl[i] * 2) / 2; o <= T.br[i]; o += 0.5) { const q = T.query(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i, {}), cs = T.surface(q), nv = T.surface(q, true), h = o > 0 ? 1 : 0;
    cN++; if (cs !== T0.surface(q)) cBad++; if (cs !== nv) cNova++; if (T.surface(q, 'look') !== (nv === 2 && on[h][q.a] && (h ? T.gravR : T.gravL)[q.a] ? 3 : nv)) lBad++; }
  const run = (trk, phys) => { const orig = Math.random; Math.random = seeded(5); try { const race = new C.Race(trk, { numAI: 12, playerGrid: 13, laps: 1, playerModel: C.MODELS.find(m => m.id === 'sokol'), assist: 2, seed: 5, difficulty: 1, damage: 2, phys, demo: true }), hash = crypto.createHash('sha256'); race.start();
    for (let k = 0; k < 30 / DT; k++) { race.step(DT); for (const c of race.cars) hash.update(stateLine(c) + '\n'); } return hash.digest('hex'); } finally { Math.random = orig; } };
  const rc = run(new C.Track(def), 'cs') === run(new C.Track(Object.assign({}, def, { mown: null, traps: null, kerbs: null })), 'cs');
  check('the classic physics has the track without the fields mown, traps and kerbs: the ground at every 0.5 m between the barriers and 30 s of a race of 13 cars to the last digit; the nova physics not; the builder sees the ground as drawn',
    cN > 100000 && cBad === 0 && cNova > 10000 && lBad === 0 && rc, `${cN} points, ${cBad} changed in cs, ${cNova} other in nova, ${lBad} not as drawn, the race ${rc ? 'the same' : 'CHANGED'}`);
}
// 5b. the loose parts on the mown verges (Core stepDebris): the ground under a part is the one the race's cars have. Bonnets and wheels thrown onto
// the middle of each strip (30 m/s along the road; the player's car parked half a lap away), every part's whole state after every step: 'nova'
// to the last digit as on grass (as if the track answered every part what it answers a nova car), further than on gravel; 'cs' to the last digit as on the
// track without the fields; on the gravel OSM has (the left at 3560 m) both physics the same
{
  const T0 = new C.Track(Object.assign({}, def, { mown: null, traps: null, kerbs: null })), TG = new C.Track(def); TG.surface = (q) => T.surface(q, true);   // (TG: grass on the strips to whoever asks)
  const MD = C.MODELS.find(m => m.id === 'sokol');
  const throwOn = (trk, phys, d, sd) => { const orig = Math.random; Math.random = seeded(5); try {
    const race = new C.Race(trk, { numAI: 0, playerGrid: 1, laps: 9, playerModel: MD, assist: 2, seed: 5, difficulty: 1, damage: 2, phys }); race.start();
    const i = trk.idx(trk.startS + d), j = (i + (trk.N >> 1)) % trk.N, P = race.player, bar = sd > 0 ? trk.br[i] : trk.bl[i], o = sd * (trk.w + trk.curbW + bar) / 2, h = trk.hd[i], rnd = seeded(7), D = new C.Car(MD, { phys });
    P.place(trk.px[j], trk.pz[j], trk.hd[j]); P.q = trk.query(P.x, P.z, j, P.q); P.sPrev = P.q.s;
    D.place(trk.px[i] + trk.nx[i] * o, trk.pz[i] + trk.nz[i] * o, h); D.y = trk.hy[i]; D.vx = Math.cos(h) * 30; D.vz = Math.sin(h) * 30; D.q = trk.query(D.x, D.z, i, D.q);
    for (let k = 0; k < 4; k++) for (const p of ['hood', 'wheelFL']) race.spawnDebris(D, p, rnd);
    const L = race.debris.slice(), at = L.map(p => [p.x, p.z]), hash = crypto.createHash('sha256'); let k = 0;
    for (; k < 3600 && !L.every(p => p.rest); k++) { P.inThr = 0; P.inBrk = 1; race.step(DT); for (const p of L) hash.update(stateLine(p) + '\n'); }
    return { dig: hash.digest('hex'), rest: L.every(p => p.rest), t: k * DT, far: L.reduce((a, p, m) => a + Math.hypot(p.x - at[m][0], p.z - at[m][1]), 0) / L.length };
  } finally { Math.random = orig; } };
  const R = (def.mown || []).map(([a, b, sd]) => { const d = (a + b) / 2; return { d, nova: throwOn(T, 'nova', d, sd), grass: throwOn(TG, 'cs', d, sd), cs: throwOn(T, 'cs', d, sd), cs0: throwOn(T0, 'cs', d, sd) }; });
  const gN = throwOn(T, 'nova', 3560, -1), gC = throwOn(T, 'cs', 3560, -1);
  check('loose parts on the mown verges: in the nova physics to the last digit as on grass (the ground its cars have) and further than on gravel, in the cs physics to the last digit as on the track without the field; on the gravel of OSM (3560 m left) the same in both',
    R.length === 5 && R.every(r => r.nova.rest && r.cs.rest && r.nova.dig === r.grass.dig && r.cs.dig === r.cs0.dig && r.nova.far > r.cs.far * 1.1) && gN.rest && gN.dig === gC.dig,
    R.map(r => `${Math.round(r.d)} m: nova ${r.nova.far.toFixed(1)} m${r.nova.dig === r.grass.dig ? '' : ' (not as on grass)'}, cs ${r.cs.far.toFixed(1)} m${r.cs.dig === r.cs0.dig ? '' : ' (changed)'}`).join('; ') + `; 3560 m left ${gN.far.toFixed(1)} / ${gC.far.toFixed(1)} m`);
}
// 6. the scenery data (tools/zandvoort/build.py): terrain and land cover round the track, the grandstands (named after the town, the
// province, the region and the country), the sand (OSM), the buildings; the ponds in the dune valleys (OSM natural=water, the mask on 5 m
// cells: def.sk.pond, decoded as js/world-zandvoort.js does): 8 or more, each off the road (at least 3 m past its barriers)
{
  const sk = def.sk, P = sk.pond, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', M = new Uint8Array(P.nx * P.nz);
  let k = 0; for (let p = 0; p < P.rle.length;) { const v = A.indexOf(P.rle[p++]); let r = (v & 31) + 1; if ((v & 31) === 31) { let e; do { e = A.indexOf(P.rle[p++]); r += e; } while (e === 63); } M.fill(v >> 5, k, k + r); k += r; }
  const lab = new Int32Array(M.length).fill(-1); let ponds = 0, clear = 1e9;
  for (let s = 0; s < M.length; s++) { if (!M[s] || lab[s] >= 0) continue; const st = [s]; lab[s] = ponds++;
    while (st.length) { const c = st.pop(), i = c % P.nx, j = (c - i) / P.nx;
      const q = near(P.x0 + (i + 0.5) * P.cell, P.z0 + (j + 0.5) * P.cell); clear = Math.min(clear, Math.abs(q.lat) - (q.lat > 0 ? T.br[q.i] : T.bl[q.i]));
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= P.nx || J >= P.nz) continue; const m = J * P.nx + I; if (M[m] && lab[m] < 0) { lab[m] = lab[s]; st.push(m); } } } }
  const inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  check('scenery: terrain and land cover 300 m and more round the whole track; 4 grandstands (ZANDVOORT, NOORD-HOLLAND, KENNEMERLAND, NEDERLAND); the sand in 5 or more outlines; 4 or more buildings',
    inGrid(def.dem) && inGrid(def.lc) && def.stands.map(s => s[7]).join() === 'ZANDVOORT,NOORD-HOLLAND,KENNEMERLAND,NEDERLAND' && sk.sand.length >= 5 && sk.bld.length / 6 >= 4,
    `${sk.sand.length} sand outlines, ${sk.bld.length / 6} buildings`);
  // the small hut at 4080 m, 58 m left, is left out (height 0: js/world-zandvoort.js draws none), and only it
  const no = []; for (let k = 0; k < sk.bld.length; k += 6) if (!sk.bld[k + 5]) no.push(k);
  const hq = no.length === 1 ? T.query(sk.bld[no[0]], sk.bld[no[0] + 1], T.nearestIdx(sk.bld[no[0]], sk.bld[no[0] + 1])) : null, hs = hq && (((hq.s - T.startS) % T.len) + T.len) % T.len;
  check('the small hut at 4080 m, 58 m left, is left out, and only it', !!hq && hs > 4070 && hs < 4090 && hq.d < -54 && hq.d > -62, hq ? `${hs.toFixed(0)} m, ${hq.d.toFixed(1)} m` : `${no.length} without height`);
  check('the ponds: the mask whole (its runs fill its cells), 8 or more ponds, each at least 3 m past the barriers', k === M.length && ponds >= 8 && clear >= 3, `${ponds} ponds, nearest ${clear.toFixed(1)} m past the barriers`);
  // the big buildings on their OSM outlines (js/world-zandvoort-stavbe.js), the main stand's own place, the tyre walls
  const B = def.stavbe || [], SB = def.stands[0], ty = def.tyres || []; let out = 1e9; const areas = [];
  for (const b of B) { let ar = 0; const m = (b.length - 1) / 2, X = (i) => b[1 + 2 * (i % m)], Z = (i) => b[2 + 2 * (i % m)];
    for (let i = 0; i < m; i++) { ar += X(i) * Z(i + 1) - X(i + 1) * Z(i);
      const L = Math.hypot(X(i + 1) - X(i), Z(i + 1) - Z(i)); for (let u = 0; u < L; u += 2) { const q = near(X(i) + (X(i + 1) - X(i)) * u / L, Z(i) + (Z(i + 1) - Z(i)) * u / L); out = Math.min(out, Math.abs(q.lat) - (q.lat > 0 ? T.br[q.i] : T.bl[q.i])); } }
    areas.push(Math.round(Math.abs(ar / 2))); }
  check('the big buildings: 4 outlines from OSM (the largest over 1,400 m²), 4 to 9 m high, every wall at least 2 m past the barriers',
    B.length === 4 && Math.max(...areas) > 1400 && B.every(b => b.length % 2 === 1 && b.length >= 9 && b[0] >= 4 && b[0] <= 9) && out >= 2, `${areas.join(', ')} m², nearest wall ${out.toFixed(1)} m past the barriers`);
  check('the main stand from 45 m before the line to 32 m after it (OSM), its front behind the barrier', SB[0] === -45 && SB[1] === 32 && SB[8] > T.bl[T.idx(T.startS)], JSON.stringify(SB.slice(0, 2)));
  // the tyre walls (OSM barrier=tyres and guard_rail with material=tyres; tools/zandvoort/build.py lists the ways): 11 stretches, 7 on the
  // left and 4 on the right, each 30 to 240 m, none over another on its side, none along the pit lane; the one outside the chicane among them
  const tl = ty.map(t => t[1] - t[0]), side = (sd) => ty.filter(t => t[2] === sd).sort((p, q) => p[0] - q[0]), apart = (L) => L.every((t, i) => !i || t[0] > L[i - 1][1]);
  check('the tyre walls: 11 stretches from OSM (7 left, 4 right), each 30 to 240 m, 1.3 to 1.5 km in all, apart on each side, none along the pit lane, the left of the chicane (3261-3315 m) among them',
    ty.length === 11 && side(-1).length === 7 && side(1).length === 4 && tl.every(l => l >= 30 && l <= 240) && tl.reduce((p, q) => p + q, 0) > 1300 && tl.reduce((p, q) => p + q, 0) < 1500
      && apart(side(-1)) && apart(side(1)) && ty.every(t => t[0] > 0 && t[1] < T.len && !(t[2] === 1 && (t[0] < def.pit[2] || t[1] > T.len + def.pit[1])))
      && ty.some(t => t[2] === -1 && t[0] <= 3261 && t[1] >= 3315), `${tl.reduce((p, q) => p + q, 0)} m: ${JSON.stringify(ty)}`);
}
// 6b. the big buildings stand on the ground: the world's own builder (js/world-zandvoort-stavbe.js) on the world's own ground (the page's
// scripts in Node; the circuit's build stopped as soon as its ground is ready, LK.pad: nothing is drawn). Every wall's foot, read from the
// triangles it made, at least 0.3 m under the ground everywhere along the wall (every 0.25 m, not only at the corners: until 22. 12. 2026
// one hung up to 0.19 m over a dip between two of them), its plinth's edge over the ground
{
  const THREE = require(path.join(ROOT, 'js', 'vendor', 'three.r128.min.js')), all = pageScripts(path.join(ROOT, 'index.html')), k = all.findIndex(s => /(^|\/)core\.js$/.test(s));
  const src = all.filter((s, i) => i <= k || /^js\/world(-harju|-zandvoort|-zandvoort-stavbe|-rbring)?\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n');
  const W = new Function('THREE', 'module', 'exports', src + '\n;return { Core, World };')(THREE, { exports: {} }, {}), A = W.World.api, LK = A.rbLook.zandvoort, pad = LK.pad, STOP = {};
  const wd = W.Core.TRACKS.find(d => d.id === 'zandvoort'); let ready = false;
  LK.pad = (p) => { A.NR.pad = pad(p); throw STOP; };
  try { W.World.build(new THREE.Scene(), new W.Core.Track(wd), {}, { tier: 0 }); } catch (e) { if (e !== STOP) throw e; ready = true; }
  const g = new W.World.GB(), st = W.World.ext.zandvoortStavbe({ scen: { get: () => g }, exclPush() {}, CR: { avoid() {} } }), V = g.P;
  let walls = 0, foot = 1e9, edge = 1e9, where = '';
  for (const B of wd.stavbe) { const m = (B.length - 1) / 2;
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, x0 = B[1 + 2 * i], z0 = B[2 + 2 * i], dx = B[1 + 2 * j] - x0, dz = B[2 + 2 * j] - z0, L = Math.hypot(dx, dz); if (L < 0.05) continue;
      // the wall's own triangles (all three corners on its line): the lowest and the next height at each end
      const ends = [[], []];
      for (let q = 0; q < V.length; q += 9) { const c = [0, 3, 6].map(o => { const X = V[q + o] - x0, Z = V[q + o + 2] - z0; return [(X * dx + Z * dz) / L, Math.abs(X * dz - Z * dx) / L, V[q + o + 1]]; });
        if (c.some(([u, d]) => d > 0.005 || u < -0.005 || u > L + 0.005)) continue;
        for (const [u, , y] of c) if (u < 0.005) ends[0].push(y); else if (u > L - 0.005) ends[1].push(y); }
      const two = ends.map(e => { const s = e.sort((a, b) => a - b); return [s[0], s.find(y => y > s[0] + 0.01)]; }); walls++;
      for (let u = 0, n = Math.ceil(L / 0.25); u <= n; u++) { const f = u / n, x = x0 + dx * f, z = z0 + dz * f, y = A.nrGround(x, z), a = y - (two[0][0] + (two[1][0] - two[0][0]) * f), b = two[0][1] + (two[1][1] - two[0][1]) * f - y;
        if (!(a >= foot)) { foot = a; where = `${x.toFixed(1)}, ${z.toFixed(1)}`; } if (!(b >= edge)) edge = b; } } }
  check('the big buildings stand on the ground: every wall\'s foot at least 0.3 m under the ground all along it, the plinth\'s edge over the ground', ready && st.buildings === 4 && walls >= 16 && foot >= 0.3 && edge > 0,
    `${walls} walls, the shallowest foot ${foot.toFixed(2)} m under the ground (at ${where}), the plinth's edge at least ${edge.toFixed(2)} m over it`);
  // 6b2. the small building and the four portals (the user's choice of 24. 12. 2026; the fourth, right at 4021 m, of 25. 12.): past the barrier and the pit lane, their foot under the ground
  const GS = new Map(), s2 = W.World.ext.zandvoortStavbe({ scen: { get: (x, z) => { const key = x + ',' + z; if (!GS.has(key)) GS.set(key, new W.World.GB()); return GS.get(key); } }, exclPush() {}, CR: { avoid() {} } }), sm = [...GS.values()].slice(-5).map(q => q.P), TT = A.T;
  let clr = 1e9, deep = 1e9; const sAt = [];
  sm.forEach((P, k) => { let lo = 1e9, gr = 1e9, q = null;
    for (let i = 0; i < P.length; i += 3) { q = TT.query(P[i], P[i + 2], k ? TT.idx(TT.startS + [223, 3655, 4021, 4021][k - 1]) : TT.idx(TT.startS + 4098), {}); const L = k && k < 4, p = L ? null : TT.pitAt(q.s);
      clr = Math.min(clr, L ? -q.d - TT.bl[TT.idx(q.s)] : q.d - Math.max(TT.br[TT.idx(q.s)], p ? p.lout : 0)); lo = Math.min(lo, P[i + 1]); gr = Math.min(gr, A.nrGround(P[i], P[i + 2])); }
    deep = Math.min(deep, gr - lo); sAt.push(Math.round(q.s - TT.startS)); });
  check('the small building at 4098 m and the underpasses\' four portals stand past the barrier and the pit lane, their foot under the ground', s2.small === 5 && sm.length === 5 && clr > 1 && deep > 0, `at ${sAt.join(', ')} m, the nearest ${clr.toFixed(2)} m past them, the shallowest foot ${deep.toFixed(2)} m under the ground`);
  // 6c. the three jets before the start (48 m up, over the chase camera's frame) cast no shadow: until 23. 12. 2026 three sharp shadows with nothing above them ran over the pit entry (~4100 m)
  const X = W.World.ext, rb = X.rbring, jets = [0, 1, 2].map(() => ({ castShadow: true })); let w;
  X.rbring = () => ({ air: { jets } }); try { w = X.zandvoort(); } finally { X.rbring = rb; }
  check('the three jets before the start cast no shadow', w.air.jets === jets && jets.every(j => j.castShadow === false));
  // 6d. three of the builder's marshals' huts moved clear of the barriers (LK.postMv; until 23. 12. 2026 at 3080 m the hut touched the barrier where it bends back,
  // at 3440 m it stood at the pond, then across the service road), clear of the ways (WAYS in js/world-zandvoort-obcestje.js) and the ponds too, the finish gantry's right leg on the pit wall (LK.gantryPit); gantryPit this track's and Kildare's, postMv this track's and Sakhir's
  const mv = LK.postMv || {}, seg = [], ways = [], wet = []; let gap = 1e9, road = 1e9, pond = 1e9;
  const far = (x, z, [ax, az, bx, bz]) => { const ux = bx - ax, uz = bz - az, f = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(x - ax - ux * f, z - az - uz * f); };
  { const S = fs.readFileSync(path.join(ROOT, 'js/world-zandvoort-obcestje.js'), 'utf8'), arr = (k) => { const a = S.indexOf(`const ${k} = [`) + 9 + k.length; return JSON.parse(S.slice(a, S.indexOf(']];', a) + 2)); };
    const WK = arr('WK'); for (const Q of arr('WAYS')) for (let q = 1; q + 3 < Q.length; q += 2) ways.push([Q[q], Q[q + 1], Q[q + 2], Q[q + 3], WK[Q[0]][0]]);
    const P = def.sk.pond, D = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';   // (the wet cells: their corners)
    for (let p = 0, k = 0; p < P.rle.length;) { const v = D.indexOf(P.rle[p++]); let r = (v & 31) + 1; if ((v & 31) === 31) { let e; do { e = D.indexOf(P.rle[p++]); r += e; } while (e === 63); }
      if (v >> 5) for (let c = k; c < k + r; c++) wet.push([P.x0 + c % P.nx * P.cell, P.z0 + Math.floor(c / P.nx) * P.cell]); k += r; } }
  for (const B of [T.br, T.bl]) { const sd = B === T.br ? 1 : -1, P = (i) => [T.px[i] + T.nx[i] * sd * B[i], T.pz[i] + T.nz[i] * sd * B[i]]; for (let i = 0; i < T.N; i++) seg.push([...P(i), ...P((i + 1) % T.N)]); }
  for (const [d, side] of [[2720, 1], [3080, 1], [3440, -1]]) { const m = mv[d] || [0, 2.4], i = T.idx(T.startS + d + m[0]), o = (side > 0 ? T.br : T.bl)[i] + m[1];
    for (const [a, b] of [[-1.2, -1.1], [1.2, -1.1], [1.2, 1.1], [-1.2, 1.1], [1.8, 0], [-2.4, -0.2]]) {   // (the hut's corners, its flag, its light panel)
      const x = T.px[i] + T.tx[i] * a + T.nx[i] * side * (o + b), z = T.pz[i] + T.tz[i] * a + T.nz[i] * side * (o + b), q = near(x, z); let c = 1e9; for (const s of seg) c = Math.min(c, far(x, z, s));
      for (const w of ways) road = Math.min(road, far(x, z, w) - w[4]);
      for (const [wx, wz] of wet) pond = Math.min(pond, Math.hypot(Math.max(wx - x, 0, x - wx - def.sk.pond.cell), Math.max(wz - z, 0, z - wz - def.sk.pond.cell)));
      gap = Math.min(gap, Math.abs(q.lat) > (q.lat > 0 ? T.br : T.bl)[q.i] ? c : -c); } }
  const uses = (re) => fs.readdirSync(path.join(ROOT, 'js')).filter(f => /\.js$/.test(f) && re.test(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'))).join();
  const only = [uses(/\bgantryPit: true/), uses(/\bpostMv: \{ \d/)].join(' | ');   // (LK.postMv also in the looks of Sakhir and Río Hondo: huts of their own, off their service roads)
  check('three marshals\' huts (2720, 3068, 3384 m) at least 2 m behind every barrier, off every way and pond; the gantry\'s leg on the pit wall, Zandvoort\'s and Kildare\'s only; the huts\' switch in no look but Zandvoort\'s, Sakhir\'s and Río Hondo\'s', gap >= 2 && road >= 2 && pond >= 2 && ways.length > 100 && wet.length > 20 && LK.gantryPit === true && /^world-kildare\.js,world-zandvoort\.js \| (world-riohondo\.js,)?(world-sakhir\.js,)?world-zandvoort\.js$/.test(only), `barrier ${gap.toFixed(2)} m, way ${road.toFixed(2)} m, pond ${pond.toFixed(1)} m, ${only}`);
}
// 7. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md) (seed
// 13: with seed 11 a car spun in the rain in the melee off the grid, came to rest against the pit wall facing back and held the player
// behind it 3 s, a start's chance, not the track's: the seeds 12-16 have no rescue, dry or wet)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 13, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 600 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 3-5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 180 && d.win < 300, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower), ${w.resc} rescues`);
}

// the look of videz5: the gate of OSM's node 12153302887 on a drawn service road, square across it, off the lap; the gravel greyer than the sand
// picture's dune colour; the traps' tufts never by the asphalt
{
  const S = fs.readFileSync(path.join(ROOT, 'js/world-zandvoort-obcestje.js'), 'utf8'), Z = fs.readFileSync(path.join(ROOT, 'js/world-zandvoort.js'), 'utf8');
  const arr = (k) => { const a = S.indexOf(`const ${k} = [`) + 9 + k.length; return JSON.parse(S.slice(a, S.indexOf(']]', a) + 2)); }, W = arr('WAYS'), G = arr('GATES');
  const off = G.map(([x, z, dx, dz]) => { let b = [1e9, 0]; for (const V of W) for (let q = 1; q + 3 < V.length; q += 2) { const ux = V[q + 2] - V[q], uz = V[q + 3] - V[q + 1], L = Math.hypot(ux, uz) || 1, t = Math.min(1, Math.max(0, ((x - V[q]) * ux + (z - V[q + 1]) * uz) / (L * L))), d = Math.hypot(V[q] + ux * t - x, V[q + 1] + uz * t - z); if (d < b[0]) b = [d, Math.abs(ux * dx + uz * dz) / L / Math.hypot(dx, dz)]; }
    let lap = 1e9; for (let i = 0; i < T.N; i++) lap = Math.min(lap, Math.hypot(T.px[i] - x, T.pz[i] - z)); return [b[0], b[1], lap]; });
  check('the swing gate: on a drawn service road (within 0.6 m), square across it, past the lap\'s barrier', G.length === 1 && off.every(([d, c, l]) => d < 0.6 && c > 0.95 && l > 12), JSON.stringify(off));
  const g = JSON.parse(/ZV_GRAVEL = (\[[^\]]+\])/.exec(Z)[1]);
  check('the gravel: greyer than the builder\'s sand (0.84, 0.8, 0.7), its tufts at least 1.6 m from the asphalt', g[2] / g[0] > 1 && /e < T\.w \+ 1\.6/.test(Z), g.join(', '));
}

// the look of videz6: the scrub's mask (def.sk.scrub, OSM natural=scrub) decodes to exactly its cells, some scrub and some open dune in it, and
// the bushes stand by it; the infiltration basin inside the hairpin (OSM w1315874176) wholly off the road and past its edge
{
  const Z = fs.readFileSync(path.join(ROOT, 'js/world-zandvoort.js'), 'utf8'), A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', P = def.sk.scrub, M = [];
  let over = 0;
  for (let p = 0; p < P.rle.length;) { const v = A64.indexOf(P.rle[p++]); let r = (v & 31) + 1; if ((v & 31) === 31) { let e; do { e = A64.indexOf(P.rle[p++]); r += e; } while (e === 63); } if (v < 0) over++; for (let k = 0; k < r; k++) M.push(v >> 5); }
  const share = M.reduce((a, b) => a + b, 0) / M.length;
  let onRoad = 0; for (let i = 0; i < T.N; i++) if (M[Math.floor((T.pz[i] - P.z0) / P.cell) * P.nx + Math.floor((T.px[i] - P.x0) / P.cell)]) onRoad++;
  check('the scrub\'s mask: every cell of it once, 5 to 60 % scrub, the road\'s line out of it (under 1 %), the bushes set by it', !over && M.length === P.nx * P.nz && share > 0.05 && share < 0.6 && onRoad < T.N * 0.01 && /SCRUB\.f\(/.test(Z), `${M.length} of ${P.nx * P.nz} cells, ${(share * 100).toFixed(1)} % scrub, ${onRoad} of ${T.N} samples of the road in it`);
  const [bx, bz, ba, bb] = JSON.parse(/ZV_BASIN = (\[[^\]]+\])/.exec(Z)[1]); let gap = 1e9;
  for (let i = 0; i < T.N; i++) for (let a = 0; a < 32; a++) gap = Math.min(gap, Math.hypot(T.px[i] - bx - ba * Math.cos(a * Math.PI / 16), T.pz[i] - bz - bb * Math.sin(a * Math.PI / 16)) - T.w);
  check('the infiltration basin inside the hairpin: at least 5 m past the road\'s edge', gap > 5, `${gap.toFixed(1)} m`);
}

// the look of videz7: the bushes in a mesh fence's line are taken out after everything is built (zvCutBack finds the meshes by their names, given in three
// other files), and a service road over a car park has the car park's own colour
{
  const R = (f) => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), Z = R('world-zandvoort.js');
  check('the bushes along the mesh fences: the names zvCutBack looks for are the ones the meshes have, and it is run', /cut = zvCutBack\(scene\)/.test(Z) && /name = 'zvBush'/.test(Z) && /name = 'osmFences'/.test(R('world-realizem13.js')) && /name = 'siteFence'/.test(R('world-zandvoort-dan.js')));
  check('the service roads over a car park in its own colour', /aspAt = \(col, x, z\) => \{ if \(inPark\(x, z\)\) return asphaltAt\(x, z\)/.test(R('world-zandvoort-obcestje.js')));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
