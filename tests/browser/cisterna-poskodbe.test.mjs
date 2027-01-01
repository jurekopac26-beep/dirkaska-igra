// The semi-trailers' damage (P7, 1. 1. 2027): TITAN CISTERNA and the ZRCALNI VLAK (two tanks) knocked in a race: the tank bent in as sheet,
// in one piece, its broken lamps out; the race left by the pause's menu: the dents kept with the car (skoda[id].dirka.udarciP); the menu's car,
// the car screen's turntable and the next race show the same tank; taken off again (the repair): a whole one. The career off and on
//   node tests/browser/cisterna-poskodbe.test.mjs
// @run 120 s
// @run with ^js\/(core|render|game|shramba)\.js$|^js\/cars\/(cisterna|zrcalni)\.js$|^js\/garaza-detajl\/osnova\.js$
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('cisterna-poskodbe');
const CASES = [{ id: 'cisterna', kar: false, n: 1 }, { id: 'zrcalni', kar: true, n: 2 }];
const srv = await serve();
const browser = await launch();

async function primer({ id, kar, n }) {
  const ime = `${id}, the career ${kar ? 'on' : 'off'}`;
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: id, carV: 3, color: 2, rivals: 0 }, { width: 640, height: 360 });
  if (kar) {
    await page.goto(srv.base + '/assets/tracks/' + PROGA + '.webp');   // (the store written where no game runs to write over it)
    await page.evaluate(id => { localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: true, money: 90000, cars: [id], upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: { 'k-start': 9 }, cilji: {}, prve: [], km: {}, sola: Array(12).fill(100), zac: 1 },
      garage: { car: id, cars: { [id]: { deli: {}, color: 2, stripe: true, cond: { clean: 1, body: 1, engine: 1 }, have: {}, num: 7 } } }, skoda: {} })); }, id);
    await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.S, null, { timeout: 120000 });
  }
  const start = async () => { if (!kar) return startTrack(page, PROGA);
    await page.evaluate(id => window.__game.karieraStart('k-start', 1, [id]), id); await page.waitForFunction(() => window.__game.race && window.__game.race.player && window.__game.race.player.tl, null, { timeout: 120000 }); await page.waitForTimeout(800); };
  await start();
  // the race: under way, a light touch and two hard knocks on each tank, drawn as in play
  const r = await page.evaluate(async () => { const g = window.__game; g.pause(); const P = g.race.player, v = Render.viewOf(P), raf = () => new Promise(r => requestAnimationFrame(r)), TT = [P.tl, P.tl.next].filter(Boolean);
    for (let k = 0; k < 6; k++) g.sim(1, true); await raf(); await raf();
    const pos = (m) => m.geometry.attributes.position.array, B = [v.tlB, v.tlB2], L = [v.tlL, v.tlL2], o = { mode: P.dmgMode, dmg0: P.dmg, cel: TT.map((_, i) => B[i].geometry.uuid), luc0: TT.map((_, i) => Array.isArray(L[i].material)) };
    for (const t of TT) { const l = t.m.len / 2, w = t.m.wid / 2; Core.applyDamage(t, 0.3, 1, w); Core.applyDamage(t, 0.25, -2, -w); Core.applyDamage(t, 0.3, -l, 0.6); }
    for (let i = 0; i < 12; i++) { g.sim(0.05, false); await raf(); }
    // (in one piece: the same corners in the same triangles, bent, none gone or NaN; the deepest of the way from the whole look's bounds)
    o.d = TT.map(t => (Core.tlDents(t) || []).length); o.nov = TT.map((_, i) => B[i].geometry.uuid !== o.cel[i]); o.nan = TT.map((_, i) => pos(B[i]).some(x => !Number.isFinite(x))); o.n = TT.map((_, i) => pos(B[i]).length);
    o.dmg = P.dmg; o.luc = TT.map((_, i) => v.tlDt && v.tlDt[i] && v.tlDt[i].out.filter(Boolean).length); window.__D = TT.map((_, i) => Array.from(pos(B[i]))); return o; });
  const vsi = (L, f) => L.length === n && L.every(f);
  T.check(`${ime}: the race: each tank dented (three knocks), drawn bent, whole numbers`, r.mode && vsi(r.d, x => x === 3) && vsi(r.nov, x => x) && vsi(r.nan, x => !x), JSON.stringify(r));
  T.check(`${ime}: the lamps at the knock out, the tractor itself as it was`, r.luc.some(x => x > 0) && r.dmg === r.dmg0, JSON.stringify([r.luc, r.dmg0, r.dmg]));
  // out by the pause's menu: kept
  await page.evaluate(() => window.__game.onAction('to-title')); await page.waitForTimeout(600);
  const sk = await page.evaluate(([id, kar]) => { const s = JSON.parse(localStorage.getItem(kar ? 'tdgp-career' : 'tdgp-prosto') || '{}'); return s.skoda && s.skoda[id] && s.skoda[id].dirka && s.skoda[id].dirka.udarciP || null; }, [id, kar]);
  T.check(`${ime}: the dents kept with the car`, !!sk && sk.length === 3 * n && sk.every(q => q.length === 4 && q[2] > 0 && q[3] < n), JSON.stringify(sk));
  // the menu's car (garageCar, garageQuiet, then garageTrailer: js/menu-car.js) and the turntable (setShowCar), against the race's tank; the repair; an older save
  const m = await page.evaluate(([id, kar]) => {
    const M = Core.MODELS.find(x => x.id === id), d = JSON.parse(localStorage.getItem(kar ? 'tdgp-career' : 'tdgp-prosto')).skoda[id].dirka, o = {};
    const tanks = (v) => [v.rigG, v.rigG.children[3]].filter(Boolean), pos = (G) => G.children[0].geometry.attributes.position.array, luc = (G) => Array.isArray(G.children[1].material);
    const raz = (a, b) => { if (a.length !== b.length) return -1; let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return +m.toFixed(4); };
    const W = Render.garageCar(M, 2, 0, true), g0 = (Render.garageTrailer(W, M), tanks(W).map(G => G.children[0].geometry));
    const V = Render.garageCar(M, 2, 0, true); Render.garageQuiet(V, d, { m: M, color: 2, num: 0, stripe: true }); Render.garageTrailer(V, M);
    o.meni = tanks(V).map((G, i) => raz(pos(G), window.__D[i])); o.luc = tanks(V).map(luc); o.cel = tanks(W).map((G, i) => raz(pos(G), window.__D[i]));
    Render.garageQuiet(V, null, { m: M }); o.popr = tanks(V).map((G, i) => G.children[0].geometry === g0[i] && !luc(G));
    Render.garageQuiet(V, d, { m: M, color: 2, num: 0, stripe: true }); o.spet = tanks(V).map((G, i) => raz(pos(G), window.__D[i]));
    const s = Object.assign({}, d); delete s.udarciP; Render.garageQuiet(V, null, { m: M }); Render.garageQuiet(V, s, { m: M, color: 2, num: 0, stripe: true }); o.star = tanks(V).map((G, i) => G.children[0].geometry === g0[i]);
    Render.setShowCar(M, 2, 0, undefined, d, true); o.krog = tanks(Render.setShowCar.car).map((G, i) => raz(pos(G), window.__D[i]));
    Render.garageFree(V); Render.garageFree(W); return o; }, [id, kar]);
  const isti = (x) => x >= 0 && x < 0.02;
  T.check(`${ime}: the menu's car and the turntable: the same tank as in the race, every vertex`, vsi(m.meni, isti) && vsi(m.krog, isti) && vsi(m.cel, x => !isti(x)) && m.luc.some(Boolean), JSON.stringify(m));
  T.check(`${ime}: repaired whole, dented again the same; an older save whole`, vsi(m.popr, x => x) && vsi(m.spet, isti) && vsi(m.star, x => x), JSON.stringify(m));
  // the next race: the tank as the last one left it; left with no knock: kept as it was
  await start();
  const q = await page.evaluate(async () => { const g = window.__game, P = g.race.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause(); await raf(); await raf(); g.sim(0.1, false); await raf(); const v = Render.viewOf(P);
    return { d: [P.tl, P.tl.next].filter(Boolean).map(t => (Core.tlDents(t) || []).length), dt: !!(v.tlDt && v.tlDt[0] && v.tlDt[0].geo) }; });
  T.check(`${ime}: the next race starts with the same tank`, vsi(q.d, x => x === 3) && q.dt, JSON.stringify(q));
  T.check(`${ime}: no page errors`, errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.close();
}
try { for (const c of CASES) { try { await primer(c); } catch (e) { T.check(`${c.id}: the case ran`, false, String(e && e.message || e).slice(0, 400)); } } }
finally { await browser.close(); srv.close && srv.close(); }
process.exit(T.done() ? 1 : 0);
