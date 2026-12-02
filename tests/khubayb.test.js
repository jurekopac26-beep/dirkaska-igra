// Khubayb ar Rim, Savdova Arabija: the permanent circuit in the desert on the plateau west of Riyadh (3.0 km, anticlockwise; docs/proge/khubayb.md).
// The layout at OSM's length, anticlockwise; its 12 corners by plain descriptions in their order round the lap, each turning its way; the
// plateau nearly flat (a few metres); the pits on the right of the main straight; the four infield junctions (the circuit's other links
// meeting the lap: the landmarks of docs/proge-15.md, #4) at their places mid-lap; the scenery data (terrain, land cover, the building behind
// the pits, the service roads, the karting track, the motocross course, the car parks; no names of the circuit, its people or sponsors);
// camels; a whole race in the dry and in the rain.
//   node tests/khubayb.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'khubayb'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z), lat: (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] }; };
const lines = (arr) => { const out = []; for (let k = 0; k < arr.length;) { const m = Math.abs(arr[k]), p = []; for (let q = 0; q < m; q++) p.push([arr[k + 1 + q * 2], arr[k + 2 + q * 2]]); k += 1 + m * 2; out.push(p); } return out; };

// 1. the track: its name (a place and its country), a closed circuit of 3 laps, 3.0 km within 3 % (realKm 3.0: OSM's lap), anticlockwise,
// not a test track nor one waiting for a choice
{
  let area = 0; for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; area += T.px[i] * -T.pz[j] - T.px[j] * -T.pz[i]; }   // (shoelace with north up: positive = anticlockwise)
  check('track: "Khubayb ar Rim, Savdova Arabija" (English "Khubayb ar Rim, Saudi Arabia"), a closed circuit, 3 laps, 3.0 km within 3 %, anticlockwise, not a test track',
    def.name === 'Khubayb ar Rim, Savdova Arabija' && def.en.name === 'Khubayb ar Rim, Saudi Arabia' && !T.open && def.laps === 3 && Math.abs(T.len / 3000 - 1) < 0.03 && def.realKm === 3 && area > 0 && !def.test && !def.pending,
    `${T.len.toFixed(1)} m, area ${Math.round(area / 2)} m²`);
}
// 2. the corners: 12 plain descriptions and the main straight in their order round the lap, each on the road, each turning its way within
// 50 m of its place (9 left, 3 right); the 12 apexes (def.turns) on the road in their order; the tightest bend no tighter than 15 m
{
  const want = { 'Levi na koncu ravnine': 1, 'Ostri levi na jugu': 1, 'Hitri desni': -1, 'Levi proti severu': 1, 'Hitri levi pregib': 1, 'Dolgi desni': -1, 'Desna lasnica': -1,
    'Leva lasnica': 1, 'Levi na koncu zadnje ravnine': 1, 'Desni pregib': -1, 'Levi pregib': 1, 'Zadnji levi': 1 };
  const turn = (s) => { let a = 0; for (let d = -50; d <= 50; d += T.ds) a += T.k[T.idx(s + d)] * T.ds; return -a * 180 / Math.PI; };
  const at = def.names.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off, deg: turn(q.i * T.ds) }; });
  check('corners: the 13 named places in their order round the lap (... the main straight), each on the road, the commentator\'s lines for each',
    at.length === 13 && at[12].nm === 'Ciljna ravnina' && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && def.names.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  const cs = at.filter(c => want[c.nm]);
  check('corners: each turns its way (9 left, 3 right), at least 10° within 50 m', cs.length === 12 && cs.every(c => Math.sign(c.deg) === want[c.nm] && Math.abs(c.deg) >= 10),
    cs.map(c => `${c.nm} ${c.deg > 0 ? 'L' : 'R'} ${Math.abs(Math.round(c.deg))}°`).join(', '));
  const tp = def.turns.map(([x, z]) => near(x, z));
  let kmax = 0; for (let i = 0; i < T.N; i++) kmax = Math.max(kmax, Math.abs(T.k[i]));
  check('track: the 12 apexes (def.turns) on the road in their order; the tightest bend no tighter than 15 m', tp.length === 12 && tp.every((q, k) => q.off < 6 && (k === 0 || q.d > tp[k - 1].d)) && 1 / kmax >= 15,
    `tightest radius ${(1 / kmax).toFixed(1)} m`);
}
// 3. the heights: the plateau nearly flat (under 10 m from the lowest to the highest point of the lap); the pits on the right of the main
// straight, the player's box in them
{
  let lo = 1e9, hi = -1e9; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); }
  const [off, a, b, box] = def.pit;
  check('heights: the plateau nearly flat (under 10 m between the lowest and the highest point)', hi - lo < 10, `${(hi - lo).toFixed(1)} m`);
  check('pits: on the right of the main straight (offset > 0), from before the start line to past it, the player\'s box between', off > 0 && a < 0 && b > 0 && box > a && box < b, JSON.stringify(def.pit));
}
// 4. the landmarks (docs/proge-15.md, #4; the user's choice: the infield junctions): the circuit's other links (sk.alt) meet the lap at four
// places mid-lap (25-75 % of its length), each a link's end within 15 m of the road
{
  const ends = []; for (const p of lines(def.sk.alt)) for (const e of [p[0], p[p.length - 1]]) { const q = near(e[0], e[1]); if (q.off < 15) ends.push(q.d); }
  const mid = ends.filter(d => d > 0.25 * T.len && d < 0.75 * T.len).sort((x, y) => x - y), groups = [];
  for (const d of mid) if (!groups.length || d - groups[groups.length - 1] > 60) groups.push(d);
  check('landmarks: the infield links meet the lap at four places mid-lap (25-75 % of its length)', groups.length >= 4, groups.map(d => Math.round(d) + ' m').join(', '));
}
// 5. the scenery: terrain and land cover grids, the building behind the pits off the road, the service roads, the karting track (a closed
// loop and its pit lane), the motocross course, the car parks, the horizon; camels; the boards name only places
{
  const sk = def.sk, pb = sk.pitb;
  check('scenery: terrain, land cover, horizon; the pit building, service roads, karting track and its pit lane, motocross, car parks',
    def.dem && def.lc && def.far && pb && pb.length === 6 && near(pb[0], pb[1]).off > 20 && lines(sk.svc).length >= 3 && lines(sk.kart).length === 2 && sk.moto.length > 40 && lines(sk.park).length >= 4,
    `pit building ${near(pb[0], pb[1]).off.toFixed(1)} m from the road, ${lines(sk.svc).length} service roads, ${lines(sk.park).length} car parks`);
  check('animals: camels in the open desert', def.zivali && def.zivali.a.includes('camel'));
  const txt = JSON.stringify([def.names, def.desc, def.en.desc]).toLowerCase();
  check('names: no circuit, firm or sponsor names (only places and plain descriptions)', !/reem|circuit name|boxenstopp|race\b|africa/.test(txt));
}
// 6. a whole race: 12 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue; in the rain 10-25 % slower
const race = (rain) => {
  const orig = Math.random; Math.random = seeded(3);
  try {
    const r = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 600 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc };
  } finally { Math.random = orig; }
};
{
  const d = race(0), w = race(1);
  check('race: 13 cars, 2 laps, all to the finish, no rescue; the winner in 2-5 min', d.fin === 13 && d.cars === 13 && !d.resc && d.win > 120 && d.win < 300, `${d.fin}/${d.cars}, winner ${d.win && d.win.toFixed(2)} s, ${d.resc} rescues`);
  check('race in the rain: all to the finish, no rescue, the winner 10-25 % slower', w.fin === 13 && !w.resc && w.win / d.win > 1.1 && w.win / d.win < 1.25, `${w.fin}/${w.cars}, winner ${w.win && w.win.toFixed(2)} s (${((w.win / d.win - 1) * 100).toFixed(1)} % slower)`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
