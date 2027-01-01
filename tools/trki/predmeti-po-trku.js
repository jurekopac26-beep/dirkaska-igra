// Predmeti ob progi (P11), preizkus po trku: svet proge se zgradi v Nodu (tests/lib/svet.js, z višino tal ob cesti kot v igri), nato
//   1. igralec s 50 km/h zapelje v veliko drevo ob cesti, zapelje vzvratno in nazaj proti cesti: mora priti na cesto ali dobiti gumb »Na progo« (obstal več kot 2,5 s);
//   2. igralec po trku ne naredi nič: mora dobiti gumb »Na progo«;
//   3. tekmec zapelje v isto drevo s 4 m: igra ga mora vrniti na cesto (obtičal več kot 3,5 s) ali se mora odpeljati sam;
//   --dirka: dirka samih tekmecev (150 s) s trdnimi predmeti ob progi in brez njih: kolikokrat je kdo vrnjen na cesto, koliko je močnih trkov in kako daleč pridejo.
//   node tools/trki/predmeti-po-trku.js hakone savusavu medeu [--dirka]      Izhod 1, če kje avto obtiči brez izhoda.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const { coreSource } = require(path.join(ROOT, 'tests/lib/core.js')), { DT, seeded } = require(path.join(ROOT, 'tests/lib/sim.js')), { buildWorld } = require(path.join(ROOT, 'tests/lib/svet.js'));
const { C } = new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core };')({ exports: {} }, {}, require);
const orig = Math.random, V0 = 14, ZALET = 10, SEC = 150, DIRKA = process.argv.includes('--dirka'), ids = process.argv.slice(2).filter(a => a[0] !== '-');
const base = { playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 };
function poskus(T, list, floor, c, nacin) {   // nacin: 'plin' (player: throttle and steering back to the road), 'nic' (player: no input), 'ai' (a rival)
  Math.random = seeded(3); const r = new C.Race(T, Object.assign({}, base, nacin === 'ai' ? { numAI: 3 } : { numAI: 0, tt: true })); r.start();
  const P = nacin === 'ai' ? r.cars.find(x => !x.isPlayer) : r.player; if (!P) { Math.random = orig; return null; } for (const x of r.cars) x.locked = false; r.state = 'racing';
  r.setProps(list, floor);
  const L = T.len, i = T.idx(((c.s - ZALET) % L + L) % L), h = Math.atan2(c.z - T.pz[i], c.x - T.px[i]), bl = nacin === 'ai' ? 4 : 0;
  if (bl) P.place(c.x - Math.cos(h) * bl, c.z - Math.sin(h) * bl, h); else P.place(T.px[i], T.pz[i], h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * V0; P.vz = Math.sin(h) * V0;
  let gumb = 0, hit = 0, resc = 0, tRoad = -1, r0 = P.rescued || 0; const q = {};
  for (let k = 0, n = Math.ceil(25 / DT); k < n; k++) { Math.random = seeded(100 + k); const t = k * DT;
    if (nacin !== 'ai') { P.inBrk = 0; if (nacin === 'plin' && t > 3.6) { T.query(P.x, P.z, P.q.i, q); const th = Math.atan2(T.pz[(q.i + 8) % T.px.length] - P.z, T.px[(q.i + 8) % T.px.length] - P.x); let e = th - P.h; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; P.inSteer = Math.max(-1, Math.min(1, e * 2)); P.inThr = 0.7; } else if (nacin === 'plin' && t > 1.8) { P.inThr = 0; P.inBrk = 1; P.inSteer = 0; } else { P.inThr = 0; P.inSteer = 0; } }
    const hw = P.hitWall; r.step(DT); if (0) { T.query(P.x, P.z, P.q.i, q); console.log(t.toFixed(1), 'd', q.d.toFixed(1), 'v', Math.hypot(P.vx, P.vz).toFixed(1), 'g', P.gear, 'thr', P.inThr, 'brk', P.inBrk, 'st', (P.inSteer||0).toFixed(2), 'dmg', (P.dmg||0).toFixed(2), 'wreck', P.wreck ? JSON.stringify({ dnf: P.wreck.dnf, hold: P.wreck.hold, stop: P.wreck.stop }) : '-', 'hw', P.hitWall, 'tl', P.tl ? 1 : 0, 'locked', P.locked); } if (P.hitWall > hit) hit = P.hitWall; if (P.stuckT > 2.5) gumb = 1; if (P.rescued > 1.1 && !(r0 > 1.1)) resc++; r0 = P.rescued || 0;
    if (t > 1.2) { T.query(P.x, P.z, P.q.i, q); const on = Math.abs(q.d) < T.w; if (on && tRoad < 0 && Math.hypot(P.vx, P.vz) > 3) tRoad = t; } }
  Math.random = orig; T.query(P.x, P.z, P.q.i, q);
  return { gumb, hit: hit > 0, resc, tRoad, d: Math.abs(q.d), v: Math.hypot(P.vx, P.vz), ok: nacin !== 'nic' && (tRoad >= 0 || resc > 0) };   // (ok: it drove back onto the road or the game put it there; gumb: it stood long enough for the button)
}
function dirka(T, props, floor) {
  Math.random = seeded(3); const r = new C.Race(T, { numAI: 9, playerGrid: 10, laps: 3, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 2, damage: 2, noPlayer: true }); r.start();
  if (props) r.setProps(props, floor); const rr = r.rescue; let vr = 0, trk = 0; r.rescue = function (c, j) { vr++; return rr.call(this, c, j); };
  const hw = new Map();
  for (let k = 0, n = Math.ceil(SEC / DT); k < n; k++) { Math.random = seeded(100 + k); r.step(DT); for (const c of r.cars) { const h = c.hitWall || 0; if (h > 2 && !(hw.get(c) > 2)) trk++; hw.set(c, h); } }
  Math.random = orig; let pot = 0, dnf = 0; for (const c of r.cars) { pot += (c.lap || 0) * T.len + (c.q ? c.q.s : 0); if (c.wreck && c.wreck.dnf) dnf++; }
  return { n: r.cars.length, vr, trk, pot: Math.round(pot / r.cars.length), dnf };
}
let slabo = 0;
for (const id of ids) { const log = console.log, w0 = console.warn; console.log = console.warn = () => {};
  let W; try { W = buildWorld(C, id, { density: 1, tier: 2, pred: (ctx) => vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/trki/predmeti.js'), 'utf8') + '\n;globalThis.TRKI_PREDMETI = TRKI_PREDMETI;', ctx) }); } finally { console.log = log; console.warn = w0; }
  if (W.T.setGround && W.out.groundH) W.T.setGround(W.out.groundH);
  const T = W.T, props = W.out.props || [], floor = W.out.propFloor || null, q = {}, K = [];
  if (DIRKA) { const brez = props.filter(p => p && p.kind !== 'trdno'); brez.tla = props.tla; const a = dirka(T, props, floor), b = dirka(T, brez, floor);
    const f = (x) => `vrnjenih ${x.vr}×, močnih trkov ${x.trk}, odstopov ${x.dnf}, povprečna pot ${x.pot} m`;
    console.log(`${id} (${a.n} avtov, ${SEC} s): s trdnimi predmeti ${f(a)} | brez njih ${f(b)}`); if (a.vr > b.vr + 1 || a.dnf > b.dnf || a.pot < 0.97 * b.pot) slabo++; continue; }
  for (const p of props) { if (!p || p.kind !== 'trdno' || !p.drevo) continue; T.query(p.x, p.z, -1, q); if (!(q.i >= 0) || Math.abs(q.d) > T.w + 12) continue; const m = q.s - T.startS; if (T.open && (m < 60 || m > T.finishS - T.startS - 60)) continue; K.push({ x: p.x, z: p.z, s: q.s, d: q.d, m: Math.round(m) }); }
  K.sort((a, b) => Math.abs(a.d) - Math.abs(b.d)); let n = 0;
  for (const c of K) { const list = props.filter(p => Math.hypot(p.x - c.x, p.z - c.z) < 60); list.tla = props.tla;
    const a = poskus(T, list, floor, c, 'plin'); if (!a.hit) continue;
    const b = poskus(T, list, floor, c, 'nic'), ai = poskus(T, list, floor, c, 'ai');
    const f = (x) => !x ? 'ni tekmecev' : `${x.ok ? 'ok' : x.gumb ? 'ok (gumb Na progo)' : 'SLABO'} (vrnjen ${x.resc}×, na cesti po ${x.tRoad < 0 ? '—' : x.tRoad.toFixed(1) + ' s'}, na koncu ${x.d.toFixed(1)} m od osi, ${(x.v * 3.6).toFixed(0)} km/h)`;
    console.log(`${id} drevo pri ${c.m} m, ${Math.abs(c.d).toFixed(1)} m od osi (cesta ±${T.w.toFixed(1)}): igralec vzvratno in naprej ${f(a)} | brez vnosa ${f(b)} | tekmec ${f(ai)}`);
    for (const x of [a, b, ai]) if (x && !x.ok && !x.gumb) slabo++;
    if (++n >= 3) break; }
  if (!n) console.log(`${id}: ni velikega drevesa, v katero bi avto s ceste trčil (${K.length} v pasu)`); }
process.exit(slabo ? 1 : 0);
