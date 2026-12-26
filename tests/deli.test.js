// The garage's parts (js/deli.js, js/data/deli.js; docs/deli.md) in Node:
//  - the list: 42 elements (26. 12. 2026: the aero kit is three, the front, the side and the lower rear spoiler), four options each (25. 12. 2026: the car's own, free, and three to buy, each dearer and no worse, the last far
//    the dearest; the paint, the numbers and the service 16), DELI.option / element / nums / near; out of range: null
//  - DELI.effect: every option's kaj_nudi read into numbers (finite; every part of it with a number understood: kg, moč %, oprijem %,
//    km/h, % zavorne moči, nižje / višje za cm, prepusti % svetlobe, the tyres' suho / mokro / sneg / makadam), a few by hand
//  - DELI.clean / key: unknown elements, options outside 1..16 and elements the vehicle has no mount for left out
//  - KOLIBRI's def: its mounts (krilo, platisca, zarometi), registered (no def skipped)
//  - the physics (Core.applyDeli through the Car's opts.deli): a CLONE of the model and ARC entry (the shared ones never change), the
//    mass, the grip, the drag, the brakes; a car without parts exactly as before (no deli field); on the flat test plane: the wing's
//    km/h off the top speed (within 2 km/h), its grip in a steady corner, lighter rims a quicker 0-100, stronger brakes a shorter stop
//  - the render kit in a sandbox (as kit.test.js): KOLIBRI stock; on every vehicle with mounts (KOLIBRI, the trial's PANTER, JASTREB and
//    TITAN) each option of every element it has a mount for (krilo, platisca, zarometi; KOLIBRI's ogledala, vrata, zavore,
//    matice: js/deli/bok.js) built ok (no fallback to the stock body), within the phone's room for one car with parts (outer shell <= stock + 300 triangles, the cabin
//    unchanged), Visoki within its budget, the rims within the parts' wheel budget (only the player's car has parts: its wheels <= 600
//    triangles, Visoki <= 850; a stock car's 400 / 700, tests/browser/fleet.test.mjs), the parts in their
//    stock part ids (the wing's range in 'spoiler', the lamps' in 'headL' / 'headR'); Render.deliMesh: the part alone where it sits, a
//    vehicle without a mount: null and its body the stock one; a car's own lamp shape (mounts.zarometi.shape: PANTER's triangles,
//    JASTREB's lamps the noses of their glass domes): every option within it (the three on sale, 9, 5 and 6, grow over it step by
//    step, at most 3.5, 7.5 and 8.5 cm), its lens bulging
//  - the vehicles in six parts (over every car and option it took more than 35 min on GitHub, in three parts more than 17 min each on
//    24. 12. 2026: 65 vehicles, 36016 options): every sixth one here, the others in deli-2.test.js .. deli-6.test.js (DELI_KOS=2/6 .. 6/6;
//    DELI_KOS=1/1: all of them in one)
//   node tests/deli.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');
const { samoAvti } = require('./lib/avti.js');

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const t0 = Date.now();
const GROUPS = fs.readdirSync(path.join(ROOT, 'js/deli')).filter(f => f.endsWith('.js')).sort().map(f => 'js/deli/' + f);   // (js/deli/<group>.js: DELI.add)

// ---- the list and the effects (DELI on its own) ----
const D = (() => { const ctx = { console, Math, JSON, Object, Array, Number, String, isFinite, Set, Map }; vm.createContext(ctx);
  for (const f of ['js/data/deli.js', 'js/deli.js'].concat(GROUPS)) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return vm.runInContext('DELI', ctx); })();
const EL = D.DATA.elementi;
check('the list: 42 elements with unique ids (the aero kit three of them since 26. 12. 2026)', EL.length === 42 && new Set(EL.map(e => e.id)).size === 42, EL.length + ' elements');
const OLD16 = ['barva', 'stevilke', 'servis'], KN = Array.from({ length: 16 }, (_, i) => i + 1), NS = (id) => D.nums(id);
const four = (e) => { const c = e.kategorije, m = c[0].moznosti, N = NS(e.id); return c.length === 1 && m.length === 4 && m[0].n === 0 && m[0].cena_eur === 0 && !m[0].kaj_nudi && N.length === 3 && new Set(N).size === 3 && N.every(n => n >= 1 && n <= 16) &&
  m[1].cena_eur > 0 && m[2].cena_eur > m[1].cena_eur && m[3].cena_eur >= 2.4 * m[2].cena_eur && new Set(m.map(o => o.ime)).size === 4 && m.every(o => o.ime && o.ime_en); };
check('four options each (the paint, the numbers and the service 16): the car\'s own free, three to buy, each dearer, the last at least 2.4 x the third; none past them', EL.every(e => OLD16.includes(e.id) ? NS(e.id).length === 16 : four(e)) && EL.every(e => !D.option(e.id, 0) && !D.option(e.id, 17)),
  EL.filter(e => !(OLD16.includes(e.id) ? NS(e.id).length === 16 : four(e))).map(e => e.id).join(' ') || 'all');
check('an old number 1 .. 16 (near): one of the four, the kept ones themselves, a second time the same', EL.every(e => OLD16.includes(e.id) ? KN.every(n => D.near(e.id, n) === n) : KN.every(n => { const q = D.near(e.id, n); return (q === 0 || NS(e.id).includes(q)) && (!q || D.near(e.id, q) === q); }) && NS(e.id).every(n => D.near(e.id, n) === n)));
check('DELI.element / option: the names, unknown ids null', D.element('krilo').id === 'krilo' && D.option('krilo', 10).n === 10 && D.option('krilo', 10) === D.element('krilo').kategorije[0].moznosti[2] && D.element('nic') === null && D.option('nic', 1) === null);
const NUM = /\d/, KNOWN = [/^[+−-]?\d+(?:[.,]\d+)?\s*kg$/, /^moč\s*[+−-]?\d/, /^oprijem(?: v ovinku)?\s*[+−-]?\d/, /^[+−-]?\d+(?:[.,]\d+)?\s*km\/h$/, /% zavorne moči$/, /^nižje za/, /^višje za/, /^prepusti/, /^(suho|mokro|sneg|makadam)\s*[+−-]?\d/];
const unread = [], nonFinite = [];
for (const e of EL) for (const k of NS(e.id)) {
  const o = D.option(e.id, k), f = D.effect(e.id, k);
  for (const t of String(o.kaj_nudi || '').split(/\s*·\s*/)) if (NUM.test(t) && !KNOWN.some(re => re.test(t.trim()))) unread.push(e.id + k + ': ' + t);
  for (const key of ['kg', 'power', 'grip', 'kmh', 'brake', 'lower', 'tint']) if (!Number.isFinite(f[key])) nonFinite.push(e.id + k + '.' + key);
  if (f.tyre) for (const key in f.tyre) if (!Number.isFinite(f.tyre[key])) nonFinite.push(e.id + k + '.tyre.' + key);
}
check('every option\'s effect in finite numbers', !nonFinite.length, nonFinite.slice(0, 5).join(', ') || EL.reduce((a, e) => a + NS(e.id).length, 0) + ' options');
check('every part of kaj_nudi with a number understood', !unread.length, unread.slice(0, 5).join(' | ') || 'none left over');
const e16 = D.effect('krilo', 16), p16 = D.effect('platisca', 16), z16 = D.effect('zavore', 16), a16 = D.effect('auspuh', 16);
const sp16 = D.effect('vzmeti', 16);
check('by hand: krilo 16 grip +19 %, -7 km/h and -1 kg, platisca 16 -15 kg, zavore 16 brakes, auspuh 16 power, vzmeti 16 5 cm lower', Math.abs(e16.grip - 0.19) < 1e-9 && e16.kmh === -7 && e16.kg === -1 && p16.kg === -15 && z16.brake > 0 && a16.power > 0 && Math.abs(sp16.lower - 0.05) < 1e-9,
  `krilo16 ${e16.grip} ${e16.kmh}, platisca16 ${p16.kg}, zavore16 ${z16.brake}, auspuh16 ${a16.power}`);

// ---- the Core: KOLIBRI's mounts, applyDeli ----
const C = loadCore(), KO = C.MODELS.find(m => m.id === 'kolibri'), MO = KO.def.mounts || {};
check('the defs: none skipped (mounts a known key)', !C.DEFS_SKIPPED.length, C.DEFS_SKIPPED.map(s => s.id + ': ' + s.why).join('; ') || 'none');
check('KOLIBRI\'s mounts: krilo (on the spoiler), zarometi (the lamps\' parts), platisca; ogledala, vrata, zavore, matice (js/deli/bok.js)', MO.krilo && MO.krilo.part === 'spoiler' && MO.zarometi && MO.zarometi.hosts.join() === 'headL,headR' && !!MO.platisca &&
  ['ogledala', 'vrata', 'zavore', 'matice'].every(id => MO[id] && D.has(id)));
const cleanK = D.clean({ krilo: 3, platisca: '7', zarometi: 17, nic: 2, stevilke: 4 }, KO);
check('DELI.clean on KOLIBRI: the options it can show (an old number as the one that stands for it, unknown, out of range and unmounted ones out); the key sorted', JSON.stringify(cleanK) === '{"krilo":2,"platisca":11}' && D.key({ platisca: 11, krilo: 2 }, KO) === 'krilo2.platisca11' && D.key({ stevilke: 4 }, KO) === '' && D.key(null, KO) === '',
  JSON.stringify(cleanK));
const ARC0 = JSON.stringify(C.ARC ? C.ARC.kolibri : null), M0 = JSON.stringify([KO.mass, KO.kw, KO.cDrag, KO.Tmax]);
const stock = new C.Car(KO, { id: 1 }), withP = new C.Car(KO, { id: 2, deli: { krilo: 16, platisca: 16, zavore: 16 } }), junk = new C.Car(KO, { id: 3, deli: { nic: 3, krilo: 40 } });
check('a car without parts as before: no deli field, the model itself', stock.deli === undefined && stock.m === KO && stock.upgGrip === 0, Object.keys(stock).includes('deli') ? 'has deli' : 'ok');
check('parts nobody knows: nothing changes', junk.deli === undefined && junk.m === KO);
check('with parts: a clone (KOLIBRI\'s model and ARC entry untouched), the mass (the rims\', the brakes\' and the wing\'s kg), grip x1.19, more drag, stronger brakes, the parts kept',
  withP.m !== KO && JSON.stringify([KO.mass, KO.kw, KO.cDrag, KO.Tmax]) === M0 && JSON.stringify(C.ARC ? C.ARC.kolibri : null) === ARC0 && withP.m.mass === KO.mass + p16.kg + z16.kg + e16.kg && Math.abs(withP.arc.amax / stock.arc.amax - 1.19) < 1e-9 &&
  withP.m.cDrag > KO.cDrag && withP.brakeG > stock.brakeG && Math.abs(withP.upgGrip - 1.19) < 1e-9 && JSON.stringify(withP.deli) === '{"krilo":16,"platisca":16,"zavore":16}',
  `mass ${withP.m.mass}, amax ${withP.arc.amax.toFixed(3)}, cDrag ${withP.m.cDrag.toFixed(3)}, brakeG ${withP.brakeG.toFixed(2)}`);
// the flat test plane (tests/lib/handling.js), a car with parts made as its mkCar makes one
const H = require('./lib/handling.js')(C);
const mk = (deli, v) => { const c = new C.Car(KO, { isPlayer: true, phys: 'cs', assist: 2, deli }); c.place(0, 0, 0); c.locked = false; c.q = { i: 0, s: 0, d: 0, tx: 1, tz: 0, nx: 0, nz: 1 };
  const s = (v || 0) / 3.6; c.vx = s; c.vz = 0; for (let g = 1; g <= KO.gears.length; g++) { c.gear = g; if (s / KO.rw * KO.gears[g - 1] * KO.final * 9.5493 < KO.redline * 0.9) break; }
  c._thrI = 0.3; c._vT = s; c._t = 0; c._v = s; c._om = 0; return c; };
const top = (deli) => { const c = mk(deli, 0); for (let i = 0; i < 90 / H.DT; i++) H.step(c, { thr: 1 }); return c._v * 3.6; };
const v0 = top(null), v16 = top({ krilo: 16 }), v10 = top({ krilo: 10 });
check('the top speed: krilo 16 takes 7 km/h off it, krilo 10 3 km/h (within 2 km/h)', Math.abs(v16 - v0 + 7) <= 2 && Math.abs(v10 - v0 + 3) <= 2, `stock ${v0.toFixed(1)}, krilo16 ${v16.toFixed(1)}, krilo10 ${v10.toFixed(1)} km/h`);
const lat = (deli) => { const c = mk(deli, 100), om = []; for (let i = 0; i < 5 / H.DT; i++) { H.step(c, { st: 1, thr: 'hold' }); om.push(c._om * c._v); } return Math.abs(om.slice(-120).reduce((a, b) => a + b, 0) / 120) / 9.81; };
const g0 = lat(null), g16 = lat({ krilo: 16 });
check('the grip: krilo 16 (+19 %) corners harder at 100 km/h', g16 > g0 * 1.03, `${g0.toFixed(2)} g -> ${g16.toFixed(2)} g`);
const t100 = (deli) => { const c = mk(deli, 0); let t = 0; while (c._v * 3.6 < 100 && t < 20) { H.step(c, { thr: 1 }); t += H.DT; } return t; };
const s0 = t100(null), s16 = t100({ platisca: 16 }), s11 = t100({ platisca: 11 });
check('the mass: the forged rims (-9 kg) a quicker 0-100, the lightest (-15 kg) a quicker one still', s16 < s11 && s11 < s0, `${s0.toFixed(3)} / ${s11.toFixed(3)} / ${s16.toFixed(3)} s`);
const stop = (deli) => { const c = mk(deli, 100); let t = 0; while (c._v > 0.3 && t < 10) { H.step(c, { thr: 0, brk: 1 }); t += H.DT; } return c.x; };
const d0 = stop(null), dz = stop({ zavore: 16 });
check('the brakes: zavore 16 stop shorter from 100 km/h', dz < d0 - 0.3, `${d0.toFixed(1)} m -> ${dz.toFixed(1)} m`);

// ---- the render kit in a sandbox (as kit.test.js) with the parts' scripts ----
// Each script a function of the names it sees, in the realm three.js runs in, not in a vm context of its own (24. 12. 2026: the same
// kitInfo to the last digit, ~40 % less time): new Float32Array(an array of another realm), three's BufferAttribute, goes value by
// value through the iterator, and every global name of a context (Math ...) through its interceptor.
function loadRender() {
  const THREE = require(path.join(ROOT, 'js/vendor/three.r128.min.js'));
  const S = { THREE, Core: C, atob: (b) => Buffer.from(b, 'base64').toString('binary'), performance: { now: () => 0 }, requestAnimationFrame() {},
    window: { innerWidth: 800, innerHeight: 450, addEventListener() {} }, document: { createElement: () => ({ getContext: () => null, width: 0, height: 0 }) },
    process: undefined, require: undefined, module: undefined };   // (Node's own names hidden, as in a context)
  const run = (f, name) => { const src = fs.readFileSync(path.join(ROOT, f), 'utf8'), names = Object.keys(S);
    const v = vm.runInThisContext(`(function (${names.join(', ')}) { ${src}\n;return ${name || 'null'}; })`, { filename: f })(...names.map(k => S[k])); if (name) S[name] = v; };
  run('js/data/deli.js', 'DELI_DATA'); run('js/deli.js', 'DELI');
  for (const f of GROUPS) run(f);
  run('js/world.js', 'World'); run('js/render.js', 'Render');
  return S;
}
const warns = [], warn = console.warn; console.warn = (m) => warns.push(String(m));
const X = loadRender(), R = X.Render;
const I0 = R.kitInfo('kolibri');
check('stock KOLIBRI: built ok, within its budgets (outer 1400; its cabin\'s inner block 1400; Visoki 2400 / 1750)', I0.status === 'ok' && I0.deli === '' && I0.tris.outer <= 1400 && I0.tris.inner <= I0.budget.inner && I0.budget.inner === 1400 &&
  I0.hi.status === 'ok' && I0.hi.tris.outer <= 2400 && I0.hi.tris.inner <= I0.hi.budget.inner && I0.hi.budget.inner === 1750, `${I0.tris.outer}/${I0.tris.inner}, Visoki ${I0.hi.tris.outer}/${I0.hi.tris.inner}`);
// HUDOURNIK 26, this car only: its shell up to 1575 (the others' 1400) for the open cockpit and the engine cover that comes off, po odločitvi uporabnika 23. 12.
const IH = R.kitInfo('hudournik');
check('HUDOURNIK 26: the shell within its own 1575 (po odločitvi uporabnika 23. 12.), Normalni and Visoki; the engine cover a part of its own', IH.budget.outer === 1575 && [IH, IH.hi].every(q => q.status === 'ok' && q.tris.outer <= 1575 && q.tris.inner <= q.budget.inner) &&
  !!IH.ranges.cover && IH.ranges.cover.o[1] > IH.ranges.cover.o[0], `${IH.tris.outer}/${IH.tris.inner}, Visoki ${IH.hi.tris.outer}/${IH.hi.tris.inner}`);
// every vehicle with mounts (KOLIBRI; the trial's PANTER, JASTREB, TITAN): each element it has a mount for, all 16 options  (AVTI: only the changed cars)
const [KOS, KOSOV] = (process.env.DELI_KOS || '1/6').split('/').map(Number);
const MOUNTED = samoAvti(C.MODELS.filter(m => m.kit && m.def.mounts)).filter((m, i) => i % KOSOV === KOS - 1), rows = [], fails = [], over = [], wheelsBad = [], rangeBad = [];
const HIDDEN = ['filter_zraka', 'cip', 'turbo', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum'];   // (js/deli/skriti.js: drawn in the inner block, under the bonnet and in the arches)
// a car whose shell has its stock suspension part drawn and leaves it out for the garage's (K.fitted): only there may the shell be smaller, never larger
const SWAPS = { skobec: ['vzmeti', 'amortizerji', 'stabilizatorji'], bizon: ['filter_zraka'] };   // (BIZON: a filter fitted takes the eight open stacks' place)
for (const M of MOUNTED) { const S0 = R.kitInfo(M.id), mo = M.def.mounts;
  for (const id of Object.keys(mo).filter(id => D.has(id))) for (const k of NS(id)) {   // (every element drawn that it has a mount for: sklop 2's too)
    const I = R.kitInfo(M.id, { [id]: k }), tag = M.id + ' ' + id + k, swap = (SWAPS[M.id] || []).includes(id), shell = (n, n0) => swap ? n <= n0 : n === n0;
    if (I.status !== 'ok' || I.deli !== id + k || (I.hi && I.hi.status !== 'ok')) { fails.push(tag + ' ' + I.status + ' ' + I.deli); continue; }
    rows.push([tag, I.tris.outer - S0.tris.outer]);
    const room = HIDDEN.includes(id) && !mo[id].out   // (a vehicle without an engine bay draws its filter and turbo in the shell, `out`: the outer room, as a drawn part; (sklop 3's hidden parts: only in the inner block, <= + 300, Normalni and Visoki, the shell unchanged, or smaller by a stock part left out, SWAPS; as tests/deli-barve.test.js)
      ? !shell(I.tris.outer, S0.tris.outer) || I.tris.inner > S0.tris.inner + 300 || (I.hi && S0.hi && (!shell(I.hi.tris.outer, S0.hi.tris.outer) || I.hi.tris.inner > S0.hi.tris.inner + 300))
      : I.tris.outer > S0.tris.outer + 300 || (id === 'auspuh' ? I.tris.inner > S0.tris.inner : I.tris.inner !== S0.tris.inner) || (I.hi &&   // (an exhaust's own pipes under the floor, in the inner block's underside: never over the stock ones)
         (I.hi.tris.outer > I.hi.budget.outer || I.hi.tris.inner > I.hi.budget.inner));
    if (room) over.push(`${tag} ${I.tris.outer}/${I.tris.inner}` + (I.hi ? ` Visoki ${I.hi.tris.outer}/${I.hi.tris.inner}` : ''));
    if (I.wheels.hi.some((t, j) => t + I.wheels.still[j] > 600) || (I.hi && I.hi.wheels.some(t => t > 850))) wheelsBad.push(`${tag} ${I.wheels.hi.join('/')}` + (I.hi ? ' ' + I.hi.wheels.join('/') : ''));
    const rg = I.ranges, len = (q) => q.o[1] - q.o[0] + q.i[1] - q.i[0];
    if (id === 'krilo' && !(len(rg[mo.krilo.part]) > 0)) rangeBad.push(tag + ' ' + mo.krilo.part);
    if (id === 'ogledala' && S0.ranges.mirrorL && !(len(rg.mirrorL) > 0 && rg.mirrorL.subs.some(s => s.name === 'mglassL') && rg.mirrorR.subs.some(s => s.name === 'mglassR'))) rangeBad.push(tag + ' mirrors');   // (a car without mirrors' parts, PEŠČENJAK's: in the body as its stock ones)
    if (id === 'vrata' && !(len(rg.doorL) >= len(S0.ranges.doorL) && len(rg.doorR) >= len(S0.ranges.doorR))) rangeBad.push(tag + ' doors');
    if (id === 'zavore' && !(I.wheels.still[0] > 0 && I.wheels.still[1] > 0 && I.wheels.hi[0] > S0.wheels.hi[0])) rangeBad.push(tag + ' brakes');
    if (id === 'matice' && !(I.wheels.hi[0] > S0.wheels.hi[0] && !I.wheels.still[0])) rangeBad.push(tag + ' nuts');
    if (id === 'zarometi') { const [hl, hr] = mo.zarometi.hosts; if (!(len(rg[hl]) > 0 && len(rg[hr]) > 0 && rg[hl].subs.some(s => s.name === 'lampFL') && rg[hr].subs.some(s => s.name === 'lampFR'))) rangeBad.push(tag + ' lamps'); }
  } }
check('every option builds on every vehicle with its mount (its own body: no fallback to the stock one), Normalni and Visoki', !fails.length && rows.length === MOUNTED.reduce((a, M) => a + Object.keys(M.def.mounts).filter(id => D.has(id)).reduce((s, id) => s + NS(id).length, 0), 0),
  fails.slice(0, 4).join(', ') || rows.length + ' options on ' + MOUNTED.map(m => m.id).join(' '));
check('each within the room for one car with parts (outer <= stock + 300 triangles, the cabin unchanged; a hidden part only in the inner block, <= + 300, the shell smaller only where its stock part is left out; Visoki within its budget)', !over.length,
  over.slice(0, 4).join(', ') || 'most: ' + rows.slice().sort((a, b) => b[1] - a[1]).slice(0, 3).map(r => r[0] + ' +' + r[1]).join(', '));
check('the rims within the parts\' wheel budget (the player\'s <= 600 triangles, Visoki <= 850)', !wheelsBad.length, wheelsBad.slice(0, 4).join(', ') || 'all');
check('the parts in the mounts\' part ids (the wing: mounts.krilo.part, KOLIBRI\'s spoiler; the lamps: the hosts with their lenses lampFL / lampFR; the mirrors in mirrorL / mirrorR with their glass mglassL / mglassR; the doors\' in doorL / doorR; the brakes on the wheels, their calipers still; the nuts on the wheels)', !rangeBad.length, rangeBad.slice(0, 4).join(', ') || 'all');
check('none of them warned (no part fell back)', !warns.length, warns.slice(0, 2).join(' | ') || 'none');
const box = (g) => { const b = new X.THREE.Box3().setFromObject(g); return [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]; };
const mW = R.deliMesh(KO, 'krilo', 10), mL = R.deliMesh('kolibri', 'zarometi', 5), mR = R.deliMesh(KO, 'platisca', 11);
const bW = mW && box(mW), bL = mL && box(mL);
check('Render.deliMesh: the wing alone on the roof\'s rear edge, the lamps on the nose (both sides), the rims four wheels',
  !!mW && mW.children.length === 1 && bW[0] > -1.95 && bW[3] < -1.1 && bW[1] > 1.3 && !!mL && bL[0] > 1.55 && bL[2] < -0.3 && bL[5] > 0.3 && !!mR && mR.children.length === 4,
  mW && mL ? `wing x ${bW[0].toFixed(2)}..${bW[3].toFixed(2)} y ${bW[1].toFixed(2)}..${bW[4].toFixed(2)}, lamps x ${bL[0].toFixed(2)}..${bL[3].toFixed(2)}` : 'null');
// the brakes' calipers (zavore, h.still): a mesh on each wheel that keeps only its steering (the spin about z undone); behind a steel
// wheel's cover (platisca 16, closed) no brakes drawn
{ const g = R.deliMesh(KO, 'zavore', 8), w = g && g.children[0], cal = w && w.children.find(c => c.name === 'still');
  let ok = !!cal && g.children.length === 4 && g.children.every(c => c.children.some(k => k.name === 'still')), d = 'no calipers';
  if (cal) { w.rotation.set(0, -0.3, 0); g.updateMatrixWorld(true); const want = w.matrixWorld.elements.slice();   // (the wheel steered, not spun: where the caliper belongs)
    w.rotation.set(0, -0.3, -1.7); g.updateMatrixWorld(true); const err = Math.max(...cal.matrixWorld.elements.map((v, i) => Math.abs(v - want[i])));
    ok = ok && err < 1e-9; d = `the caliper off by ${err.toExponential(1)} (the left front wheel steered -0.3, spun -1.7)`; }
  const st = R.kitInfo('kolibri', { zavore: 8, platisca: 16 }).wheels.still;
  check('the brakes\' calipers keep only the wheel\'s steering (not its spin); behind a closed wheel no brakes', ok && st[0] === 0 && st[1] === 0, d + ', with platisca 16: ' + st.join('/')); }
// all three wheel parts at once (every rim with the heaviest brakes and nuts: zavore 16, matice 14): a wheel <= 800 triangles (Visoki 1150)
{ let w = [0, 0, '']; for (const p of NS('platisca')) { const I = R.kitInfo('kolibri', { platisca: p, zavore: 16, matice: 14 }), t = I.wheels.hi[0] + I.wheels.still[0];
    if (t > w[0]) w = [t, w[1], 'platisca ' + p]; w[1] = Math.max(w[1], I.hi.wheels[0]); }
  check('the rims, the brakes and the nuts together: a wheel <= 800 triangles (Visoki 1150)', w[0] <= 800 && w[1] <= 1150, `most ${w[0]} (${w[2]}), Visoki ${w[1]}`); }
// (every vehicle of the kit has mounts now: one without a certain element's; 26. 12. 2026: every one has the wing's too, so the tow hook's: the kart)
const other = C.MODELS.find(m => m.kit && m.id !== 'kolibri' && !(m.def.mounts && m.def.mounts.vlecne_kljuke));
check('a vehicle without the mount: no part drawn (deliMesh null, its body the stock one)', !!other && R.deliMesh(other, 'vlecne_kljuke', 9) === null && R.kitInfo(other.id, { vlecne_kljuke: 9 }).deli === '', other ? other.id : 'none');
// a car's own lamp (mounts.zarometi.shape): every option within its outline (PANTER's triangles on the wings' noses, JASTREB's lamps
// the noses of their glass domes), its lens bulging out (in front of the face by more than the flat lens' 4 mm)
// (docs/deli-stirje.md: the garage sells 9, 5 and 6, each larger than the one before it: they may reach over the outline by GROW)
const shapeBad = [], GROW = { 9: 0.035, 5: 0.075, 6: 0.085 };
for (const M of MOUNTED.filter(m => m.def.mounts.zarometi && m.def.mounts.zarometi.shape)) { const z = M.def.mounts.zarometi, S = z.shape;
  const u0 = Math.min(...S.map(q => q[0])), u1 = Math.max(...S.map(q => q[0])), v0 = Math.min(...S.map(q => q[1])), v1 = Math.max(...S.map(q => q[1])), m0 = (z.ringW || 0.008) + 0.012;
  for (const k of NS('zarometi')) { const mg = m0 + (GROW[k] || 0), b = box(R.deliMesh(M, 'zarometi', k, null, true)), zr = [b[2], b[5]].map(Math.abs).sort((p, q) => p - q);   // (the right lamp: |z| of the box's far side)
    if (b[4] > z.yc + v1 + mg || b[1] < z.yc + v0 - mg || zr[1] > z.zc + u1 + mg || b[3] < z.x + 0.006 + 0.004 + z.bulge * 0.8) shapeBad.push(`${M.id} ${k}: y ${b[1].toFixed(3)}..${b[4].toFixed(3)} z ${zr[1].toFixed(3)} x ${b[3].toFixed(3)}`); } }
check('a car\'s own lamp shape: every option within it, its lens bulging (PANTER, JASTREB)', !shapeBad.length && C.MODELS.some(m => m.id === 'panter' && m.kit && m.def.mounts.zarometi.shape), shapeBad.slice(0, 3).join(', ') || 'all');
console.warn = warn;

console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
