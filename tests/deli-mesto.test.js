// The garage's parts stand where they belong on their vehicle (the finding in issue #2098, 24. 12. 2026: a part drawn in the wrong place,
// the headlamps 1.5 m off, failed no test; a part not drawn at all: deli-pregled.test.js, not here). Every vehicle with mounts, every
// element with one, all 16 options, by the drawn vertices (Render.kitTry, no browser; the rules and their limits: tests/lib/deli-mesto.js):
//  - inside the stock body's box, with the element's own allowance (a wing above and behind, flaps down, mirrors beside ...)
//  - at its end, height and side: against the stock part it replaces, the axles, and the def's mount
//  - the left one the mirror image of the right one (ENOSTRANSKI: the elements that are not, each with its reason)
//  - on the body's surface, or under it (the hidden parts under the bonnet)
//  - the parts on a wheel (zavore, matice), in the wheel's own axes: round the hub, inside the rim, at the face's plane
//  - the check itself: on seven different vehicles the parts moved by 1.5 m and 0.4 m and put on the wrong side must be seen
//  - the def's mount against the vehicle, as a wrong mount moves the drawing with it: the stock exhaust's end and side, filler cap, air
//    filter and front flaps (what leaves the stock body when the element is fitted), the stock mirror, the body's ends for the tow hooks
// Not seen: a part under about 10 cm off, a symmetric part mirrored or a pair swapped whole (the same picture).
// Nor a wrong mount where the vehicle has nothing to hold it against:
//  - auspuh: the side, where the stock one has a tip on each side or in the middle (SUPERKOMBI); its place, where the stock one ends at the
//    side or far up (GAD, SKORPIJON, KAMEN, SOVA DIRKA)
//  - zamasek: a vehicle with no stock cap (SUPERKOMBI's van side): anywhere on the body's skin passes, on either side too
//  - krilo: along the roof or the deck, as long as it stands on it, where there is no stock wing (KAMEN's on its cab: 0.2 m back, 0.4 m
//    forward); with one: anywhere along the stock one
//  - vlecne_kljuke: a hook on the other side of the middle (either is a right place); under 0.2 m back at the front, 0.4 m at the rear
//  - filter_zraka: along the axes in DRUGJE (tests/lib/deli-mesto.js), where the def has it elsewhere than the stock one
//  - lovilci_blata: the front ones' x under 0.06 m, or under about 0.2 m where there are no stock ones in front
// ZNANE: known faults of the game, each printed (ZNANO) and still checked: one that is gone, or a new one, fails.
// Four processes at once (a kitTry is ~25 ms: 16 a vehicle, all elements with one option's number at once; SAM: once more without the others).
//   node tests/deli-mesto.test.js [vehicle id ...]
// @run 60 s
// @run with ^js/deli(\.js$|/)|^js/data/deli\.js$|^js/cars/|^js/render\.js$|^tests/lib/(deli-geo|deli-mesto|avti)\.js$
'use strict';
const { fork } = require('child_process');
const { loadCore } = require('./lib/core.js');
const { loadRender } = require('./lib/deli-geo.js');
const { samoAvti } = require('./lib/avti.js');
const { vozilo, mesto, kolo, STRAN, PRAVILA, ENOSTRANSKI } = require('./lib/deli-mesto.js');

const KOLO = ['zavore', 'matice'];
// elements with no triangles of their own on the body: nothing to place
const BREZ = { platisca: 'the wheel itself', gume: 'the wheel itself', barva: 'the paint', zatemnitev: 'the windows\' tint', luc_pod_avtom: 'a light, no body' };
// known faults of the game: 'vehicle element option': [the one rule that sees it, why]; what any other rule says of that part still fails.
// The exhaust's options with one tip: js/deli/zadaj.js (auspuh) draws it across from the mount's z (the stock pipe on the left; z < 0: on the
// right), these defs give the stock pipe's own z, so the garage's one tip comes out on the other side than the stock one.
const ZNANE = {};
const PROMET = ['pmestni', 'pobli', 'pkompaktnix', 'pdruzinski', 'pkompaktni', 'pmalix', 'pokrogli', 'plimuzina'];
for (const id of ['kozorog', ...PROMET]) for (const k of [1, 2, 5, 6, 7, 8, 9]) ZNANE[`${id} auspuh ${k}`] = [STRAN, `the sign of mounts.auspuh.z in js/cars/${id === 'kozorog' ? 'kozorog' : 'promet'}.js`];
const SAM = ['vlecne_kljuke', 'streha'];   // (fitted without the others: those leave the front hook out, or no room for the window)
const VZOREC = ['kolibri', 'gad', 'bizon', 'tur', 'mamut', 'srsen', 'hrosc'];   // (the check itself: a small car, a coupe, an open racer, three axles, a monster truck, open wheels, a van)

const cut = (P, rs) => { let n = 0; for (const [a, b] of rs) n += b - a; const o = new Float32Array(n * 3); let k = 0; for (const [a, b] of rs) { o.set(P.subarray(a * 3, b * 3), k); k += (b - a) * 3; } return o; };
// the deliberate faults: the triangles moved along an axis, or those on the left mirrored to the right (put on the wrong side)
const move = (P, j, d) => { const Q = Float32Array.from(P); for (let o = j; o < Q.length; o += 3) Q[o] += d; return Q; };
const side = (P) => { const Q = Float32Array.from(P); for (let o = 0; o < Q.length; o += 9) if (P[o + 2] + P[o + 5] + P[o + 8] < 0) for (let v = 2; v < 9; v += 3) Q[o + v] *= -1; return Q; };
const PREMIKI = { '1.5 m': [[0, 1.5], [0, -1.5], [1, 1.5], [2, 1.5]], '0.4 m': [[0, 0.4], [0, -0.4], [1, 0.4], [1, -0.4], [2, 0.4], [2, -0.4]] };

// the stock pieces the garage's replace: the triangles that leave the stock body P when the element is fitted and draws nothing itself
const ZAMENJA = ['auspuh', 'zamasek', 'filter_zraka', 'lovilci_blata'];
function stock(R, D, M, P) {
  const name = (Q, o) => { let t = ''; for (let v = o; v < o + 9; v++) t += Math.round(Q[v] * 1e4) + ','; return t; }, rep = {}, build = D.build; let all = null;
  for (const id of ZAMENJA) { if (!M.def.mounts[id] || !D.has(id, 1)) continue;
    let e; D.build = () => true; try { e = R.kitTry(M.id, null, { [id]: 1 }, false); } finally { D.build = build; } if (!e || e.status !== 'ok') continue;
    if (!all) { all = []; for (let o = 0; o < P.length; o += 9) all.push(name(P, o)); }
    const Q = e.geo.attributes.position.array, left = new Map(), q = []; for (let o = 0; o < Q.length; o += 9) { const t = name(Q, o); left.set(t, (left.get(t) || 0) + 1); }
    all.forEach((t, i) => { const n = left.get(t); if (n) left.set(t, n - 1); else for (let v = i * 9; v < i * 9 + 9; v++) q.push(P[v]); });
    rep[id] = Float32Array.from(q); e.geo.dispose(); }
  return rep;
}

function avto(C, X, M, out) {
  const R = X.Render, D = X.DELI, m = M.def.mounts, wh = M.def.look.wheels || {}, probe = VZOREC.includes(M.id);
  const s = R.kitTry(M.id, null, {}, false); if (!s || s.status !== 'ok') { out.bad.push([M.id, 'body', 0, 'stock body: ' + (s ? s.status : 'none')]); return; }
  const P = s.geo.attributes.position.array, U = s.geo.userData, parts = {}, shell = P.slice(0, U.outerN * 3), wings = [];
  for (const p in U.ranges) { const [a, b] = U.ranges[p].o; parts[p] = shell.subarray(a * 3, b * 3); if (['wing', 'spoiler', 'deflector'].includes(p)) wings.push([a, b]); }
  let v0 = 0; const rest = []; for (const [a, b] of wings.sort((p, q) => p[0] - q[0])) { rest.push([v0, a]); v0 = b; } rest.push([v0, U.outerN]);
  const V = vozilo({ id: M.id, a: M.a, b: M.b, rw: M.rw, hw: s.body.hw, mid: wh.mid == null ? null : wh.mid * M.len / (M.def.look.body.len || M.len), shell, skin: cut(shell, rest), parts, rep: stock(R, D, M, P), tail: s.tail.attributes.position.array, mounts: m });
  const seen = (what, el, bad) => { const S = out.probe[el] = out.probe[el] || {}, q = S[what] = S[what] || [0, 0]; q[1]++; if (bad.length) q[0]++; };
  for (const id in m) if (D.has(id, 1) && !PRAVILA[id] && !KOLO.includes(id) && !BREZ[id]) out.bad.push([M.id, id, 0, 'no rule for it in tests/lib/deli-mesto.js and no reason in BREZ']);
  const EL = Object.keys(m).filter(id => PRAVILA[id] && D.has(id, 1)); out.el.push(...EL);
  for (let k = 1; k <= 16; k++) {
    const d = {}; for (const id of EL) d[id] = k;
    const K = R.kitTry(M.id, null, d, false); if (!K || K.status !== 'ok') { out.bad.push([M.id, 'all', k, 'body: ' + (K ? K.status : 'none')]); continue; }
    const e = {}; for (const id of SAM) if (d[id]) e[id] = k;
    const A = R.kitTry(M.id, null, e, false), QA = A.geo.attributes.position.array, WA = A.geo.userData.deli || {};
    const Q = K.geo.attributes.position.array, W = K.geo.userData.deli || {}, T = K.tail.attributes.position.array;
    for (const id of EL) {
      const p = SAM.includes(id) ? cut(QA, WA[id] || []) : cut(Q, W[id] || []), t = id === 'zadnje_luci' ? T : null;
      if (!p.length && !t) { out.none.push([M.id, id, k]); continue; }
      out.n++; const f = mesto(V, id, k, p, t); if (f.length) out.bad.push([M.id, id, k, f.join('; ')]);
      if (!probe || k % 5 !== 1) continue;
      for (const w in PREMIKI) for (const [j, c] of PREMIKI[w]) seen(w, id, mesto(V, id, k, move(p, j, c), t && move(t, j, c)));
      if (!ENOSTRANSKI[id]) seen('side', id, mesto(V, id, k, side(p), t && side(t)));
    }
    K.geo.dispose(); A.geo.dispose();
  }
  s.geo.dispose();
  // the wheels: the helpers DELI.build gets for the front and the rear wheel, then every option drawn with them
  const EK = KOLO.filter(id => m[id] && D.has(id, 1)); if (!EK.length) return; out.el.push(...EK);
  const H = [], build = D.build, one = {}; for (const id of EK) one[id] = 1;
  D.build = (K, id, n, mm, MM) => { if (K.still && KOLO.includes(id) && !H.some(h => h.rear === K.rear)) H.push(Object.assign(Object.create(Object.getPrototypeOf(K)), K)); return build(K, id, n, mm, MM); };
  try { R.kitInfo(M.id, one); } finally { D.build = build; }
  if (H.length !== 2) out.bad.push([M.id, 'wheels', 0, H.length + ' wheels with parts drawn, not a front and a rear one']);
  for (const h of H) for (const id of EK) for (let k = 1; k <= 16; k++) {
    const a = h.g.P.length, b = h.still.P.length; if (!D.build(h, id, k, m[id], M)) { out.none.push([M.id, id, k]); continue; }
    const g = Float32Array.from(h.g.P.slice(a)), st = Float32Array.from(h.still.P.slice(b)); out.n++;
    const f = kolo(h, id, g, st); if (f.length) out.bad.push([M.id, id + (h.rear ? ' (rear)' : ' (front)'), k, f.join('; ')]);
    if (probe && k % 5 === 1) for (const w in PREMIKI) for (const [j, c] of PREMIKI[w]) seen(w, id, kolo(h, id, move(g, j, c), move(st, j, c)));
  }
}

if (process.argv[2] === '--kos') {   // (a share of the vehicles, in a process of its own)
  const C = loadCore(), X = loadRender(C), out = { n: 0, bad: [], none: [], el: [], probe: {} };
  for (const id of process.argv.slice(3)) avto(C, X, C.MODELS.find(m => m.id === id), out);
  process.send(out, () => process.exit(0));
} else (async () => {
  let bad = 0, n = 0; const t0 = Date.now();
  const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
  const only = process.argv.slice(2), ALL = loadCore().MODELS.filter(m => m.def && m.def.mounts && m.kit).map(m => m.id);
  const tuji = only.filter(id => !ALL.includes(id)); if (tuji.length) { console.log('FAIL no such vehicle with mounts: ' + tuji.join(', ')); process.exit(1); }
  const CARS = only.length ? only : samoAvti(ALL), kosi = [[], [], [], []]; CARS.forEach((id, i) => kosi[i % 4].push(id));
  const O = await Promise.all(kosi.filter(k => k.length).map(k => new Promise((ok, no) => { const p = fork(__filename, ['--kos', ...k]); let o = null; p.on('message', x => { o = x; }); p.on('error', no); p.on('exit', c => o ? ok(o) : no(new Error('a share stopped (' + c + '): ' + k.join(' ')))); })));
  const sum = (f) => O.flatMap(f), N = O.reduce((a, o) => a + o.n, 0), B = sum(o => o.bad), none = sum(o => o.none), el = [...new Set(sum(o => o.el))];

  check('vehicles with mounts', CARS.length >= (CARS.length < ALL.length ? 1 : 60), `${CARS.length} vehicles, ${N} parts, ${el.length} elements`);
  for (const id in BREZ) console.log(`  not placed: ${id} (${BREZ[id]})`);
  for (const id in ENOSTRANSKI) if (el.includes(id)) console.log(`  not mirrored: ${id} (${ENOSTRANSKI[id]})`);
  const ne = {}; for (const [c, id, k] of none) (ne[id] = ne[id] || {})[k] = ((ne[id] || {})[k] || 0) + 1;
  check('every option has triangles to look at', !none.length, Object.keys(ne).map(id => `${id}, options ${Object.keys(ne[id]).map(k => k + ' (' + ne[id][k] + ' vehicles)').join(', ')}`).join('; '));
  const at = (b) => `${b[0]} ${b[1]} ${b[2]}`, stand = new Set(), znano = {}, novo = [];
  for (const b of B) { const z = ZNANE[at(b)], F = b[3].split('; '), rest = z ? F.filter(f => !f.startsWith(z[0])) : F;
    if (rest.length < F.length) { stand.add(at(b)); const q = `${b[0]} ${b[1]}: ${z[0]}: ${z[1]}`; (znano[q] = znano[q] || []).push(b[2]); }
    if (rest.length) novo.push([b[0], b[1], b[2], rest.join('; ')]); }
  for (const q in znano) console.log(`ZNANO ${q}, options ${znano[q].join(', ')}`);
  const gone = Object.keys(ZNANE).filter(z => CARS.includes(z.split(' ')[0]) && !stand.has(z));
  for (const id of [...el, ...new Set(novo.map(b => b[1]).filter(q => !el.includes(q)))]) { const F = novo.filter(b => b[1].split(' ')[0] === id); check(`${id}: every option in its place`, !F.length, F.length ? `${F.length} not: ` + F.slice(0, 12).map(b => `${b[0]} ${b[2]}: ${b[3]}`).join(' | ') : ''); }
  check('no known fault gone (take it out of ZNANE)', !gone.length, gone.join(', '));

  // the check itself: what share of the deliberate faults is seen on the vehicles of VZOREC
  const S = {}, weak = []; for (const o of O) for (const e in o.probe) for (const w in o.probe[e]) { const q = o.probe[e][w], a = (S[w] = S[w] || {}), b = a[e] = a[e] || [0, 0]; b[0] += q[0]; b[1] += q[1]; }
  // (stripes and pictures run along the whole car: moved along it they may still lie in their fields)
  const MIN = { '1.5 m': (e) => ['crte', 'nalepke'].includes(e) ? 0.75 : 1, '0.4 m': (e) => ['crte', 'nalepke'].includes(e) ? 0.6 : 0.75, side: () => 1 };
  for (const w in S) { let a = 0, b = 0; for (const e in S[w]) { const [x, y] = S[w][e]; a += x; b += y; if (x / y < MIN[w](e)) weak.push(`${e} ${w}: ${x} of ${y}`); }
    check(`deliberate faults seen, ${w === 'side' ? 'on the wrong side' : 'moved by ' + w}`, a / b >= (w === '0.4 m' ? 0.93 : 0.98), `${a} of ${b}`); }
  if (Object.keys(S).length) check('every element\'s rules see them', !weak.length, weak.join('; '));

  console.log((bad ? `\nFAIL: ${bad} of ${n} checks` : `\nOK: all ${n} checks`) + ` (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  process.exit(bad ? 1 : 0);
})();
