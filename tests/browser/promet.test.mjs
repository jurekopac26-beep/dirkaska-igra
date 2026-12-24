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
  // the pictures below at one place whatever the machine's speed: the player stood 200 m on, the vehicle facing them 40 m farther on the road, at the
  // road's own height (before: straight ahead of the player at the player's height, on a climb under the road, the ground across the picture;
  // its v.s and v.i too: the glass falls to the road's height there)
  await page.evaluate(() => { const P = window.__game.race.player, T = window.__game.race.track, at = (s) => { const i = Math.round(s / T.ds); return { x: T.px[i], z: T.pz[i], h: T.hd[i], y: T.elevAt(i * T.ds).y }; };
    window.__stand = () => { const { x, z, h, y } = P; Object.assign(P, at(200)); return () => Object.assign(P, { x, z, h, y }); };
    window.__onRoad = (v) => { const q = at(v.s = 240 + v.len / 2); v.i = T.idx(v.s); v.x = q.x; v.z = q.z; v.y = q.y; v.h = q.h + Math.PI; }; });
  // a bus and a semi struck in the face by a car at 50 and 80 km/h: the face pushed in to the eye (v.ud, tests/promet-udrtina.test.js), the
  // windscreen crazed (not Realistična here): the fine lines in its picture (the camera before it) many more than the whole one's, as many as when the damage
  // itself is that deep; the front side window (the camera beside it, farther than its near plane, 4 m) only on the side struck; struck in the tail: as deep as its damage
  const eye = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, C = Render.camera, U = C.updateMatrixWorld, out = [], back = window.__stand();
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 56; const x2 = cv.getContext('2d', { willReadFrequently: true }), src = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    for (const v of tf.pmCars.slice()) tf._whole(v);
    for (const [p, y, name] of [[2, 1.7, 'bus'], [5, 2.2, 'truck']]) { const v = tf.veh.find(o => o.p === p && !o.pm); if (!v) continue;
      const pose = () => { tf._whole(v); v.st = 0; v.v = 0; v.hb = 0; window.__onRoad(v); };
      for (const o of tf.veh) if (o !== v) { o.s = (P.dist + g.race.track.len * 1.5) % g.race.track.len; tf._pose(o, 0); tf._whole(o); }
      const look = (sd) => { const yy = sd ? y + 0.65 : y, xw = sd ? 40 : 128, n = [Math.cos(v.h), Math.sin(v.h)], d = v.len / 2, e = p === 2 ? 4.87 : 7.2, Q = sd ? [e, sd * (v.wid / 2 + 5.5), e, 0] : [d + 5, 0, d, 0], X = (a, b) => v.x + n[0] * a - n[1] * b, Z = (a, b) => v.z + n[1] * a + n[0] * b;
        C.updateMatrixWorld = function (k) { this.position.set(X(Q[0], Q[1]), v.y + yy, Z(Q[0], Q[1])); this.lookAt(X(Q[2], Q[3]), v.y + yy, Z(Q[2], Q[3])); return U.call(this, k); };
        for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, 'chase', {}); const w = src.width, h = src.height; x2.drawImage(src, w / 2 - xw / 2, sd ? h / 2 - 28 : h * (p === 2 ? 0.42 : 0.44), xw, 56, 0, 0, xw, 56); delete C.updateMatrixWorld;
        const D = x2.getImageData(0, 0, 128, 56).data; let s = 0, m = 0; for (let y = 1; y < 55; y++) for (let x = 1; x < xw - 1; x++) { const L = (i, j) => { const o = ((y + j) * 128 + x + i) * 4; return D[o] + D[o + 1] + D[o + 2]; }; s += Math.abs(4 * L(0, 0) - L(1, 0) - L(-1, 0) - L(0, 1) - L(0, -1)); m++; } return +(s / m).toFixed(2); };
      const at = (f, k, z = 0) => { pose(); const c = Math.cos(v.h), s = Math.sin(v.h), a = v.len / 2 * f; tf._dent(v, k / 3.6, v.x + c * a - s * z, v.z + s * a + c * z, 1300); const l = look(), I = Render.roadInfo().sh[name], o = { l, deep: +I.deep.toFixed(3), eye: I.eye.map(q => +q.toFixed(2)), gone: I.gone, ud: v.ud ? +v.ud[0].toFixed(3) : 0 }; if (f > 0 && k === 50) o.win = [look(-1), look(1)]; return o; };
      pose(); const whole = look(), win = [look(-1), look(1)], a = at(1, 50), b = at(1, 80), t = at(-1, 50), L = at(1, 50, -0.8), R = at(1, 50, 0.8); pose(); v.dmg = 0.5; v.dz = [0.31, 0, 0, 0]; const hurt = look(); pose(); out.push({ name, whole, win, a, b, t, L, R, hurt }); }
    back(); return out; });
  // the same in Realistična (Core cv 6): from ~40 km/h the glass falls out (sh.gone), its pieces on the road before the vehicle and on the
  // side struck, on the road's own height, once a pane; at 35 it cracks only; whole again: the panes back
  const out = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, T = g.race.track, o2 = []; Core.setTest({ cv: 6 });
    for (const [p, name] of [[2, 'bus'], [5, 'truck']]) { const v = tf.veh.find(o => o.p === p && !o.pm); if (!v) continue;
      const at = (k, z) => { tf._whole(v); v.st = 0; v.v = 0; v.s = (P.dist + T.len + 40) % T.len; tf._pose(v, 0); const c = Math.cos(v.h), s = Math.sin(v.h), a = v.len / 2, X = v.x + c * a, Z = v.z + s * a, n0 = Render.xShOn().n, hit = () => tf._dent(v, k / 3.6, X - s * z, Z + c * z, 1300), f = () => { for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, 'chase', {}); return Render.xShOn().n - n0; };
        hit(); const n = f(); hit(); const n2 = f(), sh = Render.roadInfo().sh[name]; return { n, n2, gone: sh.gone, near: Render.xShOn(X, Z, 6).n }; };
      const o = { name, c35: at(35, 0), mid: at(50, 0), L: at(50, -0.8) }; tf._whole(v); for (let i = 0; i < 3; i++) Render.frame(1 / 60, 1, P, 'chase', {}); o.back = Render.roadInfo().sh[name].gone; o2.push(o); }
    Core.setTest(null); return o2; });
  // a pane once out stays out: struck in the face on one side (50 km/h), then deeper on the other (80): the front side window that fell out first is
  // still an opening (the picture of its middle, the camera beside it: like the one just fallen out, not like the whole pane's), whole again: the pane back.
  // (the falling pieces fly past the camera for up to 1.4 s: the picture only once they lie on the road)
  const keep = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, C = Render.camera, U = C.updateMatrixWorld, o3 = [], back = window.__stand(); Core.setTest({ cv: 6 });
    const cv = document.createElement('canvas'); cv.width = 24; cv.height = 24; const x2 = cv.getContext('2d', { willReadFrequently: true }), src = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    for (const [p, y, e, name] of [[2, 2.4, 4.87, 'bus'], [5, 2.8, 7.2, 'truck']]) { const v = tf.veh.find(o => o.p === p && !o.pm); if (!v) continue;
      for (const o of tf.veh) if (o !== v) { o.s = (P.dist + g.race.track.len * 1.5) % g.race.track.len; tf._pose(o, 0); tf._whole(o); }
      const pose = () => { tf._whole(v); v.st = 0; v.v = 0; window.__onRoad(v); };
      const hit = (k, z) => { const c = Math.cos(v.h), s = Math.sin(v.h), a = v.len / 2; tf._dent(v, k / 3.6, v.x + c * a - s * z, v.z + s * a + c * z, 1300); };
      const look = (sd) => { const c = Math.cos(v.h), s = Math.sin(v.h), X = (a, b) => v.x + c * a - s * b, Z = (a, b) => v.z + s * a + c * b, q = sd * (v.wid / 2 + 5.5);
        C.updateMatrixWorld = function (k) { this.position.set(X(e, q), v.y + y, Z(e, q)); this.lookAt(X(e, 0), v.y + y, Z(e, 0)); return U.call(this, k); };
        for (const dt of [0.5, 0.5, 0.5, 1 / 60, 1 / 60]) Render.frame(dt, 1, P, 'chase', {}); x2.drawImage(src, src.width / 2 - 12, src.height / 2 - 12, 24, 24, 0, 0, 24, 24); delete C.updateMatrixWorld; return x2.getImageData(0, 0, 24, 24).data; };
      const df = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return +(s / a.length).toFixed(1); };
      for (const sd of [-1, 1]) { pose(); const W = look(sd); hit(50, 0.8 * sd); const G = look(sd); hit(80, -0.8 * sd); const K = look(sd), t = v.ud[1]; pose(); const B = look(sd); o3.push({ name, sd, t, out: df(G, W), kept: df(K, W), as: df(K, G), back: df(B, W) }); } }
    back(); Core.setTest(null); return o3; });
  T.check('twelve hit at once: all of them damaged at the front, pieces on the road', many.n === 12 && many.hurt === 12 && many.pieces > 0, JSON.stringify(many));
  T.check('the nearest of them full views, at most four, the others crushed shells, their pieces drawn too', c.views >= 1 && c.views <= 4 && c.crush >= many.n - c.views && c.bits > 0, JSON.stringify(c));
  T.check('a van, a bus and a semi head-on: crushed shells without the parts that came off, those on the road', big.kinds.length === 3 && big.parts.every(n => n > 5) && big.before.every(n => n === 0) && big.lost.every(n => n > 0) && big.deep.every(x => x > 0.1) && big.off.every(n => n >= 3) && big.pieces >= 9, JSON.stringify(big));
  const cr = (o, q) => (q.l - o.whole) / (o.hurt - o.whole);   // (how crazed: 0 whole, 1 as by the damage itself)
  T.check('a bus and a semi struck in the face at 50 and 80 km/h: the face pushed in, the windscreen crazed', eye.length === 2 && eye.every(o => !o.a.gone && !o.b.gone && Math.abs(o.a.eye[0] - 0.45) < 0.021 && o.b.eye[0] > 0.88 && o.a.deep < 0.12 && o.hurt > o.whole * 1.2 && cr(o, o.a) > 0.6 && cr(o, o.b) > 0.6), JSON.stringify(eye.map(o => [o, cr(o, o.a).toFixed(2), cr(o, o.b).toFixed(2)])));
  const pane = (o, q) => q.win.map((x, i) => +(x - o.win[i]).toFixed(2));   // (the left and the right front window: 0 as whole)
  T.check('the front side window crazed on the side struck only', eye.every(o => { const l = pane(o, o.L), r = pane(o, o.R), m = pane(o, o.a); return o.L.eye[1] < -0.3 && o.R.eye[1] > 0.3 && l[0] > 5 && l[1] < 1 && r[1] > 5 && r[0] < 1 && m[0] < 1 && m[1] < 1; }), JSON.stringify(eye.map(o => [o.name, pane(o, o.L), pane(o, o.a), pane(o, o.R)])));
  T.check('Realistična: from ~40 km/h the glass falls out, its pieces on the road, once a pane; below it cracks only', out.length === 2 && out.every(o => !o.c35.gone && o.c35.n === 0 && o.mid.gone === 1 && o.mid.n === 45 && o.mid.n2 === 45 && o.mid.near >= 45 && o.L.gone === 1 && o.L.n === 75 && o.L.n2 === 75 && !o.back), JSON.stringify(out));
  T.check('a front side window once out stays out after a deeper knock on the other side, back when the vehicle is whole again', keep.length === 4 && keep.every(o => o.t * o.sd < -0.3 && o.out > 3 && o.kept > o.out * 0.7 && o.as < o.out * 0.4 && o.back < o.out * 0.2), JSON.stringify(keep));
  T.check('struck in the tail: as deep as the damage alone, no more', eye.every(o => o.t.ud === 0 && o.t.eye[0] === 0 && o.t.deep < 0.12), JSON.stringify(eye.map(o => o.t)));
  T.check('no start number on a vehicle of the traffic', many.V >= 1 && many.numbers === 0, JSON.stringify(many));
  T.check('no shader compiled at a hit (the picture would stop for it)', l1 === l0, l0 + ' → ' + l1);
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
