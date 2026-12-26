// The four spoilers of every vehicle (26. 12. 2026, the user: »Pri vseh vozilih naredi da lahko kliknes na zadnji spodji odbijac/spojler in
// zamenjas spojler z 4 razlicnimi vsak je vecji boljsi in drazji. Enako naredi za vspredaj … in enako za stranski spojler … To naredi cisto
// za vsa vozila tudi kamioni, cisterne, itd...«): the front, the side (left and right one purchase), the lower rear and the upper rear one.
//  - the shop: four options each (the stock one and three more), each dearer and better than the one before it, the last one at least 2.5
//    times the third; four different names, on every vehicle, in both languages
//  - the driving: the front, the side and the lower rear one of a stage together give and cost what the aero kit of that stage did
//  - the shapes, on every vehicle: a place for each of the four, every option drawn, each next one bigger (length + height + width at
//    least 8 cm more), and next to each other plainly different in the picture: the car drawn with the one and with the other (a small
//    software picture from the corner the garage shows that part from), the pixels that differ make at least 4 dm² of the car
//   node tests/spojlerji.test.js [id ...]
// @run with ^js/(deli|garage-shop|core|render)\.js$|^js/deli/(spojlerji|stara)\.js$|^js/data/deli\.js$|^js/cars/
'use strict';
const geo = require('./lib/deli-geo.js'), C = require('./lib/core.js').loadCore(), { Render, DELI } = geo.loadRender(C);
const fs = require('fs'), path = require('path'), vm = require('vm'), t0 = Date.now();
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data', 'deli.js'), 'utf8')); const DATA = vm.runInThisContext('DELI_DATA');
let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const EL = ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj', 'krilo'], TRI = EL.slice(0, 3), only = process.argv.slice(2);
const FLEET = C.MODELS.filter(m => !m.retired && (!only.length || only.includes(m.id)));

// ---- the shop: options, prices, effects, names
const opts = {}; for (const el of EL) opts[el] = DATA.elementi.find(e => e.id === el).kategorije.flatMap(k => k.moznosti);
check('each of the four has four options: the stock one (free) and three more, each dearer, the last at least 2.5 times the third',
  EL.every(el => { const o = opts[el]; return o.length === 4 && o[0].n === 0 && o[0].cena_eur === 0 && o[1].cena_eur > 0 && o[2].cena_eur > o[1].cena_eur && o[3].cena_eur >= 2.5 * o[2].cena_eur; }),
  EL.map(el => opts[el].map(o => o.cena_eur).join('/')).join(', '));
const text = (s) => ({ grip: +((/oprijem \+([\d,]+) %/.exec(s) || [0, '0'])[1].replace(',', '.')), v: -((/−(\d+) km\/h/.exec(s) || [0, 0])[1]), kg: -((/−(\d+) kg/.exec(s) || [0, 0])[1]) });
check('each next one grips better than the one before', EL.every(el => opts[el].every((o, i) => !i || text(o.kaj_nudi).grip > text(opts[el][i - 1].kaj_nudi).grip)),
  EL.map(el => opts[el].map(o => text(o.kaj_nudi).grip).join('/')).join(', '));
// (the aero kit of 25. 12. 2026: grip +3 / +7 / +15 %, top speed 0 / −2 / −5 km/h, 0 / 0 / −18 kg, 350 / 2.600 / 20.000)
{ const KIT = [{ grip: 3, v: 0, kg: 0, eur: 350 }, { grip: 7, v: -2, kg: 0, eur: 2600 }, { grip: 15, v: -5, kg: -18, eur: 20000 }];
  const sums = [1, 2, 3].map(j => TRI.reduce((s, el) => { const o = opts[el][j], e = text(o.kaj_nudi); return { grip: s.grip + e.grip, v: s.v + e.v, kg: s.kg + e.kg, eur: s.eur + o.cena_eur }; }, { grip: 0, v: 0, kg: 0, eur: 0 }));
  check('the front, side and lower rear one of a stage together: the aero kit\'s grip, top speed, weight and price', JSON.stringify(sums) === JSON.stringify(KIT), JSON.stringify(sums)); }
{ const no = []; for (const M of FLEET) for (const el of EL) for (const [i, lang] of ['sl', 'en'].entries()) {
    const names = opts[el].map((o, j) => { const own = DELI.ime(M, el, j); return own ? own[i] : i ? o.ime_en : o.ime; });
    if (names.some(s => !s) || new Set(names).size !== 4) no.push(`${M.id} ${el} ${lang}: ${names.join(', ')}`); }
  check('four different names on every vehicle, in both languages', !no.length, no.slice(0, 6).join('; ')); }

// ---- the shapes: a small picture of the car (2 cm a pixel, no perspective) from the corner in front or behind; a pixel's colour = the nearest triangle's, shaded
const PX = 0.02, W = 420, H = 190, VIEW = { spojler_spredaj: [32, 10], spojler_strani: [68, 8], spojler_zadaj: [148, 10], krilo: [138, 16] };   // [round from the nose, up] degrees
function picture(list, view) { const [az, elv] = view.map(a => a * Math.PI / 180), d = [Math.cos(elv) * Math.cos(az), Math.sin(elv), Math.cos(elv) * Math.sin(az)];
  const u = [Math.sin(az), 0, -Math.cos(az)], v = [-d[1] * Math.cos(az), Math.cos(elv), -d[1] * Math.sin(az)], Z = new Float32Array(W * H).fill(-99), I = new Float32Array(W * H * 3);
  const dot = (a, P, i) => a[0] * P[i] + a[1] * P[i + 1] + a[2] * P[i + 2];
  for (const { P, col, skip } of list) for (let i = 0; i < P.length; i += 9) { if (skip && skip(i / 3)) continue;
    const q = [0, 3, 6].map(k => [dot(u, P, i + k) / PX + W / 2, dot(v, P, i + k) / PX + 20, dot(d, P, i + k)]);
    const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (Math.abs(ar) < 1e-6) continue;
    const a = [P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], b = [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]], m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...m) || 1;
    const s = 0.55 + 0.45 * Math.abs(m[1] / l) + 0.1 * Math.abs(m[2] / l), x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0])));
    const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5;
      const w1 = ((X - q[0][0]) * (q[2][1] - q[0][1]) - (Y - q[0][1]) * (q[2][0] - q[0][0])) / ar, w2 = ((q[1][0] - q[0][0]) * (Y - q[0][1]) - (q[1][1] - q[0][1]) * (X - q[0][0])) / ar;
      if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const z = q[0][2] * (1 - w1 - w2) + q[1][2] * w1 + q[2][2] * w2, p = y * W + x; if (z <= Z[p]) continue;
      Z[p] = z; for (let k = 0; k < 3; k++) I[p * 3 + k] = Math.sqrt(Math.max(0, col[i + k])) * s; } }
  return { Z, I }; }
const differ = (A, B) => { let c = 0; for (let p = 0; p < W * H; p++) { const a = A.Z[p] > -90, b = B.Z[p] > -90; if (a !== b) { c++; continue; } if (!a) continue;
  if (Math.max(Math.abs(A.I[p * 3] - B.I[p * 3]), Math.abs(A.I[p * 3 + 1] - B.I[p * 3 + 1]), Math.abs(A.I[p * 3 + 2] - B.I[p * 3 + 2])) > 0.08) c++; } return c * PX * PX * 100; };
const mesh = (g) => { const L = []; g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const G = o.geometry, ix = G.index && G.index.array, p = G.attributes.position.array, c = G.attributes.color && G.attributes.color.array, N = ix ? ix.length : p.length / 3;
  const P = new Float32Array(N * 3), col = new Float32Array(N * 3).fill(0.5); for (let i = 0; i < N; i++) { const j = (ix ? ix[i] : i) * 3; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[j + k]; if (c) col[i * 3 + k] = c[j + k]; } } L.push({ P, col }); }); return L; };
const size = (L) => { let s = 0; for (let k = 0; k < 3; k++) { let a = 99, b = -99; for (const { P } of L) for (let i = k; i < P.length; i += 3) { if (P[i] < a) a = P[i]; if (P[i] > b) b = P[i]; } s += Math.max(0, b - a); } return s; };
const none = [], small = [], same = [], low = {}, least = {};
// an edge two faces share runs one way in the one and the other way in the other; else one of the two is turned in: from outside it is a hole
const turned = (L) => { let bad = 0;
  for (const { P } of L) { const E = new Map();
    for (let t = 0; t < P.length; t += 9) { const k = [0, 3, 6].map(i => [0, 1, 2].map(j => Math.round(P[t + i + j] * 5000)).join()); if (k[0] === k[1] || k[1] === k[2] || k[0] === k[2]) continue;
      for (let i = 0; i < 3; i++) { const a = k[i], b = k[(i + 1) % 3], id = a < b ? a + '|' + b : b + '|' + a; (E.get(id) || E.set(id, []).get(id)).push(a < b); } }
    for (const d of E.values()) if (d.length === 2 && d[0] === d[1]) bad++; }
  return bad; };
const holes = [];
const note = (o, k, v, id) => { if (!o[k] || v < o[k][0]) o[k] = [v, id]; };
for (const M of FLEET) { const mo = (M.def && M.def.mounts) || {}, st = {};
  for (const el of EL) { if (!mo[el]) { none.push(`${M.id} ${el}`); continue; }
    st[el] = opts[el].slice(1).map(o => { const g = Render.deliMesh(M, el, o.n, undefined, true), L = g ? mesh(g) : []; if (!L.length) none.push(`${M.id} ${el} ${o.n}`); const b = turned(L); if (b) holes.push(`${M.id} ${el} ${o.n}: ${b}`); return L; }); }
  // (the kit car's body, the stock one and one with the four places free; an old body is not at hand here: its parts alone)
  let stock = [], free = [];
  if (M.kit) { const of = (g, skip) => ({ P: g.attributes.position.array, col: g.attributes.color.array, skip }), a = Render.kitTry(M.id, null, {}, false), b = Render.kitTry(M.id, null, Object.fromEntries(EL.map(el => [el, opts[el][1].n])), false);
    const cut = EL.flatMap(el => b.geo.userData.deli[el] || []); stock = [of(a.geo)]; free = [of(b.geo, (i) => cut.some(([p, q]) => i >= p && i < q))]; }
  for (const el of EL) if (st[el]) { const L = st[el], sz = L.map(size), pic = [picture(stock, VIEW[el]), ...L.map(l => picture(free.concat(l), VIEW[el]))];
    for (let i = 1; i < 3; i++) { const d = sz[i] - sz[i - 1]; note(low, `${el} ${i + 1}→${i + 2}`, d, M.id); if (d < 0.08) small.push(`${M.id} ${el} ${i + 1}→${i + 2} +${(d * 100).toFixed(0)} cm`); }
    for (let i = M.kit ? 0 : 1; i < 3; i++) { const d = differ(pic[i], pic[i + 1]); note(least, `${el} ${i + 1}→${i + 2}`, d, M.id); if (d < 4) same.push(`${M.id} ${el} ${i + 1}→${i + 2} ${d.toFixed(1)} dm²`); } } }
const say = (o, f) => Object.entries(o).map(([k, [v, id]]) => `${k} ${f(v)} ${id}`).join(', ');
check(`a place for each of the four and every option drawn, on every one of ${FLEET.length} vehicles`, !none.length && (only.length || FLEET.length === 76), none.slice(0, 12).join('; '));
check('each next one bigger: length + height + width at least 8 cm more', !small.length, small.slice(0, 12).join('; ') || 'least ' + say(low, v => '+' + (v * 100).toFixed(0) + ' cm'));
check('no face turned in: no holes in the parts', !holes.length, holes.slice(0, 16).join('; '));
check('two next to each other plainly different in the picture: at least 4 dm² of the car', !same.length, same.slice(0, 16).join('; ') || 'least ' + say(least, v => v.toFixed(1)));
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(bad ? 1 : 0);
