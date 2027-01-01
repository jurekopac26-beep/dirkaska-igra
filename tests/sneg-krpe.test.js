// Snow patches on the road (P8, card 83; Core.SNKRP, snkrpPlan, Race.snp; docs/dez-sneg.md, »Zasnežene krpe«): only in a race in the snow,
// 5 to 30 % of the road, on a climb at its top, less grip and brakes there and nowhere else, the same for every race.
//   node tests/sneg-krpe.test.js
// @run 20 s
'use strict';
const { loadCore } = require('./lib/core.js'), { DT, seeded } = require('./lib/sim.js');
const C = loadCore(), K = C.SNKRP;
let bad = 0, all = 0; const check = (name, ok, d) => { all++; if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (d ? ` (${d})` : '')); };
const only = (process.env.TRACK || '').split(',').filter(Boolean), defs = C.TRACKS.filter(d => !only.length || only.includes(d.id));
const Ts = new Map(), track = (id) => { if (!Ts.has(id)) Ts.set(id, new C.Track(C.TRACKS.find(d => d.id === id))); return Ts.get(id); };

// 1. the plan on every track
{
  const out = [], top = [], got = [], none = [], off = [];
  for (const d of defs) {
    const T = new C.Track(d), P = C.snkrpPlan(T); Ts.set(d.id, T);
    if (d.test || d.pending || d.ice || d.noWinter || K.no.includes(d.id)) { if (P) off.push(d.id); continue; }
    if (!P) { none.push(d.id); continue; } got.push(d.id);
    if (P.share < 0.05 || P.share > 0.30) out.push(d.id + ' ' + P.share.toFixed(3));
    const s0 = P.runs[0][0] * T.ds, s1 = P.runs[P.runs.length - 1][1] * T.ds; if (s0 < 85 || s1 > P.L - 50) out.push(d.id + ' at the start or the finish');
    if (P.climb) { let on = 0, no = 0, a = 0, b = 0; const n = Math.floor(P.L / T.ds); for (let i = 0; i < n; i++) if (P.k[i] > 0) { on++; a += T.hy[i]; } else { no++; b += T.hy[i]; } if (!(a / on > b / no + 15)) top.push(d.id); }
  }
  check('5 to 30 % of the road, never by the start and the finish', !out.length && got.length > 0, `${got.length} tracks; ${out.join(', ')}`);
  check('every track with snow has them, the frozen ones, the ice and those without snow none', !none.length && !off.length, none.concat(off).join(', '));
  check('on a climb at its top', !top.length, top.join(', '));
}

// 2. only in the snow
{
  const mk = (o) => new C.Race(track('sosnova'), Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], phys: 'cs', seed: 3 }, o));
  check('only in the winter with rain', !mk({}).snp && !mk({ rain: 1 }).snp && !mk({ winter: true }).snp && !!mk({ winter: true, rain: 1 }).snp);
  check('the same in every race', mk({ winter: true, rain: 1, seed: 1 }).snp === mk({ winter: true, rain: 1, seed: 99 }).snp);
  const a = mk({ winter: true, rain: 1 }), keep = K.no.length; K.no.push('sosnova'); const T2 = new C.Track(track('sosnova').def), b = new C.Race(T2, { numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], phys: 'cs', seed: 3, winter: true, rain: 1 }); K.no.length = keep;
  let worse = 0, more = 0, on = 0, no = 0; for (let i = 0; i < a.vprof.length; i++) { if (a.vprof[i] > b.vprof[i] + 1e-6) more++; if (a.snp.k[i] > 0) { on++; if (a.vprof[i] < b.vprof[i] - 1e-6) worse++; } else no++; }
  check('the AI slower for them, nowhere faster', worse > 0 && !more, `slower on ${worse} of ${on} samples`);
}

// 3. the car: braking on a patch and beside it, in the two models
for (const phys of ['cs', 'nova']) {
  const T = track('silkeborg'), S = C.snkrpPlan(T), run = S.runs.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a);
  const stop = (i, o) => {
    Math.random = seeded(7); const r = new C.Race(T, Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], assist: 0, phys, seed: 3 }, o)); r.start(); const P = r.player;
    for (let k = 0; k < 200; k++) r.step(DT);
    const h = T.hd[i]; P.place(T.px[i], T.pz[i], h); P.q = T.query(P.x, P.z, i, P.q); const v0 = 13; P.vx = Math.cos(h) * v0; P.vz = Math.sin(h) * v0; P.gas = P.throttle = 0;
    const x0 = P.x, z0 = P.z; let t = 0; while (t < 12 && Math.hypot(P.vx, P.vz) > 1) { P.ctl ? 0 : 0; Object.assign(P.in || P, { th: 0, br: 1, st: 0, throttle: 0, brake: 1, steer: 0 }); r.step(DT); t += DT; }
    return Math.hypot(P.x - x0, P.z - z0);
  };
  const on = run[0] + Math.round(20 / T.ds); let free = on; const clear = (i) => { for (let j = i; j < i + 60 / T.ds; j++) if (S.k[j % T.N] > 0 || Math.abs(T.cu ? T.cu[j % T.N] : 0) > 0.01) return false; return true; }; while (!clear(free)) free++;
  const W = { winter: true, rain: 1 }, a = stop(on, W), b = stop(free, W), c = stop(free, { rain: 1 }), d = stop(on, { rain: 1 });
  check(phys + ': a longer way to stop on a patch, beside it as before, none in the summer rain', a > b * 1.15 && Math.abs(c - d) < c * 0.06, `${a.toFixed(1)} m on it, ${b.toFixed(1)} m beside; summer rain ${d.toFixed(1)} / ${c.toFixed(1)}`);
}
console.log(`\n${all - bad}/${all} passed`); process.exit(bad ? 1 : 0);
