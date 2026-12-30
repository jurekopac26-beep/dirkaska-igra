// London: a city race through the centre (docs/proge/london.md), two laps clockwise of 6.57 km: the start on Whitehall (northbound), round
// Trafalgar Square and across its north terrace, along the Strand to Aldwych, steeply down to the Thames, along the embankment and through the
// streets behind it, past the clock tower over Westminster Bridge, the tight turn between the bridge road's two carriageways, along the far bank
// to Lambeth Bridge, back over the river along Millbank and round Parliament Square onto Whitehall. The track: a circuit of the Circuits group
// (laps), its name as the rules want it ("Kraj, Država"), the lap against the real one, the real lie of the streets (the embankment ~3-5 m
// above the sea, the Strand ~17 m), the lap turning once clockwise, the tight turn, the sixteen places on the HUD, the streets' widths and the
// barriers of a street race close to the asphalt. The world's data (js/data/london.js, OpenStreetMap): the Thames on the left of the
// embankment and never on the lap, Westminster Bridge's line, the buildings, and the landmarks under plain descriptive labels only (no names
// of buildings, people, companies; the rules for Google Play). The built world: the buildings' higher parts, the zebra crossings, the
// underground's stairs, the cycle stands and the small things on the pavements (counts). The grid on the straight behind the line; whole races on autopilot, dry and in
// the rain: every car finishes.
//   node tests/london.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore } = require('./lib/core.js');
const { DT, seeded, makeRace, stepRace } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'london'), T = new C.Track(def);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const turnAt = (i, m) => { const K = Math.round(m / 2 / T.ds); let s = 0; for (let k = -K; k < K; k++) s += wrap(T.hd[(i + k + 1 + T.N) % T.N] - T.hd[(i + k + T.N) % T.N]); return s * 180 / Math.PI; };

// 1. the track: a closed circuit (laps, in the big championship), its name, the length, the lie of the streets
check('track: a circuit (laps, not an open road nor a time trial), "London, Anglija" / "London, England", 2 laps, in the big championship, not frozen',
  !def.open && !def.timeTrial && !def.pending && !def.test && def.name === 'London, Anglija' && def.en.name === 'London, England' && def.laps === 2 && C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('london'));
check('track: the lap 6.57 km (5-10 km of flowing city streets), within 2 % of the real line', T.len > 6400 && T.len < 6750 && Math.abs(T.len / 1000 - def.realKm) / def.realKm < 0.02,
  `${(T.len / 1000).toFixed(3)} km vs ${def.realKm} km`);
{
  let gmax = 0, gS = 0, lo = 1e9, hi = -1e9, loS = 0, hiS = 0;
  for (let i = 0; i < T.N; i++) { const g = Math.abs(T.grade[i]); if (g > gmax) { gmax = g; gS = i * T.ds; } if (T.hy[i] < lo) { lo = T.hy[i]; loS = i * T.ds; } if (T.hy[i] > hi) { hi = T.hy[i]; hiS = i * T.ds; } }
  const name = (n) => T.names.find(q => q.n === n).d, nb = T.names.filter(q => q.n === 'Nabrežje Temze');
  check('track: the real lie of the streets (the start ~5.6 m above the sea, the lowest by the river past the tight turn ~3 m, the top on the Strand ~17 m), the steepest grade on the way down to the river, under 7 %',
    Math.abs(T.hy[0] - 5.6) < 0.8 && lo > 2.5 && lo < 4 && loS > name('Ostri obrat') - 200 && loS < name('Lambethski most') && hi > 15.5 && hi < 18.5 && hiS > name('Strand') && hiS < name('Proti reki') + 100 && gmax < 0.07 && gS > name('Aldwych') && gS < nb[0].d + 100,
    `start ${T.hy[0].toFixed(1)} m, lowest ${lo.toFixed(1)} m at ${Math.round(loS)} m, highest ${hi.toFixed(1)} m at ${Math.round(hiS)} m, steepest ${(gmax * 100).toFixed(1)} % at ${Math.round(gS)} m`);
}

// 2. the corners: the lap turning once, clockwise; the tight turn at the bridge road (a U-turn of ~180 degrees between its two carriageways, no
// tighter than 12 m); the sixteen places on the HUD in order
{
  let tot = 0; for (let i = 0; i < T.N; i++) tot += wrap(T.hd[(i + 1) % T.N] - T.hd[i]);
  check('corners: the lap turns once clockwise (+360 degrees)', Math.abs(tot * 180 / Math.PI - 360) < 1, `total ${(tot * 180 / Math.PI).toFixed(1)} degrees`);
  const ob = T.names.find(q => q.n === 'Ostri obrat'), i0 = T.idx(T.startS + ob.d);
  let hp = 0, hpI = i0; for (let k = -60; k < 120; k++) { const t = turnAt((i0 + k + T.N) % T.N, 160); if (Math.abs(t) > Math.abs(hp)) { hp = t; hpI = (i0 + k + T.N) % T.N; } }
  let rmin = 1e9, rS = 0; for (let i = 0; i < T.N; i++) { const d = Math.abs(wrap(T.hd[(i + 3) % T.N] - T.hd[(i - 3 + T.N) % T.N])); const r = 6 * T.ds / Math.max(d, 1e-9); if (r < rmin) { rmin = r; rS = i * T.ds; } }
  check('corners: the tight turn by the bridge road: a U-turn (150 degrees and more over 160 m) within 300 m past its name, the tightest radius of the lap there, not under 12 m',
    Math.abs(hp) > 150 && Math.abs(hpI * T.ds - ob.d) < 300 && rmin >= 12 && Math.abs(rS - hpI * T.ds) < 120, `${Math.round(hp)} degrees at ${Math.round(hpI * T.ds)} m, tightest radius ${rmin.toFixed(1)} m at ${Math.round(rS)} m`);
  const N16 = ['Whitehall', 'Trafalgarski trg', 'Severna terasa', 'Strand', 'Aldwych', 'Proti reki', 'Nabrežje Temze', 'Za nabrežjem', 'Nabrežje Temze', 'Westminstrski most',
    'Ostri obrat', 'Južni breg', 'Lambethski most', 'Millbank', 'Parlamentarni trg', 'Whitehall'];
  check('places: the HUD and the commentator know the sixteen, in order round the lap, each with its English lines', T.names.map(q => q.n).join('|') === N16.join('|') && T.names.every((q, k) => q.hud && q.say && (!k || q.d > T.names[k - 1].d)) && def.names.every(a => a[3] && a[3].length === 2),
    T.names.map(q => `${q.n} ${Math.round(q.d)} m`).join(', '));
}

// 3. the streets and the barriers of a street race: Whitehall 14 m, the Strand and the embankment 13.2 m, the narrower streets behind the
// embankment 10.4 m, the tight turn 11.2 m, 9.2 m where its two legs run ~12 m apart; the barriers all round the lap 1.0-8 m past the
// asphalt's edge (1.0 m only between those two legs, the junctions' mouths the widest), and no barrier of one leg on the other's asphalt
{
  const wAt = (s) => T.wa[T.idx(T.startS + s)], d = (n) => T.names.find(q => q.n === n).d;
  let near = 1e9, far = 0; for (let i = 0; i < T.N; i++) { const w = T.wa[i]; near = Math.min(near, T.bl[i] - w, T.br[i] - w); far = Math.max(far, T.bl[i] - w, T.br[i] - w); }
  check('streets: Whitehall 14 m wide, the Strand and the embankment 13.2 m, the streets behind the embankment 10.4 m, the tight turn 11.2 m, 9.2 m where its legs run side by side',
    Math.abs(wAt(100) - 7) < 0.05 && Math.abs(wAt(6450) - 7) < 0.05 && Math.abs(wAt(1200) - 6.6) < 0.05 && Math.abs(wAt(2700) - 6.6) < 0.05 && Math.abs(wAt(d('Za nabrežjem') + 100) - 5.2) < 0.05 && Math.abs(wAt(4270) - 5.6) < 0.05 && Math.abs(wAt(4300) - 4.6) < 0.05 && Math.abs(wAt(4410) - 4.6) < 0.05,
    [100, 1200, 2700, d('Za nabrežjem') + 100, 4270, 4300, 4410, 6450].map(s => (2 * wAt(s)).toFixed(1)).join(' / ') + ' m');
  check('barriers: all round the lap, 1.0-8 m past the edge of the asphalt (a street race: no run-off areas)', near >= 0.99 && far <= 8, `${near.toFixed(2)} .. ${far.toFixed(2)} m`);
  // each barrier point against the road's axis elsewhere on the lap (over 30 m along it, under 4 m of height)
  let worst = 1e9, wS = 0;
  for (let i = 0; i < T.N; i++) for (const sd of [1, -1]) {
    const o = sd > 0 ? T.br[i] : T.bl[i], bx = T.px[i] + T.nx[i] * sd * o, bz = T.pz[i] + T.nz[i] * sd * o;
    for (let j = 0; j < T.N; j++) {
      const g = Math.abs(i - j); if (Math.min(g, T.N - g) * T.ds < 30 || Math.abs(T.hy[i] - T.hy[j]) > 4) continue;
      const m = Math.hypot(T.px[j] - bx, T.pz[j] - bz) - T.wa[j]; if (m < worst) { worst = m; wS = i * T.ds; }
    }
  }
  check('barriers: none of one stretch on the asphalt of another (the two legs of the tight turn)', worst > 0.5, `nearest ${worst.toFixed(2)} m from the other road's edge, at ${Math.round(wS)} m`);
}

// 4. the world's data (js/data/london.js: OpenStreetMap): the Thames, the bridge, the buildings, the landmarks under descriptive labels
{
  const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data', 'london.js'), 'utf8'), ctx);
  const D = ctx.LN_DATA, ring = (D.water[0] || [])[1] || [], P = [];
  for (let k = 0; k + 1 < ring.length; k += 2) P.push([ring[k], ring[k + 1]]);
  const inside = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const edge = (x, z) => { let b = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], dx = P[i][0] - ax, dz = P[i][1] - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return b; };
  // the embankment: the two stretches along the river wall (from "Nabrežje Temze" to "Za nabrežjem", from the second "Nabrežje Temze" to
  // "Westminstrski most"); the lap on the water only over the two bridges (Westminster, Lambeth: each 250 m and less, past its name)
  const d = (n, k = 0) => T.names.filter(q => q.n === n)[k].d, E = [[d('Nabrežje Temze') + 50, d('Za nabrežjem') - 50], [d('Nabrežje Temze', 1), d('Westminstrski most')]];
  const B = [d('Westminstrski most'), d('Lambethski most')];
  let wet = 0, dry = 0, left = 0, emb = 0, dmax = 0;
  for (let i = 0; i < T.N; i++) {
    const s = i * T.ds;
    if (inside(T.px[i], T.pz[i])) { if (B.some(b => s > b && s < b + 300)) wet++; else dry++; }
    if (E.some(([a, b]) => s > a && s < b)) { emb++; dmax = Math.max(dmax, edge(T.px[i], T.pz[i])); if (inside(T.px[i] - T.nx[i] * 40, T.pz[i] - T.nz[i] * 40)) left++; }
  }
  check('data: the Thames (one water outline) on the left of the embankment (40 m to the left of nine points in ten), its edge within 35 m of the line all along it, the lap over the water only on the two bridges',
    D.water.length === 1 && D.water[0][0] === 'Temza' && P.length > 100 && !dry && wet * T.ds > 400 && wet * T.ds < 600 && left >= 0.9 * emb && dmax < 35,
    `${P.length} points, the edge at most ${dmax.toFixed(1)} m from the line, ${left}/${emb} points with the river 40 m to the left, ${Math.round(wet * T.ds)} m on the bridges, ${dry} points on the water elsewhere`);
  const wb = D.wb, wA = [wb[0], wb[1]], wZ = [wb[wb.length - 2], wb[wb.length - 1]], qB = def.names.find(a => a[0] === 'Westminstrski most');
  check('data: Westminster Bridge\'s line from the corner (its west end on the river wall, within 50 m of it) east over the river (its middle on the water, its east end past it)',
    Math.hypot(wA[0] - qB[1], wA[1] - qB[2]) < 50 && edge(wA[0], wA[1]) < 3 && inside((wA[0] + wZ[0]) / 2, (wA[1] + wZ[1]) / 2) && !inside(wZ[0], wZ[1]) && wZ[0] - wA[0] > 200,
    `west end ${Math.hypot(wA[0] - qB[1], wA[1] - qB[2]).toFixed(1)} m from the corner, ${Math.round(Math.hypot(wZ[0] - wA[0], wZ[1] - wA[1]))} m long`);
  check('data: the buildings (OSM outlines as boxes: 150 and more; height 0 = not mapped, the world gives one), the trees, the street lamps and the walls', D.bld.length >= 150 && D.bld.every(b => b.length === 9 && b[5] >= 0) && D.trees.length > 100 && D.lamps.length > 10 && D.walls.length > 20,
    `${D.bld.length} buildings (${D.bld.filter(b => !b[5]).length} without a height), ${D.trees.length} trees, ${D.lamps.length} lamps, ${D.walls.length} walls`);
  // the landmarks: generic shapes under plain descriptive labels (the rules: only geographic names; no names of buildings, people,
  // companies or brands). The list is fixed here: a new one is added on purpose, its label checked by a person.
  const LAB = ['Urni stolp', 'Palača ob reki', 'Južni stolp palače', 'Opatija', 'Cerkev ob opatiji', 'Kupolasta dvorana', 'Steber na trgu', 'Galerija ob trgu', 'Cerkev ob trgu',
    'Stražarnica', 'Dvorana na Whitehallu', 'Obok na trgu', 'Kolo onkraj reke', 'Palača onkraj reke', 'Železniški most', 'Cerkev v polkrogu', 'Palača z dvoriščem', 'Obelisk ob reki',
    'Opečnata palača ob reki'];
  const labs = D.marks.map(m => m[0]), names = /nelson|ben\b|elizabeth|victoria|westminster abbey|margaret|admiralty|horse guards|banqueting|charing|portcullis|county hall|london eye|national gallery|martin|charles|wellington|churchill|lincoln|whitehall court/i;
  check('data: the landmarks under plain descriptive labels only, the nineteen of the list (no names of buildings, people or companies), each within 60 m of the line', labs.length === LAB.length && labs.every(l => LAB.includes(l)) && !labs.some(l => names.test(l)) && D.marks.every(m => Math.abs(m[3]) <= 60 || /onkraj|Kupolasta/.test(m[0])),
    labs.join(', '));
  const said = def.names.flatMap(a => a[3] || []).concat([def.desc, def.en.desc]);
  check('data: the commentator\'s lines and the descriptions with no names of people or buildings', !said.some(l => names.test(l)), `${said.length} lines`);
}

// 4b. the world as built (tests/lib/svet.js): the pieces of the sixth round of looks, js/world-london.js (LN_PARTS, LN_ZEBRA, LN_SMALL)
{
  const st = require('./lib/svet.js').buildWorld(C, 'london').out.stats, f = st.furniture;
  check('world: the higher parts of the buildings mapped in parts (at least 35), the three zebra crossings', st.parts >= 35 && st.zebras === 3, `${st.parts} parts, ${st.zebras} zebras`);
  check('world: the stairs of the underground (at least 6), the docking posts (200) and the cycle stands (240), the small things on the pavements (30)',
    f.subway >= 6 && f.docks >= 200 && f.stands >= 240 && f.small >= 30, `${f.subway} stairs, ${f.docks} posts, ${f.stands} stands, ${f.small} small`);
}

// 5. the grid: 12 cars (11 rivals and the player) on the straight behind the line (Whitehall), on the asphalt, short of Parliament Square
{
  const race = makeRace(C, 'london', () => ({ numAI: 11, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' }));
  const backs = race.cars.map(c => -c.dist).sort((a, b) => a - b), lat = race.cars.map(c => Math.abs(T.query(c.x, c.z, c.q.i, {}).d));
  check('grid: 12 cars behind the line on the straight, on the asphalt, the last short of Parliament Square (~250 m behind the line)', race.cars.length === 12 && backs[0] > 0 && backs[11] < 200 && lat.every(d => d < T.w - 0.8),
    `${backs.map(b => b.toFixed(0)).join(' ')} m behind, furthest out ${Math.max(...lat).toFixed(1)} m`);
}

// 6. whole races on autopilot, dry and in the rain: every car finishes
for (const rain of [0, 1]) {
  const orig = Math.random; Math.random = seeded(5 + rain);
  const race = makeRace(C, 'london', () => ({ numAI: 11, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs', rain }));
  let k = 0; while (!race.cars.every(c => c.finished) && k < 120 * 1500) { k++; stepRace(C, race, k); }
  Math.random = orig;
  const fin = race.cars.filter(c => c.finished).length, best = Math.min(...race.cars.map(c => Math.min(...c.lapTimes)));
  check(`race ${rain ? 'in the rain' : 'dry'}: 12 cars, 2 laps, every car finishes`, fin === 12, `${fin}/12 in ${(k * DT).toFixed(0)} s, best lap ${best.toFixed(1)} s`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
