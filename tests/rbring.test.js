// Štajerska, Avstrija: the circuit at Spielberg in the Styrian hills (4.318 km, 10 turns, clockwise; docs/proge/rbring.md). The layout at its
// real length, clockwise, a closed circuit of 2 laps; its ten turns (def.turns: their boards) each on the road in their order round the lap,
// each turning its way (Turn 2 a left kink, Turns 6 and 7 the fast lefts, the rest rights); the named turns only "Zavoj N" (no names of
// people, the circuit's owners or sponsors in the game's text); the heights from the Austrian terrain model (the top of the hill at Turn 3
// ~64 m over the start line, the climb from Turn 1 up to ~12 %, nowhere down steeper than ~9 %, the main straight the lowest); the pits on
// the right of the main straight; the three DRS zones of the race (detection 160 m before Turn 1, 40 m before Turn 3, 120 m before Turn 10);
// the 2024 gravel strips (2.5 m) past the kerbs at the exits of Turns 9 and 10; the TV sectors (1.4 km and 3 km); the grandstands (OpenStreetMap's outlines).
// A whole race on autopilot (21 AI + the player, 2 laps) in the dry and in the rain: every car finishes, no car leaves the road (never past
// its kerb), none stuck and none put back (no rescue); DRS opens only from the 2nd lap and only in its zones; the sectors are timed.
// The barriers (def.wide: moved onto the real circuit's walls, OpenStreetMap; tools/rbring/ograde.mjs): 9-36 m from the road's middle, no
// steps in their line, wide where the real run-offs are; a car driven into them all round the lap (15-75 m/s, 15-80°) stays inside.
//   node tests/rbring.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'rbring'), T = new C.Track(def);
const dS = (s) => { const d = s - T.startS; return ((d % T.len) + T.len) % T.len; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };
const h0 = T.hy[T.idx(T.startS)], at = (d) => T.idx(T.startS + d);
const apex = def.turns.map(([x, z]) => near(x, z).d);   // (Turns 1-10, metres after the start line)

// 1. the track: its name (a place and its country), a closed circuit of 2 laps, 4.318 km within 1 %, clockwise, 13 m wide, not a test track
// nor one waiting for a choice; in the championship of the famous circuits (Legende)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  const leg = C.CHAMPS.find(s => s.id === 'legende');
  check('track: "Štajerska, Avstrija" (English "Styria, Austria"), a closed circuit, 2 laps, 4.318 km within 1 %, clockwise, 13 m wide, not a test track, in the Legende championship',
    def.name === 'Štajerska, Avstrija' && def.en.name === 'Styria, Austria' && !T.open && def.laps === 2 && def.realKm === 4.318 && Math.abs(T.len / 4318 - 1) < 0.01 && area < 0 && T.w === 6.5
      && !def.test && !def.pending && !!leg && leg.tracks.includes('rbring'),
    `${T.len.toFixed(1)} m (${((T.len / 4318 - 1) * 100).toFixed(2)} %), area ${Math.round(area / 2)} m², half width ${T.w} m`);
}

// 2. the ten turns: their apexes (def.turns) on the road in their order round the lap; each turning its way within 50 m of its apex (+ left,
// - right): Turn 2 a left kink, Turns 6 and 7 the fast lefts, the hairpin of Turn 3 and Turn 4 the tightest rights; the HUD's turns only
// "Zavoj N" (by their numbers, as the rules want: no names of people, places of sponsors), each with the commentator's lines; between them the
// places beside the road within 60 m ({ n, d, say }: streams, a pond, woods, a wayside shrine), in their order round the lap
{
  const turn = (d) => { let a = 0; for (let e = -50; e <= 50; e += T.ds) a += T.k[at(d + e)] * T.ds; return -a * 180 / Math.PI; };
  const deg = apex.map(turn), want = [[-1, 55], [1, 8], [-1, 110], [-1, 100], [-1, 15], [1, 60], [1, 60], [-1, 20], [-1, 55], [-1, 55]];
  const offs = def.turns.map(([x, z]) => near(x, z).off);
  check('turns: 10 apexes (their boards) on the road, in their order round the lap', def.turns.length === 10 && offs.every(o => o < 3) && apex.every((d, k) => !k || d > apex[k - 1]),
    apex.map((d, k) => `T${k + 1} ${Math.round(d)} m`).join(', '));
  check('turns: each its way: rights 1, 3 (the hairpin), 4, 5, 8, 9, 10; lefts 2 (a kink), 6 and 7 (the fast lefts)', deg.every((a, k) => Math.sign(a) === want[k][0] && Math.abs(a) >= want[k][1]),
    deg.map((a, k) => `T${k + 1} ${a > 0 ? 'L' : 'R'} ${Math.abs(Math.round(a))}°`).join(', '));
  const nm = def.names.filter(Array.isArray).map(([s, x, z]) => ({ s, q: near(x, z) })), pl = def.names.filter(c => !Array.isArray(c));
  check('names: the HUD\'s turns only "Zavoj N" (1, 2, 3, 4, 6, 7, 9, 10), each on its turn\'s apex, each with 2 or more lines for the commentator',
    nm.map(p => p.s).join('|') === 'Zavoj 1|Zavoj 2|Zavoj 3|Zavoj 4|Zavoj 6|Zavoj 7|Zavoj 9|Zavoj 10' && nm.every(p => Math.abs(p.q.d - apex[+p.s.slice(6) - 1]) < 5 && p.q.off < 3)
      && def.names.filter(Array.isArray).every(c => Array.isArray(c[3]) && c[3].length >= 2), nm.map(p => `${p.s} ${Math.round(p.q.d)} m`).join(', '));
  check('names: the places beside the road, each somewhere on the lap, in their order, each with 2 or more lines for the commentator',
    pl.length > 0 && pl.every((p, k) => typeof p.n === 'string' && p.d > 0 && p.d < T.len && (!k || p.d > pl[k - 1].d) && Array.isArray(p.say) && p.say.length >= 2), pl.map(p => `${p.n} ${p.d} m`).join(', '));
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, def.stands.map(s => s[7]), def.say]);
  check('names: in the game\'s text no names of people, the circuit\'s owners, races or sponsors (Lauda, Rindt, Domenig, Red Bull, A1-Ring, Österreichring, Grand Prix, Formula, MotoGP)',
    !/lauda|laude|rindt|domenig|red ?bull|\bA1\b|österreichring|grand prix|\bgp\b|formula|formel|motogp/i.test(words));
}

// 3. the heights (the Austrian terrain model): the top of the hill just past the hairpin of Turn 3 (60-68 m over the start line: 741 m to
// 677.5 m); the climb from Turn 1 up to it steeper than 11 % but never over 13 %; down from Turn 3 to Turn 4 at 5-7 % at the most (the game's
// smoothed line; docs/proge/rbring.md says up to 9 %), the steepest way down (~9 %) past Turn 4, before Turn 7; the lowest point on the main
// straight (within 200 m of the start line)
{
  let lo = 1e9, hi = -1e9, iLo = 0, iHi = 0, gUp = 0, gDn = 0, iUp = 0, iDn = 0, g34 = 0;
  for (let i = 0; i < T.N; i++) { const g = T.grade[i], d = dS(i * T.ds); if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; }
    if (g > gUp) { gUp = g; iUp = i; } if (-g > gDn) { gDn = -g; iDn = i; } if (d > apex[2] && d < apex[3]) g34 = Math.max(g34, -g); }
  const dHi = dS(iHi * T.ds), dLo = dS(iLo * T.ds), dUp = dS(iUp * T.ds), dDn = dS(iDn * T.ds);
  check('heights: the top of the hill just past Turn 3 (60-68 m over the start line), the main straight the lowest (within 200 m of the start line)',
    hi - h0 > 60 && hi - h0 < 68 && dHi > apex[2] && dHi < apex[2] + 150 && (dLo > T.len - 200 || dLo < 200) && h0 - lo < 1,
    `top ${(hi - h0).toFixed(1)} m at ${Math.round(dHi)} m (Turn 3 at ${Math.round(apex[2])} m), lowest ${(lo - h0).toFixed(1)} m at ${Math.round(dLo)} m`);
  check('heights: the climb from Turn 1 to Turn 3 the steepest (11-13 %); down from Turn 3 to Turn 4 at 5-7 % at the most, the steepest way down (8.5-9.5 %) past Turn 4 (before Turn 7)',
    gUp > 0.11 && gUp < 0.13 && dUp > apex[0] && dUp < apex[2] && g34 > 0.05 && g34 < 0.07 && gDn > 0.085 && gDn < 0.095 && dDn > apex[3] && dDn < apex[6],
    `up ${(gUp * 100).toFixed(1)} % at ${Math.round(dUp)} m, Turn 3 to 4 ${(g34 * 100).toFixed(1)} %, down ${(gDn * 100).toFixed(1)} % at ${Math.round(dDn)} m`);
}

// 4. the pits: the lane on the right of the main straight past the start line (in from the exit of Turn 10, out before Turn 1), the 13
// crews' boxes in the lane, the player's among them
{
  const P = def.pit, p0 = T.pitAt(T.startS), nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the main straight past the start line, from past Turn 10 to before Turn 1, 13 boxes in the lane, the player\'s among them',
    !!p0 && p0.t > 0.99 && p0.sd === 1 && P[0] > 0 && P[1] < 0 && T.len + P[1] > apex[9] && P[2] > 0 && P[2] < apex[0] && nBox === 13 && def.pitRow[0] > P[1] && def.pitRow[1] < P[2]
      && P[3] >= def.pitRow[0] && P[3] <= def.pitRow[1] + 10,
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, ${nBox} boxes, the player's at ${P[3]} m`);
}

// 5. the race's own: the three DRS zones (detection 160 m before Turn 1, open from 102 m after it to 60 m before Turn 3; 40 m before Turn 3,
// open 100 m after it to before Turn 4; 120 m before Turn 10, open 106 m after it along the main straight to before Turn 1); the 2024 gravel
// strips (2.5 m, past the left kerbs at the exits of Turns 9 and 10); the TV sectors at 1.4 km and 3 km; the grandstands
{
  const Z = T.drs || [], near1 = (a, b) => Math.abs(((a - b) % T.len + T.len * 1.5) % T.len - T.len / 2) < 3;
  const want = [[0, -160, 102, 2], [2, -40, 100, 3], [9, -120, 106, 0]];
  check('DRS: three zones (Turn 1 -160/+102 m to Turn 3, Turn 3 -40/+100 m to Turn 4, Turn 10 -120/+106 m to Turn 1)', Z.length === 3
    && want.every(([t, det, act, nt], k) => near1(dS(Z[k].det), apex[t] + det) && near1(dS(Z[k].act), apex[t] + act) && near1(dS(Z[k].end), apex[nt] - 60)),
    Z.map(z => `${Math.round(dS(z.det))}/${Math.round(dS(z.act))}/${Math.round(dS(z.end))} m`).join(', '));
  const G = T.gstrip, cells = (side, a, b) => { let c = 0; for (let d = a; d <= b; d += T.ds) if (G[side][at(d)] > 0) c++; return c; };
  let all = 0; if (G) for (const s of [0, 1]) for (let i = 0; i < T.N; i++) if (G[s][i] > 0) all++;
  const s9 = G ? cells(0, apex[8], apex[8] + 90) : 0, s10 = G ? cells(0, apex[9], apex[9] + 90) : 0, wd = G ? Math.max(...G[0]) : 0;
  check('gravel strips: 2.5 m wide, on the left past the exits of Turns 9 and 10, nowhere else', !!G && wd === 2.5 && s9 > 20 && s10 > 20 && all === cells(0, apex[8] - 20, apex[9] + 90),
    G ? `Turn 9 ${s9} cells, Turn 10 ${s10}, all ${all}, ${wd} m` : 'none');
  check('sectors: the TV sectors at 0, 1.4 km and 3 km', (T.sectors || []).join() === '0,1400,3000');
  // the grandstands on OpenStreetMap's outlines (docs/proge/rbring.md, 23. 12. 2026: the hill in four blocks, the new middle stand in the infield
  // without a name): [name, rows, roof, sections, orange, its front edge's nearest and farthest from the road's middle, where along the lap]
  const ST = [['START · ZIEL', 17, 1, 1, 0, 18, 21, -243, 176], ['STEIERMARK', 11, 0, 1, 0, 18, 56, 278, 333], ['', 24, 0, 1, 1, 42, 47, 413, 456], ['BERG', 24, 0, 5, 1, 24, 32, 456, 607],
    ['', 21, 0, 1, 1, 27, 27, 607, 648], ['BERG', 20, 0, 6, 1, 32, 51, 658, 846], ['T3', 24, 0, 1, 1, 77, 84, 1276, 1337], ['NORD', 24, 1, 1, 0, 113, 124, 2077, 2102],
    ['', 24, 0, 1, 0, 56, 83, 2739, 3005], ['T9', 21, 0, 1, 0, 53, 71, 3714, 3773], ['T10', 14, 1, 1, 0, 30, 55, 3780, 3878]];
  const S = def.stands, hill = S.filter(s => s[0] >= 413 && s[1] <= 845);
  check('grandstands: Start-Ziel (covered, the wing on it), Steiermark, Berg (four blocks, 13 sections, orange, 413-845 m), T3 (orange), Nord (covered), the middle one, T9, T10 (covered)',
    S.length === ST.length && ST.every(([nm, rows, roof, sec, or], k) => S[k][2] === -1 && S[k][3] === rows && S[k][4] === roof && S[k][5] === sec && S[k][6] === or && S[k][7] === nm)
      && S.map(s => s[7]).filter((v, k, A) => v && A.indexOf(v) === k).join() === 'START · ZIEL,STEIERMARK,BERG,T3,NORD,T9,T10'
      && hill.length === 4 && hill.reduce((t, s) => t + s[5], 0) === 13 && hill[0][0] === 413 && hill[3][1] === 845 && Array.isArray(def.wing), S.map(s => `${s[7] || '-'} ${s[5]}`).join(', '));
  const wrong = [], seen = ST.map(([nm, , , , , lo, hi, from, to], k) => {   // (every 2 m of the front edge: on the left, past the barrier, as far from the road and where along it as the outline is)
    const L = S[k] && S[k][9]; if (!L || L.length < 4 || L.length % 2) { wrong.push(`${k} ${nm}: no front edge`); return ''; }
    let o0 = 1e9, o1 = 0, out = 1e9, along = 0;
    for (let j = 0; j + 3 < L.length; j += 2) { const l = Math.hypot(L[j + 2] - L[j], L[j + 3] - L[j + 1]);
      for (let e = 0; e <= l; e += 2) { const q = near(L[j] + (L[j + 2] - L[j]) * e / l, L[j + 1] + (L[j + 3] - L[j + 1]) * e / l), lat = (L[j] + (L[j + 2] - L[j]) * e / l - T.px[q.i]) * T.nx[q.i] + (L[j + 1] + (L[j + 3] - L[j + 1]) * e / l - T.pz[q.i]) * T.nz[q.i];
        o0 = Math.min(o0, q.off); o1 = Math.max(o1, q.off); out = Math.min(out, lat < 0 ? q.off - T.bl[q.i] : -1); if (![q.d, q.d - T.len].some(d => d > from - 8 && d < to + 8)) along++; } }
    if (Math.abs(o0 - lo) > 1 || Math.abs(o1 - hi) > 1 || out < 4 || along) wrong.push(`${k} ${nm}: ${o0.toFixed(1)}-${o1.toFixed(1)} m, ${out.toFixed(1)} m past the barrier, ${along} points elsewhere`);
    return `${nm || '-'} ${Math.round(o0)}-${Math.round(o1)}`; });
  check('grandstands: each front edge on its outline (OpenStreetMap): on the left, at least 4 m past the barrier, at its distance from the road and its place on the lap', !wrong.length, wrong.length ? wrong.join('; ') : seen.join(', ') + ' m');
}

// 6. a whole race on autopilot: 21 AI and the player, 2 laps, in the dry and in the rain; every car to the finish; nobody put back (no rescue
// of the player or of the AI), nobody off the road (never past the kerb's outer edge: |d| <= w + curbW), nobody stuck for more than 2 s; DRS
// the barriers: def.wide lays them on the real circuit's walls: their distance from the road's middle, no step in their line (1 m per 2 m along
// the road at the most), far off where the real run-offs are wide (Turns 1, 4, 6, 9, 10: 20 m or more somewhere past them), close along the
// straight between Turns 8 and 9 on the right; then the player alone driven into them from the road's edge every 60 m on both sides (not at
// the pits), coasting for 3 s: finite, its middle never past the barrier
{
  const pit = (d, right) => right && (d > T.len - 430 || d < 310);
  let lo = 99, hi = 0, step = 0;
  for (let i = 0; i < T.N; i++) for (const b of [T.bl, T.br]) { lo = Math.min(lo, b[i]); hi = Math.max(hi, b[i]); if (!pit(dS(i * T.ds), b === T.br)) step = Math.max(step, Math.abs(b[(i + 1) % T.N] - b[i])); }
  const most = (b, a, z) => { let m = 0; for (let d = a; d <= z; d += 4) m = Math.max(m, b[at(d)]); return m; };
  const wide = [most(T.bl, 330, 460), most(T.bl, 2100, 2260), most(T.br, 2600, 2760), most(T.bl, 3680, 3820), most(T.bl, 3880, 3960)], close = most(T.br, 3300, 3560);
  check('barriers: 9-36 m from the road\'s middle, no step in their line, far off past Turns 1, 4, 6, 9 and 10, close on the right between Turns 8 and 9',
    lo > 9 && hi < 36 && step < 1 && wide.every(m => m >= 20) && close < 14, `${lo.toFixed(1)}-${hi.toFixed(1)} m, the steepest ${step.toFixed(2)} m per 2 m, the widest there ${wide.map(m => m.toFixed(1)).join(', ')} m, close ${close.toFixed(1)} m`);
  const orig = Math.random; let cars = 0, hits = 0, over = -99, overAt = '', nan = 0;
  try {
    for (const [v, a] of [[15, 45], [40, 15], [40, 80], [75, 45]]) for (let d = 0; d < T.len; d += 60) for (const side of [-1, 1]) {
      if (pit(d, side > 0)) continue;
      Math.random = seeded(7);
      const r = new C.Race(T, { laps: 2, diff: 1, tt: true, numAI: 0, playerGrid: 1 }), P = r.player, i = at(d), h = T.hd[i] + side * a * Math.PI / 180, off = side * (T.w - 2), q = {}; let hit = 0;
      P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, {}); P.sPrev = P.q.s; P.dist = d; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v; r.start();
      for (let t = 0; t < 3; t += DT) {
        P.inThr = 0; P.inBrk = 0; P.inSteer = 0; P.inHand = 0; r.step(DT);
        if (![P.x, P.y, P.z, P.vx, P.vz].every(Number.isFinite)) { nan++; break; }
        hit = Math.max(hit, P.hitWall || 0); T.query(P.x, P.z, P.q.i, q);
        const j = Math.round(q.s / T.ds) % T.N, o = Math.abs(q.d) - (q.d > 0 ? T.br[j] : T.bl[j]); if (o > over && !pit(dS(q.s), q.d > 0)) { over = o; overAt = `${Math.round(dS(q.s))} m`; }
      }
      cars++; if (hit) hits++;
    }
  } finally { Math.random = orig; }
  check('barriers: driven into all round the lap (15-75 m/s, 15-80°) the car stays inside them', !nan && hits > cars * 0.8 && over < 0, `${cars} cars, ${hits} knocks, the middle at the most ${(-over).toFixed(2)} m inside (${overAt}), ${nan} not finite`);
}

// opens (for a few cars at least) only from the 2nd lap, only in its zones; the TV sectors timed (the best three add up to about a lap)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 21, playerGrid: 22, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    const resc = new Map(), rescue = r.rescue.bind(r); r.rescue = (c) => { resc.set(c.num, (resc.get(c.num) || 0) + 1); return rescue(c); };
    r.start(); const P = r.player; let t = 0, k = 0, off = 0, offAt = '', stuck = 0, drsBad = 0, best = Infinity; const drs = new Set();
    const inZone = (d, z) => { const a = dS(z.act), b = dS(z.end); return a < b ? d >= a - 2 && d <= b + 2 : d >= a - 2 || d <= b + 2; };
    while (t < 900 && r.cars.some(c => !c.finished)) {
      Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT;
      if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
      for (const c of r.cars) {
        for (const lt of c.lapTimes || []) if (lt > 1) best = Math.min(best, lt);
        if (c.finished || c.inPit) continue;
        const e = Math.abs(c.q.d) - T.w; if (e > off) { off = e; offAt = `#${c.num} at ${Math.round(dS(c.q.s))} m`; }
        stuck = Math.max(stuck, c.stuckT || 0);
        if (c.drs) { drs.add(c.num); if (c.lap < 2 || !inZone(dS(c.q.s), T.drs[c.drs - 1])) drsBad++; }
      }
    }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime), sb = r.secBest || [];
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc: [...resc.values()].reduce((a, b) => a + b, 0), off, offAt, stuck, drs: drs.size, drsBad,
      sec: sb.reduce((a, b) => a + b, 0), secOk: sb.length === 3 && sb.every(Number.isFinite), best };
  } finally { Math.random = orig; }
};
{
  const say = (x) => `${x.fin}/${x.cars}, winner ${x.win && x.win.toFixed(1)} s, rescues ${x.resc}, the widest ${x.off.toFixed(2)} m past the edge (${x.offAt}), stuck ${x.stuck.toFixed(1)} s at the most`;
  const d = race(0), w = race(1), kerb = T.curbW;
  check('race: 22 cars, 2 laps, all to the finish, the winner in 3-4 min, nobody put back, nobody past the kerb, nobody stuck for more than 2 s',
    d.cars === 22 && d.fin === 22 && d.win > 180 && d.win < 240 && !d.resc && d.off <= kerb && d.stuck < 2, say(d));
  check('race: DRS opens for 5 cars or more, only from the 2nd lap and only in its zones', d.drs >= 5 && !d.drsBad, `${d.drs} cars, ${d.drsBad} steps out of place`);
  check('race: the TV sectors timed, the best three add up to about the best lap (within 3 s)', d.secOk && Number.isFinite(d.best) && Math.abs(d.sec - d.best) < 3,
    `sectors ${d.sec.toFixed(1)} s, the best lap ${Number.isFinite(d.best) ? d.best.toFixed(1) : '-'} s`);
  check('race in the rain: all to the finish, nobody put back, nobody past the kerb, nobody stuck for more than 2 s, the winner 10-25 % slower',
    w.fin === 22 && !w.resc && w.off <= kerb && w.stuck < 2 && w.win / d.win > 1.1 && w.win / d.win < 1.25, say(w) + ` (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
