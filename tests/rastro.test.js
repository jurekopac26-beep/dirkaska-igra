// Serra do Rio do Rastro: an open road with four ways to drive it on one card, as Vršič and Los Caracoles (def.modes: the race, the time
// trial, the race and the duel in the traffic). The road: the real line up the 17 numbered bends (def.curves, from the bottom:
// 11 of them hairpins of 150 degrees and more, stacked on the wall of the Serra Geral), the race from ~1097 m (since 15. 11. 2026 the straight past
// bend 2) to the viewpoint at ~1420 m, 4.2 km,
// the climb on the legs between the hairpins (the hairpins themselves flatter), the legs of the ladder far enough apart for the barriers. The
// open road's traffic is its own mix (def.traffic): no lorries, no motorbikes (P24). A whole race up to the viewpoint (12 AI + the player on
// autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the traffic on autopilot: both reach the top and
// the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/rastro.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'rastro'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// 1. the track: an open road, four ways to drive it, its checkpoints and climb, at most 5 km; not a round of the big championship
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 11 m wide',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 5.5,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, climb ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: up the Serra (~1097 m, past bend 2) to the viewpoint (~1420 m), 4.1-4.3 km', Math.abs(def.alt[0] - 1097) < 15 && Math.abs(def.alt[1] - 1421) < 15 && T.raceLen > 4100 && T.raceLen <= 4300 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('rastro'));

// 2. the 17 bends: in order up the road, each a real bend of the line the way its sign says (over the 70 m round it: the 11 hairpins 150 degrees
// and more, the others 100 and more), the hairpins as tight as the game allows them (a radius of 8.5 m or more); their altitudes as the road's own
{
  const cv = def.curves || [], turn = cv.map(([d]) => { const a = T.idx(T.startS + d - 35), b = T.idx(T.startS + d + 35); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 1.5 && Math.sign(a) === cv[k][2]);
  const hair = turn.filter(a => Math.abs(a) > 2.6).length, own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  let mk = 0; for (let i = T.startIdx; i < T.finishIdx; i++) mk = Math.max(mk, Math.abs(T.k[i]));
  check('bends: 17, in order up the road, each a bend the way its sign says (11 hairpins), none tighter than 8.5 m', cv.length === 17 && order && bends && hair === 11 && 1 / mk > 8.5,
    `${cv.length} bends, turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, tightest radius ${(1 / mk).toFixed(1)} m`);
  check('bends: the first at ~1020 m, the 17th at ~1345 m, each one\'s altitude the road\'s', Math.abs(alt[0] - 1023) < 10 && Math.abs(alt[16] - 1344) < 10 && own,
    `bend 1 ${Math.round(alt[0])} m, bend 17 ${Math.round(alt[16])} m`);
  check('bends: the HUD and the commentator know the 15 past the start (Serpentina 3 .. 17, the waterfall, the viewpoint at the finish)', T.names.filter(q => /^Serpentina \d+/.test(q.n)).length === 15 && /^Serpentina 3 /.test(T.names[0].n) && T.names.some(q => q.n === 'Cascata Rio do Rastro' && q.say) && /^Mirante/.test(T.names[T.names.length - 1].n),
    T.names.length + ' places');
  // the climb is on the legs: the grade through the hairpins' apexes (+-12 m) lower than on the legs between them; nowhere steeper than ~13.5 %
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0;
  const hp = cv.filter((c, k) => Math.abs(turn[k]) > 2.6), near = (s) => hp.some(([d]) => Math.abs(s - T.startS - d) < 12), far = (s) => hp.every(([d]) => Math.abs(s - T.startS - d) > 45);
  for (let i = T.startIdx; i < T.finishIdx; i++) { const s = i * T.ds, g = T.grade[i]; gmax = Math.max(gmax, g); if (near(s)) { gin += g; nin++; } else if (far(s) && s - T.startS < cv[16][0]) { gout += g; nout++; } }
  check('grades: the hairpins flatter than the legs, nowhere steeper than ~13.5 %', gin / nin < 0.75 * gout / nout && gmax < 0.135,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %`);
}

// 3. the ladder: the legs stacked on the cliff are far enough apart that each keeps its own barriers (never nearer than 1.5 m past the asphalt,
// never past halfway to the next leg)
{
  let worst = 1e9, close = 1e9;
  for (let i = T.startIdx; i < T.finishIdx; i += 2) {
    worst = Math.min(worst, T.bl[i], T.br[i]);
    for (let j = T.startIdx; j < T.finishIdx; j += 2) { if (Math.abs(i - j) * T.ds < 70) continue; close = Math.min(close, Math.hypot(T.px[i] - T.px[j], T.pz[i] - T.pz[j])); }
  }
  check('ladder: the legs at least ~17.5 m apart, the barriers at least 1.5 m past the asphalt', close > 17.5 && worst >= T.w + 1.5, `legs ${close.toFixed(1)} m apart at the closest, barriers ${(worst - T.w).toFixed(2)} m past the edge`);
}

// 4. the open road's traffic: cars, vans and coaches both ways, no motorbikes (P24), no lorries
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const moto = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0);
  check('traffic: no lorries, no motorbikes, cars the most, both ways', !tf.veh.some(v => v.p === 5) && !moto.length && cars.some(v => v.dir > 0) && cars.some(v => v.dir < 0) && cars.length > tf.veh.filter(v => v.kind === 1 || v.kind === 2).length,
    `${tf.veh.length} vehicles: ${cars.length} cars, ${tf.veh.filter(v => v.kind === 1).length} vans, ${tf.veh.filter(v => v.kind === 2).length} coaches, ${moto.length} motorbikes, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
}

// 5. the ways to drive it (and an online race: always the race)
{
  const orig = Math.random; Math.random = seeded(3);
  const tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({})), net = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, remote: { model: C.MODELS[0], color: 0, num: 2, name: 'B', grid: 2 } }));
  tt.start(); race.start();
  const backs = race.cars.map(c => -c.dist).sort((a, b) => a - b);
  check('mode: opts.tt is the time trial (the player alone on the line); without it the race, 13 cars on the grid behind the line; online always the race',
    tt.timeTrial && tt.cars.length === 1 && Math.abs(tt.player.dist) < 0.5 && !race.timeTrial && race.cars.length === 13 && backs[12] < T.startS - 5 && !net.timeTrial && net.cars.length === 2,
    'grid ' + backs.map(b => b.toFixed(0)).join(' '));
  Math.random = orig;
}

// 6. a whole race up to the viewpoint on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  for (let s = 0; s < 120 * 30; s++) { Math.random = seeded(90000 + s); C.aiControl(P, r, DT); r.step(DT); }   // (30 s more: the last ones pull up)
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the viewpoint', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot (70 m on, 9 m apart, both sides in turn)', slots.every((p, k) => p.parked && p.v < 0.3 && Math.abs(p.s - (70 + 9 * k)) < 4 && Math.sign(p.d) === (k % 2 ? -1 : 1)),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the viewpoint, nobody on foot knocked down, the traffic keeps moving
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0, standMax = 0; const stand = new Map();
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (k % 60 === 0) for (const v of r.tf.veh) { const w = v.v < 0.3 && v.st === 0 ? (stand.get(v) || 0) + 0.5 : 0; stand.set(v, w); standMax = Math.max(standMax, w); }
  }
  Math.random = orig;
  const ev = r.tf, hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the viewpoint through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${ev.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
  const Z = M.winter; check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest', !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0], Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s` : 'no winter medals');
}

// 9. the look (25. 12. 2026): the retaining walls are cast concrete with a picture of its own, the crowns of the forest carry leaves
{
  const { scene, out } = require('./lib/svet.js').buildWorld(C, 'rastro');
  let walls = 0, tris = 0, leaves = 0, nan = 0; const own = new Set(out.ownTex || []);
  scene.traverse(o => { const m = o.material, g = o.geometry; if (!m || !g || Array.isArray(m)) return;
    const key = typeof m.customProgramCacheKey === 'function' ? String(m.customProgramCacheKey()) : '';
    if (key.includes('rrLeaf')) leaves++;
    if (own.has(m.map) && (m.map.userData || {}).rrWall) { walls++; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; const u = g.attributes.uv.array, v = g.attributes.position.array; for (const x of [u, v]) for (const y of x) if (!Number.isFinite(y)) nan++; } });
  check('the retaining walls: hundreds of metres of faces with the cast concrete\'s own picture', out.oporniZid > 200 && walls > 3 && tris > 500 && !nan, `${Math.round(out.oporniZid)} m, ${walls} pieces, ${tris} triangles`);
  check('the crowns of the forest carry leaves', leaves > 0, `${leaves} meshes`);
  // the third round: the plateau reaches the map's own line of the cliff (OpenStreetMap natural=cliff), so the viewpoint and the helipad stand on it, not over the slope
  const g = (x, z) => Math.round(out.groundH(x, z)), top = [[-545, -236], [-560, -240], [-560, -280], [-561, -125], [-550, -160]].map(q => g(...q)), foot = [[-480, -239], [-490, -300], [-490, -160]].map(q => g(...q));
  check('the plateau is level up to the map\'s cliff line by the viewpoint and falls away past it', top.every(h => h > 402 && h < 413) && foot.every(h => h < 370), `inside ${top.join('/')} m, 30-40 m past the line ${foot.join('/')} m`);
  const K = out.karta || {}; check('the towers and the helipad in its fence stand where the map has them', K.stolpi === 2 && K.heliport === 1 && K.ograja > 60, JSON.stringify(K));
  let cones = 0, bad3 = 0; scene.traverse(o => { if (o.name !== 'rob') return; const p = o.geometry.attributes.position.array; for (const y of p) if (!Number.isFinite(y)) bad3++;
    // (a cone: five faces in a row round one apex, their feet level and all equally long)
    const V = (k, v) => [p[k + v * 3], p[k + v * 3 + 1], p[k + v * 3 + 2]], foot = (k, r) => { const t = [0, 1, 2].map(v => V(k, v)), a = t.findIndex(q => Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2]) < 1e-6), b = t.filter((_, e) => e !== a); return a < 0 || Math.abs(b[0][1] - b[1][1]) > 1e-4 || r[1] - b[0][1] < 0.1 ? -1 : Math.hypot(b[0][0] - b[1][0], b[0][2] - b[1][2]); };
    for (let k = 0; k + 45 <= p.length; k += 9) if ([0, 1, 2].some(v => { const r = V(k, v), l = foot(k, r); return l > 0 && [1, 2, 3, 4].every(q => { const m = foot(k + q * 9, r); return m > 0 && Math.abs(m - l) < 1e-3; }); })) cones++; });
  // the fifth round: the gutter on the hill's side of the concrete road (never on a passing place), trees in flower a small share of the forest, the roadside wall weathered
  const kan = out.kanaleta || [], long = kan.flat().reduce((a, q) => a + (q[1] - q[0]) * T.ds, 0), last = Math.max(...kan.flat().map(q => q[1])) * T.ds - T.startS;
  const off = (def.izogibalisca || []).every(([x, z, side]) => { let i = 0, b = 1e9; for (let k = 0; k < T.N; k++) { const d = Math.hypot(T.px[k] - x, T.pz[k] - z); if (d < b) { b = d; i = k; } } return !(kan[side > 0 ? 1 : 0] || []).some(q => i >= q[0] && i <= q[1]); });
  check('the gutter runs along the concrete road only, on the hill\'s side, in runs of 20 m or more, clear of the passing places', long > 1500 && last <= 2899 && off && kan.flat().every(q => (q[1] - q[0]) * T.ds > 17), `${Math.round(long)} m in ${kan.flat().length} runs, to ${Math.round(last)} m`);
  // the sixth round: the map's streams, their culverts and the drovers' monument, all of it outside the barriers (only the flat inlets lie on the verge)
  const V6 = out.voda || {}; let znotraj = 0, tock = 0; const cl = (x, z) => { const q = T.query(x, z, -1, {}); return Math.abs(q.d) - (q.d > 0 ? T.br[q.i] : T.bl[q.i]); };
  scene.traverse(o => { if (o.name !== 'potoki') return; const p = o.geometry.attributes.position.array; for (let k = 0; k < p.length; k += 3) { tock++; if (!(cl(p[k], p[k + 2]) > 0)) znotraj++; } });
  const M6 = V6.spomenik ? Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(a => cl(V6.spomenik[0] + 0.8 * Math.cos(a * Math.PI / 4), V6.spomenik[1] + 0.8 * Math.sin(a * Math.PI / 4)))) : -1;
  check('the map\'s streams, their culverts under the road and the drovers\' monument, clear of the road', V6.potoki > 600 && V6.prepusti === (def.prepusti || []).length && V6.prepusti === 9 && tock > 1000 && !znotraj && M6 > 0.4, `${Math.round(V6.potoki)} m of streams (${znotraj} of ${tock} points inside the barriers), ${V6.prepusti} culverts, the monument ${M6.toFixed(1)} m past the barrier`);
  const st = out.stats; check('trees in flower: some, but a small share of the forest', st.cvetoca > 100 && st.cvetoca < 0.06 * st.trees, `${st.cvetoca} of ${st.trees}`);
  // the seventh round: a culvert's headwall stands behind the barrier with both of its corners; the road gives a little of its colour back at night only
  const C7 = V6.celni || [], tesno = C7.filter(q => !(Math.min(...q[2]) > 0.25));
  check('the culverts\' headwalls stand clear behind the barriers, corners too', C7.length > 0 && !tesno.length, `${C7.length} headwalls, the nearest corner ${Math.min(...C7.flatMap(q => q[2]))} m past the barrier${tesno.length ? ', too near: ' + JSON.stringify(tesno) : ''}`);
  const noc = new Set(); let moc = -1; scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m) || typeof m.customProgramCacheKey !== 'function' || !String(m.customProgramCacheKey()).includes('rrNoc') || noc.has(m)) return; noc.add(m);
    const sh = { uniforms: {}, vertexShader: '#include <common>', fragmentShader: '#include <common>\n#include <emissivemap_fragment>' }; m.onBeforeCompile(sh, {}); const u = sh.uniforms.uRrNoc; if (!u) return;
    const v = [0, 1].map(k => { out.nightK(k); return u.value; }); out.nightK(0); moc = v[0] === 0 && v[1] > 0.05 && v[1] <= 0.2 && /totalEmissiveRadiance \+= .*uRrNoc/.test(sh.fragmentShader) ? v[1] : -2; });
  check('the road is a little lighter at night, and exactly as before by day', noc.size >= 2 && moc > 0, `${noc.size} materials, ${moc} of its own colour`);
  // (the user's choice rastro-trava-2512 = B: the sharp patches and the pointed little bushes of js/world-chase-bt6.js as they are)
  check('the pointed little bushes stand on the roadside', cones > 1000 && !bad3, `${cones} cones`);
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar); what is drawn still holds a car: the concrete wall, the bridge's parapets, the guard rails, the houses (def.rock, tools/rastro-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (m, d, turn, v, o) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3); const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2, ...o })), P = r.player; r.start();
    const i = T.idx(T.startS + m), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, a = 0.35, v = 18) => {   // off the road for up to 4 s: how far out, how far past the barrier's line where something is drawn on it, the hit, put back or not
    const { r, P } = race(m, side * (T.w - 1.5), side * a, v); let out = -1e9, past = -1e9, wall = 0, fell = 0;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.fall) fell = 1; if (P.offN) break;
      wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; const q = P.q, sd = q.d > 0 ? 1 : 0; out = Math.max(out, side * q.d - T.w); if ((sd ? T.ogr : T.ogl)[q.i] !== -1) past = Math.max(past, Math.abs(q.d) - (sd ? T.br : T.bl)[q.i]); }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, fell, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - T.startS - m, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[3000, 1], [3200, 1], [3500, 1], [3600, 1], [3100, -1], [3500, -1], [3600, -1], [3700, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence on the plateau: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [3100, 3500].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[60, 1], [900, -1], [1525, 1], [1525, -1], [1536, 1], [1536, -1], [2300, 1], [2500, -1], [2740, -1], [3950, 1]].flatMap(([m, sd]) => [[0.35, 18], [0.8, 35], [1.3, 45]].map(([a, v]) => go(m, sd, a, v)));
  check('what is drawn holds a car, also a fast one square into it: the concrete wall, both parapets of the bridge, the guard rails', held.every(x => x.past < 1) && held.filter(x => x.wall > 0).length > 20, `${held.filter(x => x.wall > 0).length} of ${held.length} hit it, at most ${Math.max(...held.map(x => x.past)).toFixed(1)} m past the line`);
  // (a car whose nose straddles the wall's tip in a hairpin: with a thin rail, def.unfenced's third number, its middle slid over the line and it was let out behind the wall)
  const tip = []; for (let m = 200; m < 2560; m += 10) for (const sd of [-1, 1]) tip.push(go(m, sd, 1.55, 25)); const over = tip.filter(x => x.past >= 1);
  check('no car gets through the concrete wall in the hairpins, square into it', !over.length, over.length ? over.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.past.toFixed(1)} m`).join(', ') : `${tip.length} runs, at most ${Math.max(...tip.map(x => x.past)).toFixed(1)} m past the line`);
  // (a corner crushed deeper than the 0.6 m a wall may move a car in one step used to be let go: the car drove on through the wall)
  C.setTest({ cv: 6 }); const zmec = []; let nZ = 0; for (const id of ['rally', 'modras', 'pico']) for (let m = 30; m < 2560; m += 45) for (const sd of [-1, 1]) for (const v of [27, 45]) {
    const { r, P } = race(m, sd * (T.w - 1.5), sd * 1.5, v, { playerModel: C.MODELS.find(x => x.id === id), phys: 'nova' }); let p = -1e9; for (let k = 0; k < 300 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 1; P.inBrk = 0; P.inSteer = 0; r.step(DT); const w = P.q.d > 0 ? 1 : 0; if (!P.offN && (w ? T.ogr : T.ogl)[P.q.i] !== -1) p = Math.max(p, Math.abs(P.q.d) - (w ? T.br : T.bl)[P.q.i]); }
    nZ++; if (p >= 1) zmec.push(`${id} ${m}${sd > 0 ? 'R' : 'L'} ${p.toFixed(1)} m`); }
  Math.random = orig; C.setTest(null); check('a car with its nose crushed deep does not drive on through the concrete wall', !zmec.length, `${nZ} runs${zmec.length ? `, ${zmec.length} through it (${zmec.slice(0, 5).join(', ')})` : ''}`);
  // (the line of a house used to open 1 in 2 from its front corner: up to 27 m past the house a car hit a wall that is not there)
  const bld = C.TRACKS.find(d => d.id === 'rastro').bld, gap = (x, z) => Math.min(...bld.map(([bx, bz, w, l, a]) => { const c = Math.cos(a), s = Math.sin(a), dx = x - bx, dz = z - bz; return Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - w / 2), Math.max(0, Math.abs(dz * c - dx * s) - l / 2)); }));
  let hits = 0; const air = []; for (let m = 3130; m < 3230; m += 2) for (const [a, v] of [[0.35, 28], [0.7, 45], [1.1, 45], [1.55, 25]]) {
    const { r, P } = race(m, 1.5 - T.w, -a, v); for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; P.hitWall = 0; r.step(DT); if (P.offN || !(P.hitWall > 0.3)) continue; const g = gap(P.x, P.z); hits++; if (g > 4.6) air.push(`${m} ${g.toFixed(1)} m`); break; } }
  Math.random = orig; check('the houses at 3175-3203 m hold a car, the empty ground beside them does not', hits > 10 && !air.length, `${hits} hits${air.length ? `, ${air.length} in thin air (${air.slice(0, 5).join(', ')})` : ''}`);
  // (K1865: a report of a car jammed in a house at 3818 m. The map has a house there, 17 m left of the road, but the game draws none and nothing holds a car; at the houses
  // that are drawn, 3175-3203 m, a car is held or put back. No car is left standing: on the pedals, first forward, then in reverse and forward by turns, it moves on or is put back)
  const stuck = []; let nS = 0, w38 = 0; for (const [m0, m1, dm] of [[3796, 3842, 4], [3168, 3206, 4]]) for (let m = m0; m < m1; m += dm) for (const dir of [1, -1]) for (const [a, v] of [[0.35, 18], [0.8, 30], [1.3, 25]]) {
    const { r, P } = race(m, 1.5 - T.w, dir > 0 ? -a : Math.PI + a, v, { damage: 0 }); let far = 0, x = 0, z = 0; for (let k = 0; k < 14 * 120 && !P.offN && far < 4; k++) { const u = k < 360 ? -1 : Math.floor((k - 360) / 360) % 4;
      Math.random = seeded(100 + k); P.inThr = u < 0 || u & 1 ? 0.8 : 0; P.inBrk = P.inThr ? 0 : 1; P.inSteer = [0, 0, 0, 1, -1][u + 1]; P.hitWall = 0; r.step(DT); if (m0 > 3700 && P.hitWall > 0.3 && P.q.d < 0) w38++;
      if (k === 359) { x = P.x; z = P.z; } else if (k > 359) far = Math.hypot(P.x - x, P.z - z); }
    nS++; if (!P.offN && far < 4) stuck.push(`${m}${dir > 0 ? '' : ' down'} ${a}`); }
  Math.random = orig; check('no car is left jammed at 3818 m, where no house is drawn, nor at the houses at 3175-3203 m', !stuck.length && !w38, `${nS} runs, ${w38} hits at 3818 m${stuck.length ? `, ${stuck.length} jammed (${stuck.slice(0, 5).join(', ')})` : ''}`);
  // (question 886: "the car should knock these things over; the spectators further off or behind a barrier") the posts, the tape, the cones and the barricades
  // of the open parts are props (js/world-rastro.js, js/world-rastro-dan.js): one hit flies off, the car drives on a little slower, whatever its speed
  const pod = []; let nP = 0; for (const kind of ['post', 'ustje', 'trak', 'cone', 'zapora']) for (const [m, sd] of [[3100, 1], [3500, -1], [3600, 1], [4186, 1]]) for (const v of [8, 25, 45]) {
    const end = (w) => { const { r, P } = race(m, sd * (T.w - 1.2), sd * 0.35, v, { damage: 0 }), i = T.idx(T.startS + m), x = P.x + Math.cos(P.h) * 9, z = P.z + Math.sin(P.h) * 9; let y = 0, near = 1e9;   // (y: the ground there, as the car alone drives over it)
      if (w) { r.setProps([{ kind, x, y: w.y, z, yaw: T.hd[i], col: 0, i }]); r.t0 = [r.props[0].x, r.props[0].z]; }
      for (let k = 0; k < Math.ceil(13 / v / DT); k++) { Math.random = seeded(100 + k); P.inThr = 0.5; P.inBrk = 0; P.inSteer = 0; r.step(DT); const d = Math.hypot(P.x - x, P.z - z); if (d < near) { near = d; y = P.y; } }
      return { y, v: Math.hypot(P.vx, P.vz), away: w ? Math.hypot(r.props[0].x - r.t0[0], r.props[0].z - r.t0[1]) : 0 }; };
    const b = end(null), a = end(b); nP++; if (!(a.away > 0.5 && b.v - a.v > 0.002 && a.v > 0.7 * b.v)) pod.push(`${kind} ${m} ${v} m/s: moved ${a.away.toFixed(1)} m, ${(b.v - a.v).toFixed(3)} m/s slower`); }
  Math.random = orig; check('a post, a tape, a cone, a barricade on the open parts is knocked over and does not stop the car', !pod.length, `${nP} hits${pod.length ? `, ${pod.length} wrong (${pod.slice(0, 4).join('; ')})` : ''}`);
  // (the spectators stand beyond the reach the builder counts with, doseg in js/world-rastro.js: no car gets further than that beyond the barrier line)
  const vir = /const doseg = .*? return d <= 20 \? ([\d.]+) : d <= 30 \? ([\d.]+) : d <= 40 \? ([\d.]+) : d <= 50 \? ([\d.]+) : d <= 100 \? ([\d.]+) : 0;/.exec(require('fs').readFileSync(path.join(__dirname, '../js/world-rastro.js'), 'utf8')), dal = [0, 0, 0, 0, 0], cez = [];
  const odp = [T.ogl, T.ogr].map(g => { const d = new Float32Array(T.N).fill(1e9); for (let i = 0; i < T.N; i++) d[i] = g[i] === -1 ? 0 : i ? d[i - 1] + T.ds : 1e9; for (let i = T.N - 2; i >= 0; i--) d[i] = Math.min(d[i], d[i + 1] + T.ds); return d; });
  if (vir) for (let m = 2580; m < 4220; m += 10) for (const sd of [-1, 1]) for (const [a, v] of [[0.3, 45], [0.8, 35], [1.4, 55]]) { const { r, P } = race(m, sd * (T.w - 1.5), sd * a, v, { damage: 0 });
    for (let k = 0; k < 360 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 1; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break; const w = P.q.d > 0 ? 1 : 0, d = odp[w][P.q.i], b = [20, 30, 40, 50, 100].findIndex(e => d <= e), o = Math.abs(P.q.d) - (w ? T.br : T.bl)[P.q.i];
      if (b >= 0) dal[b] = Math.max(dal[b], o); if (o > (b < 0 ? 1 : +vir[b + 1])) { cez.push(`${m}${w ? 'R' : 'L'} ${o.toFixed(1)} m`); break; } } }
  Math.random = orig; check('no car gets as far off the road as the spectators beside the open parts stand', vir && dal[0] > 15 && !cez.length, `at most ${dal.map(x => x.toFixed(1)).join(', ')} m beyond the line, they stand from ${vir ? vir.slice(1).join(', ') : '?'} m${cez.length ? `; ${cez.length} further (${cez.slice(0, 5).join(', ')})` : ''}`);
  // (a car that came behind a guard rail through the open part beside it used to be put through it onto the road in one step, up to 4 m, and at a rail's end or a house's corner up to 2 m: Track.rockO, c.zaO in js/core.js)
  const jumps = []; let behind = 0; for (const [m0, m1, sd] of [[2664, 2690, 1], [2696, 2728, -1], [2776, 2830, 1], [3400, 3450, -1], [3856, 3872, 1], [3140, 3162, -1]]) for (let m = m0; m < m1; m += 2) for (const dir of [1, -1]) for (const [a, v] of [[0.12, 45], [0.6, 28], [0.6, 45], [1, 14], [1, 28], [1, 45]]) {
    const { r, P } = race(m, sd * (T.w - 2), dir > 0 ? sd * a : Math.PI - sd * a, v); let was = 0; for (let k = 0; k < 480; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; const x = P.x, z = P.z, w = P.q.d > 0 ? 1 : 0, o = Math.abs(P.q.d) - (w ? T.br : T.bl)[P.q.i], sp = Math.hypot(P.vx, P.vz); r.step(DT); if (P.offN) break;
      if (o > 0 && T.rock[w][P.q.i] > 0) was = 1; const j = Math.hypot(P.x - x, P.z - z) - Math.max(sp, Math.hypot(P.vx, P.vz)) * DT; if (o > -1 && j > 0.9) { jumps.push(`${m}${sd > 0 ? 'R' : 'L'} ${j.toFixed(1)} m`); break; } } behind += was; }
  Math.random = orig; check('a car behind a guard rail is not put through it onto the road', behind > 40 && !jumps.length, `${behind} behind one${jumps.length ? `, ${jumps.length} put through it (${jumps.slice(0, 5).join(', ')})` : ''}`);
  const all = []; for (let m = 0; m < 4200; m += 25) for (const sd of [-1, 1]) all.push(go(m, sd, 0.6, 28));
  check('no car goes over an edge anywhere along the road (that is Killarney\'s alone)', all.concat(free, held).every(x => !x.fell), `${all.length} runs`);
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/rastro-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the wall, the rails, the bridge and the houses (tools/rastro-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
