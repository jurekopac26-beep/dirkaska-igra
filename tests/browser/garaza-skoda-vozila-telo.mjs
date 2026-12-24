// The race's damage in the garage, every vehicle (user 24. 12. 2026: »da je avto poškodovan po koncu dirke«, pri vseh vozilih): the car the
// player crashed in a race is the same damaged car at the finish and then in the garage, until it is repaired.
//  1. the game, the career with every vehicle the player's own, Jezero alone (short: two laps): each vehicle of this part in a real race with a
//     real crash (the barrier, in the second half of the last lap), to the results (a race ended by the wreck: through its Rezultati): the car
//     damaged, its state kept (tdgp-career skoda[id], with the race's knocks); the race stands still from the moment it is kept
//  2. the car screen's turntable (the first and the last of them): the car with the race's damage on it, not the whole one
//  3. the garage (a page loaded anew), each vehicle: Popravi offered, the lamps, the glass, the wheels, the parts, the roof, the scratches, the
//     dirt and the soot as at the finish; then Popravi: the car whole, its state gone, the others' kept; the body: what the damage moved in
//     the garage (damaged - repaired) is what it moved in the race (finish - start), within 2 cm (the difference, not the bodies themselves:
//     a model's whole body can be a little other in the garage than in a race, the TITAN's door glass)
//  4. the garage opened again after the first repair: the repaired one whole, the next one still damaged
// In parts (tests/lib/fleet-deli.js): every vehicle in exactly one part.
//   node tests/browser/garaza-skoda-vozila.test.mjs, -2, -3   (SKODA_ONLY=titan,mravlja: only those, each of them in part 1; SKODA_SHOTS=dir: its pictures; SKODA_T=1: the time of each step)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';
import deliLib from '../lib/fleet-deli.js';

// the car as drawn (a race's view, the turntable's or the garage's): the lamps, the glass, the wheels, the parts hidden, the dirt, the scratches, the soot
const VI = `(v) => ({ luc: Array.from(v.lightBroken || []), okna: Array.from(v.winBroken || []), kolesa: Array.from(v.wheelOff || [], x => x ? 1 : 0), roof: v.roofStep | 0,
  deli: v.parts ? Object.keys(v.parts).filter(k => v.parts[k] && v.parts[k].visible === false).sort() : [], k: v.dirtU ? v.dirtU.value : 0, blato: v.dirtW ? v.dirtW.value : 0, scr: v.scrU ? v.scrU.value : 0, char: v.charU ? +v.charU.value.w.toFixed(3) : 0,
  wvis: [...(v.wf || []), ...(v.wr || [])].map(w => w.visible ? 1 : 0) })`;
const POS = `(v) => Array.from(v.body.geometry.attributes.position.array)`;
// what the damage moved: b - a, the vertices it moved by a millimetre or more only ([index, d] pairs)
const premik = (a, b) => { const d = []; if (a.length !== b.length) return null; for (let i = 0; i < a.length; i++) { const x = b[i] - a[i]; if (Math.abs(x) >= 0.001) d.push(i, Math.round(x * 1e4) / 1e4); } return d; };
const najvec = (d) => { let m = 0; for (let i = 1; i < d.length; i += 2) m = Math.max(m, Math.abs(d[i])); return m; };
const razlika = (d1, d2) => { const m = new Map(); for (let i = 0; i < d1.length; i += 2) m.set(d1[i], d1[i + 1]); let mx = 0; for (let i = 0; i < d2.length; i += 2) { mx = Math.max(mx, Math.abs((m.get(d2[i]) || 0) - d2[i + 1])); m.delete(d2[i]); } for (const x of m.values()) mx = Math.max(mx, Math.abs(x)); return mx; };
// (the wheels seen, the front ones and the rear ones: a body without a kit has its rear wheels in the shell in a race, no meshes of their own
// (seen unless lost: kolesa), and in the garage meshes, to take them off)
const vidna = (X) => X.wvis.slice(0, 2).concat((X.wvis.length > 2 ? X.wvis.slice(2) : X.kolesa.slice(2, 4).map(x => x ? 0 : 1)));
const enako = (A0, B0) => { const A = Object.assign({}, A0, { wvis: vidna(A0) }), B = Object.assign({}, B0, { wvis: vidna(B0) }), d = []; for (const k of ['luc', 'okna', 'kolesa', 'deli', 'roof', 'wvis']) if (JSON.stringify(A[k]) !== JSON.stringify(B[k])) d.push(k + ' ' + JSON.stringify(A[k]) + ' -> ' + JSON.stringify(B[k]));
  for (const k of ['scr', 'k', 'blato', 'char']) if (Math.abs(A[k] - B[k]) > 0.002) d.push(k + ' ' + A[k] + ' -> ' + B[k]); return d; };

export async function vozila(del) {
  const T = checker('garaza-skoda-vozila' + (del > 1 ? '-' + del : ''));
  const only = (process.env.SKODA_ONLY || '').split(',').filter(Boolean), SHOTS = process.env.SKODA_SHOTS || '';
  const VP = SHOTS ? { width: 1280, height: 720 } : { width: 640, height: 360 };   // (the pictures: large enough to see the dents)
  const srv = await serve(), t0 = Date.now(), ura = (kaj) => { if (process.env.SKODA_T) console.log('   [' + ((Date.now() - t0) / 1000).toFixed(1) + ' s] ' + kaj); };
  const browser = await launch();
  try {
    // (the career's file once, before the game's first read: every vehicle bought; the garage's guide seen)
    const init = 'if (!localStorage.getItem("tdgp-career")) { try { localStorage.setItem("tdgp-career", JSON.stringify({ v: 1, on: true, money: 900000000, cars: ' + JSON.stringify('__VSA__') + ', upg: {}, earned: 0, races: 0, wins: 0 })); } catch (e) { /* none */ } }' +
      'localStorage.setItem("apex-garage", ' + JSON.stringify(JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'levs', lang: 'sl', sound: false, demo: false, flag: '', guide: 1 })) + ');';
    // (the vehicles: the game's own list, read from a page of its own first)
    const c0 = await browser.newContext(), p0 = await c0.newPage();
    await p0.goto(srv.base + '/garaza.html'); await p0.waitForFunction(() => window.__garage && typeof Core !== 'undefined', null, { timeout: 180000 });
    const { vsa, garaza } = await p0.evaluate(() => ({ vsa: Core.MODELS.filter(m => !m.retired).map(m => m.id), garaza: __garage.ORDER.slice() })); await c0.close();
    const ids = (only.length && del === 1 ? vsa : deliLib.mojDel(vsa, del)).filter(id => !only.length || only.includes(id));
    // (the comparison itself, B845: a rear wheel lost on the left in the race and gone on the right in the garage is a difference, on the left none)
    const kol = { luc: [], okna: [], deli: [], roof: 0, scr: 0, k: 0, blato: 0, char: 0, kolesa: [0, 0, 1, 0] };
    T.check('the comparison sees the rear wheels swapped (a body with its rear wheels in the shell)', enako({ ...kol, wvis: [1, 1] }, { ...kol, wvis: [1, 1, 1, 0] }).length === 1 && !enako({ ...kol, wvis: [1, 1] }, { ...kol, wvis: [1, 1, 0, 1] }).length);
    T.check('every vehicle of the game is one of the garage\'s', vsa.every(id => garaza.includes(id)) && ids.length > 0, vsa.filter(id => !garaza.includes(id)).join(' ') + ' (' + ids.length + ' of ' + vsa.length + ' here)');
    // (realizem=0: without js/avti-realizem.js, the reflectors and the plate only the game adds: the garage's page does not load it, and the two
    // bodies are compared vertex by vertex; alone, rivals: 0: a rival running into the car put back on the road wrecked it now and then)
    const { page, errors } = await openGame(browser, srv.base + '/index.html?realizem=0', { carId: 'levs', carV: 3, color: 2, rivals: 0, length: 'short' }, VP, { init: init.replace('"__VSA__"', JSON.stringify(vsa)) });

    // 1. the races
    ura('game open'); await startTrack(page, 'jezero'); ura('track');
    const cilj = {};
    for (const id of ids) {
      // (a real crash: the car turned at the barrier until it is damaged, then put back on the road, as Na progo does; at 14 m/s, 50 km/h: one knock
      // at full speed can tear a wheel off; the game paused and stepped, a frame drawn after each try: the knocks drawn as in play)
      const kn = await page.evaluate(async ([id, POS]) => { const g = window.__game, M = Core.MODELS.find(q => q.id === id), raf = () => new Promise(r => requestAnimationFrame(r));
        // (no start number on it, as the garage draws none: a number of three places from 200 on lights no digit. Its bars on the doors, drawn in the
        // race and drawn together to a point in the garage, were otherwise different points of the car under the same index: 4 cm apart on a
        // dented, open door, though the car was the same)
        M.num = 200;
        g.S.car = Core.MODELS.indexOf(M); g.onAction('restart'); await raf(); g.pause();
        const R = g.race, P = R && R.player; if (!P || P.m.id !== id) return { err: 'not this car: ' + (P && P.m.id) + ', screen ' + g.screen };
        await raf(); const a0 = eval(POS)(Render.viewOf(P));
        // (the car compared is the one of the moment its state is kept: from then on the race takes no more steps. In play it goes on behind the
        // results, the autopilot at the wheel, and now and then (2 races of 40 with VIDRA) the car took another knock there, or a part of it
        // came off: on the race's car, rightly not in what was kept. The knocks not drawn yet when it was kept are drawn in the next frame)
        const zapis = () => { const s = (g.career.skoda || {})[id]; return !!(s && s.dirka); }, korak = R.step, live = () => g.phase !== 'done' && g.screen !== 'over';
        if (zapis()) return { err: 'its damage kept before the race' };
        R.step = function (dt) { if (!zapis()) korak.call(this, dt); };
        for (let k = 0; k < 300 && g.phase !== 'done' && !(P.lap >= R.laps && P.q.s > R.track.len * 0.5); k++) { g.sim(1, true); if (live() && (P.stuckT > 3 || P.wrongT > 3)) R.rescue(P); }
        await raf();
        const hit = () => P.dmg > 0.2 && Render.stanjeOf(P).udarci.length > 0;
        // (from the ninth try on faster and for longer: the CISTERNA, long and heavy, mostly does not reach the barrier in 1.5 s, and its eight
        // tries left it at 0.03-0.08 of damage, on either side of the 0.05 asked below)
        // (MRAVLJA, not 2 m long: most of those tries passed the barrier by or only touched it, and its damage of many small knocks left the body dented
        // by 3 mm only, 6 races of 40, on the very limit asked below: driven straight at it, 22 m/s and 3 s from the first try on, a knock a try,
        // until the body is dented by 6 mm)
        const mala = M.len < 2, udrt = () => { if (!mala) return true; const p = Render.viewOf(P).body.geometry.attributes.position.array; for (let i = 0; i < a0.length; i++) if (Math.abs(p[i] - a0[i]) > 0.006) return true; return false; };
        for (let n = 0; n < 16 && !(hit() && udrt()) && live(); n++) { const dalj = mala || n >= 8, d0 = P.dmg, zadet = () => mala ? P.dmg > d0 + 0.02 : hit();
          g.sim(n ? 3 : 1, true); const f = Math.min(1, (dalj ? 22 : 14) / Math.max(1, P.speed)); P.vx *= f; P.vz *= f; P.h += (n % 2 ? -1 : 1) * 0.7;
          if (mala) { P.vx = Math.cos(P.h) * 22; P.vz = Math.sin(P.h) * 22; }
          for (let t = 0; t < (dalj ? 3 : 1.5) && !zadet() && live(); t += 0.05) g.sim(0.05, false);
          await raf(); if (live() && (hit() || P.stuckT > 1 || P.wrongT > 1)) R.rescue(P); }
        if (live()) g.sim(1, true); await raf();
        for (let k = 0; k < 300 && live(); k++) { g.sim(1, true); if (live() && !P.finished && (P.stuckT > 3 || P.wrongT > 3)) R.rescue(P); if (k % 20 === 19) await raf(); }
        return { a0, dmg: +P.dmg.toFixed(3), lost: Object.keys(P.lost || {}).length, n: Render.stanjeOf(P).udarci.length, phase: g.phase, screen: g.screen }; }, [id, POS]);
      ura(id + ' raced'); if (kn.err) { T.check(id + ': the race with it', false, kn.err); continue; }
      await page.waitForFunction(() => window.__game.screen === 'results' || window.__game.screen === 'over', null, { timeout: 60000 }).catch(() => {});
      if (await page.evaluate(() => window.__game.screen) === 'over') { kn.over = 1; await page.evaluate(() => window.__game.onAction('over-res')); await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 30000 }).catch(() => {}); }
      const c = await page.evaluate(async ([VI, POS, id]) => { const raf = () => new Promise(r => requestAnimationFrame(r)); await raf(); await raf();
        const P = window.__game.race.player, v = Render.viewOf(P), k = JSON.parse(localStorage.getItem('tdgp-career') || 'null'), s = k && k.skoda && k.skoda[id];
        return Object.assign(eval(VI)(v), { a: eval(POS)(v), screen: window.__game.screen, sk: s ? { dmg: s.dmg, n: s.dirka && Array.isArray(s.dirka.udarci) ? s.dirka.udarci.length : -1 } : null }); }, [VI, POS, id]);
      ura(id + ' results'); const d = premik(kn.a0, c.a); delete c.a;
      cilj[id] = Object.assign(c, { d });
      T.check(id + ': a real crash, to the results: the car damaged, its body dented', kn.dmg > 0.05 && kn.n > 0 && c.screen === 'results' && d && najvec(d) > 0.003,   // (MRAVLJA, the smallest: 6 mm)
        JSON.stringify({ dmg: kn.dmg, n: kn.n, lost: kn.lost, over: kn.over | 0, screen: c.screen, mx: d && +najvec(d).toFixed(3) }));
      T.check(id + ': its state at the finish kept (skoda, the race\'s knocks)', c.sk && c.sk.dmg > 0.005 && c.sk.n > 0, JSON.stringify(c.sk));
      if (SHOTS) {   // (Ogled vozila, the results' own button: the car up close, as the race left it)
        await page.evaluate(async () => { const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)); g.onAction('car-view'); await raf(); await raf(); });
        await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/${id}-1-cilj.png` });
        await page.evaluate(async () => { window.__game.onAction('ph-exit'); await new Promise(r => requestAnimationFrame(r)); });
      }
    }
    const dirkane = ids.filter(id => cilj[id] && cilj[id].sk);

    // 2. the car screen's turntable: the car as the race left it (the same change of the body as the race's, against the whole car built there)
    for (const id of [...new Set([dirkane[0], dirkane[dirkane.length - 1]])].filter(Boolean)) {
      const s = await page.evaluate(async ([VI, POS, id]) => { const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), a = [];
        const f0 = Render.setShowCar; Render.setShowCar = function () { a.push(Array.from(arguments)); return f0.apply(this, arguments); };
        try { g.S.car = Core.MODELS.findIndex(q => q.id === id); g.onAction('to-car'); await raf(); } finally { Render.setShowCar = f0; }
        const v = f0.car, zadnji = a[a.length - 1]; if (!v || !zadnji || !zadnji[4]) return { err: 'the turntable\'s car without the race\'s state (' + a.length + ' calls)' };
        const q = Object.assign(eval(VI)(v), { a1: eval(POS)(v) });
        f0(zadnji[0], zadnji[1], zadnji[2], zadnji[3]); q.a0 = eval(POS)(f0.car); f0.apply(null, zadnji); return q; }, [VI, POS, id]);
      if (s.err) { T.check(id + ': the car screen shows the race\'s damage', false, s.err); continue; }
      const d = premik(s.a0, s.a1), C = cilj[id], ne = enako(C, s).filter(x => !/^(wvis|k |blato )/.test(x)), mx = d ? razlika(C.d, d) : -1;
      T.check(id + ': the car screen\'s turntable shows the car as the race left it (body within 2 cm, lamps, glass, parts, scratches)', mx >= 0 && mx < 0.02 && !ne.length, JSON.stringify({ mx: +mx.toFixed(4), ne }).slice(0, 400));
      if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/${id}-3-zaslon-avtov.png` }); }
    }

    // 3. the garage (the page loaded anew: what it shows is what was kept)
    const odpri = async (id) => { await page.goto(srv.base + '/garaza.html?car=' + id); await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 }); };
    // (the car chosen and shown: the clock stepped by the test)
    const pokazi = (id) => page.evaluate(async ([VI, POS, id]) => { const g = __garage; g.hold = true; if (!g.G.cur || g.G.cur.M.id !== id || g.S.car !== id) g.pickCar(id);
      for (let i = 0; i < 400 && (g.G.busy || !g.G.cur || g.G.cur.M.id !== id); i++) { g.advance(0.5); await new Promise(r => setTimeout(r, 10)); }
      const c = g.G.cur; if (!c || c.M.id !== id) return { err: 'not shown: ' + (c && c.M.id) };
      const k = JSON.parse(localStorage.getItem('tdgp-career') || '{}').skoda || {}; window.__a1 = eval(POS)(c.v);
      return Object.assign(eval(VI)(c.v), { pop: !document.getElementById('g-popravi').hidden, cel: GarazaOsnova.stanje(c.spec.skoda).cel, own: !!g.S.cars[id].own, zapisi: Object.keys(k).filter(n => k[n] && k[n].dmg > 0.005).sort() }); }, [VI, POS, id]);
    const popravljen = (id) => page.evaluate(async ([VI, POS, id]) => { const g = __garage, gone = () => { const k = JSON.parse(localStorage.getItem('tdgp-career') || '{}').skoda, s = k && k[id]; return !s || !(s.dmg > 0.005); };
      g.advance(0.5); if (g.G.busy) g.onAct('skip');   // (the service's show: PRESKOČI, the player's own button, runs it to its end at once)
      for (let i = 0; i < 600 && !(document.getElementById('g-popravi').hidden && gone() && !g.G.busy && GarazaOsnova.prazen(g.G.cur.spec.skoda)); i++) { g.advance(0.5); await new Promise(r => setTimeout(r, 10)); }
      g.advance(0.5); const c = g.G.cur, a2 = eval(POS)(c.v), a1 = window.__a1, d = []; window.__a1 = null;
      if (a1 && a1.length === a2.length) for (let i = 0; i < a1.length; i++) { const x = a1[i] - a2[i]; if (Math.abs(x) >= 0.001) d.push(i, Math.round(x * 1e4) / 1e4); }
      const k = JSON.parse(localStorage.getItem('tdgp-career') || '{}').skoda || {};
      // (the old bodies' rear wheels are meshes of their own in the garage: the body's own ones lie folded into their hubs, unseen, 100 and more corners
      // on one spot; they are left out of the comparison of the bodies)
      const kup = new Map(), st = []; for (let i = 0; i < a2.length; i += 3) { const q = a2[i] + ',' + a2[i + 1] + ',' + a2[i + 2]; if (!kup.has(q)) kup.set(q, []); kup.get(q).push(i); }
      if (c.v.wr.length) for (const l of kup.values()) if (l.length >= 100) st.push(...l);
      return Object.assign(eval(VI)(c.v), { st, d: a1 && a1.length === a2.length ? d : null, id: c.M.id, pop: !document.getElementById('g-popravi').hidden, gone: gone(), cel: GarazaOsnova.stanje(c.spec.skoda).cel, zapisi: Object.keys(k).filter(n => k[n] && k[n].dmg > 0.005).sort() }); }, [VI, POS, id]);
    if (dirkane.length) await odpri(dirkane[0]);
    let prvi = true;
    for (const id of dirkane) { const C = cilj[id], ostali = dirkane.slice(dirkane.indexOf(id) + 1);
      ura(id + ' garage'); const G = await pokazi(id); ura(id + ' shown');
      if (G.err) { T.check(id + ': shown in the garage', false, G.err); continue; }
      const ne = enako(C, G);
      T.check(id + ': the garage: the race\'s damage on the car, Popravi offered', G.own && G.pop && G.cel === false && G.zapisi.includes(id), JSON.stringify({ own: G.own, pop: G.pop, cel: G.cel }));
      T.check(id + ': the garage: lamps, glass, wheels, parts, roof, scratches, dirt, soot as at the finish', !ne.length, ne.join('; ').slice(0, 400));
      if (SHOTS) { await page.evaluate(() => __garage.advance(1)); await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/${id}-2-garaza.png` }); }
      await page.click('#g-popravi'); ura(id + ' clicked');
      const Z = await popravljen(id); ura(id + ' repaired'); const brez = (d) => { const n = new Set(Z.st); return d.filter((_, i) => !n.has(Math.floor(d[i & ~1] / 3) * 3)); }, mx = Z.d && C.d ? razlika(brez(C.d), brez(Z.d)) : -1, cist = !Z.luc.some(Boolean) && !Z.okna.some(Boolean) && !Z.kolesa.some(Boolean) && !Z.deli.length && Z.wvis.every(Boolean) && !Z.char && !Z.scr;
      T.check(id + ': Popravi: the car whole, its state gone, the others\' kept', Z.id === id && Z.gone && !Z.pop && Z.cel === true && cist && ostali.every(n => Z.zapisi.includes(n)) && !Z.zapisi.includes(id),
        JSON.stringify({ gone: Z.gone, pop: Z.pop, cel: Z.cel, luc: Z.luc, okna: Z.okna, kolesa: Z.kolesa, deli: Z.deli, wvis: Z.wvis, char: Z.char, scr: Z.scr, manjka: ostali.filter(n => !Z.zapisi.includes(n)) }).slice(0, 400));
      T.check(id + ': the garage\'s dents are the race\'s (damaged - repaired = finish - start, within 2 cm)', mx >= 0 && mx < 0.02, 'mx ' + mx.toFixed(4) + ', the race\'s ' + najvec(C.d).toFixed(3));
      if (SHOTS) { await page.evaluate(() => __garage.advance(1)); await page.waitForTimeout(300); await page.screenshot({ path: `${SHOTS}/${id}-4-popravljen.png` }); }
      // 4. opened again: the repair kept, the next one's damage too
      if (prvi) { prvi = false; await odpri(id);
        const P = await pokazi(id), N = ostali.length ? await pokazi(ostali[0]) : null;
        T.check(id + ': the garage opened again: still whole, no Popravi', !P.err && P.cel === true && !P.pop && !P.luc.some(Boolean) && !P.deli.length, JSON.stringify({ err: P.err, cel: P.cel, pop: P.pop }));
        if (N) T.check(ostali[0] + ': the garage opened again: still damaged, Popravi offered', !N.err && N.cel === false && N.pop && !enako(cilj[ostali[0]], N).length, JSON.stringify({ err: N.err, cel: N.cel, pop: N.pop, ne: N.err ? [] : enako(cilj[ostali[0]], N) }).slice(0, 400)); }
    }
    T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  } finally { await browser.close(); await srv.close(); }
  return T.done();
}
