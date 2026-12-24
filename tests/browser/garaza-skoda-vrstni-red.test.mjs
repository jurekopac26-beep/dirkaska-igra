// The order of the race's damage in the garage (Render.udRed, dirka.red): a dent goes by where the metal is, and a loose part hangs where the
// dents before it left its hinge; so a part that came loose between two knocks must come loose between them on the garage's car too. (The TIGER of
// tests/browser/garaza-skoda-vozila-2.test.mjs, its splitter loose before the last knocks: up to 10 cm off, some runs only, by the frames'
// times.) Here the knocks, the battered zones and the roof are laid on step by step, a frame after each:
//  1. the race's car and the car screen's: the same change of the body, within 2 cm; without the order (an older save) it is another one, the
//     same knocks (so the check sees the order), and the car is still drawn
//  2. the state laid on the same car twice (the garage does, when the detailed model loads), then taken off: as once, as before
//  3. the next race with the unrepaired car (skodaOf): its order after the old one's, no part and no roof step twice; bad entries out
//  4. every zone battered to just under the first of its parts coming loose, then to it: the garage hangs open the parts the race did, no
//     others, and its body is the race's within 2 cm (rounded in the record, the zone just under it hung a mirror or a door open there only:
//     tests/browser/garaza-skoda-vozila*.test.mjs, some runs only)
//  4. a broken save's `lost` (a number, not a list), straight into garageState: no error, the car as with no part lost
//     and an old body (KAZE, its panels and lenses v.det shown only with damage) with every list of a wrong type: as without damage
//   node tests/browser/garaza-skoda-vrstni-red.test.mjs
// @run 120 s
// @run with ^js\/garaza-detajl\/|^js\/(game|render)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-skoda-vrstni-red'), ID = 'tiger';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?realizem=0', { carId: ID, carV: 3, color: 4, rivals: 0, length: 'short' }, { width: 640, height: 360 });
  await startTrack(page, 'jezero');
  const r = await page.evaluate(async (ID) => {
    const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)), M = Core.MODELS.find(q => q.id === ID), pos = (v) => Float32Array.from(v.body.geometry.attributes.position.array);
    g.pause(); await raf(); const P = g.race.player, v = Render.viewOf(P), a0 = pos(v), hl = M.len / 2 || 2.2, hw = M.wid / 2 || 0.9;
    const diff = (a, b, c, d) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs((b[i] - a[i]) - (d[i] - c[i]))); return a.length === c.length ? m : -1; };
    for (let i = 0; i < 14; i++) {   // (the front left corner first, then the right one: which end is more battered changes on the way)
      const z = i < 7 ? -0.6 : 0.6; P.dz[0] = Math.max(P.dz[0], 0.04 * (i + 1)); P.dz[i < 7 ? 2 : 3] += 0.05; P.cd[i < 7 ? 0 : 1] += 0.06; P.roofDmg = 0.04 * i; P.wings.z[1] = 0.07 * i;
      P.dents.push({ lx: hl * (i % 3 ? 0.95 : 0.6), lz: hw * (i % 3 ? z : Math.sign(z)), amt: 0.35 }); await raf(); await raf(); }
    const a1 = pos(v), st = Render.stanjeOf(P), d = JSON.parse(JSON.stringify(g.skodaOf(P, null, st).dirka)), brez = Object.assign({}, d); delete brez.red;
    const o = { m: M, color: 0, num: 1, stripe: true }, SC = Render.setShowCar;
    SC(M, 0, 1, null); const w = SC.car, b0 = pos(w); Render.garageState(w, d, o); const b1 = pos(w);
    Render.garageState(w, d, o); const b2 = pos(w); Render.garageState(w, null, o); const b3 = pos(w); Render.garageState(w, brez, o); const c1 = pos(w); Render.garageState(w, null, o);
    let pokv = ''; try { Render.garageState(w, Object.assign({}, d, { lost: [] }), o); const e0 = pos(w); Render.garageState(w, null, o); Render.garageState(w, Object.assign({}, d, { lost: 7 }), o); pokv = diff(e0, e0, e0, pos(w)); } catch (e) { pokv = String(e && e.message || e); } Render.garageState(w, null, o);
    let pokvK = ''; try { const mk = Core.MODELS.find(q => q.id === 'kaze'), ok = Object.assign({}, o, { m: mk }); SC(mk, 0, 1, null); const k = SC.car, f0 = pos(k); Render.garageState(k, { dmg: 0, dz: 7, cd: 7, lost: 7, luc: 7, okna: 7, udarci: 7, char: 7, red: 7 }, ok); pokvK = k.det ? diff(f0, f0, f0, pos(k)) + (k.det.visible ? 1 : 0) : 'no v.det'; } catch (e) { pokvK = String(e && e.message || e); }
    // 3. the next race: careerWear's old knock first, then two of its own
    const K = (amt, x) => Object.assign({ lx: 1, lz: 0, amt }, x), pd = { k: 0, udarci: [K(0.3), K(0.4)], red: [[1, 'splitter', 1], [2, '#streha', 0]], lost: [] };
    const st2 = { k: 0, blato: 0, scr: 0, udarci: [K(0.2, { old: 1 }), K(0.5), K(0.6)], red: [[0, 'splitter', 1], [1, '#streha', 0], [2, '#streha', 3], [3, 'bumperR', 2], [-1, 'x', 0], ['1', 'y', 0], null, [1, 'z'.repeat(50), 0]] };
    const zdr = g.skodaOf(P, { dirka: pd }, st2).dirka, sam = g.skodaOf(P, null, st2).dirka, veliko = g.skodaOf(P, null, { udarci: [K(0.01)].concat(Array.from({ length: 96 }, () => K(0.5))), red: [[1, 'a', 0], [97, 'b', 0]] }).dirka;
    return { n: d.udarci.length, red: d.red, race: diff(a0, a1, b0, b1), brez: diff(a0, a1, b0, c1), velik: diff(a0, a1, a0, a0), dvakrat: diff(b1, b1, b1, b2), nazaj: diff(b0, b0, b0, b3), pokv, pokvK, zdr: zdr.red, zn: zdr.udarci.length, sam: sam.red, veliko: veliko.red, vn: veliko.udarci.length };
  }, ID);
  const s = JSON.stringify;
  T.check('1. parts loose and the roof sunk among the knocks, noted in their order', r.n === 14 && r.red.some(q => q[1] !== '#streha' && q[0] < 14) && r.red.some(q => q[1] === '#streha') && r.red.every((q, i) => !i || q[0] >= r.red[i - 1][0]), s({ n: r.n, red: r.red }));
  T.check('1. the car screen\'s car as the race\'s (body within 2 cm)', r.velik > 0.03 && r.race >= 0 && r.race < 0.02, s({ mx: r.race, race: r.velik }));
  T.check('1. the order seen by this check: the same knocks without it, another body (over 2 cm)', r.brez > 0.02, s({ mx: r.brez }));
  T.check('2. the state laid on twice as once; taken off: the car as before', r.dvakrat >= 0 && r.dvakrat < 1e-4 && r.nazaj >= 0 && r.nazaj < 1e-4, s({ twice: r.dvakrat, off: r.nazaj }));
  T.check('3. the next race, unrepaired: the old order first, only the new parts and roof steps after it', s(r.zdr) === s([[1, 'splitter', 1], [2, '#streha', 0], [3, '#streha', 3], [4, 'bumperR', 2]]) && r.zn === 4, s(r.zdr));
  T.check('3. one race: its own order, the bad entries out; a knock left out (over 96): the order moved with it', s(r.sam) === s([[0, 'splitter', 1], [1, '#streha', 0], [2, '#streha', 3], [3, 'bumperR', 2]]) && r.vn === 96 && s(r.veliko) === s([[0, 'a', 0], [96, 'b', 0]]), s([r.sam, r.veliko]));
  for (const id of ['kamen', 'zlatica', 'zrcalni']) {
    const q = await page.evaluate(async (id) => {
      const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)), M = Core.MODELS.find(q => q.id === id), pos = (v) => Float32Array.from(v.body.geometry.attributes.position.array), SC = Render.setShowCar;
      g.S.car = Core.MODELS.indexOf(M); g.onAction('restart'); await raf(); g.pause(); await raf(); const P = g.race.player; if (P.m.id !== id) return { err: P.m.id };
      const v = Render.viewOf(P), a0 = pos(v), PT = Core.partsOf(M), rn = v.body.geometry.userData.ranges, meja = [9, 9, 9, 9], visi = (v) => Object.keys(v.kit.ajar).sort().join();
      for (const n in PT) { const q = PT[n]; if (q.th != null && q.wh == null && !q.spare && rn[n] && !Core.maskHeld(P, n, q)) meja[q.z] = Math.min(meja[q.z], 0.6 * q.th); }
      const out = { meja };
      for (const [ime, manj] of [['pod', 0.0003], ['na', 0]]) {
        for (let z = 0; z < 4; z++) if (meja[z] < 1) P.dz[z] = meja[z] - manj;
        P.dmg = 0.3; P.dents.push({ lx: M.len * 0.4, lz: 0, amt: 0.3 }); await raf(); await raf();
        const a1 = pos(v), d = JSON.parse(JSON.stringify(g.skodaOf(P, null, Render.stanjeOf(P)).dirka)); SC(M, 0, 1, null); const w0 = pos(SC.car); SC(M, 0, 1, null, d); const w = SC.car, w1 = pos(w);
        let mx = a0.length === w0.length ? 0 : -1, velik = 0; for (let i = 0; i < a0.length && mx >= 0; i++) { mx = Math.max(mx, Math.abs((w1[i] - w0[i]) - (a1[i] - a0[i]))); velik = Math.max(velik, Math.abs(a1[i] - a0[i])); }
        out[ime] = { dirka: visi(v), garaza: visi(w), mx, velik }; }
      return out;
    }, id);
    T.check('4. ' + id + ': just under the limit no part hangs open, in the race nor in the garage; body within 2 cm', !!q.pod && q.pod.dirka === '' && q.pod.garaza === '' && q.pod.velik > 0.01 && q.pod.mx >= 0 && q.pod.mx < 0.02, s(q.err || q.pod));
    T.check('4. ' + id + ': at the limit the same parts hang open in both; body within 2 cm', !!q.na && q.na.dirka !== '' && q.na.garaza === q.na.dirka && q.na.mx >= 0 && q.na.mx < 0.02, s(q.err || q.na));
  }
  T.check('4. a broken `lost` (7) laid on: no error, the car as with no part lost', typeof r.pokv === 'number' && r.pokv >= 0 && r.pokv < 1e-4, s(r.pokv));
  T.check('4. an old body, every list of a wrong type: no error, the car as without damage, its panels and lenses hidden', typeof r.pokvK === 'number' && r.pokvK >= 0 && r.pokvK < 1e-4, s(r.pokvK));
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
