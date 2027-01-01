// The side doors of a car with four of them, a pair at a time (P2l, 1. 1. 2027), on every vehicle that has them: a tap on a front door outlines
// the front pair alone and opens »Sprednja vrata«, one on a rear door the rear pair alone and »Zadnja vrata«, each with its own 16 choices
// (as it came + 16); the door tapped opens as before. A pair bought is fitted to that pair alone; what is paid for counts for both; the
// factory's can be put back on one of them; it is still so after the page is opened again. A car with two doors has one choice, as it had.
// In two parts, side by side: garaza-klik-vrata, garaza-klik-vrata-2.
//   node tests/browser/garaza-klik-vrata.test.mjs
import { checker } from './lib.mjs';
import { odpri } from './garaza-klik-pomoc.mjs';
// (DEL: 1, 2)
export async function vrata(DEL) {
const T = checker(DEL === 1 ? 'garaza-klik-vrata' : 'garaza-klik-vrata-2'), J = JSON.stringify, H = await odpri(), { page } = H;
const CARS = ['zlatica', 'mrmot', 'skobec', 'superkombi', 'merjasec', 'kozorog', 'predsednik', 'medved', 'los4x4', 'vran', 'tur', 'mrozdirka', 'nosorogmt'], MOJI = CARS.filter((_, i) => i % 2 === DEL - 1);
const four = await page.evaluate(() => Core.MODELS.filter(m => GarageKlik.P.dvojna(m.id)).map(m => m.id));
T.check('the vehicles with a front and a rear pair', [...four].sort().join() === [...CARS].sort().join(), J(four));
const span = (M) => [Math.min(...M.map(m => m.lo[0])), Math.max(...M.map(m => m.hi[0]))];
for (const id of MOJI) {
  await page.evaluate((id) => __take(id), id); const P = await page.evaluate(() => __points()), got = {};
  for (const el of ['vrata', 'vrata2']) { const at = P[el] && await page.evaluate(([el, p]) => __near(el, p), [el, P[el]]); if (!at) { got[el] = null; continue; } await page.touchscreen.tap(at[0], at[1]);
    got[el] = await page.evaluate(async () => { const g = document.querySelector('.gk-glava'), M = __marked(), on = g.querySelector('.on'); await __until(() => !Garage3D.moving, 20); return { el: GarageKlik.M.st.el, name: on && on.textContent, n: GarageKlik.P.options(GarageKlik.M.st.el).length, M, open: Object.keys(Garage3D.cur.doors || {}).length, wide: g.scrollWidth > g.clientWidth + 1 }; });
    await page.evaluate(() => __shut()); }
  const a = got.vrata, b = got.vrata2, sa = a && a.M.length && span(a.M), sb = b && b.M.length && span(b.M);
  T.check(`${id}: a front door opens the front pair's choices, a rear one the rear pair's`, a && b && a.el === 'vrata' && a.name === 'Sprednja vrata' && b.el === 'vrata2' && b.name === 'Zadnja vrata' && a.n === 16 && b.n === 16 && !a.wide && !b.wide, J([a && [a.el, a.name, a.n], b && [b.el, b.name, b.n]]));
  // (both sides of the car, and the two marks one behind the other, not over each other: the shut lines lean, so a little of both may lie side by side)
  const two = (M) => Math.min(...M.map(m => m.lo[2])) < -0.5 && Math.max(...M.map(m => m.hi[2])) > 0.5;
  T.check(`${id}: each is outlined alone, left and right`, sa && sb && two(a.M) && two(b.M) && sa[1] > sb[1] && sa[0] > sb[0] && sb[1] - sa[0] < 0.45 * Math.min(sa[1] - sa[0], sb[1] - sb[0]), J({ sa, sb }));
  const R = await page.evaluate(async () => { const G = Garage3D, p = GarageKlik.P, W = __garage, c = W.S.cars[W.S.car], r = []; c.own = true; W.S.money = 1e6;
    const buy = async (e, k) => { const m = W.S.money, ok = p.buy(e, k); await __adv(0.5); G.skip(); await __until(() => !G.busy, 300); const d = G.cur.spec.deli || {}; r.push([ok, p.has('vrata'), p.has('vrata2'), d.vrata === undefined ? '-' : d.vrata, d.vrata2 === undefined ? '-' : d.vrata2, m - W.S.money > 0 ? 'paid' : 'free'].join(' ')); };
    await buy('vrata2', 6); await buy('vrata', 9); const lit = {}; for (const e of ['vrata', 'vrata2']) { p.mark(e, true); lit[e] = __marked().map(m => [m.lo[0], m.hi[0]]); } p.mark(null);
    await buy('vrata2', 0); await buy('vrata2', 9); await buy('vrata', 0); await buy('vrata2', 0); await buy('vrata', 6); await buy('vrata2', 9); return { r, lit, have: c.have.vrata }; });
  T.check(`${id}: a pair is bought and changed alone, and what is paid for counts for both`, J(R.r) === J(['true 0 6 - 6 paid', 'true 9 6 9 6 paid', 'true 9 0 9 0 free', 'true 9 9 9 - free', 'true 0 9 - 9 free', 'true 0 0 - - free', 'true 6 0 6 0 free', 'true 6 9 6 9 free']) && J(R.have) === '[6,9]', J(R.r));
  const s = (L) => L.length ? [Math.min(...L.map(q => q[0])), Math.max(...L.map(q => q[1]))] : null, fa = s(R.lit.vrata), fb = s(R.lit.vrata2);
  T.check(`${id}: the doors out of the shop are outlined a pair at a time too`, fa && fb && sa && sb && fa[0] > sb[0] + 0.1 && fb[1] < sa[1] - 0.1 && fb[1] - fa[0] < 0.45 * Math.min(fa[1] - fa[0], fb[1] - fb[0]), J({ fa, fb }));
}
await H.nalozi();
const kept = await page.evaluate((C) => C.map(id => { const c = __garage.S.cars[id]; return J2(c.parts.vrata) + J2(c.parts.vrata2); function J2(x) { return JSON.stringify(x); } }), MOJI);
T.check('the page opened again: both pairs are as they were left', kept.every(k => k === '[1,1][2,0]'), J(kept));
// A car with two side doors: one choice, no switch.
await page.evaluate(() => __take('kuna')); const k = await page.evaluate(() => { const P = __points(); return { el: Object.keys(P).filter(e => /vrata/.test(e)), ime: GarageKlik.P.ime('vrata'), moji: GarageKlik.M.moji().flatMap(g => g[2]).filter(e => /vrata/.test(e)) }; });
T.check('two doors: one choice, »Vrata«', J(k) === J({ el: ['vrata'], ime: 'Vrata', moji: ['vrata'] }), J(k));
T.check('no errors on the page', !H.errors.length, J(H.errors));
await H.close(); T.done();
}
