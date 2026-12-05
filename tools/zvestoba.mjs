#!/usr/bin/env node
// Zvestoba prog resničnosti (docs/realizem-zvestoba.md): za vsako nezamrznjeno progo s pravo lego primerja predmete in robove v igri
// z OpenStreetMap v pasu 60 m na vsako stran ceste (ceste, stavbe, gozd, voda, ograje) in izračuna oceno 0-100.
//
//   node tools/zvestoba.mjs [id ...] [--osm <mapa>] [--zapisi]
//     id ...     samo te proge (privzeto vse nezamrznjene s pravo lego)
//     --osm      mapa za predpomnilnik OSM (privzeto <tmp>/zvestoba-osm; OSM ne gre v git)
//     --zapisi   zapiše docs/realizem-zvestoba.json in tabelo v docs/realizem-zvestoba.md (med oznakama TABELA)
//
// Vir: samo OSM API (api.openstreetmap.org/api/0.6/map, © sodelavci OpenStreetMap, ODbL) in podatki v repozitoriju (def proge, js/geo.js,
// tools/<id>/*.json). Lega: js/geo.js (lat0, lon0, rot), sicer tools/<id>/<id>.json (lat0, lon0) ali config.json (prva točka poti) ali
// koordinate v komentarju proge (štart); nato poravnava (premik do nekaj sto metrov, zasuk do 3°) na ceste OSM, zapisana v tabeli.
// Metoda: os proge vsakih 10 m, pasovi 0-20, 20-40, 40-60 m levo in desno = celice. Za vsako vrsto je množica celic v igri (G) in v OSM (O);
// s strpnostjo ene sosednje celice: natančnost |G∩O'|/|G|, priklic |O∩G'|/|O|, ocena = F1 × 100. Prazni obe = ni podatka (n/a).
// Ceste: povprečje ujemanja osi (delež točk osi do 5 m od ceste OSM) in F1 stranskih cest. Skupna ocena = povprečje vrst s podatkom.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PRAG = 50;                       // pod tem test opozori (tests/zvestoba.test.js)
export const VRSTE = ['ceste', 'stavbe', 'gozd', 'voda', 'ograje'];
const STEP = 10, BAND = 20, NB = 3, DMAX = NB * BAND;

// ---------- ocena (čista funkcija, preverjena v testu) ----------
// G, O: množice ključev celic (i * 6 + pas, pas 0..5 = -3..-1, 1..3). Vrne null, če sta obe prazni, sicer {p, r, f} (0..1).
export function sosedi(k) {
  const i = Math.floor(k / 6), b = k - i * 6, out = [];
  for (let di = -1; di <= 1; di++) for (let db = -1; db <= 1; db++) {
    const bb = b + db; if (bb < 0 || bb > 5 || (b < 3) !== (bb < 3) || i + di < 0) continue;
    out.push((i + di) * 6 + bb);
  }
  return out;
}
const razsiri = S => { const D = new Set(); for (const k of S) for (const n of sosedi(k)) D.add(n); return D; };
export function f1(G, O) {
  if (!G.size && !O.size) return null;
  if (!G.size || !O.size) return { p: G.size ? 0 : 1, r: O.size ? 0 : 1, f: 0 };
  const dO = razsiri(O), dG = razsiri(G);
  let a = 0, b = 0; for (const k of G) if (dO.has(k)) a++; for (const k of O) if (dG.has(k)) b++;
  const p = a / G.size, r = b / O.size; return { p, r, f: p + r ? 2 * p * r / (p + r) : 0 };
}
export function skupna(ocene) { const v = VRSTE.map(k => ocene[k]).filter(x => x != null); return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null; }

// ---------- lega ----------
const A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F), rad = d => d * Math.PI / 180;
function Geo(lat0, lon0, rot) {
  const s = Math.sin(rad(lat0)), w = 1 - E2 * s * s, M = A * (1 - E2) / Math.pow(w, 1.5), N = A / Math.sqrt(w), c = Math.cos(rad(lat0)), r = rad(rot || 0);
  return {
    xz(lat, lon) { const e = rad(lon - lon0) * N * c, so = -rad(lat - lat0) * M; return [e * Math.cos(r) - so * Math.sin(r), e * Math.sin(r) + so * Math.cos(r)]; },
    ll(x, z) { const e = x * Math.cos(r) + z * Math.sin(r), so = -x * Math.sin(r) + z * Math.cos(r); return [lat0 - so / M * 180 / Math.PI, lon0 + e / (N * c) * 180 / Math.PI]; },
  };
}
// start line (= x 0, z 0 of the game) of the real tracks whose file has no import marker: the tables the tools already hold
const START = {
  balea: [45.6107785, 24.6144425, 'tools/proga/proge.json (start_opomba)'],
  killar: [33.09397, 76.3751, 'tools/menu-globe.mjs (PLACES)'],
  hakone: [35.2336134, 139.1046511, 'tools/menu-globe.mjs (PLACES)'],
};
const KOPIJA = { pikesg: 'pikes' };   // (the same road with another surface: the place and scale are the original's)
function lega(id, def, T, GEO) {
  const g = GEO[KOPIJA[id] || id];
  if (g) return g.kind === 'real' ? { lat0: g.lat0, lon0: g.lon0, rot: g.rot || 0, vir: 'js/geo.js', r: 60 } : { ni: g.kind === 'scaled' ? 'pomanjšana proga (merilo ni 1:1)' : 'izmišljena proga' };
  const j = path.join(ROOT, 'tools', id, id + '.json');
  if (fs.existsSync(j)) { const d = JSON.parse(fs.readFileSync(j, 'utf8')); if (d.lat0 != null) return { lat0: d.lat0, lon0: d.lon0, rot: 0, vir: `tools/${id}/${id}.json`, r: 80 }; }
  const c = path.join(ROOT, 'tools', id, 'config.json');
  if (fs.existsSync(c)) { const d = JSON.parse(fs.readFileSync(c, 'utf8')); if (d.route && d.route[0]) return { lat0: d.route[0][0], lon0: d.route[0][1], rot: 0, vir: `tools/${id}/config.json`, r: 250 }; }
  const full = fs.readFileSync(path.join(ROOT, 'js', 'tracks', id + '.js'), 'utf8');
  const iz = full.match(/izhodišče\s+(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/);   // (proge-uvoz.mjs: izhodišče = x 0, z 0 igre)
  if (iz) return { lat0: +iz[1], lon0: +iz[2], rot: 0, vir: 'js/tracks/' + id + '.js (izhodišče)', r: 80 };
  if (START[id]) return { lat0: START[id][0], lon0: START[id][1], rot: 0, vir: START[id][2], r: 80 };
  const src = full.slice(0, 4000);
  const m = src.match(/(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/);
  if (m) { const g0 = Geo(+m[1], +m[2], 0), [x, z] = [T.px[0], T.pz[0]], [la, lo] = g0.ll(-x, -z); return { lat0: la, lon0: lo, rot: 0, vir: 'komentar proge', r: 300 }; }
  return { ni: 'ni podatka o legi' };
}

// ---------- OSM ----------
const DRIVE = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|road|track|raceway|busway)(_link)?$/;
const FENCE = /^(fence|wall|guard_rail|retaining_wall|city_wall|jersey_barrier|hedge|handrail)$/;
function prenesi(url, file) {
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  for (let t = 0; t < 4; t++) {
    try { execFileSync('curl', ['-sS', '-f', '--max-time', '180', '--max-filesize', '60000000', '-A', 'zvestoba-prog/1.0 (primerjava z OSM)', '-o', file + '.part', url], { stdio: ['ignore', 'ignore', 'pipe'] }); fs.renameSync(file + '.part', file); return fs.readFileSync(file, 'utf8'); }
    catch (e) { const msg = String(e.stderr || e.message); if (/error: 400|error: 509|413/.test(msg)) return null; execFileSync('sleep', [String(3 * (t + 1))]); }
  }
  throw new Error('OSM ni dosegljiv: ' + url);
}
function razcleni(xml, D) {
  for (const m of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) D.n.set(m[1], [+m[2], +m[3]]);
  for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
    if (D.w.has(m[1])) continue; const nd = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map(x => x[1]), tg = {};
    for (const t of m[2].matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)) tg[t[1]] = t[2]; D.w.set(m[1], { nd, tg });
  }
  for (const m of xml.matchAll(/<relation id="(\d+)"[^>]*>([\s\S]*?)<\/relation>/g)) {
    if (D.r.has(m[1])) continue; const mem = [...m[2].matchAll(/<member type="way" ref="(\d+)" role="([^"]*)"/g)].map(x => [x[1], x[2]]), tg = {};
    for (const t of m[2].matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)) tg[t[1]] = t[2]; D.r.set(m[1], { mem, tg });
  }
}
function ploscica(D, dir, la, lo, sz) {
  const f = path.join(dir, `${la.toFixed(4)}_${lo.toFixed(4)}_${sz}.osm`);
  const x = prenesi(`https://api.openstreetmap.org/api/0.6/map?bbox=${lo},${la},${(lo + sz).toFixed(6)},${(la + sz).toFixed(6)}`, f);
  if (x != null) return razcleni(x, D);
  if (sz <= 0.0026) throw new Error('preveč podatkov OSM v ploščici ' + f);
  const h = sz / 2; for (const [a, b] of [[0, 0], [0, h], [h, 0], [h, h]]) ploscica(D, dir, +(la + a).toFixed(6), +(lo + b).toFixed(6), h);
}
const gozdT = t => t.landuse === 'forest' || t.natural === 'wood';
const vodaT = t => t.natural === 'water' || t.waterway === 'riverbank' || t.landuse === 'reservoir' || t.landuse === 'basin';
function osm(dir, G, T, margin) {
  const SZ = 0.01, tiles = new Set();
  for (let k = 0; k < T.N; k += 5) {
    const [la, lo] = G.ll(T.px[k], T.pz[k]), dla = margin / 111000, dlo = margin / (111000 * Math.cos(rad(la)));
    for (let a = Math.floor((la - dla) / SZ); a <= Math.floor((la + dla) / SZ); a++) for (let b = Math.floor((lo - dlo) / SZ); b <= Math.floor((lo + dlo) / SZ); b++) tiles.add(a + ',' + b);
  }
  const D = { n: new Map(), w: new Map(), r: new Map() };
  for (const t of tiles) { const [a, b] = t.split(',').map(Number); ploscica(D, dir, +(a * SZ).toFixed(4), +(b * SZ).toFixed(4), SZ); }
  for (const [id, r] of [...D.r]) if (r.tg.type === 'multipolygon' && (gozdT(r.tg) || vodaT(r.tg)) && r.mem.some(([w]) => !D.w.has(w))) {
    const x = prenesi(`https://api.openstreetmap.org/api/0.6/relation/${id}/full`, path.join(dir, `rel-${id}.osm`)); if (x) razcleni(x, D);
  }
  return { D, tiles: tiles.size };
}
function obroci(ways) {           // sestavi zaprte obroče iz delov poti (seznami vozlišč)
  const out = [], rest = ways.filter(w => w.length > 1).map(w => w.slice());
  while (rest.length) {
    let cur = rest.shift();
    for (let guard = 0; cur[0] !== cur[cur.length - 1] && guard < 5000; guard++) {
      const e = cur[cur.length - 1], k = rest.findIndex(w => w[0] === e || w[w.length - 1] === e); if (k < 0) break;
      const w = rest.splice(k, 1)[0]; cur = cur.concat(w[0] === e ? w.slice(1) : w.reverse().slice(1));
    }
    out.push(cur);
  }
  return out;
}

// ---------- igra ----------
const NR_A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function lcRazred(L) {
  const a = new Uint8Array(L.nx * L.nz);
  if (L.b64) { const b = Buffer.from(L.b64, 'base64'); for (let p = 0, k = 0; p < b.length; p++) { const v = b[p], n = (v & 63) + 1; a.fill(v >> 6, k, k + n); k += n; } }
  else { const dg = new Int8Array(128); for (let k = 0; k < 64; k++) dg[NR_A64.charCodeAt(k)] = k;
    for (let p = 0, k = 0; k < a.length && p < L.rle.length;) { const s = dg[L.rle.charCodeAt(p++)]; let n = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = dg[L.rle.charCodeAt(p++)]; n += e; } while (e === 63 && p < L.rle.length); } a.fill(s >> 3, k, Math.min(a.length, k + n)); k += n; } }
  return (x, z) => { const i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? -1 : a[j * L.nx + i]; };
}
const DREVO = /\b(trees?|forests?|woods?|woodland|palms?|pines?|jungle|groves?|orchards?|plantations?|firs?|spruces?|oaks?|beech(es)?|larch\w*|eucalypt\w*|rainforest|thickets?)\b/i;
const NIDREVO = /\b(dwarf|shrubs?|scrub|no|without|bare)\b/i;
export function lcGozd(src) {    // razredi lc, ki so po legendi v komentarju drevje (null: legende ni)
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i], k = L.search(/\b(?:lc|land[ -]cover)\b[^:(\n]{0,60}[:(]\s*\d/); if (k < 0 || !/\/\/|\/\*|^\s*\*/.test(L.slice(0, k))) continue;
    let t = L.slice(k); for (let j = 1; j < 4 && i + j < lines.length && /^\s*(\/\/|\*)/.test(lines[i + j]); j++) t += ' ' + lines[i + j].replace(/^\s*(\/\/|\*)\s*/, '');
    t = t.replace(/^[^:(]*[:(]/, ''); const ent = []; let prev = -1;
    for (const e of t.matchAll(/(?:^|[,;(]|\band\b)\s*(\d{1,2})\s*(?:=|:)?\s+([^,;)]{2,60})/g)) { if (+e[1] <= prev) break; prev = +e[1]; ent.push([+e[1], e[2]]); }
    if (ent.length >= 2) return ent.filter(e => DREVO.test(e[1]) && !NIDREVO.test(e[1])).map(e => e[0]);
  }
  const m = src.match(/\/\/[^\n]*\bland cover \((?:OSM: )?([a-z]+(?: \/\s*(?:\/\/\s*)?[a-z]+)+)/i);   // »land cover (OSM: forest / scrub / settlement«: razredi 1, 2, 3 (0 odprto), kot legenda graditelja v js/world.js
  if (m) return m[1].split('/').map(w => w.replace(/\/\/|\s/g, '')).map((w, i) => DREVO.test(w) && !NIDREVO.test(w) ? i + 1 : -1).filter(c => c > 0);
  return null;
}
export function lcGozdOpis(src) {   // brez legende: omembe »(lc N)« v komentarjih kode sveta, pred katerimi stoji drevje (»where the trees grow (lc 2)«)
  const c = new Map();
  for (const m of src.matchAll(/([^\n()]{0,70})\(lc (\d)\b/g)) { const t = m[1]; if (!/\/\/|\/\*|^\s*\*/.test(src.slice(Math.max(0, m.index - 300), m.index + 1).split('\n').pop() + t) && !/^\s*(\/\/|\*)/.test(t)) continue;
    const w = t.split(/[,;:]/).pop(); if (DREVO.test(w) && !NIDREVO.test(w)) c.set(+m[2], (c.get(+m[2]) || 0) + 1); }
  return c.size ? [...c.keys()].sort() : null;
}
function lcLegenda(id, srcProge) {   // [razredi, vir]: legenda proge, nato koda sveta te proge, nato skupni graditelj (js/world.js), nato omembe »(lc N)«
  let r = lcGozd(srcProge); if (r) return [r, 'proga'];
  const W = fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^world.*\.js$/.test(f)), beri = f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  const lastna = W.includes(`world-${id}.js`) ? [`world-${id}.js`] : [], druge = W.filter(f => f !== `world-${id}.js` && f !== 'world.js' && beri(f).includes(`'${id}'`));
  for (const f of [...lastna, ...druge, ...(beri('world.js').includes(`'${id}'`) ? ['world.js'] : [])]) if ((r = lcGozd(beri(f)))) return [r, 'js/' + f];
  for (const f of lastna) if ((r = lcGozdOpis(beri(f)))) return [r, 'js/' + f + ' (opis)'];
  return [null, null];
}
function crta(arr) {             // ravna tabela števil -> točke [x, z]: glava 0-3 števila, korak 2 ali 3 (x, z, y); izbere najbolj gladko
  if (!Array.isArray(arr)) return [];
  if (arr.length && Array.isArray(arr[0])) return typeof arr[0][0] === 'number' && arr[0].length >= 2 ? arr.map(p => [p[0], p[1]]) : arr.flatMap(crta);
  const num = arr.filter(v => typeof v === 'number'); if (num.length !== arr.length) { const sub = arr.filter(Array.isArray); return sub.length ? sub.flatMap(crta) : []; }
  let best = null;
  for (const st of [2, 3]) for (let h = 0; h <= 3; h++) {
    if ((arr.length - h) % st || arr.length - h < 2 * st) continue; const P = []; for (let k = h; k + 1 < arr.length; k += st) P.push([arr[k], arr[k + 1]]);
    const d = P.slice(1).map((p, k) => Math.hypot(p[0] - P[k][0], p[1] - P[k][1])).sort((a, b) => a - b), med = d[d.length >> 1];
    if (!best || med < best.med) best = { med, P };
  }
  return best && best.med < 120 ? best.P : [];
}
const crte = v => !v ? [] : (Array.isArray(v) ? v : [v]).map(it => it && it.p ? crta(it.p) : it && it.polys ? null : crta(it)).filter(x => x && x.length);
const zgosti = (P, d = 2) => { const out = []; for (let k = 0; k + 1 < P.length; k++) { const n = Math.max(1, Math.ceil(Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]) / d)); for (let t = 0; t < n; t++) out.push([P[k][0] + (P[k + 1][0] - P[k][0]) * t / n, P[k][1] + (P[k + 1][1] - P[k][1]) * t / n]); } if (P.length) out.push(P[P.length - 1]); return out; };
function vPoli(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
function poligoni(list) { return list.filter(P => P.length > 2).map(P => { let a = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of P) a = [Math.min(a[0], x), Math.min(a[1], z), Math.max(a[2], x), Math.max(a[3], z)]; return { P, a }; }); }
const vKateremkoli = (x, z, polys) => polys.some(q => x >= q.a[0] && x <= q.a[2] && z >= q.a[1] && z <= q.a[3] && vPoli(x, z, q.P) && !(q.luknje || []).some(h => vPoli(x, z, h)));

// ---------- celice ob osi ----------
function mreza(T) {
  const H = new Map(), C = 30, key = (a, b) => a * 100003 + b;
  for (let k = 0; k < T.N; k++) { const q = key(Math.floor(T.px[k] / C), Math.floor(T.pz[k] / C)); (H.get(q) || H.set(q, []).get(q)).push(k); }
  const nI = Math.ceil(T.len / STEP);
  return {
    nI,
    celica(x, z) {              // ključ celice ali -1 (dlje od 60 m ali za koncem odprte proge)
      const a = Math.floor(x / C), b = Math.floor(z / C); let bk = -1, bd = 1e18;
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const k of H.get(key(a + i, b + j)) || []) { const d = (T.px[k] - x) ** 2 + (T.pz[k] - z) ** 2; if (d < bd) { bd = d; bk = k; } }
      if (bk < 0 || bd > DMAX * DMAX) return -1;
      const dx = x - T.px[bk], dz = z - T.pz[bk], lat = dx * T.nx[bk] + dz * T.nz[bk];
      if (!T.closed && (bk === 0 || bk === T.N - 1) && Math.abs(dx * T.nz[bk] - dz * T.nx[bk]) > STEP) return -1;
      const b0 = Math.min(NB - 1, Math.floor(Math.abs(lat) / BAND)), pas = lat < 0 ? NB - 1 - b0 : NB + b0;
      return Math.min(nI - 1, Math.floor(bk * T.ds / STEP)) * 6 + pas;
    },
    lat(x, z) { const a = Math.floor(x / C), b = Math.floor(z / C); let bk = -1, bd = 1e18; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of H.get(key(a + i, b + j)) || []) { const d = (T.px[k] - x) ** 2 + (T.pz[k] - z) ** 2; if (d < bd) { bd = d; bk = k; } } return bk < 0 ? 1e9 : Math.sqrt(bd); },
    tocke(k) {                  // štiri vzorčne točke celice (za ploskve: gozd, voda)
      const i = Math.floor(k / 6), pas = k - i * 6, sg = pas < 3 ? -1 : 1, b0 = pas < 3 ? 2 - pas : pas - 3, out = [];
      for (const fs_ of [0.25, 0.75]) { const s = (i + fs_) * STEP, n = Math.min(T.N - 1, Math.round(s / T.ds)); for (const fl of [0.25, 0.75]) { const d = sg * (b0 + fl) * BAND; out.push([T.px[n] + T.nx[n] * d, T.pz[n] + T.nz[n] * d]); } }
      return out;
    },
  };
}
function sTocka(T, s, d) { const n = Math.max(0, Math.min(T.N - 1, Math.round(s / T.ds))); return [T.px[n] + T.nx[n] * d, T.pz[n] + T.nz[n] * d]; }

// ---------- poravnava osi na ceste OSM ----------
function poravnaj(T, roads, rMax, rotMax) {
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < T.N; k++) { x0 = Math.min(x0, T.px[k]); z0 = Math.min(z0, T.pz[k]); x1 = Math.max(x1, T.px[k]); z1 = Math.max(z1, T.pz[k]); }
  const pad = rMax + 80, c = 2, ox = x0 - pad, oz = z0 - pad, nx = Math.ceil((x1 - x0 + 2 * pad) / c), nz = Math.ceil((z1 - z0 + 2 * pad) / c), near = new Uint8Array(nx * nz);
  for (const [x, z] of roads) { const i = Math.floor((x - ox) / c), j = Math.floor((z - oz) / c); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (a * a + b * b > 6.5) continue; const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < nx && jj < nz) near[jj * nx + ii] = 1; } }
  const S = []; for (let k = 0; k < T.N; k += Math.max(1, Math.round(STEP / T.ds))) S.push([T.px[k], T.pz[k]]);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const ocena = (th, tx, tz) => { const co = Math.cos(rad(th)), si = Math.sin(rad(th)); let n = 0; for (const [x, z] of S) { const u = x - cx, v = z - cz, X = u * co - v * si + cx + tx, Z = u * si + v * co + cz + tz, i = Math.floor((X - ox) / c), j = Math.floor((Z - oz) / c); if (i >= 0 && j >= 0 && i < nx && j < nz && near[j * nx + i]) n++; } return n; };
  let best = { th: 0, tx: 0, tz: 0, n: ocena(0, 0, 0) };
  for (let th = -rotMax; th <= rotMax + 1e-9; th += 1) for (let tx = -rMax; tx <= rMax; tx += 4) for (let tz = -rMax; tz <= rMax; tz += 4) { const n = ocena(th, tx, tz); if (n > best.n) best = { th, tx, tz, n }; }
  const b0 = { ...best };
  for (let th = b0.th - 1; th <= b0.th + 1 + 1e-9; th += 0.25) for (let tx = b0.tx - 4; tx <= b0.tx + 4; tx++) for (let tz = b0.tz - 4; tz <= b0.tz + 4; tz++) { const n = ocena(th, tx, tz); if (n > best.n) best = { th, tx, tz, n }; }
  const co = Math.cos(rad(best.th)), si = Math.sin(rad(best.th));
  // iz OSM (lokalno) v igro: obratna preslikava
  const vIgro = ([X, Z]) => { const u = X - cx - best.tx, v = Z - cz - best.tz; return [u * co + v * si + cx, -u * si + v * co + cz]; };
  return { th: best.th, tx: best.tx, tz: best.tz, os: best.n / S.length, os0: ocena(0, 0, 0) / S.length, vIgro };
}

// ---------- ena proga ----------
export function oceniProgo(id, C, GEO, dir) {
  const def = C.TRACKS.find(d => d.id === id), T = new C.Track(def);
  const L = lega(id, def, T, GEO); if (L.ni) return { id, ni: L.ni };
  const G = Geo(L.lat0, L.lon0, L.rot), { D, tiles } = osm(dir, G, T, DMAX + L.r + 30);
  const pt = nd => { const q = D.n.get(nd); return q && G.xz(q[0], q[1]); };
  const pot = nds => nds.map(pt).filter(Boolean);
  const roads = [], O = { ceste: [], stavbe: [], gozd: [], voda: [], ograje: [] }, Opoly = { gozd: [], voda: [] };
  for (const [, w] of D.w) {
    const t = w.tg, P = pot(w.nd); if (P.length < 2) continue;
    if (t.highway && DRIVE.test(t.highway) && t.area !== 'yes') { O.ceste.push(P); roads.push(...zgosti(P)); }
    if (t.building && t.building !== 'no') O.stavbe.push(P);
    if (t.barrier && FENCE.test(t.barrier)) O.ograje.push(P);
    if (/^(river|stream|canal|brook|tidal_channel)$/.test(t.waterway || '') || t.natural === 'coastline') O.voda.push(P);
    const closed = w.nd[0] === w.nd[w.nd.length - 1];
    if (closed && gozdT(t)) Opoly.gozd.push(P); if (closed && vodaT(t)) Opoly.voda.push(P);
  }
  for (const [, r] of D.r) {
    if (r.tg.type !== 'multipolygon') continue; const kam = gozdT(r.tg) ? 'gozd' : vodaT(r.tg) ? 'voda' : r.tg.building ? 'stavbe' : null; if (!kam) continue;
    const ring = role => obroci(r.mem.filter(m => (m[1] || 'outer') === role && D.w.has(m[0])).map(m => D.w.get(m[0]).nd)).map(pot).filter(P => P.length > 2);
    if (kam === 'stavbe') { O.stavbe.push(...ring('outer')); continue; }
    const holes = ring('inner'); for (const P of ring('outer')) Opoly[kam].push({ P, luknje: holes });
  }
  const fit = poravnaj(T, roads, L.r, L.vir === 'js/geo.js' ? 1 : 3), M = mreza(T), hw = typeof def.halfWidth === 'number' ? def.halfWidth : 5;
  const vIgro = P => P.map(fit.vIgro);
  const cel = { G: {}, O: {} }; for (const k of VRSTE) { cel.G[k] = new Set(); cel.O[k] = new Set(); }
  const oznaci = (S, P, gost = 2, glavna = false) => { for (const [x, z] of zgosti(P, gost)) { if (glavna && M.lat(x, z) < hw + 8) continue; const k = M.celica(x, z); if (k >= 0) S.add(k); } };
  // OSM
  for (const P of O.ceste) oznaci(cel.O.ceste, vIgro(P), 2, true);
  for (const P of O.stavbe) { const Q = vIgro(P); for (const [x, z] of Q) { const k = M.celica(x, z); if (k >= 0) cel.O.stavbe.add(k); } const cx = Q.reduce((s, p) => s + p[0], 0) / Q.length, cz = Q.reduce((s, p) => s + p[1], 0) / Q.length, k = M.celica(cx, cz); if (k >= 0) cel.O.stavbe.add(k); }
  for (const P of O.voda) oznaci(cel.O.voda, vIgro(P));
  for (const P of O.ograje) oznaci(cel.O.ograje, vIgro(P));
  const pol = list => poligoni(list.map(q => Array.isArray(q) ? q : q.P).map(vIgro)).map((q, i) => ({ ...q, luknje: (list[i].luknje || []).map(vIgro) }));
  const oG = pol(Opoly.gozd), oV = pol(Opoly.voda);
  // igra
  const src = fs.readFileSync(path.join(ROOT, 'js', 'tracks', id + '.js'), 'utf8'), [drevo, drevoVir] = def.lc ? lcLegenda(id, src) : [null, null], lc = def.lc && drevo && drevo.length ? lcRazred(def.lc) : null;
  const gV = poligoni([...crte(def.lakes), ...(def.river && def.river.polys ? def.river.polys.map(crta) : [])]);
  for (let i = 0; i < M.nI; i++) for (let b = 0; b < 6; b++) {
    const k = i * 6 + b, P = M.tocke(k);
    if (P.some(([x, z]) => vKateremkoli(x, z, oG))) cel.O.gozd.add(k);
    if (P.some(([x, z]) => vKateremkoli(x, z, oV))) cel.O.voda.add(k);
    if (lc && P.some(([x, z]) => drevo.includes(lc(x, z)))) cel.G.gozd.add(k);
    if (P.some(([x, z]) => vKateremkoli(x, z, gV))) cel.G.voda.add(k);
  }
  for (const it of def.trees || []) if (Array.isArray(it) && typeof it[0] === 'number') { const k = M.celica(it[0], it[1]); if (k >= 0) cel.G.gozd.add(k); }
  for (const key of ['sideRoads', 'stranske', 'roads', 'ways']) for (const P of crte(def[key])) oznaci(cel.G.ceste, P, 2, true);
  for (const j of def.junctions || []) if (typeof j[0] === 'number') { const k = M.celica(...sTocka(T, j[0], (j[1] < 0 ? -1 : 1) * (hw + 12))); if (k >= 0) cel.G.ceste.add(k); }
  for (const b of def.bld || []) { const [x, z, Lb, Wb, an] = b, co = Math.cos(an || 0), si = Math.sin(an || 0); for (const [u, v] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = M.celica(x + (u * Lb * co - v * Wb * si) / 2, z + (u * Lb * si + v * Wb * co) / 2); if (k >= 0) cel.G.stavbe.add(k); } }
  for (const key of ['streams', 'creeks', 'brook', 'riverBeds']) for (const P of crte(def[key])) oznaci(cel.G.voda, P);
  const sOgr = (a, b, side, off) => { for (let s = Math.max(0, a); s <= Math.min(T.len, b); s += 2) { const k = M.celica(...sTocka(T, s, (side < 0 ? -1 : 1) * (hw + (off || 0) + 0.5))); if (k >= 0) cel.G.ograje.add(k); } };
  for (const w of def.walls || []) sOgr(w[0], w[1], w[2], w[3]);
  for (const f of [].concat(def.fences || [], def.fence ? [def.fence] : [])) {
    if (f && !Array.isArray(f) && f.from != null) sOgr(f.from, f.to, f.side, 0);
    else if (Array.isArray(f) && f.length <= 5 && f.every(v => typeof v === 'number') && Math.abs(f[2]) === 1) sOgr(f[0], f[1], f[2], f[3]);
    else for (const P of crte([f])) oznaci(cel.G.ograje, P);
  }
  // ocene
  const ocene = {}, podrobno = {};
  for (const k of VRSTE) { const r = f1(cel.G[k], cel.O[k]); podrobno[k] = { igra: cel.G[k].size, osm: cel.O[k].size, p: r && +r.p.toFixed(2), r: r && +r.r.toFixed(2) }; ocene[k] = r ? Math.round(r.f * 100) : null; }
  if (!lc && !(def.trees || []).length && ocene.gozd != null) { ocene.gozd = null; podrobno.gozd.op = 'v igri ni zapisa gozda (lc brez legende)'; }
  if (lc && podrobno.gozd) podrobno.gozd.legenda = drevoVir + ': lc ' + drevo.join(', ');
  const stranske = ocene.ceste; ocene.ceste = Math.round(stranske == null ? fit.os * 100 : (fit.os * 100 + stranske) / 2);
  podrobno.ceste.os = +fit.os.toFixed(2); podrobno.ceste.stranske = stranske;
  return { id, vir: L.vir, ploscic: tiles, premik: Math.round(Math.hypot(fit.tx, fit.tz)), zasuk: fit.th, os0: +fit.os0.toFixed(2), ocene, skupaj: skupna(ocene), morje: !!def.sea, podrobno };
}

// ---------- tabela ----------
export const negotova = r => !r.ni && r.podrobno && r.podrobno.ceste && r.podrobno.ceste.os != null && r.podrobno.ceste.os < 0.5;   // os ceste se po poravnavi ujema z OSM manj kot polovično: lega orodja ni zanesljiva
export function tabela(R) {
  const f = v => v == null ? 'n/a' : String(v);
  const rows = R.map(r => r.ni ? `| ${r.id} | ${r.ni} | | | | | | | |` :
    `| ${r.id} | **${f(r.skupaj)}**${r.skupaj != null && r.skupaj < PRAG ? ' ⚠' : ''} | ${VRSTE.map(k => f(r.ocene[k])).join(' | ')} | ${r.premik} m, ${r.zasuk}° | ${r.vir}${r.morje ? '; morje brez oblike' : ''}${negotova(r) ? `; **lega negotova** (os po poravnavi ${r.podrobno.ceste.os}): ocena je lahko napaka sidra, ne proge` : ''} |`);
  return ['| Proga | Skupaj | Ceste | Stavbe | Gozd | Voda | Ograje | Poravnava | Lega, opombe |', '|---|---|---|---|---|---|---|---|---|', ...rows].join('\n');
}

// ---------- ukazna vrstica ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), oi = a.indexOf('--osm'), dir = oi >= 0 ? a[oi + 1] : path.join(os.tmpdir(), 'zvestoba-osm');
  const zapisi = a.includes('--zapisi'), ids0 = a.filter((x, i) => !x.startsWith('--') && (oi < 0 || i !== oi + 1));
  fs.mkdirSync(dir, { recursive: true });
  const { loadCore } = require(path.join(ROOT, 'tests', 'lib', 'core.js')), C = loadCore();
  globalThis.window = globalThis.window || {}; require(path.join(ROOT, 'js', 'geo.js')); const GEO = globalThis.window.GEO.tracks;
  const ids = ids0.length ? ids0 : C.TRACKS.filter(d => !d.test && !d.pending).map(d => d.id);
  const jf = path.join(ROOT, 'docs', 'realizem-zvestoba.json'), prej = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')).proge : {};
  const R = [];
  for (const id of ids) {
    const t0 = Date.now(); let r;
    try { r = oceniProgo(id, C, GEO, dir); } catch (e) { r = { id, ni: 'napaka: ' + e.message.slice(0, 80) }; }
    R.push(r); console.log(id.padEnd(16), r.ni ? r.ni : `${String(r.skupaj).padStart(3)}  ${VRSTE.map(k => `${k} ${r.ocene[k] ?? 'n/a'}`).join(', ')}  (premik ${r.premik} m, ${r.zasuk}°, os ${r.os0}→${r.podrobno.ceste.os}, ${Date.now() - t0} ms)`);
  }
  if (zapisi) {
    const vse = { ...prej }; for (const r of R) vse[r.id] = r;
    const ids2 = Object.keys(vse).sort(), all = ids2.map(k => vse[k]);
    fs.writeFileSync(jf, JSON.stringify({ about: 'tools/zvestoba.mjs: ocene 0-100 zvestobe OSM v pasu 60 m (docs/realizem-zvestoba.md); © sodelavci OpenStreetMap, ODbL', prag: PRAG, proge: Object.fromEntries(ids2.map(k => [k, vse[k]])) }, null, 1) + '\n');
    const md = path.join(ROOT, 'docs', 'realizem-zvestoba.md'), s = fs.readFileSync(md, 'utf8');
    fs.writeFileSync(md, s.replace(/<!-- TABELA -->[\s\S]*<!-- \/TABELA -->/, `<!-- TABELA -->\n${tabela(all)}\n<!-- /TABELA -->`));
    console.log('zapisano:', path.relative(ROOT, jf), path.relative(ROOT, md));
  }
}
