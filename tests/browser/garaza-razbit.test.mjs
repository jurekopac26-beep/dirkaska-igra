// The garage's car is wrecked as in the race, not only with cracks drawn on it (P1, 1. 1. 2027): after a hard head-on knock (and one from behind)
// the car in the garage is compared with the race's own view, whichever way the race was left:
//  1. rally (a body without a kit; the shop's wing, bonnet and camouflage), the career off, out by the pause's menu: the record is kept, the shop's
//     parts are in the body and dented with it, no crack drawn; the doors and their windows opened and shut leave the dents; Popravi: a whole car
//  2. levs (a kit), the career on, wrecked (KONEC IGRE: a wheel off, burnt): as it burnt, the soot too, the glass out in holes as in the race, no crack drawn
//  3. truck, the career on, Ponovi from the pause: the same
//   node tests/browser/garaza-razbit.test.mjs
// @run 200 s
// @run with ^js\/garaza-detajl\/osnova\.js$|^js\/(garage|garage3d|garage-odpiranje|garage-odpiranje-stare|game|shramba)\.js$|^garaza\.html$
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('garaza-razbit');
const DELI = { krilo: 2, nalepke: 14, hauba: 2 }, VEL = { width: 640, height: 360 };
const CASES = [{ id: 'rally', izhod: 'pavza', kar: false }, { id: 'levs', izhod: 'razbitje', kar: true }, { id: 'truck', izhod: 'ponovi', kar: true }];
// the car as drawn: the body's vertices at rest (Render.kitMir), its stock wheels' ranges (W: turned with the steering, hidden in both), lamps, glass, wheels, parts hidden, roof, dirt, soot
const VI = `(v) => { Render.kitMir(v, true); const a = Array.from(v.body.geometry.attributes.position.array); Render.kitMir(v, false);
  return { a, W: (v.body.geometry.userData.wr || []).map(q => [q.a, q.b]), luc: Array.from(v.lightBroken || []), okna: Array.from(v.winBroken || []), kolesa: Array.from(v.wheelOff || []), roof: v.roofStep,
    sipe: v.xtP ? Object.keys(v.xtP).filter(k => v.xtP[k].st > 0 && !v.xtP[k].gone).sort().map(k => [k, +v.xtP[k].st.toFixed(2), v.xtP[k].on | 0]) : [], risane: (v.crack || []).some(q => q && q.visible), luknje: v.xtO && v.xtO.mesh.parent ? Object.values(v.xtP).reduce((n, P) => n + (P.on && !P.gone ? P.tris.length + P.fr.length : 0), 0) : 0, notranjost: !!(v.kit && v.kit.xGlass),
    deli: v.parts ? Object.keys(v.parts).filter(k => v.parts[k] && v.parts[k].visible === false).sort() : [], k: v.dirtU ? v.dirtU.value : 0, char: v.charU ? +v.charU.value.w.toFixed(2) : 0 }; }`;
const razlika = (A, B) => { if (A.a.length !== B.a.length) return { n: -1, dolzini: [A.a.length, B.a.length] }; const W = A.W.concat(B.W); let n = 0, mx = 0;
  for (let i = 0; i < A.a.length; i++) { const j = i / 3; if (W.some(([a, b]) => j >= a && j < b)) continue; const d = Math.abs(A.a[i] - B.a[i]); if (d > mx) mx = d; if (d > 0.02) n++; } return { n, mx: +mx.toFixed(3) }; };
const srv = await serve();
const browser = await launch();

async function primer({ id, izhod, kar }) {
  const ime = `${id}, ${izhod}, the career ${kar ? 'on' : 'off'}`;
  // (realizem=0: without the reflectors and the plate only the game adds (js/avti-realizem.js); alone: no rival knocks the car)
  const { page, errors } = await openGame(browser, srv.base + '/index.html?realizem=0', { carId: id, carV: 3, color: 2, rivals: 0 }, VEL);
  const have = {}; for (const k in DELI) have[k] = [DELI[k]];
  const K = { v: 1, on: kar, money: 90000, cars: [id], upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: { 'k-start': 9 }, cilji: {}, prve: [], km: {}, sola: Array(12).fill(100), zac: 1 },   // (the start cup open: its stars)
    garage: { car: id, cars: { [id]: { deli: DELI, color: 2, stripe: true, cond: { clean: 1, body: 1, engine: 1 }, have, num: 7 } } }, skoda: {} };
  await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp');   // (the store written where no game runs to write over it)
  await page.evaluate(([K, kar, id]) => { localStorage.setItem(kar ? 'tdgp-career' : 'tdgp-prosto', JSON.stringify(K)); localStorage.removeItem('tdgp-skoda'); localStorage.removeItem('tdgp-champ');
    localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: id, lang: 'sl', sound: false, demo: false, flag: '', guide: 1 })); }, [K, kar, id]);
  await page.goto(srv.base + '/index.html?realizem=0'); await page.waitForFunction(() => window.__game && window.__game.S, null, { timeout: 120000 });
  if (kar) { await page.evaluate(id => window.__game.karieraStart('k-start', 1, [id]), id); await page.waitForFunction(() => window.__game.race && window.__game.race.player, null, { timeout: 120000 }); await page.waitForTimeout(1000); }
  else await startTrack(page, PROGA);
  // the race: under way, then hard knocks on the nose and one on the tail (the core's own), drawn as in play; a wreck: knocks on until KONEC IGRE
  const r = await page.evaluate(async (izhod) => { const g = window.__game; g.pause(); const P = g.race.player, raf = () => new Promise(r => requestAnimationFrame(r));
    for (let k = 0; k < 12; k++) { g.sim(1, true); if (P.stuckT > 3 || P.wrongT > 3) g.race.rescue(P); } await raf();
    Core.applyDamage(P, 0.22, -P.m.len * 0.5, 0.2); g.sim(0.05, false); await raf();
    for (let i = 0; i < 6 && P.dmg < 0.5; i++) { Core.applyDamage(P, 0.3, P.m.len * 0.5, (i % 3 - 1) * 0.3); g.sim(0.05, false); await raf(); }
    if (izhod === 'razbitje') for (let i = 0; i < 20 && g.screen !== 'over'; i++) { P.dmg = Math.max(P.dmg, 0.79); Core.applyDamage(P, 0.03, P.m.len * 0.5, 0); g.sim(0.1, true); await raf(); }
    await raf(); await raf(); return { dmg: P.dmg, n: Render.stanjeOf(P).udarci.length, screen: g.screen }; }, izhod);
  await page.waitForTimeout(izhod === 'razbitje' ? 1200 : 300);
  T.check(`${ime}: a hard crash in the race`, r.dmg > 0.4 && r.n > 1 && (izhod !== 'razbitje' || r.screen === 'over'), JSON.stringify(r));
  // (the car stands as it is compared: no frame between its look and the way out, KONEC IGRE still burns)
  const D = await page.evaluate(([VI, akcija]) => { const g = window.__game, o = eval(VI)(Render.viewOf(g.race.player)); g.onAction(akcija); return o; }, [VI, izhod === 'ponovi' ? 'restart' : 'to-title']);
  await page.waitForTimeout(800);
  const sk = await page.evaluate(([id, kar]) => { const k = JSON.parse(localStorage.getItem(kar ? 'tdgp-career' : 'tdgp-prosto') || '{}'), s = k.skoda && k.skoda[id], c = k.garage && k.garage.cars[id]; return { dmg: s && s.dmg, dirka: !!(s && s.dirka), body: c && c.cond && c.cond.body }; }, [id, kar]);
  T.check(`${ime}: the car's exact state kept, its bodywork worn`, sk.dirka && sk.dmg > 0.4 && sk.body < 0.7, JSON.stringify(sk));
  // Ponovi: the run again with the car as before the one left; its own knock left the same way: that one alone kept, not both runs'. Then the
  // run left is put back for the garage below
  if (izhod === 'ponovi') {
    const po = await page.evaluate(async (id) => { const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), K = () => JSON.parse(localStorage.getItem('tdgp-career')), prej = localStorage.getItem('tdgp-career');
      g.pause(); let P = g.race.player; const o = { dmg: P.dmg, dents: P.dents.length, wl: P.wreck ? P.wreck.nL | 0 : 0, prvi: K().skoda[id].dirka.udarci.length };
      await raf(); Core.applyDamage(P, 0.25, P.m.len * 0.5, 0); g.sim(0.05, false); await raf(); await raf(); o.n = Render.stanjeOf(P).udarci.length;
      g.onAction('restart'); await raf(); const s = K().skoda[id]; o.drugi = s.dirka.udarci.length; o.dmg2 = s.dmg; P = g.race.player; o.spet = P.dents.length; return { o, prej }; }, id);
    const q = po.o; T.check(`${ime}: the new run starts with a whole car, its own damage alone kept`, q.dmg < 0.02 && !q.dents && !q.wl && q.prvi > 1 && q.n >= 1 && q.drugi === q.n && q.dmg2 < 0.4 && !q.spet, JSON.stringify(q));
    await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp'); await page.evaluate(k => localStorage.setItem('tdgp-career', k), po.prej);
  }
  // the garage
  await page.goto(srv.base + '/garaza.html?car=' + id + (kar ? '' : '&prosto=1'));
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.waitForFunction(() => { const c = __garage.G.cur; return c && c.gd && c.gd.stanje; }, null, { timeout: 30000 }).catch(() => {});
  const vidi = () => page.evaluate(VI => { const c = __garage.G.cur; return Object.assign(eval(VI)(c.v), { st: c.gd && c.gd.stanje, kit: !!c.v.kit, d: c.spec.deli }); }, VI);
  const G = await vidi(), q = razlika(D, G), enak = (k) => JSON.stringify(D[k]) === JSON.stringify(G[k]);
  T.check(`${ime}: the garage's body dented as in the race, every vertex`, q.n === 0, JSON.stringify(q));
  // (burnt: the race's fire puts every lamp out by itself, the garage has them broken: the same look; the record has the soot of the fire burnt out, the race's view a moment after the wreck less)
  T.check(`${ime}: the same glass, wheels, parts, roof, soot and lamps`, ['okna', 'kolesa', 'deli', 'roof'].every(enak) && (Math.abs(D.char - G.char) < 0.1 || izhod === 'razbitje' && G.char > D.char) && (izhod === 'razbitje' || enak('luc')), JSON.stringify(['okna', 'kolesa', 'deli', 'roof', 'char', 'luc'].map(k => [k, D[k], G[k]])));
  // (a kit car's glass: the same panes out (but one gone with its boot lid, lost: nothing of it on the car), each as much, as holes with shards and not a painted pane; the inside drawn behind them)
  if (id === 'levs') {
    T.check(`${ime}: the broken panes are holes as in the race, the same ones`, D.sipe.length > 0 && enak('sipe') && G.luknje === D.luknje && G.luknje > 0 && !G.risane && G.notranjost, JSON.stringify(['sipe', 'risane', 'luknje', 'notranjost'].map(k => [k, D[k], G[k]])));
    const o = await page.evaluate(() => { const c = __garage.G.cur, s = c.spec.skoda, a = c.v.body.geometry.attributes.color.array, rez = () => { let n = 0; for (let i = 0; i < a.length; i += 3) if (a[i] < 0) n++; return n; },
      st = () => ({ rez: rez(), luknje: c.v.xtO && c.v.xtO.mesh.parent ? c.v.xtO.g.drawRange.count : 0, sipe: c.v.xtP ? Object.keys(c.v.xtP).filter(k => c.v.xtP[k].st > 0).length : 0, r: c.v.body.geometry.drawRange.count, okna: (c.v.winBroken || []).filter(Boolean).length });
      const o = { prej: st() }; GarazaOsnova.skoda(THREE, c, null); o.cel = st(); GarazaOsnova.skoda(THREE, c, s); o.spet = st();
      const star = JSON.parse(JSON.stringify(s)); delete star.dirka.sipe; GarazaOsnova.skoda(THREE, c, star); o.star = st();   // (a save from before sipe: by the four groups)
      const ena = JSON.parse(JSON.stringify(s)), L = Core.panesOf(c.M), q = L.find(p => L.filter(z => z.g === p.g).length > 1) || L[0]; ena.dirka.sipe = [q.id]; ena.dirka.okna = [0, 1, 2, 3].map(g => g === q.g ? 1 : 0); GarazaOsnova.skoda(THREE, c, ena); o.ena = st(); o.id = q.id; GarazaOsnova.skoda(THREE, c, s); return o; });
    // (a door with its pane out opened and shut: the pane's rim goes with it, the holes as they were)
    const vr = await page.evaluate(() => { const g = __garage, c = g.G.cur, V = c.v; g.closeMenu(); g.hold = true; g.advance(1); const P = V.xtP.DL || V.xtP.DR, i = P.tris[0] * 9, p = V.body.geometry.attributes.position.array, m = V.xtO.mesh.geometry.attributes.position.array, a = V.body.geometry.attributes.color.array, rez = () => { let n = 0; for (let i = 0; i < a.length; i += 3) if (a[i] < 0) n++; return n; };
      const o = { x0: p[i], z0: p[i + 2], rez0: rez() }, n = V.xtP.DL ? 'doorL' : 'doorR'; o.odp = Garage3D.openPart(n); g.advance(3); o.pot = Math.hypot(p[i] - o.x0, p[i + 2] - o.z0); o.skupaj = m === p; o.w = Garage3D.win(n); g.advance(2.5); if (o.w) { Garage3D.win(n); g.advance(2.5); } Garage3D.openPart(null); g.advance(3); o.nazaj = Math.hypot(p[i] - o.x0, p[i + 2] - o.z0); o.rez = rez(); o.r = V.body.geometry.drawRange.count; return o; });
    T.check(`${ime}: a door with its pane out opened and shut`, vr.skupaj && vr.rez === vr.rez0 && vr.nazaj < 0.001 && (!vr.odp || vr.pot > 0.05) && vr.r === o.prej.r, JSON.stringify(vr));
    T.check(`${ime}: Popravi takes the holes away, laid again the same; an older save too; one pane alone`, o.prej.rez > 0 && !o.cel.rez && !o.cel.luknje && !o.cel.sipe && !o.cel.okna && JSON.stringify(o.spet) === JSON.stringify(o.prej) && o.star.luknje > 0 && o.ena.sipe === 1, JSON.stringify(o));
  }
  T.check(`${ime}: no crack drawn over the exact state`, !!G.st && G.st.razpoke === 0 && G.st.udarci > 1, JSON.stringify(G.st));
  T.check(`${ime}: the shop's parts still on its list`, !!G.d && G.d.krilo === 2, JSON.stringify(G.d));
  if (izhod === 'razbitje') T.check(`${ime}: burnt, the soot on it`, G.char > 0.5, String(G.char));
  if (id === 'rally') {
    // the doors and their windows opened and shut: the dents as they were
    const od = await page.evaluate(() => { const g = __garage; g.closeMenu(); g.hold = true; g.advance(1); const o = { dL: Garage3D.openPart('doorL'), dR: Garage3D.openPart('doorR') }; g.advance(3); o.wL = Garage3D.win('doorL'); o.wR = Garage3D.win('doorR'); g.advance(2.5); o.odprto = Object.assign({}, Garage3D.openAll);
      if (o.wL) Garage3D.win('doorL'); if (o.wR) Garage3D.win('doorR'); g.advance(2.5); Garage3D.openPart(null); g.advance(3); o.po = Object.keys(Garage3D.openAll).length; return o; });
    const z = razlika(D, await vidi());
    T.check(`${ime}: the doors opened and shut, the dents stay`, (od.dL || od.dR) && od.po === 0 && z.n === 0, JSON.stringify([od, z]));
    // the repair with a door open, then shut: a whole car, as one built new
    const pop = await page.evaluate(async () => { const g = __garage; Garage3D.openPart('doorR'); g.advance(3); document.getElementById('g-popravi').click();
      for (let i = 0; i < 200 && !GarazaOsnova.prazen(g.G.cur.spec.skoda); i++) { g.advance(0.5); await new Promise(r => setTimeout(r, 20)); }
      g.advance(3); Garage3D.openPart(null); g.advance(3);
      const c = g.G.cur, s = c.spec, N = Render.garageCar(s.M, s.color, s.num || 0, s.stripe, s.deli, 2), a = c.v.body.geometry.attributes.position.array, b = N.body.geometry.attributes.position.array; let n = a.length === b.length ? 0 : -1;
      if (!n) for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 0.005) n++;
      return { n, dolzini: [a.length, b.length], prazen: GarazaOsnova.prazen(s.skoda), stanje: c.gd && c.gd.stanje, luc: c.v.lightBroken, okna: c.v.winBroken }; });
    T.check(`${ime}: Popravi: a whole car`, pop.n === 0 && pop.prazen && !(pop.luc || []).some(Boolean) && !(pop.okna || []).some(Boolean), JSON.stringify(pop));
    // a side knock with the glass whole, laid on with a door and its window open: both shut, the same dents as laid on a shut car, the window's too
    const ok = await page.evaluate(() => { const g = __garage, c = g.G.cur, L = c.M.len / 2, W = c.M.wid / 2, pos = () => Array.from(c.v.body.geometry.attributes.position.array), raz = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 0.005) n++; return n; };
      const sk = () => ({ dmg: 0.4, cona: { levo: 0.4 }, lost: [], kolesa: [0, 0, 0, 0], praske: 0.3, dirka: { k: 0, blato: 0, scr: 0.3, udarci: [{ lx: 0.1, lz: -W, amt: 0.3 }, { lx: -L * 0.1, lz: W, amt: 0.3 }], lost: [], luc: [0, 0, 0, 0], okna: [0, 0, 0, 0], wl: 0, roof: 0, dmg: 0.4, dz: [0, 0, 0.4, 0.4], cd: [0.4, 0.4, 0.4, 0.4] } });
      const cel = pos(); GarazaOsnova.skoda(THREE, c, sk()); const zaprt = pos(); GarazaOsnova.skoda(THREE, c, null); const spet = raz(cel, pos()), o = { udrto: raz(cel, zaprt), spet };
      for (const n of ['doorL', 'doorR']) { Garage3D.openPart(n); g.advance(3); o[n] = Garage3D.win(n); g.advance(2.5); } GarazaOsnova.skoda(THREE, c, sk()); o.odprto = Object.keys(Garage3D.openAll).length;
      for (const n of ['doorL', 'doorR']) Garage3D.win(n); g.advance(2.5); Garage3D.openPart(null); g.advance(3); o.n = raz(zaprt, pos()); GarazaOsnova.skoda(THREE, c, null); o.cel = raz(cel, pos()); return o; });
    T.check(`${ime}: a side knock laid on with the doors and the windows open: shut, the same dents; taken off: whole`, ok.udrto > 50 && ok.spet === 0 && ok.doorL && ok.doorR && ok.odprto === 2 && ok.n === 0 && ok.cel === 0, JSON.stringify(ok));
  }
  T.check(`${ime}: no page errors`, errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.context().close();
}
try {
  for (const c of CASES) if (!process.env.AVTO || process.env.AVTO === c.id) await primer(c);   // (AVTO=rally: that one alone)
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
