// The garage: every door and every window opened by a tap (js/garage-odpiranje.js, 24. 12. 2026; docs/garaza-detajl.md, »Vrata in šipe«).
// Fifteen vehicles of different kinds (a small car, a five-door hatch whose rear doors are whole pieces of the shell, a saloon with rear
// doors of its own, a car with quarter lights, an off-roader, two lorries, a van, two more with rear doors of their own (a saloon, an
// off-roader), and three whose rear doors are cut out of the shell in the garage only: a van with sliding doors, an off-roader with front
// and rear doors in one range, a race car; the garage does not show the cars from the traffic, the Node test covers them):
//  1. every door of the list opens and every window goes down or pops out; a door that stays shut has its reason; the draw calls stay
//     the same, opened or shut (a cut door open: one more mesh, two calls with its shadow; any lid with a pane open: the backs
//     of its panes, one mesh, one call, P2o; shut: the meshes gone); all shut again, every
//     vertex of the body is exactly where it was
//  2. real taps (the garage's own onTap; the first tap on a part opens it and its choices, the next one shuts it, js/garage-klik.js): a tap
//     on a rear door opens it and a tap on a pop-out window opens it, another tap shuts it;
//     a rear door of its own (the Kozorog): the tap opens it alone, the front door stays shut; a tap on its window lowers it, another raises it
//  2c. the Vran (a side-hung rear door as high as the car, its glass set in it): a real tap on the rear glass opens the door with its
//      glass, a second one shuts it, every vertex and normal exactly back; a rear door torn off does not open
//  2d. a real tap on the boot door of five cars the shop sells no other boot door for: it opens (no word), a second tap shuts it
//  2e. the rear doors of the Zlatica and the Mrmot open with every aero kit that has sills (the sills cross the doors' edge)
//  3. damage and parts: a broken window does not move, a torn-off door does not open, nor its window go down; a tint stays on the moved glass
//  4. the five vehicles whose shell is empty behind the doors (two monster trucks, a fire engine, an off-roader, a race car): an
//     interior for the garage only, one mesh more while a door is open (one draw call), its door trim turns with the door, gone when
//     all is shut; a vehicle with an interior of its own gets none
//  5. the coach (its two-leaf glass door and its windows cut out of the model in the garage only, the model drawn at half its size) and
//     the fire engine (seven roller shutters, shelves with the equipment behind them): all opened and shut, every vertex back; real taps
//     on a door leaf, a side window, a shutter
//  Zero page errors.
//   node tests/browser/garage-odpiranje.test.mjs
// @run 600 s
// @run with ^js\/(garage|garage3d|garage-klik|garage-odpiranje)\.js$|^js\/cars\/(miska|zlatica|predsednik|osa|hrosc|titan|cisterna|mamut|kozorog|superkombi|medved|vran|mrozdirka|tur|mrmot|nosorogmt|slonmt|los4x4|lastovka|gasilec)\.js$|^garaza\.html$
import { serve, launch, checker } from './lib.mjs';

const T = checker('garage-odpiranje');
const IDS = ['miska', 'zlatica', 'predsednik', 'osa', 'hrosc', 'titan', 'cisterna', 'mamut', 'kozorog', 'superkombi', 'medved', 'nosorogmt', 'slonmt', 'los4x4', 'mrozdirka'];
const CUT = ['superkombi', 'los4x4', 'mrozdirka'];   // (the rear doors cut out of the shell in the garage only)
const OWN = ['kozorog', 'medved'];   // (the rear doors whole parts of the model, door2L and door2R of their own: nothing cut, no draw call more)
const NOTR = ['nosorogmt', 'slonmt', 'los4x4', 'mrozdirka', 'mamut'];   // (an interior built for the garage only: one more mesh without a shadow while a door is open)
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  // (calm: with nothing moving the garage makes the parts' tile pictures ahead, js/garage-klik.js, each one draw call in some frame: none of
  // them while the car's draw calls are counted)
  await page.evaluate(() => { document.querySelector('#g-guide').className = 'g-guide'; __garage.closeMenu(); Object.defineProperty(Garage3D, 'calm', { get: () => false, configurable: true }); __garage.hold = true; __garage.advance(1); });

  // 1. every vehicle: all of it opened, then shut
  for (const id of IDS) {
    const r = await page.evaluate(({ id, own }) => { const M = Core.MODELS.find(m => m.id === id); Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M })); __garage.advance(id === 'mrozdirka' ? 3.5 : 0.5);   // (the race car: one draw call of its own goes within 3 s of the show, doors or no doors; counted after it)
      const cv = Garage3D.cur, G = cv.v.body.geometry, U = G.userData, p = G.attributes.position.array, p0 = Float32Array.from(p), calls0 = Garage3D.renderer.info.render.calls;
      const P = GarOdp.popis(p, G.attributes.color.array, U.ranges, M), out = { doors: {}, shut: [], wins: {}, moved: {} };
      for (const v of P.vrata) { if (v.odpre) out.doors[v.ime] = Garage3D.openPart(v.ime); else out.shut.push([v.ime, !!v.razlog]); }
      const ws0 = Garage3D.winState, keys = Object.keys(ws0).filter(k => k !== 'tint'); for (const k of keys) out.wins[k] = Garage3D.win(k);
      __garage.advance(2.5); out.open = Garage3D.openAll; out.ws = Garage3D.winState; out.calls1 = Garage3D.renderer.info.render.calls; out.calls0 = calls0; out.hb = (Garage3D.cur.v.body.geometry.userData.__hrbt || {}).mesh ? 1 : 0;
      { const S = U.__notr, m = S && S.mesh, D = S && S.D; out.notr = !m ? null : { tri: m.geometry.attributes.position.count / 3, par: m.parent === cv.v.body, mat: m.material === cv.v.body.material, sh: m.castShadow, mov: Object.keys(S.mov).filter(k => /^door/.test(k)).sort().join(','), bk: Object.keys(S.mov).filter(k => !/^door/.test(k)).join(','), own: [...new Set(D.own.filter(Boolean))].sort().join(','),
        trn: (() => { const a = m.geometry.attributes.position.array; let k = 0, s = 0; for (let i = 0; i < D.n; i++) { const d = Math.hypot(a[i * 3] - D.pos[i * 3], a[i * 3 + 1] - D.pos[i * 3 + 1], a[i * 3 + 2] - D.pos[i * 3 + 2]); if (D.own[i]) { if (d > 0.02) k++; } else if (d > 0) s++; } return [k, D.own.filter(Boolean).length, s]; })() }; }
      let mv = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) mv++; out.mv = mv;
      out.sipe = P.sipe.filter(s => s.nacin === 'spust' || s.nacin === 'odklop').length; out.keys = keys.length;
      Garage3D.openPart(null); for (const k of keys) if (Garage3D.winState[k] > 0) Garage3D.win(k); __garage.advance(3);
      let diff = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) diff++; out.diff = diff; out.ws2 = Garage3D.winState; out.open2 = Garage3D.openAll; out.calls2 = Garage3D.renderer.info.render.calls;
      out.cut = !!U.__cut; out.left = cv.v.body.children.filter(m => m.isMesh && m.geometry && m.geometry.attributes.aIn && m.material === cv.v.body.material).length; out.vd = Object.keys(U.__vd || {});
      if (own) { out.rng = ['door2L', 'door2R'].every(k => !!U.ranges[k]); out.alone = [];   // (each rear door by itself: the other three stay shut)
        for (const k of ['door2L', 'door2R']) { const ok = Garage3D.openPart(k); __garage.advance(2.5); out.alone.push([k, ok, Garage3D.openAll]); Garage3D.openPart(null); __garage.advance(3); }
        let d = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) d++; out.diff += d; }
      return out; }, { id, own: OWN.includes(id) });
    const dn = Object.keys(r.doors), wn = Object.keys(r.wins), nx = (NOTR.includes(id) ? 1 : 0) + r.hb;   // (r.hb: the backs of the open lids' panes, one mesh while they are open: P2o)
   
    T.check(`${id}: every door opens (${dn.join(', ')})${r.shut.length ? '; shut with a reason: ' + r.shut.map(s => s[0]).join(', ') : ''}`, dn.length >= 2 && dn.every(n => r.doors[n] === true && r.open[n] === 1) && r.shut.every(s => s[1]), JSON.stringify([r.doors, r.open, r.shut]));
    T.check(`${id}: every window opens (${wn.join(', ')}), as many as the list has`, wn.length >= 2 && wn.every(k => r.wins[k] === 1 && r.ws[k] === 1) && r.keys === r.sipe && r.mv > 100, JSON.stringify([r.wins, r.ws, r.keys, r.sipe, r.mv]));
    T.check(`${id}: the draw calls the same, opened and shut (${r.calls0}${r.cut ? '; the cut doors open: ' + r.calls1 : ''})`, (r.cut ? r.calls1 - nx > r.calls0 && r.calls1 - nx <= r.calls0 + 2 : r.calls1 - nx === r.calls0) && r.calls2 === r.calls0 && r.cut === CUT.includes(id) && !r.left, `${r.calls0} ${r.calls1} ${r.calls2} ${r.cut} ${r.left}`);
    if (CUT.includes(id)) T.check(`${id}: the rear doors open on their own (door2L, door2R)`, r.doors.door2L === true && r.doors.door2R === true && r.vd.includes('door2L') && r.ws.door2L === 1 && r.ws.door2R === 1, JSON.stringify([r.doors, r.vd, r.ws]));
    if (OWN.includes(id)) { T.check(`${id}: the rear doors, parts of their own (door2L, door2R), open with their windows, nothing cut out of the shell`, r.rng && r.doors.door2L === true && r.doors.door2R === true && r.open.door2L === 1 && r.open.door2R === 1 && r.ws.door2L === 1 && r.ws.door2R === 1 && !r.vd.length && !r.cut, JSON.stringify([r.rng, r.doors, r.open, r.ws, r.vd, r.cut]));
      T.check(`${id}: each rear door opens on its own, the other doors stay shut`, r.alone.length === 2 && r.alone.every(([k, ok, o]) => ok === true && o[k] === 1 && Object.keys(o).every(q => q === k || !(o[q] > 0))), JSON.stringify(r.alone));
      T.check(`${id}: the same draw calls with all the doors open and shut (the backs of their panes: one)`, r.calls1 - r.hb === r.calls0 && r.calls2 === r.calls0, `${r.calls0} ${r.calls1} ${r.calls2}`); }
    if (NOTR.includes(id)) T.check(`${id}: an interior for the garage while the doors are open (${r.notr && r.notr.tri} triangles, one draw call), the trim turns with its door`, !!r.notr && r.notr.tri > 300 && r.notr.tri < 1200 && r.notr.par && r.notr.mat && !r.notr.sh && r.notr.own === dn.filter(n => /^door/.test(n)).sort().join(',') && r.notr.mov === r.notr.own && r.notr.trn[0] > r.notr.trn[1] * 0.9 && r.notr.trn[2] === 0, JSON.stringify(r.notr));
    else T.check(`${id}: no interior added (it has its own)`, r.notr === null, JSON.stringify(r.notr));
    T.check(`${id}: all shut again, every vertex where it was`, r.diff === 0 && Object.keys(r.ws2).every(k => k === 'tint' || r.ws2[k] === 0) && !Object.values(r.open2).some(k => k > 0), JSON.stringify([r.diff, r.ws2, r.open2]));
  }

  // 2. real taps on the Zlatica: a rear door (cut out of the shell), a pop-out rear side window
  const tp = await page.evaluate(async () => { const g = __garage; g.S.cars.zlatica.own = true; g.pickCar('zlatica');   // (the garage's own car on the table: a part's menu previews the garage's car)
    const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy || Garage3D.moving) && t < 60); };
    const find = (f) => { for (let y = 150; y < 620; y += 4) for (let x = 6; x < 406; x += 4) { const h = Garage3D.pick(x, y); if (h && f(h)) return [x, y]; } return null; };
    const R = {}; await adv(1.5);
    // (K1388, 30. 12., js/garage-klik.js: the first tap on a door, a lid or a window already opens it and chooses the part; the next one shuts it)
    const tap = async (f) => { await adv(0.75); const p = find(f); if (!p) return null; const h = Garage3D.pick(...p); g.onTap(...p); await adv(2); return { key: h.key, part: h.part }; };
    const rear = (h) => h.key === 'car:door' && /^door2/.test(h.part || ''), pop = (h) => h.key === 'car:win' && /^S[LR]$/.test(h.part || '');
    R.car = Garage3D.cur.M.id; R.d1 = await tap(rear); R.o1 = Garage3D.openAll; R.menu1 = GarageKlik.M.st.el;
    GarageKlik.back(); Garage3D.openPart(null); await adv(2); R.o2 = Garage3D.openAll;
    R.w1 = await tap(pop); R.s1 = Garage3D.winState; R.w2 = await tap(pop); R.s2 = Garage3D.winState;
    GarageKlik.back(); await adv(1); return R; });
  T.check('a tap on a rear door of the Zlatica: the door opens (the garage\'s own tap), shut again by openPart()', tp.car === 'zlatica' && !!tp.d1 && tp.o1[tp.d1.part] === 1 && !Object.values(tp.o2).some(k => k > 0), JSON.stringify([tp.d1, tp.o1, tp.menu1, tp.o2]));
  T.check('a tap on a rear side window: it pops out, a second tap shuts it', !!tp.w1 && tp.s1[tp.w1.part] === 1 && !!tp.w2 && tp.s2[tp.w1.part] === 0, JSON.stringify([tp.w1, tp.s1, tp.w2, tp.s2]));

  // 3. damage and parts
  const dm = await page.evaluate(() => { const g = __garage, cv = Garage3D.cur, v = cv.v, G = v.body.geometry, p = G.attributes.position.array, c = G.attributes.color.array, R = {};
    R.src = Garage3D.winState && ((G.userData.__vd || {}).door2L || {}).src;
    const p0 = Float32Array.from(p); v.winBroken = v.winBroken || [0, 0, 0, 0]; const b0 = v.winBroken[2]; v.winBroken[2] = 1;
    R.brokenL = [Garage3D.win('doorL'), Garage3D.win('door2L'), Garage3D.win('SL')]; R.okR = Garage3D.win('SR'); g.advance(1.5); v.winBroken[2] = b0; R.sr = Garage3D.winState.SR; Garage3D.win('SR'); g.advance(1.5);
    const dead = v.kit.dead || (v.kit.dead = {}), d0 = dead.doorL; dead.doorL = 1; R.deadL = Garage3D.openPart('doorL'); R.deadW = Garage3D.win('doorL'); R.liveR = Garage3D.openPart('doorR'); dead.doorL = d0; const s0 = dead[R.src]; dead[R.src] = 1; R.dead2 = [Garage3D.openPart('door2L'), Garage3D.win('door2L')]; dead[R.src] = s0; g.advance(2); Garage3D.openPart(null); g.advance(2.5);
    let diff = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) diff++; R.diff = diff;
    // (the tint: the glass darkened; a window moved and back, the colours of the glass as they were with the tint on)
    let nm = 0; for (let n = 1; n <= 16 && !nm; n++) { const f = DELI.effect('zatemnitev', n); if (f && f.tint > 0.3) nm = n; }
    if (nm) { Garage3D.show(Object.assign({}, cv.spec, { deli: Object.assign({}, cv.spec.deli, { zatemnitev: nm }) })); g.advance(0.5); const c2 = Garage3D.cur, cc = c2.v.body.geometry.attributes.color.array, c1 = Float32Array.from(cc);
      Garage3D.win('door2L'); Garage3D.win('SL'); g.advance(1.5); const up = [Garage3D.winState.door2L, Garage3D.winState.SL]; Garage3D.win('door2L'); Garage3D.win('SL'); g.advance(1.5);
      let cd = 0; for (let i = 0; i < cc.length; i++) if (cc[i] !== c1[i]) cd++; R.tint = { nm, cd, up, on: Garage3D.winState.tint }; }
    return R; });
  T.check('a broken window does not move (the left side broken: its three windows stay, the right one opens)', dm.brokenL.every(x => x == null) && dm.okR === 1 && dm.sr === 1, JSON.stringify(dm));
  T.check('a torn-off door does not open, the other does; all shut, every vertex where it was', dm.deadL === false && dm.deadW == null && dm.liveR === true && dm.diff === 0, JSON.stringify([dm.deadL, dm.deadW, dm.liveR, dm.diff]));
  T.check('the part that carries a rear door torn off (the Zlatica): neither the door opens nor its window goes down', !!dm.src && dm.dead2[0] === false && dm.dead2[1] == null, JSON.stringify([dm.src, dm.dead2]));
  T.check('the tinted glass: its windows open, the tint stays on the glass moved and put back', !!dm.tint && dm.tint.on > 0.2 && dm.tint.up[0] === 1 && dm.tint.up[1] === 1 && dm.tint.cd === 0, JSON.stringify(dm.tint || null));

  // 2b. real taps on the Kozorog: a rear door (a part of its own) opens alone; its window goes down and up
  const kz = await page.evaluate(async () => { const g = __garage; g.S.cars.kozorog.own = true; g.pickCar('kozorog');
    const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy || Garage3D.moving) && t < 60); };
    const find = (f) => { for (let y = 150; y < 620; y += 4) for (let x = 6; x < 406; x += 4) { const h = Garage3D.pick(x, y); if (h && f(h)) return [x, y]; } return null; };
    const R = {}; await adv(1.5);
    const tap = async (f) => { await adv(0.75); const p = find(f); if (!p) return null; const h = Garage3D.pick(...p); g.onTap(...p); await adv(2); return { key: h.key, part: h.part }; };
    const p0 = Float32Array.from(Garage3D.cur.v.body.geometry.attributes.position.array);
    R.car = Garage3D.cur.M.id; R.w1 = await tap(h => h.key === 'car:win' && /^door2/.test(h.part || '')); R.s1 = Garage3D.winState; R.w2 = await tap(h => h.key === 'car:win' && /^door2/.test(h.part || '')); R.s2 = Garage3D.winState;
    R.d1 = await tap(h => h.key === 'car:door' && /^door2/.test(h.part || '')); R.o1 = Garage3D.openAll; R.f1 = await tap(h => h.key === 'car:door' && /^door[LR]$/.test(h.part || '')); R.o2 = Garage3D.openAll;
    GarageKlik.back(); Garage3D.openPart(null); await adv(2.5); R.o3 = Garage3D.openAll; const p = Garage3D.cur.v.body.geometry.attributes.position.array; let diff = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) diff++; R.diff = diff;
    return R; });
  T.check('a tap on a rear window of the Kozorog (its rear doors are parts of their own): it goes down, a second tap raises it', kz.car === 'kozorog' && !!kz.w1 && kz.s1[kz.w1.part] === 1 && !!kz.w2 && kz.s2[kz.w1.part] === 0, JSON.stringify([kz.w1, kz.s1, kz.w2, kz.s2]));
  T.check('a tap on a rear door of the Kozorog (a part of its own): it opens alone, the front doors stay shut; a tap on a front door opens that one too', !!kz.d1 && kz.o1[kz.d1.part] === 1 && !(kz.o1.doorL > 0) && !(kz.o1.doorR > 0) && !!kz.f1 && kz.o2[kz.f1.part] === 1 && kz.o2[kz.d1.part] === 1, JSON.stringify([kz.d1, kz.o1, kz.f1, kz.o2]));
  T.check('the Kozorog shut again: every vertex of the body exactly where it was', kz.diff === 0 && !Object.values(kz.o3).some(k => k > 0), JSON.stringify([kz.diff, kz.o3]));

  // 2c. the Vran (a side-hung rear door as high as the car, its glass set in it): a real tap on the rear door, seen from behind, opens
  // it with its glass, a second one shuts it, and one on the glass is the glass's own; the door torn off does not open. Its front and rear side doors are one range (doorL): torn
  // off, neither window goes down
  const vg = await page.evaluate(async () => { const g = __garage; g.S.cars.vran.own = true; g.pickCar('vran');
    const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy || Garage3D.moving) && t < 60); };
    const R = {}; await adv(1.5); { const q = Garage3D._dbg.rest; Garage3D._dbg.user.yaw = q.home.yaw + 4.4 - q.v.yaw; }   /* (4.4: at 5.0 the open door stands edge on to the camera at its one distance; the camera stays as the player turned it, another car or a tap too, K1388: the same view every time) */ await adv(0.5);
    const v = Garage3D.cur.v, b = v.body, G = b.geometry, p = G.attributes.position.array, n = G.attributes.normal.array, c = G.attributes.color.array, U = G.userData, p0 = Float32Array.from(p), n0 = Float32Array.from(n);
    // (the draw calls with nothing left out at the edge of the picture: the camera sways a little at rest, and a thing of the room at the
    // edge came and went with it, 71 or 70 calls with the same doors)
    let top = b; while (top.parent) top = top.parent;
    const calls = () => { const off = []; top.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; off.push(o); } }); Garage3D.renderer.info.reset(); g.advance(0.02); const k = Garage3D.renderer.info.render.calls; for (const o of off) o.frustumCulled = true; return k; };
    R.car = Garage3D.cur.M.id; R.c0 = calls(); for (let k = 0; k < 12; k++) { await adv(0.5); const k1 = calls(); if (k1 === R.c0) break; R.c0 = k1; }   // (the car just put on the table: the scene at rest first)
    R.ws = Object.keys(Garage3D.winState); R.R = GarOdp.popis(p0, c, U.ranges, Garage3D.cur.M).sipe.filter(s => s.id === 'R').map(s => s.nacin);
    const r = U.ranges.tailgate, gl = []; for (let i = r.o[0]; i < r.o[1]; i += 3) if (GarOdp.isGl(c, i * 3) && GarOdp.isGl(c, i * 3 + 3) && GarOdp.isGl(c, i * 3 + 6)) gl.push(i); R.gl = gl.length;
    // (a point of the screen on the glass: the middle of one of its triangles, where the garage's own pick finds the rear door)
    const glass = (key) => { const cam = Garage3D.camera, V = cam.position.constructor, el = Garage3D.renderer.domElement.getBoundingClientRect(); b.updateWorldMatrix(true, false); cam.updateMatrixWorld();
      for (const i of gl) { const q = new V(0, 0, 0); for (let k = 0; k < 9; k++) q.setComponent(k % 3, q.getComponent(k % 3) + p[i * 3 + k] / 3); q.applyMatrix4(b.matrixWorld).project(cam);
        const x = el.left + (q.x + 1) / 2 * el.width, y = el.top + (1 - q.y) / 2 * el.height; if (x < 6 || x > 406 || y < 100 || y > 640) continue; const h = Garage3D.pick(x, y); if (h && h.key === key) return [x, y]; }
      if (key !== 'car:win') for (let y = 150; y < 620; y += 4) for (let x = 6; x < 406; x += 4) { const h = Garage3D.pick(x, y); if (h && h.key === key && h.part === 'tailgate') return [x, y]; } return null; };
    const tap = async (key) => { await adv(0.75); const q = glass(key); if (!q) return null; g.onTap(...q); await adv(2.5); return q; };
    const zapri = async () => { const m = GarageKlik.M.st.el; GarageKlik.back(); await adv(2.5); return m; };
    const st = () => { let m = 0, d = 0, e = 0; for (const i of gl) for (let k = 0; k < 9; k += 3) if (Math.hypot(p[i * 3 + k] - p0[i * 3 + k], p[i * 3 + k + 1] - p0[i * 3 + k + 1], p[i * 3 + k + 2] - p0[i * 3 + k + 2]) > 0.02) m++; for (let i = 0; i < p.length; i++) { if (p[i] !== p0[i]) d++; if (n[i] !== n0[i]) e++; } return { glass: m, p: d, n: e, open: Garage3D.openAll.tailgate || 0, calls: calls() }; };
    const dead = v.kit.dead || (v.kit.dead = {}), d0 = dead.tailgate; dead.tailgate = 1; R.dead = Garage3D.openPart('tailgate'); dead.tailgate = d0;
    const l0 = dead.doorL; dead.doorL = 1; R.deadW = [Garage3D.win('doorL'), Garage3D.win('door2L')]; dead.doorL = l0; R.src = (U.__vd.door2L || {}).src; await adv(0.5); R.a = st();
    R.t0 = await tap('car:win'); R.pane = GarageKlik.M.st.sipa; R.menu0 = await zapri(); R.g = st(); R.t1 = await tap('car:trunk'); R.menu = await zapri(); R.b = st();   // (the choices of the boot lid's part shut first: its blue outline draws the part once more, so the calls without it; the camera where it was, K1388)
    R.t2 = await tap('car:trunk'); await zapri(); R.c = st(); Garage3D.openPart(null); await adv(2.5); return R; });
  T.check('the Vran: its rear glass goes with the door (no window of its own); a rear door torn off does not open', vg.car === 'vran' && vg.gl > 0 && !vg.ws.includes('tailgate') && vg.R.join() === 'z vrati' && vg.dead === false, JSON.stringify(vg));
  T.check('the Vran: a tap on the rear glass is the glass\'s (P2m): the menu of the films, that pane, the door stays shut', !!vg.t0 && vg.menu0 === 'zatemnitev' && vg.pane === 'zadaj' && vg.g.open === 0 && vg.g.p === 0, JSON.stringify(vg));
  T.check('the Vran: a tap on the rear door opens it and the glass turns with it, one draw call more (the back of its pane, P2o)', !!vg.t1 && vg.menu === 'prtljaznik' && vg.b.open === 1 && vg.b.glass > vg.gl * 3 * 0.9 && vg.b.calls === vg.c0 + 1, JSON.stringify(vg));
  T.check('the Vran: a second tap on it shuts the door, every vertex and normal as they were', !!vg.t2 && vg.c.open === 0 && vg.c.p === 0 && vg.c.n === 0 && vg.c.calls === vg.c0, JSON.stringify(vg));
  T.check('the Vran: the front and the rear side door in one range, torn off: neither window goes down', vg.src === 'doorL' && vg.deadW.every(x => x == null) && vg.a.p === 0, JSON.stringify([vg.src, vg.deadW, vg.a]));

  // 2d. real taps on the boot door of the cars the shop sells no other boot door for (review of #2279, B): the door opens on its hinge,
  // no word »tega dela nima«; a second tap shuts it
  for (const id of ['kozorog', 'medved', 'mrozdirka', 'tur', 'vran']) {
    const bt = await page.evaluate(async (id) => { const g = __garage; g.S.cars[id].own = true; g.pickCar(id);
      const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(r => setTimeout(r, 0)); } while ((t < s || Garage3D.busy || Garage3D.moving) && t < 60); };
      const find = (f) => { for (let y = 150; y < 620; y += 4) for (let x = 6; x < 406; x += 4) { const h = Garage3D.pick(x, y); if (h && f(h)) return [x, y]; } return null; };
      const R = {}; await adv(1.5); { const q = Garage3D._dbg.rest; Garage3D._dbg.user.yaw = q.home.yaw + 5.0 - q.v.yaw; }   /* (the camera stays as the player turned it, another car or a tap too, K1388: the same view every time) */ await adv(0.5); const el = document.getElementById('g-toast'); el.className = 'g-toast'; el.textContent = '';
      const tap = async () => { await adv(0.75); const p = find(h => h.key === 'car:trunk' && /^(trunk|tailgate)$/.test(h.part || '')); if (!p) return null; const h = Garage3D.pick(...p); g.onTap(...p); await adv(2.5); return h.part; };
      R.car = Garage3D.cur.M.id; R.t1 = await tap(); R.o1 = Garage3D.openAll; R.word = /\bon\b/.test(el.className) ? el.textContent : '';
      R.t2 = await tap(); R.o2 = Garage3D.openAll; GarageKlik.back(); Garage3D.openPart(null); await adv(2.5); return R; }, id);
    T.check(id + ': a tap on the boot door opens it (no word that the car has no such part), a second tap shuts it', bt.car === id && !!bt.t1 && bt.o1[bt.t1] === 1 && !bt.word && bt.t2 === bt.t1 && !(bt.o2[bt.t1] > 0), JSON.stringify(bt));
  }

  // 2e. the rear doors of the Zlatica and the Mrmot (no range of their own) with each side spoiler (the aero kit before 26. 12. 2026) (review of #2279, A): the
  // sills' triangles cross the doors' edge, the doors are cut out and open all the same; shut again, the body as it was
  for (const id of ['zlatica', 'mrmot']) {
    const ar = await page.evaluate(async (id) => { const g = __garage, M = Core.MODELS.find(m => m.id === id), out = [];
      for (const ae of [2, 3, 5, 6, 7]) { Garage3D.show(Object.assign({}, Garage3D.cur.spec, { M, deli: Object.assign({}, Garage3D.cur.spec.deli, { spojler_strani: ae }) })); g.advance(0.5);
        const G = Garage3D.cur.v.body.geometry, p = G.attributes.position.array, p0 = Float32Array.from(p), drawn = DELI.clean({ spojler_strani: ae }, M).spojler_strani || 0;
        const a = !!Garage3D.openPart('door2L'), b = !!Garage3D.openPart('door2R'); g.advance(2.5); const o = Garage3D.openAll, cut = G.userData.__cut ? G.userData.__cut.src.length : 0;
        Garage3D.openPart(null); g.advance(2.5); let d = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) d++;
        out.push({ ae, drawn, a, b, L: o.door2L, R: o.door2R, cut, d }); }
      return out; }, id);
    T.check(id + ': both rear doors open with the side spoilers 2, 3, 5, 6, 7, cut out of the shell; shut, every vertex where it was', ar.length === 5 && ar.every(q => q.drawn === q.ae && q.a && q.b && q.L === 1 && q.R === 1 && q.cut > 0 && q.d === 0), JSON.stringify(ar));
  }

  // 5. the coach and the fire engine: panels cut out of the model (VOZ.plosce), at the size the garage draws the vehicle
  // (the tapped part's menu stays on the next vehicle and outlines its part there, one draw more of each mesh: shut before the calls are counted)
  for (const [id, doors, wins, yaws] of [['lastovka', ['door2R', 'doorR'], 22, [0.9, 2.2, 4.0, 5.4, 3.14, 0]], ['gasilec', ['doorL', 'doorR'], 13, [0.9, 2.2, 4.0, 5.4]]]) {
    const r = await page.evaluate(async ([id, yaws]) => { const g = __garage; g.S.cars[id].own = true; g.pickCar(id);
      const adv = async (s) => { let t = 0; do { g.advance(0.25); t += 0.25; await new Promise(q => setTimeout(q, 0)); } while ((t < s || Garage3D.busy) && t < 60); };
      const R = {}; await adv(4); g.closeMenu(); GarageKlik.back(); await adv(1); const cv = Garage3D.cur, b = cv.v.body, G = b.geometry, U = G.userData, p = G.attributes.position.array, p0 = Float32Array.from(p), cl = () => { let top = b; while (top.parent) top = top.parent; const off = []; top.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; off.push(o); } }); Garage3D.renderer.info.reset(); g.advance(0.02); const k = Garage3D.renderer.info.render.calls; for (const o of off) o.frustumCulled = true; return k; };   // (nothing left out at the edge of the picture, as for the Vran)
     
      const diff = () => { let d = 0; for (let i = 0; i < p.length; i++) if (p[i] !== p0[i]) d++; return d; }, kids = () => b.children.filter(m => m.isMesh && m.material === b.material).length;
      const zapri = async () => { g.closeMenu(); GarageKlik.back(); Garage3D.openPart(null); for (const k of Object.keys(Garage3D.winState)) if (k !== 'tint' && Garage3D.winState[k] > 0) Garage3D.win(k); await adv(3); };
      R.car = Garage3D.cur.M.id; R.k0 = kids(); R.c0 = cl(); const P = GarOdp.popis(p, G.attributes.color.array, U.ranges, cv.M, null, Render.garageK(cv.M));
      R.d = P.vrata.filter(v => v.odpre && !v.roleta && !v.pokrov).map(v => v.ime).sort(); R.dOk = R.d.map(n => Garage3D.openPart(n));
      const keys = Object.keys(Garage3D.winState).filter(k => k !== 'tint'); R.keys = keys; R.wOk = keys.map(k => Garage3D.win(k)); await adv(3);
      R.open = R.d.map(n => Garage3D.openAll[n]); R.ws = keys.map(k => Garage3D.winState[k]); R.k1 = kids(); R.c1 = cl(); R.notr = U.__notr && U.__notr.mesh ? U.__notr.mesh.geometry.attributes.position.count / 3 : 0;
      // (the inner side of an open cover has gone with it: at least 20 cm, its hinge edge a few cm; what belongs to no part has stayed)
      { const D = GarOdp.notr(cv.M.id, Render.garageK(cv.M)), q = U.__notr.mesh.geometry.attributes.position.array, k = Render.garageK(cv.M), M = {}; R.mir = 0; for (let i = 0; i < D.n; i++) { const w = D.own[i], d = Math.hypot(q[i * 3] - D.pos[i * 3], q[i * 3 + 1] - D.pos[i * 3 + 1], q[i * 3 + 2] - D.pos[i * 3 + 2]) / k; if (!w) R.mir = Math.max(R.mir, d); else { const m = M[w] || (M[w] = [9, 0]); m[0] = Math.min(m[0], d); m[1] = Math.max(m[1], d); } }
        R.obl = Object.fromEntries(Object.entries(M).map(([n, m]) => [n, m.map(v => +v.toFixed(3))])); }
      await zapri(); R.diff = diff(); R.k2 = kids(); R.c2 = cl(); R.left = Object.values(Garage3D.openAll).some(k => k > 0) || keys.some(k => Garage3D.winState[k] > 0);
      // (the real taps: the vehicle turned until the part is on the screen)
      const tap = async (f) => { for (const y of yaws) { g.closeMenu(); Garage3D._dbg.user.yaw = y; await adv(1.5);
        for (let y1 = 110; y1 < 640; y1 += 4) for (let x = 6; x < 406; x += 4) { const h = Garage3D.pick(x, y1); if (h && f(h)) { g.onTap(x, y1); await adv(2.5); const r = { key: h.key, part: h.part, menu: g.menu ? g.menu.el : null, tint: g.shows('zatemnitev') }; r.k = st(r); g.onTap(x, y1); await adv(2.5); r.k2 = st(r); return r; } } } return null; };
      const st = (h) => h && (/^door/.test(h.part) && h.key === 'car:door' ? Garage3D.openAll[h.part] : Garage3D.winState[h.part]);
      R.t = {}; for (const [n, f] of id === 'lastovka' ? [['krilo', h => h.key === 'car:door' && /^door2?R$/.test(h.part || '')], ['okno', h => /^S[1-7][LR]$/.test(h.part || '')], ['prtljažni prostor', h => /^PR[1-3][LR]$/.test(h.part || '')], ['pokrov motorja', h => h.part === 'MOT']] : [['roleta', h => /^RO[1-3][LR]$/.test(h.part || '')], ['zadnja roleta', h => h.part === 'ROZ'], ['spodnja omara', h => /^OM[12][LR]$/.test(h.part || '')], ['vrata', h => h.key === 'car:door']]) {
        // (a cover or a shutter: tapped as if the shop sold the window tint for this vehicle, else no tint menu could open and the check below would say nothing)
        const has0 = DELI.has, pokrov = !/^(krilo|okno|vrata)$/.test(n); if (pokrov) DELI.has = (el) => el !== 'zatemnitev' && has0.call(DELI, el);
        const h = await tap(f); DELI.has = has0; R.t[n] = [h, h && h.k]; await zapri(); }
      R.diff2 = diff(); return R; }, [id, yaws]);
    T.check(`${id}: every door and every window or shutter opens (${r.d.join(', ')}; ${r.keys.join(', ')})`, r.car === id && r.d.join() === doors.join() && r.dOk.every(x => x === true) && r.open.every(x => x === 1) && r.keys.length === wins && r.wOk.every(x => x === 1) && r.ws.every(x => x === 1), JSON.stringify(r));
    T.check(`${id}: shut again, every vertex where it was, no mesh and no draw call left over (${r.c0}, open ${r.c1})`, r.diff === 0 && r.diff2 === 0 && !r.left && r.k2 === r.k0 && r.c2 === r.c0 && r.c1 <= r.c0 + 3, JSON.stringify([r.diff, r.diff2, r.left, r.k0, r.k1, r.k2, r.c0, r.c1, r.c2]));
    T.check(`${id}: ${id === 'gasilec' ? 'shelves with the equipment behind the shutters and in the lower lockers' : 'luggage in the bays, the engine under its cover'}, for the garage only (${r.notr} triangles)`, r.notr > 300 && r.notr < 1750, String(r.notr));
    { const im = Object.keys(r.obl), hoc = r.keys.filter(k => /^(PR|MOT|OM)/.test(k)).sort(); T.check(`${id}: the inner side of every open cover goes with the cover (${hoc.join(', ')})`, hoc.length > 3 && hoc.every(k => r.obl[k] && r.obl[k][0] < 0.12 && r.obl[k][1] > 0.2) && im.every(k => r.obl[k][1] > 0.1) && r.mir < 1e-4, JSON.stringify([r.obl, r.mir])); }
    for (const [n, [h]] of Object.entries(r.t)) if (h && /^(PR|MOT|OM|RO)/.test(h.part)) T.check(`${id}: a tap on it opens no menu, not even with the window tint for sale: ${n}`, h.menu === null && h.tint === true, JSON.stringify(h));
    for (const [n, [h, k]] of Object.entries(r.t)) T.check(`${id}: a real tap opens it: ${n}${h ? ' (' + h.part + ')' : ''}`, !!h && k === 1, JSON.stringify([h, k]));
    for (const [n, [h]] of Object.entries(r.t)) if (h && /^(PR|MOT|OM)/.test(h.part)) T.check(`${id}: a second tap on the same place shuts it: ${n}`, h.k2 === 0, JSON.stringify(h));
  }

  T.check('zero page errors', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
