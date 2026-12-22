// Spa, Belgija: the real circuit in the Ardennes at full scale (7.004 km, clockwise, 2 laps against 21 rivals; docs/proge/spa.md).
// The layout at its real length; the 14 corner names round the lap in their order, each turning its way; the 19 numbered turns; the heights
// from the Walloon LiDAR model (La Source ~423 m, down to Eau Rouge ~390 m, up Raidillon at up to ~16 %, Malmedy ~469 m the highest, the
// long right ~367 m the lowest: 102 m); the two DRS zones (the Kemmel straight, the pit straight); the HUD's signs (the Bus Stop chicane,
// Eau Rouge); the pits on the right of the pit straight and the support pits' wall 1.5 m past the road down to Eau Rouge; the gravel on the
// outside of Raidillon, Les Combes, Bruxelles, Pouhon, the long right and Blanchimont (its barrier 12 m further out), the asphalt run-offs
// elsewhere; the Eau Rouge brook under the road twice; the scenery data; a whole race on the autopilot (21 AI + the player), in the dry and
// in the rain: every car to the finish, nobody off the road, nobody standing.
//   node tests/spa.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'spa'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };
const turnAB = (a, b) => { let x = 0; for (let d = a; d <= b; d += T.ds) x += T.k[T.idx(T.startS + d)] * T.ds; return -x * 180 / Math.PI; };   // degrees, + left (Track.k > 0: a right-hander)
const alt = (i) => T.hy[i] + 350;   // (SPA_H: decimetres above 350 m a.s.l.)

// 1. the track: its name (a place and its country), a closed circuit of 2 laps, 7.004 km within 1 %, clockwise, not a test track nor one
// waiting for a choice, the road 13 m wide
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: negative = clockwise)
  check('track: "Spa, Belgija" (English "Spa, Belgium"), a closed circuit, 2 laps, 7.004 km within 1 %, clockwise, the road 13 m wide, not a test track',
    def.name === 'Spa, Belgija' && def.en.name === 'Spa, Belgium' && !T.open && def.laps === 2 && def.realKm === 7.004 && Math.abs(T.len / 7004 - 1) < 0.01 && area < 0 && T.w === 6.5 && !def.test && !def.pending,
    `${T.len.toFixed(1)} m (${((T.len / 7004 - 1) * 100).toFixed(2)} %), area ${Math.round(area / 2)} m²`);
}

// 2. the corners: the 14 names in their order round the lap from the start line, each on the road, the commentator's lines for each; each
// turning its way within 50 m of its sign (+1 left, -1 right) by at least the given angle; the 19 numbered turns (def.turns) on the road, in
// their order
{
  const order = ['La Source', 'Eau Rouge', 'Raidillon', 'Kemmel', 'Les Combes', 'Malmedy', 'Bruxelles', 'Kratki levi', 'Pouhon', 'Fagnes', 'Campus', 'Dolgi desni', 'Blanchimont', 'Bus Stop'];
  const want = { 'La Source': [-1, 120], 'Les Combes': [-1, 45], 'Malmedy': [-1, 45], 'Bruxelles': [-1, 45], 'Kratki levi': [1, 40], 'Pouhon': [1, 30], 'Campus': [-1, 45], 'Dolgi desni': [-1, 25], 'Bus Stop': [-1, 70] };
  const nm14 = def.names.filter(Array.isArray), at = nm14.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turnAB(q.d - 50, q.d + 50) }; });
  check('corners: the 14 names in their order round the lap (La Source ... Bus Stop), each on the road, two or more commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && nm14.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  // the five places by the road the commentator names but the HUD does not show ({ n, d, hud: false, say }): each between its two corners and by
  // what it names: the support pits' and the main pit buildings (bld kind 3), the grandstands (kind 2) within 60 m of the road there, the forest
  // (def.lc class 1, run-length coded as World reads it) within 30 m of the road's edge on both sides
  const by = { 'Boksi ob spustu': ['La Source', 'Eau Rouge', 3], 'Tribune nad Raidillonom': ['Raidillon', 'Kemmel', 2], 'Gozd ob Kemmlu': ['Kemmel', 'Les Combes', 'forest'],
    'Gozd pred Pouhonom': ['Kratki levi', 'Pouhon', 'forest'], 'Boksi': ['Bus Stop', null, 3] };
  const L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', lc = [];
  for (let p = 0; p < L.rle.length;) { const v = A64.indexOf(L.rle[p++]); let m = (v & 15) + 1; if ((v & 15) === 15) { let e; do { e = A64.indexOf(L.rle[p++]); m += e; } while (e === 63); } while (m--) lc.push(v >> 4); }
  const wood = (i, off) => lc[Math.floor((T.pz[i] + T.nz[i] * off - L.z0) / L.cell) * L.nx + Math.floor((T.px[i] + T.nx[i] * off - L.x0) / L.cell)] === 1;
  const said = T.names.filter(q => !q.hud), dOf = (nm) => at.find(c => c.nm === nm).d;
  const pl = said.map(q => { const [a, b, what] = by[q.n] || [], i = T.idx(T.startS + q.d);
    const ok = what === 'forest' ? [-1, 1].every(sd => [5, 10, 15, 20, 25, 30].some(o => wood(i, sd * (T.w + o)))) : def.bld.some(h => h[6] === what && Math.hypot(h[0] - T.px[i], h[1] - T.pz[i]) < 60);
    return { n: q.n, d: q.d, ok, in: !!a && q.d > dOf(a) && q.d < (b ? dOf(b) : T.len), say: !!q.say && q.say.length >= 2 }; });
  check('by the road: the 5 places said only (hud false), in order, each between its corners and by its pits, grandstands or forest, two or more lines for each; nothing else in the list',
    lc.length === L.nx * L.nz && pl.map(q => q.n).join('|') === Object.keys(by).join('|') && pl.every(q => q.ok && q.in && q.say) && def.names.length === 19 && T.names.length === 19,
    pl.map(q => `${q.n} ${Math.round(q.d)} m${q.ok && q.in && q.say ? '' : ' (!)'}`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way: right at La Source, Les Combes, Malmedy, Bruxelles, Campus, the long right and the Bus Stop; left at the short left and Pouhon',
    cs.length === 9 && cs.every(c => Math.sign(c.deg) === want[c.nm][0] && Math.abs(c.deg) >= want[c.nm][1]), cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  const tq = def.turns.map(([x, z]) => near(x, z));
  check('turns: the 19 numbered apexes (def.turns) each on the road, in their order round the lap, La Source the first, the Bus Stop the last two',
    tq.length === 19 && tq.every((q, k) => q.off < 6 && (k === 0 || q.d > tq[k - 1].d)) && Math.abs(tq[0].d - at[0].d) < 60 && Math.abs(tq[18].d - at[13].d) < 100,
    tq.map(q => Math.round(q.d)).join(' '));
}

// 3. the heights (the Walloon LiDAR model): La Source ~423 m, the bottom of Eau Rouge ~390 m, Malmedy the highest (~469 m), the long right
// the lowest (~367 m), 100-105 m between them; the steepest grade (13-17 %) up Raidillon, between Eau Rouge and the Kemmel straight
{
  let lo = 1e9, hi = -1e9, iLo = 0, iHi = 0, g = 0, iG = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) { lo = T.hy[i]; iLo = i; } if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } if (T.grade[i] > g) { g = T.grade[i]; iG = i; } }
  const sign = (nm) => { const c = def.names.find(q => q[0] === nm); return near(c[1], c[2]); };
  const ls = sign('La Source'), er = sign('Eau Rouge'), ma = sign('Malmedy'), dd = sign('Dolgi desni'), ke = sign('Kemmel'), dG = dS(iG * T.ds);
  let erLo = 1e9; for (let d = er.d - 60; d <= er.d + 60; d += T.ds) erLo = Math.min(erLo, alt(T.idx(T.startS + d)));
  check('heights: La Source ~423 m, the bottom of Eau Rouge ~390 m, the highest at Malmedy (~469 m), the lowest at the long right (~367 m), 100-105 m between them',
    Math.abs(alt(ls.i) - 423) < 3 && Math.abs(erLo - 390) < 3 && Math.abs(dS(iHi * T.ds) - ma.d) < 80 && Math.abs(alt(iHi) - 469) < 3 && Math.abs(dS(iLo * T.ds) - dd.d) < 80 && Math.abs(alt(iLo) - 367) < 3 && hi - lo > 100 && hi - lo < 105,
    `La Source ${alt(ls.i).toFixed(1)} m, Eau Rouge ${erLo.toFixed(1)} m, highest ${alt(iHi).toFixed(1)} m at ${Math.round(dS(iHi * T.ds))} m, lowest ${alt(iLo).toFixed(1)} m at ${Math.round(dS(iLo * T.ds))} m`);
  check('heights: the steepest climb (13-17 %) up Raidillon, between Eau Rouge and the Kemmel straight', g > 0.13 && g < 0.17 && dG > er.d && dG < ke.d, `${(g * 100).toFixed(1)} % at ${Math.round(dG)} m`);
}

// 4. the two DRS zones of the official layout (Track.drs): the Kemmel straight (detection at Eau Rouge, open from 200 m after Raidillon,
// Turn 4, to 60 m before Les Combes) and the pit straight (detection 160 m before Turn 19, open from 80 m after the Bus Stop to 60 m before
// La Source); the HUD's signs: the Bus Stop chicane round Turns 18-19, the fast bend of Eau Rouge
{
  const td = def.turns.map(([x, z]) => near(x, z).d), Z = T.drs || [], er = near(def.names[1][1], def.names[1][2]).d;
  const a = Z[0] || {}, b = Z[1] || {}, eq = (x, y) => Math.abs(dS(x) - dS(y)) < 3 || Math.abs(Math.abs(dS(x) - dS(y)) - T.len) < 3;
  check('DRS: two zones, the Kemmel straight (detected at Eau Rouge, open 200 m after Turn 4 to 60 m before Turn 5) and the pit straight (detected 160 m before Turn 19, open 80 m after it to 60 m before Turn 1)',
    Z.length === 2 && eq(a.det, td[3] - 250) && Math.abs(a.det - er) < 30 && eq(a.act, td[3] + 200) && eq(a.end, td[4] - 60) && eq(b.det, td[18] - 160) && eq(b.act, td[18] + 80) && eq(b.end, td[0] - 60),
    Z.map(z => `${Math.round(z.det)}/${Math.round(z.act)}-${Math.round(z.end)} m`).join(', '));
  const hs = def.hudSigns || [], bus = hs.find(h => h[2] === 'chicane'), bend = hs.find(h => h[2] === 'bend');
  check('HUD: the Bus Stop chicane round Turns 18-19, the bend sign at Eau Rouge', hs.length === 2 && bus && bus[0] < td[17] && bus[1] > td[18] && bend && bend[0] < er + 60 && bend[1] > er,
    hs.map(h => `${h[2]} ${h[0]}-${h[1]} m`).join(', '));
}

// 5. the pits and the barriers: the lane on the right of the pit straight from before the start line to after it, the player's box in the
// row; the support pits' wall 1.5 m past the road's right edge on the way down to Eau Rouge (360-860 m), nowhere else nearer than 3.5 m;
// the barrier at Blanchimont 12 m further out on the right (for its gravel)
{
  const P = def.pit, p0 = T.pitAt(T.startS);
  check('pits: the lane on the right of the pit straight, from before the start line to after it, the player\'s box in the row of boxes',
    !!p0 && p0.t > 0.99 && P[0] > 0 && P[1] < -200 && P[2] > 150 && P[3] >= def.pitRow[0] && P[3] <= def.pitRow[1] && def.pitRow[0] > P[1] && def.pitRow[1] < P[2],
    `lane ${P[1]} .. ${P[2]} m, ${P[0]} m to the right, boxes ${def.pitRow.join(' .. ')} m, the player's at ${P[3]} m`);
  let wall = 1e9, other = 1e9, oAt = 0; for (let i = 0; i < T.N; i++) { const d = dS(i * T.ds), r = T.br[i] - T.w, l = T.bl[i] - T.w;
    if (d > 380 && d < 840) wall = Math.max(wall === 1e9 ? 0 : wall, r); else if (d < 330 || d > 890) { if (r < other) { other = r; oAt = d; } } if (l < other) { other = l; oAt = d; } }
  const bl = T.br[T.idx(T.startS + 5700)] - T.w, bl0 = T.br[T.idx(T.startS + 5550)] - T.w;
  check('barriers: the support pits\' wall 1.5 m past the right edge down to Eau Rouge, nowhere else nearer than 3.5 m; at Blanchimont the right barrier ~12 m further out',
    Math.abs(wall - 1.5) < 0.1 && other >= 3.5 && bl - bl0 > 10, `the wall ${wall.toFixed(2)} m, elsewhere nearest ${other.toFixed(1)} m (at ${Math.round(oAt)} m), Blanchimont ${bl.toFixed(1)} m (before it ${bl0.toFixed(1)} m)`);
}

// 6. the run-offs (Track.surface): gravel (3) from the kerb out on the outside of Raidillon, Les Combes (both ways), Bruxelles, Pouhon, the
// long right and Blanchimont, each strip on the outside of its bend (side -1: left of the road, +1: right); past the gravel and elsewhere where the barriers stand far out, asphalt
// (runoffTarmac: 4); the road itself asphalt (0)
{
  const sf = (i, off) => { const x = T.px[i] + T.nx[i] * off, z = T.pz[i] + T.nz[i] * off; return T.surface(T.query(x, z, i, {})); };
  const res = def.gravelStrips.map(([a, b, sd, w]) => { const i = T.idx(T.startS + (a + b) / 2), deg = turnAB(a, b); return { a, deg, out: sd === Math.sign(deg), g: sf(i, sd * (T.w + 1.5 + w / 2)), road: sf(i, 0) }; });
  check('gravel: 7 strips, each on the outside of its bend, gravel from the kerb out, the road asphalt',
    res.length === 7 && res.every(r => r.out && r.g === 3 && r.road === 0), res.map(r => `${r.a} m ${r.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(r.deg))}° ${r.g}`).join(', '));
  const tar = def.gravelStrips.filter(([a, , sd]) => a < 5600).map(([a, b, sd, w]) => sf(T.idx(T.startS + (a + b) / 2), sd * (T.w + 1.5 + w + 2)));
  check('run-offs: past the gravel the asphalt run-off (runoffTarmac)', def.runoffTarmac && tar.every(s => s === 4), tar.join(' '));
}

// 7. the Eau Rouge brook (def.brook, OSM): under the road twice, at the bottom of Eau Rouge and at the long right, nowhere else
{
  const er = near(def.names[1][1], def.names[1][2]).d, dd = near(def.names[11][1], def.names[11][2]).d, cr = [];
  const B = def.brook; for (let k = 0; k + 1 < B.length; k++) for (let s = 0; s <= 1; s += 0.1) {
    const x = B[k][0] + (B[k + 1][0] - B[k][0]) * s, z = B[k][1] + (B[k + 1][1] - B[k][1]) * s, q = near(x, z);
    if (q.off < 3 && !cr.some(d => Math.abs(d - q.d) < 50)) cr.push(q.d);
  }
  check('brook: under the road twice, at the bottom of Eau Rouge and at the long right', cr.length === 2 && cr.some(d => Math.abs(d - er) < 60) && cr.some(d => Math.abs(d - dd) < 60),
    `${cr.map(d => Math.round(d) + ' m').join(', ')} (Eau Rouge ${Math.round(er)} m, the long right ${Math.round(dd)} m)`);
}

// 8. the scenery data: terrain and land cover 200 m and more round the whole track, the terrain's bytes one a node; the grandstands, the pit
// buildings and the houses (OSM footprints); the marshal posts (P1 ... P19 and more)
{
  const inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 200 || T.px[i] > x1 - 200 || T.pz[i] < g.z0 + 200 || T.pz[i] > z1 - 200) return false; return true; };
  const kind = (k) => def.bld.filter(b => b[6] === k).length;
  check('scenery: terrain and land cover 200 m and more round the track (one terrain byte a node), grandstands, pit buildings and houses, 19 and more marshal posts',
    inGrid(def.dem) && inGrid(def.lc) && Buffer.from(def.dem.b64, 'base64').length === def.dem.nx * def.dem.nz && kind(2) >= 6 && kind(3) >= 2 && kind(0) >= 20 && def.posts.length >= 19,
    `dem ${def.dem.nx}x${def.dem.nz}, lc ${def.lc.nx}x${def.lc.nz}, ${kind(2)} grandstands, ${kind(3)} pit buildings, ${kind(0)} houses, ${def.posts.length} posts`);
}

// 9. a whole race: 21 AI and the player on the autopilot, 2 laps, every car to the finish without a rescue; no car off the road (its centre
// more than 2 m past the asphalt's edge), no car standing (under 1 m/s for 3 s after the start, or stuck); in the rain all to the finish too,
// 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 21, playerGrid: 22, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player, q = {}, stand = new Map(); let t = 0, k = 0, resc = 0, offMax = 0, offN = 0, standMax = 0, stuckMax = 0;
    while (t < 900 && r.cars.some(c => !c.finished)) {
      Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT;
      if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
      if (k % 6) continue;   // (every 6th step: 20 times a second)
      for (const c of r.cars) { if (c.finished) continue;
        const e = Math.abs(T.query(c.x, c.z, c.q.i, q).d) - T.w; offMax = Math.max(offMax, e); if (e > 2) offN++;
        const s = c.speed < 1 && t > 15 ? (stand.get(c) || 0) + 6 * DT : 0; stand.set(c, s); standMax = Math.max(standMax, s); stuckMax = Math.max(stuckMax, c.stuckT || 0); }
    }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, last: fin.length && fin[fin.length - 1].finishTime, resc, offMax, offN, standMax, stuckMax };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1), txt = (o) => `${o.fin}/${o.cars}, winner ${o.win && o.win.toFixed(1)} s, last ${o.last && o.last.toFixed(1)} s, ${o.resc} rescues, furthest off ${o.offMax.toFixed(2)} m, `
    + `${o.offN} samples off, longest stand ${o.standMax.toFixed(1)} s, stuck ${o.stuckMax.toFixed(1)} s`;
  check('race: 22 cars, 2 laps, all to the finish, no rescue, the winner in 4-7 min', d.fin === 22 && d.cars === 22 && !d.resc && d.win > 240 && d.win < 420, txt(d));
  check('race: nobody off the road (2 m past the asphalt), nobody standing or stuck', !d.offN && d.standMax < 3 && d.stuckMax < 3, txt(d));
  check('race in the rain: all to the finish, no rescue, nobody off the road or standing, the winner 10-25 % slower',
    w.fin === 22 && !w.resc && !w.offN && w.standMax < 3 && w.stuckMax < 3 && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${txt(w)} (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
