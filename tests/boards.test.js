// Braking boards (Track.brakeBoards; World draws them, js/world.js brakeBoards): on every circuit (a closed track that is not a test track
// nor a rally) the boards counting down to its heavy braking zones, 300, 200 and 100 m before the corner (Monaco's own 150, 100, 50; a
// circuit without a straight that long 150, 100, 50), on the outside of the approach, beside the road and clear of its barriers (or over
// them where the verge is too narrow), not in the mouth of the pit lane or a side road, not at the start line; none on the open roads, the
// rally stages, the test tracks and the rings of everyday streets (def.ringTf: Zürich, London, Hakone, Hiva; user, 1 Jan 2027: boards on
// circuits alone). Every track of the game is named below, with its number of boards or without (1b); Monaco has them in its closed race,
// none in the race in the traffic (1c).
// 3. a board on the verge falls over when a car hits it (physics level: Core only; World puts them in its props, browser/boards.test.mjs):
// Spa's 200 m board before La Source as World makes it (Core 'bboard', every board on the verge of the circuit set into the race), a car
// driven into it over the grass from 180 km/h (~160 at the blow): the board wakes, tips over and comes to rest lying in the grass a few metres on, off the asphalt;
// the car loses a little speed (not most of it) and takes a small dent (a small blow, of which the car takes what its durability
// says); every other board stands as it stood; the same run twice gives the same result bit for bit
// 4. the tracks whose boards all stand inside the barriers (Core BB.loose; user, 23 Dec 2026): none over a barrier, the smaller plate (1.4 x
// 1.05 m) on a narrow verge; a scenery builder's own board (Track.looseBoard) between the kerb and the barrier too, none on the other tracks;
// the smaller board (Buriram) and a builder's own (Silkeborg) knocked over; a field of rivals racing two minutes knocks none by itself
// 4d. in »Realistična« every board of Spa and Buriram, hit in many ways, comes to rest with no drawn corner in the ground and with four points on it (or
// against the fence), a car standing at it or not
// 5. the commentator's lines for a knocked board: its own (propBoard) for the big plate and the smaller one
//   node tests/boards.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const K = C.CSK, circuit = (d) => !d.open && !d.test && !d.rally && !d.descent && d.brakeBoards !== false && (!d.ringTf || !!d.brakeBoards);   // (def.ringTf: a ring of everyday streets, none but Monaco's own; def.brakeBoards false: a circuit without boards, Envalira's ice between snow banks)
const LOOSE = new Set(['aguascalientes', 'batangas', 'bathurst', 'bikernieki', 'buriram', 'kagerod', 'kildare', 'lombok', 'monaco', 'nring', 'pembrey', 'quezaltepeque', 'rbring', 'riohondo', 'sakhir', 'sepang', 'silkeborg', 'sosnova', 'spa', 'tuzla', 'zandvoort']);
// (the asphalt's edge, or the kerb's on that side: def.kerbs lie each on its own side, Zandvoort; as Core's _bbAt)
const edgeAt = (T, i, side) => T.wAt(i) + ((T.curb0 || T.curb)[i] || (T.kerbLR && T.kerbLR[side > 0 ? 1 : 0][i]) ? T.curbW : 0), barAt = (T, i, side) => side > 0 ? T.br[i] : T.bl[i];
const inside = (T, b) => Math.sign(b.lat) === b.side && Math.abs(b.lat) - b.pw / 2 >= edgeAt(T, b.i, b.side) + (b.pw === 2 ? 0.5 : 0.24) && Math.abs(b.lat) + b.pw / 2 <= barAt(T, b.i, b.side) - 0.2;
const kmh = (v) => Math.round(v * 3.6);

// 1. no boards where there is no circuit
{
  const has = C.TRACKS.filter(d => !circuit(d)).map(d => [d.id, new C.Track(d).brakeBoards().length]).filter(e => e[1]);
  check('none on the open roads, the rally stages and the test tracks', !has.length, has.map(e => e.join(': ')).join(', ') || C.TRACKS.filter(d => !circuit(d)).length + ' tracks without');
}

// 1b. every track by name: the circuits with their number of boards, all the others without. A new track goes on one of the two lists
const TABLE = { monaco: 12, nring: 24, spa: 24, rbring: 12, bathurst: 12, montreal: 12, livorno: 9, silkeborg: 3, kagerod: 3, sosnova: 3, pembrey: 6, kildare: 3, bikernieki: 9, zandvoort: 6, tuzla: 18, sepang: 12,
  lombok: 6, buriram: 12, sakhir: 12, lusail: 12, riohondo: 12, batangas: 3, quezaltepeque: 3, aguascalientes: 3 };
const BREZ = `jezero toskana pikes ouninpohja vrsic suzuka pikesg caracoles katu chapman tianmen rastro rio balea hafit kudowa izoard sacalobra kotor london dades
  santoantao gudauri ngorongoro medeu ella llogara portomoniz seoul zurich hakone killar luanda ujarras ghoufi cusco mombasa isalo portobelo eljem isuna
  hiva mapileng koli kanaba sogeri tapini canaries savusavu koror vaoala krasnahorka trebevic chamarel tatev envalira sipka`.split(/\s+/);
{
  const num = Object.fromEntries(C.TRACKS.map(d => [d.id, new C.Track(d).brakeBoards().reduce((a, z) => a + z.boards.length, 0)]));
  const off = Object.keys(TABLE).filter(id => num[id] !== TABLE[id]), on = BREZ.filter(id => num[id] !== 0), two = BREZ.filter(id => TABLE[id]), lost = C.TRACKS.map(d => d.id).filter(id => !TABLE[id] && !BREZ.includes(id));
  check(`braking boards on the ${Object.keys(TABLE).length} circuits, each its number of them`, !off.length, off.map(id => `${id}: ${num[id]}, not ${TABLE[id]}`).join(', ') || Object.entries(TABLE).map(e => e.join(' ')).join(', '));
  check(`no braking boards on the ${BREZ.length} other tracks`, !on.length, on.map(id => `${id}: ${num[id]}`).join(', ') || BREZ.join(', '));
  check('every track of the game on one of the two lists', !lost.length && !two.length, lost.concat(two).join(', ') || `${C.TRACKS.length} tracks`);
}

// 1c. Monaco: the boards knockable in the closed race, none to hit in the race in the traffic (Race.noBoards, by which Render hides their mesh too), a cone by the road in both
{
  const d = C.TRACKS.find(t => t.id === 'monaco'), T = new C.Track(d), B = T.brakeBoards().flatMap(z => z.boards).filter(b => !b.kind);
  const list = B.map(b => ({ kind: b.pw === 2 ? 'bboard' : 'bboards', x: b.x, z: b.z, y: b.y + 0.8, yaw: -b.hd, i: b.i })), c = B[0]; list.push({ kind: 'cone', x: c.x + T.tx[c.i] * 6, z: c.z + T.tz[c.i] * 6, yaw: 0, i: c.i });
  const race = (traffic) => { const r0 = Math.random; Math.random = seeded(7); try { const R = new C.Race(T, { numAI: 2, laps: 1, seed: 7, traffic }); R.setProps(list); return R; } finally { Math.random = r0; } };
  const a = race(false), b = race(true), nb = (R) => R.props.filter(p => /^bboard/.test(p.kind)).length, nc = (R) => R.props.filter(p => p.kind === 'cone').length;
  check('Monaco: its boards stand in the closed race, none in the race in the traffic (the cone in both)', B.length > 0 && !a.tf && !a.noBoards && nb(a) === B.length && nc(a) === 1 && !!b.tf && b.noBoards && nb(b) === 0 && nc(b) === 1,
    `closed ${nb(a)} of ${B.length}, in the traffic ${nb(b)}`);
}

// 2. every circuit
const sum = [];
for (const def of C.TRACKS.filter(circuit)) {
  const T = new C.Track(def), Z = T.brakeBoards(), L = T.len, id = def.id, B = Z.flatMap(z => z.boards.map(b => Object.assign({ zn: z }, b)));
  const v = T.speedProfile(K.aiLatA, K.aiBrakeA, 85, K.aiWmax, 0, 0.9), dOf = (s) => ((s - T.startS) % L + L) % L, back = (a, b) => ((a - b) % L + L) % L;
  const own = def.brakeBoards, D = own ? own.d : Z.length && Z[0].boards[0].d === 150 ? [150, 100, 50] : [300, 200, 100];
  sum.push(`${id} ${Z.length}/${B.length}`);
  check(`${id}: boards before ${Z.length} braking zone(s), three each, ${D.join(' / ')} m`, Z.length >= 1 && Z.length <= 8 && Z.every(z => z.boards.map(b => b.d).join() === D.join()),
    Z.map(z => `${Math.round(z.d0)} m (${z.dir > 0 ? 'R' : 'L'}, ${kmh(z.v0)} > ${kmh(z.v1)} km/h)`).join(', '));
  if (!own) {
    // (the circuits with no straight of 290 m before a heavy braking zone: Toskana, and since 11 Nov 2026 Sosnová and Kildare (N1, N2), their own
    // lengths and turns give them 150 / 100 / 50 by the rule above, no board of their own is set)
    check(`${id}: 300 / 200 / 100 m wherever a straight allows it (150 / 100 / 50 only on a circuit with none)`, D[0] === 300 || ['toskana', 'sosnova', 'kildare'].includes(id), D.join(' / '));
    // a heavy braking zone of the AI's profile: from the straight (60 m/s or more) down by 25 m/s or more to under 60 % within 150 m past the entry
    const heavy = Z.filter(z => { const b0 = z.boards[0]; let hi = 0, lo = 1e9; for (let d = 0; d <= z.boards[0].d - 10; d += T.ds) hi = Math.max(hi, v[T.idx(b0.s + d)]); for (let d = 0; d <= 150; d += T.ds) lo = Math.min(lo, v[T.idx(z.s + d)]);
      return hi >= 60 && hi - lo >= 25 && lo <= 0.6 * hi; });
    check(`${id}: each a heavy braking zone of the AI (60 m/s or more down by 25 m/s or more, to under 60 %, by 150 m past the corner's entry)`, heavy.length === Z.length, `${heavy.length} of ${Z.length}`);
  }
  // each board its number of metres before the corner's entry (+-10 m), on a straight
  const far = B.filter(b => Math.abs(back(b.zn.s, b.s) - b.d) > 10), bent = B.filter(b => Math.abs(T.k[b.i]) > 1 / 160);
  check(`${id}: each board its number of metres before the corner (within 10 m), where the road is straight (no bend under a 160 m radius)`, !far.length && (own || !bent.length),
    far.map(b => `${b.d}: ${Math.round(back(b.zn.s, b.s))} m`).concat(own ? [] : bent.map(b => `${b.d} at ${Math.round(dOf(b.s))} m: R ${Math.round(1 / Math.abs(T.k[b.i]))} m`)).join(', ') || `${B.length} boards`);
  // beside the road: on the verge off the asphalt (and the kerb) by 0.5 m or more and clear of the barrier by 0.2 m; or over the barrier (its
  // legs in the barrier's line or behind it, the plate above the cars by the wall and the spectators behind it, not over the asphalt)
  const pos = B.filter(b => { const a = Math.abs(b.lat), bar = b.side > 0 ? T.br[b.i] : T.bl[b.i], e = edgeAt(T, b.i, b.side);
    if (Math.sign(b.lat) !== b.side) return true;
    return b.kind === 0 ? a - b.pw / 2 < e + (b.pw === 2 ? 0.5 : 0.24) || a + b.pw / 2 > bar - 0.2 || b.py < 0.3 : a < bar + 0.3 || a - b.pw / 2 < e + 0.25 || b.py < 1.8; });
  check(`${id}: beside the road, off the asphalt and the kerb, clear of the barrier (or over it)`, !pos.length,
    pos.map(b => `${b.d} at ${Math.round(dOf(b.s))} m: lat ${b.lat.toFixed(2)}, edge ${T.w}, barrier ${(b.side > 0 ? T.br[b.i] : T.bl[b.i]).toFixed(2)}, kind ${b.kind}`).join('; ') ||
    `${B.filter(b => !b.kind).length} on the verge, ${B.filter(b => b.kind).length} over the barrier`);
  // where it may stand: not in the pit lane's way in or out, a side road's mouth, by the start line or on a bridge
  const blocked = B.filter(b => { const p = def.pit ? T.pitAt(b.s) : null, d = dOf(b.s);
    return (p && p.sd === b.side && p.gap) || (T.gap && T.gap[b.side > 0 ? 1 : 0][b.i]) || d < 14 || d > L - 14 || (T.cross || []).some(c => [c.lo, c.up].some(f => Math.min(Math.abs(b.i - f), T.N - Math.abs(b.i - f)) * T.ds < 30)); });
  check(`${id}: none in the pit lane's way in or out, a side road's mouth, by the start line or on a bridge`, !blocked.length, blocked.map(b => `${b.d} at ${Math.round(dOf(b.s))} m`).join(', '));
  // on the outside of the approach (the side away from the corner's apex), the other side only where the outside has no room for it
  // (on the tracks of section 4 also where the outside's barrier leaves no verge for the smaller plate, 1.9 m, at one of the set's boards)
  const tight = (b) => LOOSE.has(id) && b.zn.boards.some(o => barAt(T, o.i, -o.side) - edgeAt(T, o.i, -o.side) < 1.95), ins = B.filter(b => b.side !== -b.zn.dir && !tight(b));
  check(`${id}: on the outside of the approach (away from the apex)`, ins.length <= Math.floor(B.length / 6), ins.length ? `${ins.length} of ${B.length} on the inside` : `all ${B.length}`);
  // the plate: readable from the cameras above (2 x 1.5 m), facing the cars coming (its heading the road's there)
  check(`${id}: the plates 2 x 1.5 m${LOOSE.has(id) ? ' (1.4 x 1.05 m on a verge under 3.15 m)' : ''}, facing the cars coming`, B.every(b => (b.pw === 2 && b.ph === 1.5 || LOOSE.has(id) && b.pw === 1.4 && b.ph === 1.05 && barAt(T, b.i, b.side) - edgeAt(T, b.i, b.side) < 3.15) && Math.abs(b.hd - T.hd[b.i]) < 1e-6));
  // 4a. all inside the barriers, where a car can knock them over; a builder's own board every 40 m of the lap: on the verge too, or none
  if (LOOSE.has(id)) check(`${id}: every board inside the barriers (a car can knock it over)`, B.every(b => b.kind === 0 && inside(T, b)), `${B.filter(b => b.pw < 2).length} of ${B.length} the smaller plate`);
  let on = 0, out = 0, no = 0; for (let s = 0; s < L; s += 40) for (const side of [-1, 1]) { const b = T.looseBoard(200, s, side); if (!b) no++; else if (b.kind === 0 && inside(T, b) && Math.min(back(b.s, s), back(s, b.s)) <= 8.01) on++; else out++; }
  check(`${id}: ${LOOSE.has(id) ? "a builder's own board between the kerb and the barrier, or none" : "no board of its builder's moved onto the verge"}`, !out && (LOOSE.has(id) ? on > 0 : !on), `${on} on the verge, ${no} none`);
  // (O-23-17: beside a paved run-off as elsewhere, close to the road: its inner edge 1.8-3.5 m from the asphalt, not out by the barrier)
  if (LOOSE.has(id) && def.runoffTarmac) {
    const far = []; let m = 0;
    for (let s = 0; s < L; s += 10) for (const side of [-1, 1]) { const b = T.looseBoard(200, s, side); if (!b || !(side > 0 ? T.gravR : T.gravL)[b.i]) continue; const e = Math.abs(b.lat) - b.pw / 2 - T.wAt(b.i); if (barAt(T, b.i, side) - edgeAt(T, b.i, side) < 4.2) continue; m++; if (e < 1.8 || e > 3.5) far.push(`${Math.round(dOf(b.s))} m: ${e.toFixed(1)} m`); }
    check(`${id}: a builder's own board beside a paved run-off stands 1.8-3.5 m from the asphalt`, !far.length, far.slice(0, 5).join(', ') || `${m} places`);
  }
}
console.log('zones / boards: ' + sum.join(', '));

// 3. knocked over: a car on the board's line from 30 m before it at 50 m/s (180 km/h): Spa, the 200 m board before La Source (zone 0, on the verge);
// 4b. the smaller plate on Buriram and a builder's own board on Silkeborg (pick: the board of the track; what: its name in the checks). o: up, how far it
// must be tipped (a board can come to rest leaning 34 degrees back on its feet and its plate's lower edge, its up axis 0.83, or lie flat); past, its middle
// past the kerb (a narrow verge: the barrier can throw it back to the road's edge, never onto the racing line)
const knock = (id, what, pick, o = {}) => {
  const { up: upMax = 0.6, past = 0.3, low = 0.3 } = o;
  const def = C.TRACKS.find(d => d.id === id), T = new C.Track(def), all = T.brakeBoards().flatMap(z => z.boards), B = pick(T, all), V0 = 50, h0 = 1;
  if (!all.includes(B)) all.push(B);
  const list = all.filter(b => !b.kind).map(b => ({ kind: b.pw === 2 ? 'bboard' : 'bboards', x: b.x, z: b.z, yaw: b.hd, col: 0, i: b.i }));   // (as World's brakeBoards: the boards on the verge; without a world they stand on the road's height there, World gives each its drawn foot, it.y)
  const k = list.findIndex(p => p.x === B.x && p.z === B.z), orig = Math.random;
  const run = (props) => {
    Math.random = seeded(5);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true, damage: 1 }), P = r.player;
    r.start(); P.locked = false; r.setProps(props ? list : [], null);
    const i = T.idx(B.s - 30); P.place(T.px[i] + T.nx[i] * B.lat, T.pz[i] + T.nz[i] * B.lat, T.hd[i]); P.y = P.py = T.hy[i]; P.roadY = P.y; P.q = T.query(P.x, P.z, i, P.q); P.vx = Math.cos(P.h) * V0; P.vz = Math.sin(P.h) * V0;
    const b = props ? r.props[k] : null, d0 = P.dmg, spd = [];
    let hit = -1, minUp = 1, slept = -1, blow = 0; C.HITS.log = (c, amt) => { if (c === P) blow += amt; };   // (blow: the knocks as a whole car's, before its durability)
    for (let s = 0; s < 120 * 8; s++) {
      Math.random = seeded(900 + s); P.inThr = 0.4; P.inBrk = 0; P.inSteer = 0;
      r.step(DT); spd.push(P.speed);
      if (b) { minUp = Math.min(minUp, 1 - 2 * (b.qx * b.qx + b.qz * b.qz)); if (hit < 0 && !b.sleep) hit = s; if (hit >= 0 && slept < 0 && b.sleep) slept = s; }
      if (hit >= 0 && s === hit + 18) { const j = T.idx(B.s + 60); P.place(T.px[j], T.pz[j], T.hd[j]); P.y = P.py = T.hy[j]; P.roadY = P.y; P.q = T.query(P.x, P.z, j, P.q); P.vx = Math.cos(P.h) * 40; P.vz = Math.sin(P.h) * 40; }   // (then on along the road's middle, clear of the boards)
      if (hit >= 0 && s === hit + 12) { P.dmgHit = P.dmg - d0; P.blow = blow; }
    }
    Math.random = orig; C.HITS.log = null;
    return { r, P, b, hit, minUp, spd, slept };
  };
  const ctl = run(false), a = run(true), a2 = run(true), b = a.b, P = a.P;
  const q = T.query(b.x, b.z, b.qi, {}), up = 1 - 2 * (b.qx * b.qx + b.qz * b.qz), lat = Math.abs(q.d), edge = T.wAt(q.i) + (T.curb[q.i] ? T.curbW : 0), above = b.y - T.elevAt(q.s).y;
  const rest = Math.hypot(b.x - list[k].x, b.z - list[k].z), hs = a.hit + 12, loss = 100 * (1 - a.spd[hs] / ctl.spd[hs]);
  check(what + ' hit by a car driven over the grass from 180 km/h: knocked over (awake, tipped well over), at rest again within 6 s',
    a.hit > 0 && a.minUp < 0.2 && up < upMax && a.slept > a.hit && (a.slept - a.hit) * DT < 6, `hit after ${(a.hit * DT).toFixed(2)} s, its up axis ${up.toFixed(2)} (1: standing; the most ${a.minUp.toFixed(2)}), ${a.slept > 0 ? 'at rest ' + ((a.slept - a.hit) * DT).toFixed(1) + ' s after the blow' : 'still moving'}`);
  check(`... and lies ${past > 0 ? 'in the grass beside the road (off the asphalt and the kerb, low on the ground)' : 'at the edge of the road (no more than 0.5 m in, low on the ground)'}, a few metres on from where it stood`,
    lat > edge + past && above < h0 - low && rest > 1 && rest < 20, `${(lat - edge).toFixed(2)} m past the kerb, its middle ${above.toFixed(2)} m above the road (standing ${h0} m), ${rest.toFixed(1)} m from its place`);
  const share = C.knockK(P) * (P.m.dmgK || 1);   // (what this car takes of a blow: the user's of 14. 12. 2026, a car lasts ~100 knocks: core.js HITS, knockK; docs/igra.md »Vzdržljivost«)
  check('the car: a little slower (1-5 % against the same run without the boards, 0.1 s after the blow), a small dent (a blow of 0.5-8 %, of which the car takes its share)',
    loss > 1 && loss < 5 && P.blow > 0.005 && P.blow < 0.08 && P.dmgHit > 0 && Math.abs(P.dmgHit - P.blow * share) < 1e-12,
    `${loss.toFixed(2)} % slower (${(ctl.spd[hs] * 3.6).toFixed(0)} > ${(a.spd[hs] * 3.6).toFixed(0)} km/h), a blow of ${(100 * P.blow).toFixed(1)} %, damage +${(100 * P.dmgHit).toFixed(3)} % (${P.m.id} takes ${share.toFixed(4)} of a blow)`);
  const moved = a.r.props.filter((o, j) => j !== k && (!o.sleep || o.x !== list[j].x || o.z !== list[j].z || o.qw !== Math.cos(-list[j].yaw / 2)));
  check('every other board stands as it stood (asleep, not moved)', !moved.length, moved.length ? `${moved.length} moved` : `${list.length - 1} boards`);
  const st = (x) => JSON.stringify(x.r.props.map(o => [o.x, o.y, o.z, o.qx, o.qy, o.qz, o.qw, o.sleep])) + JSON.stringify([x.P.x, x.P.z, x.P.vx, x.P.vz, x.P.dmg]);
  check('deterministic: the same run twice, the same boards and car bit for bit', st(a) === st(a2));
};
knock('spa', 'Spa, the 200 m board before La Source', (T) => T.brakeBoards()[0].boards[1]);
knock('buriram', 'Buriram, its first smaller board', (T, all) => all.find(b => b.pw === 1.4), { past: -0.5 });
knock('silkeborg', "Silkeborg, a builder's own board", (T) => { for (let s = 60; s < T.len; s += 10) for (const side of [-1, 1]) { const b = T.looseBoard(200, s, side); let bend = 0; for (let d = -40; d <= 30; d += 2) bend = Math.max(bend, Math.abs(T.k[T.idx(s + d)])); if (b && !b.dup && bend < 1 / 900) return b; } }, { up: 0.9, low: 0.1 });
knock('batangas', "Batangas, a builder's own board on the edge of a paved run-off", (T) => { for (const c of T.corners) if (c.sev >= 3) for (const m of [300, 200, 100]) { const b = T.looseBoard(m, ((c.i0 * T.ds - m + 30) % T.len + T.len) % T.len, -c.dir); if (b && !b.dup && (b.side > 0 ? T.gravR : T.gravL)[b.i]) return b; } }, { up: 0.9, low: 0.1 });
// 4d. the same boards in »Realistična« (K1862, 31. 12. 2026: a board at Spa came to rest with a corner up to 0.53 m in the ground): every board on the verge hit over
// the grass at 50-220 km/h, off its middle and askew: at rest again, lying on a plate or leaning on its feet and a plate's edge (hardly any stays standing on its end), none of its drawn corners (the lower corners
// of the plates, the ends of the ridge) in the ground, each measured against the road's height at its own place (Spa runs up and down). It does not go to sleep on its end or on one edge
// of a plate (175 of 840 did, hanging in the air once the car that held it was gone): four of its points on the ground (or both feet, as it stood), unless it leans on the fence
for (const id of ['spa', 'buriram']) {
  C.setTest({ cv: 6 });
  const T = new C.Track(C.TRACKS.find(d => d.id === id)), all = T.brakeBoards().flatMap(z => z.boards).filter(b => !b.kind), orig = Math.random;
  const list = all.map(b => ({ kind: b.pw === 2 ? 'bboard' : 'bboards', x: b.x, z: b.z, yaw: b.hd, col: 0, i: b.i })), ground = (x, z, i) => T.elevAt(T.query(x, z, i, {}).s).y;
  let hits = 0, awake = 0, upright = 0, end = 0, low = -9, lowAt = '', in5 = 0, hang = 0, hangAt = '', fence = 0;
  const rot = (b, [px, py, pz]) => { const tx = 2 * (b.qy * pz - b.qz * py), ty = 2 * (b.qz * px - b.qx * pz), tz = 2 * (b.qx * py - b.qy * px);
    return [b.x + px + b.qw * tx + (b.qy * tz - b.qz * ty), b.y + py + b.qw * ty + (b.qz * tx - b.qx * tz), b.z + pz + b.qw * tz + (b.qx * ty - b.qy * tx)]; };
  // (the lower corners of the plates, the ends of the ridge, the feet: how deep in the ground)
  const depth = (b, w) => { const H = 0.75 * w, r = H * Math.cos(Math.PI / 6) - 0.5, f = w / 2 - 0.18; return [[-H / 2, -0.5, -w / 2], [-H / 2, -0.5, w / 2], [H / 2, -0.5, -w / 2], [H / 2, -0.5, w / 2], [0, r, -w / 2], [0, r, w / 2], [0, -1, -f], [0, -1, f]]
    .map(p => { const c = rot(b, p); return ground(c[0], c[2], b.qi) - c[1]; }); };
  const hangs = (b, d, at) => { if (d.filter(v => v > -0.1).length >= 4 || Math.min(d[6], d[7]) > -0.1 && 1 - 2 * (b.qx * b.qx + b.qz * b.qz) > 0.95) return;   // (or on both feet as it stood)
    const q = T.query(b.x, b.z, b.qi, {}); if (Math.abs(q.d) > (q.d > 0 ? q.br : q.bl) - b.K.rh - 0.05) fence++; else { hang++; hangAt = at; } };
  for (let k = 0; k < all.length; k++) for (const kmh of [50, 90, 140, 220]) for (const off of [-0.8, 0.3, 1.3]) for (const ang of [-10, 10]) {
    const B = all[k], V = kmh / 3.6, h = B.hd + ang * Math.PI / 180, w = B.pw;
    Math.random = seeded(7 + k);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true, damage: 1 }), P = r.player, b0 = 8;
    r.start(); P.locked = false; r.setProps(list, null);
    const x = B.x - Math.sin(B.hd) * off - Math.cos(h) * b0, z = B.z + Math.cos(B.hd) * off - Math.sin(h) * b0;
    P.place(x, z, h); P.q = T.query(x, z, B.i, P.q); P.y = P.py = P.roadY = ground(x, z, B.i); P.vx = Math.cos(h) * V; P.vz = Math.sin(h) * V;
    const b = r.props[k]; let hit = -1, rest = false;
    for (let s = 0; s < 120 * 22 && !rest && (hit >= 0 || s < 240); s++) {
      P.inThr = 0; P.inBrk = 0; P.inSteer = 0; r.step(DT);
      if (hit < 0 && !b.sleep) hit = s; rest = hit >= 0 && b.sleep;
      if (hit >= 0 && s === hit + 60) { const j = T.idx(B.s + 400); P.place(T.px[j], T.pz[j], T.hd[j]); P.y = P.py = P.roadY = T.hy[j]; P.q = T.query(P.x, P.z, j, P.q); P.vx = P.vz = 0; }   // (the car away: the board comes to rest by itself)
    }
    if (hit < 0) continue;
    hits++; if (!rest) awake++;
    if (1 - 2 * (b.qx * b.qx + b.qz * b.qz) > 0.95) upright++; else if (Math.abs(2 * (b.qy * b.qz - b.qw * b.qx)) > 0.6) end++;   // (on its feet as it stood; its ridge up and down)
    const d = depth(b, w), deep = Math.max(...d.slice(0, 6)), at = `board ${k}, ${kmh} km/h, ${off} m off its middle, ${ang} deg`;
    hangs(b, d, at);
    if (deep > 0.05) in5++;
    if (deep > low) { low = deep; lowAt = at; }
  }
  // the car brakes to a stand from 30-80 km/h, the board at its nose or against the fence: 5 s later the car is gone, and the board does not stay as the car held it
  let stood = 0, still = 0; const byCar = [hang, fence]; hang = fence = 0;
  for (const k of id === 'spa' ? [1, 4, 7, 12, 21] : [0, 2, 4]) for (const kmh of [30, 40, 60, 80]) for (const off of [-0.8, 0, 0.8]) {
    const B = all[k], V = kmh / 3.6, h = B.hd, x = B.x - Math.sin(h) * off - Math.cos(h) * 8, z = B.z + Math.cos(h) * off - Math.sin(h) * 8;
    Math.random = seeded(7 + k);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, tt: true, damage: 1 }), P = r.player;
    r.start(); P.locked = false; r.setProps(list, null);
    P.place(x, z, h); P.q = T.query(x, z, B.i, P.q); P.y = P.py = P.roadY = ground(x, z, B.i); P.vx = Math.cos(h) * V; P.vz = Math.sin(h) * V;
    const b = r.props[k]; let hit = -1;
    for (let s = 0; s < 120 * 30 && (hit < 0 ? s < 360 : s < hit + 600 || !b.sleep); s++) {
      P.inThr = 0; P.inBrk = hit >= 0 ? 1 : 0; P.inSteer = 0; r.step(DT); if (hit < 0 && !b.sleep) hit = s;
      if (hit >= 0 && s === hit + 600) { const j = T.idx(B.s + 400); P.place(T.px[j], T.pz[j], T.hd[j]); P.y = P.py = P.roadY = T.hy[j]; P.q = T.query(P.x, P.z, j, P.q); P.vx = P.vz = 0; }
    }
    if (hit < 0) continue;
    stood++; if (!b.sleep) still++; hangs(b, depth(b, B.pw), `board ${k}, ${kmh} km/h, ${off} m off its middle`);
  }
  Math.random = orig; C.setTest({ cv: null });
  check(`${id}, Realistična: a board the car stood at for 5 s does not stay in the air once the car is gone: at rest on four points or more, or against the fence`,
    stood > 30 && !still && !hang, `${stood} hits, ${still} still moving, ${hang} on fewer than four points${hang ? ' (' + hangAt + ')' : ''}, ${fence} against the fence`);
  [hang, fence] = byCar;
  check(`${id}, Realistična: at rest on four points of its own or more (on a plate, or on its feet and a plate's edge), on both feet as it stood, or against the fence`,
    !hang, `${hang} of ${hits} on fewer${hang ? ' (' + hangAt + ')' : ''}, ${fence} against the fence`);
  check(`${id}, Realistična: every board knocked over comes to rest and none of its drawn corners lies in the ground (no more than 5 cm)`,
    hits > 200 && !awake && !in5, `${hits} hits, ${awake} still moving after 22 s, ${in5} with a corner deeper than 5 cm, the deepest ${low.toFixed(2)} m (${lowAt})`);
  check('... knocked over (on its feet again in no more than 1 of 20 hits), left standing on its end in no more than 1 of 100', upright <= hits / 20 && end <= hits / 100, `${upright} on its feet, ${end} on its end of ${hits}`);
}
// 4c. the rivals by themselves (12 of them, hard, a minute and a half) knock none of the boards, the builder's own before every sharp bend among them
for (const id of ['spa', 'buriram', 'sakhir', 'tuzla', 'batangas', 'lombok', 'rbring', 'quezaltepeque']) {
  const T = new C.Track(C.TRACKS.find(d => d.id === id)), all = T.brakeBoards().flatMap(z => z.boards), orig = Math.random;
  for (const c of T.corners) if (c.sev >= 3) for (const m of [300, 200, 100]) { const b = T.looseBoard(m, ((c.i0 * T.ds - m + 30) % T.len + T.len) % T.len, -c.dir); if (b && !b.dup) all.push(b); }
  Math.random = seeded(77);
  const r = new C.Race(T, { numAI: 12, noPlayer: true, difficulty: 2, laps: 9999, seed: 11, phys: 'cs' }); r.start();
  r.setProps(all.map(b => ({ kind: b.pw === 2 ? 'bboard' : 'bboards', x: b.x, z: b.z, yaw: b.hd, col: 0, i: b.i })), null);
  const hit = new Set(); for (let s = 0; s < 90 * 120; s++) { r.step(DT); if (s % 12 === 0) r.props.forEach((b, k) => { if (!b.sleep) hit.add(k); }); }
  Math.random = orig;
  check(`${id}: 12 rivals racing for 90 s knock over none of the boards by themselves`, !hit.size, `${hit.size} of ${all.length}`);
}
// 5. the key of the commentator's lines as js/game.js picks it from the knocked prop's kind (its own expression, read from the source)
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'game.js'), 'utf8'), m = /const k = P\.propKnock, key = (k === [^;]+);/.exec(src);
  const key = m ? new Function('k', 'return ' + m[1]) : () => 'not found in js/game.js';
  const got = ['bboard', 'bboards'].map(key);
  check("a braking board knocked over, the big plate or the smaller one: the commentator's lines for a board", got.every(k => k === 'propBoard') && key('bench') === 'propStreet', got.join(', '));
}
console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
