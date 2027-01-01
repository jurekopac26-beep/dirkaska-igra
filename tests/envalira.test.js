// Envalira, Andora: the ice circuit under the Port d'Envalira (0.73 km, ~2,370 m; docs/proge/envalira.md, data tools/envalira/).
// The layout at its real length (the user's exception from 1-5 km), on ice (def.ice: the Ice category in the menu, the grip of ice in every
// season and weather, docs/dez-sneg.md); its corners by plain descriptions in their order round the lap; nearly flat; the buildings by it;
// a whole AI race to the finish on the ice, much slower than the same lap on dry tarmac, and the rain not counting on it; the banks of ploughed snow.
//   node tests/envalira.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'envalira'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };

// 1. the track: its name (a place and its country), a closed circuit of 8 laps, 0.73 km within 3 % (realKm 0.73), on ice, not a test track
check('track: "Envalira, Andora" (English "Envalira, Andorra"), a closed circuit, 8 laps, 0.73 km within 3 % (realKm 0.73), on ice (def.ice), not a test track',
  def.name === 'Envalira, Andora' && def.en.name === 'Envalira, Andorra' && !T.open && def.laps === 8 && Math.abs(T.len / 730 - 1) < 0.03 && def.realKm === 0.73 && def.ice === true && !def.test && !def.pending,
  `${T.len.toFixed(1)} m (${((T.len / 730 - 1) * 100).toFixed(1)} %)`);
// 2. the corners by plain descriptions (no names of the centre, its people or races), in their order round the lap, each on the road
{
  const order = ['Prva lasnica', 'Levi lok', 'S-zavoji', 'Druga lasnica', 'Ciljna ravnina'];
  const cs = def.names.filter(Array.isArray), at = cs.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off }; });
  check('corners: the 5 named places in their order round the lap (the first hairpin ... the finish straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && cs.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  // what is by the ring within 60 m (OSM): the car park, the pistes, the pass road below, said by the commentator only (not on the HUD)
  const by = ['Parkirišče', 'Smučišče', 'Prelaška cesta'], said = T.names.filter(q => !q.hud);
  check('by the ring: the car park, the pistes and the pass road, said only (hud false), each with its lines, the whole list in order round the lap',
    said.map(q => q.n).join('|') === by.join('|') && said.every(q => q.say && q.say.length >= 2) && T.names.every((q, k, a) => k === 0 || q.d >= a[k - 1].d) && T.names.length === 8,
    T.names.map(q => `${q.n} ${Math.round(q.d)} m`).join(', '));
  // the commentator's own welcome and start (game.js ownLine): the generic keys' placeholders only, the pass named
  const ph = (t) => (t.match(/\{\w+\}/g) || []).every(p => ['{track}', '{laps}', '{cars}', '{grid}'].includes(p));
  check('commentator: its own intro, go, introTT and goTT (2+ lines each, only {track} {laps} {cars} {grid}), the pass in the welcome',
    ['intro', 'go', 'introTT', 'goTT'].every(k => (def.comm[k] || []).length >= 2 && def.comm[k].every(ph)) && def.comm.intro.some(t => /pass/.test(t)));
  check('animals: the fox and the chamois (the isard of the Pyrenees)', def.zivali.a.includes('fox') && def.zivali.a.includes('chamois'));
  check('track: the corners\' apexes (def.turns) each on the road, in their order round the lap',
    def.turns.length >= 4 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)), `${def.turns.length} apexes`);
}
// 3. the heights: nearly flat (under 15 m from the lowest to the highest, at about 2,370 m), the steepest grade under 8 %
{
  let lo = 1e9, hi = -1e9, g = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  check('heights: under 15 m from the lowest to the highest, the steepest grade under 8 %', hi - lo < 15 && g < 0.08, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 4. the scenery data: terrain and land cover round the track, the buildings by it (OSM); no pits, no grandstands
check('scenery: terrain and land cover round the track, 4 or more buildings (OSM), no pits and no grandstands',
  !!def.dem && !!def.lc && (def.sk.bld || []).length / 6 >= 4 && !def.pit && !(def.stands || []).length, `${(def.sk.bld || []).length / 6} buildings`);

// 5. a whole race: 8 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue
const race = (rain, ice) => {
  const orig = Math.random; Math.random = seeded(3);
  const d = ice ? def : Object.assign({}, def, { ice: false }), TT = ice ? T : new C.Track(d);
  try {
    const r = new C.Race(TT, { numAI: 8, playerGrid: 8, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 420 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc, gk: r.cold.gk };
  } finally { Math.random = orig; }
};
{
  const ice = race(0, true), dry = race(0, false), wet = race(1, true);
  check('grip on ice: x0.2 of dry tarmac (within the 11-23 % of docs/dez-sneg.md) in every weather; on the same layout without ice none', ice.gk === 0.2 && ice.gk >= 0.11 && ice.gk <= 0.23 && wet.gk === 0.2 && dry.gk === 1, `ice ${ice.gk}, rain on ice ${wet.gk}, dry tarmac ${dry.gk}`);
  check('race on ice: 9 cars, 2 laps, all to the finish, no rescue', ice.fin === 9 && ice.cars === 9 && !ice.resc, `${ice.fin}/${ice.cars}, winner ${ice.win && ice.win.toFixed(2)} s, ${ice.resc} rescues`);
  check('race on ice: the winner at least 30 % slower than on the same layout in the dry', ice.win / dry.win > 1.3, `ice ${ice.win && ice.win.toFixed(2)} s, dry tarmac ${dry.win && dry.win.toFixed(2)} s (${((ice.win / dry.win - 1) * 100).toFixed(0)} % slower)`);
  check('race on ice in the rain: all to the finish, no rescue, within 5 % of the dry ice (the rain does not count on ice)', wet.fin === 9 && !wet.resc && Math.abs(wet.win / ice.win - 1) < 0.05, `${wet.win && wet.win.toFixed(2)} s (${((wet.win / ice.win - 1) * 100).toFixed(1)} %)`);
}

// 6. the banks of ploughed snow (js/world-envalira-okolica.js), built here without a browser on a stand-in for the scenery's chunks: a mound
//    on both sides all round, no broken number, off the ice, the crest at the height docs/proge/envalira.md gives, the page loads the module
{
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), World = { api: { rng: C.rng }, ext: {} };
  new Function('World', read('js/world-envalira-okolica.js'))(World);
  let quads = 0, broken = 0, dark = 1e9, tones = new Set(), ice = 1e9, lo = 1e9, hi = -1e9;
  const g = { quadON(...a) { quads++;
    if (!a.flat(2).every(Number.isFinite)) broken++;
    for (const c of a.slice(9, 13)) { dark = Math.min(dark, ...c); tones.add(c[0].toFixed(3)); }   // (the corners' colours)
    if (quads % 5 === 1) { const [x, , z] = a[0], q = near(x, z); ice = Math.min(ice, q.off - T.wAt(q.i)); }   // (the toe on the ice side)
    if (quads % 5 === 4) { const [x, y, z] = a[0], h = y - T.hy[near(x, z).i]; lo = Math.min(lo, h); hi = Math.max(hi, h); } } };   // (the crest)
  const st = World.ext.envaliraOkolica({ scen: { get: () => g }, excluded: () => false, gy: (x, z) => T.hy[near(x, z).i], ringD: (x, z) => near(x, z).off, T });
  check('banks: a mound of snow on both sides all round, whole numbers, its toe over 1 m off the ice, the crest 1.1-1.7 m high, loaded by index.html after js/world-envalira.js',
    st.mound === 2 * T.N && quads === 10 * T.N && !broken && ice > 1 && lo > 1.05 && hi < 1.8 && /js\/world-envalira\.js"[\s\S]*js\/world-envalira-okolica\.js"/.test(read('index.html')),
    `${st.mound} pieces, toe ${ice.toFixed(2)} m off the ice, crest ${lo.toFixed(2)}-${hi.toFixed(2)} m, ${broken} broken`);
  check('banks: the snow in lumps of many shades, all of them still snow (no channel under 0.6)', tones.size > 50 && dark > 0.6, `${tones.size} shades, the darkest ${dark.toFixed(2)}`);
}

// 7. the surroundings by OSM (js/world-envalira.js), built here without a browser on a stand-in for the scenery: the pass road beside
//    the ring as 2+1 lanes with a cycle lane each side, the hotel on 3 floors, the fuel station as a canopy and a kiosk, the building with
//    an L plan, a door on every building with its leaf down to the wall's foot (no contact shadow of its own on the snow)
{
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), sk = def.sk, src = read('js/world-envalira.js');
  const gy = (x, z) => T.hy[near(x, z).i] + 0.02 * (x + z), R = { quadO: [], quadUp: [], bank: [], box: [], tri: 0 }; let cur = '';
  const g = { quadO: (...a) => R.quadO.push({ a, at: cur }), quadUp: (...a) => R.quadUp.push(a), quadON: (...a) => R.bank.push([...a.slice(0, 4), a.slice(9, 13)]), triO: () => R.tri++ };
  const World = { keep() {}, ext: {}, api: { T, rng: C.rng, sstep: C.sstep, lerp: (a, b, t) => a + (b - a) * t, nrGround: gy, box: (...a) => R.box.push(a.slice(1)), cyl() {}, crowdPut: () => true, inPoly: () => false, hjTreeGeo: () => null } };
  new Function('World', src)(World);
  const st = World.api.rbLook.envalira.extra({ scen: { get: (x, z) => { cur = x + ',' + z; return g; } }, exclPush() {}, excluded: () => false, CR: { avoid() {} } });
  const same = (c, d) => Array.isArray(c) && Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.abs(c[2] - d[2]) < 1e-6, pairs = (r, o) => { const P = []; for (let k = o; k + 1 < r.length; k += 2) P.push([r[k], r[k + 1]]); return P; };

  // the lanes: OSM's lanes:forward 1, lanes:backward 2 and cycleway lane on the four ways of the CG-2 (sk.mark), 10.5 m wide; the first two run beside the ring
  const mk = new Map(sk.mark.map((m) => [m[0], m[1] + '+' + m[2]])), wide = [0, 1, 2, 3].every((i) => sk.road[i][0] === 0 && sk.road[i][1] === 105 && mk.get(i) === '1+2');
  const P0 = [0, 1].flatMap((i) => pairs(sk.road[i], 2)), sAt = P0.map(([x, z]) => near(x, z).i * T.len / T.N), s0 = Math.min(...sAt), s1 = Math.max(...sAt);
  const off = new Map(), raw = [];   // (the lines painted on the first way, by their offset across it: length of paint per line)
  { const Q = pairs(sk.road[0], 2);
    for (const q of R.quadUp) { if (!same(q[4][0], [0.92, 0.92, 0.9])) continue;
      const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cz = (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4; let best = null;
      for (let k = 0; k + 1 < Q.length; k++) { const [ax, az] = Q[k], [bx, bz] = Q[k + 1], L = Math.hypot(bx - ax, bz - az), t = ((cx - ax) * (bx - ax) + (cz - az) * (bz - az)) / L / L;
        if (t < 0.02 || t > 0.98) continue; const o = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / L; if (!best || Math.abs(o) < Math.abs(best)) best = o; }
      if (best !== null && Math.abs(best) < 5.3) raw.push([best, Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2])]); }
    raw.sort((a, b) => a[0] - b[0]); let grp = [];   // (one line: offsets within 0.4 m of each other)
    const flush = () => { if (grp.length) off.set(Math.round(grp.reduce((a, r) => a + r[0], 0) / grp.length * 100) / 100, grp.reduce((a, r) => a + r[1], 0)); grp = []; };
    for (const r of raw) { if (grp.length && r[0] - grp[grp.length - 1][0] > 0.4) flush(); grp.push(r); } flush(); }
  const offs = [...off.keys()].sort((a, b) => a - b), full = Math.max(...off.values()), solid = offs.filter((o) => off.get(o) > 0.8 * full), dashed = offs.filter((o) => off.get(o) < 0.4 * full && off.get(o) > 0.2 * full);
  check('surroundings: the pass road beside the ring (480-630 m) is 10.5 m wide and painted as OSM tags it: 2+1 lanes (a solid line between the directions, a broken one between the two lanes) and a 1.1 m cycle lane inside each edge line',
    wide && mk.get(4) === '1+1' && s0 < 490 && s1 > 620 && offs.length === 6 && solid.length === 5 && dashed.length === 1 && Math.abs(Math.abs(dashed[0]) - 1.3) < 0.11 && solid.some((o) => Math.abs(o + dashed[0]) < 0.11)
      && [5.05, 3.95, -3.95, -5.05].every((w) => solid.some((o) => Math.abs(o - w) < 0.11)),
    `ways 0-3 ${[0, 1, 2, 3].map((i) => mk.get(i)).join(' ')}, way 4 ${mk.get(4)}, beside the ring at ${s0.toFixed(0)}-${s1.toFixed(0)} m, lines at ${offs.join(' ')} m (solid ${solid.length}, broken ${dashed.length}; ${offs.map((o) => off.get(o).toFixed(0)).join(" ")} m of paint)`);

  // the buildings: windows by floor (one floor per 3.2 m), a door each; the hotel (the largest outline, 10 m) on 3 floors
  const B = []; for (let k = 0; k < sk.bld.length; k += 6) B.push(sk.bld.slice(k, k + 6));
  const hi = B.reduce((a, b) => (b[2] * b[3] > a[2] * a[3] ? b : a)), wins = R.quadO.filter((q) => same(q.a[4], [0.3, 0.38, 0.47])), doors = R.quadO.filter((q) => same(q.a[4], [0.4, 0.33, 0.27]));
  const hw = wins.filter((q) => q.at === hi[0] + ',' + hi[1]), rows = [...new Set(hw.map((q) => q.a[0][1].toFixed(2)))].map(Number).sort((a, b) => a - b);
  const sAtH = near(hi[0], hi[1]).i * T.len / T.N, dH = near(hi[0], hi[1]).off, under = doors.map((q) => q.a[0][1] - gy((q.a[0][0] + q.a[1][0]) / 2, (q.a[0][2] + q.a[1][2]) / 2)), tall = doors.map((q) => q.a[2][1] - q.a[0][1]);
  check('surroundings: the hotel (10 m by its OSM levels) has its windows in 3 rows 3.3 m apart; windows and a door on every building, and they are counted',
    hi[5] === 10 && rows.length === 3 && Math.abs(rows[1] - rows[0] - 10 / 3) < 0.02 && Math.abs(rows[2] - rows[1] - 10 / 3) < 0.02 && hw.length > 60 && st.windows === wins.length && st.doors === doors.length && doors.length === st.buildings && new Set(doors.map((q) => q.at)).size === st.buildings,
    `hotel ${hi[2]}x${hi[3]} m, ${hi[5]} m high, ${dH.toFixed(0)} m off the ring at ${sAtH.toFixed(0)} m: ${hw.length} windows in ${rows.length} rows; ${wins.length} windows and ${doors.length} doors on ${st.buildings} buildings`);
  check("surroundings: every door's leaf reaches at least 0.5 m under the snow like the wall it is in (above that World's aoWorld lays a dark strip on the ground before it) and stands over 2 m above it",
    under.length > 0 && Math.max(...under) < -0.5 && Math.min(...doors.map((q) => q.a[2][1] - gy(q.a[0][0], q.a[0][2]))) > 1.9 && Math.max(...tall) < 3.6 && /y0 - g0 > 0\.25 \|\| y0 - g0 < -0\.45/.test(read('js/world.js')),
    `the foot ${Math.min(...under).toFixed(2)} to ${Math.max(...under).toFixed(2)} m under the ground, the leaf ${Math.min(...tall).toFixed(2)}-${Math.max(...tall).toFixed(2)} m`);

  // the fuel station (OSM amenity=fuel with its roof): a canopy 4.2 m over the forecourt, an island with two pumps, a kiosk; no name, no brand
  const f = sk.fuel[0], fb = B[f[0]], can = R.box.find((b) => b[0] === f[1] && b[2] === f[2] && b[3] === f[3] && b[5] === f[4]), kio = R.box.find((b) => b[0] === f[5] && b[2] === f[6] && b[3] === f[7] && b[5] === f[8]);
  const pumps = R.box.filter((b) => b[3] === 0.6 && b[4] === 1.75 && Math.hypot(b[0] - f[1], b[2] - f[2]) < f[3] / 2), sF = near(f[1], f[2]).i * T.len / T.N;
  check('surroundings: the fuel station is a canopy 4.2 m over its forecourt with two pumps under it and a kiosk beside it, on the building OSM has there; nothing written on it',
    sk.fuel.length === 1 && st.fuel === 1 && !!fb && Math.hypot(fb[0] - f[5], fb[1] - f[6]) < 8 && !!can && !!kio && Math.abs(can[1] - (kio[1] + 0.6) - 4.2) < 1e-6 && can[4] === 0.6 && kio[4] === 3.8 && pumps.length === 2 && !/label|sign\(|logo|brand/i.test(src.slice(src.indexOf('if (fu)'), src.indexOf('else if (ol)'))),
    `at ${sF.toFixed(0)} m, ${near(f[1], f[2]).off.toFixed(0)} m off the ring: canopy ${f[3]}x${f[4]} m, ${can && kio ? (can[1] - kio[1] - 0.6).toFixed(1) : '-'} m clear, kiosk ${f[7]}x${f[8]} m, ${pumps.length} pumps`);

  // the L plan: one building by its OSM outline (sk.bldP), a prism with a reflex corner instead of a box
  const ol = pairs(sk.bldP[0], 1), n = ol.length; let area = 0, reflex = 0;
  for (let i = 0; i < n; i++) { const a = ol[i], b = ol[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  for (let i = 0; i < n; i++) { const a = ol[(i + n - 1) % n], b = ol[i], c = ol[(i + 1) % n], cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (cr * area < 0) reflex++; }
  const bl = B[sk.bldP[0][0]], boxes = R.box.filter((b) => B.some((q) => q[0] === b[0] && q[1] === b[2] && q[2] === b[3])).length;
  check('surroundings: one building stands on its OSM outline, an L (a corner turned inwards, well smaller than its bounding box), built as a prism and not a box',
    sk.bldP.length === 1 && n >= 6 && reflex >= 1 && Math.abs(area) / 2 < 0.9 * bl[2] * bl[3] && Math.abs(area) / 2 > 0.4 * bl[2] * bl[3] && boxes === st.buildings - 2 && R.tri > 0,
    `building ${sk.bldP[0][0]}: ${n} corners, ${reflex} turned inwards, ${(Math.abs(area) / 2).toFixed(0)} m2 of the ${(bl[2] * bl[3]).toFixed(0)} m2 box; ${boxes} of ${st.buildings} buildings are boxes`);

  // the car park at 303-442 m on the left (sk.berm): its bank 0.5 m high and an 8 m opening by its access, where neither its own bank nor the
  // access road's (on the car park's side) stands; the road's other bank and the other car park's (0.9 m) stay
  const [bi, bh, ox, oz, ow] = sk.berm[0], lot = pairs(sk.park[bi], 0), far = pairs(sk.park[1 - bi], 0), bank = R.bank.filter((q) => q[4].some((c) => same(c, [0.97, 0.967, 0.96])));   // (the banks' rounded heaps: quads with smooth normals)
  const e = lot.map((a, k) => [a, lot[(k + 1) % lot.length]]).sort((p, q) => Math.hypot((p[0][0] + p[1][0]) / 2 - ox, (p[0][1] + p[1][1]) / 2 - oz) - Math.hypot((q[0][0] + q[1][0]) / 2 - ox, (q[0][1] + q[1][1]) / 2 - oz))[0];
  const eL = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]), ux = (e[1][0] - e[0][0]) / eL, uz = (e[1][1] - e[0][1]) / eL;
  const mid = [lot.reduce((a, v) => a + v[0], 0) / 4, lot.reduce((a, v) => a + v[1], 0) / 4], inw = Math.sign((mid[1] - oz) * ux - (mid[0] - ox) * uz);
  const loc = (x, z) => [(x - ox) * ux + (z - oz) * uz, inw * ((z - oz) * ux - (x - ox) * uz)];   // ([along the edge from the opening's middle, into the car park])
  const segD = (P, x, z) => Math.min(...P.map((a, k) => { const b = P[(k + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); }));
  const topOf = (P, skip) => Math.max(...bank.flatMap((q) => q.slice(0, 4)).filter((v) => segD(P, v[0], v[2]) < 1.1 && !(skip && skip(v))).map((v) => v[1] - gy(v[0], v[2])));
  const hLot = topOf(lot, (v) => loc(v[0], v[2])[1] < 3), hFar = topOf(far), cen = bank.map((q) => loc((q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4));
  const inGap = cen.filter(([u, v]) => Math.abs(u) < ow / 20 - 0.3 && v > -3 && v < 6).length, beside = cen.filter(([u, v]) => Math.abs(u) > ow / 20 + 0.3 && Math.abs(u) < eL / 2 && v > -3 && v < 6).length, over = cen.filter(([u, v]) => Math.abs(u) < ow / 20 && v < -4 && v > -9).length;
  check('surroundings: the car park beside the ring (303-442 m on the left) has a bank 0.5 m high with an 8 m opening by its access, the road opposite and the other car park keep theirs',
    sk.berm.length === 1 && bh === 5 && ow === 80 && Math.abs(hLot - 0.5) < 0.01 && Math.abs(hFar - 0.9) < 0.01 && inGap === 0 && beside > 4 && over > 0,
    `bank ${hLot.toFixed(2)} m, the other car park's ${hFar.toFixed(2)} m; in the opening ${inGap} pieces of bank, beside it ${beside}, across the road ${over}`);

  // the third stage's second round (docs/proge/envalira.md, 24. 12. 2026): the ways lie on the snow in small cells, no bank stands on a way,
  // the roofs are over the hill behind them, no asphalt's wear on the ice, no mowing stripes on the snow, the floodlights' own glow only
  const cells = R.quadUp.filter((q) => q[4].length === 4 && q[4].some((c) => !same(c, q[4][0])) && q[4].some((c) => Math.max(...c) < 0.6)), lens = cells.map((q) => Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2])), wids = cells.map((q) => Math.hypot(q[3][0] - q[0][0], q[3][2] - q[0][2]));
  check('surroundings: the pass road is laid in cells to 3 m long and 2.4 m wide (the snow does not come through it)', cells.length > 500 && Math.max(...lens) < 3 && Math.max(...wids) < 2.4, `${cells.length} cells, to ${Math.max(...lens).toFixed(2)} x ${Math.max(...wids).toFixed(2)} m`);
  const osmW = sk.road.map((r, i) => [r, i]).filter(([r]) => r[0] < 2), ways = osmW.map(([, i]) => st.ways[i]), segs = (x, z, P) => Math.min(...P.slice(1).map((b, k) => { const a = P[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); }));
  const devs = osmW.map(([r, i]) => [r[0], Math.max(...st.ways[i][1].map(([x, z]) => segs(x, z, pairs(r, 2))), ...pairs(r, 2).map(([x, z]) => segs(x, z, st.ways[i][1])))]);
  check('surroundings: the pass road keeps OSM\'s line, a service road rounds its corners within 1.8 m of it', devs.every(([k, d]) => d < (k ? 1.8 : 1e-6)) && devs.some(([k, d]) => k && d > 0.3), `to ${Math.max(...devs.map((d) => d[1])).toFixed(2)} m`);
  const onWay = (x, z) => Math.min(...ways.map(([hw, P]) => Math.min(...P.slice(1).map((b, k) => { const a = P[k], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); })) - hw));
  const crest = bank.flatMap((q) => q.slice(0, 4)).filter((v) => v[1] - gy(v[0], v[2]) > 0.15), cut = crest.map((v) => onWay(v[0], v[2])), low = Math.min(...cut);
  check('surroundings: no bank of ploughed snow stands on a road or a service road (junctions, sharp bends)', crest.length > 200 && low > 0.2, `${crest.length} corners of crests, the nearest ${low.toFixed(2)} m from a way's edge`);
  // the sixth round of the look (docs/proge/envalira.md, 26. 12. 2026): a bank runs out at a way's open end, the stand's steps are closed to the ground, the marshals' huts have windows
  { const toWay = (x, z, self) => Math.min(...ways.filter((w) => w !== self).map(([hw, P]) => segs(x, z, P) - hw)), ends = osmW.flatMap(([r], i) => r[0] === 1 ? [ways[i][1][0], ways[i][1][ways[i][1].length - 1]].map((e) => [e, ways[i]]) : []).filter(([e, w]) => toWay(e[0], e[1], w) > 6);
    const top = ends.map(([e]) => Math.max(0, ...bank.flatMap((q) => q.slice(0, 4)).filter((v) => Math.hypot(v[0] - e[0], v[2] - e[1]) < 5.5).map((v) => v[1] - gy(v[0], v[2]))));
    const steps = R.box.filter((b) => b[3] === 9 && b[5] === 1.2), panes = R.box.filter((b) => same(b[7], [0.13, 0.18, 0.26])).length;
    check('surroundings: the banks of a service road run out at its open end, the stand\'s three steps stand closed on the ground, two windows on each marshals\' hut', ends.length > 0 && Math.max(...top) < 0.5 && steps.length === 3 && new Set(steps.map((b) => b[1].toFixed(3))).size === 1 && st.post > 0 && panes === 2 * st.post,
      `${ends.length} open ends, the bank to ${Math.max(...top).toFixed(2)} m there; ${steps.length} steps; ${panes} windows on ${st.post} huts`); }
  { const { SCR, rows, faces } = World.api.envaliraScratch, RW = rows(T), mid = RW.map(([l, r]) => [(l[0] + r[0]) / 2, (l[2] + r[2]) / 2]), line = T.gl || T.rl;
    const at = mid.map(([x, z]) => { const q = near(x, z), i = q.i, o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return [o, line[i], T.wAt ? T.wAt(i) : T.w]; });
    const over = Math.max(...at.map(([o, , w]) => Math.abs(o) + SCR.w / 2 - w)), off = Math.max(...at.map(([o, l, w]) => { const m = w - SCR.edge - SCR.w / 2; return Math.abs(o - Math.max(-m, Math.min(m, l))); })), a = RW[0], b = RW[RW.length - 1];
    const step = Math.max(...mid.slice(1).map((m, k) => Math.hypot(m[0] - mid[k][0], m[1] - mid[k][1])));
    const cor = RW.flatMap(([l, r]) => [l, r]), down = RW.slice(1).flatMap((_, k) => { const f = faces(RW, k + 1); return [f.slice(0, 3), f.slice(3)]; }).filter((t) => { const [p, q, r] = t.map((i) => cor[i]); return (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) <= 0; }).length;
    check('look: the scratches face up (turned down they are not drawn)', down === 0, `${down} triangles face down`);
    check('look: white scratches of winter tyres lie on the ice from the start (V2 = B): one ribbon round the whole lap on the racing line, inside the road, closed at the line, in few vertices',
      over < -0.3 && off < 0.35 && same(a[0], b[0]) && same(a[1], b[1]) && Number.isInteger(b[3]) && step < 3 && RW.length < 500 && RW.every((r) => r[2] > 0.5 && r[2] <= 1) && /out\.root\.add\(scratches\(API\.T/.test(src),
      `${RW.length} rows, ${(-over).toFixed(2)} m inside the road's edge, to ${off.toFixed(2)} m from the line`); }
  check('look: the ground wears its own snow picture (LK.ground: no herringbone of the shared one), no television towers by the corners',
    /ground: \(m, ownTex\) => \{ const t = snowTex\(\)/.test(src) && /if \(LK\.ground\) LK\.ground\(gMat, ownTex\)/.test(read('js/world-rbring.js')) && def.turns.every((_, k) => new RegExp(`tvSkip: \\[[^\\]]*\\b${k}\\b`).test(src)));
  check('look: no wear of asphalt on the ice (roadWear 0, noWear), no mowing stripes on the snow (mowB 0), the night glow on the ring\'s own floodlights only (floodMasts)',
    def.roadWear === 0 && /noWear: true/.test(src) && /if \(LK\.noWear\) dcs\.length = 0/.test(read('js/world-rbring.js')) && /mowB: 0,/.test(src) && /LK\.mowB \?\? 5/.test(read('js/world-rbring.js')) && /out\.floodMasts = TOPS\.slice\(\)/.test(src) && st.flood > 0, `${st.flood} floodlights`);
  // the fifth round (26. 12. 2026): snow on every roof, the ring's other ways in the ground's own colours, the pass road paler at its edges
  const cm = World.api.rbLook.envalira.colMod({ n3: () => 0.5, n5: () => 0.5 }), snow = (x, z) => { const c = [0.5, 0.5, 0.5]; cm(x, z, c); return c; }, sm = sk.side[0], on = snow(sm[8], sm[9]), sl = Math.hypot(sm[8] - sm[6], sm[9] - sm[7]) || 1, offS = [14, -14].map((d) => snow(sm[8] - (sm[9] - sm[7]) / sl * d, sm[9] + (sm[8] - sm[6]) / sl * d)).sort((a, b) => b[0] - a[0])[0];   // (the open snow 14 m beside it: the snow by the ring is trodden and darker than the slopes)
  check('look: a layer of snow over the walls\' edge on every building; the ring\'s other ways a shade darker and bluer in the ground\'s own colours, not a slab on it',
    st.eaves === st.buildings && on[0] < offS[0] - 0.03 && on[0] > offS[0] - 0.1 && offS[2] - on[2] < offS[0] - on[0] && !/function snowWay/.test(src), `${st.eaves} roofs; ${on.map((v) => v.toFixed(2)).join(' ')} on ${offS.map((v) => v.toFixed(2)).join(' ')}`);
  const lum = (c) => (c[0] + c[1] + c[2]) / 3, sat = (c) => { const a = Math.max(...c), b = Math.min(...c); return (a - b) / (a + b > 1 ? 2 - a - b : a + b); }, road2 = cells.flatMap((q) => q[4]);
  check('look: the pass road is grey where the wheels run and pale with the ploughed snow\'s rest at its edges, in plain greys a little warm (noSeason keeps the render\'s winter off them)', Math.min(...road2.map(lum)) < 0.48 && Math.max(...road2.map(lum)) > 0.7 && road2.every((c) => c[0] >= c[2] && Math.max(...c) - Math.min(...c) < 0.05) && /attributes\.color\.noSeason = true/.test(src), `${Math.min(...road2.map(lum)).toFixed(2)} to ${Math.max(...road2.map(lum)).toFixed(2)}, saturation up to ${Math.max(...road2.map(sat)).toFixed(3)}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
