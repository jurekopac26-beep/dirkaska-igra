// Harju, Finska: the Jyväskylä city special stage on the Harju ridge at its real scale (point-to-point, one run, 2.47 km from flag to flag;
// docs/proge/harju.md). The track's identity (a time-trial rally stage, a test track (frozen 22. 12. 2026, the user's decision), not one waiting for a choice, the road 4 m half-width);
// the named places in their order from the start (the 12 that every version of the track keeps, 16 or more in all), each on the road with two or
// more commentator's lines; the flyover and the turn numbers, where the track has them (#1606); the three bale chicanes; the surfaces (the gravel
// stretches and the paving stones before the finish); the heights (about 43 m between the foot of the ridge and the water tower); the medals
// (gold < silver < bronze, dry and wet, the rain slower); a whole run on the autopilot, dry and in the rain.
//   node tests/harju.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'harju'), T = new C.Track(def);
const dS = (s) => s - T.startS;   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };

// 1. the track: its name (a place and its country), an open point-to-point stage of one run, 2.47 km from flag to flag (within 2 %), the
// rally and the time trial flags, a test track (frozen 22. 12. 2026, the user's decision), not one waiting for a choice, the road 4 m wide
check('track: "Harju, Finska" (English "Harju, Finland"), open, one run, a rally time trial, 2.47 km from flag to flag within 2 %, the road 4 m wide, a test track (frozen)',
  def.name === 'Harju, Finska' && def.en && def.en.name === 'Harju, Finland' && T.open && def.open === true && def.laps === 1 && def.rally === true && def.timeTrial === true
  && Math.abs(T.raceLen / 2470 - 1) < 0.02 && T.w === 4 && def.test === true && !def.pending,
  `${T.raceLen.toFixed(1)} m (${((T.raceLen / 2470 - 1) * 100).toFixed(2)} %)`);

// 2. the named places: 16 or more, in their order from the start line, each on the road and in the race length, two or more commentator's
// lines for each; among them the 12 that every version of the track keeps (only street and place names), in this order
{
  const keep = ['Yliopistonkatu', 'Prva lasnica', 'Stopnice na pobočju', 'Zavoj na makadam', 'Harjun nousu', 'Vesilinna', 'Ihantolantie', 'Harjun stadion',
    'Pitkäkatu', 'Stari bor', 'Harjun puisto', 'Löylykatu'];
  const N = def.names, got = N.map(c => c.n).filter(n => keep.includes(n));
  check('names: 16 or more, the 12 kept ones in their order (Yliopistonkatu ... Löylykatu), distances rising within the race length, two or more commentator\'s lines each',
    N.length >= 16 && got.join('|') === keep.join('|') && N.every((c, k) => c.d >= 0 && c.d <= T.raceLen && (k === 0 || c.d > N[k - 1].d) && Array.isArray(c.say) && c.say.length >= 2 && c.say.every(s => typeof s === 'string' && s.length > 5)),
    `${N.length} names: ` + N.map(c => `${c.n} ${c.d}`).join(', '));
}

// 2b. the flyover (START, places along the road, CILJ) and the turn numbers (1..N in order along the modelled road), where the track has them
if (def.fly || def.turnNos) {
  const f = def.fly || [], tn = typeof def.turnNos === 'function' ? def.turnNos(T) : [];
  check('flyover: START first, CILJ last, the places in order', f.length >= 4 && f[0][1] === 'START' && f[f.length - 1][0] === -1 && f[f.length - 1][1] === 'CILJ' && f.slice(1, -1).every((p, i, a) => p[0] > 0 && (!i || p[0] > a[i - 1][0])), `${f.length} points`);
  check('turn numbers: 1..N in order between the start and the finish', tn.length > 5 && tn.every((t, i) => t.n === i + 1 && t.s > T.startS && t.s < T.finishS && (!i || t.s >= tn[i - 1].s)), `${tn.length} turns`);
}

// 3. the three bale chicanes (576, 1634 and 1812 m): the first right, the second left, the last right, each on the road with its pace-note span
{
  const ch = def.chicanes, nt = def.notes;
  const at = ch.map(c => c[0]);
  check('chicanes: three, at ~595, ~1653 and ~1832 m, the first and the last to the right, the middle one to the left; three "chicane" pace notes at 576, 1634 and 1812 m',
    ch.length === 3 && Math.abs(at[0] - 595) < 5 && Math.abs(at[1] - 1653) < 5 && Math.abs(at[2] - 1832) < 5 && ch[0][1] < 0 && ch[1][1] > 0 && ch[2][1] < 0
    && nt.length === 3 && nt.every((x, k) => x[2] === 'chicane' && Math.abs(x[0] - [576, 1634, 1812][k]) < 5), `chicanes ${at.join(', ')} m, notes ${nt.map(x => x[0]).join(', ')} m`);
}

// 4. the surfaces: asphalt as the base, the gravel (makadam) on the ridge, in the park and by the turnaround at the north end, the paving stones in
// the last 140 m before the finish flag; the verge and walls cover the whole road
{
  const kinds = def.surf.map(s => s[2]), last = def.surf[def.surf.length - 1];
  const gravel = def.surf.filter(s => s[2] === 'makadam').reduce((a, s) => a + (s[1] - s[0]), 0);
  check('surfaces: asphalt road, three gravel stretches (~480 m in all) and the paving stones to the finish; ordered and not overlapping',
    def.roadSurface === 'asphalt' && kinds.join(',') === 'makadam,makadam,makadam,paving' && gravel > 400 && gravel < 560 && last[1] < T.finishS - T.startS + 100
    && def.surf.every((s, k) => s[0] < s[1] && (k === 0 || s[0] >= def.surf[k - 1][1])), `gravel ${Math.round(gravel)} m, ${kinds.join(',')}`);
  // the shoulder table: contiguous spans from before the start flag to past the finish flag, then the overrides at the three chicanes inside it
  const V = def.verge; let m = 1; while (m < V.length && Math.abs(V[m][0] - V[m - 1][1]) < 1) m++;
  const ov = V.slice(m);
  check('verge: the shoulder table runs without a gap from before the start flag to past the finish flag, then three overrides at the chicanes inside it',
    V[0][0] <= 0 && V[m - 1][1] >= T.raceLen && ov.length === 3 && ov.every((v, k) => v[0] >= 0 && v[1] <= V[m - 1][1] && Math.abs(v[0] - def.notes[k][0]) < 10),
    `${m} spans, ${V[0][0]} .. ${V[m - 1][1]} m, overrides at ${ov.map(v => v[0]).join(', ')} m`);
}

// 5. the widths: every tabled width between 2.8 and 5 m (a street in a town, no wider than the sweep at the avenue), rising along the stage
{
  const W = def.widths;
  check('widths: the table rises along the stage, each half-width 2.8-5 m', W.length >= 20 && W.every((w, k) => w[1] >= 2.8 && w[1] <= 5 && (k === 0 || w[0] > W[k - 1][0])), `${W.length} points`);
}

// 6. the heights (ArcticDEM, 2 m, without the trees and buildings): the lowest ~ -6 m and the highest ~ 37 m relative to the start flag, so
// ~43 m between the foot of the ridge and the water tower; the start flag 0 m, the finish ~ 4.5 m; the water tower (Vesilinna) in the high third
{
  let lo = 1e9, hi = -1e9, iHi = 0; for (let i = 0; i < T.N; i++) { if (T.hy[i] < lo) lo = T.hy[i]; if (T.hy[i] > hi) { hi = T.hy[i]; iHi = i; } }
  const ves = def.names.find(c => c.n === 'Vesilinna').d;
  check('heights: the lowest about -6 m, the highest about 37 m (~43 m between), the start flag at 0 m, the finish at about 4.5 m, the top within 250 m of Vesilinna',
    Math.abs(lo + 5.9) < 1.5 && Math.abs(hi - 37) < 1.5 && Math.abs(T.hy[T.startIdx]) < 1 && Math.abs(T.hy[T.finishIdx] - 4.5) < 1 && Math.abs(dS(iHi * T.ds) - ves) < 250,
    `lowest ${lo.toFixed(1)} m, highest ${hi.toFixed(1)} m at ${Math.round(dS(iHi * T.ds))} m, finish ${T.hy[T.finishIdx].toFixed(1)} m`);
}

// 7. the scenery data: terrain, land cover and houses (OSM) around the whole stage
{
  const g = def.scen && def.scen.dem;
  let inside = !!g; if (g) { const x1 = g.x0 + g.nx * g.cell, z1 = g.z0 + g.nz * g.cell; for (let i = 0; i < T.N; i++) if (T.px[i] < g.x0 + 100 || T.px[i] > x1 - 100 || T.pz[i] < g.z0 + 100 || T.pz[i] > z1 - 100) { inside = false; break; } }
  check('scenery: the terrain grid holds the road with 100 m to spare, one terrain byte a node, and the scenery layers are all there',
    inside && ['dem', 'far', 'water', 'bld', 'trees', 'roads', 'areas'].every(k => def.scen[k] !== undefined) && Buffer.from(g.nd, 'base64').length > 1000, g ? `dem ${g.nx}x${g.nz}` : 'no dem');
}

// 8. the medals and a whole run: one car on the autopilot against the clock (time trial, no rivals), dry and in the rain; the finish within
// the run, the medals ascending, gold = the autopilot x 1.01 (to the second above), the rain slower (the wet gold above the dry silver)
{
  const orig = Math.random, M = def.medals;
  const asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const run = (rain) => {
    Math.random = seeded(3);
    try {
      const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain }), P = r.player; r.start();
      let t = 0, k = 0, resc = 0, off = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT;
        if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } if (k % 6 === 0) off = Math.max(off, Math.abs(T.query(P.x, P.z, P.q.i, {}).d) - T.w); }
      return { fin: P.finished, time: P.finishTime, resc, off };
    } finally { Math.random = orig; }
  };
  const d = run(0), w = run(1);
  check('medals: gold < silver < bronze, dry and wet (and in the winter); the rain slower than the dry', asc(M.cs) && asc(M.wet.cs) && asc(M.winter.cs) && asc(M.winter.wet.cs)
    && M.wet.cs[0] > M.cs[0] && M.winter.cs[0] > M.cs[0] && M.winter.wet.cs[0] > M.winter.cs[0], `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s`);
  check('run: the autopilot finishes the stage dry and in the rain without a rescue, never more than 2 m past the asphalt, in 1.3-2.5 min dry and 5-25 % slower wet',
    d.fin && w.fin && !d.resc && !w.resc && d.off < 2 && w.off < 2 && d.time > 80 && d.time < 150 && w.time / d.time > 1.05 && w.time / d.time < 1.25,
    `dry ${d.time && d.time.toFixed(1)} s, wet ${w.time && w.time.toFixed(1)} s (${((w.time / d.time - 1) * 100).toFixed(1)} % slower), off ${d.off.toFixed(2)} / ${w.off.toFixed(2)} m`);
  check('medals: the dry gold within 4 % of the autopilot x 1.01 (the stock rally car), the wet gold within 6 % of the wet autopilot x 1.01',
    Math.abs(M.cs[0] / (d.time * 1.01) - 1) < 0.04 && Math.abs(M.wet.cs[0] / (w.time * 1.01) - 1) < 0.06, `gold ${M.cs[0]} / ${(d.time * 1.01).toFixed(1)} s, wet ${M.wet.cs[0]} / ${(w.time * 1.01).toFixed(1)} s`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
