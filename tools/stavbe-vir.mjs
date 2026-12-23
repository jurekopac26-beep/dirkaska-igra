#!/usr/bin/env node
// Where a track's buildings (def.bld in js/tracks/<id>.js) come from, building by building: OpenStreetMap, Microsoft ML Buildings (ODbL) or
// Google Open Buildings. The track's file does not say: its rows are [x, z, length, width, angle, height, kind(, name)], the smallest
// rectangle round each footprint, taken from Overture Maps, whose every building names its source. So the rows are laid over Overture's
// buildings again (tools/stavbe-vir-prenos.py) and matched by place and size. For each track it prints
//   - the buildings of OpenStreetMap (they stay),
//   - the buildings of Google (to delete, always: the user, 23. 12. 2026),
//   - the buildings of Microsoft already in the track (allowed only where OSM has none, with the credit in docs/zasluge/<id>.md),
//   - the buildings of any other source (Overture has more of them, e.g. Esri): to look at by hand, never dropped in silence,
//   - Microsoft's buildings that can replace the deleted ones: no OSM building there, none of the track's either, off the road.
// It changes no track: it reads js/tracks/<id>.js and prints (--json also writes the lists).
//   node tools/stavbe-vir.mjs --okviri okviri.json killar rastro      the boxes to download (lon0, lat0, lon1, lat1)
//   python3 tools/stavbe-vir-prenos.py okviri.json                    the buildings of each box -> tools/proga/raw/stavbe-vir/<id>.json (not in git)
//   node tools/stavbe-vir.mjs killar rastro [--seznam] [--json izpis.json] [--pas 60] [--podatki <dir>] [--microsoft <file.geojsonl>]
// A replacement's nearest wall (not its middle) stands at least ODMIK metres from the middle of the road.
// --pas: how far from the middle of the road a replacement may stand (metres; without it, as far as the track's own buildings go).
// Overture holds one building for one place: where it took Google's, Microsoft's of the same house is left out. The replacements on the very
// spot come only from Microsoft's own files (GlobalMLBuildingFootprints, a GeoJSON feature on a line): --microsoft.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RAW = path.join(ROOT, 'tools', 'proga', 'raw', 'stavbe-vir');
export const VIRI = { OpenStreetMap: 'osm', 'Microsoft ML Buildings': 'microsoft', 'Google Open Buildings': 'google' };

export const ODMIK = 6;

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

const vnotri = ([x, z], r) => { let t = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) t = !t; return t; };
const krat = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
// do two rings overlap (an edge of one crosses one of the other's, or one lies inside the other)
export function prekrivata(p, q) {
  const box = r => [Math.min(...r.map(k => k[0])), Math.min(...r.map(k => k[1])), Math.max(...r.map(k => k[0])), Math.max(...r.map(k => k[1]))], a = box(p), b = box(q);
  if (a[0] > b[2] || b[0] > a[2] || a[1] > b[3] || b[1] > a[3]) return false;
  for (let i = 0; i < p.length; i++) for (let j = 0; j < q.length; j++) {
    const p1 = p[i], p2 = p[(i + 1) % p.length], q1 = q[j], q2 = q[(j + 1) % q.length];
    if (krat(p1, p2, q1) * krat(p1, p2, q2) < 0 && krat(q1, q2, p1) * krat(q1, q2, p2) < 0) return true;
  }
  return vnotri(p[0], q) || vnotri(q[0], p);
}
export function odCrte([x, z], pts) {
  let d = Infinity;
  for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], ux = pts[i + 1][0] - ax, uz = pts[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(ax + t * ux - x, az + t * uz - z)); }
  return d;
}
// how near the line comes to a building's outline (0: it runs through it)
export function odCrteObris(ring, pts) {
  if (vnotri(pts[0], ring)) return 0;
  let d = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length]; d = Math.min(d, odCrte(p, pts));
    for (let j = 0; j < pts.length; j++) {
      d = Math.min(d, odCrte(pts[j], [p, q]));
      if (j + 1 < pts.length && krat(p, q, pts[j]) * krat(p, q, pts[j + 1]) < 0 && krat(pts[j], pts[j + 1], p) * krat(pts[j], pts[j + 1], q) < 0) return 0;
    }
  }
  return d;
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

// every building of the track -> its row of the map: the same place and size, or (moved in the map since) the same size within 12 m
export function doloci(bld, vrste) {
  return bld.map(q => {
    let b = null;
    for (const r of vrste) {
      const d = Math.hypot(r.o.x - q[0], r.o.z - q[1]), e = Math.max(Math.abs(r.o.L - q[2]), Math.abs(r.o.W - q[3])), ok = (d < 1.5 && e < 0.6) || (d < 12 && e < 0.15);
      if (ok && (!b || d + e < b.c)) b = { c: d + e, r, d };
    }
    return b && { vir: b.r.vir, r: b.r, d: b.d };
  });
}

// everything for one track; vrste: [{ vir: 'osm' | 'microsoft' | 'google' | another source's own name, ring: [[lon, lat], ..], h }], ms: Microsoft's own file instead of Overture's part
export function analiza({ bld, points }, geo, vrste, { pas = null, ms = null } = {}) {
  const xy = vMetre(geo), vsi = vrste.map(r => { const ring = r.ring.map(xy); return { ...r, ring, o: okvir(ring) }; }).filter(r => r.o);
  const f = poravnaj(bld, vsi); if (!f) return null;
  const v = r => { const ring = r.ring.map(f); return { ...r, ring, o: okvir(ring) }; }, R = vsi.map(v), par = doloci(bld, R);
  const izbor = k => bld.map((q, i) => i).filter(i => par[i] && par[i].vir === k);
  const osm = izbor('osm'), google = izbor('google'), microsoft = izbor('microsoft'), neznane = bld.map((q, i) => i).filter(i => !par[i]);
  // (every building in one list: a source not known here goes by its name into druge)
  const znani = new Set(Object.values(VIRI)), druge = bld.map((q, i) => i).filter(i => par[i] && !znani.has(par[i].vir)).map(i => ({ i, vir: par[i].vir }));
  const O = R.filter(r => r.vir === 'osm'), G = google.map(i => kot(bld[i])), brez = new Set(google), ostane = bld.filter((q, i) => !brez.has(i)).map(kot);
  // (a Microsoft building of the track where OSM has one by now: not allowed there any more)
  const dvojne = microsoft.filter(i => O.some(r => prekrivata(r.ring, par[i].r.ring)));
  const dalec = Math.max(...bld.map(q => odCrte(q, points))), meja = pas == null ? dalec : pas, nad = [];
  for (const r of ms ? ms.map(q => ({ ...q, vir: 'microsoft', ring: q.ring.map(xy) })).map(v) : R.filter(q => q.vir === 'microsoft')) {
    const o = r.o; if (!o) continue;
    const d = odCrte([o.x, o.z], points); if (d > meja || odCrteObris(kot([o.x, o.z, o.L, o.W, o.a]), points) < ODMIK) continue;
    if (O.some(q => prekrivata(q.ring, r.ring)) || ostane.some(q => prekrivata(q, r.ring))) continue;
    let a = o.a; while (a > Math.PI / 2) a -= Math.PI; while (a <= -Math.PI / 2) a += Math.PI;
    const na = G.findIndex(q => prekrivata(q, r.ring)), pl = o.L * o.W, z = (x, k) => +x.toFixed(k);
    nad.push({ bld: [z(o.x, 1), z(o.z, 1), z(o.L, 1), z(o.W, 1), z(a, 2), r.h > 0 ? z(r.h, 1) : 0, pl < 30 ? 1 : pl > 260 ? 2 : 0], d: Math.round(d), namesto: na < 0 ? null : google[na] });
  }
  nad.sort((a, b) => a.d - b.d);
  return { n: bld.length, osm, google, microsoft, druge, neznane, dvojne, nadomestki: nad, pas: Math.round(meja), poravnava: { pari: f.n, zasuk: +f.zasuk.toFixed(2) } };
}

export function izpis(id, bld, r, seznam) {
  const L = [`${id}: ${r.n} stavb (poravnava: ${r.poravnava.pari} parov, zasuk ${r.poravnava.zasuk}°)`,
    `  OSM (ostanejo): ${r.osm.length}`,
    `  Google (za izbris): ${r.google.length}`,
    `  Microsoft že v progi (z navedbo v zaslugah ostanejo): ${r.microsoft.length}${r.dvojne.length ? `, od tega ${r.dvojne.length} na mestu, kjer ima OSM zdaj svojo stavbo (ven): ${r.dvojne.join(' ')}` : ''}`,
    `  drug vir (preveri ročno): ${r.druge.length}${r.druge.length ? ': ' + r.druge.map(q => `${q.i} (${q.vir})`).join(' ') : ''}`,
    `  brez para v današnjih podatkih (preveri ročno): ${r.neznane.length}${r.neznane.length ? ': ' + r.neznane.join(' ') : ''}`,
    `  nadomestki Microsoft brez stavbe OSM, do ${r.pas} m od osi: ${r.nadomestki.length} (natanko na mestu izbrisane: ${r.nadomestki.filter(q => q.namesto != null).length}, do 60 m od osi: ${r.nadomestki.filter(q => q.d <= 60).length})`];
  if (r.microsoft.length || r.nadomestki.length) L.push(`  v docs/zasluge/${id}.md, če katera od Microsoftovih ostane ali pride: »Obrisi stavb tudi Microsoft ML Buildings (licenca ODbL 1.0)« in od kod (prek Overture Maps ali izvirna datoteka)`);
  if (seznam) L.push('  izbris (številka v def.bld od 0: x, z): ' + r.google.map(i => `${i}: ${bld[i][0]}, ${bld[i][1]}`).join(' | '), '  nadomestki [x, z, dolžina, širina, kot, višina, vrsta]: ' + r.nadomestki.map(q => JSON.stringify(q.bld)).join(' '));
  return L.join('\n');
}

// Microsoft's own file: a GeoJSON feature on a line; only what lies in the box
export function beriMicrosoft(txt, [lo0, la0, lo1, la1] = [-180, -90, 180, 90]) {
  const out = [];
  for (const l of txt.split('\n')) { if (!l.trim()) continue; const q = JSON.parse(l), g = q.geometry || q, ring = g.type === 'MultiPolygon' ? g.coordinates[0][0] : g.coordinates[0], [lo, la] = ring[0]; if (lo >= lo0 && lo <= lo1 && la >= la0 && la <= la1) out.push({ ring, h: (q.properties || {}).height || 0 }); }
  return out;
}

export function meje({ bld, points }, geo, rob = 400) {
  const xy = vMetre(geo), P = bld.concat(points), xs = P.map(p => p[0]), zs = P.map(p => p[1]), a = xy.nazaj([Math.min(...xs) - rob, Math.max(...zs) + rob]), b = xy.nazaj([Math.max(...xs) + rob, Math.min(...zs) - rob]);
  return [...a, ...b].map(v => +v.toFixed(5));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2), ids = [], o = {};
  while (arg.length) { const a = arg.shift(); if (a === '--seznam') o.seznam = true; else if (/^--(okviri|json|pas|podatki|microsoft)$/.test(a)) o[a.slice(2)] = arg.shift(); else if (a.startsWith('--')) { console.error('neznano: ' + a); process.exit(2); } else ids.push(a); }
  if (!ids.length) { console.error('node tools/stavbe-vir.mjs <id> … [--okviri f] [--seznam] [--json f] [--pas m] [--podatki dir] [--microsoft f]'); process.exit(2); }
  const vse = {}; let slabo = 0;
  for (const id of ids) {
    const p = beriProgo(fs.readFileSync(path.join(ROOT, 'js', 'tracks', id + '.js'), 'utf8')), geo = izhodisce(id);
    if (o.okviri) { vse[id] = meje(p, geo); continue; }
    const f = path.join(o.podatki || RAW, id + '.json');
    if (!fs.existsSync(f)) { console.error(`${id}: ni ${f} (najprej --okviri in tools/stavbe-vir-prenos.py)`); slabo = 1; continue; }
    const ms = o.microsoft ? beriMicrosoft(fs.readFileSync(o.microsoft, 'utf8'), meje(p, geo)) : null;
    const r = analiza(p, geo, JSON.parse(fs.readFileSync(f, 'utf8')).stavbe, { pas: o.pas == null ? null : +o.pas, ms });
    if (!r) { console.error(`${id}: stavbe proge se ne poravnajo s podatki`); slabo = 1; continue; }
    vse[id] = r; console.log(izpis(id, p.bld, r, o.seznam));
  }
  const out = o.okviri || o.json; if (out) fs.writeFileSync(out, JSON.stringify(vse) + '\n');
  process.exit(slabo);
}
