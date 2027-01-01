'use strict';
/* Zürich: the trams' tracks at the race, laid where OSM has them (c OpenStreetMap contributors, ODbL), written into js/world-zurich.js:
     ownO  per stretch and track of ZH7.own the track's offset from the race's middle (+ right): [metres of the lap, cm, ...], linear between
     cross the pieces across and beside the race road: every vertex on OSM's own
   node tools/zurich/tiri.js <osm.json of tiri-osm.py> [--write]    (without --write: only the table before | after) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), FILE = path.join(ROOT, 'js/world-zurich.js');
const { loadCore } = require(path.join(ROOT, 'tests/lib/core.js'));
const O = JSON.parse(fs.readFileSync(process.argv[2])), WRITE = process.argv.includes('--write');
const C = loadCore(), T = new C.Track(C.TRACKS.find(t => t.id === 'zurich')), L = T.len, ds = L / T.N;
let src = fs.readFileSync(FILE, 'utf8');
const a0 = src.indexOf('const ZH7 = {'), b0 = src.indexOf('\n  // ---- the things themselves', a0);
const ZH7 = vm.runInNewContext('(' + src.slice(a0 + 12, b0).replace(/;\s*$/, '') + ')');
// the lines of a way: by the tram routes that use it
const REF = {}; for (const id in O.rels) for (const m of O.rels[id].m) if (m[0] === 'way') (REF[m[1]] = REF[m[1]] || new Set()).add(O.rels[id].t.ref);
const segs = []; for (const id in O.ways) { const w = O.ways[id]; if (w.t.railway !== 'tram') continue; const p = w.n.map(n => O.nodes[n]);
  for (let i = 1; i < p.length; i++) if (p[i] && p[i - 1]) segs.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], REF[id]]); }
const at = (d) => { const f = ((d % L) + L) % L / ds, i = Math.floor(f) % T.N, j = (i + 1) % T.N, t = f - Math.floor(f), l = (a) => a[i] + (a[j] - a[i]) * t; return { x: l(T.px), z: l(T.pz), nx: l(T.nx), nz: l(T.nz), tx: l(T.tx), tz: l(T.tz) }; };
// OSM's track nearest to the offset o on the race's cross-section at d (line: only that line's)
function lat(d, o, lim, line) { const p = at(d); let b = null;
  for (const s of segs) { if (line && !(s[4] && s[4].has(line))) continue; const mx = s[0] - p.x, mz = s[1] - p.z, ex = s[2] - s[0], ez = s[3] - s[1], l = Math.hypot(ex, ez); if (l < 1e-3 || Math.abs(ex * p.tx + ez * p.tz) / l < 0.85) continue;
    const det = p.nx * -ez + p.nz * ex, u = (mx * -ez + mz * ex) / det, t = (p.nx * mz - p.nz * mx) / det; if (t < -1e-6 || t > 1 + 1e-6 || Math.abs(u - o) > lim) continue; if (b === null || Math.abs(u - o) < Math.abs(b - o)) b = u; }
  return b; }
const LINE = { 5690: '11' };   // (where the lines part: the tracks that stay in the race's street)
const val = (t, d) => { let k = 0; while (k + 4 < t.length && t[k + 2] < d) k += 2; const f = Math.max(0, Math.min(1, (d - t[k]) / (t[k + 2] - t[k]))); return (t[k + 1] + (t[k + 3] - t[k + 1]) * f) / 100; };
const old = ZH7.ownO, ownO = [], rows = [];
ZH7.own.forEach(([a, b, ...oo], q) => { const off = oo.length ? oo : [-1.5, 1.5]; ownO.push(off.map((o, j) => {
  const P = []; let prev = o; for (let d = a; ; d = Math.min(b, d + 1)) { const u = lat(d, prev, 0.7, LINE[a]) ?? lat(d, o, 1.6, LINE[a]); if (u !== null) { P.push([d, u]); prev = u; } else rows.push([d, o, 'no track in OSM']); if (d >= b) break; }
  const keep = [0, P.length - 1], go = (i, k) => { let m = 0.03, mi = -1; for (let e = i + 1; e < k; e++) { const v = P[i][1] + (P[k][1] - P[i][1]) * (P[e][0] - P[i][0]) / (P[k][0] - P[i][0]), r = Math.abs(v - P[e][1]); if (r > m) { m = r; mi = e; } } if (mi > 0) { keep.push(mi); go(i, mi); go(mi, k); } };
  go(0, P.length - 1); const t = keep.sort((x, y) => x - y).flatMap(k => [+P[k][0].toFixed(1), Math.round(P[k][1] * 100)]);
  // the table: pieces of ~100 m, the greatest distance before and after
  const n = Math.max(1, Math.round((b - a) / 100)); for (let k = 0; k < n; k++) { const x0 = a + (b - a) * k / n, x1 = a + (b - a) * (k + 1) / n; let m0 = 0, m1 = 0; for (const [d, u] of P) if (d >= x0 && d <= x1) { m0 = Math.max(m0, Math.abs(u - (old ? val(old[q][j], d) : o))); m1 = Math.max(m1, Math.abs(u - val(t, d))); } rows.push([Math.round(x0) + '-' + Math.round(x1), o, m0.toFixed(2), m1.toFixed(2)]); }
  return t; })); });
// a point's nearest place on OSM's tracks (a node within 1 m first)
const NODE = []; for (const id in O.ways) if (O.ways[id].t.railway === 'tram') for (const n of O.ways[id].n) if (O.nodes[n]) NODE.push(O.nodes[n]);
const near = (x, z) => { let b = 1e9, r = null; for (const s of segs) { const dx = s[2] - s[0], dz = s[3] - s[1], l2 = dx * dx + dz * dz || 1e-9, u = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / l2)), px = s[0] + dx * u, pz = s[1] + dz * u, d = Math.hypot(x - px, z - pz); if (d < b) { b = d; r = [px, pz]; } } return [b, r]; };
const cross = ZH7.cross.map((p, k) => { const o = []; let m0 = 0, m1 = 0; for (let i = 0; i < p.length; i += 2) { const x = p[i] / 10, z = p[i + 1] / 10, [d, r] = near(x, z); m0 = Math.max(m0, d); let e = 1, g = r; for (const n of NODE) { const q = Math.hypot(n[0] - x, n[1] - z); if (q < e) { e = q; g = n; } }
    const X = Math.round(g[0] * 10), Z = Math.round(g[1] * 10); if (o.length && o[o.length - 2] === X && o[o.length - 1] === Z) continue; m1 = Math.max(m1, near(X / 10, Z / 10)[0]); o.push(X, Z); }
  if (m0 > 0.3) rows.push(['cross ' + k, '', m0.toFixed(2), m1.toFixed(2)]); return o; });
for (const r of rows) console.log(r.join('\t'));
if (WRITE) { const put = (key, v) => { const re = new RegExp('\\n  ' + key + ': \\[.*\\],\\n'), l = '\n  ' + key + ': ' + JSON.stringify(v).replace(/([\]\d]),(?=\[)/g, '$1, ') + ',\n'; if (re.test(src)) src = src.replace(re, () => l); else src = src.replace(/(\n  own: \[.*\],)\n/, (_, m) => m + l); };
  put('cross', cross); put('ownO', ownO); fs.writeFileSync(FILE, src); console.log('wrote', FILE, JSON.stringify(ownO).length); }
