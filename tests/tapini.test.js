// Tapini: the tanker's short earth road in the mountains of Papua New Guinea near Tapini (docs/proge/tapini.md, js/tracks/tapini.js), an open
// road raced alone against the clock (def.timeTrial): 483 m down from 636 to 590 m (−9.5 %), the road 4 m wide, a drop with no barrier on the
// right for ~88 % of it (def.drops -> Track.dropAt: a car over its edge falls, Race._fall), long bends (the tightest ~28 m), 77 bumps in the
// brown earth, the land cover the rain forest's. A whole time trial on the autopilot: the stock rally car and the TITAN CISTERNA (the road's own
// vehicle, def.vehicle), dry and in the rain: each reaches the finish, no stand-still, never stuck, the tanker's trailer on its kingpin.
// The road's own settings from #951 (def.vehicle, def.aiVmax, def.dropCare, def.wideLine: core.js, game.js, tests/lib/sim.js ownModel) are
// checked in 6. ZNANO (known, not counted as a failure): def.relief is read by no code on main, and the medals (the tanker on the slow
// autopilot x 1.02) are far off its time (js/tracks/tapini.js, the track's own work, #1208). Once fixed the ZNANO lines say so: then make them checks.
//   node tests/tapini.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded, ownModel } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0, known = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const znano = (name, ok, detail) => { if (!ok) known++; console.log(`${ok ? 'ZNANO popravljeno (naredi iz tega check)' : 'ZNANO'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'tapini'), T = new C.Track(def);
const CI = C.MODELS.find(m => m.id === 'cisterna'), RALLY = C.MODELS[4];
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const races = [];   // (the runs of 4., for 5.)

// 1. the track: an open road, a time trial only, the tanker's road; 4 m wide, 4 checkpoints; named "Kraj, Država"; in no championship
check('track: an open road, a time trial of one lap, the tanker\'s road (def.vehicle cisterna), the road 4 m wide, 4 checkpoints, named "Kraj, Država"',
  def.open && def.timeTrial && def.laps === 1 && def.vehicle === 'cisterna' && !!CI && T.w === 2 && T.cpS.length === 4 && def.name === 'Tapini, Papua Nova Gvineja' && def.en.name === 'Tapini, Papua New Guinea',
  `race ${Math.round(T.raceLen)} m, half width ${T.w} m, ${T.cpS.length} checkpoints`);
check('track: in no championship (a time trial for the tanker alone)', !C.CHAMPS.some(s => s.tracks.includes('tapini')));

// 2. the road: 483 m down from 636 to 590 m, −9.5 % on the average, nowhere steeper than ~18 %, hardly any climb; long bends, the tightest
// over 20 m; an earth road (gravel off it, no kerbs)
{
  let gmax = 0, gup = 0, gs = 0, k = 0;
  for (let i = T.startIdx; i < T.finishIdx; i++) { const g = -T.grade[i]; gmax = Math.max(gmax, g); gup = Math.max(gup, -g); gs += g; k++; }
  check('road: 470-500 m long, from 636 down to 590 m (the race ~46 m down), −9.5 % on the average, nowhere steeper than 18 %, up at most 4 %',
    T.raceLen > 470 && T.raceLen < 500 && def.alt[0] === 636 && def.alt[1] === 590 && Math.abs(T.hStart - T.hFinish - 46) < 3 && Math.abs(gs / k - 0.095) < 0.01 && gmax < 0.18 && gup < 0.04 && Math.abs(def.realKm - T.raceLen / 1000) < 0.02,
    `${Math.round(T.raceLen)} m, down ${(T.hStart - T.hFinish).toFixed(1)} m, ${(gs / k * 100).toFixed(1)} % on the average, steepest ${(gmax * 100).toFixed(1)} %, up at most ${(gup * 100).toFixed(1)} %`);
  const st = Math.round(10 / T.ds); let rmin = 1e9, at = 0;
  for (let i = T.startIdx; i + st <= T.finishIdx; i++) { const r = 10 / Math.max(1e-6, Math.abs(wrap(T.hd[i + st] - T.hd[i]))); if (r < rmin) { rmin = r; at = i * T.ds - T.startS; } }
  check('road: long bends, the tightest 20-35 m in radius (over 10 m)', rmin > 20 && rmin < 35, `${rmin.toFixed(1)} m at ${at.toFixed(0)} m`);
  check('road: an earth road (makadam), gravel off it, no kerbs and no gravel traps', def.surf.every(x => x[2] === 'makadam') && def.offSurface === 'gravel' && def.noCurbs && def.noGravel);
}

// 3. the drop: no barrier on the right for ~88 % of the race (Track.dropAt), none on the left (the rock cut back there); 77 bumps in the
// earth, all within the race; the land cover the rain forest's (ESA WorldCover: trees nearly everywhere)
{
  let r = 0, l = 0; const N = T.finishIdx - T.startIdx;
  for (let i = T.startIdx; i < T.finishIdx; i++) { if (T.dropAt && T.dropAt[1][i]) r++; if (T.dropAt && T.dropAt[0][i]) l++; }
  check('drop: on the right for 80-95 % of the race, nowhere on the left (def.drops: right only)', !!T.dropAt && r / N > 0.8 && r / N < 0.95 && !l && def.drops.every(d => d[2] === 1),
    `right ${(r / N * 100).toFixed(1)} %, left ${l} samples, ${JSON.stringify(def.drops)}`);
  const B = def.bumps || [];
  check('bumps: 77 in the brown earth, all within the race, none higher (or deeper) than 0.4 m', B.length === 77 && B.every(b => b.at > 0 && b.at < 1 && Math.abs(b.h) < 0.4 && b.w > 0),
    `${B.length} bumps, the highest ${Math.max(...B.map(b => Math.abs(b.h))).toFixed(2)} m`);
  const L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; let cells = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; cnt[s >> 3] += k; }
  const D = def.dem, near = D.rows.reduce((s, x) => s + x[1], 0);
  check('data: the terrain rows and residuals, the land cover cell for cell, trees on over 90 % of it (the rain forest), no snow',
    D.rows.length === D.nz && Buffer.from(D.res, 'base64').length === near && cells === L.nx * L.nz && cnt[1] > cells * 0.9 && cnt[6] === 0,
    `dem ${D.nx}x${D.nz} (${near} cells near the road), lc ${L.nx}x${L.nz}: trees ${cnt[1]}, grass ${cnt[0]}, of ${cells}`);
}

// 4. a whole time trial on the autopilot: the stock rally car, the tanker dry and in the rain. Every one reaches the finish, never stuck
// (no rescue), no stand-still (under 0.5 m/s for over 2 s after the first 3 s), every number finite; the rally car never off the road
// and never over the edge; the tanker's trailer on its kingpin (within 5 cm) unless falling, torn off only over the edge (core.js: a trailer
// that falls is torn off its kingpin; the tanker's falls themselves are ZNANO, 5.)
const pinGap = (c) => { const L = c.tl, k = L.D.kp[0]; return Math.hypot(c.x + Math.cos(c.h) * k - (L.x - Math.cos(L.h) * L.cx), c.z + Math.sin(c.h) * k - (L.z - Math.sin(L.h) * L.cx)); };
for (const [tag, M, rain] of [['rally car, dry', RALLY, 0], ['tanker, dry', CI, 0], ['tanker, rain', CI, 1]]) {
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: M, assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true, rain, damage: 2 }), P = r.player; r.start();
  let t = 0, k = 0, resc = 0, stand = 0, standMax = 0, vmax = 0, off = 0, gap = 0, gapN = 0, torn = false, tornBad = false, nan = false;
  while (!P.finished && t < 300) {
    Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
    if (![P.x, P.z, P.y, P.vx, P.vz].every(Number.isFinite)) nan = true;
    vmax = Math.max(vmax, P.speed); if (!P.fall) off = Math.max(off, Math.abs(P.q.d) - T.w);
    stand = t > 3 && P.speed < 0.5 ? stand + DT : 0; standMax = Math.max(standMax, stand);
    if (P.tl) { if (P.tl.torn) { if (!torn && !P.tl.fall && !P.fall && !(P.falls > 0)) tornBad = true; torn = true; } if (!P.fall && !P.tl.fall && !P.tl.torn) { gap = Math.max(gap, pinGap(P)); gapN++; } }
  }
  Math.random = orig;
  const o = { tag, M, rain, fin: P.finished, time: P.finishTime, falls: P.falls || 0, vmax };
  races.push(o);
  const say = `${P.finished ? P.finishTime.toFixed(1) + ' s' : 'not at the finish in ' + t.toFixed(0) + ' s'}, ${resc} rescues, the longest stand ${standMax.toFixed(2)} s, fastest ${(vmax * 3.6).toFixed(0)} km/h, falls ${o.falls}`;
  check(`time trial (${tag}): at the finish, no rescue, no stand-still, every number finite`, P.finished && !resc && standMax < 2 && !nan, say);
  if (M === RALLY) check(`time trial (${tag}): never off the road, never over the edge of the drop`, off < 0.5 && !o.falls, `the most off the road ${Math.max(0, off).toFixed(2)} m, falls ${o.falls}`);
  else check(`time trial (${tag}): the trailer on its kingpin (within 5 cm), torn off only over the edge of the drop`, !!P.tl && gapN * DT > 3 && gap < 0.05 && !tornBad, `gap ${(gap * 100).toFixed(2)} cm over ${(gapN * DT).toFixed(1)} s${torn ? ', torn off over the edge' : ''}`);
}

// 5. the medals: gold < silver < bronze, dry and wet, the rain slower; the tanker on the slow autopilot (def.aiVmax 11 m/s, def.dropCare) never
// over the edge, no faster than def.aiVmax (15 % over it at most: the autopilot's hold on its speed lags on the −17.6 % slope); ZNANO: its time x 1.02 the gold
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  check('medals: gold < silver < bronze, dry and wet, the rain slower', asc(M.cs) && asc(M.wet.cs) && M.wet.cs.every((v, k) => v > M.cs[k]), `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s`);
  for (const o of races.filter(x => x.M === CI)) {
    check(`the tanker on the autopilot (${o.rain ? 'rain' : 'dry'}) no faster than def.aiVmax (${def.aiVmax} m/s, +15 %) and never over the edge of the drop (def.dropCare)`,
      o.vmax < def.aiVmax * 1.15 && !o.falls, `fastest ${o.vmax.toFixed(1)} m/s, falls ${o.falls}`);
    const g = o.rain ? M.wet.cs[0] : M.cs[0];
    znano(`the gold (${o.rain ? 'rain' : 'dry'}) is the tanker's time on the autopilot x 1.02 (±3 s)`, o.fin && Math.abs(o.time * 1.02 - g) < 3, `gold ${g} s, autopilot ${o.time ? o.time.toFixed(1) : '-'} s x 1.02 = ${o.time ? (o.time * 1.02).toFixed(1) : '-'} s`);
  }
}

// 6. the road's own settings (#951): def.vehicle the TITAN CISTERNA (the player's whatever the chosen car, tests/lib/sim.js ownModel as game.js
// myM), on no other track; def.aiVmax caps the autopilot's speed profile; def.dropCare: slower in a bend over the drop than without it;
// def.wideLine: the line swings out in the tight bends; the rescue leaves the tanker standing (def.vehicle, Race.rescue)
{
  const own = ownModel(C, 'tapini'), other = C.TRACKS.filter(d => d.id !== 'tapini' && ownModel(C, d.id));
  check('def.vehicle: the tanker is the player\'s on Tapini, no other track has its own vehicle', !!own && own.id === 'cisterna' && !other.length, `${own ? own.id : '-'}; others: ${other.map(d => d.id).join(', ') || 'none'}`);
  const T0 = new C.Track(Object.assign({}, def, { aiVmax: 0, dropCare: 0, wideLine: false }));
  const lat = 9, v1 = T.speedProfile(lat, 7, 30), v0 = T0.speedProfile(lat, 7, 30);
  let vtop = 0, slower = 0, drop = 0, swing = 0;
  for (let i = T.startIdx; i < T.finishIdx; i++) { vtop = Math.max(vtop, v1[i]); swing = Math.max(swing, Math.abs(T.rl[i] - T0.rl[i])); }
  const T1 = new C.Track(Object.assign({}, def, { aiVmax: 0, wideLine: false })), v2 = T1.speedProfile(lat, 7, 30);
  for (let i = T.startIdx; i < T.finishIdx; i++) if (T.dropAt[0][i] || T.dropAt[1][i]) { drop++; if (v2[i] < v0[i] - 0.1) slower++; }
  check('def.aiVmax: the autopilot\'s speed profile no faster than 11 m/s (without it 30)', vtop <= def.aiVmax + 1e-6 && Math.max(...v0) > def.aiVmax + 1, `top ${vtop.toFixed(1)} m/s, without ${Math.max(...v0).toFixed(1)} m/s`);
  check('def.dropCare: slower in the bends over the drop than without it', slower > 0, `${slower} of ${drop} samples over the drop slower`);
  check('def.wideLine: the racing line swings out in the tight bends (over 0.1 m from the line without it: the road 4 m wide)', swing > 0.1, `at most ${swing.toFixed(2)} m`);
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: CI, assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true, rain: 0, damage: 2 }), P = r.player; r.start();
  for (let t = 0; t < 15; t += DT) { C.aiControl(P, r, DT); r.step(DT); }
  const v = P.speed; r.rescue(P); Math.random = orig;
  check('def.vehicle: the rescue leaves the tanker standing (not off at 8 m/s)', v > 3 && Math.hypot(P.vx, P.vz) < 0.01, `${v.toFixed(1)} m/s before, ${Math.hypot(P.vx, P.vz).toFixed(2)} m/s after`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks${known ? ` (${known} ZNANO: the medals, js/tracks/tapini.js)` : ''}`);
process.exitCode = bad ? 1 : 0;
