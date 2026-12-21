#!/usr/bin/env node
// Štajerska, Avstrija: odseki ograd (RBR_WIDE v js/tracks/rbring.js) iz OpenStreetMap (ODbL): zidovi in zidovi iz gum ob progi.
//   node tools/rbring/ograde.mjs a.osm [--izpis]      (a.osm: isti izsek kot za obcestje.py; --izpis: še tabela po 20 m)
// Na vsakih 20 m proge gre žarek pravokotno od osi do prvega zidu v OSM (najbližji v 20 m); razlika do ograde igre (brez def.wide) je premik v metrih
// (+ navzven, - navznoter). Meje: najmanj MIN in največ MAX od osi, teren ob novi ogradi do DH nad ali pod cesto, bližje svojemu kot
// drugemu kraku proge, ob boksih nič; razlike pod MRTVO ostanejo (natančnost OSM). Sosednji ogradi (20 m) se razlikujeta za največ SKOK.
// Na notranji strani ovinka največ ZNOTRAJ polmera in toliko položnejša (sicer ograda avtu nasproti priteče prehitro in gre čeznjo).
// Ustje stranske ceste (def.stranske; World.cesta jo položi le, če ograjo prečka do 30 m od roba asfalta): kjer bi cesta ostala dlje
// znotraj ograde (v prvih USTJE m je črta ne spusti ven), ograda pri vozlih ob njej ostane ROB m pred robom ceste (nikoli znotraj ograde igre).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { loadCore } = createRequire(import.meta.url)('../../tests/lib/core.js');
const STEP = 20, MIN = 9.5, MAX = 34, DH = 2, MRTVO = 1.5, SKOK = 6, ZNOTRAJ = 0.6, USTJE = 26, ROB = 1.5;
const KX = 75353.15949127, X0 = -1112598.04951444, KZ = -111274.36060477, Z0 = 5254375.64618563;   // (kot v obcestje.py)
const C = loadCore(), def = { ...C.TRACKS.find(d => d.id === 'rbring'), wide: undefined }, T = new C.Track(def), { N, ds, len } = T;
const xml = readFileSync(process.argv[2], 'utf8'), at = (s, k) => { const m = s.match(new RegExp(` ${k}="([^"]*)"`)); return m && m[1]; };
const P = new Map(); for (const m of xml.matchAll(/<node [^>]*>/g)) P.set(at(m[0], 'id'), [KX * at(m[0], 'lon') + X0, KZ * at(m[0], 'lat') + Z0]);
const seg = [];
for (const m of xml.matchAll(/<way [^>]*>([\s\S]*?)<\/way>/g)) {
  const b = m[1].match(/k="barrier" v="(wall|tyres)"/); if (!b) continue;
  const p = [...m[1].matchAll(/<nd ref="(\d+)"/g)].map(q => P.get(q[1])).filter(Boolean);
  for (let k = 1; k < p.length; k++) seg.push([...p[k - 1], ...p[k], b[1]]);
}
const D = def.dem, B = Buffer.from(D.b64, 'base64');
const dem = (x, z) => { const u = (x - D.x0) / D.cell, v = (z - D.z0) / D.cell, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = (p, q) => D.lo + B[q * D.nx + p] * D.step;
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
const ray = (i, sd) => { const ox = T.px[i], oz = T.pz[i], dx = T.nx[i] * sd, dz = T.nz[i] * sd; let best = null;
  for (const [ax, az, bx, bz, kind] of seg) { const ex = bx - ax, ez = bz - az, det = ex * dz - dx * ez; if (Math.abs(det) < 1e-9) continue;
    const wx = ax - ox, wz = az - oz, t = (ex * wz - ez * wx) / det, u = (dx * wz - dz * wx) / det;
    if (u >= 0 && u <= 1 && t > 3 && t < 72 && (!best || t < best.t)) best = { t, kind }; }
  return best; };
// the nearest wall of five rays over the 20 m around d (never past a wall between two knots); none (a gap, > 72 m): the nearer of the next ones
const near = (d, sd) => { for (let e = 10; e <= 50; e += 10) { let b = null; for (let q = -e; q <= e; q += 5) { const h = ray(T.idx(T.startS + d + q), sd); if (h && (!b || h.t < b.t)) b = h; } if (b) return b; } return { t: MAX, kind: 'brez' }; };
// how far out (m from the centre) the barrier may stand at sample i: flat enough, and nearer to its own stretch of road than to any other
const reach = (i, sd, from, to) => { let o = from;
  for (let q = from + 0.5; q <= to; q += 0.5) {
    const x = T.px[i] + T.nx[i] * sd * q, z = T.pz[i] + T.nz[i] * sd * q;
    if (Math.abs(dem(x, z) - T.hy[i]) > DH) return [o, 'teren'];
    for (let j = 0; j < N; j++) { const g = Math.abs(((j - i + N * 1.5) % N) - N / 2) * ds, r = Math.hypot(T.px[j] - x, T.pz[j] - z); if (r < (g > 60 ? q + 3 : q - 0.6)) return [o, 'krak']; }
    o = q;
  }
  return [o, '']; };
// a side road of def.stranske along its first metres: [m along it, m after the start line, m from the centre, side, sample] every 0.5 m
const roads = (def.stranske || []).map(row => { const xy = row[6], S = []; let u = 0;
  for (let k = 0; k + 3 < xy.length; k += 2) { const L = Math.hypot(xy[k + 2] - xy[k], xy[k + 3] - xy[k + 1]);
    for (let t = 0; t < L; t += 0.5) { const x = xy[k] + (xy[k + 2] - xy[k]) * t / L, z = xy[k + 1] + (xy[k + 3] - xy[k + 1]) * t / L; let m = 1e18, j = 0;
      for (let i = 0; i < N; i++) { const r = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (r < m) { m = r; j = i; } }
      S.push([u + t, (((j - T.idx(T.startS)) * ds) % len + len) % len, Math.sqrt(m), (x - T.px[j]) * T.nx[j] + (z - T.pz[j]) * T.nz[j] >= 0 ? 1 : -1, j]); }
    u += L; }
  const o = S.findIndex(p => p[2] > T.wAt(p[4])); if (o < 0) return null;
  return { d: row[0], hw: Math.max(1.2, row[3] / 2), sd: S[Math.min(S.length - 1, o + 4)][3], S: S.filter(p => p[0] >= S[o][0] && p[0] <= S[o][0] + USTJE) }; }).filter(Boolean);
// the knots a road that the line A (m from the centre at the knots) would not let out passes: [knot, the most the line may stand there]
const mouths = (A, R, sd) => { const n = A.length, caps = [], line = (d) => { const f = d / STEP, a = Math.floor(f); return A[a % n] + (A[(a + 1) % n] - A[a % n]) * (f - a); };
  for (const r of roads) { if (r.sd !== sd || r.S.some(p => p[2] >= line(p[1]))) continue;
    for (let k = 0; k < n; k++) { const p = r.S.filter(p => Math.abs(p[1] - R[k].d) <= 2).sort((a, b) => Math.abs(a[1] - R[k].d) - Math.abs(b[1] - R[k].d))[0]; if (p) caps.push([k, Math.max(R[k].g, p[2] - r.hw - ROB), r.d]); } }
  return caps; };
const nK = Math.floor(len / STEP), out = {}, tab = [];
for (const sd of [-1, 1]) {
  const bar = sd < 0 ? T.bl : T.br, R = [];
  for (let k = 0; k <= nK; k++) {
    const d = k * STEP, i = T.idx(T.startS + d), h = near(d, sd), g = bar[i]; let t = h.t, why = h.kind;
    if (sd > 0 && (d < def.pit[2] + 60 || d > len + def.pit[1] - 60)) { R.push({ d, g, h, m: 0, why: 'boksi' }); continue; }
    if (t > MAX) { t = MAX; why = 'MAX'; } if (t < MIN) { t = MIN; why = 'MIN'; }
    if (t > g) { const [o, w] = reach(i, sd, g, t); if (w) { t = o; why = w; } }
    R.push({ d, g, h, m: t - g, why });
  }
  const n = R.length;
  // the line itself (m from the centre) turns by at most SKOK from knot to knot: only pulled in, never past OSM's line
  // (kin: the tightest bend to this side within 20 m, 1/m: there the barrier no farther than ZNOTRAJ of the radius, its line as much flatter)
  const kin = R.map(r => { let m = 0; for (let q = -20; q <= 20; q += 2) m = Math.max(m, sd * T.k[T.idx(T.startS + r.d + q)]); return m; });
  let A = R.map((r, k) => r.m > 0 && kin[k] > 0 ? Math.max(r.g, Math.min(r.g + r.m, ZNOTRAJ / kin[k])) : r.g + r.m);
  for (const [k, v, d] of mouths(A, R, sd)) if (v < A[k]) { A[k] = v; R[k].why = 'ustje ' + d; }
  const sk = (k, j) => SKOK * Math.max(0.35, 1 - Math.max(kin[k], kin[j]) * Math.min(A[k], A[j]));
  for (let q = 0; q < 12; q++) A = A.map((v, k) => { if (R[k].why === 'boksi') return v; const a = (k + n - 1) % n, b = (k + 1) % n; return Math.min(v, A[a] + sk(k, a), A[b] + sk(k, b)); });
  let M = R.map((r, k) => A[k] - r.g);
  M = M.map(m => Math.abs(m) < MRTVO ? 0 : Math.round(m * 2) / 2);
  for (const [, , d] of mouths(R.map((r, k) => r.g + M[k]), R, sd)) console.error(`ustje ${d}: ograda ceste ne spusti ven v ${USTJE} m`);
  R.forEach((r, k) => tab.push(`${sd < 0 ? 'L' : 'D'} ${String(r.d).padStart(4)} igra ${r.g.toFixed(1).padStart(5)} OSM ${r.h ? r.h.t.toFixed(1).padStart(5) + ' ' + r.h.kind.padEnd(5) : '    -      '} premik ${M[k].toFixed(1).padStart(5)} → ${(r.g + M[k]).toFixed(1).padStart(5)} ${r.why}`));
  out[sd] = M;
}
if (process.argv.includes('--izpis')) console.log(tab.join('\n'));
const runs = [];
for (const sd of [-1, 1]) { let r = null; out[sd].forEach((m, k) => { if (!m) { r = null; return; } if (!r) runs.push(r = [sd, k * STEP, []]); r[2].push(m); }); }
console.log('  const RBR_WIDE = [\n' + runs.map(([s, d, M]) => `    [${s}, ${d}, [${M.join(', ')}]],`).join('\n') + '\n  ];');
