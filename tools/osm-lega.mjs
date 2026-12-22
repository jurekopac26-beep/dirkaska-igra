// Lega sveta proge na Zemlji po tlorisih hiš in izvleček OpenStreetMap ob progi: skupni del orodij tools/dovozi-osm.mjs (dovozi in poti do
// hiš) in tools/stavbe-osm.mjs (podatki stavb); docs/realizem/paket-s.md, »Dovozi in poti iz OSM« in »Orodje za podatke stavb«.
//   const L = await osmLega(browser, base, id, osmDir)
// Odpre igro na progi (samo prave proge iz GEO, js/geo.js; testnih in prog na odločanju ne), prenese kose OSM po 0,01° ob cesti v mapo
// (kar je že tam, ne prenaša znova; samo api.openstreetmap.org, CLAUDE.md: nikoli Google) in okvir GEO, ki je narejen za globus in je le
// približen, prilega na tlorise: def.bld proti building=* iz OSM (premik in zasuk, za katera glasuje največ tlorisov, nato najmanjši
// kvadrati). Če se tlorisi ne ujemajo na ~1 m (vsaj 8 parov), vrže napako: lega ni zanesljiva. Podatki OSM so pod ODbL 1.0 (README.md,
// »Zasluge«).
// Vrne: page, errors (stran igre), tr (def.bld, def.yard brez vrstic orodja, točke ceste), probe (tla sveta pod točkami), XZ (stopinje →
// metri sveta po prileganju), toXZ/toLL (po GEO), nodes/ways/rels (OSM), bWays (stavbe OSM, sklenjene poti), rects0 (njihovi pravokotniki
// po GEO), ap (prileganje točke), pairs ([vrstica def.bld, indeks bWays, odmik središč v m]), fit, res1, p90.
import { openGame, startTrack } from '../tests/browser/lib.mjs';
import { osmParse, geo, minRect } from './proga-uvoz.mjs';
import fs from 'node:fs';
import path from 'node:path';

const UA = 'track-data-tool/1.0 (one-off map extract)';   // (a generic name: nothing of the project or its people goes to the map's server)

export async function osmLega(browser, base, id, osmDir) {
  const { page, errors } = await openGame(browser, base + '/index.html', { quality: 'normal', shadows: 0 }, { width: 480, height: 270 });
  await startTrack(page, id);
  const tr = await page.evaluate((id) => { const Tr = window.__game.race.track, def = Tr.def, G = window.GEO && GEO.tracks[id], pts = [];
    for (let i = 0; i < Tr.px.length; i += 4) pts.push([Tr.px[i], Tr.pz[i]]);
    const D = window[{ livorno: 'LV_DATA' }[id]];   // (a track whose world data is in js/data/<id>.js: its buildings are there)
    return { G: G || null, bld: def.bld || (D && D.bld) || [], yard: def.houseWays >= 0 ? (def.yard || []).slice(0, def.houseWays) : def.yard || [], pts,   // (the yard without this tool's own rows)
      frozen: !!(def.test || def.pending), len: Tr.len, n: Tr.px.length }; }, id);
  if (tr.frozen) throw new Error(id + ': testna proga ali proga na odločanju (zamrznjena)');
  const ownJ = new URL('./' + id + '/' + id + '.json', import.meta.url);   // (a track made by tools/proga-podatki.py and not in GEO: its frame, the origin
  if (!tr.G && fs.existsSync(ownJ)) { const J = JSON.parse(fs.readFileSync(ownJ, 'utf8')); tr.G = { lat0: J.lat0, lon0: J.lon0, rot: 0, kind: 'real' }; }   // at the start line, no turn)
  if (!tr.G || tr.G.kind !== 'real') throw new Error(id + ': proge ni v GEO v pravem merilu (js/geo.js)');
  // the world's ground under a list of points: [the nearest sample of the road (-1 beyond the band), metres beyond the barrier, metres from the start]
  const probe = (P) => page.evaluate((P) => { const A = World.api, Tr = window.__game.race.track;
    return P.map(([x, z]) => { const n = A.nrNear(x, z), i = n.i, dd = n.dd; return [i, +dd.toFixed(2), Math.round(Tr.nearestIdx(x, z) * Tr.len / Tr.px.length), +n.d.toFixed(2)]; }); }, P);

  // ---- the frame: the world's metres <-> degrees (GEO: the origin and the turn, x east, z south) ----
  const g = geo(tr.G.lat0, tr.G.lon0), r0 = tr.G.rot * Math.PI / 180, c0 = Math.cos(r0), s0 = Math.sin(r0);
  const toXZ = (lat, lon) => { const [e, s] = g.xz(lat, lon); return [e * c0 - s * s0, e * s0 + s * c0]; };
  const toLL = (x, z) => g.ll(x * c0 + z * s0, -x * s0 + z * c0);

  // ---- the tiles: 0.01° squares the road passes, and their neighbours within 150 m ----
  const T = 0.01, tiles = new Set(), dLat = 150 / 111000, dLon = 150 / (111000 * Math.cos(tr.G.lat0 * Math.PI / 180));
  for (const p of tr.pts) { const [la, lo] = toLL(p[0], p[1]); for (const a of [-dLat, 0, dLat]) for (const b of [-dLon, 0, dLon]) tiles.add(Math.floor((la + a) / T) + ',' + Math.floor((lo + b) / T)); }
  fs.mkdirSync(osmDir, { recursive: true });
  const nodes = new Map(), ways = new Map(), rels = new Map(); let fetched = 0;
  const get = async (w, s, e, n, depth) => {   // (one bbox, kept as a file; too many nodes in it (400): its four quarters)
    const bbox = [w, s, e, n].map(v => v.toFixed(5)).join(','), file = path.join(osmDir, bbox.replace(/,/g, '_') + '.osm');
    if (fs.existsSync(file)) return [fs.readFileSync(file, 'utf8')];
    const quarters = async () => { const mx = (w + e) / 2, my = (s + n) / 2, o = []; for (const q of [[w, s, mx, my], [mx, s, e, my], [w, my, mx, n], [mx, my, e, n]]) o.push(...await get(...q, depth + 1)); return o; };
    if (fs.existsSync(file + '.4')) return quarters();
    for (let k = 0; k < 4; k++) {
      try { const res = await fetch('https://api.openstreetmap.org/api/0.6/map?bbox=' + bbox, { headers: { 'User-Agent': UA } }); fetched++;
        if (res.ok) { const xml = await res.text(); if (!/<osm\b/.test(xml.slice(0, 400))) throw new Error('ni izvleček OSM'); fs.writeFileSync(file, xml); await new Promise(r => setTimeout(r, 1000)); return [xml]; }
        if (res.status === 400 && depth < 3) { fs.writeFileSync(file + '.4', ''); return quarters(); }
        console.log('  ' + bbox + ': ' + res.status); }
      catch (err) { console.log('  ' + bbox + ': ' + err.message); }
      await new Promise(r => setTimeout(r, 2000 * (k + 1)));
    }
    throw new Error('OSM: kos ' + bbox + ' ni prenesen');
  };
  for (const t of [...tiles].sort()) { const [iy, ix] = t.split(',').map(Number);
    for (const xml of await get(ix * T, iy * T, (ix + 1) * T, (iy + 1) * T, 0)) { const o = osmParse(xml); for (const [k, v] of o.nodes) nodes.set(k, v); for (const w of o.ways) ways.set(w.id, w); for (const r of o.rels) rels.set(r.id, r); } }
  console.log(`${id}: ${tiles.size} kosov OSM po ${T}° (${fetched} prenesenih), ${nodes.size} točk, ${ways.size} poti`);

  // ---- the frame set on the houses' footprints: def.bld against building=* (GEO's frame is made for the globe: tens of metres and
  // a part of a degree off). First the turn and the shift most footprints agree on, then a rigid fit by least squares. ----
  const line = (w, f) => { const P = []; for (const r of w.nds) { const n = nodes.get(r); if (n) P.push(f(n.lat, n.lon)); } return P; };
  const closed = (w) => w.nds.length > 3 && w.nds[0] === w.nds[w.nds.length - 1];
  const bWays = [...ways.values()].filter(w => w.tags.building && closed(w));
  const rects0 = bWays.map(w => minRect(line(w, toXZ).slice(0, -1)));
  const own = tr.bld.map((b, i) => ({ i, b })).filter(o => o.b[6] <= 1);
  const pair = (f, lim) => { const out = [];   // each of the track's footprints with the map's nearest of a like size
    for (const o of own) { let best = -1, bd = lim; for (let k = 0; k < rects0.length; k++) { const q = f(rects0[k]), d = Math.hypot(q[0] - o.b[0], q[1] - o.b[1]), ar = rects0[k][2] * rects0[k][3] / (o.b[2] * o.b[3]);
      if (d < bd && ar > 0.6 && ar < 1.6) { bd = d; best = k; } } if (best >= 0) out.push([o.i, best, bd]); } return out; };
  let fit = { c: 1, s: 0, tx: 0, tz: 0 };
  const ap = (p) => [p[0] * fit.c - p[1] * fit.s + fit.tx, p[0] * fit.s + p[1] * fit.c + fit.tz];
  const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
  const before = pair(ap, 15);
  { let top = 0; for (let rot = -3; rot < 3.01; rot += 0.25) { const r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), bins = new Map();   // (votes of every pair, in 3 m bins)
      for (const o of own) for (const q of rects0) { const dx = o.b[0] - (q[0] * c - q[1] * s), dz = o.b[1] - (q[0] * s + q[1] * c); if (Math.abs(dx) > 150 || Math.abs(dz) > 150) continue;
        const k = Math.round(dx / 3) + ',' + Math.round(dz / 3); bins.set(k, (bins.get(k) || 0) + 1); }
      for (const [k, v] of bins) if (v > top) { top = v; const [ix, iz] = k.split(',').map(Number); fit = { c, s, tx: ix * 3, tz: iz * 3 }; } } }
  for (let pass = 0, lim = 6; pass < 4; pass++, lim = 3) { const pr = pair(ap, lim); if (pr.length < 8) break;
    let px = 0, pz = 0, qx = 0, qz = 0; for (const [i, k] of pr) { px += rects0[k][0]; pz += rects0[k][1]; qx += tr.bld[i][0]; qz += tr.bld[i][1]; }
    px /= pr.length; pz /= pr.length; qx /= pr.length; qz /= pr.length; let a = 0, b = 0;
    for (const [i, k] of pr) { const ux = rects0[k][0] - px, uz = rects0[k][1] - pz, vx = tr.bld[i][0] - qx, vz = tr.bld[i][1] - qz; a += ux * vx + uz * vz; b += ux * vz - uz * vx; }
    const th = Math.atan2(b, a), c = Math.cos(th), s = Math.sin(th); fit = { c, s, tx: qx - (px * c - pz * s), tz: qz - (px * s + pz * c) }; }
  const pairs = pair(ap, 3), res1 = med(pairs.map(p => p[2])), p90 = [...pairs.map(p => p[2])].sort((x, y) => x - y)[Math.floor(pairs.length * 0.9)];
  console.log(`lega: ${own.length} tlorisov proge, ${bWays.length} stavb OSM; pari po GEO ${before.length}, po prileganju ${pairs.length}, odmik središč (mediana) ${res1.toFixed(2)} m (90 %: ${p90 ? p90.toFixed(2) : '?'} m); popravek GEO ${fit.tx.toFixed(2)}, ${fit.tz.toFixed(2)} m, zasuk ${(Math.atan2(fit.s, fit.c) * 180 / Math.PI).toFixed(3)}°`);
  if (!(pairs.length >= 8 && res1 < 1.2)) throw new Error('tlorisi proge se ne ujemajo z OSM: lega ni zanesljiva, vrstic ni');
  const XZ = (lat, lon) => ap(toXZ(lat, lon));
  return { page, errors, tr, probe, toXZ, toLL, nodes, ways, rels, line, closed, bWays, rects0, own, pair, pairs, fit, ap, med, res1, p90, before, g, XZ };
}
