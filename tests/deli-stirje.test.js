// Every part four options instead of sixteen (25. 12. 2026, the user: »vsak del ki ga lahko zamenjas na avtu ima samo 4 dele«): what was
// bought before. Each of the old sixteen stands for one of the four and that one is never worse (its power, grip, braking, weight; only a
// wing's top speed may fall, by at most 2 km/h, for more grip); a career saved before keeps its money, cars and every part's element and
// no level falls; changed once, and a second time changes nothing.
//   node tests/deli-stirje.test.js
// @run with ^js/(garage-shop|deli|core)\.js$|^js/data/deli\.js$
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };
const src = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
for (const f of src.slice(0, src.indexOf('js/core.js') + 1)) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const [G, Core, D, DATA] = ['GarageShop', 'Core', 'DELI', 'DELI_DATA'].map(x => vm.runInThisContext(x));
const sold = DATA.elementi.map(e => e.id).filter(id => id !== 'servis' && G.EL[id]);   // (the numbers and roundels were never in the shop)
const four = DATA.elementi.filter(e => e.stari), K = ['motor', 'gume', 'zavore', 'aero'];
// (26. 12. 2026, the user: the front, the side and the lower rear spoiler each bought by itself, on every vehicle: the aero kit bought before is
// all three of them, each at the kit's stage; an old career still says »aero«, one saved from now on never does)
const SPL = ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj'], into = (el) => el === 'aero' ? SPL : [el], before = sold.filter(id => !SPL.includes(id)).concat('aero');

// what the sixteen gave (the numbers of their kaj_nudi as they were on 24. 12. 2026), by element and what it changes; a weight less is better
const OLD = {
  gume: { 'suho #': [-4,-3,0,-10,4,-12,-6,-16,8,12,-14,-22,18,-8,24,30], 'mokro #': [-6,-2,0,0,4,0,0,0,-8,-16,0,0,-30,24,-34,-38], 'sneg #': [0,12,0,38,0,0,25,57,0,0,0,75,0,0,0,0], 'makadam #': [0,0,0,0,0,50,0,0,0,0,65,0,0,0,0,0] },
  platisca: { '# kg': [6,6,4,4,0,-2,-4,-6,-7,-8,-9,-10,-11,-12,-14,-15] },
  matice: { '# kg': [0,0,0,0,-0.4,-0.4,-0.4,-0.4,-0.5,-0.5,-0.5,-0.6,-0.7,-0.7,-0.7,-0.8] },
  auspuh: { 'moč # %': [0.5,1,1.5,1.5,2,2.5,1.5,2,3,3.5,3.5,4,4,4.5,5,5], '# kg': [0,0,0,0,0,0,-3,-5,-3,-4,-5,-6,-8,-8,-9,-10] },
  krilo: { 'oprijem # %': [1,2,3,3,6,7,9,10,11,13,14,15,16,17,18,19], '# km/h': [0,0,-1,-1,-2,-2,-3,-3,-4,-5,-5,-6,-6,-6,-7,-7], '# kg': [0,0,0,-1,0,0,0,0,0,0,0,0,0,0,0,0] },
  aero: { 'oprijem # %': [1,1,2,2,3,4,6,7,9,10,11,12,12,13,14,15], '# km/h': [0,0,0,0,-1,-1,-2,-2,-3,-3,-4,-4,-4,-4,-5,-5], '# kg': [0,0,0,0,0,0,0,0,0,0,0,0,-10,-12,-15,-18] },
  zavore: { '# % zavorne moči': [2,3,5,8,9,10,12,16,17,18,19,20,25,26,27,28], '# kg': [0,0,0,0,0,0,0,0,0,0,0,0,-8,-10,-12,-14] },
  filter_zraka: { 'moč # %': [0.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5,8] },
  cip: { 'moč # %': [2,3,4,5,6,8,10,11,12,13,13,14,14,15,15,16] },
  turbo: { 'moč # %': [5,6,8,10,12,14,15,16,17,18,19,20,21,22,23,25] },
  akumulator: { '# kg': [-2,-3,-4,-5,-6,-7,-8,-8,-9,-10,-11,-11,-12,-13,-13,-14] },
  vzmeti: { 'oprijem # %': [0,0,0,0,0.5,1,1,1.5,1.5,2,2,2,2.5,2.5,3,3] },
  amortizerji: { 'oprijem # %': [0.5,1,1,1.5,2,2,2.5,3,3.5,4,4.5,4.5,5,5,5.5,6], '# kg': [0,0,0,0,0,0,0,0,0,0,0,0,0,-4,0,0] },
  stabilizatorji: { 'oprijem v ovinku # %': [0.5,0.5,1,1,1.5,1.5,2,2,2.5,2.5,3,3,3.5,3.5,4,4] },
  hauba: { '# kg': [0,0,-4,-4,-6,-6,-5,-6,-8,-9,-9,-11,-12,-12,-12,-13], 'moč # %': [0,0,0,0,0,0,1,1,0,0,1,0,0,0,1,0] },
  vrata: { '# kg': [0,0,0,-2,-6,-6,-7,-8,-10,-11,-11,-12,-12,-13,-14,-15] },
  ogledala: { '# kg': [0,0,0,0,0,0,0,0,-1,-1,-1,-1.5,-2,-2,-2.5,-3] },
  prtljaznik: { '# kg': [0,0,0,-3,-4,-4,-5,-5,-6,-6,-7,-8,-8,-8,-9,-10], 'oprijem # %': [0,0,0,0,0,1,0,1,0,1,0,0,0,1,0,0] },
  streha: { '# kg': [2,2,3,4,4,5,4,6,7,9,10,8,12,12,15,9] },
  stresna_zajemalka: { 'moč # %': [0,0,0,0,0.5,0.5,0.5,0.5,0.5,0.5,1,1,1,1,1.5,1.5] },
  zaluzije: { '# kg': [0,0,0,0,0,0,0,0,-1,-1,-1,-1,-2,-2,-2,-2], 'oprijem # %': [0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1] },
};
const num = (s) => { const r = {}; for (const t of (s || '').split(' · ')) { const m = t.match(/([−+-])\s?(\d+(?:,\d+)?)/); if (m) r[t.replace(m[0], '#').trim()] = (m[1] === '+' ? 1 : -1) * +m[2].replace(',', '.'); } return r; };
{ const no = [];
  for (const e of four) { const now = new Map(e.kategorije[0].moznosti.map(m => [m.n, num(m.kaj_nudi)]));
    e.stari.forEach((q, i) => { if (!now.has(q)) no.push(`${e.id} ${i + 1}→${q}`);
      for (const k in OLD[e.id] || {}) { const a = OLD[e.id][k][i], b = (now.get(q) || {})[k] || 0;
        if (k === '# kg' ? b > a : k === '# km/h' ? b < a - 2 : b < a) no.push(`${e.id} ${i + 1}→${q} ${k}: ${a} → ${b}`); } }); }
  check(`${four.length} parts of four: each of the old sixteen stands for one of the four, which gives no less`, four.length >= 30 && !no.length, no.slice(0, 6).join('; ')); }
{ const no = [], of = (id) => DATA.elementi.find(e => e.id === id).kategorije[0].moznosti, sum = (n) => { const r = {}; for (const id of SPL) { const g = num(of(id).find(m => m.n === D.near(id, n)).kaj_nudi); for (const k in g) r[k] = (r[k] || 0) + g[k]; } return r; };
  for (let i = 0; i < 16; i++) { const g = sum(i + 1); for (const k in OLD.aero) { const a = OLD.aero[k][i], b = g[k] || 0; if (k === '# kg' ? b > a : k === '# km/h' ? b < a - 2 : b < a) no.push(`${i + 1} ${k}: ${a} → ${b}`); } }
  // (the kit's own four as they were: 350, 2,600 and 20,000 and what they gave: the three together cost and give exactly that)
  const KIT = [[1, 350, 3, 0, 0], [7, 2600, 7, -2, 0], [16, 20000, 15, -5, -18]];
  for (const [n, eur, g, v, kg] of KIT) { const r = sum(n), p = SPL.reduce((q, id) => q + of(id).find(m => m.n === n).cena_eur, 0), q = [p, r['oprijem # %'] || 0, r['# km/h'] || 0, r['# kg'] || 0]; if (q.join() !== [eur, g, v, kg].join()) no.push(n + ': ' + q.join('/')); }
  check('the front, side and lower rear spoiler of a stage together cost and give what the aero kit of that stage did; none of the old sixteen kits gives more', SPL.every(id => sold.includes(id)) && !DATA.elementi.some(e => e.id === 'aero') && !no.length, no.slice(0, 6).join('; ')); }
check('one of the four stands for itself, in the game and in the shop alike; the dearest of the sixteen is the dearest of the four',
  four.every(e => e.stari.length === 16 && e.kategorije[0].moznosti.every(m => !m.n || e.stari[m.n - 1] === m.n && D.near(e.id, m.n) === m.n) && e.stari[15] === e.kategorije[0].moznosti[3].n
    && e.stari.every((q, i) => { const v = G.at(e.id, i + 1); return q ? v[0] === 0 && G.num(e.id, v) === q && D.near(e.id, i + 1) === q : v === null; })),
  four.filter(e => e.stari[15] !== e.kategorije[0].moznosti[3].n).map(e => e.id + ' ' + e.stari[15]).join(' '));

// a career: what the levels were with the old parts (the shop's own rule: the per cent of the parts on the car, 0 .. 3)
const PCT = { motor: ['auspuh', 'filter_zraka', 'cip', 'turbo'], zavore: ['zavore'], aero: ['krilo', 'aero'] }, KEY = { motor: 'moč # %', zavore: '# % zavorne moči', aero: 'oprijem # %' };
const oldLevel = (deli, k) => { if (k === 'gume') return deli.gume ? deli.gume - 1 >> 2 : 0; let s = 0; for (const el of PCT[k]) if (deli[el]) s += OLD[el][KEY[k]][deli[el] - 1]; return G.LV[k].filter(v => s >= v).length; };
const J = (x) => JSON.parse(JSON.stringify(x)), ids = Core.MODELS.filter(m => !m.retired).map(m => m.id), car0 = Core.CAREER.car0;
const save = (id, deli, have, upg) => ({ v: 1, on: true, money: 12345, earned: 999, races: 7, wins: 3, cars: id === car0 ? [car0] : [car0, id], upg: { [id]: upg }, garage: { cars: { [id]: { deli, have, color: [1, 2], stripe: 3, cond: 0.8 } } } });
const upgOf = (deli) => { const u = {}; for (const k of K) u[k] = oldLevel(deli, k); return u; };
function carry(id, deli, have, upg) {
  const a = save(id, deli, have, upg), b = G.four(J(a)), why = [], x = a.garage.cars[id], y = b.garage.cars[id];
  for (const k of ['v', 'on', 'money', 'earned', 'races', 'wins', 'cars']) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) why.push(k);
  for (const k of ['color', 'stripe', 'cond']) if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) why.push('car ' + k);
  for (const o in x.deli) for (const el of into(o)) { const q = D.near(el, x.deli[o]); if (q ? y.deli[el] !== q || !y.have[el].includes(q) : el in y.deli) why.push(`on ${el} ${x.deli[o]} → ${y.deli[el]}`); }
  for (const o in x.have) for (const p of x.have[o]) for (const el of into(o)) { const q = D.near(el, p); if (q && !(y.have[el] || []).includes(q)) why.push(`has ${el} ${p}`); }
  if ('aero' in y.deli || 'aero' in y.have) why.push('the old kit left');
  for (const el in y.have) if (new Set(y.have[el]).size !== y.have[el].length) why.push('twice ' + el);
  for (const k of K) if (b.upg[id][k] < upg[k]) why.push(`${k} ${upg[k]} → ${b.upg[id][k]}`);
  if (!b.garage.stirje) why.push('no mark'); if (JSON.stringify(G.four(J(b))) !== JSON.stringify(b)) why.push('a second time');
  const again = J(b); delete again.garage.stirje; if (JSON.stringify(G.four(again)) !== JSON.stringify(b)) why.push('a second time without the mark');
  return why;
}
{ const no = []; let c = 0;
  for (const id of sold.concat('aero')) for (let p = 1; p <= 16; p++) { const d = { [id]: p }, w = carry(car0, d, { [id]: [p] }, upgOf(d)); c++; if (w.length) no.push(`${id} ${p}: ${w.join(', ')}`); }
  check(`a career with one old part on the car, each of ${c}: the money, the cars, the part and the levels stay; once`, !no.length, no.slice(0, 5).join('; ')); }
{ const no = []; let r = 7; const rnd = (m) => (r = (r * 48271) % 2147483647) % m;
  for (let i = 0; i < 600; i++) { const deli = {}, have = {}, els = i & 2 ? sold : before; for (const el of els) if (rnd(3)) { have[el] = [1 + rnd(16), 1 + rnd(16)]; if (rnd(4)) deli[el] = have[el][0]; }
    const u = upgOf(deli); if (i & 1) u.motor = 3; const w = carry(ids[i % ids.length], deli, have, u); if (w.length) no.push(`${i} ${ids[i % ids.length]}: ${w.join(', ')}`); }
  check('600 careers with many old parts, on every car: nothing bought is lost, no level falls (nor one bought in the menu); once', !no.length, no.slice(0, 5).join('; ')); }
{ const old = Core.MODELS.find(m => m.retired && m.heir), h = Core.heirOf(old).id, c = save(h, { krilo: 11, turbo: 13 }, { krilo: 11 }, { motor: 0, gume: 0, zavore: 0, aero: 0 });
  c.cars = [car0, old.id]; c.upg = { [old.id]: { motor: 0, gume: 0, zavore: 0, aero: 0 } }; const b = G.four(J(c));
  check('a retired car\'s parts, kept under the car that took its place: its levels rise under the name it is owned by', b.upg[old.id].motor >= 1 && b.upg[old.id].aero >= 1 && !b.upg[h] && b.garage.cars[h].deli.krilo === D.near('krilo', 11), JSON.stringify(b.upg)); }
{ const no = [];   // (a career already of four a kind (its mark is there), still with the kit: the three spoilers, all it had, and its levels as they were; the kit's own four n 1, 7, 16)
  for (const id of ids) for (const n of [1, 7, 16]) { const c = save(id, { aero: n, krilo: 10 }, { aero: [1, n].filter((q, i, L) => L.indexOf(q) === i), krilo: [10] }, { motor: 1, gume: 2, zavore: 0, aero: 3 }); c.garage.stirje = 1;
    const b = G.four(J(c)), y = b.garage.cars[id]; if (SPL.some(el => y.deli[el] !== n || y.have[el].join() !== c.garage.cars[id].have.aero.join()) || 'aero' in y.deli || 'aero' in y.have || y.deli.krilo !== 10 || JSON.stringify(b.upg) !== JSON.stringify(c.upg) || b.money !== c.money || JSON.stringify(G.four(J(b))) !== JSON.stringify(b)) no.push(id + ' ' + n); }
  check(`a career already of four a kind, with the aero kit, on each of ${ids.length} vehicles: its three spoilers, nothing else changed; once`, ids.length >= 76 && !no.length, no.slice(0, 6).join('; ')); }
check('no garage, a broken one or none at all: no crash and nothing added', [null, {}, { garage: 5 }, { garage: {} }, { garage: { cars: [] } }].every(c => JSON.stringify(G.four(J(c))) === JSON.stringify(c))
  && !!G.four({ garage: { cars: { x: null, y: { deli: 3, have: [1] }, kolibri: { deli: { krilo: 99, nic: 4 }, have: { krilo: ['a', 0, 16] } } } } }).garage.stirje);
// the wing grows on every car, the stock one's (or none) < 2 < 3 < 4 (the user: »prvi je osnovni drugi je vecji in drazji tretji se vecji ... cetrti najvecji«):
// its top over the road at least 4 cm higher each time; 3 and 4 also wider than the one before, 2 at least as wide as the stock one (3 cm: a rounded tip)
// (26. 12. 2026, the user: an upper rear spoiler on every vehicle: the kinds of their own (mounts.krilo.v: over a race car's stock wing, a lorry's
// deflector on the cab's roof, an off-roader's roof edge, a pick-up's bed) cannot all grow upwards, a roof's or a cab's width is all there is:
// for them length, height and width together at least 15 cm more each time; the other 60 cars as before)
{ const geo = require('./lib/deli-geo.js'), C = require('./lib/core.js').loadCore(), { Render } = geo.loadRender(C), no = []; let cars = 0, stock = 0, own = 0;
  const box = (T) => { let y = -9, a = 9, b = -9; for (const t of T) for (let i = 0; i < 9; i += 3) { y = Math.max(y, t[i + 1]); a = Math.min(a, t[i + 2]); b = Math.max(b, t[i + 2]); } return { y, w: b - a }; }, sum = (T) => { let s = 0; for (let k = 0; k < 3; k++) { let a = 9, b = -9; for (const t of T) for (let i = k; i < 9; i += 3) { a = Math.min(a, t[i]); b = Math.max(b, t[i]); } s += b - a; } return s; };
  const tris = (P) => { const T = []; for (let i = 0; i < P.length; i += 9) T.push(Array.from(P.subarray(i, i + 9))); return T; };
  const key = (t) => [0, 3, 6].map(v => [0, 1, 2].map(k => Math.round(t[v + k] * 500)).join()).sort().join('|');
  for (const M of C.MODELS) { if (!(M.def && M.def.mounts && M.def.mounts.krilo) || M.retired) continue; cars++;
    const row = [];
    if (M.kit) {   // (the stock wing: what is gone from the body once another one is fitted)
      const a = Render.kitTry(M.id, null, {}, true), b = Render.kitTry(M.id, null, { krilo: 10 }, true), own = b.geo.userData.deli.krilo, left = new Set();
      tris(b.geo.attributes.position.array).forEach((t, i) => { if (!own.some(([p, q]) => i * 3 >= p && i * 3 < q)) left.add(key(t)); });
      const gone = tris(a.geo.attributes.position.array).filter(t => !left.has(key(t))); if (gone.length) { stock++; row.push(['1', box(gone)]); } }
    for (const q of [2, 10, 16]) { const g = Render.deliMesh(M, 'krilo', q, undefined, true), T = []; g.traverse(o => { if (o.isMesh) T.push(...tris(o.geometry.attributes.position.array)); }); row.push([String(q), Object.assign(box(T), { s: sum(T) })]); }
    if (M.def.mounts.krilo.v) { own++; for (let i = row.length - 2; i < row.length; i++) { const [p, a] = row[i - 1], [q, b] = row[i]; if (b.s < a.s + 0.15) no.push(`${M.id} ${p}→${q} size ${a.s.toFixed(2)} → ${b.s.toFixed(2)}`); } continue; }
    for (let i = 1; i < row.length; i++) { const [p, a] = row[i - 1], [q, b] = row[i];
      if (b.y < a.y + 0.04) no.push(`${M.id} ${p}→${q} top ${a.y.toFixed(2)} → ${b.y.toFixed(2)}`);
      if (p === '1' ? b.w < a.w - 0.03 : b.w < a.w + 0.03) no.push(`${M.id} ${p}→${q} width ${a.w.toFixed(2)} → ${b.w.toFixed(2)}`); } }
  check(`the wing grows, stock < 2 < 3 < 4, on every one of ${cars} cars (${stock} with a stock one, ${own} with a kind of its own)`, cars === 76 && own === 16 && stock >= 30 && !no.length, no.slice(0, 12).join('; ')); }
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks OK`); process.exit(bad ? 1 : 0);
