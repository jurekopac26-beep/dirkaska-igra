// The upgrades' prices and parts (js/garage-shop.js, B665) and the prices of the looks (B718) and of the four small parts (B859: battery, springs, dampers, anti-roll bars), four options each (25. 12. 2026: the car's own, free, and three to buy), dearer on a dear car too, without a browser: the price grows with the car's (x1 up to 50.000 coins, x3 the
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
check('the cars up to 50.000: the shop\'s prices (580/1.320/3.070, 400/840/2.150, 200/1.500/9.000, 250/600/1.100)', cars.filter(id => Core.CAREER.car[id] <= 50000).every(id => JSON.stringify(lp(id)) === '[[580,1320,3070],[400,840,2150],[200,1500,9000],[250,600,1100]]'), JSON.stringify(lp('levs')));
{ let ok = true, why = '';
  cars.forEach((id, i) => { const f = G.carK(id), a = lp(id), b = i ? lp(cars[i - 1]) : null;
    if (!(f >= 1 && f <= 3 && f <= Core.careerCarK(id) + 1e-9)) { ok = false; why = id + ' ' + f; }
    a.forEach((L, k) => L.forEach((p, l) => { if (l && p <= L[l - 1]) { ok = false; why = id + ' ' + K[k] + ' ' + L; } if (b && p < b[k][l]) { ok = false; why = id + ' under ' + cars[i - 1] + ' ' + K[k] + l; } })); });
  check('every car: x1 .. x3, no more than its prizes grow; each level dearer than the one below, no car cheaper than a cheaper car', ok, why); }
check('the ŠKORPIJON H (1.400.000): x3', G.carK('skorpijon') === 3 && G.levelPrice('motor', 3, 'skorpijon') === 9200, JSON.stringify(lp('skorpijon')));
// (B718: the looks grow with the car by the same carK as the upgrades' parts; the shop's own prices up to 50.000 coins)
{ const SMALL = ['akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji'], looks = Object.keys(G.EL).filter(el => !G.EL[el].k && !SMALL.includes(el)), all = (f) => looks.every(el => G.EL[el].c.every((c, t) => c[1].every((o, j) => f(el, t, j, o[1]))));
  check('the looks (' + looks.length + ' elements) of the cars up to 50.000: the shop\'s own prices', looks.length > 20 && cars.filter(id => Core.CAREER.car[id] <= 50000).every(id => all((el, t, j, p) => G.price(el, t, j, id) === p)));
  check('the looks of every car: the shop\'s price grown by the car\'s carK, rounded as the garage rounds (to 10 under 1.000, to 50 over it), never under it', cars.every(id => { const f = G.carK(id); return all((el, t, j, p) => { const q = G.price(el, t, j, id); return q === G.full(el, t, j, id) && q === G.forCar(p, id) && q === (f > 1 ? Math.max(p, G.round(p * f)) : p) && q >= p && q <= G.round(p * 3); }); }));
  check('the looks: no car cheaper than a cheaper car; the ŠKORPIJON H x3 (rims 900 → 2.700)', cars.every((id, i) => !i || all((el, t, j) => G.price(el, t, j, id) >= G.price(el, t, j, cars[i - 1]))) && all((el, t, j, p) => G.price(el, t, j, 'skorpijon') === G.round(p * 3)), 'skorpijon');
  // (B859, the user's choice 25. 12. 2026: the four small parts by the very same rule)
  const small = (f) => SMALL.every(el => G.EL[el].c.length === 1 && G.EL[el].c.every((c, t) => c[1].length === 4 && c[1][0][1] === 0 && c[1].slice(1).every(o => o[1] > 0) && c[1].every((o, j) => f(el, t, j, o[1]))));
  check('the four small parts (battery, springs, dampers, anti-roll bars; no level), all 16, on every car: the shop\'s price up to 50.000 coins, over it grown by the car\'s carK and rounded as the looks, no car cheaper than a cheaper car',
    SMALL.every(el => !G.EL[el].k) && cars.every((id, i) => { const f = G.carK(id); return small((el, t, j, p) => { const q = G.price(el, t, j, id); return q === G.full(el, t, j, id) && q === (Core.CAREER.car[id] <= 50000 ? p : Math.max(p, G.round(p * f))) && (!i || q >= G.price(el, t, j, cars[i - 1])); }); }));
  const four = (id) => [G.price('akumulator', 0, 1, id), G.price('vzmeti', 0, 1, id), G.price('amortizerji', 0, 1, id), G.price('stabilizatorji', 0, 1, id)].join();
  check('the small parts of the LEV S, the TITAN, the ŠKORPIJON H: 250/220/900/230, 520/460/1.850/480, 750/660/2.700/690', four('levs') === '250,220,900,230' && four('titan') === '520,460,1850,480' && four('skorpijon') === '750,660,2700,690', ['levs', 'titan', 'skorpijon'].map(four).join(' | '));
  check('the upgrades\' parts as before B718 (the same factor, the levels\' prices of the ŠKORPIJON H)', JSON.stringify(lp('skorpijon')) === '[[1740,3950,9200],[1200,2500,6500],[600,4500,27000],[750,1800,3300]]', JSON.stringify(lp('skorpijon'))); }

// 2. the parts
const lvOf = (k, parts) => { if (k === 'gume') return parts.gume ? parts.gume[1] : 0; let s = 0; for (const el in parts) s += G.EL[el].c[parts[el][0]][1][parts[el][1]][3]; return G.LV[k].filter(v => s >= v).length; };
const val = (id, L) => L.reduce((s, [el, v]) => s + G.price(el, v[0], v[1], id), 0);
let seed = 7; const rnd = (m) => { seed = (seed * 48271) % 2147483647; return seed % m; };
{ let ok = true, why = '', runs = 0;
  for (const id of ['mravlja', 'kaze', 'titan', 'skorpijon']) for (const k of K) { const els = Object.keys(G.EL).filter(el => G.EL[el].k === k);
    for (let r = 0; r < 60; r++) {   // (a car whose parts were bought in the garage: some on it, some taken off; then up level by level in the game)
      let on = {}; const own = []; const has = (el, t, j) => own.some(([e, v]) => e === el && v[0] === t && v[1] === j);
      if (r) for (const el of els) for (let q = rnd(3); q > 0; q--) { const v = [rnd(G.EL[el].c.length), 0]; v[1] = rnd(G.EL[el].c[v[0]][1].length); if (!v[1]) continue; if (!has(el, v[0], v[1])) own.push([el, v]); if (rnd(2)) on[el] = v; }
      let paid = val(id, own), from = lvOf(k, on);
      while (from < 3) { const to = from + 1 + rnd(3 - from), q = G.levelSet(k, from, to, id, on, has); runs++;
        paid += G.upgPrice(k, from, to, id);
        for (const [el, v] of q.out) own.splice(own.findIndex(([e, w]) => e === el && w[0] === v[0] && w[1] === v[1]), 1);
        for (const el in q.parts) if (!has(el, q.parts[el][0], q.parts[el][1])) own.push([el, q.parts[el]]);
        if (lvOf(k, q.parts) !== to || val(id, own) > paid) { ok = false; why = JSON.stringify({ id, k, from, to, on, q, worth: val(id, own), paid }); }
        on = q.parts; from = to; } } }
  check(`a level bought in the game: its parts give exactly that level and all the car's parts are never worth more than was paid (${runs} purchases)`, ok && runs > 1000, why); }
check('from stock the parts are worth exactly the price', cars.every(id => K.every(k => [1, 2, 3].every(l => { const q = G.levelSet(k, 0, l, id, {}, () => false); return !q.out.length && val(id, Object.entries(q.parts)) === G.levelPrice(k, l, id); }))));
check('the tyres of a level as before on every car (the option of its number, 1. to 3. to buy), also when the car has dearer ones', cars.every(id => [1, 2, 3].every(l => JSON.stringify(G.levelSet('gume', 0, l, id, {}, () => true).parts) === '{"gume":[0,' + l + ']}')));

// 3. the driving: the same car with the old and the new parts of a level (Core.Car with the levels, as the race builds it)
{ const OLD = { motor: [{ cip: 6 }, { cip: 6, turbo: 3 }, { cip: 6, turbo: 9 }], aero: [{ aero: 1 }, { aero: 7 }, { aero: 9 }], zavore: [{ zavore: 4 }, { zavore: 8 }, { zavore: 13 }], gume: [{ gume: 5 }, { gume: 9 }, { gume: 13 }] };
  const pick = (c) => JSON.stringify([c.m.mass, c.m.kw, c.m.Tmax, c.m.cDrag, c.I, c.arc, c.brakeG, c.upgGrip || 1, c.dTy, c.dLower || 0, c.upgM || c.up || 0]);
  let ok = true, why = '';
  for (const id of ['levs', 'titan', 'skorpijon']) for (const k of K) for (const l of [1, 2, 3]) { const m = Core.MODELS.find(q => q.id === id), upg = Object.assign({ motor: 0, gume: 0, zavore: 0, aero: 0 }, { [k]: l }), neu = {}, q = G.levelSet(k, 0, l, id, {}, () => false).parts; for (const el in q) neu[el] = G.num(el, q[el]);
    const a = pick(new Core.Car(m, { id: 0, upg, deli: OLD[k][l - 1] })), b = pick(new Core.Car(m, { id: 0, upg, deli: neu })); if (a !== b) { ok = false; why = id + ' ' + k + l + ' ' + a + ' ' + b; } }
  check('a level drives the same with the parts fitted before B665 (their old numbers, each now the one of the four that stands for it) and with the new ones (mass, power, drag, grip, brakes)', ok, why); }

// 4. a part or a level once bought, taken off, put back: free (the user's answer d14-cene-ponovno, A, 25. 12. 2026); the first purchase at the full price
{ const L0 = { motor: 0, gume: 0, zavore: 0, aero: 0 }, L = (o) => Object.assign({}, L0, o), nums = (parts) => Object.fromEntries(Object.entries(parts).map(([el, v]) => [el, G.num(el, v)]));
  const worth = (have, id) => Object.entries(have).reduce((s, [el, a]) => s + a.reduce((q, n) => q + G.price(el, ...G.at(el, n), id), 0), 0);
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
        if (rnd(2)) { const el = els[rnd(els.length)], t = rnd(G.EL[el].c.length), j = 1 + rnd(G.EL[el].c[t][1].length - 1), n = G.num(el, [t, j]), a = g.have[el] || [];
          if (rnd(3)) delete g.deli[el]; else { if (!a.includes(n)) { paid += G.price(el, t, j, id); g.have[el] = a.concat(n); } g.deli[el] = n; }
          U = L({ [k]: lvOf(k, Object.fromEntries(Object.entries(g.deli).map(([e, m]) => [e, G.at(e, m)]))) }); continue; }
        if (U[k] === 3) continue;
        const to = U[k] + 1 + rnd(3 - U[k]), c = G.ownCar(g, U, id), q = G.ownLevel(c, k, to, id), before = JSON.stringify(c.have); G.ownFit(g, c, k, q); paid += q.price; U = L({ [k]: to }); runs++; free += q.own; traded += q.out.length;
        const back = G.ownCar(g, U, id);
        if (lvOf(k, q.parts) !== to || q.own !== (q.price === 0) || (q.own && JSON.stringify(g.have) !== before) || worth(g.have, id) > paid || JSON.stringify(nums(back.parts)) !== JSON.stringify(g.deli)) { ok = false; why = JSON.stringify({ id, k, to, q, g, paid, worth: worth(g.have, id) }); }
        for (const [el, v] of q.out) if ((g.have[el] || []).includes(G.num(el, v))) { ok = false; why = 'traded, still the car\'s: ' + el; }
      } } }
  check(`parts bought, taken off, put back, levels bought between (${runs} picks, ${free} free, ${traded} parts in exchange): each pick its level, a free one keeps all parts, a part given in exchange is no longer the car's, all parts never worth more than was paid`, ok && runs > 1000 && free > 50 && traded > 50, why);
  check('a broken record of a car: no crash, nothing free', [{ deli: 5, have: 'x' }, { deli: { cip: 99, constructor: 3, nic: 1 }, have: { cip: 'a', turbo: [0, 17, null], __proto__: [1] } }].every(g => K.every(k => G.ownLevel(G.ownCar(g, L0, 'levs'), k, 3, 'levs').price === G.levelPrice(k, 3, 'levs')))); }

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `all ${n} checks OK`);
process.exit(bad ? 1 : 0);
