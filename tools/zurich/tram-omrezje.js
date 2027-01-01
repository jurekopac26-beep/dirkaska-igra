'use strict';
// The tram routes for the race with traffic on Zürich (js/tramvaj.js, Tramvaj.NET.zurich): node tools/zurich/tram-omrezje.js <osm.json> [--write]
// osm.json: from tools/zurich/tiri-osm.py (OSM API 0.6, © OpenStreetMap contributors, ODbL). A route = the piece of a tram route relation (its ways in
// order, so the right track, the right turnouts and the right direction) within REACH m of the race road; every point is an OSM node of the track.
// Written: n the line number (route_ref / ref in OSM), p the track in decimetres [x0, z0, dx, dz, ...], st the stops (railway=tram_stop nodes on
// the track) as metres from the start of the piece.
const fs = require('fs'), path = require('path');
const { loadCore } = require('../../tests/lib/core.js');
const O = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const C = loadCore(), T = new C.Track(C.TRACKS.find(t => t.id === 'zurich'));
const REACH = 150, MIN = 380;
// [relation, which of its pieces, the last metre]: the pieces that run along the race road or cross it once; left out: both directions through the narrow
// Poststrasse at Paradeplatz (they run slantwise through the barrier for 85 m, and the race is the heaviest to draw there) and the right track of the
// Quaibrücke (on the barrier itself for 130 m): line 11 towards it ends at its stop before the bridge
const PICK = [[53911, 1], [2807094, 0], [2807094, 1, 0, 480], [48681, 0], [2807069, 0], [49167, 1, 1124], [2807065, 0, 0, 530], [34913, 1], [2807066, 0]];
const near = (x, z) => { let b = 1e9, bi = 0; for (let i = 0; i < T.N; i += 2) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < b) { b = d; bi = i; } } return { d: Math.sqrt(b), i: bi }; };
function chains(rel) {
  const W = rel.m.filter(m => m[0] === 'way' && !/platform/.test(m[2] || '')).map(m => O.ways[m[1]] && O.ways[m[1]].n.slice()), out = [];
  let cur = null;
  for (const w of W) {
    if (!w) { cur = null; continue; }
    if (cur && w[0] === cur[cur.length - 1]) cur.push(...w.slice(1));
    else out.push(cur = w.slice());
  }
  return out;
}
const routes = [];
// first: the first metres left out (on the Quaibrücke the tram would run towards the racers, on their half of the road, for 215 m)
const cut = (run, m) => { let l = 0, k = 1; for (;; k++) { const a = run.p[k - 1], b = run.p[k], q = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l + q > m) { const f = (m - l) / q; run.p = [[a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], ...run.p.slice(k)]; break; } l += q; }
  run.L -= m; run.st = run.st.map(u => u - m).filter(u => u > 0); };
for (const [id, no, last, first] of PICK) {
  const r = O.rels[id]; let k = 0;
  for (const ch of chains(r)) {
    const P = ch.map(n => O.nodes[n]).filter(Boolean);
    let run = null;
    const end = () => { if (run && run.L >= MIN && k++ === no) { run.end = last; if (first) cut(run, first); routes.push(run); } run = null; };
    P.forEach((p, i) => {
      const q = near(p[0], p[1]);
      if (q.d > REACH) return end();
      if (!run) run = { id, n: r.t.ref, L: 0, p: [[p[0], p[1]]], st: [], on: [] };
      else { const a = run.p[run.p.length - 1], l = Math.hypot(p[0] - a[0], p[1] - a[1]); if (l > 0.05) { run.L += l; run.p.push([p[0], p[1]]); } }
      if (p[2] && p[2].railway === 'tram_stop') run.st.push(Math.round(run.L));
      if (q.d < T.wAt(q.i)) { const s = q.i * T.ds, l = run.on[run.on.length - 1]; if (l && Math.abs(l[1] - s) < 80) l[1] = s; else run.on.push([s, s]); }
    });
    end();
  }
}
const enc = p => { const o = []; let x = 0, z = 0; for (const [a, b] of p) { const u = Math.round(a * 10), v = Math.round(b * 10); o.push(u - x, v - z); x = u; z = v; } return o; };
for (const r of routes) console.log(r.id, 'line', r.n, r.L.toFixed(0) + ' m', r.p.length + ' pts', 'stops', r.st.join(','), 'race', r.on.map(q => q.map(v => v.toFixed(0)).join('>')).join(' '));
const txt = '[\n' + routes.map(r => `    { n: '${r.n}',${r.end ? ` end: ${r.end},` : ''} st: [${r.st}], p: [${enc(r.p)}] }`).join(',\n') + '\n  ]';
if (process.argv.includes('--write')) {
  const f = path.join(__dirname, '../../js/tramvaj.js'), s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('/*ZURICH*/'), b = s.indexOf('/*/ZURICH*/');
  if (a < 0 || b < 0) throw new Error('markers missing');
  fs.writeFileSync(f, s.slice(0, a + 10) + txt + s.slice(b)); console.log('written', txt.length, 'bytes');
}
