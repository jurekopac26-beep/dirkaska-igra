// Batangas, Filipini: the circuit on the plateau of Batangas province near Rosario (3.6 km, clockwise; docs/proge/batangas.md). The layout
// at its real length, clockwise; its 13 corners by plain descriptions in their order round the lap, each turning its way (the tight right
// in the west, Turn 8, the tightest); the heights (a plateau about 100 m above the sea: under 10 m from the lowest to the highest, the main
// straight a gentle even slope); the pits on the right of the main straight; the run-offs; the scenery data (terrain, land cover, the hills
// on the horizon, the five grandstands named after the places round it, the buildings and the service roads; no names of the circuit); a
// whole AI race in the dry and in the rain.
//   node tests/batangas.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'batangas'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };

// 1. the track: its name (a place and its country), a closed circuit of 3 laps, 3.62 km within 3 % (realKm 3.62), clockwise, not a test
// track nor one waiting for a choice; at least 350 degrees of turning a kilometre (the game's smoothed line: about 430)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Batangas, Filipini" (English "Batangas, Philippines"), a closed circuit, 3 laps, 3.62 km within 3 % (realKm 3.62), clockwise, not a test track, a real track (chosen by the user 22. 11. 2026, docs/proge-po-drzavah.md), at least 350 °/km of turning',
    def.name === 'Batangas, Filipini' && def.en.name === 'Batangas, Philippines' && !T.open && def.laps === 3 && Math.abs(T.len / 3620 - 1) < 0.03 && def.realKm === 3.62 && area < 0 && !def.test && !def.pending && perKm > 350,
    `${T.len.toFixed(1)} m (${((T.len / 3620 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the corners by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, each
// turning its way (+1 left, -1 right) by at least the given angle within 50 m of its place; the tightest radius on the centre line (Turn 8,
// the tight right in the west), the nearest legs of the lap apart; the 13 apexes (the number boards) in their order
{
  const want = { 'Desni na koncu ravnine': [-1, 130], 'Dolgi desni': [-1, 100], 'Ostri levi': [1, 150], 'Desni za ostrim levim': [-1, 15], 'Trije levi': [1, 65],
    'Zahodni ostri desni': [-1, 100], 'Šikana': [1, 25], 'Desni za šikano': [-1, 18], 'Dvojni desni': [-1, 80] };
  const order = ['Desni na koncu ravnine', 'Dolgi desni', 'Ostri levi', 'Desni za ostrim levim', 'Trije levi', 'Ravnina proti zahodu', 'Zahodni ostri desni', 'Šikana', 'Desni za šikano',
    'Dvojni desni', 'Ciljna ravnina'];
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 11 named places in their order round the lap (the right at the end of the straight ... the main straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: 7 rights (the end of the straight, the long one, after the hairpin, the tight one in the west, after the chicane, the double one) and 2 lefts (the hairpin, the three lefts), the chicane\'s left first',
    cs.length === 9 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  let kmax = 0, ik = 0; for (let i = 0; i < T.N; i++) if (Math.abs(T.k[i]) > kmax) { kmax = Math.abs(T.k[i]); ik = i; }
  const t8 = near(...def.turns[7]).d, dk = dS(ik * T.ds);
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 80) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: the tightest bend Turn 8 (the tight right in the west), no bend under a 12 m radius; the legs of the lap at least 17 m apart (the back straight beside the run from Turn 1: their barriers 1 m short of halfway, core.js)',
    1 / kmax >= 12 && Math.abs(dk - t8) < 40 && T.k[ik] > 0 && legs >= 17, `tightest radius ${(1 / kmax).toFixed(1)} m at ${Math.round(dk)} m (Turn 8 at ${Math.round(t8)} m), nearest legs ${legs.toFixed(1)} m`);
  check('track: the 13 corners\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 13 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
  // the time trial's turn counter (def.turnNos, OVINEK n/13 in js/game.js): Turns 1-13 in their order, each counted from no more than
  // 120 m before its apex and not after it, never before the turn ahead of it
  const L = typeof def.turnNos === 'function' ? def.turnNos(T) : [], ap = def.turns.map(([x, z]) => near(x, z).d);
  check('track: the turn counter of a time trial (def.turnNos): Turns 1-13 in their order round the lap, each from its bend\'s entry up to its apex',
    L.length === 13 && L.every((o, k) => o.n === k + 1 && o.s - T.startS <= ap[k] && ap[k] - (o.s - T.startS) <= 120 && (k === 0 || o.s - T.startS > ap[k - 1])),
    L.map(o => `${o.n}:${Math.round(o.s - T.startS)}`).join(' '));
}
// 3. the heights: a plateau about 100 m above the sea, 5-10 m from the lowest to the highest, nowhere steeper than 3 %; the main straight an
// even gentle slope (the pits and the big grandstand beside it: under 1.5 % from 200 m before the start line to 330 m after it)
{
  let lo = 1e9, hi = -1e9, g = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  let gm = 0; for (let d = -200; d <= 330; d += T.ds) gm = Math.max(gm, Math.abs(T.grade[T.idx(T.startS + d)]));
  check('heights: 5-10 m from the lowest to the highest, nowhere steeper than 3 %, the main straight under 1.5 %', hi - lo > 5 && hi - lo < 10 && g <= 0.03 && gm < 0.015,
    `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %, the main straight ${(gm * 100).toFixed(2)} %`);
}
// 4. the pits: the lane on the right of the main straight from before the start line to after it, the straight no tighter than a 300 m
// radius along the boxes, the 13 crews' boxes in the lane, the pit wall on the right along it; the start line on the main straight's sign
// side; the run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap (both sides; the pit wall is the nearest, 2.5 m)
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = def.pitRow[0]; d <= def.pitRow[1]; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const fs = def.names.find(c => c[0] === 'Ciljna ravnina'), dfs = near(fs[1], fs[2]).d, nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the right of the main straight past the start line, the straight no tighter than a 300 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall on the right along it',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -100 && P[2] > 100 && 1 / kmax > 300 && dfs > T.len - 400 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] - 100 && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === 1),
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes, the straight's sign ${Math.round(dfs - T.len)} m`);
  let all = 0, wide = 0, min = 1e9; for (let i = 0; i < T.N; i++) for (const b of [T.bl[i], T.br[i]]) { const e = b - T.w; all++; if (e > 3) wide++; min = Math.min(min, e); }
  check('run-offs: the barriers more than 3 m past the asphalt along more than 85 % of the lap, nowhere nearer than the pit wall (2.5 m)', wide / all > 0.85 && min >= 2.4, `${(wide / all * 100).toFixed(0)} % past 3 m, nearest ${min.toFixed(1)} m`);
  // the wide run-offs are brown earth; with the new physics (Car.stepNova) they drive as earth (surface 5, as a dirt road: def.runoffEarth, only in
  // these zones), with the classic one as before (4, as paving: its times stay as they were); the grass beside them stays grass (2), the road
  // asphalt (0); no other track has the field
  const sf = (i, off, nova) => { const x = T.px[i] + T.nx[i] * off, z = T.pz[i] + T.nz[i] * off; return T.surface(T.query(x, z, i, {}), nova); };
  for (const [nm, nova, want] of [['the new physics: earth (surface 5)', true, 5], ['the classic physics: as before (4)', undefined, 4]]) {
    let hit = 0, zone = 0, other = 0, road = 0;
    for (let i = 0; i < T.N; i++) { if (sf(i, 0, nova) !== 0) road++; for (const sd of [-1, 1]) { const s = sf(i, sd * (T.w + T.curbW + 3), nova); if (sd > 0 ? T.gravR[i] : T.gravL[i]) { zone++; if (s === want) hit++; } else if (s !== 2 && s !== 0) other++; } }
    check(`run-offs, ${nm} in the wide zones and only there; the grass beside them grass, the road asphalt; the field on this track only`,
      def.runoffEarth === true && zone > 800 && hit === zone && other === 0 && road === 0 && C.TRACKS.every(d => d.id === 'batangas' || !('runoffEarth' in d)),
      `${hit} of ${zone} samples in the zones, ${other} outside them neither grass nor asphalt`);
  }
  // the same drive through the zones with the field and without it (on main): from the road's edge out into 12 zones round the lap, 100 km/h, a little
  // steering, the throttle and then the brakes, the road train's two tanks among them (tlStep, tl2Pre): the classic physics to the last bit the same, the new one not
  const zi = []; for (let i = 0; i < T.N; i++) for (const sd of [-1, 1]) if (sd > 0 ? T.gravR[i] : T.gravL[i]) zi.push([i, sd]);
  const drive = (phys, M, field) => {
    const orig = Math.random, had = def.runoffEarth; Math.random = seeded(7); if (!field) delete def.runoffEarth; let on = 0; const out = [];
    try {
      for (let q = 0; q < 12; q++) {
        const [i, sd] = zi[Math.floor((q + 0.5) * zi.length / 12)], o = sd * (T.w + T.curbW + 1), c = new C.Car(M, { isPlayer: true, phys, assist: 2 });
        c.place(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, Math.atan2(T.tz[i], T.tx[i])); c.locked = false; c.gear = 3; c.vx = T.tx[i] * 28; c.vz = T.tz[i] * 28;
        for (let k = 0; k < 180; k++) { c.inSteer = c.steer = sd * 0.3; c.inThr = k < 90 ? 0.8 : 0; c.inBrk = k < 90 ? 0 : 0.7; c.step(DT, T); if (c.ws.includes(phys === 'nova' && field ? 5 : 4)) on++; }
        out.push(c.x, c.z, c.h, c.vx, c.vz, c.w, ...c.ws, c.tl ? c.tl.h : 0);
      }
    } finally { Math.random = orig; def.runoffEarth = had; }
    return { s: JSON.stringify(out), on };
  };
  for (const id of ['rally', 'formula', 'truck', 'zrcalni']) {
    const M = C.MODELS.find(m => m.id === id), a = drive('cs', M, true), b = drive('cs', M, false), c = drive('nova', M, true), d = drive('nova', M, false);
    check(`run-offs, ${id}: the classic physics drives the zones exactly as without the field, the new one does not`, a.on > 300 && a.s === b.s && c.on > 300 && c.s !== d.s, `${a.on} and ${c.on} steps in the zones`);
  }
}
// 5. the scenery data (tools/batangas/build.py): terrain and land cover round the track, the hills on the horizon, the five grandstands
// (named after the places round it: the main one roofed) behind the barrier (9 m or more from the centre line), the buildings and the
// service roads (OSM); only place names
{
  const sk = def.sk, inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  const names = 'BATANGAS,ROSARIO,LIPA,IBAAN,PADRE GARCIA', roofed = def.stands.filter(s => s[4]).map(s => s[7]).join();
  let farIn = 0; for (const [a, b, sd] of def.stands) for (let d = a; d <= b; d += 5) { const i = T.idx(T.startS + d); if ((sd > 0 ? T.br[i] : T.bl[i]) < 9) farIn++; }
  check('scenery: terrain and land cover 300 m and more round the whole track; 5 grandstands (' + names + '), BATANGAS roofed, each behind its barrier 9 m or more from the centre line; 15 buildings or more (OSM), no sea',
    inGrid(def.dem) && inGrid(def.lc) && def.stands.map(s => s[7]).join() === names && roofed === 'BATANGAS' && !farIn && sk.bld.length / 6 >= 15 && !sk.sea, `${sk.bld.length / 6} buildings, roofed ${roofed}, ${farIn} stand places nearer`);
  check('scenery: the hills and the mountains on the horizon (def.far, 10 rings to 11.5 km)', def.far && def.far.r.length >= 10 && def.far.r[9] === 11500);
  { // the outer horizon (tools/batangas/obzorje.py, Copernicus GLO-30): 7 more rings to 50 km at 10 m steps; the highest mountain to the
    // north-east (about 2160 m, azimuth about 40 degrees, 33-40 km) and the sea (0 m) to the east (azimuth 80-100 degrees) from 27 km out
    const F = def.far, b = Buffer.from(F.b64, 'base64'), H = (k, a) => F.lo + b[k * F.na + (a % F.na)] * (F.steps ? F.steps[k] : F.step);
    let top = 0, topAz = 0, sea = 0; for (let k = 10; k < (F.r || []).length; k++) for (let a = 0; a < F.na; a++) { const h = H(k, a), az = a * 360 / F.na;
      if (h > top) { top = h; topAz = az; } if (F.r[k] >= 27000 && az >= 80 && az <= 100 && h === 0) sea++; }
    check('scenery: the outer horizon (17 rings to 50 km, 10 m steps beyond 11.5 km): the mountains to the north-east over 2000 m, the sea to the east',
      F.r.length === 17 && F.r[16] === 50000 && F.steps && F.steps.length === 17 && F.steps[16] === 10 && b.length === 17 * F.na && top > 2000 && topAz >= 30 && topAz <= 50 && sea >= 20,
      `highest ${top} m at ${topAz}°, ${sea} sea bins east`);
  }
  { // the canopy's height (def.sk.ch: Meta / WRI on 32 m cells, the groves' and the plantations' trees as tall as it): round the whole track,
    // the trees of the plateau mostly 4-16 m (mangoes, palms, bamboo), none over 32 m
    const c = sk.ch, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', h = c ? [...c.s].map(q => A.indexOf(q) / 2) : [], t = h.filter(v => v >= 5);
    const mid = t.slice().sort((a, b) => a - b)[t.length >> 1] || 0;
    check('scenery: the canopy\'s height on 32 m cells (Meta / WRI) round the whole track, its trees\' middle height 6-14 m',
      !!c && c.s.length === c.nx * c.nz && h.every(v => v >= 0) && inGrid(c) && t.length > 300 && mid >= 6 && mid <= 14, c ? `${c.nx} x ${c.nz}, ${t.length} cells with trees, middle ${mid} m` : 'none');
  }
  const ways = (S) => { let nr = 0, np = 0, inb = 0, short = 0; for (let k = 0; k < S.length;) { const m = S[k]; nr++; if (m < 2) short++;
    for (let q = 0; q < m; q++) { const qq = near(S[k + 1 + q * 2], S[k + 2 + q * 2]); np++; if (Math.abs(qq.lat) < (qq.lat > 0 ? T.br[qq.i] : T.bl[qq.i])) inb++; } k += 1 + m * 2; } return { nr, np, inb, short }; };
  const sv = ways(sk.svc);
  check('scenery: 3 or more service roads (OSM), each of 2 points or more, at most a quarter of their points inside the barriers (the marshals\' ways to the track: World draws the roads only past the barriers)',
    sv.nr >= 3 && !sv.short && sv.inb / sv.np <= 0.25, `${sv.nr} roads, ${sv.np} points, ${sv.inb} inside the barriers`);
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, def.stands.map(s => s[7])]);
  check('names: only places and plain descriptions (no name of the circuit, its races or sponsors)', !/racing circuit|raceway|formula|grand prix|\bgp\b|superbike|karting|speedway/i.test(words));
}
// 5a0. the circuit's other asphalt inside the lap (LINKS, btLinkPts and btLinkRow in js/world-batangas.js, run here on the track itself; OSM
// highway=raceway): the shorter layout (part of w113961777) joins the road at both ends, turns right between them without crossing it, reaches
// 25-40 m from it, about 193 m long (its OSM nodes); the asphalt of both links clear of the road and its white lines, no gap in the shorter layout's
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-batangas.js'), 'utf8');
  const m = /\n  const LINKS = \[[\s\S]*?\n  \];/.exec(src), f1 = /\n  function btLinkPts\(p\) \{[\s\S]*?\n  \}\n/.exec(src), f2 = /\n  function btLinkRow\([\s\S]*?\n  \}\n/.exec(src);
  const { LINKS, btLinkPts, btLinkRow } = m && f1 && f2 ? new Function('lerp', `${m[0]}${f1[0]}${f2[0]}; return { LINKS, btLinkPts, btLinkRow };`)((a, b, t) => a + (b - a) * t) : { LINKS: [] };
  const L = LINKS.map(({ HW, p }) => {
    const pts = btLinkPts(p), at = pts.map(([x, z]) => near(x, z)); let len = 0, turn = 0, over = 0, rows = 0, gaps = 0, last = false;
    pts.forEach(([x, z], q) => {
      const a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz), nx = -dz / dl, nz = dx / dl;
      if (q) len += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
      if (q && q < pts.length - 1) turn += Math.atan2((x - a[0]) * (b[1] - z) - (z - a[1]) * (b[0] - x), (x - a[0]) * (b[0] - x) + (z - a[1]) * (b[1] - z));
      const w = btLinkRow(x, z, nx, nz, HW, (u, v) => near(u, v).off >= T.w + 0.05);
      if (w) { if (rows && !last) gaps++; rows++; for (const o of w) if (near(x + nx * o, z + nz * o).off < T.w) over++; } last = !!w;
    });
    return { HW, from: at[0], to: at[at.length - 1], far: Math.max(...at.map(q => q.off)), left: Math.min(...at.map(q => q.lat)), len, turn: turn * 180 / Math.PI, over, rows, gaps };
  });
  const s = L[1];
  check('the shorter layout (OSM w113961777): off the road at 1.99 km and back on it at 2.81 km (within 20 m), 180-200 m long, turning right, on the lap\'s right all the way, 25-40 m from it at the most; no asphalt of the two links over the road, the shorter layout\'s in one piece',
    L.length === 2 && s.from.off < 2 && s.to.off < 2 && Math.abs(s.from.d - 1994) < 20 && Math.abs(s.to.d - 2810) < 20 && s.len > 180 && s.len < 200 && s.turn > 60 && s.left > -1 && s.far > 25 && s.far < 40 && L.every(l => l.rows > 5 && l.over === 0) && s.gaps === 0,
    s && `${Math.round(s.from.d)} -> ${Math.round(s.to.d)} m, ${Math.round(s.len)} m, ${Math.round(s.turn)}° to the right, up to ${s.far.toFixed(1)} m from the road, ${L.map(l => l.rows).join(' + ')} rows, ${s.gaps} gaps`);
}
// 5a1. the links' asphalt as btLink lays it (run here on the track itself, the land 0.3 m under the road, nrNear's dd 0 as beside a barrier that
// runs outwards): on the land from 1.2 m behind the nearest barrier on (it hung over the photographers' feet at 2.78 km), its points at most
// 0.6 m apart across; every one inside the circles that keep the grass clumps off it (out.cestaKrogi, verge() takes 1.2 m off)
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-batangas.js'), 'utf8');
  const m = /\n  const LINKS = \[[\s\S]*?\n  \];/.exec(src), fn = ['btLinkPts', 'btLinkRow', 'btLink'].map(n => new RegExp(`\\n  function ${n}\\([\\s\\S]*?\\n  \\}\\n`).exec(src));
  const rows = [], out = {}, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const RB = class { get empty() { return true; } row(r) { rows.push(r); return rows.length - 1; } link() {} };
  const nrNear = (x, z) => { const q = near(x, z); return { i: q.i, lat: q.lat, dd: 0, hn: 0 }; };
  if (m && fn.every(Boolean)) new Function('API', 'RB', 'nrNear', 'nrGround', 'lerp', 'sstep', `${m[0]}${fn.map(f => f[0]).join('')}; return btLink;`)({ T }, RB, nrNear, () => -0.3, lerp, sstep)({ exclPush() {}, CR: { avoid() {} }, tex: {}, out }, { link: 0 });
  let hang = 0, step = 0, bare = 0, behind = 0;
  for (const r of rows) r.forEach(([x, y, z], k) => {
    const q = near(x, z), dd = Math.abs(q.lat) - (q.lat > 0 ? T.br[q.i] : T.bl[q.i]);
    if (dd > 1.2) { behind++; if (Math.abs(y + 0.22) > 0.001) hang++; }
    if (k) step = Math.max(step, Math.hypot(x - r[k - 1][0], z - r[k - 1][2]));
    if (!(out.cestaKrogi || []).some(c => Math.hypot(x - c[0], z - c[1]) < c[2] - 1.2)) bare++;
  });
  check('the links\' asphalt: on the land behind the barriers, points at most 0.6 m apart across, no grass clumps on it', rows.length > 50 && behind > 500 && hang === 0 && step <= 0.601 && bare === 0,
    `${rows.length} rows, ${behind} points behind the barriers, ${hang} hanging, ${step.toFixed(2)} m apart, ${bare} outside the circles`);
}
// 5a. the pit complex's level ground (btPad in js/world-batangas.js, run here on the track itself): off the leg that runs 62-78 m beside the
// straight (it laid the grass up to 1.7 m over the road at 1.39-1.62 km), kept beside the straight; and the look takes it
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-batangas.js'), 'utf8');
  const fn = /\n  function btPad\(pad0\) \{[\s\S]*?\n  \}\n/.exec(src), rob = /\n  const robOf = .*/.exec(src), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const nrNear = (x, z) => { const q = near(x, z); return { i: q.i, dd: Math.abs(q.lat) - (T.w + 3) }; };   // (the barrier 3 m from the road's edge)
  const pad = fn && rob && new Function('API', 'nrNear', 'lerp', 'sstep', `${rob[0]}${fn[0]}; return btPad;`)({ T }, nrNear, lerp, sstep)((x, z, h) => h + 1.7);
  const at = (s, o) => { const i = T.idx(T.startS + s); return pad(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 0); };
  let leg = 0, str = 9; if (pad) { for (let s = 1390; s <= 1620; s += 5) for (const o of [-6, 0, 6]) leg = Math.max(leg, at(s, o)); for (let s = -170; s <= 30; s += 10) str = Math.min(str, at(s, 20)); }
  check('the pit complex\'s level ground: not over the road at 1.39-1.62 km, whole beside the straight', !!pad && /\bpad: btPad\b/.test(src) && leg === 0 && Math.abs(str - 1.7) < 1e-9, `${leg} m over the road, ${str} m beside the straight`);
}
// 5a1. two legs side by side at 2.64-2.67 km (barriers 2 m apart, the other road 1.4 m higher): the ground is held under the lower road's kerb and
// barrier, a height of 0 stays 0 (0 is the builder's sign for no pad: where trees may stand), and the upper leg's verge ends before the lower barrier
{
  const fs = require('fs'), path = require('path'), rd = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), src = rd('world-batangas.js');
  const fn = /\n  function btPad\(pad0\) \{[\s\S]*?\n  \}\n/.exec(src), rob = /\n  const robOf = .*/.exec(src);
  const pad = fn && rob && new Function('API', 'nrNear', 'lerp', 'sstep', `${rob[0]}${fn[0]}; return btPad;`)({ T }, () => ({ i: -1, dd: 999 }), null, null)((x, z, h) => h);
  let over = -9, zero = 0, left = 0, n = 0;
  if (pad) for (let s = 2641; s <= 2669; s += 2) { const i = T.idx(T.startS + s); for (let o = 0.5; o <= T.br[i] + 0.3; o += 0.5) {
    const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; n++;
    over = Math.max(over, pad(x, z, T.hy[i] + 1.4) - T.hy[i]); if (pad(x, z, 0) !== 0) zero++;
    if (pad(T.px[i] - T.nx[i] * o, T.pz[i] - T.nz[i] * o, T.hy[i] + 1.4) !== T.hy[i] + 1.4) left++; } }
  const re = (s, side) => T.robRe(T.idx(T.startS + s), side), own = !!T.robRe && [690, 716, 732, 2144, 2200, 2276].every(s => re(s, 1) === 1.6 && re(s, -1) === 3.2) && [600, 760, 1130, 2100, 2300, 2656].every(s => re(s, 1) === 3.2);
  check('two legs side by side: the ground under the lower one\'s kerb, no height where there was none, the upper one\'s verge short of the lower barrier',
    n > 100 && over <= -0.08 && zero === 0 && left === 0 && own && /T\.robRe && dno < -9 \? T\.robRe\(i, side\) : 3\.2/.test(rd('world-rbring.js')), `${n} points, ${over.toFixed(3)} m from the road, ${zero} zeros lost, ${left} changed on the left`);
}
// 5a2. the third phase (the user's answers, #1627; js/world-batangas.js run here on the track itself): the trenches to the underpass wholly
// outside the barriers (their outer walls 0.2 m behind the nearest one at least), btCutGeo takes just their area out of a drawn ground mesh
// and keeps the heights; the light yard behind the pits past every barrier, also the one of the leg behind it; the garages in three groups (LK.pitGaps)
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-batangas.js'), 'utf8');
  const lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); return i < 0 || j < 0 ? '' : src.slice(i, j); };
  const pts = cut('  function btLinkPts(', '\n  }\n') + '\n  }\n', tr = cut('  const TRENCH = [', '  function btCutGeo('), geo = cut('  function btCutGeo(', '  function btCut(');
  const over = (n) => Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i]);
  const rb = { row() { return 0; }, link() {} }, st = { road: 0, trench: 0 }, cr = { scen: { get: () => ({ quadO() {} }) }, exclPush() {}, CR: { avoid() {} } };
  const { q, m } = new Function('lerp', 'sstep', 'btTop', 'a', 'rb', 'st', `${pts}${tr}; btTrench(a, rb, st); return { q: trCut, m: trMid };`)(lerp, sstep, () => 0, cr, rb, st);
  let least = 99, wall = 99; for (const [x, z] of m) least = Math.min(least, over(near(x, z)));
  for (const c of q) for (const [x, z] of c) wall = Math.min(wall, over(near(x, z)));
  check('the underpass: two trenches, their whole outline outside the barriers', st.trench === 2 && q.length > 20 && least > 2.5 && wall > 0.2, `${st.trench} trenches, ${q.length} pieces, the middle ${least.toFixed(2)} m and the edge ${wall.toFixed(2)} m behind the nearest barrier`);

  class BA { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } getX(k) { return this.array[k * 3]; } getZ(k) { return this.array[k * 3 + 2]; } }
  const btCutGeo = new Function('THREE', 'lerp', `${geo}; return btCutGeo;`)({ BufferAttribute: BA }, lerp);
  const mesh = () => { const P = [], I = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) P.push(i * 8, i * 0.8 + j * 0.4, j * 8); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = j * 5 + i; I.push(p, p + 5, p + 1, p + 1, p + 5, p + 6); }
    const g = { attributes: { position: new BA(new Float32Array(P), 3) }, ix: new BA(new Uint16Array(I), 1), getIndex() { return this.ix; }, setIndex(a) { this.ix = a; }, setAttribute(k, a) { this.attributes[k] = a; } }; return g; };
  const area = (g) => { const p = g.attributes.position.array, I = g.ix.array; let a = 0; for (let k = 0; k < I.length; k += 3) { const [u, v, w] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; a += Math.abs((p[v] - p[u]) * (p[w + 2] - p[u + 2]) - (p[w] - p[u]) * (p[v + 2] - p[u + 2])) / 2; } return a; };
  const box4 = (c) => ({ c, x0: Math.min(...c.map(e => e[0])), x1: Math.max(...c.map(e => e[0])), z0: Math.min(...c.map(e => e[1])), z1: Math.max(...c.map(e => e[1])) });
  const g = mesh(), n = btCutGeo(g, [box4([[5, 6], [19, 6], [19, 11], [5, 11]]), box4([[19, 6], [25, 12], [22, 15], [19, 11]])]), P = g.attributes.position.array;
  let off = 0; for (let k = 0; k < P.length; k += 3) off = Math.max(off, Math.abs(P[k + 1] - P[k] * 0.1 - P[k + 2] * 0.05));
  const want = 1024 - 14 * 5 - 25.5, h = mesh(), none = btCutGeo(h, [box4([[50, 50], [60, 50], [60, 60], [50, 60]])]);
  check('btCutGeo: just the two quads\' area gone from the drawn ground, the rest at its heights; a mesh clear of them untouched', n > 0 && Math.abs(area(g) - want) < 0.01 && off < 1e-4 && none === 0 && area(h) === 1024, `${n} triangles cut, ${area(g).toFixed(2)} of ${want} m² left, ${off.toExponential(1)} m off`);

  const nrNear = (x, z) => near(x, z), yd = cut('  const YD = [', '  function btYard(');
  const yard = new Function('API', 'nrNear', 'btOver', `${yd}; btYardRows(); return yard;`)({ T }, nrNear, over);
  let ye = 99, wide = 0; for (const [i, w] of yard) { if (!w) continue; wide++; for (const o of [17.6, (17.6 + w) / 2, w]) { const l = T.br[i] + o; ye = Math.min(ye, over(near(T.px[i] + T.nx[i] * l, T.pz[i] + T.nz[i] * l))); } }
  check('the yard behind the pits: at least 2 m behind every barrier, also the one of the leg behind it', wide > 60 && ye > 2, `${wide} rows, ${ye.toFixed(2)} m`);
  const rf = cut('  const RF = {', '  function btRoof(o, st)'), roof = new Function('API', 'yard', 'lerp', `${rf}; return btRoofRows();`)({ T }, yard, lerp);
  let re = 99, garage = 99, inside = true; for (const rows of roof) for (const r of rows) for (const [x, z] of r) { re = Math.min(re, over(near(x, z))); const n = near(x, z); if (n.lat > 0 && (n.d > T.len - 200 || n.d < 60)) garage = Math.min(garage, n.lat - T.br[n.i]); if (!yard.some(([i, w]) => w && Math.hypot(T.px[i] + T.nx[i] * (T.br[i] + w / 2) - x, T.pz[i] + T.nz[i] * (T.br[i] + w / 2) - z) < 24)) inside = false; }
  check('the teams\' roof on the yard (the user\'s choice, 27. 12. 2026): two pieces, at least 3 m behind every barrier, clear of the garages\' back wall (27.15 m)', roof.length === 2 && roof.every(a => a.length > 15) && re > 3 && garage > 27.5 && inside, `${roof.map(a => a.length - 1).join(' and ')} m long, ${re.toFixed(2)} m, ${garage.toFixed(2)} m`);
  const gaps = /pitGaps: (\[\[[^;]*?\]\]), pitTower/.exec(src), G = gaps ? JSON.parse(gaps[1]) : [];
  check('the garages in three groups between two gaps (OSM; the fourth building behind them)', G.length === 2 && G.every(([a, b]) => a < b && a > -175 && b < 30) && G[0][1] < G[1][0] && /LK\.pitGaps/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'world-rbring.js'), 'utf8')), JSON.stringify(G));

  // at night: the garages' lights (js/render.js pitLights, run here on the 13 boxes marked by the builder's own line, js/world-rbring.js) only
  // where a garage stands: no lamps, bars or light from the inside in the gaps
  const rd = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8'), wr = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-rbring.js'), 'utf8');
  const take = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); return i < 0 || j < 0 ? '' : s.slice(i, j + b.length); };
  const noG = take(wr, 'noGar = (q) =>', ';'), mark = take(wr, 'if (!LK.pitFence && noGar(q + 5))', '.gap = true;');
  const boxes = (LK) => { const out = { pitBoxes: [] }; for (let q = -150; q <= -30; q += 10) { out.pitBoxes.push({ s: q + 5, ox: q + 5, oz: 0, tx: 1, tz: 0, nx: 0, nz: 1, base: 17.5, y: 0 }); new Function('LK', 'out', 'q', `const ${noG} ${mark}`)(LK, out, q); } return out.pitBoxes; };
  class G3 { constructor() { this.at = {}; } setAttribute(k, a) { this.at[k] = a; } setIndex() {} computeBoundingSphere() {} }
  const night = (pitBoxes) => new Function('THREE', 'world', 'T0', `const curTrack = T0, todK = 1, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), scene = { add() {}, remove() {} }, pitK = () => 1, pitTexture = () => ({}); let pitTex = null, pitL = null;
    ${take(rd, '  const PIT_LOOK = {', '\n  };')} ${take(rd, '  const PIT_IC = ', ';')} ${take(rd, '  function pitLights() {', '\n  }\n')} pitLights(); return pitL;`)(
    { BufferGeometry: G3, Float32BufferAttribute: class { constructor(a) { this.a = a; } }, MeshBasicMaterial: class {}, Mesh: class { constructor(g) { this.geometry = g; } } }, { pitBoxes }, { def: { theme: 'batangas' }, hasElev: false });
  const L = night(boxes({ pitGaps: G })), L0 = night(boxes({})), pv = L.mesh.geometry.at.position.a, dark = (x) => G.some(([a, b]) => x > a + 0.01 && x < b - 0.01);
  let hang = 0; for (let k = 0; k < pv.length; k += 3) if (dark(pv[k]) && (pv[k + 1] > 0.1 || pv[k + 2] > 17.5 + 9 + 0.1)) hang++;
  check('at night: no lights in the gaps between the pit buildings (two lamps at each of the 9 garages, 13 with no gaps)', L.lamps.length === 18 && L.doors.length === 9 && L0.lamps.length === 26 && !L.lamps.concat(L.doors).some(l => dark(l.x)) && hang === 0, `${L.lamps.length} lamps, ${L.doors.length} doors, ${hang} points in the gaps`);
}
// 5b. the sounds by the road (js/sfx-okolje.js): its climate by the place (GEO has not Batangas: PLACE), the latitude of OSM's start node
// (tools/batangas/config.json) and the altitude of the road's lowest point (the line's 103.4 m and BT_H): the tropics, the crickets and the
// cicadas (without it 45° and 300 m: hardly any)
{
  const fs = require('fs'), path = require('path');
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'sfx-okolje.js'), 'utf8');
  const m = /batangas: \[(-?[\d.]+), (\d+)\]/.exec(src.match(/const PLACE = \{[^\n]*\}/)[0] || '');
  const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tools', 'batangas', 'config.json'), 'utf8'));
  const lat = cfg.route[0][0], lo = 103.4 + Math.min(...def.elev.map(e => e[1]));
  check('sounds by the road: Batangas in PLACE, the latitude of the start node within 0.01°, the lowest point\'s altitude within 3 m',
    !!m && Math.abs(+m[1] - lat) < 0.01 && Math.abs(+m[2] - lo) < 3, m ? `${m[1]}°, ${m[2]} m (start ${lat}°, lowest ${lo.toFixed(1)} m)` : 'missing');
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

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
