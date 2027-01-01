// The race's damage and dirt in the garage with the career off (Matej 5. 12. 2026, garaza-dirka-0512): the player's own car comes home from a
// race as the race left it, the career on or not, and stays so until Popravi / the wash / the service:
//  1. a race on the test circuit with the career off (levs, the player's own): its state at the finish kept (the free set, tdgp-prosto: skoda.levs, the cond worn),
//     the career still off
//  2. the garage (opened from Single race: the free set): the car with its damage, Popravi offered, the dirt exactly as the race left it
//  3. Popravi: the damage gone, kept so
//  A real crash (the barrier) in 1.; in 2. the garage's car is compared with the race's at the finish, part by part (#382, 22. 12. 2026)
//   node tests/browser/garaza-skoda-brez.test.mjs
// @run 190 s
// @run with ^js\/garaza-detajl\/|^js\/(garage|garage3d|game)\.js$|^css\/garage\.css$|^garaza\.html$
import { serve, launch, openGame, startTrack, driveToResults, checker, PROGA } from './lib.mjs';

const T = checker('garaza-skoda-brez');
// the car as drawn (a race's view or the garage's): the body's vertices, the lamps, the glass, the wheels, the parts hidden, the dirt and the scratches
// (its loose parts at rest, Render.kitMir: at the finish the car still drives and they swing, a lamp 5.6 cm (CI, 29. 12.), a mirror 11 cm, a door
// half a metre; in the garage it stands still)
const VI = `(v) => { Render.kitMir(v, true); const a = Array.from(v.body.geometry.attributes.position.array); Render.kitMir(v, false); return { a, luc: Array.from(v.lightBroken || []), okna: Array.from(v.winBroken || []), kolesa: Array.from(v.wheelOff || []), roof: v.roofStep | 0,
  deli: v.parts ? Object.keys(v.parts).filter(k => v.parts[k] && v.parts[k].visible === false).sort() : [], k: v.dirtU ? v.dirtU.value : 0, blato: v.dirtW ? v.dirtW.value : 0, scr: v.scrU ? v.scrU.value : 0, char: v.charU ? +v.charU.value.w.toFixed(3) : 0 }; }`;
const srv = await serve();
const browser = await launch();
try {
  // (realizem=0: without js/avti-realizem.js, the reflectors and the plate only the game adds: the garage's page does not load it, and the two
  // bodies are compared vertex by vertex; alone, rivals: 0: a rival running into the car put back on the road wrecked it now and then)
  const { page, errors } = await openGame(browser, srv.base + '/index.html?realizem=0', { carId: 'levs', carV: 3, color: 2, rivals: 0 }, { width: 640, height: 360 });
  // 1. the race
  await startTrack(page, PROGA);
  // (a real crash: the car turned at the barrier until it is damaged, then put back on the road, as Na progo does: left at the barrier it is wrecked by
  // the next knocks, and a torn wheel ends the race with no results; the knocks the core's own, drawn frame by frame as in play; then to the line.
  // At 14 m/s, 50 km/h: one knock at full speed can tear a wheel off too.
  // In the last two thirds of the last lap: a damaged car on the autopilot has only a little way left to the line.)
  const kn = await page.evaluate(async () => { const g = window.__game; g.pause(); const P = g.race.player, raf = () => new Promise(r => requestAnimationFrame(r));
    for (let k = 0; k < 300 && g.phase !== 'done' && !(P.lap >= g.race.laps && P.q.s > g.race.track.len * 0.35); k++) { g.sim(1, true); if (P.stuckT > 3 || P.wrongT > 3) g.race.rescue(P); }
    await raf();
    const hit = () => P.dmg > 0.2 && Render.stanjeOf(P).udarci.length > 0;
    const step = async (sec, auto) => { for (let t = 0, k = 1; t < sec && (auto || !hit()); t += 0.05, k++) { g.sim(0.05, auto); if (k % 5 === 0 || (!auto && P.dmg > 0.2)) await raf(); } };   // (short steps: in a quarter of a second at the barrier the car can be wrecked)
    // (into the nearer barrier, and only once the car is driving again: put back on the track it stands, and turned at a standstill it
    // hit nothing and was put back again, all the tries that were left)
    for (let n = 0; n < 16 && !hit(); n++) { await step(1, true); for (let i = 0; i < 40 && (P.speed < 14 || Math.abs(P.q.d) > 6); i++) await step(0.5, true);
      const f = Math.min(1, 14 / P.speed); P.vx *= f; P.vz *= f; P.h += (P.q.d < 0 ? -1 : 1) * 0.7; await step(3, false); if (hit() || P.stuckT > 1 || P.wrongT > 1) g.race.rescue(P); }
    await step(1, true); return { lap: P.lap, s: Math.round(P.q.s), dmg: P.dmg, lost: Object.keys(P.lost || {}).length, n: Render.stanjeOf(P).udarci.length }; });
  T.check('the race: a real crash (the barrier), the car damaged, its knocks kept', kn.dmg > 0.2 && kn.n > 0, JSON.stringify(kn));
  await driveToResults(page, { max: 300 });
  await page.waitForTimeout(800);
  const cilj = await page.evaluate(VI => { const P = window.__game.race.player, q = Object.assign({}, P, { dents: [{ lx: 0.5, lz: 0.2, amt: 0.2 }, { lx: 1.9, lz: 0.6, amt: 0.0002 }] }); Object.setPrototypeOf(q, Object.getPrototypeOf(P));
    const v = Render.viewOf(P), n0 = Render.stanjeOf(P).udarci.length, c0 = v.car; v.car = q; const L1 = Render.stanjeOf(q).udarci, n1 = L1.length; v.car = c0;
    return Object.assign(eval(VI)(v), { cakajo: n1 - n0, rahel: L1[n1 - 1].amt }); }, VI);
  T.check('the finish: a knock of the last step, not drawn yet, is in the state too', cilj.cakajo === 2 || kn.n >= 95, String(cilj.cakajo));
  T.check('the lightest touch (it dents 3.5 cm too) kept as a knock, not rounded to none', cilj.rahel > 0 || kn.n >= 95, String(cilj.rahel));
  const r = await page.evaluate(() => { const k = JSON.parse(localStorage.getItem('tdgp-prosto') || 'null'), g = k && k.garage && k.garage.cars && k.garage.cars.levs;
    return { on: k && k.on, sk: k && k.skoda && k.skoda.levs, cond: g && g.cond }; });
  T.check('the race with the career off: the car\'s state at the finish kept, the career still off', r.on === false && r.sk && r.sk.dmg > 0 && r.sk.dirka, JSON.stringify({ on: r.on, dmg: r.sk && r.sk.dmg }));
  T.check('the race with the career off: the car worn (its cond), so the wash is offered', r.cond && r.cond.clean < 0.98 && r.cond.body < 1, JSON.stringify(r.cond));

  // 2. the garage
  await page.evaluate(() => { let a = null; try { a = JSON.parse(localStorage.getItem('apex-garage')); } catch (e) { /* none */ }   // (the guide seen)
    localStorage.setItem('apex-garage', JSON.stringify(Object.assign(a || { v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, demo: false, flag: '' }, { guide: 1 }))); });
  await page.goto(srv.base + '/garaza.html?car=levs&prosto=1');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.waitForFunction(() => { const c = __garage.G.cur; return c && c.gd && c.gd.stanje; }, null, { timeout: 60000 }).catch(() => {});
  const st = () => page.evaluate(() => { const c = __garage.G.cur, k = JSON.parse(localStorage.getItem('tdgp-prosto') || '{}');
    return { id: c.M.id, mode: __garage.S.mode, stanje: c.gd && c.gd.stanje, dirt: c.v.dirtU && c.v.dirtU.value, pop: !document.getElementById('g-popravi').hidden, sk: k.skoda && k.skoda.levs, on: k.on }; });
  const g = await st();
  T.check('the garage with the career off: the race\'s damage on the car, Popravi offered', g.id === 'levs' && g.mode === 'game' && g.stanje && g.pop, JSON.stringify({ id: g.id, mode: g.mode, stanje: g.stanje, pop: g.pop }));
  T.check('the garage: the dirt exactly the race\'s (not washed since the race)', g.sk && g.sk.dirka && g.dirt === Math.max(0, Math.min(1, +g.sk.dirka.k || 0)), JSON.stringify([g.dirt, g.sk && g.sk.dirka && g.sk.dirka.k]));
  // exactly the finish's car (#382, 22. 12.): the same body (the knocks replayed), lamps, glass, wheels, parts, scratches and dirt; again after the garage opened anew
  const same = async () => { const G = await page.evaluate(VI => { const c = __garage.G.cur; return Object.assign(eval(VI)(c.v), { st: GarazaOsnova.stanje(c.spec.skoda), ctx: typeof GarazaOsnova.stanje }); }, VI);
    let mx = -1; if (G.a.length === cilj.a.length) { mx = 0; for (let i = 0; i < G.a.length; i++) mx = Math.max(mx, Math.abs(G.a[i] - cilj.a[i])); }
    const eq = (k) => JSON.stringify(G[k]) === JSON.stringify(cilj[k]);
    return { ok: mx >= 0 && mx < 0.02 && eq('luc') && Math.abs(G.char - cilj.char) < 0.002 && eq('okna') && eq('kolesa') && eq('deli') && eq('roof') && Math.abs(G.scr - cilj.scr) < 0.002 && Math.abs(G.k - cilj.k) < 0.002 && Math.abs(G.blato - cilj.blato) < 0.002,
      info: JSON.stringify({ mx: +mx.toFixed(4), luc: [cilj.luc, G.luc], okna: [cilj.okna, G.okna], kolesa: [cilj.kolesa, G.kolesa], deli: [cilj.deli, G.deli], roof: [cilj.roof, G.roof], scr: [cilj.scr, G.scr], k: [cilj.k, G.k], char: [cilj.char, G.char] }), st: G.st }; };
  const s1 = await same();
  T.check('the garage: the car exactly as at the finish (body within 2 cm, lamps, glass, wheels, parts, scratches, dirt, soot)', s1.ok, s1.info);
  T.check('the state for a car\'s own file (GarazaOsnova.stanje): damaged, its zones, parts and knocks as kept', s1.st && s1.st.cel === false && s1.st.dmg === g.sk.dmg && s1.st.deli.length === g.sk.lost.length && s1.st.udarci.length === g.sk.dirka.udarci.length && s1.st.praske === g.sk.dirka.scr, JSON.stringify(s1.st).slice(0, 300));
  const hook = await page.evaluate(() => { const c = __garage.G.cur, R = new THREE.Group(), got = []; R.userData.skoda = (st) => got.push(st.cel); c.gd.obj.push(R); GarazaOsnova.uporabi(THREE, c); c.gd.obj.pop(); return got; });
  T.check('a car\'s own display (userData.skoda) is called with the state', hook.length === 1 && hook[0] === false, JSON.stringify(hook));
  await page.reload(); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });   // (the repair is free there: no money put in)
  await page.waitForFunction(() => { const c = __garage.G.cur; return c && c.gd && c.gd.stanje; }, null, { timeout: 60000 }).catch(() => {});
  const s2 = await same();
  T.check('the garage opened again: still the same car, nothing reset before the repair', s2.ok && !(await page.evaluate(() => document.getElementById('g-popravi').hidden)), s2.info);

  // 3. Popravi
  await page.click('#g-popravi');
  const ok = await page.waitForFunction(() => { const k = JSON.parse(localStorage.getItem('tdgp-prosto') || '{}').skoda, s = k && k.levs; return document.getElementById('g-popravi').hidden && (!s || !(s.dmg > 0.005)); }, null, { timeout: 90000 }).then(() => true, () => false);
  const z = await st();
  T.check('Popravi: the damage gone, kept so, the career still off', ok && z.on === false, JSON.stringify({ sk: z.sk, on: z.on }));
  await page.waitForFunction(() => GarazaOsnova.prazen(__garage.G.cur.spec.skoda), null, { timeout: 150000 }).catch(() => {});   // (the car itself at the service's end, its animation over)
  const cel = await page.evaluate(() => { const c = __garage.G.cur; return { st: GarazaOsnova.stanje(c.spec.skoda), char: c.v.charU ? c.v.charU.value.w : 0, luc: Array.from(c.v.lightBroken || []), okna: Array.from(c.v.winBroken || []) }; });
  T.check('Popravi: the car whole again (lamps, glass; the state for a car\'s file: cel)', cel.st.cel === true && !cel.st.deli.length && !cel.char && !cel.luc.some(Boolean) && !cel.okna.some(Boolean), JSON.stringify(cel).slice(0, 300));
  // 4. the damage on that one car only: the same model built whole after a damaged one is whole (22. 12.: the knocks went into the model's shared body); one car of each kind of body
  const vsi = await page.evaluate(() => { const G = __garage.G, s0 = G.cur.spec, out = {}, pos = () => Array.from(G.cur.v.body.geometry.attributes.position.array);
    for (const id of ['levs', 'formula', 'kolibri', 'titan']) { const M = Core.MODELS.find(m => m.id === id), L = M.len / 2, W = M.wid / 2;
      const dirka = { k: 0.7, blato: 0.5, scr: 0.6, udarci: [{ lx: L * 0.8, lz: -W * 0.6, amt: 0.3 }, { lx: 0.1, lz: W, amt: 0.25 }], lost: [], luc: [1, 0, 0, 1], okna: [1, 0, 1, 0], wl: 0, roof: 0.3, dmg: 0.6, dz: [0.3, 0.3, 0.3, 0.3], cd: [0.3, 0.3, 0.3, 0.3] };
      const show = (skoda) => { G.show(Object.assign({}, s0, { M, deli: null, wreck: null, cond: { clean: 1, body: 1, engine: 1 }, skoda })); return pos(); }, raz = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 0.005) n++; return n; };
      const cel = show(null), sk = show({ dmg: 0.6, cona: { spredaj: 0.6 }, lost: [], kolesa: [0, 0, 0, 0], praske: 0.6, dirka }), v = G.cur.v, vid = v.lightBroken[0] && v.lightBroken[3] && [0, 2].every(g => v.winBroken[g] || !Core.panesOf(M).some(q => q.g === g)) /* (a group the model has no pane in: the ORKAN has no windscreen, K209) */ && v.dirtU.value === 0.7 && v.scrU.value === 0.6;
      out[id] = { udrto: raz(cel, sk), vid: !!vid, potem: raz(cel, show(null)) }; }
    return out; });
  // 4b. K219 (review B743): the vehicles with an empty list of panes really have no glass, counted on the built body (the renderer's glass triangles, not words in the source); a car with glass as the control
  const stek = await page.evaluate(() => { const G = __garage.G, s0 = G.cur.spec, out = {};
    for (const id of ['mravlja', 'srsen', 'hudournik', 'formula', 'kolibri']) { const M = Core.MODELS.find(m => m.id === id); G.show(Object.assign({}, s0, { M, deli: null, wreck: null, cond: { clean: 1, body: 1, engine: 1 }, skoda: null }));
      let tri = 0; [G.cur.v.body].forEach(o => { const g = o.isMesh && o.geometry, c = g && g.attributes.color && g.attributes.color.array; if (!c || g.index) return;
        const gl = (i) => (Math.abs(c[i] - 0.1) < 0.02 && Math.abs(c[i + 1] - 0.13) < 0.02 && Math.abs(c[i + 2] - 0.19) < 0.02) || (Math.abs(c[i] - 0.04) < 0.02 && Math.abs(c[i + 1] - 0.05) < 0.02 && Math.abs(c[i + 2] - 0.08) < 0.02);   // (render.js findGlass: the two glass colours)
        for (let o9 = 0; o9 + 8 < c.length; o9 += 9) if (gl(o9) && gl(o9 + 3) && gl(o9 + 6)) tri++; });
      out[id] = { tri, tris: (G.cur.v.glassTris || []).reduce((n, t) => n + t.length, 0), sipe: Core.panesOf(M).length }; }
    return out; });
  T.check('K219: an empty list of panes where the built body has no triangle in the glass colours (the kart and the two open cars; the ORKAN is not one of them: the glass of its mirrors, K209; the control has glass and panes)', ['mravlja', 'srsen', 'hudournik'].every(id => stek[id].tri === 0 && stek[id].sipe === 0) && stek.kolibri.tri > 0 && stek.kolibri.sipe > 0, JSON.stringify(stek));
  T.check('every kind of body: the damage shows, and the same model built whole after it is whole', Object.values(vsi).every(q => q.udrto > 50 && q.vid && q.potem === 0), JSON.stringify(vsi));
  // 4b. the cars without a kit: the race's panels and lenses (Render.garageState, buildParts) only while damaged; the state Popravi leaves (popravljeno: nothing, or dirt alone) draws the whole car's meshes again (24. 12.: the panels stayed on it); damaged again: back
  const plo = await page.evaluate(() => { const G = __garage.G, s0 = G.cur.spec, out = {}, GO = GarazaOsnova;
    for (const id of ['kaze', 'muscle', 'rally', 'ev', 'truck', 'levs', 'formula']) { const M = Core.MODELS.find(m => m.id === id), L = M.len / 2, W = M.wid / 2;
      G.show(Object.assign({}, s0, { M, deli: null, wreck: null, cond: { clean: 1, body: 1, engine: 1 }, skoda: null })); const c = G.cur, v = c.v;
      const vid = () => { const A = []; v.grp.traverse(o => { if (!o.isMesh) return; for (let p = o; p && p !== v.grp; p = p.parent) if (!p.visible) return; A.push(o.id); }); return A.sort((a, b) => a - b).join(); }, n = (q) => q.split(',').length;
      const sk = (k) => ({ dmg: 0.6, cona: { spredaj: 0.6 }, lost: ['pokrov-motorja'], kolesa: [0, 0, 0, 0], praske: 0.6, dirka: { k, blato: k / 2, scr: 0.6, udarci: [{ lx: L * 0.8, lz: -W * 0.6, amt: 0.3 }], lost: ['hood'], luc: [1, 0, 0, 1], okna: [1, 0, 0, 0], wl: 0, roof: 0, dmg: 0.6, dz: [0.3, 0.3, 0.3, 0.3], cd: [0.3, 0.3, 0.3, 0.3] } });
      const cel = vid(), nov = (s) => { GO.skoda(THREE, c, s); return vid(); }, d1 = nov(sk(0)), p1 = nov(GO.popravljeno(sk(0))), d2 = nov(sk(0.6)), p2 = nov(GO.popravljeno(sk(0.6)));
      out[id] = { cel: n(cel), skoda: [n(d1), n(d2)], popravljen: [n(p1), n(p2)], ok: p1 === cel && p2 === cel && d1 !== cel && n(d1) === n(d2) && (!!v.kit || !!v.fp || n(d1) > n(cel) + 5) }; }
    return out; });
  T.check('Popravi: no panel of the damage left on the car, the dirt kept or not; damaged again: they show', Object.values(plo).every(q => q.ok), JSON.stringify(plo));
  // 5. painted: the paint mends the body and washes it, so the race's exact state goes too (its save and the car shown; the #1766 paint did it for the wreck only)
  await page.goto(srv.base + '/garaza.html?car=jelen&prosto=1');
  await page.waitForFunction(() => window.__garage && Garage3D.ready && __garage.G.cur && __garage.G.cur.M.id === 'jelen', null, { timeout: 180000 });
  const bar = await page.evaluate(async () => { const g = __garage, c = g.S.cars.jelen; g.hold = true; g.advance(6); c.own = true; c.cond.body = 0.3; c.cond.clean = 0.3; delete c.wreck;
    const pos = () => Array.from(g.G.cur.v.body.geometry.attributes.position.array), raz = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 0.005) n++; return n; }, cel = pos();
    c.skoda = { dmg: 0.6, cona: { spredaj: 0.6 }, lost: [], kolesa: [0, 0, 0, 0], praske: 0.6, dirka: { k: 0.7, blato: 0.5, scr: 0.6, udarci: [{ lx: 1.6, lz: -0.5, amt: 0.35 }], lost: [], luc: [1, 0, 0, 0], okna: [1, 0, 0, 0], wl: 0, roof: 0, dmg: 0.6, dz: [0.4, 0.4, 0.4, 0.4], cd: [0.4, 0.4, 0.4, 0.4] } };
    window.GarazaOsnova.skoda(THREE, g.G.cur, c.skoda); const prej = raz(cel, pos()); const u0 = g.G.cur; g.doPaint(c.color === 1 ? 2 : 1);
    for (let i = 0; i < 240 && (g.G.busy || g.G.cur === u0); i++) { g.advance(0.5); await new Promise(r => setTimeout(r, 20)); }   // (the show to its end: the painted car takes the old one's place)
    const v = g.G.cur.v;
    return { avto: g.G.cur.M.id, nov: g.G.cur !== u0, prej, potem: raz(cel, pos()), shramba: !!c.skoda, spec: !!g.G.cur.spec.skoda, luc: (v.lightBroken || []).some(Boolean), prah: v.dirtU ? v.dirtU.value : 0 }; });
  T.check('painted: no dents, broken lamps nor dirt of the race left on the car or in its save', bar.avto === 'jelen' && bar.nov && bar.prej > 50 && bar.potem === 0 && !bar.shramba && !bar.spec && !bar.luc && bar.prah < 0.01, JSON.stringify(bar));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
