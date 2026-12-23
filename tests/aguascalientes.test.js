// Aguascalientes, Mehika: the oval on the high plain south of the city of Aguascalientes (1.34 km, counter-clockwise; docs/proge/aguascalientes.md).
// The layout at its real length, counter-clockwise; its places by plain descriptions in their order round the lap, the four lefts each turning
// left (Turn 4, the end of the oval before the dogleg front stretch, the tightest); the heights (a plain at 1860 m: under 3 m from the lowest
// to the highest, the front stretch level); the pits on the left of the front stretch (the infield); the walls as in the photographs all round;
// the scenery data (terrain, land cover, the hills on the horizon, the track's own stands and towers, the service roads, the halls of the industrial estates; no
// names of the circuit or the airport); a whole AI race in the dry and in the rain.
//   node tests/aguascalientes.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'aguascalientes'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };

// 1. the track: its name (a place and its country), a closed circuit of 5 laps, 1.34 km within 3 % (realKm 1.41: the outer line), counter-clockwise,
// not a test track nor one waiting for a choice; at least 240 degrees of turning a kilometre (an oval: the game's smoothed line about 270)
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: positive = counter-clockwise)
  let turn = 0; for (let i = 0; i < T.N; i++) turn += Math.abs(T.k[i]) * T.ds;
  const perKm = turn * 180 / Math.PI / (T.len / 1000);
  check('track: "Aguascalientes, Mehika" (English "Aguascalientes, Mexico"), a closed circuit, 5 laps, 1.34 km within 3 %, counter-clockwise, not a test track, at least 240 °/km of turning',
    def.name === 'Aguascalientes, Mehika' && def.en.name === 'Aguascalientes, Mexico' && !T.open && def.laps === 5 && Math.abs(T.len / 1340 - 1) < 0.03 && def.realKm === 1.41 && area > 0 && !def.test && !def.pending && perKm > 240,
    `${T.len.toFixed(1)} m (${((T.len / 1340 - 1) * 100).toFixed(1)} %), area ${Math.round(area / 2)} m², ${Math.round(perKm)} °/km`);
}
// 2. the places by plain descriptions (no names of people, firms or the circuit), in their order round the lap from the start line, the
// four lefts each turning left by at least 55 ° within 80 m of its place; the tightest radius on the centre line (Turn 4) a left, no bend
// under 50 m; the legs of the oval far apart; the 4 apexes (the number boards) in their order
{
  const order = ['Glavna tribuna', 'Izhod iz boksov', 'Prvi levi', 'Drugi levi', 'Notranja proga', 'Zadnja ravnina', 'Predor', 'Tretji levi', 'Četrti levi', 'Vhod v bokse', 'Lomljena ravnina', 'Most nad progo'], lefts = ['Prvi levi', 'Drugi levi', 'Tretji levi', 'Četrti levi'];
  const turn = (s) => { let a = 0; for (let d = -80; d <= 80; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('places: the 12 named places in their order round the lap (the main grandstand, the pit exit ... the gantry bridge), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => lefts.includes(c.nm)), bs = at.find(c => c.nm === 'Zadnja ravnina');
  check('places: the four turns each turn left by 55 ° or more, the back straight straight (under 10 °)', cs.length === 4 && cs.every(c => c.deg >= 55) && Math.abs(bs.deg) < 10,
    cs.map(c => `${c.nm} L ${Math.round(c.deg)}°`).join(', ') + `, back straight ${Math.round(bs.deg)}°`);
  let kmax = 0, ik = 0; for (let i = 0; i < T.N; i++) if (Math.abs(T.k[i]) > kmax) { kmax = Math.abs(T.k[i]); ik = i; }
  const t4 = near(...def.turns[3]).d, dk = dS(ik * T.ds);
  let legs = 1e9; for (let i = 0; i < T.N; i += 2) for (let j = i + 40; j < T.N; j += 2) { const a = Math.abs(i - j) * T.ds; if (Math.min(a, T.len - a) < 250) continue; legs = Math.min(legs, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  check('track: the tightest bend Turn 4 (a left), no bend under a 50 m radius; the legs of the oval at least 100 m apart',
    1 / kmax >= 50 && Math.abs(dk - t4) < 40 && T.k[ik] < 0 && legs >= 100, `tightest radius ${(1 / kmax).toFixed(1)} m at ${Math.round(dk)} m (Turn 4 at ${Math.round(t4)} m), nearest legs ${legs.toFixed(1)} m`);
  check('track: the 4 turns\' apexes (def.turns: the boards and the marshals by them) each on the road, in their order round the lap',
    def.turns.length === 4 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)));
}
// 3. the heights: a plain about 1860 m above the sea, under 3 m from the lowest to the highest, nowhere steeper than 1.5 %; the front
// stretch level (the pits and the grandstand beside it: under 1 % from 230 m before the start line to 170 m after it)
{
  let lo = 1e9, hi = -1e9, g = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  let gm = 0; for (let d = -230; d <= 170; d += T.ds) gm = Math.max(gm, Math.abs(T.grade[T.idx(T.startS + d)]));
  check('heights: the circuit 1850-1870 m above the sea, under 3 m from the lowest to the highest, nowhere steeper than 1.5 %, the front stretch under 1 %',
    def.far.base > 1850 && def.far.base < 1870 && hi - lo < 3 && g <= 0.0151 && gm < 0.01, `${def.far.base} m a.s.l., ${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %, the front stretch ${(gm * 100).toFixed(2)} %`);
}
// 4. the pits: the lane on the left of the front stretch (the infield) from Turn 4's exit to before Turn 1, past the start line, the stretch no
// tighter than a 120 m radius along the boxes (the dogleg), the 13 crews' boxes in the lane, the pit wall on the left along it; the run-offs:
// the barriers as in the photographs (the user's exception to the run-off rule, docs/odlocitve.md): outside the concrete wall at the asphalt's
// edge (under 1 m) all round, inside the low wall 2.5 m or more past it, a barrier on both sides everywhere: no car leaves the circuit
{
  const P = def.pit, p0 = T.pitAt(T.startS); let kmax = 0; for (let d = def.pitRow[0]; d <= def.pitRow[1]; d += T.ds) kmax = Math.max(kmax, Math.abs(T.k[T.idx(T.startS + d)]));
  const nBox = Math.round((def.pitRow[1] - def.pitRow[0]) / 10) + 1;
  check('pits: the lane on the left of the front stretch past the start line, no tighter than a 120 m radius along the boxes, 13 boxes in the lane (the player\'s among them), the pit wall on the left along it',
    !!p0 && p0.t > 0.99 && p0.sd === -1 && P[0] < 0 && P[1] < -200 && P[2] > 150 && 1 / kmax > 120 && nBox === 13 && def.pitRow[0] > P[1] + 60 && def.pitRow[1] < P[2] - 30
      && P[3] > def.pitRow[0] - 100 && P[3] < def.pitRow[1] + 10 && def.walls.some(w => w[0] <= P[1] && w[1] >= P[2] && w[2] === -1),
    `lane ${P[1]} .. ${P[2]} m, ${-P[0]} m to the left, tightest radius along the boxes ${(1 / kmax).toFixed(0)} m, ${nBox} boxes`);
  let outMax = 0, outMin = 1e9, inMin = 1e9; for (let i = 0; i < T.N; i++) { const o = T.br[i] - T.w, n = T.bl[i] - T.w; outMax = Math.max(outMax, o); outMin = Math.min(outMin, o); inMin = Math.min(inMin, n); }
  const walled = def.walls.filter(w => w[2] === 1).reduce((a, w) => a + w[1] - w[0], 0) >= T.len - 1 && def.walls.filter(w => w[2] === -1).reduce((a, w) => a + w[1] - w[0], 0) >= T.len - 1;
  check('run-offs: the outer wall at the asphalt\'s edge (0.2-1 m) all round, the inner wall 2.5 m or more past it, walls on both sides all round',
    outMin >= 0.2 && outMax <= 1 && inMin >= 2.4 && walled, `outside ${outMin.toFixed(1)}-${outMax.toFixed(1)} m, inside from ${inMin.toFixed(1)} m, ${walled ? '' : 'not '}walled all round`);
}
// 5. the scenery data (tools/aguascalientes/build.py): terrain and land cover round the track, the hills on the horizon (heights above the
// circuit's plain, not saturated), the stands and towers (the track's own models, not the shared grandstands), the service roads (OSM);
// the facts and the commentator: the altitude of the plateau (def.alt: a lap, the same at both ends; Core's altAt the road's own rise and
// fall round it, 1855-1860 m), the oval's own welcome and start (def.comm: intro, introOne, go; game.js ownLine), with the shared
// placeholders only
{
  const alts = []; for (let s = 0; s < T.len; s += 10) alts.push(T.altAt(T.hy[T.idx(s)]));
  const C = def.comm || {}, keys = ['intro', 'introOne', 'go'], ph = (L) => L.every(l => (l.match(/\{\w+\}/g) || []).every(p => ['{track}', '{laps}', '{cars}', '{grid}'].includes(p)));
  check('facts: def.alt 1850-1870 m at both ends, the altitude round the lap 1855-1860 m; the commentator\'s own intro, introOne and go lines (2 or more each, shared placeholders)',
    def.alt && def.alt[0] === def.alt[1] && def.alt[0] > 1850 && def.alt[0] < 1870 && Math.min(...alts) > 1855 && Math.max(...alts) < 1860.5 && keys.every(k => Array.isArray(C[k]) && C[k].length >= 2 && ph(C[k])),
    `alt ${def.alt}, ${Math.min(...alts).toFixed(1)}-${Math.max(...alts).toFixed(1)} m`);
}

// the weather and the sounds by the road: a dry high plain (def.rainP 0.1-0.2: ~55 days a year with rain, nearly all in the summer), and
// js/sfx-okolje.js's place for it (GEO has not the oval: its latitude and altitude, else 45 deg and 300 m: a temperate lowland's wind and birds)
{
  const ok = fs.readFileSync(path.join(__dirname, '..', 'js', 'sfx-okolje.js'), 'utf8'), m = ok.match(/aguascalientes: \[([\d.-]+), (\d+)\]/);
  check('weather and sound: def.rainP 0.1-0.2, the sounds\' place at 21-22.5 deg north and 1850-1860 m', def.rainP >= 0.1 && def.rainP <= 0.2 && !!m && +m[1] > 21 && +m[1] < 22.5 && +m[2] >= 1850 && +m[2] <= 1860,
    `rainP ${def.rainP}, place ${m ? m[1] + ', ' + m[2] : 'none'}`);
}

// the clouds' shadow on the ground (def.cloudTh 0.16: a high plain's thin cloud, ~44 % cover through the year, NASA POWER 1991-2020), and the
// engine's slap off the grandstands (js/sfx.js STAND_ECHO: the main stand and the bleacher by js/world-aguascalientes.js AG_STAND, AG_BLE)
{
  const sf = fs.readFileSync(path.join(__dirname, '..', 'js', 'sfx.js'), 'utf8'), ag = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-aguascalientes.js'), 'utf8');
  const e = sf.match(/aguascalientes: \[\[(\d+), (\d+), [\d.]+\], \[(\d+), (\d+), [\d.]+\]\]/), b = ag.match(/AG_BLE = \{[^}]*s: \[(\d+), (\d+)\]/), st = ag.match(/low: \[(\d+), \d+\], suites: \[\d+, (\d+)\]/);
  check('clouds and the stands\' echo: def.cloudTh 0.16, STAND_ECHO on the bleacher and the main stand (their s in js/world-aguascalientes.js)',
    def.cloudTh === 0.16 && !!e && !!b && !!st && +e[1] === +b[1] && +e[2] === +b[2] && +e[3] === +st[1] && +e[4] === +st[2],
    `cloudTh ${def.cloudTh}, echo ${e ? e.slice(1).join(' ') : 'none'}`);
}

// winter without snow: the plain's winter is dry (the last snow on the town 12 December 1997), so the world sets noSnow (render.js's snowy())
{
  const ag = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-aguascalientes.js'), 'utf8');
  check('winter: no snow on the plain (out.noSnow in js/world-aguascalientes.js)', /out\.noSnow = true/.test(ag), 'noSnow missing');
}

// only place names
{
  const sk = def.sk, inGrid = (g) => { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 300 || T.px[i] > x1 - 300 || T.pz[i] < g.z0 + 300 || T.pz[i] > z1 - 300) return false; return true; };
  const ag = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-aguascalientes.js'), 'utf8');
  check('scenery: terrain and land cover 300 m and more round the whole track; no shared grandstands (the curved main stand, the bleacher and the two towers are the track\'s own models, js/world-aguascalientes.js); no sea',
    inGrid(def.dem) && inGrid(def.lc) && !def.stands.length && /AG_STAND\b/.test(ag) && /AG_BLE\b/.test(ag) && /AG_TOWERS\b/.test(ag) && !sk.sea, `${def.stands.length} shared stands`);
  const F = def.far, hb = Buffer.from(F.b64, 'base64'), hs = [...hb].map(v => F.lo + v * F.step);
  check('scenery: the hills and the sierras on the horizon (def.far, 10 rings to 11.5 km), their heights round the plain (1780-2800 m), none at the top of the scale',
    F.r.length === 10 && F.r[9] === 11500 && hb.length === F.na * 10 && Math.min(...hs) > 1700 && Math.max(...hs) < 2800 && Math.max(...hb) < 255, `${Math.min(...hs)} .. ${Math.max(...hs)} m`);
  const ways = (S) => { let nr = 0, np = 0, inb = 0, short = 0; for (let k = 0; k < S.length;) { const m = S[k]; nr++; if (m < 2) short++;
    for (let q = 0; q < m; q++) { const qq = near(S[k + 1 + q * 2], S[k + 2 + q * 2]); np++; if (Math.abs(qq.lat) < (qq.lat > 0 ? T.br[qq.i] : T.bl[qq.i])) inb++; } k += 1 + m * 2; } return { nr, np, inb, short }; };
  const sv = ways(sk.svc);
  check('scenery: 3 or more service roads (OSM), each of 2 points or more, at most a quarter of their points inside the barriers',
    sv.nr >= 3 && !sv.short && sv.inb / sv.np <= 0.25, `${sv.nr} roads, ${sv.np} points, ${sv.inb} inside the barriers`);
  // the industrial estates north and east (OSM landuse=industrial, built up in WorldCover): low halls, clear of the track and of the ground's edge
  const ind = sk.ind || [], hd = []; for (let k = 0; k < ind.length; k += 6) hd.push(near(ind[k], ind[k + 1]).off);
  const hOk = ind.length % 6 === 0 && hd.length >= 20 && ind.every((v, k) => k % 6 !== 5 || (v >= 5 && v <= 10));
  check('scenery: 20 or more halls on the industrial estates, 6-10 m high, all 60-350 m from the road', hOk && Math.min(...hd) >= 60 && Math.max(...hd) <= 350,
    `${hd.length} halls, ${Math.min(...hd).toFixed(0)}-${Math.max(...hd).toFixed(0)} m from the road`);
  // the surroundings farther out (OSM, tools/aguascalientes/okolica.py): the access road, the national road and the pond, all on the world's ground, no hall on them
  const pts = []; for (const [, p] of sk.ceste || []) for (let k = 0; k + 3 < p.length; k += 2) { const n = Math.ceil(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / 5); for (let t = 0; t <= n; t++) pts.push([p[k] + (p[k + 2] - p[k]) * t / n, p[k + 1] + (p[k + 3] - p[k + 1]) * t / n]); }
  const [pondY, ...pond] = sk.ribnik || [0]; for (let k = 0; k < pond.length; k += 2) pts.push([pond[k], pond[k + 1]]);
  const od = pts.map(([x, z]) => near(x, z).off); let clash = 0;
  for (let k = 0; k < ind.length; k += 6) if (pts.some(([x, z]) => Math.hypot(x - ind[k], z - ind[k + 1]) < Math.min(ind[k + 2], ind[k + 3]) / 2 + 4)) clash++;
  check('scenery: the public roads and the pond outside (OSM) 200-330 m from the road, on the world\'s ground, no hall on them; the pond in its hollow; the real hall first and the largest',
    (sk.ceste || []).length >= 4 && pond.length >= 8 && Math.min(...od) >= 200 && Math.max(...od) <= 330 && !clash && pondY < -8 && pondY > -14 && ind.every((v, k) => k % 6 !== 2 || k === 2 || v < ind[2]),
    `${(sk.ceste || []).length} roads, ${Math.min(...od).toFixed(0)}-${Math.max(...od).toFixed(0)} m, ${clash} halls on them, the pond at ${pondY} m, the largest hall ${ind[2]} m`);
  check('scenery: the national road (white lines on it, agCrte): its two carriageways are the two ways of 3.75 m half-width', (sk.ceste || []).filter(([hw]) => hw === 3.75).length === 2);
  const words = JSON.stringify([def.name, def.desc, def.en, def.names, def.stands.map(s => s[7])]);
  check('names: only places and plain descriptions (no name of the circuit, its races, sponsors or the airport)', !/autódromo|autodromo|racing circuit|raceway|formula|grand prix|\bgp\b|nascar|speedway|aeropuerto|airport|jes[uú]s ter[aá]n/i.test(words));
}
// 6. a whole race: 12 AI and the player on the autopilot, 3 laps, everyone to the finish without a rescue; in the rain 10-25 % slower (a third less grip in the wet: docs/dez-sneg.md)
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 3, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 900 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 3 laps, all to the finish, no rescue; the winner in 1.5-3.5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 90 && d.win < 210, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} %)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
