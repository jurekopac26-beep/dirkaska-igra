// The upgrades' prices and parts (js/garage-shop.js, B665) and the prices of the looks (B718) and of the four small parts (B859: battery, springs, dampers, anti-roll bars), dearer on a dear car too, without a browser: the price grows with the car's (x1 up to 50.000 coins, x3 the
// dearest), never faster than the prizes won in it (Core.careerCarK); the levels dearer one by one; the parts a level bought in the game
// fits are worth no more than was paid, whatever the car had (every pair of levels from every kind of set, bought in the garage or not),
// and give exactly that level; the tyres always the level's cheapest; a car with a level's parts drives as with the old ones.
//   node tests/cene-nadgradenj.test.js
// @run with ^js/(garage-shop|core)\.js$|^js/data/deli\.js$
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };
const src = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
for (const f of src.slice(0, src.indexOf('js/core.js') + 1)) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const G = vm.runInThisContext('GarageShop'), Core = vm.runInThisContext('Core'), K = ['motor', 'gume', 'zavore', 'aero'];
const cars = Core.MODELS.filter(m => !m.retired).map(m => m.id).sort((a, b) => Core.CAREER.car[a] - Core.CAREER.car[b]);
const lp = (id) => K.map(k => [1, 2, 3].map(l => G.levelPrice(k, l, id)));

// 1. the prices
check('the cars up to 50.000: the shop\'s prices (660/1.520/3.450, 500/1.300/2.550, 200/1.900/18.000, 250/750/1.400)', cars.filter(id => Core.CAREER.car[id] <= 50000).every(id => JSON.stringify(lp(id)) === '[[660,1520,3450],[500,1300,2550],[200,1900,18000],[250,750,1400]]'), JSON.stringify(lp('levs')));
{ let ok = true, why = '';
  cars.forEach((id, i) => { const f = G.carK(id), a = lp(id), b = i ? lp(cars[i - 1]) : null;
    if (!(f >= 1 && f <= 3 && f <= Core.careerCarK(id) + 1e-9)) { ok = false; why = id + ' ' + f; }
    a.forEach((L, k) => L.forEach((p, l) => { if (l && p <= L[l - 1]) { ok = false; why = id + ' ' + K[k] + ' ' + L; } if (b && p < b[k][l]) { ok = false; why = id + ' under ' + cars[i - 1] + ' ' + K[k] + l; } })); });
  check('every car: x1 .. x3, no more than its prizes grow; each level dearer than the one below, no car cheaper than a cheaper car', ok, why); }
check('the ŠKORPIJON H (1.400.000): x3', G.carK('skorpijon') === 3 && G.levelPrice('motor', 3, 'skorpijon') === 10350, JSON.stringify(lp('skorpijon')));
// (B718: the looks grow with the car by the same carK as the upgrades' parts; the shop's own prices up to 50.000 coins)
{ const SMALL = ['akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji'], looks = Object.keys(G.EL).filter(el => !G.EL[el].k && !SMALL.includes(el)), all = (f) => looks.every(el => G.EL[el].c.every((c, t) => c[1].every((o, j) => f(el, t, j, o[1]))));
  check('the looks (' + looks.length + ' elements) of the cars up to 50.000: the shop\'s own prices', looks.length > 20 && cars.filter(id => Core.CAREER.car[id] <= 50000).every(id => all((el, t, j, p) => G.price(el, t, j, id) === p)));
  check('the looks of every car: the shop\'s price grown by the car\'s carK, rounded as the garage rounds (to 10 under 1.000, to 50 over it), never under it', cars.every(id => { const f = G.carK(id); return all((el, t, j, p) => { const q = G.price(el, t, j, id); return q === G.full(el, t, j, id) && q === G.forCar(p, id) && q === (f > 1 ? Math.max(p, G.round(p * f)) : p) && q >= p && q <= G.round(p * 3); }); }));
  check('the looks: no car cheaper than a cheaper car; the ŠKORPIJON H x3 (rims 900 → 2.700)', cars.every((id, i) => !i || all((el, t, j) => G.price(el, t, j, id) >= G.price(el, t, j, cars[i - 1]))) && all((el, t, j, p) => G.price(el, t, j, 'skorpijon') === G.round(p * 3)), 'skorpijon');
  // (B859, the user's choice 25. 12. 2026: the four small parts by the very same rule)
  const small = (f) => SMALL.every(el => G.EL[el].c.length === 4 && G.EL[el].c.every((c, t) => c[1].length === 4 && c[1].every((o, j) => f(el, t, j, o[1]))));
  check('the four small parts (battery, springs, dampers, anti-roll bars; no level), all 64, on every car: the shop\'s price up to 50.000 coins, over it grown by the car\'s carK and rounded as the looks, no car cheaper than a cheaper car',
    SMALL.every(el => !G.EL[el].k) && cars.every((id, i) => { const f = G.carK(id); return small((el, t, j, p) => { const q = G.price(el, t, j, id); return q === G.full(el, t, j, id) && q === (Core.CAREER.car[id] <= 50000 ? p : Math.max(p, G.round(p * f))) && (!i || q >= G.price(el, t, j, cars[i - 1])); }); }));
  const four = (id) => [G.price('akumulator', 1, 0, id), G.price('vzmeti', 0, 1, id), G.price('amortizerji', 1, 0, id), G.price('stabilizatorji', 1, 0, id)].join();
  check('the small parts of the LEV S, the TITAN, the ŠKORPIJON H: 400/130/880/380, 830/270/1.850/790, 1.200/390/2.650/1.150', four('levs') === '400,130,880,380' && four('titan') === '830,270,1850,790' && four('skorpijon') === '1200,390,2650,1150', ['levs', 'titan', 'skorpijon'].map(four).join(' | '));
  check('the upgrades\' parts by the same factor: the levels\' prices of the ŠKORPIJON H', JSON.stringify(lp('skorpijon')) === '[[1980,4580,10350],[1500,3900,7700],[600,5700,54000],[750,2250,4200]]', JSON.stringify(lp('skorpijon'))); }

// (P2g, the user's choice 1. 1. 2027: nothing is locked, the better classes dearer than in the list: +0, +25, +50, +100 %)
check('every part: the list\'s price (js/data/deli.js), its class +0, +25, +50, +100 %, rounded (to 5 under 100, to 10 under 1.000, to 50 over it); in an element no part dearer in the list is as cheap as the one before', vm.runInThisContext('DELI_DATA').elementi.filter(e => G.EL[e.id]).every(e => { let p = 0, l = 0;
  return e.kategorije.every((k, t) => k.moznosti.every((m, j) => { const q = G.EL[e.id].c[t][1][j][1], x = m.cena_eur * [1, 1.25, 1.5, 2][t], ok = q === (t ? x < 100 ? Math.round(x / 5) * 5 : G.round(x) : x) && (m.cena_eur > l ? q > p : q >= p); if (!ok) console.log(e.id, t, j, m.cena_eur, p, q); p = q; l = m.cena_eur; return ok; })); }));

// 2. the parts
const lvOf = (k, parts) => { if (k === 'gume') return parts.gume ? parts.gume[0] : 0; let s = 0; for (const el in parts) s += G.EL[el].c[parts[el][0]][1][parts[el][1]][3]; return G.LV[k].filter(v => s >= v).length; };
const val = (id, L) => L.reduce((s, [el, v]) => s + G.price(el, v[0], v[1], id), 0);
let seed = 7; const rnd = (m) => { seed = (seed * 48271) % 2147483647; return seed % m; };
{ let ok = true, why = '', runs = 0;
  for (const id of ['mravlja', 'kaze', 'titan', 'skorpijon']) for (const k of K) { const els = Object.keys(G.EL).filter(el => G.EL[el].k === k);
    for (let r = 0; r < 60; r++) {   // (a car whose parts were bought in the garage: some on it, some taken off; then up level by level in the game)
      let on = {}; const own = []; const has = (el, t, j) => own.some(([e, v]) => e === el && v[0] === t && v[1] === j);
      if (r) for (const el of els) for (let q = rnd(3); q > 0; q--) { const v = [rnd(G.EL[el].c.length), 0]; v[1] = rnd(G.EL[el].c[v[0]][1].length); if (k === 'gume' && !v[0]) continue; if (!has(el, v[0], v[1])) own.push([el, v]); if (rnd(2)) on[el] = v; }
      let paid = val(id, own), from = lvOf(k, on);
      while (from < 3) { const to = from + 1 + rnd(3 - from), q = G.levelSet(k, from, to, id, on, has); runs++;
        paid += G.upgPrice(k, from, to, id);
        for (const [el, v] of q.out) own.splice(own.findIndex(([e, w]) => e === el && w[0] === v[0] && w[1] === v[1]), 1);
        for (const el in q.parts) if (!has(el, q.parts[el][0], q.parts[el][1])) own.push([el, q.parts[el]]);
        if (lvOf(k, q.parts) !== to || val(id, own) > paid) { ok = false; why = JSON.stringify({ id, k, from, to, on, q, worth: val(id, own), paid }); }
        on = q.parts; from = to; } } }
  check(`a level bought in the game: its parts give exactly that level and all the car's parts are never worth more than was paid (${runs} purchases)`, ok && runs > 1000, why); }
check('from stock the parts are worth exactly the price', cars.every(id => K.every(k => [1, 2, 3].every(l => { const q = G.levelSet(k, 0, l, id, {}, () => false); return !q.out.length && val(id, Object.entries(q.parts)) === G.levelPrice(k, l, id); }))));
check('the tyres of a level as before on every car (1.: Premium, 2.: semi-slick, 3.: slick), also when the car has dearer ones', cars.every(id => [1, 2, 3].every(l => JSON.stringify(G.levelSet('gume', 0, l, id, {}, () => true).parts) === '{"gume":[' + l + ',0]}')));

// 3. the driving: the same car with the old and the new parts of a level (Core.Car with the levels, as the race builds it)
{ const OLD = { motor: [{ cip: 6 }, { cip: 6, turbo: 3 }, { cip: 6, turbo: 9 }], aero: [{ aero: 1 }, { aero: 7 }, { aero: 9 }], zavore: [{ zavore: 4 }, { zavore: 8 }, { zavore: 13 }], gume: [{ gume: 5 }, { gume: 9 }, { gume: 13 }] };
  const pick = (c) => JSON.stringify([c.m.mass, c.m.kw, c.m.Tmax, c.m.cDrag, c.I, c.arc, c.brakeG, c.upgGrip || 1, c.dTy, c.dLower || 0, c.upgM || c.up || 0]);
  let ok = true, why = '';
  for (const id of ['levs', 'titan', 'skorpijon']) for (const k of K) for (const l of [1, 2, 3]) { const m = Core.MODELS.find(q => q.id === id), upg = Object.assign({ motor: 0, gume: 0, zavore: 0, aero: 0 }, { [k]: l }), neu = {}, q = G.levelSet(k, 0, l, id, {}, () => false).parts; for (const el in q) neu[el] = q[el][0] * 4 + q[el][1] + 1;
    const a = pick(new Core.Car(m, { id: 0, upg, deli: OLD[k][l - 1] })), b = pick(new Core.Car(m, { id: 0, upg, deli: neu })); if (a !== b) { ok = false; why = id + ' ' + k + l + ' ' + a + ' ' + b; } }
  check('a level drives the same with the parts fitted before B665 and with the new ones (mass, power, drag, grip, brakes)', ok, why); }

// 4. a part or a level once bought, taken off, put back: free (the user's answer d14-cene-ponovno, A, 25. 12. 2026); the first purchase at the full price
{ const L0 = { motor: 0, gume: 0, zavore: 0, aero: 0 }, L = (o) => Object.assign({}, L0, o), nums = (parts) => Object.fromEntries(Object.entries(parts).map(([el, v]) => [el, v[0] * 4 + v[1] + 1]));
  const worth = (have, id) => Object.entries(have).reduce((s, [el, a]) => s + a.reduce((q, n) => q + G.price(el, (n - 1) >> 2, (n - 1) & 3, id), 0), 0);
  const all = (f) => cars.every(id => K.every(k => [1, 2, 3].every(n => f(id, k, n))));
  check('the first purchase of every level on every car, with the garage\'s record of the car or without: the full price', all((id, k, n) => [null, {}, { deli: {}, have: {} }].every(g => { const q = G.ownLevel(G.ownCar(g, L0, id), k, n, id); return !q.own && q.price === G.levelPrice(k, n, id); })));
  check('a save without the list of bought parts: what is on the car is bought, the level above costs the difference as before', all((id, k, n) => { const c = G.ownCar(null, L({ [k]: n }), id); return n === 3 || (() => { const q = G.ownLevel(c, k, n + 1, id); return !q.own && q.price === G.upgPrice(k, n, n + 1, id); })(); }));
  check('a level bought in the game, its parts taken off in the garage: the same level free and exactly that level again; the one above for the difference; another car: the full price', all((id, k, n) => {
    const g = { deli: {}, have: {} }, c = G.ownCar(g, L0, id); G.ownFit(g, c, k, G.ownLevel(c, k, n, id)); g.deli = {};
    const d = G.ownCar(g, L0, id), q = G.ownLevel(d, k, n, id), up = n < 3 && G.ownLevel(d, k, n + 1, id), was = JSON.stringify(g.have); G.ownFit(g, d, k, q);
    return q.own && q.price === 0 && !q.out.length && lvOf(k, q.parts) === n && JSON.stringify(g.have) === was && JSON.stringify(g.deli) === JSON.stringify(nums(q.parts)) && (!up || (!up.own && up.price === G.upgPrice(k, n, n + 1, id)))
      && G.ownLevel(G.ownCar(null, L0, 'levs'), k, n, 'levs').price === G.levelPrice(k, n, 'levs'); }));
  let ok = true, why = '', runs = 0, free = 0, traded = 0;
  for (const id of ['mravlja', 'kaze', 'titan', 'skorpijon']) for (const k of K) { const els = Object.keys(G.EL).filter(el => G.EL[el].k === k);
    for (let r = 0; r < 40; r++) { const g = { deli: {}, have: {} }; let paid = 0, U = L0;   // (a car's life: levels bought in the game, parts bought, taken off and put back in the garage)
      for (let s = 0; s < 14; s++) {
        if (rnd(2)) { const el = els[rnd(els.length)], t = rnd(G.EL[el].c.length), j = rnd(G.EL[el].c[t][1].length), n = t * 4 + j + 1, a = g.have[el] || [];
          if (rnd(3)) delete g.deli[el]; else if (!(k === 'gume' && !t) && !(G.EL[el].s && n === 1)) { if (!a.includes(n)) { paid += G.price(el, t, j, id); g.have[el] = a.concat(n); } g.deli[el] = n; }
          U = L({ [k]: lvOf(k, Object.fromEntries(Object.entries(g.deli).map(([e, m]) => [e, [(m - 1) >> 2, (m - 1) & 3]]))) }); continue; }
        if (U[k] === 3) continue;
        const to = U[k] + 1 + rnd(3 - U[k]), c = G.ownCar(g, U, id), q = G.ownLevel(c, k, to, id), before = JSON.stringify(c.have); G.ownFit(g, c, k, q); paid += q.price; U = L({ [k]: to }); runs++; free += q.own; traded += q.out.length;
        const back = G.ownCar(g, U, id);
        if (lvOf(k, q.parts) !== to || q.own !== (q.price === 0) || (q.own && JSON.stringify(g.have) !== before) || worth(g.have, id) > paid || JSON.stringify(nums(back.parts)) !== JSON.stringify(g.deli)) { ok = false; why = JSON.stringify({ id, k, to, q, g, paid, worth: worth(g.have, id) }); }
        for (const [el, v] of q.out) if ((g.have[el] || []).includes(v[0] * 4 + v[1] + 1)) { ok = false; why = 'traded, still the car\'s: ' + el; }
      } } }
  check(`parts bought, taken off, put back, levels bought between (${runs} picks, ${free} free, ${traded} parts in exchange): each pick its level, a free one keeps all parts, a part given in exchange is no longer the car's, all parts never worth more than was paid`, ok && runs > 1000 && free > 50 && traded > 50, why);
  check('a broken record of a car: no crash, nothing free', [{ deli: 5, have: 'x' }, { deli: { cip: 99, constructor: 3, nic: 1 }, have: { cip: 'a', turbo: [0, 17, null], __proto__: [1] } }].every(g => K.every(k => G.ownLevel(G.ownCar(g, L0, 'levs'), k, 3, 'levs').price === G.levelPrice(k, 3, 'levs')))); }

// (P2h, the user's choice 1. 1. 2027: sixteen choices of every element, the car's own among them; what is no longer sold is changed for the nearest better one)
// (not here: the lamps, four kinds of their own, and the paint, the game's sixteen colours: both js/garage.js)
{ const els = Object.keys(G.EL).filter(el => !['zarometi', 'zmigavci', 'zadnje_luci', 'luc_pod_avtom', 'barva'].includes(el)), at = (n) => [(n - 1) >> 2, (n - 1) & 3], num = els.filter(el => 1 + G.EL[el].c.reduce((s, [, L], t) => s + L.filter((o, j) => !(G.EL[el].s && !t && !j) && !G.ni(el, t, j)).length, 0) !== 16);
  check('every element: sixteen choices with the car\'s own', els.length >= 28 && !num.length, num.join());
  const gone = Object.entries(G.NI).filter(([el]) => G.EL[el] && !G.EL[el].s), bad = gone.filter(([el, [n, m]]) => m && (m < n || m > 16 || G.price(el, ...at(m), 'levs') < G.price(el, ...at(n), 'levs')));
  check('a part no longer sold: a better one in its stead (the third ordinary tyres: the car\'s own)', !bad.length && gone.filter(([, v]) => !v[1]).map(v => v[0]).join() === 'gume', JSON.stringify(bad));
  const lost = [], K4 = () => ({ motor: 0, gume: 0, zavore: 0, aero: 0 });
  for (const [el, [n, m]] of gone) { const c = { upg: { levs: K4() }, garage: { cars: { levs: { deli: { [el]: n }, have: { [el]: [n] } } } } }; G.zamenjaj(c); const g = c.garage.cars.levs, h = (g.have[el] || []);
    if ((g.deli[el] || 0) !== m || h.includes(n) || (m && !h.includes(m))) lost.push(el + ' ' + JSON.stringify(c)); const a = JSON.stringify(c); G.zamenjaj(c); if (JSON.stringify(c) !== a) lost.push(el + ' again');
    if (!m || m === 16) continue; const d = { garage: { cars: { levs: { deli: {}, have: { [el]: [n, m] } } } } }; G.zamenjaj(d); if (d.garage.cars.levs.have[el].length !== 2) lost.push(el + ' both'); }
  check('… fitted and owned on every car that had it, once; who had that one too gets the next', !lost.length, lost.slice(0, 3).join(' | '));
  const raise = []; for (const el of Object.keys(G.EL).filter(el => G.EL[el].k && el !== 'gume' && G.NI[el])) { const k = G.EL[el].k, l = (n) => lvOf(k, { [el]: at(n) }), [n, m] = G.NI[el], c = { upg: { levs: Object.assign(K4(), { [k]: l(n) }) }, garage: { cars: { levs: { deli: { [el]: n }, have: { [el]: [n] } } } } }; G.zamenjaj(c); if (c.upg.levs[k] !== l(m) || l(m) < l(n)) raise.push(el); }
  check('… and its level never lower, higher where the better one gives more', !raise.length, raise.join());
  check('a broken record: no crash', [null, {}, { garage: 1 }, { garage: { cars: { levs: null, x: { deli: 3, have: [] } } } }].every(c => { G.zamenjaj(c); return true; })); }

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `all ${n} checks OK`);
process.exit(bad ? 1 : 0);
