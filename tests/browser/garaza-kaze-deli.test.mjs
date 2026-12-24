// KAZE RS wears the garage's parts (docs/deli/kaze.md; until 24. 12. 2026 a bought part was kept and nothing of it was drawn):
//  1. the garage: a part of each kind bought in its menu, paid for once and drawn on the car (its picture changes); SERIJSKO takes it off
//     and the car looks as it did, the part still the player's
//  2. the race on Jezero: the parts on the player's car (the layer over the body, the four wheels of the kits), a KAZE RS without parts
//     as ever (the rear wheels in its body)
//  3. the race's own plates (buildParts: the bonnet, the boot lid, the bumpers, the wings) hide none of them: every option of the elements
//     that stand under one is seen from round the car as it is without the plates (until 24. 12. 2026 no indicator, tow point, grille 1, 14
//     or carbon bonnet was), on the car as a race builds it and option by option; a lost panel takes its parts along, a pit repair
//     brings them back; the same on a car that is not the player's (a friend's, a replay's: its plates are one mesh, made without them
//     once, not every frame); no stock head lamp is left before a bought one
//   node tests/browser/garaza-kaze-deli.test.mjs [garaza|dirka]   (a word: that part alone)
// @run with ^js\/(garage3d|garage|garage-shop|render|core)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-kaze-deli');
const srv = await serve();
const browser = await launch();
const ONLY = process.argv[2] || '';
const ELS = ['platisca', 'krilo', 'nalepke', 'ogledala', 'zarometi', 'celjusti', 'maska', 'hauba'];
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'kaze', carV: 3, color: 0 }, { width: 640, height: 360 });
  if (ONLY !== 'dirka') {
  await page.goto(srv.base + '/garaza.html?car=kaze');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  const A = await page.evaluate(async (ELS) => {
    const G = __garage, S = G.S, N = 200, R = Garage3D.renderer, rt = new THREE.WebGLRenderTarget(N, N), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200); G.hold = true; G.longFit = false; G.closeMenu(); G.pickCar('kaze');
    // (a show starts from a promise: the page needs a breath between the steps, or nothing of it ever runs)
    const settle = async () => { for (let i = 0; i < 80; i++) { G.advance(0.5); await new Promise(r => setTimeout(r, 0)); if (i > 1 && !Garage3D.busy) break; } };
    await settle();   // (the short fitting: the arms' show has its own tests, garage-anim-deli)
    const c = S.cars.kaze; c.own = true; S.money = 9e6;
    // (the shown car alone, still, from the front quarter, the rear quarter and above)
    const shot = () => {
      const cv = Garage3D.cur, sc = Garage3D.scene, b = cv.v.bodyG, pose = [b.rotation.z, b.rotation.x, b.position.y], wr = cv.wheels.map(w => w.obj && w.obj.rotation.z), inCar = new Set(), hid = [];
      b.rotation.z = b.rotation.x = b.position.y = 0; cv.wheels.forEach(w => { if (w.obj) w.obj.rotation.z = 0; }); cv.root.traverse(o => inCar.add(o));
      for (const o of [cv.contact, cv.v.blob, cv.under]) if (o && o.visible) { o.visible = false; hid.push(o); }
      sc.traverse(o => { if (!inCar.has(o) && o.visible && (o.isMesh || o.isLine || o.isPoints || o.isSprite)) { o.visible = false; hid.push(o); } });
      const mid = cv.root.getWorldPosition(new THREE.Vector3()), q = cv.root.getWorldQuaternion(new THREE.Quaternion()), old = R.getRenderTarget(), out = []; mid.y += 0.5;
      for (const d of [[0.85, 0.42, 0.7], [-0.85, 0.42, -0.7], [0.02, 1, 0.02]]) { cam.position.copy(mid).addScaledVector(new THREE.Vector3(...d).normalize().applyQuaternion(q), 10); cam.lookAt(mid); cam.updateMatrixWorld(true); sc.updateMatrixWorld(true);
        const px = new Uint8Array(N * N * 4); R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, N, N, px); out.push(px); }
      R.setRenderTarget(old); hid.forEach(o => { o.visible = true; }); [b.rotation.z, b.rotation.x, b.position.y] = pose; cv.wheels.forEach((w, i) => { if (w.obj) w.obj.rotation.z = wr[i]; }); return out; };
    const diff = (A, B) => { let n = 0; A.forEach((a, v) => { const b = B[v]; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 20) n++; }); return n; };
    const s0 = shot(), same = diff(s0, shot()), res = [];
    for (const el of ELS) {
      const sel = [1, 1], m0 = S.money, price = G.price(el, sel[0], sel[1]);
      G.openMenu({ el, key: null, car: true, sel: sel.slice(), tab: sel[0] }); G.buyMenu(); await settle();
      const on = !!(c.parts && c.parts[el]), paid = m0 - S.money, d = diff(s0, shot()), m1 = S.money; G.closeMenu();
      G.fit(el, null); await settle(); const off = !(c.parts && c.parts[el]), back = diff(s0, shot());
      let again = true;   // (its own part put back costs nothing: the first two kinds)
      if (res.length < 2) { G.openMenu({ el, key: null, car: true, sel: sel.slice(), tab: sel[0] }); G.buyMenu(); await settle(); again = !!c.parts[el] && S.money === m1; G.closeMenu(); G.fit(el, null); await settle(); }
      res.push({ el, on, paid, price, d, off, back, again });
    }
    return { car: S.car, same, res };
  }, ELS);
  console.log(JSON.stringify(A));
  T.check('KAZE RS in the garage, its picture steady', A.car === 'kaze' && A.same === 0, JSON.stringify([A.car, A.same]));
  T.check('each part bought: paid for once, on the car', A.res.every(r => r.on && r.price > 0 && r.paid === r.price && r.again), JSON.stringify(A.res.filter(r => !(r.on && r.price > 0 && r.paid === r.price && r.again))));
  T.check('each part drawn on the car', A.res.every(r => r.d > 25), JSON.stringify(A.res.map(r => [r.el, r.d])));
  T.check('SERIJSKO: off again, the car as it was', A.res.every(r => r.off && r.back <= 3), JSON.stringify(A.res.map(r => [r.el, r.back])));
  // (the arms' show, both ways: the stock lamps are the car's own pieces in the gripper too (OLD_LAMP, js/garage3d.js), no grey parts case)
  const L = await page.evaluate(async () => { const G = __garage, F = Garage3D._dbg.FIT, out = []; G.longFit = true;
    for (const el of ['zarometi', 'zadnje_luci']) for (const to of [[1, 1], null]) { if (to) { G.openMenu({ el, key: null, car: true, sel: to.slice(), tab: to[0] }); G.buyMenu(); G.closeMenu(); } else G.fit(el, null);
      for (let i = 0; i < 700; i++) { G.advance(0.05); await new Promise(r => setTimeout(r, 0)); if (i > 9 && !Garage3D.busy) break; }
      const st = (k) => F.log.find(q => q.step === k) || {}; out.push({ el, to: !!to, real: st('plan').real, old: st('swap').old, two: !!F.lamp, on: !!G.S.cars.kaze.parts[el], busy: Garage3D.busy }); }
    return out; });
  T.check('the lamps by the arms, on and SERIJSKO again: the real lamp in the gripper, the stock one too', L.every(r => r.real === true && r.old === 'real' && r.two && r.on === r.to && !r.busy), JSON.stringify(L));
  }
  if (ONLY !== 'garaza') {
  const race = async (deli) => {
    await page.evaluate((d) => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: false, money: 0, races: 0, wins: 0, cars: ['kaze'], upg: {}, garage: { car: 'kaze', cars: { kaze: { deli: d, color: 2, stripe: true, cond: {}, have: {}, num: 42 } } } })), deli);
    await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
    await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'kaze'); }); await startTrack(page, 'jezero');
    return page.evaluate(() => { const P = window.__game.race.player, v = Render.viewOf(P); return { id: P.m.id, deli: P.deli, layer: !!v.oldDeli, wr: v.wr.length, wf: v.wf.length }; });
  };
  const r1 = await race({ platisca: 6, krilo: 6, nalepke: 6 });
  // (one car with a part under each plate, as the race built it; then its panels lost and repaired)
  await race({ hauba: 9, maska: 14, zmigavci: 5, vlecne_kljuke: 9, crte: 3, nalepke: 4 });
  const B = await page.evaluate(() => {
    const g = window.__game, P = g.race.player, v = Render.viewOf(P), M = P.m, grp = v.grp; window.requestAnimationFrame = () => 0;   // (the game stands still: only the frames below)
    const N = 420, R = new THREE.WebGLRenderer(), rt = new THREE.WebGLRenderTarget(N, N), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.5, 60), px = new Uint8Array(N * N * 4), inv = new THREE.Matrix4();
    const W = new THREE.MeshBasicMaterial({ color: 0xffffff, side: 2 }), K = new THREE.MeshBasicMaterial({ color: 0, side: 2 });
    const DIR = [[1, .25, 0], [-1, .25, 0], [.7, .35, .7], [.7, .35, -.7], [-.7, .35, .7], [-.7, .35, -.7], [0, .3, 1], [.45, 1, 0], [-.45, 1, 0]];
    // the points of the layer (or of ranges of it) seen round the car, all else black
    const seen = (mesh, rg, w = v) => { const grp = w.grp; grp.updateMatrixWorld(true); inv.copy(grp.matrixWorld).invert(); while (sc.children.length) sc.remove(sc.children[0]);
      const put = (geo, mat, o) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(inv, o.matrixWorld); sc.add(m); };
      grp.traverseVisible(o => { if (!o.isMesh || o === w.blob || (o.material.transparent && !o.material.depthWrite)) return; if (o !== mesh) return put(o.geometry, K, o); if (!rg) return put(o.geometry, W, o);
        const pa = o.geometry.attributes.position.array, on = new Uint8Array(pa.length / 9), cut = (f) => { const a = []; for (let t = 0; t < on.length; t++) if (!!on[t] === f) for (let i = t * 9; i < t * 9 + 9; i++) a.push(pa[i]); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); return q; };
        for (const [a, b] of rg) on.fill(1, a / 3, b / 3); put(cut(true), W, o); put(cut(false), K, o); });
      let n = 0; for (const d of DIR) { cam.position.set(...d).normalize().multiplyScalar(12); cam.position.y += .5; cam.lookAt(0, .5, 0); cam.updateMatrixWorld(true); R.setRenderTarget(rt); R.setClearColor(0, 1); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, N, N, px); for (let i = 0; i < px.length; i += 4) if (px[i] > 127) n++; } return n; };
    const both = (mesh, rg) => { const a = seen(mesh, rg), vis = {}; for (const k in v.parts) { vis[k] = v.parts[k].visible; v.parts[k].visible = false; } const b = seen(mesh, rg); for (const k in v.parts) v.parts[k].visible = vis[k]; return [a, b]; };
    // the car as the race built it
    const O = v.oldDeli, car = {}; for (const id in O.ids) car[id] = both(O.mesh, O.ids[id]);
    // the same car as a friend's (not the player's), built by the race itself: what is seen of each part, its plates' mesh over three frames more
    const f = g.race.cars.find(c => !c.isPlayer), frF = () => Render.frame(1 / 60, 1, P, g.S.camera, {}); f.m = P.m; f.deli = Object.assign({}, P.deli); f.color = P.color; f.repairN = (f.repairN || 0) + 1; frF();
    const w = Render.viewOf(f), friend = { one: !!w.mrg && !!w.partsM, seen: {} }; w.grp.visible = true; for (const id in w.oldDeli.ids) friend.seen[id] = [seen(w.oldDeli.mesh, w.oldDeli.ids[id], w), car[id][1]];
    const pm = w.partsM.geometry; for (let i = 0; i < 3; i++) frF(); friend.still = w.partsM.geometry === pm; w.grp.visible = false;
    // its panels lost, repaired: the triangles of an element still there, [front, rear, left, right]
    const tri = (id) => { const a = O.mesh.geometry.attributes.position.array, r = O.rest, n = [0, 0, 0, 0]; for (const [i0, i1] of O.ids[id]) for (let i = i0; i < i1; i += 3) { let d = 0; for (let q = 0; q < 3; q++) d += Math.abs(a[i * 3 + q] - a[i * 3 + 3 + q]) + Math.abs(a[i * 3 + q] - a[i * 3 + 6 + q]); if (d < 1e-7) continue; n[r[i * 3] > 0 ? 0 : 1]++; n[r[i * 3 + 2] < 0 ? 2 : 3]++; } return n; };
    const all = () => { const o = {}; for (const id in O.ids) o[id] = tri(id); return o; }, fr = () => Render.frame(1 / 60, 1, P, g.S.camera, {});
    fr(); const t0 = all(), lose = {}; P.dmg = Math.max(P.dmg, 0.3); for (const n of ['hood', 'bumperF', 'bumperR', 'fenderL']) { P.lost[n] = 1; fr(); lose[n] = Object.assign(all(), { off: !v.parts[n].visible }); }
    P.pitState = 'repair'; P.pitDur = 4; for (const t of [0, 1, 2, 3, 3.9]) { P.pitT = t; fr(); } const back = all(), shown = Object.keys(v.parts).every(n => v.parts[n].visible);
    g.race.repairCar(P); P.pitState = 'done'; fr(); P.pitState = null; fr(); const v2 = Render.viewOf(P), left = v2.oldDeli ? Object.keys(v2.parts).filter(n => v2.parts[n].visible && v2.parts[n].scale.x > 0.5) : ['no layer'];
    // every option of the elements under a plate, one at a time on a body of its own
    const G0 = v.body.geometry, res = {}, lamp = []; O.mesh.visible = false;
    for (const id of ['hauba', 'maska', 'zmigavci', 'relijske_luci', 'vlecne_kljuke', 'zarometi', 'aero']) { res[id] = [];
      for (let n = 1; n <= 16; n++) { v.body.geometry = G0.clone(); v.body.geometry.userData = Object.assign({}, G0.userData); v.oldDeli = null; for (const k in v.parts) v.parts[k].scale.setScalar(1);
        const m = Render.oldMountFit(v, M, { [id]: n }, P.color, { own: true }); if (!m) { res[id].push([0, 0]); continue; } if (Render.oldPlates) Render.oldPlates(v, M);
        res[id].push(both(m));
        if (id === 'zarometi') { const A = v.body.geometry.attributes.position.array, a0 = seen(m); let left = 0;   // (the stock lamp, OLD_LAMP's box in js/garage3d.js, what is left of it taken away)
          for (let i = 0; i < A.length; i += 9) { let inn = true; for (let q = i; q < i + 9; q += 3) { const z = Math.abs(A[q + 2]); if (A[q] < 2.089 || A[q] > 2.211 || A[q + 1] < 0.404 || A[q + 1] > 0.576 || z < 0.309 || z > 0.673) inn = false; }
            if (!inn || (A[i] === A[i + 3] && A[i + 1] === A[i + 4] && A[i + 2] === A[i + 5])) continue; left++; for (let q = 3; q < 9; q++) A[i + q] = A[i + q % 3]; }
          v.body.geometry.attributes.position.needsUpdate = true; lamp.push([left, a0, left ? seen(m) : a0]); }
        m.parent.remove(m); m.geometry.dispose(); } }
    return { car, friend, lamp, t0, lose, back, shown, left, res };
  });
  const bad = (L) => L.map((q, i) => [i + 1, ...q]).filter(q => !(q[2] > 0 && q[1] >= 0.95 * q[2]));
  T.check('the race: the fitted parts seen as without the race\'s plates', Object.values(B.car).every(q => q[1] > 0 && q[0] >= 0.95 * q[1]), JSON.stringify(B.car));
  for (const id in B.res) T.check('the race: ' + id + ', every option clear of the plates', B.res[id].length === 16 && !bad(B.res[id]).length, JSON.stringify(bad(B.res[id])));
  T.check('the race: a friend\'s car, its plates one mesh, its parts seen as the player\'s; that mesh not made again every frame', B.friend.one && B.friend.still && Object.keys(B.friend.seen).length === Object.keys(B.car).length && Object.values(B.friend.seen).every(q => q[1] > 0 && q[0] >= 0.95 * q[1]), JSON.stringify(B.friend));
  T.check('no stock head lamp left before a bought one, all 16', B.lamp.length === 16 && B.lamp.every(q => q[0] === 0 && q[1] > 0), JSON.stringify(B.lamp));
  const Z = B.t0, X = B.lose, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  T.check('a lost bonnet takes the shop\'s one and the graphics on it', X.hood.off && Z.hauba[0] > 0 && eq(X.hood.hauba, [0, 0, 0, 0]) && X.hood.crte[0] < Z.crte[0] && eq(X.hood.zmigavci, Z.zmigavci) && eq(X.hood.maska, Z.maska), JSON.stringify([Z, X.hood]));
  T.check('a lost bumper takes its indicators and tow point', X.bumperF.off && X.bumperF.vlecne_kljuke[0] === 0 && X.bumperF.vlecne_kljuke[1] === Z.vlecne_kljuke[1] && X.bumperF.zmigavci[0] < Z.zmigavci[0] && X.bumperF.zmigavci[0] > 0 && X.bumperR.vlecne_kljuke[1] === 0 && X.bumperR.zmigavci[1] === 0, JSON.stringify([Z, X.bumperF, X.bumperR]));
  T.check('a lost wing takes its side repeater, the other side\'s stays', X.fenderL.off && X.fenderL.zmigavci[2] === 0 && X.fenderL.zmigavci[3] > 0, JSON.stringify(X.fenderL));
  T.check('a pit repair brings them back, the plates still away', B.shown && eq(B.back, Z) && eq(B.left, ['mirrorL', 'mirrorR']), JSON.stringify([B.shown, B.back, B.left]));
  const r0 = await race({});
  const p0 = await page.evaluate(() => { const v = Render.viewOf(window.__game.race.player); return Object.keys(v.parts).filter(n => v.parts[n].visible && v.parts[n].scale.x === 1); });
  T.check('the race: without parts every plate as ever', p0.length === 8, JSON.stringify(p0));
  T.check('the race: the parts on the player\'s KAZE RS, its four wheels meshes of their own', r1.id === 'kaze' && r1.deli && r1.deli.platisca === 6 && r1.layer && r1.wr === 2 && r1.wf === 2, JSON.stringify(r1));
  T.check('the race: without parts as ever, no layer, the rear wheels in the body', r0.id === 'kaze' && !r0.layer && r0.wr === 0, JSON.stringify(r0));
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
