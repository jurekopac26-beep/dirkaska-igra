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
  // every pane of the bus, the semi and the box truck is its own piece of the shell, where the Core's list has it; each one out alone opens that one only (K225b)
  const own = await page.evaluate(() => { const tf = window.__game.race.tf, P = window.__game.race.player, I = Render.roadInfo().sh, bad = [], num = [];
    for (const [p, k] of [[2, 'bus'], [5, 'truck'], [6, 'box']]) { const L = Core.PM.GEN[p].panes, B = I[k].box, hl = Math.max(...Object.values(B).map(b => Math.max(Math.abs(b[0]), Math.abs(b[1])))), ks = new Set(); num.push(L.length + '/' + Object.keys(B).length);
      let v = tf.veh.find(o => o.p === p && !o.pm && !o.off), was = null; if (!v && p === 6 && (v = tf.veh.find(o => o.p === 2 && !o.pm && !o.off))) { was = { p: 2, len: v.len, wid: v.wid, mass: v.mass }; const G = Core.PM.GEN[6]; Object.assign(v, { p: 6, len: G.len, wid: G.wid, mass: G.mass }); }   // (a box truck, 4 % of the traffic: a bus made one)
      for (const q of L) { if (!v) { bad.push('no ' + k); break; } tf._whole(v); v.dmg = 0.05; v.dz = [0.05, 0, 0, 0]; v.pn = [1 << L.indexOf(q), 1 << L.indexOf(q)]; const T = window.__game.race.track; v.s = (P.q.i * T.ds + 20 + T.len) % T.len; tf._pose(v, 0);
        Render.frame(1 / 60, 1, P, 'chase', {}); const m = Render.roadInfo().sh[k].panes.reduce((a, b) => a | b, 0), j = 31 - Math.clz32(m), b = B[21 + j]; if (!m || m & (m - 1) || !b || ks.has(j)) { bad.push(k + ' ' + q.id + ' ' + m); continue; } ks.add(j);
        const x = (b[0] + b[1]) / 2 / hl, z = b[4] + b[5]; if (Math.abs(x - q.lx) > 0.16 || (q.lz ? Math.sign(z) !== Math.sign(q.lz) : Math.abs(z) > 0.2)) bad.push(k + ' ' + q.id + ' x ' + x.toFixed(2) + ' z ' + z.toFixed(2)); } if (v) { tf._whole(v); if (was) Object.assign(v, was); } }
    return { bad, num }; });
  T.check('each pane of a bus (16), a semi and a box truck (3) its own piece of the shell, in its place', !own.bad.length && own.num.join(' ') === '16/16 3/3 3/3', JSON.stringify(own));
  const l1 = await links();
  if (shots) await page.screenshot({ path: shots + '/promet-veliki.png' });
  // a bus and a semi struck in the face by a car at 50 and 80 km/h: the face pushed in to the eye (v.ud, tests/promet-udrtina.test.js), the
  // windscreen crazed (not Realistična here): the fine lines in its picture (the camera before it) many more than the whole one's, as many as when the damage
  // itself is that deep; the front side window (the camera beside it, farther than its near plane, 4 m) only on the side struck; struck in the tail: as deep as its damage
  // (their pictures always at the same place, whatever the race did in real time before: the player's car stood on the straightest, flattest 90 m of the
  // road, the vehicle 40 m ahead of it; else another place each run, so other light, shade and ground in the picture; its paint and its pitch, the road's
  // there, set too; and 2 s let go by before each picture, the hit's chips in the air gone: some flew between the camera and the glass. Its s goes with
  // its i: the fallen glass lies at the height of the road there, from a stale s it hung in the air before the window. Back after it)
  await page.evaluate(() => { window.__stage = () => { const P = window.__game.race.player, T = window.__game.race.track, m = Math.round(90 / T.ds), was = { x: P.x, y: P.y, z: P.z, h: P.h, vx: P.vx, vz: P.vz }; let at = 0, best = 1e9;
    for (let i = 0; i + m < T.px.length; i += 5) { let c = 0; for (let k = 5; k <= m; k += 5) c = Math.max(c, Math.hypot(T.tx[i + k] - T.tx[i], T.tz[i + k] - T.tz[i]) + Math.abs(T.hy[i + k] - T.hy[i]) / 20); if (c < best) { best = c; at = i; } }
    Object.assign(P, { x: T.px[at], y: T.hy[at], z: T.pz[at], h: Math.atan2(T.tz[at], T.tx[at]), vx: 0, vz: 0 }); Render.resetCam(); for (let i = 0; i < 12; i++) Render.frame(0.25, 1, P, 'chase', {});
    window.__pose = (v) => { const d = 40 + v.len / 2, i = at + Math.round(d / T.ds); window.__game.race.tf._whole(v); Object.assign(v, { st: 0, v: 0, hb: 0, dir: -1, col: 0.3, i, s: i * T.ds, h: P.h + Math.PI, x: P.x + Math.cos(P.h) * d, z: P.z + Math.sin(P.h) * d, y: T.hy[i] }); };
    window.__at = [at, +best.toFixed(3)]; return () => { Object.assign(P, was); Render.resetCam(); }; }; });
  const eye = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, back = __stage(), C = Render.camera, U = C.updateMatrixWorld, out = [];
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 56; const x2 = cv.getContext('2d', { willReadFrequently: true }), src = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    for (const v of tf.pmCars.slice()) tf._whole(v);
    for (const [p, y, name] of [[2, 1.7, 'bus'], [5, 2.2, 'truck']]) { const v = tf.veh.find(o => o.p === p && !o.pm); if (!v) continue;
      const pose = () => __pose(v);
      for (const o of tf.veh) if (o !== v) { o.s = (P.dist + g.race.track.len * 1.5) % g.race.track.len; tf._pose(o, 0); tf._whole(o); }
      const look = (sd) => { const yy = sd ? (p === 2 ? 2.35 : 2.05) : y, xw = sd ? 40 : 128, n = [Math.cos(v.h), Math.sin(v.h)], d = v.len / 2, e = p === 2 ? 4.87 : 7.5, Q = sd ? [e, sd * (v.wid / 2 + 5.5), e, 0] : [d + 5, 0, d, 0], X = (a, b) => v.x + n[0] * a - n[1] * b, Z = (a, b) => v.z + n[1] * a + n[0] * b;
        C.updateMatrixWorld = function (k) { this.position.set(X(Q[0], Q[1]), v.y + yy, Z(Q[0], Q[1])); this.lookAt(X(Q[2], Q[3]), v.y + yy, Z(Q[2], Q[3])); return U.call(this, k); };
        for (const d of [1 / 60, 2, 1 / 60, 1 / 60]) Render.frame(d, 1, P, 'chase', {}); const w = src.width, h = src.height; x2.drawImage(src, w / 2 - xw / 2, sd ? h / 2 - 28 : h * (p === 2 ? 0.42 : 0.44), xw, 56, 0, 0, xw, 56); delete C.updateMatrixWorld;
        const D = x2.getImageData(0, 0, 128, 56).data; let s = 0, m = 0; for (let y = 1; y < 55; y++) for (let x = 1; x < xw - 1; x++) { const L = (i, j) => { const o = ((y + j) * 128 + x + i) * 4; return D[o] + D[o + 1] + D[o + 2]; }; s += Math.abs(4 * L(0, 0) - L(1, 0) - L(-1, 0) - L(0, 1) - L(0, -1)); m++; } return +(s / m).toFixed(2); };
      const at = (f, k, z = 0) => { pose(); const c = Math.cos(v.h), s = Math.sin(v.h), a = v.len / 2 * f; tf._dent(v, k / 3.6, v.x + c * a - s * z, v.z + s * a + c * z, 1300); const l = look(), I = Render.roadInfo().sh[name], o = { l, deep: +I.deep.toFixed(3), eye: I.eye.map(q => +q.toFixed(2)), gone: I.gone, panes: I.panes.reduce((a, b) => a | b, 0), ud: v.ud ? +v.ud[0].toFixed(3) : 0 }; if (f > 0 && k === 50) o.win = [look(-1), look(1)]; return o; };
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
  // still an opening (the picture of its middle, the camera beside it: like the one just fallen out, not like the whole pane's), whole again: the pane back
  const keep = await page.evaluate(() => { const g = window.__game, tf = g.race.tf, P = g.race.player, away = __stage(), C = Render.camera, U = C.updateMatrixWorld, o3 = []; Core.setTest({ cv: 6 });
    const cv = document.createElement('canvas'); cv.width = 24; cv.height = 24; const x2 = cv.getContext('2d', { willReadFrequently: true }), src = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    for (const [p, y, e, name] of [[2, 2.4, 4.87, 'bus'], [5, 2.05, 7.5, 'truck']]) { const v = tf.veh.find(o => o.p === p && !o.pm); if (!v) continue;
      for (const o of tf.veh) if (o !== v) { o.s = (P.dist + g.race.track.len * 1.5) % g.race.track.len; tf._pose(o, 0); tf._whole(o); }
      const pose = () => __pose(v);
      const hit = (k, z) => { const c = Math.cos(v.h), s = Math.sin(v.h), a = v.len / 2; tf._dent(v, k / 3.6, v.x + c * a - s * z, v.z + s * a + c * z, 1300); };
      const look = (sd) => { const c = Math.cos(v.h), s = Math.sin(v.h), X = (a, b) => v.x + c * a - s * b, Z = (a, b) => v.z + s * a + c * b, q = sd * (v.wid / 2 + 5.5);
        C.updateMatrixWorld = function (k) { this.position.set(X(e, q), v.y + y, Z(e, q)); this.lookAt(X(e, 0), v.y + y, Z(e, 0)); return U.call(this, k); };
        for (const d of [1 / 60, 2, 1 / 60, 1 / 60]) Render.frame(d, 1, P, 'chase', {}); x2.drawImage(src, src.width / 2 - 12, src.height / 2 - 12, 24, 24, 0, 0, 24, 24); delete C.updateMatrixWorld; return x2.getImageData(0, 0, 24, 24).data; };
      const df = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return +(s / a.length).toFixed(1); };
      for (const sd of [-1, 1]) { pose(); const W = look(sd); hit(50, 0.8 * sd); const G = look(sd); hit(80, -0.8 * sd); const K = look(sd), t = v.ud[1]; pose(); const B = look(sd); o3.push({ name, sd, t, out: df(G, W), kept: df(K, W), as: df(K, G), back: df(B, W) }); } }
    away(); Core.setTest(null); return o3; });
  T.check('twelve hit at once: all of them damaged at the front, pieces on the road', many.n === 12 && many.hurt === 12 && many.pieces > 0, JSON.stringify(many));
  T.check('the nearest of them full views, at most four, the others crushed shells, their pieces drawn too', c.views >= 1 && c.views <= 4 && c.crush >= many.n - c.views && c.bits > 0, JSON.stringify(c));
  T.check('a van, a bus and a semi head-on: crushed shells without the parts that came off, those on the road', big.kinds.length === 3 && big.parts.every(n => n > 5) && big.before.every(n => n === 0) && big.lost.every(n => n > 0) && big.deep.every(x => x > 0.1) && big.off.every(n => n >= 3) && big.pieces >= 9, JSON.stringify(big));
  const cr = (o, q) => (q.l - o.whole) / (o.hurt - o.whole);   // (how crazed: 0 whole, 1 as by the damage itself)
  T.check('a bus and a semi struck in the face at 50 and 80 km/h: the face pushed in, the windscreen out at the first knock (#2406 K1594: every real touch breaks a pane)', eye.length === 2 && eye.every(o => !o.a.gone && !o.b.gone && Math.abs(o.a.eye[0] - 0.45) < 0.021 && o.b.eye[0] > 0.88 && o.a.deep < 0.12 && o.hurt > o.whole * 1.2 && [o.a, o.b].every(q => q.panes & 1 ? q.l > o.whole + 3 : cr(o, q) > 0.6)) && eye.every(o => o.a.panes & 1 && o.b.panes & 1), JSON.stringify(eye.map(o => [o, cr(o, o.a).toFixed(2), cr(o, o.b).toFixed(2)])));
  const pane = (o, q) => q.win.map((x, i) => +(x - o.win[i]).toFixed(2));   // (the left and the right front window: 0 as whole)
  T.check('the front side window crazed or out on the side struck only', eye.every(o => { const l = pane(o, o.L), r = pane(o, o.R), m = pane(o, o.a); return o.L.eye[1] < -0.3 && o.R.eye[1] > 0.3 && l[0] > 3 && l[1] < 1 && r[1] > 3 && r[0] < 1 && m[0] < 1 && m[1] < 1; }), JSON.stringify(eye.map(o => [o.name, pane(o, o.L), pane(o, o.a), pane(o, o.R)])));
  T.check('Realistična: the glass falls out at the first knock, at 35 km/h too (#2406 K1594), its pieces on the road, once a pane (a second big knock, the bus\'s, one pane more: 30 pieces a front window, 20 a side one)', out.length === 2 && out.every(o => !o.c35.gone && o.c35.n === 45 && o.c35.n2 === 45 && o.mid.gone === 1 && o.mid.n === 45 && o.mid.n2 === (o.name === 'bus' ? 75 : 45) && o.mid.near >= 45 && o.L.gone === 1 && o.L.n === 75 && o.L.n2 === (o.name === 'bus' ? 95 : 75) && !o.back), JSON.stringify(out));
  T.check('a front side window once out stays out after a deeper knock on the other side, back when the vehicle is whole again', keep.length === 4 && keep.every(o => o.t * o.sd < -0.3 && o.out > 3 && o.kept > o.out * 0.7 && o.as < o.out * 0.4 && o.back < o.out * 0.2), JSON.stringify(keep));
  T.check('struck in the tail: as deep as the damage alone, no more', eye.every(o => o.t.ud === 0 && o.t.eye[0] === 0 && o.t.deep < 0.12), JSON.stringify(eye.map(o => o.t)));
  T.check('no start number on a vehicle of the traffic', many.V >= 1 && many.numbers === 0, JSON.stringify(many));
  T.check('no shader compiled at a hit (the picture would stop for it)', l1 === l0, l0 + ' → ' + l1);
  T.check('no errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
