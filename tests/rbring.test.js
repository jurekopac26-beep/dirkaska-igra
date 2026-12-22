// Štajerska, Avstrija: the circuit at Spielberg in the Styrian hills (4.318 km, 10 turns, clockwise; docs/proge/rbring.md). The layout at its
// real length, clockwise, a closed circuit of 2 laps; its ten turns (def.turns: their boards) each on the road in their order round the lap,
// each turning its way (Turn 2 a left kink, Turns 6 and 7 the fast lefts, the rest rights); the named turns only "Zavoj N", the named places
// the seven beside the road within 60 m (no names of people, the circuit's owners or sponsors in the game's text); the heights from the Austrian terrain model (the top of the hill at Turn 3
// ~64 m over the start line, the climb from Turn 1 up to ~12 %, nowhere down steeper than ~9 %, the main straight the lowest); the pits on
// the right of the main straight; the three DRS zones of the race (detection 160 m before Turn 1, 40 m before Turn 3, 120 m before Turn 10);
// the 2024 gravel strips (2.5 m) past the kerbs at the exits of Turns 9 and 10; the TV sectors (1.4 km and 3 km); the seven grandstands.
// A whole race on autopilot (21 AI + the player, 2 laps) in the dry and in the rain: every car finishes, no car leaves the road (never past
// its kerb), none stuck and none put back (no rescue); DRS opens only from the 2nd lap and only in its zones; the sectors are timed.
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
// seven places beside the road within 60 m (since 10. 12. 2026, { n, d, say }), each where docs/proge/rbring-raziskava.md (OSM) has it
{
  const turn = (d) => { let a = 0; for (let e = -50; e <= 50; e += T.ds) a += T.k[at(d + e)] * T.ds; return -a * 180 / Math.PI; };
  const deg = apex.map(turn), want = [[-1, 55], [1, 8], [-1, 110], [-1, 100], [-1, 15], [1, 60], [1, 60], [-1, 20], [-1, 55], [-1, 55]];
  const offs = def.turns.map(([x, z]) => near(x, z).off);
  check('turns: 10 apexes (their boards) on the road, in their order round the lap', def.turns.length === 10 && offs.every(o => o < 3) && apex.every((d, k) => !k || d > apex[k - 1]),
    apex.map((d, k) => `T${k + 1} ${Math.round(d)} m`).join(', '));
  check('turns: each its way: rights 1, 3 (the hairpin), 4, 5, 8, 9, 10; lefts 2 (a kink), 6 and 7 (the fast lefts)', deg.every((a, k) => Math.sign(a) === want[k][0] && Math.abs(a) >= want[k][1]),
    deg.map((a, k) => `T${k + 1} ${a > 0 ? 'L' : 'R'} ${Math.abs(Math.round(a))}°`).join(', '));
  const turns = def.names.filter(Array.isArray), nm = turns.map(([s, x, z]) => ({ s, q: near(x, z) }));
  check('names: the HUD\'s turns only "Zavoj N" (1, 2, 3, 4, 6, 7, 9, 10), each on its turn\'s apex, each with 2 or more lines for the commentator',
    nm.map(p => p.s).join('|') === 'Zavoj 1|Zavoj 2|Zavoj 3|Zavoj 4|Zavoj 6|Zavoj 7|Zavoj 9|Zavoj 10' && nm.every(p => Math.abs(p.q.d - apex[+p.s.slice(6) - 1]) < 5 && p.q.off < 3)
      && turns.every(c => Array.isArray(c[3]) && c[3].length >= 2), nm.map(p => `${p.s} ${Math.round(p.q.d)} m`).join(', '));
  // [the place, from, to] in metres after the start line: named at it or up to 80 m before it (the woods on the hillside: along them)
  const by = [['Spielbergbach', 510, 600], ['Ribnik ob potoku', 884, 974], ['Rob smrekovega gozda', 1074, 1164], ['Schönbergbach', 1673, 1763], ['Znamenje', 2327, 2417], ['Podvoz', 3161, 3251], ['Gozd na pobočju', 3321, 3656]];
  const pl = T.names.filter(q => !/^Zavoj \d+$/.test(q.n));
  check('names: the seven places beside the road within 60 m, each where it is (OSM), each with 2 or more lines for the commentator, no other names',
    pl.map(q => q.n).join('|') === by.map(b => b[0]).join('|') && pl.every((q, k) => q.d >= by[k][1] && q.d <= by[k][2] && q.say && q.say.length >= 2) && T.names.length === turns.length + by.length,
    pl.map(q => `${q.n} ${Math.round(q.d)} m`).join(', '));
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
// strips (2.5 m, past the left kerbs at the exits of Turns 9 and 10); the TV sectors at 1.4 km and 3 km; the seven grandstands (Berg
// 13 sections since it stands along its OSM outline, 413-845 m, 9. 12. 2026: docs/proge/rbring-raziskava.md)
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
  check('grandstands: Start-Ziel (covered, the wing on it), Steiermark, Berg (13 sections, orange), T3 (orange), Nord (covered), T9, T10 (covered)',
    def.stands.map(s => s[7]).join() === 'START · ZIEL,STEIERMARK,BERG,T3,NORD,T9,T10' && def.stands.filter(s => s[4]).map(s => s[7]).join() === 'START · ZIEL,NORD,T10'
      && def.stands.filter(s => s[6]).map(s => s[7]).join() === 'BERG,T3' && def.stands[2][5] === 13 && Array.isArray(def.wing));
}

// 6. a whole race on autopilot: 21 AI and the player, 2 laps, in the dry and in the rain; every car to the finish; nobody put back (no rescue
// of the player or of the AI), nobody off the road (never past the kerb's outer edge: |d| <= w + curbW), nobody stuck for more than 2 s; DRS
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
