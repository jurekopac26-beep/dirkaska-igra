// The third brake light (K.tailLamp, o.third: the tail mesh's range C) and the side's tail lamps, in a race (K221, after the review of K208:
// the range C went by a guess, a lamp at z 0 with a host, which took both of OREL's talon lamps (drawn round z 0 by o.pts) with it: broken,
// they stayed lit, and the garage's wing 2 lost its red line on it). Now only a lamp that says o.third is one.
//  1. the built tail meshes (Render.kitTry): OREL has no range C, KARAVAN and ENOPROSTOREC have one on the tailgate beside both sides' lamps;
//     with a garage's wing it sits on the rear window (glass), and the chase camera sees all of it under each of the 16 wings, also with each of the 16 louvres (K233)
//  2. the garage's wing 2 (krilo: 2), its red line: on OREL (no third light of its own), not on KARAVAN and ENOPROSTOREC (one lamp only)
//  3. OREL in a race: both tail lamps broken (the core's lightOut) go out, the renderer's lightBroken set; the part they sit on lost: out too
//  4. KARAVAN in a race: the side lamps broken go out and the third stays lit; the tailgate lost: the third out, the sides lit, their
//     lightBroken not set; with the wing 2 the third goes out with the rear window; a repair lights all again
//   node tests/browser/tretja-luc.test.mjs
// @run 120 s
// @run with ^js\/render\.js$|^js\/deli\.js$|^js\/cars\/(orel|promet|pdruzinski-x)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('tretja-luc');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { rivals: 0 }, { width: 480, height: 270 });
  await startTrack(page, 'jezero');
  const r = await page.evaluate(() => {
    const g = window.__game, R = g.race, P = R.player, out = {}; g.pause();
    // 1., 2. as built
    const RED = [0.69, 0.06, 0.05];   // (js/deli.js, krilo 2: K.rgb(0xb0100c))
    const built = (id, deli) => { const B = Render.kitTry(id, null, deli, false); if (!B || B.status !== 'ok') return { status: B ? B.status : 'none' };
      const u = B.tail.userData, c = B.geo.attributes.color.array; let red = 0;
      for (const [a, b] of (B.geo.userData.deli || {}).krilo || []) for (let i = a; i < b; i++) if (Math.abs(c[i * 3] - RED[0]) < 0.02 && Math.abs(c[i * 3 + 1] - RED[1]) < 0.02 && Math.abs(c[i * 3 + 2] - RED[2]) < 0.02) red++;
      return { status: 'ok', n: ['L', 'R', 'C'].map(s => u.tail[s] ? u.tail[s][1] - u.tail[s][0] : -1), host: u.host, glass: u.glass, red }; };
    out.built = {}; for (const id of ['orel', 'pkompaktni', 'pdruzinski']) out.built[id] = { stock: built(id, {}), wing: built(id, { krilo: 2 }) };
    // the third light seen from the chase camera under each wing: from each corner of its rear face and its middle a ray to the camera (js/render.js
    // chasePose: pitch 0.63, 0.686 upright; the setting Oddaljenost near and middle), nothing of the car in the way; the gap to the glass behind it
    const V3 = THREE.Vector3, rc = new THREE.Raycaster(), side = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), RT = [30, 0.63, 8.5], PT = [36.14, 0.686, 13];
    const cams = [RT, PT].flatMap(([D, p, a]) => [1.1, 1.4].map(z => new V3(a - D * z * Math.cos(p), D * z * Math.sin(p), 0)));
    out.seen = {}; for (const id of ['pkompaktni', 'pdruzinski']) { const o = out.seen[id] = { n: 0, hidden: [], gap: [9, -9] };
      for (let n = 1; n <= 32; n++) { const lv = n > 16, B = Render.kitTry(id, null, lv ? { krilo: 2, zaluzije: n - 16 } : { krilo: n }, false);   // (17..32: the louvres 1..16 with the lowest wing, 2)
        if (!B || B.status !== 'ok') continue; o.n++;
        const m = new THREE.Mesh(B.geo, side), a = B.tail.attributes ? B.tail.attributes.position.array : B.tail.geometry.attributes.position.array, q = B.tail.userData.tail.C, b = [9, 9, 9, -9, -9, -9];
        for (let i = q[0]; i < q[1]; i++) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], a[i * 3 + k]); b[k + 3] = Math.max(b[k + 3], a[i * 3 + k]); }
        const x = b[0] - 0.002, zm = (b[2] + b[5]) / 2, ym = (b[1] + b[4]) / 2, hit = (p, d) => { rc.set(p, d); return rc.intersectObject(m, false)[0]; };
        for (const [y, z] of [[b[1], b[2]], [b[1], b[5]], [b[4], b[2]], [b[4], b[5]], [ym, zm]]) { const p = new V3(x, y, z);
          cams.forEach((c, i) => { if (hit(p, c.clone().sub(p).normalize())) o.hidden.push([lv ? 'zaluzije ' + (n - 16) : n, i, +y.toFixed(3), +z.toFixed(2)]); }); }
        if (!lv) { const h = hit(new V3(-6, ym, zm), new V3(1, 0, 0)), gap = h ? h.point.x - b[0] : 9; o.gap = [Math.min(o.gap[0], gap), Math.max(o.gap[1], gap)]; } m.geometry.dispose(); } }
    // 3., 4. in a race: the player as that vehicle (the test's shortcut, as fleet-telo.mjs: the model swapped, the views built again)
    const F = () => Render.frame(0, 1, P, 'chase', { noFx: true });
    const put = (id, deli) => { P.m = Core.MODELS.find(m => m.id === id); P.deli = deli || 0; R.repairCar(P); Render.attachRace(R); F(); return Render.viewOf(P); };
    const st = (v) => { const t = v.tail.geometry, tr = t.userData.tail || {}, a = t.attributes.position.array, lit = {};   // (a range out: all its corners on its first, kitTailOut)
      for (const s of ['L', 'R', 'C']) { const q = tr[s]; lit[s] = 0; if (q) for (let i = q[0]; i < q[1]; i++) if (a[i * 3] !== a[q[0] * 3] || a[i * 3 + 1] !== a[q[0] * 3 + 1] || a[i * 3 + 2] !== a[q[0] * 3 + 2]) { lit[s] = 1; break; } }
      return { lit, lb: [v.lightBroken[2], v.lightBroken[3]], win: v.winBroken[1] | 0 }; };
    const host = (v) => Object.assign({}, Render.kitInfo(v.car.m.id).tailHost);
    { let v = put('orel'); const o = out.orel = { kit: !!v.kit, host: host(v), new: st(v) };
      P.lightOut[2] = P.lightOut[3] = 1; F(); o.broken = st(v);
      v = put('orel'); o.again = st(v);
      const hs = [...new Set(['L', 'R'].map(s => o.host[s]).filter(h => h && h !== 'body'))]; for (const h of hs) P.lost[h] = 1; F(); o.lostParts = hs; o.lost = st(v); }
    { let v = put('pkompaktni'); const o = out.karavan = { kit: !!v.kit, host: host(v), new: st(v) };
      P.lightOut[2] = P.lightOut[3] = 1; F(); o.broken = st(v);
      v = put('pkompaktni'); o.again = st(v);
      P.lost.trunk = 1; F(); o.noGate = st(v);
      v = put('pkompaktni', { krilo: 2 }); o.wing = st(v); o.wingGlass = v.tail.geometry.userData.glass;
      P.winOut[1] = 1; F(); o.wingPane = st(v);
      v = put('pkompaktni', { krilo: 2 }); o.wingAgain = st(v);
      v = put('pkompaktni'); P.winOut[1] = 1; F(); o.stockPane = st(v); }
    return out;
  });
  const J = JSON.stringify, B = r.built, eq = (a, b) => J(a) === J(b);
  // 1.
  T.check('OREL: no third light, its tail lamps in the sides\' ranges', B.orel.stock.status === 'ok' && B.orel.stock.n[2] === 0 && B.orel.stock.n[0] + B.orel.stock.n[1] > 0 && !B.orel.stock.host.C && !B.orel.stock.glass && eq(B.orel.stock.n, B.orel.wing.n), J(B.orel.stock));
  for (const [id, name] of [['pkompaktni', 'KARAVAN'], ['pdruzinski', 'ENOPROSTOREC']]) for (const k of ['stock', 'wing'])
    T.check(`${name}${k === 'wing' ? ' with the wing 2' : ''}: a third light of its own on the tailgate, a lamp on each side`, B[id][k].status === 'ok' && B[id][k].n.every(n => n > 0) && B[id][k].host.C === 'trunk' && B[id][k].host.L === 'tailL' && B[id][k].host.R === 'tailR', J(B[id][k]));
  for (const [id, name] of [['pkompaktni', 'KARAVAN'], ['pdruzinski', 'ENOPROSTOREC']]) { const S = r.seen[id];
    T.check(`${name}'s third light: on the rear window only with a garage's wing`, B[id].stock.glass === 0 && B[id].wing.glass === 1, J([B[id].stock.glass, B[id].wing.glass]));
    T.check(`${name}: with each wing the third light is on the glass (its face up to 3 cm out of it)`, S.n === 32 && S.gap[0] > 0 && S.gap[1] < 0.03, J([S.n, S.gap]));
    T.check(`${name}: with each wing, and each of the louvres, the chase camera sees all of the third light`, S.n === 32 && !S.hidden.length, `${S.hidden.length} rays blocked ${J(S.hidden.slice(0, 6))}`); }
  // 2.
  T.check('the wing 2: its red line on OREL', B.orel.wing.red > 0 && B.orel.stock.red === 0, 'red corners ' + B.orel.wing.red);
  T.check('the wing 2: no red line on KARAVAN and ENOPROSTOREC (their own third light: one lamp only)', B.pkompaktni.wing.red === 0 && B.pdruzinski.wing.red === 0, `red corners ${B.pkompaktni.wing.red}, ${B.pdruzinski.wing.red}`);
  // 3.
  const O = r.orel, any = (s) => s.lit.L + s.lit.R + s.lit.C;
  T.check('OREL in a race: a kit car, its tail lamps lit', O.kit && any(O.new) > 0 && eq(O.new.lb, [0, 0]) && eq(O.new, O.again), J(O.new));
  T.check('OREL: both tail lamps broken: out, lightBroken set', any(O.broken) === 0 && eq(O.broken.lb, [1, 1]), J(O.broken));
  T.check('OREL: the part its tail lamps sit on lost: out, lightBroken set for it', O.lostParts.length > 0 && any(O.lost) === 0 && O.lost.lb[0] + O.lost.lb[1] > 0, J([O.host, O.lostParts, O.lost]));
  // 4.
  const K = r.karavan, all = { L: 1, R: 1, C: 1 };
  T.check('KARAVAN in a race: a kit car, the three lit', K.kit && eq(K.new.lit, all) && eq(K.new.lb, [0, 0]) && eq(K.new, K.again) && K.host.C === 'trunk', J([K.host, K.new]));
  T.check('KARAVAN: the side lamps broken: out, the third still lit', eq(K.broken.lit, { L: 0, R: 0, C: 1 }) && eq(K.broken.lb, [1, 1]), J(K.broken));
  T.check('KARAVAN: the tailgate lost: the third out, the sides lit and not broken', eq(K.noGate.lit, { L: 1, R: 1, C: 0 }) && eq(K.noGate.lb, [0, 0]), J(K.noGate));
  T.check('KARAVAN with the wing 2: the third (on the glass) lit, out with the rear window, lit again after a repair', K.wingGlass === 1 && eq(K.wing.lit, all) && K.wingPane.win === 1 && eq(K.wingPane.lit, { L: 1, R: 1, C: 0 }) && eq(K.wingPane.lb, [0, 0]) && eq(K.wingAgain.lit, all), J([K.wing, K.wingPane, K.wingAgain]));
  T.check('KARAVAN without a wing: the third (under the spoiler\'s lip) stays lit with the rear window broken', K.stockPane.win === 1 && eq(K.stockPane.lit, all), J(K.stockPane));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
