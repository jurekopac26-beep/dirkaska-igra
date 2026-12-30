'use strict';
// The trams that stand at their stops (js/world-zurich.js, ZH7.tram): the eight joints of each (seven sections, js/tramvaj.js) laid on the OSM
// tracks, centred where the tram stood, the tail first. node tools/zurich/tram-stojijo.js <osm.json> [--write]
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), Tv = require(path.join(ROOT, 'js', 'tramvaj.js'));
const O = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), F = path.join(ROOT, 'js', 'world-zurich.js'), src = fs.readFileSync(F, 'utf8'), m = src.match(/\n  tram: (\[\[.*?\]\]),/), OLD = JSON.parse(m[1]);
const next = new Map(), prev = new Map(), seg = [];
for (const id in O.ways) { const w = O.ways[id]; if (w.t.railway !== 'tram') continue;
  for (let k = 1; k < w.n.length; k++) { const a = w.n[k - 1], b = w.n[k]; if (!O.nodes[a] || !O.nodes[b]) continue; const add = (p, q) => { (next.get(p) || next.set(p, []).get(p)).push(q); (prev.get(q) || prev.set(q, []).get(q)).push(p); seg.push([p, q]); }; add(a, b); if (w.t.oneway !== 'yes') add(b, a); } }
const at = n => O.nodes[n], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const segD = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], f = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [Math.hypot(p[0] - a[0] - dx * f, p[1] - a[1] - dz * f), f]; };
const out = OLD.map(f => { const J = []; for (let q = 0; q < f.length; q += 2) J.push([f[q] / 10, f[q + 1] / 10]);
  const line = p => { let b = 1e9; for (let k = 1; k < J.length; k++) b = Math.min(b, segD(p, J[k - 1], J[k])[0]); return b; }, n = J.length - 1, C = n % 2 ? [(J[(n - 1) / 2][0] + J[(n + 1) / 2][0]) / 2, (J[(n - 1) / 2][1] + J[(n + 1) / 2][1]) / 2] : J[n / 2], U = [J[n][0] - J[0][0], J[n][1] - J[0][1]];
  let s0 = null, bd = 1e9; for (const s of seg) { const a = at(s[0]), b = at(s[1]); if ((b[0] - a[0]) * U[0] + (b[1] - a[1]) * U[1] <= 0) continue; const [d, t] = segD(C, a, b); if (d < bd) { bd = d; s0 = [s, t]; } }
  const [a, b] = s0[0].map(at), P0 = [a[0] + (b[0] - a[0]) * s0[1], a[1] + (b[1] - a[1]) * s0[1]];
  const walk = (node, G) => { const L = [P0, at(node)]; let len = D(P0, L[1]); while (len < 30) { const c = (G.get(node) || []).map(k => [k, line(at(k)), D(at(k), at(node))]).sort((p, q) => Math.abs(p[1] - q[1]) > 0.05 ? p[1] - q[1] : 0); if (!c.length) throw new Error('the track ends'); node = c[0][0]; L.push(at(node)); len += c[0][2]; } return L; };
  const fw = walk(s0[0][1], next), bw = walk(s0[0][0], prev), pick = (L, d) => { for (let k = 1; k < L.length; k++) { const l = D(L[k - 1], L[k]); if (d <= l) return [L[k - 1][0] + (L[k][0] - L[k - 1][0]) * d / l, L[k - 1][1] + (L[k][1] - L[k - 1][1]) * d / l]; d -= l; } };
  let u = -Tv.LEN / 2; const r = []; for (let k = Tv.NS; k >= 0; k--) { const p = u < 0 ? pick(bw, -u) : pick(fw, u); r.push(Math.round(p[0] * 10), Math.round(p[1] * 10)); if (k) u += Tv.lenOf(k - 1); }
  let e = 0; for (let q = 0; q < r.length; q += 2) e = Math.max(e, line([r[q] / 10, r[q + 1] / 10])); if (e > 0.6) console.log('  off the old line', e.toFixed(2)); return r; });
console.log(JSON.stringify(out)); if (process.argv.includes('--write')) fs.writeFileSync(F, src.replace(m[1], JSON.stringify(out)));
