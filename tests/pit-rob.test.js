// The pit road's optional outer edge and paving ends (def.pitEdge, def.pitPave; Core.Track.pitEdge, pitPaveEnd; drawn by js/world.js and
// js/world-rbring.js). A track without the two options keeps its pit lane to the number: the lane's outer edge its centre + 3.5 m, the lanes
// beside the circuit their own tapers, the paving cut where it was. With them (Aguascalientes) the outer edge runs in one even line from the
// circuit's edge to the lane's and back, and the paving beside the lane narrows to the lane's edge at both ends.
//   node tests/pit-rob.test.js
'use strict';
const { loadCore } = require('./lib/core.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 1. without the options: nothing of the two is read
{
  const plain = C.TRACKS.filter(d => d.pit && !d.pitEdge && !d.pitPave), wrong = [];
  for (const def of plain) {
    const T = new C.Track(def), J = T.pitJ(), P = def.pit; let ok = T.pitEdge(0) === null && T.pitPaveEnd(0, 10, 20) === null;
    for (let d = P[1]; ok && d <= P[2]; d += 5) { const p = T.pitAt(T.startS + d); if (p && p.lout !== p.o + 3.5) ok = false; }
    if (ok && J) for (let d = J.a; ok && d <= J.b; d += 1) {
      const u = T.pitLead(T.startS + d), want = d >= J.a && d < P[1] ? sstep(J.a, J.a + J.ta, d) : d > P[2] && d <= J.b ? sstep(J.b, J.b - J.tb, d) : -1;
      if (Math.abs(u - want) > 1e-9) ok = false; }
    if (!ok) wrong.push(def.id);
  }
  check('tracks without pitEdge and pitPave: the lane\'s outer edge its centre + 3.5 m, the lanes beside the circuit on their own tapers, no value from the two options',
    plain.length > 20 && !wrong.length, `${plain.length} tracks${wrong.length ? ', wrong: ' + wrong.join(' ') : ''}`);
}

// 2. with them: one even outer edge, the paving narrowing at its ends
for (const def of C.TRACKS.filter(d => d.pit && (d.pitEdge || d.pitPave) && !d.test && !d.pending)) {
  const T = new C.Track(def), J = T.pitJ(), P = def.pit, w0 = T.w + 0.1;
  const edge = (d) => { const u = T.pitLead(T.startS + d); if (u >= 0) return w0 + 7 * u; const p = T.pitAt(T.startS + d); return p ? p.lout : null; };
  if (def.pitEdge) {
    let step = 0, kink = 0, low = 1e9, prev = null, pprev = null;
    for (let d = J.a; d <= J.b; d += 0.5) { const e = edge(d); if (e == null) { step = 1e9; break; } low = Math.min(low, e);
      if (prev != null) step = Math.max(step, Math.abs(e - prev)); if (pprev != null) kink = Math.max(kink, Math.abs(e - 2 * prev + pprev)); pprev = prev; prev = e; }
    check(`${def.id}: the pit road's outer edge in one line from the circuit's edge to the lane and back (no step, no kink, never inside the circuit's edge)`,
      Math.abs(edge(J.a) - w0) < 0.05 && Math.abs(edge(J.b) - w0) < 0.05 && step < 0.25 && kink < 0.05 && low > w0 - 0.05,
      `ends ${edge(J.a).toFixed(2)} / ${edge(J.b).toFixed(2)} m (edge ${w0.toFixed(2)}), largest step ${step.toFixed(3)} m, bend ${kink.toFixed(4)} m per 0.5 m`);
  }
  if (def.pitPave) {
    const V = T._pave(), at = (d) => { const i = T.idx(T.startS + d); return [V[3 * i + 1], V[3 * i + 2]]; }, E = def.pitPave;
    const a = at(E[0] + 0.5), b = at(E[1] - 0.5), mid = at((E[0] + E[1]) / 2); let down = true, last = 1e9;
    for (let d = E[1] - E[2]; d <= E[1]; d += T.ds) { const x = at(d); if (x[1] - x[0] > last + 0.05) down = false; last = x[1] - x[0]; }
    check(`${def.id}: the paving beside the lane runs full width along the boxes and narrows to the lane's edge over its last ${E[2]} m at both ends`,
      a[1] - a[0] < 1.5 && b[1] - b[0] < 1.5 && mid[1] - mid[0] > 5 && down, `past the lane's edge: ${(a[1] - a[0]).toFixed(2)} m, ${(mid[1] - mid[0]).toFixed(2)} m, ${(b[1] - b[0]).toFixed(2)} m`);
  }
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
