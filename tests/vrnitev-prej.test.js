// Put back on the road sooner where the ground falls away right beside it and nothing is drawn to hold a car (def.ledge, js/core.js Race._offRoad;
// the user's decision of 31. 12. 2026): Canaries before the start on the right, Pikes Peak (asphalt and gravel) by the reservoir on the right. A car
// off the road keeps the road's height, so there it hung up to 7 m in the air for over a second until the 10 m rule put it back. Against the ground
// the world draws (tests/lib/svet.js); everywhere else the old rule stays.
//   node tests/vrnitev-prej.test.js [canaries|pikes|pikesg]
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore(), orig = Math.random;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

// a, b: the stretch (m after the start line), side 1 right; deep: how far below the road (m) counts as hanging; before: how long (s) the worst ride
// hung with no def.ledge, at least; also: stretches a wall already holds a car on (Canaries' left by the start, no def.ledge), hung no longer than 0.5 s
const PLACES = {
  canaries: { a: -105, b: -50, side: 1, deep: 1.5, before: 0.9, also: [[-5, 45, -1]] },
  pikes: { a: 182.5, b: 250, side: 1, deep: 1, before: 0.9 },
  pikesg: { a: 182.5, b: 250, side: 1, deep: 1, before: 0.9 },
};
const only = process.argv[2];
for (const id of Object.keys(PLACES)) {
  if (only && only !== id) continue;
  const p = PLACES[id], def = C.TRACKS.find(d => d.id === id), T = new C.Track(def), T0 = new C.Track(Object.assign({}, def, { ledge: null }));
  Math.random = seeded(1); const groundH = buildWorld(C, id).out.groundH; Math.random = orig;
  // off the road at v m/s, turned by turn from its direction (v 0: standing lat m from the road's middle): the longest hang, put back or not
  const ride = (T, m, side, lat, turn, v) => {
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(T.startS + m), h = T.hd[i] + side * turn, d = side * lat; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    const e = { m, over: 0, up: 0, fall: false };
    for (let k = 0; k < 360 && !P.offN && !P.fall; k++) {
      Math.random = seeded(100 + k); P.inThr = v ? 0.6 : 0; P.inBrk = v ? 0 : 1; P.inSteer = 0; r.step(DT); if (P.offN) break;
      if (Math.abs(P.q.d) < T.w + 1) continue;   // (its middle still over the road or its edge)
      const u = P.y - groundH(P.x, P.z); if (u > p.deep) e.over += DT; e.up = Math.max(e.up, u);
    }
    Math.random = orig; e.fall = !!P.fall; e.put = P.offN || 0; const q = T.query(P.x, P.z, P.q.i, {}); e.on = Math.abs(q.d) < T.w; e.dmg = P.dmg; return e;
  };
  const rides = (T, a, b, side) => { const A = []; for (let m = a - 10; m <= b; m += 6) for (const [turn, v] of [[0.35, 18], [0.8, 12], [0.15, 25]]) A.push(ride(T, m, side, T.w - 1.5, turn, v)); return A; };
  const worst = (A) => A.reduce((x, y) => y.over > x.over ? y : x), txt = (e) => `${e.over.toFixed(2)} s at ${e.m}, ${e.up.toFixed(1)} m up`;
  const now = rides(T, p.a, p.b, p.side), old = rides(T0, p.a, p.b, p.side), w = worst(now), w0 = worst(old);
  check(`${id}: beside the drop (${p.a} to ${p.b} m on the right) no car hangs over ${p.deep} m in the air for more than 0.4 s`, w.over <= 0.4, `${now.length} rides, the worst ${txt(w)}`);
  check(`${id}: without def.ledge it did, so the rides reach the drop`, w0.over >= p.before, `the worst ${txt(w0)}`);
  check(`${id}: there it is put back on the road, none falls`, now.every(e => !e.fall && (!e.put || e.on)) && now.filter(e => e.put).length > 20, `${now.filter(e => e.put).length} of ${now.length} put back`);
  // standing: past the line put back, on the road's edge not
  const L = T.ledge && T.ledge[p.side > 0 ? 1 : 0], deep = []; for (let m = p.a; L && m <= p.b; m += 5) { const e = L[T.idx(T.startS + m)]; if (e > 0 && e < T.w + T.unf[0] - 1) deep.push([m, e]); }
  check(`${id}: standing past the line a car is put back, standing on the road's edge it stays`, deep.length >= 7 && deep.every(([m, e]) => ride(T, m, p.side, e + 0.3, 0, 0).put && !ride(T, m, p.side, T.w - 0.6, 0, 0).put), `${deep.length} places`);
  // only there: no line anywhere else
  let out = 0; for (const k of [0, 1]) for (let i = 0; T.ledge && i < T.N; i++) { const m = i * T.ds - T.startS; if (T.ledge[k][i] > 0 && (k !== (p.side > 0 ? 1 : 0) || m < p.a - 0.01 || m > p.b + 0.01)) out++; }
  check(`${id}: everywhere else the old rule (no line outside the stretch)`, !!T.ledge && out === 0, `${out} samples outside`);
  for (const [a, b, side] of p.also || []) { const x = worst(rides(T, a, b, side)); check(`${id}: ${a} to ${b} m on the ${side > 0 ? 'right' : 'left'} the wall drawn holds a car before the drop`, x.over <= 0.5, `the worst ${txt(x)}`); }
}
console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
