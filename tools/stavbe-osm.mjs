// Podatki stavb ob progi iz OpenStreetMap za graditelja stavb (js/world-stavbe.js, put(o)); docs/realizem/paket-s.md, »Orodje za podatke
// stavb«. Vse kot v resnici, samo po virih: kar zemljevid o stavbi pove, orodje prevede v možnosti put(); česar ne pove, ostane brez
// vrednosti in odloči komplet države (kot doslej). Orodje samo izpiše poročilo: v progo in v graditelja ne zapisuje ničesar (to spremeni
// videz in gre posebej, s slikami prej in potem).
// Zaženi:
//   node tools/stavbe-osm.mjs spa --osm <mapa>     kosi OSM v <mapa> (kar manjka, prenese z glavnega API-ja; CLAUDE.md: nikoli Google)
//   … --json f.json                                poročilo po vrsticah def.bld: oznake, možnosti put(), okvir po glavni smeri sten, krila
//   … --slog north                                 slog kompleta (privzeto ga orodje prebere iz igre: država proge → komplet)
// Oznake → možnosti (oznake(tags, slog)):
//   building=*                  type ('small': garaža, lopa, nadstrešek za avto …; 'flats': blok; 'house': hiša); po vrsti tudi privzeto fl
//                               (garaža, lopa, pritlična hiša: 1), označeno kot privzeto, ne kot vir
//   building:levels             fl (nadstropja brez podstrešja, roof:levels se ne šteje)
//   height, roof:height         hh (višina sten: height − roof:height; pri ravni strehi height; brez height nadstropja × 3 + 1 kot uvoz
//                               tools/proga-uvoz.mjs; sam height s poševno streho je višina s streho vred, zato z opombo)
//   roof:shape                  shape (1 dvokapnica, 2 štirikapnica, 3 ravna, 4 piramidna; drugih oblik graditelj nima: opomba)
//   roof:colour, building:colour  roof, wall ([r, g, b] 0..1; šestnajstiški zapis ali ime barve)
//   roof:material               roofK (0 kritina sloga, 1 druga kritina sloga; kritine, ki je slog nima, ni: opomba)
//   building:material, building:facade:material   fin (0 omet, 1 ali 2 obloga sloga; obloge, ki je slog nima, ni: opomba)
// Obrisi (točke v metrih sveta, sklenjen obris brez ponovljene prve točke):
//   glavnaSmer(P)               smer, v kateri teče največ dolžine sten (po modulu 90°); najmanjši pravokotnik (minRect) se pri obrisu z
//                               zamaknjeno ali poševno stranico zasuče za več stopinj, glavna smer ne
//   okvir(P, kot)               pravokotnik okrog obrisa v dani smeri: [x, z, dolžina, širina, kot] kot vrstica def.bld
//   razrez(P)                   obris s pravimi koti razreže na največ 4 pravokotnike (krila) in jih zapiše kot možnost wings graditelja:
//                               [x, z, dolžina, širina (v okviru), stene (število v osnovi 3: 2 = stena ob drugem krilu), podaljški strehe × 4]
//   stik(P, Q)                  skupna stena dveh obrisov (dolžina, smer): prizidek stoji v smeri stene, ki si jo deli z večjo stavbo
// Relacije (stavba okrog dvorišča je v OSM relacija type=multipolygon: zunanji obroč je obris, notranji obroči so dvorišča):
//   obroci(rel, ways)           obroči relacije, speti iz njenih poti (vloga outer ali prazna: zunanji; inner: notranji), in kaj manjka
//   stavbeRelacij(rels, ways, tocke)   stavbe iz relacij: obris, dvorišča (luknje), oznake relacije; relacija z več zunanjimi obroči da
//                               stavbo na obroč; relacije, ki ji v izvlečku manjka pot ali se obroč ne sklene, ne bere (nepopolne)
//   razrez(P, { luknje })       dvorišča se izrežejo iz obrisa: hiša okrog dvorišča so krila okrog njega (do 4); kjer jih je več, ostane
//                               en pravokotnik z razlogom in opombo, da dvorišča v možnostih ni
// Meja: building=* na sklenjeni poti ali na relaciji multipolygon; relacij type=building (deli stavb v 3D) orodje ne bere. Podatki OSM
// so pod ODbL 1.0 (zasluge v README.md).
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

// the styles' roofs and wall finishes: a copy of STYLES of js/world-stavbe.js (tests/stavbe-osm.test.js holds the two together)
export const STYLES = { med: { roof: 'tile', fin: ['stone'] }, north: { roof: 'slate', roof2: 'tile', fin: ['stone', 'brick'] },
  cape: { roof: 'tile', roof2: 'thatch', fin: ['stone'] }, alp: { roof: 'tile', roof2: 'metal', fin: [{ up: 'timber', gr: 'plaster' }, 'stone'] },
  gora: { roof: 'metal', roof2: 'slate', fin: [{ up: 'timber', gr: 'stone' }, 'stone'] }, les: { roof: 'metal', roof2: 'tile', fin: ['logs', 'lap'] } };

/* ---------------- the tags ---------------- */
// building=* → the builder's type and what the kind itself says (a garage, a shed, a bungalow: one floor)
const VRSTE = { garage: ['small', 1], garages: ['small', 1], carport: ['small', 1], shed: ['small', 1], hut: ['small', 1], greenhouse: ['small', 1], kiosk: ['small', 1],
  toilets: ['small', 1], service: ['small', 1], bungalow: ['house', 1], house: ['house'], detached: ['house'], semidetached_house: ['house'], terrace: ['house'],
  residential: ['house'], farm: ['house'], cabin: ['house'], static_caravan: ['house'], apartments: ['flats'], dormitory: ['flats'] };
const OBLIKE = { gabled: 1, hipped: 2, 'half-hipped': 2, flat: 3, pyramidal: 4 };   // (roof:shape → shape; a shape the builder has not (skillion, mansard, round ...) stays the kit's and is noted)
const KRITINE = { roof_tiles: 'tile', tile: 'tile', tiles: 'tile', slate: 'slate', metal: 'metal', metal_sheet: 'metal', tin: 'metal', zinc: 'metal', copper: 'metal', thatch: 'thatch', reed: 'thatch' };
const OBLOGE = { plaster: 'plaster', plastered: 'plaster', stucco: 'plaster', render: 'plaster', stone: 'stone', sandstone: 'stone', limestone: 'stone', granite: 'stone',
  brick: 'brick', bricks: 'brick', timber_framing: 'timber', wood: 'wood', timber: 'wood', log: 'logs', logs: 'logs' };
const BARVE = { white: 'ffffff', black: '000000', grey: '808080', gray: '808080', lightgrey: 'd3d3d3', lightgray: 'd3d3d3', darkgrey: 'a9a9a9', darkgray: 'a9a9a9', silver: 'c0c0c0', red: 'ff0000', darkred: '8b0000',
  maroon: '800000', brown: 'a52a2a', saddlebrown: '8b4513', sienna: 'a0522d', orange: 'ffa500', yellow: 'ffff00', beige: 'f5f5dc', ivory: 'fffff0', tan: 'd2b48c', khaki: 'f0e68c', green: '008000', darkgreen: '006400',
  blue: '0000ff', pink: 'ffc0cb', salmon: 'fa8072', firebrick: 'b22222', slategrey: '708090', slategray: '708090', dimgrey: '696969', dimgray: '696969', gainsboro: 'dcdcdc', linen: 'faf0e6', wheat: 'f5deb3' };

// a colour of the map (#rgb, #rrggbb or a name) → [r, g, b] of 0..1, or null
export function barva(v) {
  let s = String(v == null ? '' : v).trim().toLowerCase().replace(/[\s_-]/g, ''); if (BARVE[s]) s = '#' + BARVE[s];
  const m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/); if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
  return [0, 2, 4].map(k => +(parseInt(h.slice(k, k + 2), 16) / 255).toFixed(3));
}
// a length of the map ("7", "7.5 m", "7,5", "23 ft", "23'", "23'6\"") → metres, or null
export function metri(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase().replace(',', '.'); let m;
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(m|metres?|meters?)?$/))) return +m[1];
  if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(ft|feet|')\s*(?:(\d+(?:\.\d+)?)\s*(?:in|"))?$/))) return +((+m[1] * 0.3048) + (m[3] ? +m[3] * 0.0254 : 0)).toFixed(2);
  return null;
}
// the finish of a style that draws this material: its number for put() (0 the plaster), or -1
const obloga = (S, k) => { if (k === 'plaster') return 0;
  const is = (f, n) => f === n || (f && f.up === n), fin = S.fin || [];
  for (const n of k === 'wood' ? ['lap', 'timber', 'logs'] : [k]) { const i = fin.findIndex(f => is(f, n)); if (i >= 0) return i + 1; }
  return -1; };

// a building's tags → { o: the options of put() the map gives, viri: { option: 'tag=value' }, privzeto: { option: why (by the kind, not a
// source) }, opombe: [what the map says and the builder cannot draw, or what is uncertain] }
export function oznake(tags, slog) {
  const t = tags || {}, S = STYLES[slog] || STYLES.med, o = {}, viri = {}, privzeto = {}, opombe = [], src = (k) => k + '=' + t[k];
  const bt = String(t.building || '').toLowerCase(), V = VRSTE[bt];
  if (V) { o.type = V[0]; viri.type = src('building'); }
  const lv = metri(t['building:levels']);
  if (lv != null && lv >= 1) { o.fl = Math.floor(lv); viri.fl = src('building:levels'); }
  else if (t['building:levels'] != null) opombe.push('building:levels=' + t['building:levels'] + ': ni število nadstropij');
  else if (V && V[1]) { o.fl = V[1]; privzeto.fl = 'building=' + bt + ': eno nadstropje'; }
  const rs = String(t['roof:shape'] || '').toLowerCase();
  if (OBLIKE[rs]) { o.shape = OBLIKE[rs]; viri.shape = src('roof:shape'); }
  else if (rs) opombe.push('roof:shape=' + rs + ': te oblike graditelj nima');
  const h = metri(t.height), rh = metri(t['roof:height']);
  if (t.height != null && h == null) opombe.push('height=' + t.height + ': ni višina');
  if (h > 0 && rh != null && h - rh >= 1.8) { o.hh = +(h - rh).toFixed(1); viri.hh = src('height') + ', ' + src('roof:height'); }
  else if (h > 0 && o.shape === 3) { o.hh = +h.toFixed(1); viri.hh = src('height') + ', ' + src('roof:shape'); }
  else if (viri.fl) { o.hh = o.fl * 3 + 1; viri.hh = src('building:levels') + ' (× 3 + 1 m)'; }
  else if (h > 0) { o.hh = +h.toFixed(1); viri.hh = src('height'); opombe.push('height brez roof:height: višina s streho vred'); }
  const rc = barva(t['roof:colour'] || t['roof:color']), wc = barva(t['building:colour'] || t['building:color']);
  for (const [k, key, c] of [['roof', 'roof:colour', rc], ['wall', 'building:colour', wc]]) { const raw = t[key] != null ? t[key] : t[key.replace('colour', 'color')];
    if (c) { o[k] = c; viri[k] = key + '=' + raw; } else if (raw != null) opombe.push(key + '=' + raw + ': neznana barva'); }
  const rm = String(t['roof:material'] || '').toLowerCase(), rk = KRITINE[rm];
  if (rk && rk === S.roof) { o.roofK = 0; viri.roofK = src('roof:material'); }
  else if (rk && rk === S.roof2) { o.roofK = 1; viri.roofK = src('roof:material'); }
  else if (rm) opombe.push('roof:material=' + rm + ': te kritine slog nima');
  const fk = t['building:facade:material'] != null ? 'building:facade:material' : 'building:material', fm = String(t[fk] || '').toLowerCase(), fo = OBLOGE[fm], fi = fo ? obloga(S, fo) : -1;
  if (fi >= 0) { o.fin = fi; viri.fin = src(fk); }
  else if (fm) opombe.push(fk + '=' + fm + ': te obloge slog nima');
  if (o.wall && o.fin == null) opombe.push('barva sten brez materiala: graditelj nariše omet');
  return { o, viri, privzeto, opombe };
}

/* ---------------- the outlines ---------------- */
const HP = Math.PI / 2;
const mod90 = (a) => a - Math.round(a / HP) * HP;                    // (an angle against the nearest of the two axes: -45°..45°)
const norm = (a) => { a = Math.atan2(Math.sin(a), Math.cos(a)); return a <= -HP ? a + Math.PI : a > HP ? a - Math.PI : a; };   // (as minRect: -90°..90°)
const edges = (P) => P.map((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1]; return { a, b, l: Math.hypot(dx, dz), th: Math.atan2(dz, dx) }; }).filter(e => e.l > 1e-6);
export function ploscina(P) { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]); return Math.abs(a / 2); }
const znotraj = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

// the direction most of the walls' length runs in (modulo 90°, -45°..45°): the mean of the edges' directions taken four times round,
// by their length; then once more with only the walls within 12° of it (a slanted or a short skew wall does not turn the house)
export function glavnaSmer(P) {
  const E = edges(P), mean = (f) => { let c = 0, s = 0; for (const e of E) if (f(e)) { c += e.l * Math.cos(4 * e.th); s += e.l * Math.sin(4 * e.th); } return c || s ? Math.atan2(s, c) / 4 : null; };
  const a = mean(() => true); if (a == null) return 0;
  const b = mean((e) => Math.abs(mod90(e.th - a)) < 12 * Math.PI / 180);
  return mod90(b == null ? a : b);
}
// the share of the walls' length that runs along the two axes of a direction (within tol degrees); P an outline, or a list of rings (the
// outline and its yards)
export function pravokotnost(P, ang, tol = 10) { const E = (Array.isArray(P[0] && P[0][0]) ? P : [P]).flatMap(edges); let on = 0, all = 0; for (const e of E) { all += e.l; if (Math.abs(mod90(e.th - ang)) < tol * Math.PI / 180) on += e.l; } return all ? on / all : 0; }
// the rectangle round an outline along a direction: [cx, cz, length, width, angle] (the length the longer, the angle -90°..90°, as minRect)
export function okvir(P, ang) {
  const c = Math.cos(ang), s = Math.sin(ang); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const [x, z] of P) { const u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; let L = u1 - u0, W = v1 - v0, a = ang; if (W > L) { [L, W] = [W, L]; a += HP; }
  return [cu * c - cv * s, cu * s + cv * c, L, W, norm(a)];
}
// an outline in a frame's own axes (x along its length, about its centre)
const vOkvir = (P, F) => { const c = Math.cos(F[4]), s = Math.sin(F[4]); return P.map(([x, z]) => [(x - F[0]) * c + (z - F[1]) * s, -(x - F[0]) * s + (z - F[1]) * c]); };
const izOkvira = (F, x, z) => { const c = Math.cos(F[4]), s = Math.sin(F[4]); return [F[0] + x * c - z * s, F[1] + x * s + z * c]; };

// an outline cut into at most `max` rectangles along its main direction:
//   { okvir: [cx, cz, L, W, ang] (the whole), deli: [[x0, x1, z0, z1], ...] (in the frame, the largest first), pokritost (the rectangles'
//     area over the outline's), wings: the option of put() (null: one rectangle, or an outline the rectangles do not cover), razlog }
// The walls' lines (corners within `tol` metres are one line) make a grid; a cell is the house's where its centre lies inside the outline;
// the largest rectangle of free cells is taken, then the next, each beside the ones before (none over another). A piece narrower than
// `ozko` metres or smaller than `malo` m² is left out (a step, a chimney, a porch's corner).
// `luknje`: the yards inside the outline (the inner rings of a multipolygon): their corners join the grid, their cells are not the house's,
// their area is not the outline's; a house round a yard comes out as the wings round it.
export function razrez(P, { max = 4, tol = 0.4, ozko = 1.5, malo = 4, kot = 10, luknje = [] } = {}) {
  const F = okvir(P, glavnaSmer(P)), A = ploscina(P) - luknje.reduce((a, H) => a + ploscina(H), 0), one = (razlog, deli = [[-F[2] / 2, F[2] / 2, -F[3] / 2, F[3] / 2]], pokritost = A ? F[2] * F[3] / A : 0) => ({ okvir: F, deli, pokritost: +pokritost.toFixed(3), wings: null, razlog });
  if (P.length < 4 || !(A > 0)) return one('obris nima štirih točk');
  const sh = pravokotnost([P, ...luknje], F[4], kot); if (sh < 0.9) return one('stene niso pod pravim kotom (' + Math.round(sh * 100) + ' % dolžine v oseh)');
  const Q = vOkvir(P, F), HQ = luknje.map(H => vOkvir(H, F)), lines = (k) => { const v = [Q, ...HQ].flat().map(p => p[k]).sort((a, b) => a - b), out = []; let run = [v[0]];
    for (let i = 1; i <= v.length; i++) { if (i < v.length && v[i] - run[0] <= tol) { run.push(v[i]); continue; } out.push(run.reduce((a, b) => a + b, 0) / run.length); run = [v[i]]; } return out; };
  const xs = lines(0), zs = lines(1), nx = xs.length - 1, nz = zs.length - 1;
  if (nx < 1 || nz < 1) return one('obris nima ploščine');
  if (nx * nz > 400) return one('preveč lomov (' + P.length + ' točk)');
  const cell = []; for (let i = 0; i < nx; i++) { cell.push([]); for (let j = 0; j < nz; j++) { const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2; cell[i].push(znotraj(Q, cx, cz) && !HQ.some(H => znotraj(H, cx, cz)) ? 1 : 0); } }
  const deli = []; let cov = 0;
  for (;;) { let best = null;   // (the largest rectangle of the house's cells no piece has yet)
    for (let i0 = 0; i0 < nx; i0++) for (let j0 = 0; j0 < nz; j0++) { if (cell[i0][j0] !== 1) continue; let jMax = nz;
      for (let i1 = i0; i1 < nx; i1++) { let j1 = j0; while (j1 < jMax && cell[i1][j1] === 1) j1++; jMax = j1; if (jMax === j0) break;
        const a = (xs[i1 + 1] - xs[i0]) * (zs[jMax] - zs[j0]); if (!best || a > best.a + 1e-9) best = { a, i0, i1, j0, j1: jMax - 1 }; } }
    if (!best) break;
    for (let i = best.i0; i <= best.i1; i++) for (let j = best.j0; j <= best.j1; j++) cell[i][j] = 2;
    const r = [xs[best.i0], xs[best.i1 + 1], zs[best.j0], zs[best.j1 + 1]];
    if (Math.min(r[1] - r[0], r[3] - r[2]) < ozko || best.a < malo) continue;
    if (deli.length >= max) return one('več kot ' + max + ' pravokotniki');
    deli.push(r); cov += best.a; }
  const pok = cov / A;
  if (!deli.length || pok < 0.85 || pok > 1.1) return one('pravokotniki ne pokrijejo obrisa (' + Math.round(pok * 100) + ' %)');
  if (deli.length === 1) return { okvir: F, deli, pokritost: +pok.toFixed(3), wings: null, razlog: 'en pravokotnik' };
  return { okvir: F, deli, pokritost: +pok.toFixed(3), wings: krila(deli), razlog: deli.length + ' pravokotniki' };
}
// the pieces of razrez() as the option `wings` of put(): [x, z, length (along the frame), width, walls, ext × 4]. walls: a number in base 3,
// a digit per wall [-x, +x, -z, +z]: 2 where another wing stands against it (over more than half a metre). ext: where a wing's gable end
// (the end of its longer side) meets another wing's long side, its roof runs on behind that wall up to the other roof's slope (half its own
// span, at most to the other's ridge); elsewhere 0.
export function krila(deli) {
  const R = (r) => +r.toFixed(2), dolg = (r, k) => (k < 2 ? 1 : -1) * ((r[1] - r[0]) - (r[3] - r[2])) > -0.05;   // (is wall k an end of the piece's longer side)
  return deli.map((r, i) => { const at = [0, 0, 0, 0], ex = [0, 0, 0, 0];
    deli.forEach((q, j) => { if (j === i) return;
      for (let k = 0; k < 4; k++) { const ax = k < 2 ? 0 : 2, bx = 2 - ax, mine = r[ax + (k & 1)], theirs = q[ax + 1 - (k & 1)];   // (my wall's line, the other's facing wall)
        if (Math.abs(mine - theirs) > 0.05) continue;
        const ov = Math.min(r[bx + 1], q[bx + 1]) - Math.max(r[bx], q[bx]); if (ov <= 0.5) continue;
        at[k] = 2;
        const span = r[bx + 1] - r[bx], depth = q[ax + 1] - q[ax], along = q[bx + 1] - q[bx];
        if (dolg(r, k) && along >= depth) ex[k] = Math.max(ex[k], R(Math.min(span, depth) / 2)); } });
    return [R((r[0] + r[1]) / 2), R((r[2] + r[3]) / 2), R(r[1] - r[0]), R(r[3] - r[2]), at[0] + at[1] * 3 + at[2] * 9 + at[3] * 27, ...ex]; });
}
// the wall two outlines share: { len: metres of walls of P that lie on walls of Q (within `tol` metres and 8°), ang: the direction of the
// longest such wall, -90°..90° }, or null (they do not touch)
export function stik(P, Q, tol = 0.35) {
  let len = 0, top = 0, ang = 0;
  for (const e of edges(P)) for (const f of edges(Q)) {
    let d = e.th - f.th; d -= Math.round(d / Math.PI) * Math.PI; if (Math.abs(d) > 8 * Math.PI / 180) continue;
    const ux = Math.cos(f.th), uz = Math.sin(f.th), t = [e.a, e.b].map(p => (p[0] - f.a[0]) * ux + (p[1] - f.a[1]) * uz), n = [e.a, e.b].map(p => Math.abs(-(p[0] - f.a[0]) * uz + (p[1] - f.a[1]) * ux));
    if (Math.max(n[0], n[1]) > tol) continue;
    const ov = Math.min(Math.max(t[0], t[1]), f.l) - Math.max(Math.min(t[0], t[1]), 0); if (ov <= 0.3) continue;
    len += ov; if (ov > top) { top = ov; ang = norm(f.th); } }
  return len > 0 ? { len: +len.toFixed(2), ang } : null;
}
// against which walls of a frame ([cx, cz, L, W, ang]; [-x, +x, -z, +z]) other outlines stand (a neighbour's wall on it over more than a
// metre): the option `att` of put() (1 a neighbour), or null where the house stands free
export function sosedi(F, drugi, tol = 0.35) {
  const h = [F[2] / 2, F[3] / 2], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => izOkvira(F, a * h[0], b * h[1]));
  const W = [[C[3], C[0]], [C[1], C[2]], [C[0], C[1]], [C[2], C[3]]], at = W.map(w => { let l = 0; for (const Q of drugi) { const s = stik(w, Q, tol); if (s) l += s.len / 2; } return l > 1 ? 1 : 0; });   // (a wall as a two-point outline: each of its two edges counts once)
  return at.some(v => v) ? at : null;
}

// the rings of a map's multipolygon relation, chained from its member ways (as ringsOf of tools/proga-uvoz.mjs; here also the inner rings
// and what is missing): { zunanji, notranji: rings of node ids (the first repeated at the end), manjka: member ways the extract has not,
// odprti: chains that do not close }. ways: Map id → { nds }. A member's role 'outer' or none is an outer ring's way, 'inner' an inner's;
// other roles and members that are not ways are not the outline's.
export function obroci(rel, ways) {
  const out = { zunanji: [], notranji: [], manjka: 0, odprti: 0 };
  for (const [role, key] of [['outer', 'zunanji'], ['inner', 'notranji']]) { const segs = [];
    for (const m of rel.members) { if (m.type !== 'way' || (m.role || 'outer') !== role) continue; const w = ways.get(m.ref); if (w && w.nds.length > 1) segs.push(w.nds.slice()); else out.manjka++; }
    while (segs.length) { let cur = segs.shift(), ch = true;
      while (cur[0] !== cur[cur.length - 1] && ch) { ch = false;
        for (let k = 0; k < segs.length; k++) { const s = segs[k], a = cur[0], b = cur[cur.length - 1];
          if (s[0] === b) cur = cur.concat(s.slice(1)); else if (s[s.length - 1] === b) cur = cur.concat(s.slice().reverse().slice(1));
          else if (s[s.length - 1] === a) cur = s.slice(0, -1).concat(cur); else if (s[0] === a) cur = s.slice().reverse().slice(0, -1).concat(cur); else continue;
          segs.splice(k, 1); ch = true; break; } }
      if (cur[0] === cur[cur.length - 1] && cur.length > 3) out[key].push(cur); else out.odprti++; } }
  return out;
}
// the buildings the map draws as multipolygon relations (a house round a yard: the outer ring its outline, the inner rings its yards):
//   { stavbe: [{ osm: 'relation/id', tags, P, luknje: [outline, ...], pot, opombe }], nepopolne: ['relation/id', ...] }
// rels: the relations ({ id, tags, members }); ways: Map id → { nds, tags }; tocke(ids): a ring's points in the world's metres (null: a
// node the extract has not). The tags are the relation's; a relation with nothing but type=multipolygon (the map's old way of writing)
// takes its one outer way's. A relation of several outer rings gives a building per ring, each with the inner rings that lie in it.
// pot: the id of the closed way that alone is the building's outer ring (the same house may also be in the list of the building ways), or
// null. A relation with a way missing, a ring left open or a node missing is not read (the extract's edge): it is named in nepopolne.
export function stavbeRelacij(rels, ways, tocke) {
  const je = (v) => !!v && v !== 'no', stavbe = [], nepopolne = [];
  for (const r of rels) { if (r.tags.type !== 'multipolygon') continue;
    const zun = r.members.filter(m => m.type === 'way' && (m.role || 'outer') === 'outer').map(m => ways.get(m.ref)).filter(Boolean);
    let tags = r.tags; const opombe = [];
    if (!je(tags.building)) { if (Object.keys(tags).some(k => k !== 'type') || zun.length !== 1 || !je((zun[0].tags || {}).building)) continue;
      tags = zun[0].tags; opombe.push('oznake so na zunanji poti, relacija ima samo type (stari zapis)'); }
    const O = obroci(r, ways), pts = (ring) => { const p = tocke(ring.slice(0, -1)); return p && p.length >= 3 ? p : null; };
    const Z = O.zunanji.map(pts), N = O.notranji.map(pts);
    if (O.manjka || O.odprti || !Z.length || Z.includes(null) || N.includes(null)) { nepopolne.push('relation/' + r.id); continue; }
    const sred = (H) => [H.reduce((a, p) => a + p[0], 0) / H.length, H.reduce((a, p) => a + p[1], 0) / H.length], kje = N.map(H => { const c = sred(H); return Z.findIndex(P => znotraj(P, c[0], c[1])); });
    const zunaj = kje.filter(i => i < 0).length; if (zunaj) opombe.push('notranji obroč zunaj obrisa: ' + zunaj);
    Z.forEach((P, i) => { const ring = O.zunanji[i], w = zun.find(w => w.nds.length === ring.length && w.nds.every((n, j) => n === ring[j]));
      stavbe.push({ osm: 'relation/' + r.id, tags, P, luknje: N.filter((H, j) => kje[j] === i), pot: w ? w.id : null, opombe: opombe.slice() }); }); }
  return { stavbe, nepopolne };
}

// one building of the map for the builder: its outline (the world's metres) and tags → the options of put() and the report's row;
// luknje: its yards (the inner rings of a multipolygon)
export function stavba(P, tags, slog, drugi = [], luknje = []) {
  const T = oznake(tags, slog), X = razrez(P, { luknje }), F = X.okvir, o = Object.assign({ x: +F[0].toFixed(2), z: +F[1].toFixed(2), L: +F[2].toFixed(2), W: +F[3].toFixed(2), ang: +F[4].toFixed(4) }, T.o);
  // (a neighbour against a wall: on a plain house the option att; on a house of wings in each wing's own walls, where no wing stands)
  if (X.wings) o.wings = X.wings.map(w => { const c = izOkvira(F, w[0], w[1]), at = sosedi([c[0], c[1], w[2], w[3], F[4]], drugi); if (!at) return w;
    const d = [0, 1, 2, 3].map(k => (w[4] / 3 ** k | 0) % 3 || at[k]), v = w.slice(); v[4] = d[0] + d[1] * 3 + d[2] * 9 + d[3] * 27; return v; });
  else { const att = sosedi(F, drugi); if (att) o.att = att; }
  // (a yard the wings do not leave open: the house stays one rectangle, the yard under its roof; said, not hidden)
  const opombe = luknje.length && !X.wings ? T.opombe.concat('dvorišče (' + luknje.length + ') ni v možnostih: hiša ostane en pravokotnik (' + X.razlog + ')') : T.opombe;
  return { o, viri: T.viri, privzeto: T.privzeto, opombe, pokritost: X.pokritost, razlog: X.razlog, pravokotnost: +pravokotnost([P, ...luknje], F[4]).toFixed(3), dvorisca: luknje.length };
}

/* ---------------- the tool ---------------- */
async function main() {
  const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
  const osmDir = opt('--osm'), jsonOut = opt('--json'), slogArg = opt('--slog'), id = argv[0];
  if (!id || !osmDir) { console.log('raba: node tools/stavbe-osm.mjs <proga> --osm <mapa> [--json f.json] [--slog med|north|cape|alp|gora|les]'); process.exit(1); }
  const { serve, launch } = await import('../tests/browser/lib.mjs'), { osmLega } = await import('./osm-lega.mjs');
  const srv = await serve(), browser = await launch();
  try {
    const { page, tr, line, bWays, rects0, ap, XZ, nodes, ways, rels } = await osmLega(browser, srv.base, id, osmDir), { minRect } = await import('./proga-uvoz.mjs');
    const kit = await page.evaluate(() => { const S = World.stavbe, d = S.drzava(window.__game.race.track); return { drzava: d, style: S.komplet(d).style }; });
    const slog = slogArg || kit.style; if (!STYLES[slog]) throw new Error('neznan slog: ' + slog);
    console.log(`komplet: ${kit.drzava || '(privzeti)'}, slog ${slog}`);
    // every row of def.bld with the map's nearest outline of a like size (the shared module pairs only the houses and the halls)
    // the map's buildings: the closed ways (the shared module's, with their rectangles) and the multipolygon relations (a house round a yard)
    const B = bWays.map((w, k) => ({ osm: 'way/' + w.id, tags: w.tags, P: line(w, XZ).slice(0, -1), cen: ap(rects0[k]), ar: rects0[k][2] * rects0[k][3], luknje: [], opombe: [] }));
    const poPoti = new Map(bWays.map((w, k) => [w.id, k])), nWays = B.length;
    const RB = stavbeRelacij([...rels.values()], ways, (ids) => { const P = []; for (const r of ids) { const n = nodes.get(r); if (!n) return null; P.push(XZ(n.lat, n.lon)); } return P; });
    for (const s of RB.stavbe) { const k = s.pot != null && poPoti.has(s.pot) ? poPoti.get(s.pot) : -1;
      if (k >= 0) Object.assign(B[k], { osm: s.osm, tags: Object.assign({}, B[k].tags, s.tags), luknje: s.luknje, opombe: s.opombe });   // (its outer ring is a building way of the list: the same house, now with its yards)
      else { const r = minRect(s.P); B.push({ osm: s.osm, tags: s.tags, P: s.P, cen: [r[0], r[1]], ar: r[2] * r[3], luknje: s.luknje, opombe: s.opombe }); } }
    const OUT = B.map(b => b.P), CEN = B.map(b => b.cen), rows = [];
    const deg = (a) => a * 180 / Math.PI, used = new Map();
    tr.bld.forEach((b, i) => { let best = -1, bd = 3; for (let k = 0; k < CEN.length; k++) { const d = Math.hypot(CEN[k][0] - b[0], CEN[k][1] - b[1]), ar = B[k].ar / (b[2] * b[3]); if (d < bd && ar > 0.6 && ar < 1.6) { bd = d; best = k; } }
      if (best >= 0) { rows.push({ i, k: best, d: bd }); used.set(best, i); } });
    const near = (k) => { const c = CEN[k], out = []; for (let j = 0; j < CEN.length; j++) if (j !== k && Math.hypot(CEN[j][0] - c[0], CEN[j][1] - c[1]) < 60) out.push(j); return out; };
    const tagN = {}, rep = [];
    for (const r of rows) { const b = tr.bld[r.i], w = B[r.k], P = OUT[r.k], nb = near(r.k), S = stavba(P, w.tags, slog, nb.map(j => OUT[j]), w.luknje);
      for (const k of Object.keys(w.tags)) if (/^(building|roof|height)/.test(k)) tagN[k] = (tagN[k] || 0) + 1;
      // the row's rectangle against the frame along the walls: the turn (modulo 90°) and the centre's shift
      const dAng = deg(mod90(b[4] - S.o.ang)), dC = Math.hypot(b[0] - S.o.x, b[1] - S.o.z);
      // a building it shares a wall with, and that one larger: this one is its annexe (its true direction: the shared wall's)
      let ob = null; for (const j of nb) { const s = stik(P, OUT[j]); if (s && s.len > 1 && ploscina(OUT[j]) > 1.5 * ploscina(P) && (!ob || s.len > ob.len)) ob = { vrstica: used.has(j) ? used.get(j) : null, osm: B[j].osm, len: s.len, stena: +deg(s.ang).toFixed(1), odSmeri: +deg(mod90(S.o.ang - s.ang)).toFixed(1), odVrstice: +deg(mod90(b[4] - s.ang)).toFixed(1) }; }
      rep.push({ vrstica: r.i, bld: b, osm: w.osm, tocke: P.length, dvorisca: S.dvorisca, oznake: Object.fromEntries(Object.entries(w.tags).filter(([k]) => /^(building|roof|height)/.test(k))), o: S.o, viri: S.viri, privzeto: S.privzeto, opombe: S.opombe.concat(w.opombe),
        pokritost: S.pokritost, razlog: S.razlog, pravokotnost: S.pravokotnost, odVrstice: { kot: +dAng.toFixed(1), sredisce: +dC.toFixed(2) }, ob }); }
    const cnt = (f) => rep.filter(f).length, opt6 = ['type', 'fl', 'hh', 'shape', 'roof', 'wall', 'fin', 'roofK'];
    console.log(`stavbe: ${tr.bld.length} vrstic def.bld, ${rows.length} z obrisom OSM (od ${B.length} stavb OSM)`);
    console.log(`relacije multipolygon: ${RB.stavbe.length} stavb (${B.length - nWays} novih obrisov, ${RB.stavbe.length - (B.length - nWays)} na poti s seznama; ${B.filter(b => b.luknje.length).length} z dvoriščem), nepopolnih ${RB.nepopolne.length}${RB.nepopolne.length ? ': ' + RB.nepopolne.join(', ') : ''}`);
    console.log('oznake OSM: ' + (Object.entries(tagN).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', ') || 'nobene'));
    console.log('možnosti iz oznak: ' + opt6.map(k => k + ' ' + cnt(r => r.viri[k])).join(', ') + '; privzeto po vrsti: fl ' + cnt(r => r.privzeto.fl));
    console.log(`obrisi: ${cnt(r => r.o.wings)} s krili, ${cnt(r => r.o.att)} ob sosedu, ${cnt(r => r.ob)} prizidkov, ${cnt(r => r.pravokotnost < 0.9)} brez pravih kotov, ${cnt(r => r.dvorisca)} z dvoriščem`);
    const skew = rep.filter(r => Math.abs(r.odVrstice.kot) > 3).sort((a, b) => Math.abs(b.odVrstice.kot) - Math.abs(a.odVrstice.kot));
    console.log(`vrstice, zasukane od glavne smeri sten za več kot 3°: ${skew.length}`);
    for (const r of skew.slice(0, 30)) console.log(`  ${String(r.vrstica).padStart(3)}  ${r.odVrstice.kot.toFixed(1).padStart(6)}°  ${r.bld[2]} × ${r.bld[3]} m, ${r.tocke} točk, v oseh ${Math.round(r.pravokotnost * 100)} %${r.o.wings ? ', krila ' + r.o.wings.length : ''}`);
    const ann = rep.filter(r => r.ob);
    if (ann.length) console.log('prizidki (vrstica → večja stavba: skupna stena, vrstica od stene, glavna smer od stene):');
    for (const r of ann) console.log(`  ${String(r.vrstica).padStart(3)} → ${r.ob.vrstica == null ? r.ob.osm + ' (brez vrstice)' : String(r.ob.vrstica).padStart(3)}: ${r.ob.len.toFixed(1)} m, ${r.ob.odVrstice.toFixed(1)}°, ${r.ob.odSmeri.toFixed(1)}°`);
    if (jsonOut) { fs.mkdirSync(path.dirname(path.resolve(jsonOut)), { recursive: true }); fs.writeFileSync(jsonOut, JSON.stringify({ proga: id, slog, drzava: kit.drzava, nepopolneRelacije: RB.nepopolne, stavbe: rep }, null, 1)); console.log('poročilo: ' + jsonOut); }
  } finally { await browser.close(); srv.close(); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === url.fileURLToPath(import.meta.url)) main().catch(e => { console.error(e.stack || e.message); process.exit(1); });
