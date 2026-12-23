#!/usr/bin/env node
// Where a track's buildings (def.bld in js/tracks/<id>.js) come from, building by building: OpenStreetMap, Microsoft ML Buildings (ODbL) or
// Google Open Buildings. The track's file does not say: its rows are [x, z, length, width, angle, height, kind(, name)], the smallest
// rectangle round each footprint, taken from Overture Maps, whose every building names its source. So the rows are laid over Overture's
// buildings again (tools/stavbe-vir-prenos.py) and matched by place and size, or by how much they overlap. For each track it prints the
// buildings of OpenStreetMap, of Google, of Microsoft and of any other source (Overture has more of them, e.g. Esri), and those with no
// match. All of them stay in the track (the user's decision O-23-1, 23. 12. 2026): a source other than OSM is credited in docs/zasluge/<id>.md.
// It changes no track: it reads js/tracks/<id>.js and prints (--json also writes the lists).
//   node tools/stavbe-vir.mjs --okviri okviri.json killar rastro      the boxes to download (lon0, lat0, lon1, lat1)
//   python3 tools/stavbe-vir-prenos.py okviri.json                    the buildings of each box -> tools/proga/raw/stavbe-vir/<id>.json (not in git)
//   node tools/stavbe-vir.mjs killar rastro [--seznam] [--json izpis.json] [--podatki <dir>]      --seznam: also which buildings (row in bld)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RAW = path.join(ROOT, 'tools', 'proga', 'raw', 'stavbe-vir');
export const VIRI = { OpenStreetMap: 'osm', 'Microsoft ML Buildings': 'microsoft', 'Google Open Buildings': 'google' };

// a building with no match by place and size belongs to the one it shares at least this part of the common area with
export const PREKRIV = 0.45;

// the track's file as text: its buildings and the middle of its road (the file itself is not run)
export function beriProgo(src) {
  const list = k => { const m = src.match(new RegExp('\\b' + k + ': (\\[\\[.*?\\]\\])')); return m ? JSON.parse(m[1]) : []; };
  return { bld: list('bld'), points: list('points') };
}

// where the track's origin lies: js/geo.js, else tools/<id>/<id>.json
let GEO = null;
function geoTracks() {
  if (GEO) return GEO;
  const w = global.window; global.window = {};
  try { createRequire(import.meta.url)(path.join(ROOT, 'js', 'geo.js')); GEO = global.window.GEO.tracks; } finally { if (w === undefined) delete global.window; else global.window = w; }
  return GEO;
}
export function izhodisce(id) {
  const g = geoTracks()[id]; if (g) return { lat0: g.lat0, lon0: g.lon0 };
  const f = path.join(ROOT, 'tools', id, id + '.json');
  const c = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  if (c.lat0 == null) throw new Error(`${id}: izhodišča ni ne v js/geo.js ne v tools/${id}/${id}.json`);
  return { lat0: c.lat0, lon0: c.lon0 };
}

const RAD = Math.PI / 180, A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F);
// WGS84 -> metres from the origin, x east, z south (as Geo in tools/proga/lib.py)
export function vMetre({ lat0, lon0 }) {
  const w = 1 - E2 * Math.sin(lat0 * RAD) ** 2, kx = RAD * A / Math.sqrt(w) * Math.cos(lat0 * RAD), kz = RAD * A * (1 - E2) / w ** 1.5;
  const f = ([lon, lat]) => [(lon - lon0) * kx, (lat0 - lat) * kz];
  f.nazaj = ([x, z]) => [lon0 + x / kx, lat0 - z / kz];
  return f;
}

// the smallest rectangle round a ring: { x, z, L, W, a }, L >= W, a the direction of L
export function okvir(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) continue;
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(a), s = Math.sin(a);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of ring) { const u = x * c + z * s, v = z * c - x * s; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    const pl = (u1 - u0) * (v1 - v0);
    if (!best || pl < best.pl - 1e-6) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2, l = u1 - u0, w = v1 - v0; best = { pl, x: u * c - v * s, z: u * s + v * c, L: Math.max(l, w), W: Math.min(l, w), a: l >= w ? a : a + Math.PI / 2 }; }
  }
  return best;
}
export const kot = ([x, z, L, W, a]) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => [x + i * L / 2 * Math.cos(a) - j * W / 2 * Math.sin(a), z + i * L / 2 * Math.sin(a) + j * W / 2 * Math.cos(a)]);

const ploscina = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(s) / 2; };
// the part of the common area (0 to 1) that a rectangle of the track and a ring share: the ring is cut by the rectangle's four sides
export function prekrivanje(q, ring) {
  const [x, z, L, W, a] = q, c = Math.cos(a), s = Math.sin(a); let r = ring.map(p => [(p[0] - x) * c + (p[1] - z) * s, (p[1] - z) * c - (p[0] - x) * s]);
  for (const [k, sg, m] of [[0, 1, L / 2], [0, -1, L / 2], [1, 1, W / 2], [1, -1, W / 2]]) {
    const out = [];
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const p = r[j], n = r[i], dp = m - sg * p[k], dn = m - sg * n[k];
      if (dp >= 0 !== dn >= 0) { const t = dp / (dp - dn); out.push([p[0] + t * (n[0] - p[0]), p[1] + t * (n[1] - p[1])]); }
      if (dn >= 0) out.push(n);
    }
    r = out; if (!r.length) return 0;
  }
  const skupno = ploscina(r); return skupno / (L * W + ploscina(ring) - skupno);
}

// The track's frame over the map's: x' = a x + b z + c, z' = d x + e z + f. The origins in js/geo.js are fitted by the heights, some tens of
// metres off and turned (Killar), and the older tracks used a sphere's metres: so the frame is found from the buildings themselves. Pairs of
// the same size vote for a turn (steps of 0.25 degrees to 8) and a shift (cells of 10 m); from the winner least squares with ever closer pairs.
export function poravnaj(bld, vrste) {
  const V = vrste.map(r => r.o), pari = [];
  bld.forEach((q, i) => V.forEach(o => { if (Math.abs(o.L - q[2]) < 0.12 && Math.abs(o.W - q[3]) < 0.12) pari.push([i, o]); }));
  let best = { n: 0 };
  for (let g = 0; g <= 64; g++) {
    const th = (g % 2 ? -1 : 1) * Math.ceil(g / 2) * 0.25 * RAD, c = Math.cos(th), s = Math.sin(th), H = new Map();
    for (const [i, o] of pari) {
      const tx = bld[i][0] - (o.x * c - o.z * s), tz = bld[i][1] - (o.x * s + o.z * c), cx = Math.floor(tx / 10), cz = Math.floor(tz / 10);
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = (cx + a) + ',' + (cz + b); let e = H.get(k); if (!e) H.set(k, e = new Set()); e.add(i); if (e.size > best.n) best = { n: e.size, m: [c, -s, (cx + a) * 10, s, c, (cz + b) * 10] }; }
    }
  }
  if (best.n < 5) return null;
  let m = best.m, n = 0;
  for (const lim of [25, 15, 8, 5, 3, 2, 2, 2]) {
    // (normal equations of least squares, x' and z' with the same matrix)
    const S = [0, 0, 0, 0, 0, 0], X = [0, 0, 0], Z = [0, 0, 0]; n = 0;
    for (const [i, o] of pari) { const ex = m[0] * o.x + m[1] * o.z + m[2] - bld[i][0], ez = m[3] * o.x + m[4] * o.z + m[5] - bld[i][1]; if (Math.hypot(ex, ez) > lim) continue;
      n++; S[0] += o.x * o.x; S[1] += o.x * o.z; S[2] += o.x; S[3] += o.z * o.z; S[4] += o.z; S[5]++;
      X[0] += o.x * bld[i][0]; X[1] += o.z * bld[i][0]; X[2] += bld[i][0]; Z[0] += o.x * bld[i][1]; Z[1] += o.z * bld[i][1]; Z[2] += bld[i][1]; }
    if (n < 5) return null;
    const M = [[S[0], S[1], S[2]], [S[1], S[3], S[4]], [S[2], S[4], S[5]]], det = N => N[0][0] * (N[1][1] * N[2][2] - N[1][2] * N[2][1]) - N[0][1] * (N[1][0] * N[2][2] - N[1][2] * N[2][0]) + N[0][2] * (N[1][0] * N[2][1] - N[1][1] * N[2][0]);
    const D = det(M), res = B => [0, 1, 2].map(k => det(M.map((r, i) => r.map((v, j) => j === k ? B[i] : v))) / D);
    if (!(Math.abs(D) > 1e-3)) return null;
    m = [...res(X), ...res(Z)];
  }
  const f = ([x, z]) => [m[0] * x + m[1] * z + m[2], m[3] * x + m[4] * z + m[5]];
  return Object.assign(f, { m, n, zasuk: Math.atan2(m[3], m[0]) / RAD });
}

// every building of the track -> its row of the map: the same place and size, or (moved in the map since) the same size within 12 m; then what
// is left over -> the row it overlaps most, if no other building has it (redrawn in the map since: another outline on the same spot)
export function doloci(bld, vrste) {
  const par = bld.map(q => {
    let b = null;
    for (const r of vrste) {
      const d = Math.hypot(r.o.x - q[0], r.o.z - q[1]), e = Math.max(Math.abs(r.o.L - q[2]), Math.abs(r.o.W - q[3])), ok = (d < 1.5 && e < 0.6) || (d < 12 && e < 0.15);
      if (ok && (!b || d + e < b.c)) b = { c: d + e, r, d };
    }
    return b && { vir: b.r.vir, r: b.r, d: b.d };
  });
  const oddane = new Set(par.filter(Boolean).map(p => p.r)), kand = [];
  bld.forEach((q, i) => { if (!par[i]) for (const r of vrste) {
    const d = Math.hypot(r.o.x - q[0], r.o.z - q[1]); if (oddane.has(r) || d > (q[2] + r.o.L) / 2) continue;
    const del = prekrivanje(q, r.ring); if (del >= PREKRIV) kand.push({ i, r, d, del });
  } });
  for (const { i, r, d, del } of kand.sort((a, b) => b.del - a.del)) if (!par[i] && !oddane.has(r)) { par[i] = { vir: r.vir, r, d, del }; oddane.add(r); }
  return par;
}

// everything for one track; vrste: [{ vir: 'osm' | 'microsoft' | 'google' | another source's own name, ring: [[lon, lat], ..] }]
export function analiza({ bld }, geo, vrste) {
  const xy = vMetre(geo), vsi = vrste.map(r => { const ring = r.ring.map(xy); return { ...r, ring, o: okvir(ring) }; }).filter(r => r.o);
  const f = poravnaj(bld, vsi); if (!f) return null;
  const par = doloci(bld, vsi.map(r => { const ring = r.ring.map(f); return { ...r, ring, o: okvir(ring) }; })), kje = t => bld.map((q, i) => i).filter(t);
  const izbor = k => kje(i => par[i] && par[i].vir === k);
  // (every building in one list: a source not known here goes by its name into druge)
  const znani = new Set(Object.values(VIRI)), druge = kje(i => par[i] && !znani.has(par[i].vir)).map(i => ({ i, vir: par[i].vir }));
  return { n: bld.length, osm: izbor('osm'), google: izbor('google'), microsoft: izbor('microsoft'), druge, neznane: kje(i => !par[i]), prekrite: kje(i => par[i] && par[i].del), poravnava: { pari: f.n, zasuk: +f.zasuk.toFixed(2) } };
}

export function izpis(id, r, seznam) {
  const st = l => l.length ? ': ' + l.join(' ') : '', se = l => seznam ? st(l) : '';
  const L = [`${id}: ${r.n} stavb, vse ostanejo (poravnava: ${r.poravnava.pari} parov, zasuk ${r.poravnava.zasuk}°)`,
    `  OSM: ${r.osm.length}${se(r.osm)}`,
    `  Google: ${r.google.length}${se(r.google)}`,
    `  Microsoft: ${r.microsoft.length}${se(r.microsoft)}`,
    `  drug vir: ${r.druge.length}${st(r.druge.map(q => `${q.i} (${q.vir})`))}`,
    `  brez para v današnjih podatkih (izvor ni dokazan): ${r.neznane.length}${st(r.neznane)}`,
    `  od vseh določene samo po prekrivanju: ${r.prekrite.length}${st(r.prekrite)}`];
  const viri = Object.keys(VIRI).filter(k => VIRI[k] !== 'osm' && r[VIRI[k]].length).concat([...new Set(r.druge.map(q => q.vir))]);
  if (viri.length) L.push(`  v docs/zasluge/${id}.md navedi (prek Overture Maps, licenca v docs/viri-prog.md): ${viri.join(', ')}`);
  return L.join('\n');
}

export function meje({ bld, points }, geo, rob = 400) {
  const xy = vMetre(geo), P = bld.concat(points), xs = P.map(p => p[0]), zs = P.map(p => p[1]), a = xy.nazaj([Math.min(...xs) - rob, Math.max(...zs) + rob]), b = xy.nazaj([Math.max(...xs) + rob, Math.min(...zs) - rob]);
  return [...a, ...b].map(v => +v.toFixed(5));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2), ids = [], o = {};
  while (arg.length) { const a = arg.shift(); if (a === '--seznam') o.seznam = true; else if (/^--(okviri|json|podatki)$/.test(a)) o[a.slice(2)] = arg.shift(); else if (a.startsWith('--')) { console.error('neznano: ' + a); process.exit(2); } else ids.push(a); }
  if (!ids.length) { console.error('node tools/stavbe-vir.mjs <id> … [--okviri f] [--seznam] [--json f] [--podatki dir]'); process.exit(2); }
  const vse = {}; let slabo = 0;
  for (const id of ids) {
    const p = beriProgo(fs.readFileSync(path.join(ROOT, 'js', 'tracks', id + '.js'), 'utf8')), geo = izhodisce(id);
    if (o.okviri) { vse[id] = meje(p, geo); continue; }
    const f = path.join(o.podatki || RAW, id + '.json');
    if (!fs.existsSync(f)) { console.error(`${id}: ni ${f} (najprej --okviri in tools/stavbe-vir-prenos.py)`); slabo = 1; continue; }
    const r = analiza(p, geo, JSON.parse(fs.readFileSync(f, 'utf8')).stavbe);
    if (!r) { console.error(`${id}: stavbe proge se ne poravnajo s podatki`); slabo = 1; continue; }
    vse[id] = r; console.log(izpis(id, r, o.seznam));
  }
  const out = o.okviri || o.json; if (out) fs.writeFileSync(out, JSON.stringify(vse) + '\n');
  process.exit(slabo);
}
