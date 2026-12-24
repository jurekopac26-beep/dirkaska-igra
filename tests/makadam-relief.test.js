// The relief across the gravel roads (js/makadam-relief.js; the user's wish of 24. 12. 2026: »Vse makedamkse ceste naj bodo nagubane 3d kot
// makedamksa proga v indiji«): every gravel road of the list below has the surface Killar has (ruts, hollows, ridges, a gentle tilt across;
// Track.bankAt, read by the physics as it is), within Killar's limits, flat where the road must stay so (the start, the checkpoints, the
// side roads' mouths, the asphalt), tilted into its bends, and drawn as the wheels feel it. Killar keeps its own (tests/killar.test.js), the
// asphalt roads have none. The cars on the autopilot with the relief and without: node tools/makadam-relief.mjs <id>.
//   node tests/makadam-relief.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { buildWorld } = require('./lib/svet.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const MR = new Function(fs.readFileSync(path.join(__dirname, '..', 'js', 'makadam-relief.js'), 'utf8') + ';return MakadamRelief;')();
const GRAVEL = ['katu', 'pikesg'];   // (whole roads; a road with gravel stretches only comes with its own entry)
const o = { dy: 0, sl: 0 };

const K = new C.Track(C.TRACKS.find(d => d.id === 'killar')), P = new C.Track(C.TRACKS.find(d => d.id === 'pikes'));
check('Killar keeps its own relief (not the shared one), the asphalt Pikes Peak has none', K.relief && !!K.bank && !K.bankAt.makadam && !P.relief && !P.bank);

for (const id of GRAVEL) {
  const def = C.TRACKS.find(d => d.id === id), T = new C.Track(def), at = T.bankAt, W = T.w, S0 = T.startS;
  check(`${id}: the road has the relief across`, !!(T.relief && T.bank && at && at.makadam && at.features.length > 20), at ? `${at.features.length} ruts, hollows and ridges` : '');
  if (!at || !at.makadam) continue;
  // the limits of Killar (tools/killar-cesta.mjs): no deeper than 0.36 m, within the middle 60 % no steeper across than 15 %, the edges as they were
  let lo = 0, hi = 0, sl = 0, edge = 0, rough = 0, rows = 0;
  for (let s = 0; s < T.len; s += 2) { let mx = 0; rows++;
    for (let d = -W; d <= W + 1e-9; d += W / 22) { at(s, d, o); lo = Math.min(lo, o.dy); hi = Math.max(hi, o.dy); mx = Math.max(mx, Math.abs(o.dy)); if (Math.abs(d) <= at.E0) sl = Math.max(sl, Math.abs(o.sl)); }
    at(s, W, o); edge = Math.max(edge, Math.abs(o.dy)); at(s, -W, o); edge = Math.max(edge, Math.abs(o.dy)); if (mx > 0.05) rough++; }
  check(`${id}: within Killar's limits (0.36 m deep, 15 % across in the middle 60 %), the road's edges where they were`, lo >= -0.37 && hi <= 0.3 && sl <= 0.155 && edge < 1e-6,
    `${lo.toFixed(2)} to +${hi.toFixed(2)} m, steepest ${(sl * 100).toFixed(1)} %, edge ${edge.toFixed(3)} m`);
  check(`${id}: clearly there: more than 5 cm over at least a third of the road`, rough / rows > 0.33, `${Math.round(100 * rough / rows)} % of the road`);
  // flat where it must be: the start, the checkpoints, the side roads' mouths, the finish line
  const still = [[S0 - 5, S0 + 40]].concat((T.cpS || []).map(s => [s - 6, s + 6]), (def.sideRoads || []).map(r => [S0 + r[0] - 6, S0 + r[0] + 6]), T.finishS != null ? [[T.finishS - 15, T.finishS + 5]] : []);
  let flat = 0; for (const [a, b] of still) for (let s = a; s <= b; s += 1) for (let d = -W; d <= W; d += W / 8) { at(s, d, o); flat = Math.max(flat, Math.abs(o.dy)); }
  check(`${id}: flat at the start, the checkpoints, the side roads' mouths and the finish`, flat < 0.012, `${still.length} places, at the most ${(flat * 1000).toFixed(0)} mm`);
  // the tilt across leans into the bend (never out of it), nowhere over 3 %
  let out = 0, tmax = 0, bends = 0;
  for (let i = 3; i < T.N - 3; i++) { let k = 0; for (let j = -2; j <= 2; j++) k += T.k[i + j] / 5; const t = at.tilt(i * T.ds); tmax = Math.max(tmax, Math.abs(t));
    if (Math.abs(k) > 1 / 120) { bends++; if (k * t > 1e-4) out++; } }   // (k > 0 a right-hander: the right side lower, the tilt negative)
  check(`${id}: the tilt across leans into the bends, at the most 3 %`, out === 0 && tmax <= 0.03 && bends > 50, `${bends} samples in bends, ${out} leaning out, at the most ${(tmax * 100).toFixed(1)} %`);
  // drawn as the wheels feel it: the road's triangles moved to the surface (World finish -> Track.bankAt.draw), nowhere more than 6 cm off it
  const { scene, out: wo } = buildWorld(C, id), loc = MR.locator(T, 0.5), st = wo.makadamRelief;
  let tri = 0, worst = 0, off2 = 0;
  scene.traverse((m) => { if (!m.isMesh || m.isInstancedMesh) return; const g = m.geometry, p = g.attributes.position; if (!p || p.count < 3) return; const e = m.matrixWorld.elements; if (e[12] || e[13] || e[14] || e[0] !== 1) return;
    const A = p.array, I = g.index ? g.index.array : null, nt = (I ? I.length : p.count) / 3;
    for (let t = 0; t < nt; t++) { const V = [0, 1, 2].map(q => { const i = I ? I[t * 3 + q] : t * 3 + q; return [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]]; }), D = [];
      for (const v of V) { const l = loc(v[0], v[1], v[2]); if (!l || Math.abs(l.d) >= W - 0.02) { D.length = 0; break; } at(l.s, l.d, o); const h = v[1] - l.y - o.dy; if (h < -0.06 || h > 0.16) { D.length = 0; break; } D.push(o.dy); }
      if (D.length < 3) continue; tri++; let er = 0;
      for (const w of [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) { const x = w[0] * V[0][0] + w[1] * V[1][0] + w[2] * V[2][0], y = w[0] * V[0][1] + w[1] * V[1][1] + w[2] * V[2][1], z = w[0] * V[0][2] + w[1] * V[1][2] + w[2] * V[2][2];
        const l = loc(x, y, z); if (!l || Math.abs(l.d) >= W - 0.02) continue; at(l.s, l.d, o); er = Math.max(er, Math.abs(o.dy - (w[0] * D[0] + w[1] * D[1] + w[2] * D[2]))); }
      worst = Math.max(worst, er); if (er > 0.02) off2++; } });
  check(`${id}: the road is drawn on the surface the wheels feel (at the most 6 cm off it, under 2 cm over 99 %)`, !!st && st.moved > 10000 && tri > 10000 && worst < 0.06 && off2 / tri < 0.01,
    `${st ? st.moved : 0} vertices moved, ${st ? st.split : 0} meshes cut finer, ${tri} triangles, at the most ${(worst * 100).toFixed(1)} cm, over 2 cm ${(100 * off2 / tri).toFixed(2)} %`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
