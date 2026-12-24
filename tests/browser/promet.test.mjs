// Promet JA (docs/promet-juzna-amerika.md): the traffic-only vehicles of South America's tracks (js/promet/*.js, Core.PROMET) drawn: near
// as their kit body's shell (instanced, colour-coded paint), far as boxes of their size; none of the old traffic cars on such a track; one
// hit, a full view of its Car (dents, parts off, a wheel off) in place of its instance; within the draw calls' and vertices' limits; no errors.
// A pile-up of twelve: the nearest four full views, the others crushed shells, their pieces two instanced meshes, no shader compiled at the hit.
// None of them loaded at the start, only before the race on Caracoles (docs/promet-regije.md).
// Pictures: PROMET_SLIKE=dir saves the chase view before and after the hit (docs/vprasanja.md).
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('promet JA');
const srv = await serve();
const browser = await launch();
const shots = process.env.PROMET_SLIKE || '';
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 });
  // the regions' vehicles not loaded at the start, only before a race on a track of their region (docs/promet-regije.md)
  const pmLoaded = () => page.evaluate(() => ({ n: Core.PROMET.length, js: document.querySelectorAll('script[src*="js/promet/"]').length }));
  const s0 = await pmLoaded();
  T.check('no region\'s traffic vehicles loaded at the start', s0.n === 0 && s0.js === 0, JSON.stringify(s0));
  await page.evaluate(() => { window.__links = 0; for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (C) { const f = C.prototype.linkProgram; C.prototype.linkProgram = function (p) { window.__links++; return f.call(this, p); }; } });
  await startTrack(page, 'caracoles', 'traffic');
  const s1 = await pmLoaded();
  T.check('Južna Amerika\'s loaded before the race on Caracoles', s1.n >= 12 && s1.js >= 12, JSON.stringify(s1));
  await simulate(page, 2);
  // on until one of them is near the player's car (the oncoming traffic)
  for (let k = 0; k < 40 && !(await page.evaluate(() => { const g = window.__game, P = g.race.player; return g.race.tf.veh.some(v => v.pm && !v.off && Math.hypot(v.x - P.x, v.z - P.z) < 60); })); k++) await simulate(page, 1);
  // (the traffic of a race is by lot, and so is where it is after these 42 s: in 1 run of 18 none came within 60 m of the car (the
  // nearest 407 m off; on GitHub 348 m, 24. 12.), and that far none is drawn and a hit one is no full view. Then the nearest one is set
  // on the road 40 m ahead of the car (on the traffic's stretch of it), as the twelve below are set round it)
  const set = await page.evaluate(() => { const g = window.__game, r = g.race, P = r.player, tf = r.tf, T = r.track, d = v => Math.hypot(v.x - P.x, v.z - P.z);
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => d(a) - d(b))[0]; if (!v || d(v) < 60) return 0;
    const d0 = Math.round(d(v)); v.s = Math.min(tf.s1 - 20, Math.max(tf.s0 + 20, P.q.i * T.ds + 40)); tf._pose(v, 0); return d0; });   // (s0, s1: the stretch the traffic uses, off it a vehicle is put back at once)
  if (set) { console.log('      (none within 60 m: the nearest, ' + set + ' m off, set 40 m ahead)'); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); }
  const st = () => page.evaluate(() => { const g = window.__game, tf = g.race.tf, pm = new Set(tf.pm), I = Render.roadInfo().pm;
    return Object.assign({ veh: tf.veh.length, pmOnly: tf.veh.filter(v => v.kind === 0).every(v => pm.has(v.pm)) }, I); });
  const a = await st();
  T.check('the traffic on Caracoles is the traffic-only vehicles, drawn (near or far), none of the old cars', a.pmOnly && a.near + a.far > 0 && a.old === 0, JSON.stringify(a));
  if (shots) await page.screenshot({ path: shots + '/promet-cel.png' });
  const links = () => page.evaluate(() => window.__links), l0 = await links();
  // the nearest one hit hard, until a wheel is off
  const hit = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player;
    const v = tf.veh.filter(v => v.pm && !v.off).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    for (let k = 0; k < 60 && !v.wreck; k++) { tf._dent(v, 30, v.x + Math.cos(v.h) * 1.2 - Math.sin(v.h) * 0.8, v.z + Math.sin(v.h) * 1.2 + Math.cos(v.h) * 0.8); tf._pmSync(v); }
    const c = v.car; return { car: !!c, wreck: v.wreck, d: Math.round(Math.hypot(v.x - P.x, v.z - P.z)), at: c ? Math.round(Math.hypot(c.px - v.x, c.pz - v.z) * 10) / 10 : -1 }; });
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const b = await st();
  T.check('a hit vehicle is a full view of its Car, a wreck with a wheel off', hit.car && hit.wreck === 1 && b.views >= 1, JSON.stringify([hit, b]));
  T.check('its Car drawn where the vehicle is (its previous place there too, not the origin)', hit.at >= 0 && hit.at < 1, JSON.stringify(hit));
  if (shots) await page.screenshot({ path: shots + '/promet-poskodovan.png' });
  // the fire of a total wreck of the traffic: never while it slides, once it has slid to a stop; one not wrecked that stands: none
  const fire = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none';
    const v = tf.pmCars.find(v => v.wreck), c = v.car, n0 = v.st, see = () => { for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, 'chase', {}); return Render.burning(c); };
    for (let k = 0; k < 60 && c.dmg < 1; k++) tf._dent(v, 30, v.x + Math.cos(v.h) * v.len / 2, v.z + Math.sin(v.h) * v.len / 2);
    v.st = 1; v.vx = Math.cos(v.h) * 8; v.vz = Math.sin(v.h) * 8; tf._pmSync(v); const slides = see();
    let k = 0; for (; k < 600 && v.st === 1; k++) { tf._loose(v, 1 / 60); tf._pmSync(v); }
    const w = v.wreck; v.wreck = 0; const whole = see(); v.wreck = w; const stands = see();
    return { dmg: c.dmg, n0, st: v.st, k, slides, whole, stands }; });
  if (shots) await page.screenshot({ path: shots + '/promet-ogenj.png' });
  T.check('a total wreck of the traffic: no fire while it slides, on fire once it stands', fire.dmg >= 0.99 && fire.st === 2 && !fire.slides && !fire.whole && fire.stands, JSON.stringify(fire));
  // twelve of them put round the player's car, all hit in the front at 50 km/h of closing speed in one step (mo: the mass of the car that hit)
  const many = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, T = g.race.track, s0 = P.q.i * T.ds; g.pause(); const e = document.querySelector('.screen.show'); if (e) e.style.display = 'none'; let a = 10, b = 14;
    const L = tf.veh.filter(v => v.pm && !v.off && !v.dmg && v.kind === 0).slice(0, 12);
    for (const v of L) { const o = v.dir > 0 ? a : b; v.s = (s0 + o + v.len / 2 + T.len) % T.len; v.v = 0; tf._pose(v, 0); if (v.dir > 0) a += v.len + 2.5; else b += v.len + 2.5; }
    const D = g.race.debris, d0 = D.length;
    for (const v of L) { tf._dent(v, 50 / 3.6, v.x + Math.cos(v.h) * v.len / 2, v.z + Math.sin(v.h) * v.len / 2, 1300); if (v.car) tf._pmSync(v); }
    for (let i = 0; i < 14; i++) Render.frame(1 / 60, 1, P, 'chase', {});
    const V = L.filter(v => v.car).map(v => Render.viewOf(v.car)).filter(Boolean);
    return { n: L.length, hurt: L.filter(v => v.dmg > 0.1 && v.dz[0] > v.dz[1]).length, pieces: D.length - d0, V: V.length, numbers: V.filter(w => w.dec && w.dec.visible).length }; });
  const c = await st();
  if (shots) await page.screenshot({ path: shots + '/promet-mnozica.png' });
  // a van, a bus and a semi (no models of their own) hit head-on at 100 km/h of closing speed: their shells' faces stove in, the parts that
  // came off not drawn on them any more (aDim's mask) but lying on the road; before the hit all of them on the plain shells (the twelve
  // whole again first: they hold all the places for a full Car, PM.FULL)
  const big = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, T = g.race.track, s0 = P.q.i * T.ds, D = g.race.debris, mask = (o) => o.lost.filter(x => x > 0).length;
    const L = [1, 2, 5].map(p => tf.veh.find(v => !v.off && !v.dmg && !v.pm && (v.p || 0) === p && v.kind === (p === 5 ? 2 : p))).filter(Boolean); let a = 12;
    for (const v of tf.pmCars.slice()) tf._whole(v);
    for (const v of L) { v.s = (s0 + a + v.len / 2 + T.len) % T.len; v.v = 0; tf._pose(v, 0); a += v.len + 3; }
    const show = () => { for (let i = 0; i < 4; i++) Render.frame(1 / 60, 1, P, 'chase', {}); return Render.roadInfo().sh; };
    const A = show(); for (const v of L) { tf._dent(v, 100 / 3.6, v.x + Math.cos(v.h) * v.len / 2, v.z + Math.sin(v.h) * v.len / 2, 1300); if (v.car) tf._pmSync(v); }
    const B = show(), k = ['van', 'bus', 'truck'];
    return { kinds: L.map(v => v.p), parts: k.map(n => B[n].parts), drawn: k.map(n => B[n].n), before: k.map(n => A[n].n), lost: k.map(n => mask(B[n])), deep: k.map(n => +B[n].deep.toFixed(2)), off: L.map(v => v.car ? Object.values(v.car.lost).filter(Boolean).length : 0), pieces: D.filter(d => L.some(v => d.car === 500 + v.id)).length }; });
  const l1 = await links();
  if (shots) await page.screenshot({ path: shots + '/promet-veliki.png' });
  T.check('twelve hit at once: all of them damaged at the front, pieces on the road', many.n === 12 && many.hurt === 12 && many.pieces > 0, JSON.stringify(many));
  T.check('the nearest of them full views, at most four, the others crushed shells, their pieces drawn too', c.views >= 1 && c.views <= 4 && c.crush >= many.n - c.views && c.bits > 0, JSON.stringify(c));
  T.check('a van, a bus and a semi head-on: crushed shells without the parts that came off, those on the road', big.kinds.length === 3 && big.parts.every(n => n > 5) && big.before.every(n => n === 0) && big.lost.every(n => n > 0) && big.deep.every(x => x > 0.1) && big.off.every(n => n >= 3) && big.pieces >= 9, JSON.stringify(big));
  T.check('no start number on a vehicle of the traffic', many.V >= 1 && many.numbers === 0, JSON.stringify(many));
  T.check('no shader compiled at a hit (the picture would stop for it)', l1 === l0, l0 + ' → ' + l1);
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
