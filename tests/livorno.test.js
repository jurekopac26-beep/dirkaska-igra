// Livorno, Italija (track 'livorno', docs/proga-livorno.md): the old road course of 1922-1930 by Livorno on today's roads (OpenStreetMap,
// tools/proga-podatki.py, tools/livorno/build.py), no browser. The track: a closed circuit named after the place, one lap of 19.09 km, the
// heights from the sea at Ardenza up to the ridge at Castellaccio, the places in the order of the lap, the descriptive names with their English,
// the widths; then the game's Circuit race here: 100 cars from a flying start along the seafront (def.raceRivals 99, def.flyStart, as at Nürburg),
// the whole lap on the autopilot: no NaN, every car to the flag.
// The hills by the road (def.hills, tools/livorno-hribi.mjs): no rail there, a car drives into them without a knock; elsewhere the edge as it was.
//   node tests/livorno.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const d = C.TRACKS.find(t => t.id === 'livorno'), T = new C.Track(d), N = T.N;
const dOf = (label) => { const p = T.names.find(q => q.n === label); return p ? p.d : -1; };

// ---- 1. the track ----
check('track: a closed circuit named after the place (Livorno, Italija / Livorno, Italy), one lap, its own world, 100 cars from a flying start',
  d && d.name === 'Livorno, Italija' && d.en && d.en.name === 'Livorno, Italy' && !d.open && d.laps === 1 && d.theme === 'livorno' && d.raceRivals === 99 && d.flyStart === true && d.rivals === 20,
  d ? `${d.name} / ${d.en && d.en.name}, ${d.laps} lap, theme ${d.theme}, raceRivals ${d.raceRivals}` : 'no track');
check('track: the lap on today\'s roads 19.09 km within 0.5 % (the reports of the time said 22.5 km: docs/proga-livorno.md)', Math.abs(T.len / 19092 - 1) < 0.005,
  `${T.len.toFixed(1)} m (realKm ${d.realKm})`);
let crossings = 0; for (const c of T.cross || []) crossings++;
check('track: the centre line does not cross itself (no level crossing anywhere on the lap)', crossings === 0, `${crossings}`);
{
  let lo = 1e9, hi = -1e9, iHi = 0, g = 0;
  for (let i = 0; i < N; i++) { if (T.hy[i] < lo) lo = T.hy[i]; if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } g = Math.max(g, Math.abs(T.grade[i])); }
  const sHi = ((iHi * T.ds - T.startS) % T.len + T.len) % T.len;
  check('heights: from the sea at Ardenza (the start 2-6 m above it) up to the ridge at Castellaccio (280-295 m, 6.5-7.2 km into the lap) and back down, the grades at most 13 %',
    T.hy[T.startIdx] > 2 && T.hy[T.startIdx] < 6 && lo > 1 && lo < 4 && hi > 280 && hi < 295 && sHi > 6500 && sHi < 7200 && g < 0.13,
    `start ${T.hy[T.startIdx].toFixed(1)} m, lowest ${lo.toFixed(1)} m, ridge ${hi.toFixed(1)} m at ${sHi.toFixed(0)} m, steepest ${(g * 100).toFixed(1)} %`);
}
{
  const order = ['Terasa ob morju', 'Ardenza Terra', 'Montenero', 'Savolano', 'Castellaccio', 'Romito', 'Calafuria', 'Boccale', 'Antignano', 'Ardenza'], D = order.map(dOf);
  check('places in the order of the lap: the seafront terrace, Ardenza Terra, Montenero, Savolano, Castellaccio, Romito, Calafuria, Boccale, Antignano, Ardenza',
    D.every((v, k) => v >= 0 && (!k || v > D[k - 1])), order.map((p, k) => p + ' ' + Math.round(D[k])).join(', '));
  check('Romito on the coast after the descent: 11-12 km, Calafuria by its tower 13.5-14.5 km, Antignano after 16.5 km',
    dOf('Romito') > 11000 && dOf('Romito') < 12000 && dOf('Calafuria') > 13500 && dOf('Calafuria') < 14500 && dOf('Antignano') > 16500, `${Math.round(dOf('Romito'))}, ${Math.round(dOf('Calafuria'))}, ${Math.round(dOf('Antignano'))}`);
}
{
  // the HUD's names: the places as they are, the descriptive ones (Slovenian words) with their English in js/lang.js
  const PLACES = new Set(['Ardenza', 'Ardenza Terra', 'Montenero', 'Savolano', 'Castellaccio', 'Le Piagge', 'Pian della Pineta', 'Romito', 'Calafuria', 'Boccale', 'Miramare', 'Antignano']);
  const lang = require('./lib/lang-vir.js')(), miss = [];
  for (const p of T.names) if (!PLACES.has(p.n) && !lang.includes(`'${p.n}':`)) miss.push(p.n);
  check('names on the HUD: places, and plain descriptions with their English (js/lang.js); every one with the commentator\'s lines', !miss.length && T.names.every(p => p.say && p.say.length >= 2),
    miss.length ? 'no English: ' + miss.join(', ') : T.names.length + ' names');
}
{
  let wmin = 1e9, wmax = 0; for (let i = 0; i < N; i++) { wmin = Math.min(wmin, T.wAt(i)); wmax = Math.max(wmax, T.wAt(i)); }
  const at = (d0) => T.wAt(T.idx(T.startS + d0));
  check('widths: the real roads in proportion: the seafront 12 m, the coast road 10.8 m, Via di Montenero 10 m, the provincial road and the streets 9.2 m',
    Math.abs(wmin - 4.6) < 0.01 && Math.abs(wmax - 6) < 0.01 && Math.abs(at(18500) - 6) < 0.01 && Math.abs(at(14000) - 5.4) < 0.01 && Math.abs(at(2000) - 5) < 0.01 && Math.abs(at(9000) - 4.6) < 0.01,
    `${(2 * wmin).toFixed(1)}-${(2 * wmax).toFixed(1)} m`);
}
{
  // the flying column needs a long run to the line: the seafront straight from Antignano (no bend under 300 m radius from 1.3 km to 350 m before
  // the line; then the road bends round the cove by the terrace, 28 m at its tightest, and crosses the bridge over the Rio Ardenza to the line)
  let ok = true, kc = 0;
  for (let dd = -1300; dd < -350; dd += T.ds) if (Math.abs(T.k[T.idx(T.startS + dd)]) > 1 / 300) ok = false;
  for (let dd = -350; dd < 0; dd += T.ds) kc = Math.max(kc, Math.abs(T.k[T.idx(T.startS + dd)]));
  check('the start: on the seafront road at Ardenza Mare, the run to the line straight from 1.3 km to 350 m before it (the flying column lines up along the sea), then the bend round the cove (20-40 m radius)',
    ok && T.startIdx === 0 && 1 / kc > 20 && 1 / kc < 40, `the bend round the cove ${(1 / kc).toFixed(0)} m`);
}

// ---- 2. the Circuit race: 100 cars from a flying start, the whole lap ----
{
  const orig = Math.random, M = C.MODELS[4];
  try {
    Math.random = seeded(7);
    const r = new C.Race(T, { numAI: d.raceRivals, playerGrid: 99, laps: 1, tt: false, playerModel: M, playerNum: M.num || 1, assist: 2,
      phys: 'cs', seed: 11, difficulty: 1, flying: 3, chars: true, slip: true, flags: true, damage: 2 });
    r.start();
    const n0 = r.cars.length, fly = !!r.flyOn;
    let k = 0, t = 0, nan = false, resc = 0;
    const t0 = Date.now();
    for (; t < 1500 && !r.cars.every(c => c.finished); t += DT) {
      Math.random = seeded(5000 + (++k)); C.aiControl(r.player, r, DT); r.step(DT);
      for (const c of r.cars) if (!c.finished && (c.stuckT > 3 || c.wrongT > 3)) { r.rescue(c); resc++; }
      if (k % 600 === 0 && !r.cars.every(c => [c.x, c.z, c.y || 0, c.speed, c.dist].every(Number.isFinite))) { nan = true; break; }
    }
    const fin = r.cars.filter(c => c.finished).length, best = Math.min(...r.cars.map(c => c.finishTime || 1e9));
    check('the race: 100 cars from a flying start (no lights), the whole lap on the autopilot, no NaN, every car to the flag',
      n0 === 100 && fly && !nan && fin === 100,
      `${fin}/${n0} at the flag in ${t.toFixed(0)} s of race, the winner ${best.toFixed(1)} s (${(T.len / best * 3.6).toFixed(0)} km/h), ${resc} rescues, ${((Date.now() - t0) / 1000).toFixed(0)} s to run`);
  } finally { Math.random = orig; }
}

// ---- the hills (def.hills, tools/livorno-hribi.mjs; the user, 24. 12. 2026: »Tam kjer je hrib ni treba da je ograja saj avto zapelje v hrib«): the
// middle of each of the 7 driven into at 20 m/s and 20 degrees: past the edge line, no knock, no damage, never past the soft limit, back on the road; at
// 11255 m on the right, where the ground falls to the leg below, no hill: the rail's knock at the edge as it was ----
{
  const H = T.hill, runs = [];
  for (const si of [0, 1]) for (let i = 0, a = -1; i <= N; i++) { const on = i < N && H && H.on[si][i]; if (on && a < 0) a = i; if (!on && a >= 0) { runs.push([si, a, i - 1]); a = -1; } }
  const total = runs.reduce((a, r) => a + (r[2] - r[1]) * T.ds, 0);
  const drive = (i, si) => {
    const orig = Math.random; Math.random = seeded(7);
    try {
      const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true }), P = r.player, sd = si ? 1 : -1;
      const off = sd * ((si ? T.br : T.bl)[i] - 2.5), h = T.hd[i] + sd * 20 * Math.PI / 180, q2 = {};
      P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, {}); P.sPrev = P.dist = P.q.s; P.vx = Math.cos(h) * 20; P.vz = Math.sin(h) * 20; r.start();
      let past = -9, over = -9, wall = 0;
      for (let t = 0; t < 3 && !(past > 0.1 && Math.abs(P.q.d) < T.w); t += DT) {   // (up to its way back onto the road)
        P.inThr = 0.3; P.inBrk = P.inSteer = P.inHand = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0);
        const ch = Math.cos(P.h), sh = Math.sin(P.h);
        for (const [cx, cz] of P.corners) { const q = T.query(P.x + cx * ch - cz * sh, P.z + cx * sh + cz * ch, P.q.i, q2); if (Math.sign(q.d) !== sd) continue;
          const o = Math.abs(q.d) - (si ? q.br : q.bl), b = (q.a + 1) % N; past = Math.max(past, o); over = Math.max(over, o - (H.lim[si][q.a] + (H.lim[si][b] - H.lim[si][q.a]) * q.t)); }
      }
      return { past, over, wall, dmg: P.dmg || 0 };
    } finally { Math.random = orig; }
  };
  const all = runs.map(([si, a, b]) => Object.assign(drive((a + b) >> 1, si), { at: `${Math.round(a * T.ds)} m ${si ? 'right' : 'left'}` })), rail = H ? drive(T.idx(11255), 1) : {};
  check('hills: 7 by the road, ~450 m; driven into, a car goes past the edge line without a knock or damage and never past the soft limit',
    runs.length === 7 && total > 400 && total < 500 && all.every(x => x.past > 0.1 && x.over < 0.05 && x.wall === 0 && x.dmg === 0), `${total.toFixed(0)} m; ` + all.map(x => `${x.at}: ${x.past.toFixed(2)} m`).join(', '));
  check('hills: at 11255 m on the right, where the ground falls to the leg below, the rail stays at the edge line', rail.wall > 3 && rail.past < 0.05, `knock ${(rail.wall || 0).toFixed(1)} m/s, ${(rail.past || 0).toFixed(2)} m past`);
}

// ---- the surroundings from OpenStreetMap (tools/livorno/okolica.py, js/world-livorno-okolica.js): real outlines of the houses by the road, paths
// of a known class and width, streams, the coast, two graveyards and the footbridge; all of it near the road; the script loaded after the world ----
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-livorno-okolica.js'), 'utf8');
  const D = new Function(src.slice(src.indexOf('// ---- DATA'), src.indexOf('// ---- END DATA')) + 'return { OBRIS, POTI, POTOKI, OBALA, GROB, BRV, STREHE };')();
  const off = (x, z) => { const i = T.nearestIdx(x, z); return Math.hypot(T.px[i] - x, T.pz[i] - z); };
  const lenOf = (W, q0) => { let l = 0; for (let q = q0; q + 3 < W.length; q += 2) l += Math.hypot(W[q + 2] - W[q], W[q + 3] - W[q + 1]); return l; };
  // the nearest point of each line to the road (a building or a stream may run on away from it)
  const closest = (W, q0) => { let b = 1e9; for (let q = q0; q + 1 < W.length; q += 2) b = Math.min(b, off(W[q], W[q + 1])); return b; };
  const len = D.POTI.reduce((a, W) => a + lenOf(W, 2), 0), farP = Math.max(...D.POTI.map(W => closest(W, 2))), farO = Math.max(...D.OBRIS.map(W => closest(W, 1)));
  const idx = D.OBRIS.map(W => W[0]);
  check('surroundings: outlines of over 150 houses (each building once, 3 corners or more), over 6 km of paths of known classes and widths, streams, coast, two graveyards, the footbridge, all by the road',
    D.OBRIS.length > 150 && new Set(idx).size === idx.length && D.OBRIS.every(W => W.length % 2 === 1 && W.length >= 7) && len > 6000 &&
    D.POTI.every(W => W.length % 2 === 0 && W.length >= 6 && W[0] >= 0 && W[0] <= 4 && W[1] >= 0.6 && W[1] <= 6) && D.POTOKI.length > 20 && D.OBALA.length > 40 &&
    D.GROB.length === 2 && D.BRV.length === 1 && closest(D.BRV[0], 0) < 12 && farP < 90 && farO < 120,
    `${D.OBRIS.length} outlines (nearest corner up to ${farO.toFixed(0)} m away), ${D.POTI.length} paths ${(len / 1000).toFixed(1)} km (up to ${farP.toFixed(0)} m), ${D.POTOKI.length} streams, ${D.OBALA.length} pieces of coast, ${D.GROB.length} graveyards, footbridge ${closest(D.BRV[0], 0).toFixed(1)} m from the centre line`);
  // the tiled roofs over the outlines: the slopes seen from above cover the whole outline once and end in ridges, not in a level top
  const W = { api: {} }; new Function('World', src)(W);
  const ar = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; a += P[i][0] * q[1] - q[0] * P[i][1]; } return a / 2; };
  let worst = 0, flat = 0, wH = 0;
  for (const s of W.ext.livornoOkolica.strehe()) {
    let sum = 0; for (const [P, N] of s.R) for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; sum += Math.abs(ar([P[i], P[j], N[j], N[i]])); }
    for (const [Q] of s.V) { const a = Math.abs(ar(Q)); sum += a; if (a / s.area > flat) { flat = a / s.area; wH = s.hisa; } }
    worst = Math.max(worst, Math.abs(sum - s.area) / s.area);
  }
  check('roofs: the slopes cover every outline (to 3 %) and meet in ridges (no level piece over an eighth of a roof)', worst < 0.03 && flat < 0.125, `off by up to ${(worst * 100).toFixed(1)} %, largest level piece ${(flat * 100).toFixed(1)} % (building ${wH})`);
  // the roofs' shapes and the bridges' pavements as OpenStreetMap has them
  const vir = fs.readFileSync(path.join(__dirname, '..', 'js', 'data', 'livorno.js'), 'utf8');
  const nB = JSON.parse(vir.match(/"bld":(\[\[.*?\]\])/)[1]).length, SH = D.STREHE, vseh = SH.flat();
  check('roofs: OSM\'s shapes (gabled, hipped, flat) for over 200 houses, each house once and in the track\'s list',
    SH.length === 3 && vseh.length > 200 && new Set(vseh).size === vseh.length && vseh.every(k => Number.isInteger(k) && k >= 0 && k < nB), `${SH.map(l => l.length).join(' + ')} of ${nB}`);
  const svet = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-livorno.js'), 'utf8'), MOST = new Function('return ' + svet.match(/const LV_MOST = (\[\[.*?\]\]);/)[1])(), BR = JSON.parse(vir.match(/"bridges":(\[\[.*?\]\])/)[1]);
  check('bridges: every pavement (LV_MOST) lies on one of the lap\'s bridges, 4 m past its ends at most',
    MOST.length === 6 && MOST.every(([a, b, sd]) => b > a && Math.abs(sd) === 1 && BR.some(([p, q]) => a >= p - 4 && b <= q + 4)), MOST.map(m => m.join(' ')).join(', '));
  // a parapet's foot in the deck: World's aoWorld shades the foot of a wall at most 0.45 m under the ground; on that very limit every other piece was left out
  const noga = +(svet.match(/PtF\(f, o, k === 1 \? -0\.5 : (-[\d.]+)\)/) || [])[1], meja = +(fs.readFileSync(path.join(__dirname, '..', 'js', 'world.js'), 'utf8').match(/y0 - g0 < (-[\d.]+)\) return;/) || [])[1];
  check('bridges: the parapet\'s foot is clear of the limit of the shade at a wall\'s foot (no dark squares along it)', noga < 0 && noga > meja + 0.03, `${noga} m, limit ${meja} m`);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), iW = html.indexOf('js/world-livorno.js'), iO = html.indexOf('js/world-livorno-okolica.js');
  check('surroundings: the script comes after js/world-livorno.js in index.html', iW > 0 && iO > iW, `${iW} < ${iO}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
