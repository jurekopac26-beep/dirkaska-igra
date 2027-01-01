// The four spoilers of every vehicle (1. 1. 2027, P2j): the front, the side (left and right one purchase), the lower rear and the upper rear one,
// each picked on its own, with 16 options (the first one is the stock part). Until now the first three were one aero kit.
//  - the shop: 16 options each, the stock one first and free, each next one of a tab neither cheaper nor worse; a name of their own in both languages
//  - the driving: who has the whole kit drives as before: the three parts a kit became together grip, slow, weigh and cost what it did
//  - an older save: the kit and the old wing 1 (fitted or bought) become the same parts, nothing lost, once and for all
//  - the shapes, on every vehicle: a place for each of the four, all 15 drawn, no two of them alike (a small software picture of the part from
//    the corner the garage shows it from: the pixels that differ make at least 1 dm²)
//   node tests/spojlerji.test.js [id ...]
// @run with ^js/(deli|garage-shop|core|render)\.js$|^js/deli/(spojlerji|spredaj|zadaj|stara)\.js$|^js/data/deli\.js$|^js/cars/
'use strict';
const geo = require('./lib/deli-geo.js'), C = require('./lib/core.js').loadCore(), { Render, DELI } = geo.loadRender(C);
const fs = require('fs'), path = require('path'), vm = require('vm'), t0 = Date.now();
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data', 'deli.js'), 'utf8')); const DATA = vm.runInThisContext('DELI_DATA');
let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const EL = ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj', 'krilo'], TRI = EL.slice(0, 3), only = process.argv.slice(2);
const FLEET = require('./lib/avti.js').samoAvti(C.MODELS.filter(m => !m.retired && m.def && m.def.mounts && (!only.length || only.includes(m.id))));   // (AVTI: only the changed cars)

// ---- the shop
const opts = {}; for (const el of EL) opts[el] = DATA.elementi.find(e => e.id === el).kategorije.flatMap(k => k.moznosti);
const num = (s) => ({ g: +((/oprijem \+(\d+) %/.exec(s) || [0, 0])[1]), v: -((/−(\d+) km\/h/.exec(s) || [0, 0])[1]), kg: -((/−(\d+) kg/.exec(s) || [0, 0])[1]) });
check('each of the four has 16 options, four tabs of four, the first one stock and free', EL.every(el => opts[el].length === 16 && DATA.elementi.find(e => e.id === el).kategorije.every(k => k.moznosti.length === 4)
  && opts[el].every((o, i) => !i === !!o.serijsko) && opts[el][0].cena_eur === 0 && !opts[el][0].kaj_nudi));
check('in every tab each next one costs and grips no less', EL.every(el => opts[el].every((o, i) => !(i % 4) || (o.cena_eur >= opts[el][i - 1].cena_eur && num(o.kaj_nudi).g >= num(opts[el][i - 1].kaj_nudi).g))));
check('16 different names in both languages', EL.every(el => ['ime', 'ime_en'].every(k => new Set(opts[el].map(o => o[k])).size === 16 && opts[el].every(o => o[k]))));

// ---- the driving: the old kit's 16 options (the grip, the top speed, the weight, the price) and the parts each one became
const KIT = { g: [1, 1, 2, 2, 3, 4, 6, 7, 9, 10, 11, 12, 12, 13, 14, 15], v: [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4, 5, 5], kg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 12, 15, 18],
  eur: [150, 300, 500, 800, 1200, 1800, 2600, 3500, 4500, 6000, 8500, 10500, 12000, 14500, 17000, 20000] };
{ const no = []; for (let k = 1; k <= 16; k++) { const p = DELI.split({ aero: k }), s = { g: 0, v: 0, kg: 0, eur: 0 };
    for (const el of TRI) if (p[el]) { const o = opts[el][p[el] - 1], e = num(o.kaj_nudi); s.g += e.g; s.v -= e.v; s.kg -= e.kg; s.eur += o.cena_eur; }
    for (const q in KIT) if (s[q] !== KIT[q][k - 1]) no.push(`${k} ${q} ${s[q]} / ${KIT[q][k - 1]}`); }
  check('the parts of each of the 16 old kits together: its grip, top speed, weight and price', !no.length, no.join('; ')); }

// ---- an older save
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), twice = (o) => eq(DELI.split(DELI.split(o)), DELI.split(o));
check('a fitted kit: its parts, the rest untouched', eq(DELI.split({ hauba: 3, aero: 9 }), { hauba: 3, spojler_spredaj: 9, spojler_strani: 9, spojler_zadaj: 9 }) && eq(DELI.split({ aero: 4 }), { spojler_zadaj: 4 }));
check('bought kits: the parts of every one of them, each once', eq(DELI.split({ aero: [1, 3, 9], spojler_spredaj: [9, 5] }), { spojler_spredaj: [9, 5, 2, 3], spojler_strani: [3, 9], spojler_zadaj: [9] }));
check('the old wing 1 is the same wing as 2 now', eq(DELI.split({ krilo: 1 }), { krilo: 2 }) && eq(DELI.split({ krilo: [1, 2, 7] }), { krilo: [2, 7] }));
check('a part fitted since stays before the kit\'s', DELI.split({ aero: 9, spojler_strani: 5 }).spojler_strani === 5);
{ const now = { krilo: 7, spojler_spredaj: 3 }, old = { aero: 9, krilo: 1 }; DELI.split(old);
  check('a save of today stays as it is, an old one is not written over, a second time changes nothing', DELI.split(now) === now && eq(old, { aero: 9, krilo: 1 }) && [{ aero: 3, krilo: 1 }, { aero: [1, 2, 3], krilo: [1] }].every(twice)); }
check('the stock one is never kept', EL.every(el => !DELI.clean({ [el]: 1 })[el] || el === 'krilo') && EL.every(el => DELI.clean({ [el]: 16 })[el] === 16));

// ---- the shapes: a small picture (2 cm a pixel, no perspective); a pixel's colour = the nearest triangle's, shaded
const PX = 0.02, W = 440, H = 230, VIEW = { spojler_spredaj: [32, 10], spojler_strani: [68, 8], spojler_zadaj: [148, 10], krilo: [138, 16] };   // [round from the nose, up] degrees
function picture(list, view) {
  const [az, elv] = view.map(a => a * Math.PI / 180), d = [Math.cos(elv) * Math.cos(az), Math.sin(elv), Math.cos(elv) * Math.sin(az)], u = [Math.sin(az), 0, -Math.cos(az)], v = [-d[1] * Math.cos(az), Math.cos(elv), -d[1] * Math.sin(az)];
  const dot = (a, P, i) => a[0] * P[i] + a[1] * P[i + 1] + a[2] * P[i + 2], Z = new Map(); let mx = 1e9, my = 1e9;
  for (const { P } of list) for (let i = 0; i < P.length; i += 3) { mx = Math.min(mx, dot(u, P, i)); my = Math.min(my, dot(v, P, i)); }
  const ox = Math.floor(mx / PX), oy = Math.floor(my / PX), I = new Map();
  for (const { P, col } of list) for (let i = 0; i < P.length; i += 9) {
    const q = [0, 3, 6].map(k => [dot(u, P, i + k) / PX - ox, dot(v, P, i + k) / PX - oy, dot(d, P, i + k)]), ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (Math.abs(ar) < 1e-6) continue;
    const a = [0, 1, 2].map(k => P[i + 3 + k] - P[i + k]), b = [0, 1, 2].map(k => P[i + 6 + k] - P[i + k]), m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...m) || 1;
    const s = 0.55 + 0.45 * Math.abs(m[1] / l) + 0.1 * Math.abs(m[2] / l), at = (k, f) => f(q[0][k], q[1][k], q[2][k]);
    for (let y = Math.max(0, Math.floor(at(1, Math.min))), y1 = Math.min(H, Math.ceil(at(1, Math.max))); y <= y1; y++) for (let x = Math.max(0, Math.floor(at(0, Math.min))), x1 = Math.min(W, Math.ceil(at(0, Math.max))); x <= x1; x++) {
      const X = x + 0.5, Y = y + 0.5, w1 = ((X - q[0][0]) * (q[2][1] - q[0][1]) - (Y - q[0][1]) * (q[2][0] - q[0][0])) / ar, w2 = ((q[1][0] - q[0][0]) * (Y - q[0][1]) - (q[1][1] - q[0][1]) * (X - q[0][0])) / ar;
      if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue;
      const z = q[0][2] * (1 - w1 - w2) + q[1][2] * w1 + q[2][2] * w2, p = (y + oy + 500) * 2000 + x + ox + 1000; if (z <= (Z.has(p) ? Z.get(p) : -99)) continue;
      Z.set(p, z); I.set(p, [0, 1, 2].map(k => Math.sqrt(Math.max(0, col[i + k])) * s)); } }
  return I; }
const differ = (A, B) => { let c = 0; for (const [p, a] of A) { const b = B.get(p); if (!b || Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) > 0.08) c++; } for (const p of B.keys()) if (!A.has(p)) c++; return c * PX * PX * 100; };
const mesh = (g) => { const L = []; g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const G = o.geometry, ix = G.index && G.index.array, p = G.attributes.position.array, c = G.attributes.color && G.attributes.color.array, N = ix ? ix.length : p.length / 3;
  const P = new Float32Array(N * 3), col = new Float32Array(N * 3).fill(0.5); for (let i = 0; i < N; i++) { const j = (ix ? ix[i] : i) * 3; for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[j + k]; if (c) col[i * 3 + k] = c[j + k]; } } L.push({ P, col }); }); return L; };
const none = [], same = [], least = {};
for (const M of FLEET) { const mo = DELI.mesta ? DELI.mesta(M) || M.def.mounts : M.def.mounts;
  for (const el of EL) { if (!mo[el] && !M.def.mounts[el]) { none.push(`${M.id} ${el}`); continue; }
    const pic = []; for (let k = 2; k <= 16; k++) { const g = Render.deliMesh(M, el, k, undefined, true), L = g ? mesh(g) : []; if (!L.some(l => l.P.length)) none.push(`${M.id} ${el} ${k}`); pic.push(picture(L, VIEW[el])); }
    for (let i = 0; i < 15; i++) for (let j = 0; j < i; j++) { const d = differ(pic[i], pic[j]); if (!least[el] || d < least[el][0]) least[el] = [d, `${M.id} ${j + 2}/${i + 2}`]; if (d < 1) same.push(`${M.id} ${el} ${j + 2}/${i + 2} ${d.toFixed(1)}`); } } }
check(`a place for each of the four and all 15 drawn, on every one of ${FLEET.length} vehicles`, !none.length && (only.length || process.env.AVTI || FLEET.length === 76), none.slice(0, 12).join('; '));
check('no two of a vehicle\'s 15 alike: at least 1 dm² of the picture differs', !same.length, same.length ? `${same.length}: ${same.slice(0, 30).join('; ')}` : 'least ' + Object.entries(least).map(([k, [d, id]]) => `${k} ${d.toFixed(1)} ${id}`).join(', '));
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(bad ? 1 : 0);
