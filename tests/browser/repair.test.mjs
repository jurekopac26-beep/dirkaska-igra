// The pit stop's repair bit by bit (Render's repairStep, Core.REPAIR): a car wrecked on Pembrey (Core.wreckCar), then the
// crew's repair stepped through by hand (c.pitState 'repair', pitT over pitDur, one frame at each step). The car's view goes back to the
// car as new: the bodywork's points down to none off, the lost panels back one by one (some still off half-way), the panes' cracks off
// early, the soot off with the bodywork, the lamps, a kit car's wheels with the crew's tyre men; the same view all through (nothing built
// afresh), no more meshes drawn than the wreck or the car as new have; then Race.repairCar builds it afresh, whole. RAKETA (a kit vehicle)
// and KAZE RS (one of the 11); Core.repairU 0 outside a repair. Nastavitve mid-repair (Render.setCrash): the cars in the crew's hands keep
// their views and their repairs.
//   node tests/browser/repair.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('repair');
const srv = await serve();
const browser = await launch();
const US = [0, 0.1, 0.3, 0.5, 0.65, 0.8, 0.95];
// (the steps' rows go out as text, each made into text as soon as it is made: once on GitHub (4. 11. 2026, KAZE RS) the rows of u 0, 0.1,
// 0.65 and 0.8 came back with the last row's fractional numbers (u 0.95, d, char, scr) and their own whole ones (the panels, the cracks,
// the meshes of their u): the objects changed after they were made, by nothing in the test or the game (nothing else holds them), so
// below the page's code (the browser's engine or the transfer of the result))
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2 }, undefined, { seed: 777 });
  const ru = await page.evaluate(() => [Core.repairU({ pitState: 'stop', pitT: 1, pitDur: 2 }), Core.repairU({ pitState: 'repair', pitT: 1, pitDur: 2 }), Core.repairU({ pitState: 'repair', pitT: 3, pitDur: 2 }), Core.repairU({ pitState: 'done', pitT: 2, pitDur: 2 })]);
  T.check('Core.repairU: 0 outside a repair, pitT / pitDur (at most 1) in it', ru[0] === 0 && ru[1] === 0.5 && ru[2] === 1 && ru[3] === 0, JSON.stringify(ru));
  for (const id of ['raketa', 'kaze']) {
    // (the KAZE RS with »Odpadlo kolo: Dirka teče naprej«, S.wheelOver 0: since 13. 11. 2026 (paket-p K) the 11 older models are under the
    // wheel rule in a race at Vklop too, where a car at 80 % loses a wheel and the game is over (wheels.test.js 12); their wreck that burns
    // and is repaired in the pits is one of a race without the rule. The RAKETA keeps the rule: Core.wreckCar takes its wheels, its fire the rule's)
    const S0 = await page.evaluate((id) => { const g = window.__game, s = g.S.car; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.wheelOver = id === 'kaze' ? 0 : 1; return s; }, id);
    await startTrack(page, 'pembrey');
    const r = await page.evaluate((US) => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, g.S.camera, {});
      g.sim(1, true); Core.wreckCar(P); g.race.retire(P); P.wreck.stop = true; g.sim(0.5, true);   // (out and parked: only then on fire and sooted, render.js stood)
      for (let i = 0; i < 3; i++) fr();
      const v0 = Render.viewOf(P), kit = !!v0.kit;
      const meshes = (v) => { let n = 0; v.grp.traverseVisible(o => { if (o.isMesh) n++; }); return n; };
      const off = (v) => kit ? Object.keys(v.kit.dead).length : Object.keys(v.parts).filter(n => !v.parts[n].visible).length;
      const st = (u) => {
        const v = Render.viewOf(P), R = v.rep, a = v.body.geometry.attributes.position.array; let d = -1;
        if (R && R.P) { d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - R.P.p[i]); }
        return { u, same: v === v0, rep: !!R, idx: R && R.idx ? R.idx.length : 0, d: +d.toFixed(4), off: off(v), cracks: v.crack.filter(Boolean).length, lamps: v.lightBroken.reduce((s, q) => s + q, 0), lampsOut: !!v.lampsOut,
          char: v.charU ? +v.charU.value.w.toFixed(3) : 0, scr: v.scrU ? +v.scrU.value.toFixed(3) : 0, wheelsOff: v.wheelOff.reduce((s, q) => s + q, 0), wheelsShown: v.wf.concat(v.wr).every(w => w.visible),
          hubs: v.hubs.filter(h => h && h.visible).length, sag: !!v.sagQ, meshes: meshes(v) };
      };
      const wreck = { off: off(v0), cracks: v0.crack.filter(Boolean).length, lamps: v0.lightBroken.reduce((s, q) => s + q, 0), wheelsOff: v0.wheelOff.reduce((s, q) => s + q, 0), char: v0.charU ? v0.charU.value.w : 0, meshes: meshes(v0), dmg: P.dmg };
      P.pitState = 'repair'; P.pitDur = 4;
      const steps = [];
      for (const u of US) { P.pitT = u * P.pitDur; fr(); steps.push(JSON.stringify(st(u))); }   // (each row taken as text when it is made: see below)
      g.race.repairCar(P); P.pitState = 'done'; fr();
      const v1 = Render.viewOf(P); P.pitState = null; fr();
      const after = { fresh: v1 !== v0, rep: !!v1.rep, off: off(v1), cracks: v1.crack.filter(Boolean).length, lamps: v1.lightBroken.reduce((s, q) => s + q, 0), wheelsOff: v1.wheelOff.reduce((s, q) => s + q, 0), meshes: meshes(v1),
        ownGone: !v0.grp.parent };
      g.resume();
      return { kit, wreck, steps: steps.map(q => JSON.parse(q)), after };
    }, US);
    await page.evaluate((s) => { const g = window.__game; g.S.car = s; g.S.wheelOver = 1; }, S0);
    const S = r.steps, at = (u) => S.find(q => q.u === u), name = id === 'raketa' ? 'RAKETA' : 'KAZE RS';
    console.log(`${name}: wreck ${JSON.stringify(r.wreck)}`);
    for (const q of S) console.log(`  u ${q.u}: ${JSON.stringify(q)}`);
    console.log(`  after: ${JSON.stringify(r.after)}`);
    T.check(`${name}: the wreck is a wreck (parts off, the bodywork bent, sooted)`, r.wreck.off >= 2 && S[0].idx > 0 && S[0].d > 0 && r.wreck.char > 0 && (!r.kit || r.wreck.wheelsOff > 0), JSON.stringify(r.wreck) + ` idx ${S[0].idx}`);
    T.check(`${name}: the same view all through the repair, repairing`, S.every(q => q.same && q.rep), S.map(q => +q.same + '' + +q.rep).join(' '));
    T.check(`${name}: the bodywork goes back step by step (never further off), as new at the end`, S.every((q, i) => !i || q.d <= S[i - 1].d + 1e-6) && at(0.3).d < S[0].d && at(0.5).d < at(0.3).d && at(0.95).d === 0, S.map(q => q.d).join(' > '));
    T.check(`${name}: the lost panels come back one by one (some still off half-way), all of them`, S.every((q, i) => !i || q.off <= S[i - 1].off) && at(0.65).off > 0 && at(0.65).off < r.wreck.off && at(0.95).off === 0, S.map(q => q.off).join(' > '));
    T.check(`${name}: the panes' cracks off early`, (!r.wreck.cracks || S[0].cracks > 0) && S.filter(q => q.u >= 0.1).every(q => q.cracks === 0), S.map(q => q.cracks).join(' > '));
    T.check(`${name}: the soot and the scratches gone with the bodywork`, S[0].char > 0 && S.every((q, i) => !i || q.char <= S[i - 1].char) && at(0.65).char === 0 && at(0.65).scr === 0, S.map(q => q.char + '/' + q.scr).join(' > '));
    T.check(`${name}: the lamps lit again (all of them once every panel is back)`, at(0.95).lamps === 0 && !at(0.95).lampsOut && (r.kit || at(0.65).lamps === 0), S.map(q => q.lamps + (q.lampsOut ? '*' : '')).join(' > '));
    if (r.kit) T.check(`${name}: the wheels back on with the crew's tyre men (u ${0.46}), the hubs hidden, no sag`, at(0.3).wheelsOff > 0 && S.filter(q => q.u >= 0.5).every(q => !q.wheelsOff && q.wheelsShown && !q.hubs && !q.sag), S.map(q => q.wheelsOff + (q.wheelsShown ? '' : 'h') + (q.sag ? 's' : '')).join(' > '));
    T.check(`${name}: no more meshes drawn than the wreck or the car as new`, S.every(q => q.meshes <= Math.max(r.wreck.meshes, r.after.meshes)), `wreck ${r.wreck.meshes}, new ${r.after.meshes}: ` + S.map(q => q.meshes).join(' '));
    T.check(`${name}: Race.repairCar builds it afresh, whole (the old view freed)`, r.after.fresh && !r.after.rep && r.after.off === 0 && r.after.cracks === 0 && r.after.lamps === 0 && r.after.wheelsOff === 0 && r.after.ownGone, JSON.stringify(r.after));
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  await page.close();   // (done with it: a race left running there slows the next page's load past openGame's 3 minutes on a busy machine)

  // Razbijanje · nov način (xBody on): the player's denser body and its broken glass (KOLIBRI) repaired the same
  // way: towards its own body as built (never the model's coarser one: no NaN at any step), the table's glass back in the body with the
  // panes (its overlay hidden, the cut triangles drawn again)
  {
    const { page: pg, errors: er, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, xBody: 1, xPaint: 1, carDet: 'normal' }, undefined, { seed: 777 });
    await pg.evaluate(() => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'kolibri'); });
    await startTrack(pg, 'pembrey');
    const x = await pg.evaluate((US) => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, g.S.camera, {});
      g.sim(1, true); for (const h of [[0.3, 1, 0], [0.15, 0.45, -1], [0.3, -1, 0], [0.15, 0, 1]]) { Core.applyDamage(P, h[0], h[1] * P.m.len / 2, h[2] * P.m.wid / 2); fr(); }
      for (let k = 0; k < 12 && !P.winOut[0]; k++) { Core.applyDamage(P, 0.1, P.m.len / 2, 0); fr(); }   // (till the windscreen breaks: winOut)
      for (let i = 0; i < 3; i++) fr();
      const v0 = Render.viewOf(P), I = Render.crashInfo().cars.find(q => q.player);
      const nan = () => { const a = Render.viewOf(P).body.geometry.attributes; let n = 0; for (const k of ['position', 'normal']) for (const q of a[k].array) if (!Number.isFinite(q)) n++; return n; };
      const pre = { id: P.m.id, xOn: !!I.xOn, xd: I.xd, xt: !!I.xt, cut: !!v0.xtCut, overlay: !!(v0.xtO && v0.xtO.mesh.visible), nan: nan() };
      P.pitState = 'repair'; P.pitDur = 4; const steps = [];
      for (const u of US) { P.pitT = u * P.pitDur; fr(); const v = Render.viewOf(P); steps.push(JSON.stringify({ u, same: v === v0, rep: !!v.rep, P: !!(v.rep && v.rep.P), nan: nan(), cut: !!v.xtCut, overlay: !!(v.xtO && v.xtO.mesh.visible) })); }
      g.race.repairCar(P); P.pitState = 'done'; fr(); P.pitState = null; fr();
      g.resume();
      return { pre, steps: steps.map(q => JSON.parse(q)), after: nan() };
    }, US);
    await ctx.close();
    console.log(`KOLIBRI (nov način): ${JSON.stringify(x.pre)}`); for (const q of x.steps) console.log(`  u ${q.u}: ${JSON.stringify(q)}`);
    T.check('KOLIBRI in the new crash mode: its dense body and broken table glass before the repair', x.pre.id === 'kolibri' && x.pre.xOn && x.pre.xd > 0 && x.pre.xt && x.pre.cut && x.pre.overlay && x.pre.nan === 0, JSON.stringify(x.pre));
    T.check('KOLIBRI in the new crash mode: repaired towards its own body (the same view, a target), no NaN at any step, none after', x.steps.every(q => q.same && q.rep && q.P && q.nan === 0) && x.after === 0, x.steps.map(q => `${q.u}:${q.P ? 'P' : '-'}${q.nan}`).join(' '));
    T.check('KOLIBRI in the new crash mode: the table\'s broken glass back with the panes (its overlay hidden, the cut triangles drawn again from u 0.1)', x.steps.filter(q => q.u >= 0.1).every(q => !q.cut && !q.overlay), x.steps.map(q => `${q.u}:${+q.cut}${+q.overlay}`).join(' '));
    T.check('KOLIBRI in the new crash mode: no page errors', !er.length, er.slice(0, 5).join(' | '));
  }

  // Nastavitve mid-repair (Render.setCrash: Detajli avtov with Podrobnosti poškodb, every race car's view built again): a car in the crew's
  // hands keeps its view, its repair goes on from where it was (the bodywork no further off, no panel back early), the player and three
  // rivals at once (a rival built again is one mesh for a frame); the stop's end builds each afresh in the new mode. Before it three other
  // rivals struck right at their boxes, the crew at work in the very next frame: the first knocks of a pile-up wait their turn, one rival a
  // frame, but not in the crew's hands (updateCars, xGo): the repair starts from all the damage
  {
    const { page: pg, errors: er, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, dmgDet: 1, carDet: 'normal' }, undefined, { seed: 777 });
    await startTrack(pg, 'pembrey');
    const x = await pg.evaluate(() => {
      const g = window.__game, P = g.race.player, CS = [P].concat(g.race.cars.filter(c => !c.isPlayer).slice(0, 3)); g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, g.S.camera, {});
      const dOf = (v) => { const R = v.rep, a = v.body.geometry.attributes.position.array; let d = -1; if (R && R.P) { d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - R.P.p[i]); } return +d.toFixed(4); };
      g.sim(1, true); fr(); const BS = g.race.cars.filter(c => !c.isPlayer).slice(3, 6); for (const c of BS) { Core.wreckCar(c); c.pitState = 'repair'; c.pitDur = 4; c.pitT = 0; } fr();
      const box = BS.map(c => { const v = Render.viewOf(c); return { rep: !!v.rep, d: dOf(v), off: Object.keys(v.parts).filter(n => !v.parts[n].visible).length, wait: (c.dents ? c.dents.length : 0) + (v.dRe ? v.dRe.length : 0) }; });
      for (const c of BS) { g.race.repairCar(c); c.pitState = 'done'; } fr(); for (const c of BS) c.pitState = null; fr();
      for (const c of CS) Core.wreckCar(c); g.sim(0.5, true); for (let i = 0; i < 6; i++) fr();
      const V0 = CS.map(c => Render.viewOf(c)), I0 = Render.crashInfo(), other = CS.length, V8 = Render.viewOf(g.race.cars.filter(c => CS.indexOf(c) < 0)[0]);
      const st = (tag) => JSON.stringify({ tag, cars: CS.map((c, k) => { const v = Render.viewOf(c), a = v.body.geometry.attributes.position.array;
        return { same: v === V0[k], rep: !!v.rep, d: dOf(v), off: Object.keys(v.parts).filter(n => !v.parts[n].visible).length, verts: a.length / 3, dRe: v.dRe ? v.dRe.length : 0 }; }) });
      for (const c of CS) { c.pitState = 'repair'; c.pitDur = 4; }
      const steps = [];
      for (const u of [0, 0.3]) { for (const c of CS) c.pitT = u * c.pitDur; fr(); steps.push(st('u ' + u)); }
      Render.setCrash(Object.assign({}, I0.XC, { detail: I0.XC.detail === 'full' ? 'lite' : 'full' }));
      steps.push(st('switched')); fr(); steps.push(st('switched, a frame')); fr(); steps.push(st('switched, two'));
      const free = Render.viewOf(g.race.cars.filter(c => CS.indexOf(c) < 0)[0]) !== V8;   // (a car on the track: built again at once, as ever)
      for (const u of [0.5, 0.95]) { for (const c of CS) c.pitT = u * c.pitDur; fr(); steps.push(st('u ' + u)); }
      for (const c of CS) { g.race.repairCar(c); c.pitState = 'done'; } fr(); for (const c of CS) c.pitState = null; fr();
      const I1 = Render.crashInfo(), after = CS.map((c, k) => { const v = Render.viewOf(c); return { fresh: v !== V0[k], rep: !!v.rep, dRe: v.dRe ? v.dRe.length : 0, verts: v.body.geometry.attributes.position.count, off: Object.keys(v.parts).filter(n => !v.parts[n].visible).length }; });
      g.resume();
      return { box, was: I0.XC.detail, now: I1.XC.detail, n: other, free, steps: steps.map(q => JSON.parse(q)), after };
    });
    await ctx.close();
    console.log(`Nastavitve mid-repair (${x.was} > ${x.now}, ${x.n} cars):`); for (const q of x.steps) console.log(`  ${q.tag}: ${JSON.stringify(q.cars)}`); console.log(`  after: ${JSON.stringify(x.after)}`);
    T.check('Three rivals struck at their boxes, the crew at work in the next frame: none of the damage left waiting, each repaired from all of it', x.box.length === 3 && x.box.every(q => q.rep && q.d > 0 && q.off >= 2 && !q.wait), x.box.map(q => `${+q.rep} ${q.d}/${q.off} waiting ${q.wait}`).join(' | '));
    const at = (t) => x.steps.find(q => q.tag === t).cars, A = at('u 0.3'), sw = ['switched', 'switched, a frame', 'switched, two'].map(at);
    T.check('Nastavitve mid-repair: four cars wrecked and in the crew\'s hands, the detail switched, a car on the track built again at once', x.n === 4 && x.was !== x.now && x.free && A.every(q => q.rep && q.d > 0 && q.off >= 2), `${x.was} > ${x.now}, free ${x.free}, ` + A.map(q => `${q.d}/${q.off}`).join(' '));
    T.check('Nastavitve mid-repair: each keeps its view and its repair as they were (the same bodywork, the same panels off, no dents to take again)', sw.every(S => S.every((q, k) => q.same && q.rep && q.d === A[k].d && q.off === A[k].off && q.verts === A[k].verts && !q.dRe)), sw.map(S => S.map(q => `${+q.same}${+q.rep} ${q.d}/${q.off}`).join(', ')).join(' | '));
    T.check('Nastavitve mid-repair: the repair goes on to the car as new (the bodywork back, every panel on)', at('u 0.5').every((q, k) => q.same && q.d < A[k].d && q.off <= A[k].off) && at('u 0.95').every(q => q.same && q.d === 0 && q.off === 0), at('u 0.95').map(q => `${q.d}/${q.off}`).join(' '));
    T.check('Nastavitve mid-repair: the stop\'s end builds each afresh in the new mode (another body, whole, no old dents waiting)', x.after.every((q, k) => q.fresh && !q.rep && !q.dRe && q.off === 0 && q.verts !== A[k].verts), JSON.stringify(x.after));
    T.check('Nastavitve mid-repair: no page errors', !er.length, er.slice(0, 5).join(' | '));
  }

  // The game as it is (no switch of the new crash mode): a kit car's broken pane is open (the user's choice of 14. 12. 2026: the whole pane
  // cracks at the blow, half of it falls out, more with the side's further damage) and the repair puts the glass back.
  {
    const { page: pg, errors: er, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, carDet: 'normal' }, undefined, { seed: 777 });
    await pg.evaluate(() => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'kolibri'); });
    await startTrack(pg, 'pembrey');
    const x = await pg.evaluate(() => {
      const g = window.__game, P = g.race.player; g.pause();
      const fr = () => Render.frame(1 / 60, 1, P, g.S.camera, {});
      g.sim(1, true); fr();
      const v0 = Render.viewOf(P), vis = () => !!(v0.xtO && v0.xtO.mesh.visible), n = () => (v0.xtO && v0.xtO.mesh.visible ? v0.xtO.g.drawRange.count : 0), st = () => (v0.xtP && v0.xtP.DL ? v0.xtP.DL.st : 0);   // (st: the share of the left door's pane out of its frame)
      const whole = { overlay: vis(), cut: !!v0.xtCut };
      let k = 0; while (!P.winOut[2] && k < 60) { Core.applyDamage(P, 0.05, 0, -P.m.wid / 2); k++; fr(); }
      for (let i = 0; i < 3; i++) fr();
      const first = { out: P.winOut.join(''), dmg: +P.dmg.toFixed(3), dz: +P.dz[2].toFixed(3), overlay: vis(), cut: !!v0.xtCut, idx: n(), st: st() };
      for (let i = 0; i < 12 && P.dz[2] < 0.42 + 0.31 && P.dmg < 0.9; i++) { Core.applyDamage(P, 0.05, 0, -P.m.wid / 2); fr(); }
      for (let i = 0; i < 3; i++) fr();
      const more = { dmg: +P.dmg.toFixed(3), dz: +P.dz[2].toFixed(3), overlay: vis(), idx: n(), st: st() };
      P.pitState = 'repair'; P.pitDur = 4; P.pitT = 0.5 * P.pitDur; fr();
      const mid = { overlay: vis(), cut: !!Render.viewOf(P).xtCut };
      g.race.repairCar(P); P.pitState = 'done'; fr(); P.pitState = null; fr();
      const v1 = Render.viewOf(P), after = { fresh: v1 !== v0, overlay: !!(v1.xtO && v1.xtO.mesh.visible), cut: !!v1.xtCut, out: P.winOut.join('') };
      g.resume();
      return { whole, first, more, mid, after };
    });
    await ctx.close();
    console.log(`KOLIBRI (razbita šipa, igra): ${JSON.stringify(x)}`);
    T.check('KOLIBRI in the game as it is: whole panes, no broken-glass overlay', !x.whole.overlay && !x.whole.cut, JSON.stringify(x.whole));
    T.check('KOLIBRI in the game as it is: the blow that breaks the left panes opens them (the panes cut from the body, the whole of the tempered pane out at once, K1627, its crumbs in the frame drawn)', x.first.out[2] === '1' && x.first.overlay && x.first.cut && x.first.idx > 0 && x.first.st === 1, JSON.stringify(x.first));
    T.check('KOLIBRI in the game as it is: further blows to that side leave it out, the crumbs drawn', x.more.overlay && x.more.idx > 0 && x.more.st === 1, `${x.first.st}, ${x.more.st}`);
    T.check('KOLIBRI in the game as it is: the repair puts the panes back (the overlay hidden half-way, a fresh whole view after)', !x.mid.overlay && !x.mid.cut && x.after.fresh && !x.after.overlay && !x.after.cut && !/1/.test(x.after.out), JSON.stringify([x.mid, x.after]));
    T.check('KOLIBRI in the game as it is: no page errors', !er.length, er.slice(0, 5).join(' | '));
  }
  // Nova's folded bonnet: the start number on it folds with the metal (a flat plate vanished under the folds), the crew lays both flat again, and
  // the fresh car has the plate. Rays from above over the number's own picture: does the number or the bare metal come first?
  {
    const { page: pg, errors: er, ctx } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, carDet: 'normal', dmgDet: 1, phys: 'nova' }, undefined, { seed: 777 });
    await pg.evaluate(() => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'gad'); });
    await startTrack(pg, 'jezero');
    const x = await pg.evaluate(() => {
      const g = window.__game, P = g.race.player; g.pause(); Core.TX.cv = 6;
      const fr = () => Render.frame(1 / 60, 1, P, g.S.camera, {}), ray = new THREE.Raycaster(), up = new THREE.Vector3(), o = new THREE.Vector3();
      const look = () => {
        const v = Render.viewOf(P), D = v.dec, A = D.geometry.attributes, I = D.geometry.index, N = I ? I.count : A.position.count, U = A.uv.array, X = A.position.array, id = k => (I ? I.getX(k) : k); let n = 0, on = 0;
        v.grp.updateMatrixWorld(true); up.set(0, 1, 0).transformDirection(v.grp.matrixWorld);
        for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {   // (a point of the disc's picture, where it lies now, from a metre over it)
          if (Math.hypot(i, j) > 4) continue; n++;
          for (let k = 0; k < N; k += 3) {
            const a = id(k), b = id(k + 1), c = id(k + 2), u = 0.5 + i * 0.1 - U[a * 2], w = 0.5 + j * 0.1 - U[a * 2 + 1], ub = U[b * 2] - U[a * 2], wb = U[b * 2 + 1] - U[a * 2 + 1], uc = U[c * 2] - U[a * 2], wc = U[c * 2 + 1] - U[a * 2 + 1], d = ub * wc - uc * wb, s = (u * wc - uc * w) / d, t = (ub * w - u * wb) / d;
            if (!(s >= -1e-6 && t >= -1e-6 && s + t <= 1 + 1e-6)) continue;
            const q = m => X[a * 3 + m] * (1 - s - t) + X[b * 3 + m] * s + X[c * 3 + m] * t; D.localToWorld(o.set(q(0), q(1), q(2))).addScaledVector(up, 1); ray.set(o, up.clone().negate());
            const x = ray.intersectObject(D, false)[0], y = ray.intersectObject(v.body, false)[0]; if (x && (!y || x.distance < y.distance)) on++; break;
          }
        }
        return { n, on, vis: D.visible, plate: D.geometry.type === 'PlaneGeometry', tris: N / 3 };
      };
      // (a real crash: a rival standing two metres in front of the nose, the car at 25 m/s; a frame after every step)
      const Q = g.race.cars.find(c => c !== P), at = (c, x, z, v) => { const C = Math.cos(P.h), N = Math.sin(P.h); c.x = c.px = x; c.z = c.pz = z; c.h = c.ph = P.h; c.w = 0; c.vx = v * C; c.vz = v * N; c.locked = false; c.stuckT = 0; };
      const hit = () => { const d = (P.m.len + Q.m.len) / 2 + 2; Q.phys = P.phys; at(P, P.x, P.z, 25); at(Q, P.x + d * Math.cos(P.h), P.z + d * Math.sin(P.h), 0); for (let i = 0; i < 40; i++) { g.sim(1 / 60, false, 0, 0, 0); fr(); } };
      const again = () => { g.race.repairCar(P); P.pitState = 'done'; fr(); P.pitState = null; fr(); };
      g.sim(1, true); fr();
      const whole = look(); hit(); const bent = look(), mid = [];
      P.pitState = 'repair'; P.pitDur = 4; for (const u of [0.1, 0.3, 0.5]) { P.pitT = u * P.pitDur; fr(); mid.push(look()); }
      again(); const fresh = look();
      P.phys = 'cs'; hit(); const cs = look(); again(); g.resume();
      return { phys: g.S.phys, whole, bent, mid, fresh, cs };
    });
    await ctx.close();
    console.log(`GAD (Nova, številka na zgubanem pokrovu): ${JSON.stringify(x)}`);
    T.check('GAD in Nova: a crash into a standing car folds the bonnet and the number with it (seen from above all over its disc, a few dozen facets)', x.whole.plate && x.whole.on === x.whole.n && x.bent.vis && !x.bent.plate && x.bent.on >= 0.9 * x.bent.n && x.bent.tris < 200, JSON.stringify(x.bent));
    T.check('GAD in Nova: the crew lays the number flat with the metal, the fresh car has the plate again', x.mid.every(q => q.vis && q.on >= 0.9 * q.n) && x.fresh.plate && x.fresh.vis && x.fresh.on === x.fresh.n, JSON.stringify([x.mid, x.fresh]));
    T.check('GAD in Klasična: the number stays the flat plate', x.cs.plate, JSON.stringify(x.cs));
    T.check('GAD: no page errors', !er.length, er.slice(0, 5).join(' | '));
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
