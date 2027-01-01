// The order of the race's damage in the garage (Render.udRed, dirka.red): a dent goes by where the metal is, and a loose part hangs where the
// dents before it left its hinge; so a part that came loose between two knocks must come loose between them on the garage's car too. (The TIGER of
// tests/browser/garaza-skoda-vozila-2.test.mjs, its splitter loose before the last knocks: up to 10 cm off, some runs only, by the frames'
// times.) Here the knocks, the battered zones and the roof are laid on step by step, a frame after each:
//  1. the race's car and the car screen's: the same change of the body, within 2 cm; without the order (an older save) it is another one, the
//     same knocks (so the check sees the order), and the car is still drawn
//  2. the state laid on the same car twice (the garage does, when the detailed model loads), then taken off: as once, as before
//  3. the next race with the unrepaired car (skodaOf): its order after the old one's, no part and no roof step twice; bad entries out
//  4. the marks of the knocks, the side scrapes and a broken pane: noted by the race, drawn on the car screen's car and on the garage's alike,
//     off with the repair; the next race unrepaired: both races' together; the marks alone are damage too
//  4. every zone battered to just under the first of its parts coming loose, then to it: the garage hangs open the parts the race did, no
//     others, and its body is the race's within 2 cm (rounded in the record, the zone just under it hung a mirror or a door open there only:
//     tests/browser/garaza-skoda-vozila*.test.mjs, some runs only)
//  4. a broken save's `lost` (a number, not a list), straight into garageState: no error, the car as with no part lost
//     and an old body (KAZE, its panels and lenses v.det shown only with damage) with every list of a wrong type: as without damage
//  5. a part loose right at the limit of its way out: it turns in the garage the way it turned in the race (bits 4, 8 of its entry)
//  6. always the same eight knocks, a fixed number of frames between them, on the move, so the loose parts are in mid-swing when hit (garaza-skoda-
//     vozila*.test.mjs drive into a wall, other knocks every run, and were often green with these faults in): the garage's and the car screen's
//     body within 2 mm of the race's; the rear wheels drawn in the body stay round. Seen: a knock on a part in mid-swing (kitMir: 1.2 cm on
//     PERUN, 1.5 on KOLIBRI), the KOLIBRI's roof drawn once instead of after each knock (21 cm), a stock rear wheel dented (12 cm)
//   node tests/browser/garaza-skoda-vrstni-red.test.mjs
// @run 190 s
// @run with ^js\/garaza-detajl\/|^js\/(game|render)\.js$
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const T = checker('garaza-skoda-vrstni-red'), ID = 'tiger';
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?realizem=0', { carId: ID, carV: 3, color: 4, rivals: 0, laps: 0 }, { width: 640, height: 360 });
  await startTrack(page, PROGA);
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
    // 4. the marks (sledi), the side scrapes (strgi) and the panes (okna)
    const sl = { z: (st.sledi || []).length, d: d.sledi || [] }, ds = Object.assign({}, d, { strgi: [0.6, 0, -1.2, 0.8, 1000, -1000], okna: [1, 0, 0, 0] });
    const kaj = (x) => ({ n: x.hitN ? x.hitN.value : -1, h: x.hitU ? x.hitU.value.map(q => +q.w.toFixed(3)).filter(q => q > 0) : null, s: x.scrS ? [x.scrS.value.x, x.scrS.value.y].map(q => +q.toFixed(3)) : null, x: x.scrX ? x.scrX.value.toArray().slice(0, 2).map(q => +q.toFixed(3)) : null, w: (x.winBroken || []).slice() });
    const naAvtu = (x) => { const a = kaj(x); Render.garageState(x, ds, o); const b = kaj(x); Render.garageState(x, null, o); return [a, b, kaj(x)]; };
    const men = naAvtu(w), gar = naAvtu(Render.garageCar(M, 0, 1, true, null));
    const Z = (o2) => Object.assign({ k: 0, blato: 0, scr: 0, udarci: [], red: [] }, o2), prej = { dirka: { k: 0, udarci: [], lost: [], okna: [1, 0, 0, 0], sledi: [[1, 0.5, 0.8, 0.4], [-1, 0.5, 0.8, 0.9]], strgi: [0.5, 0, -1, 1, 1000, -1000] } };
    const dvoje = g.skodaOf(P, prej, Z({ sledi: [[1.1, 0.5, 0.8, 0.7], [0, 0.5, -0.8, 0.3]], strgi: [0.3, 0.2, -0.5, 1.5, -0.4, 0.4] })).dirka, star = g.skodaOf(P, null, Z({ strgi: [0.5, 0] })).dirka;
    const cel = { dmg: 0, m: M, lost: {}, dz: [0, 0, 0, 0], cd: [0, 0, 0, 0] }, samo = g.skodaOf(cel, null, Z({ sledi: [[1, 0.5, 0.8, 0.4]] })), nic = g.skodaOf(cel, null, Z({ sledi: null, strgi: [0, 0, 1000, -1000, 1000, -1000] }));
    return { sl, men, gar, dvoje: [dvoje.sledi, dvoje.strgi, dvoje.okna], star: star.strgi, samo: !!(samo && samo.dirka && samo.dirka.sledi), nic: nic === null, n: d.udarci.length, red: d.red, race: diff(a0, a1, b0, b1), brez: diff(a0, a1, b0, c1), velik: diff(a0, a1, a0, a0), dvakrat: diff(b1, b1, b1, b2), nazaj: diff(b0, b0, b0, b3), pokv, pokvK, zdr: zdr.red, zn: zdr.udarci.length, sam: sam.red, veliko: veliko.red, vn: veliko.udarci.length };
  }, ID);
  const s = JSON.stringify;
  T.check('1. parts loose and the roof sunk among the knocks, noted in their order', r.n === 14 && r.red.some(q => q[1] !== '#streha' && q[0] < 14) && r.red.some(q => q[1] === '#streha') && r.red.every((q, i) => !i || q[0] >= r.red[i - 1][0]), s({ n: r.n, red: r.red }));
  T.check('1. the car screen\'s car as the race\'s (body within 2 cm)', r.velik > 0.03 && r.race >= 0 && r.race < 0.02, s({ mx: r.race, race: r.velik }));
  T.check('1. the order seen by this check: the same knocks without it, another body (over 2 cm)', r.brez > 0.02, s({ mx: r.brez }));
  T.check('2. the state laid on twice as once; taken off: the car as before', r.dvakrat >= 0 && r.dvakrat < 1e-4 && r.nazaj >= 0 && r.nazaj < 1e-4, s({ twice: r.dvakrat, off: r.nazaj }));
  T.check('3. the next race, unrepaired: the old order first, only the new parts and roof steps after it', s(r.zdr) === s([[1, 'splitter', 1], [2, '#streha', 0], [3, '#streha', 3], [4, 'bumperR', 2]]) && r.zn === 4, s(r.zdr));
  T.check('3. one race: its own order, the bad entries out; a knock left out (over 96): the order moved with it', s(r.sam) === s([[0, 'splitter', 1], [1, '#streha', 0], [2, '#streha', 3], [3, 'bumperR', 2]]) && r.vn === 96 && s(r.veliko) === s([[0, 'a', 0], [96, 'b', 0]]), s([r.sam, r.veliko]));
  T.check('4. the knocks\' marks noted by the race and kept in the career\'s state', r.sl.z > 0 && r.sl.d.length > 0 && r.sl.d.length <= r.sl.z && r.sl.d.every(q => q.length === 4 && q[3] > 0), s(r.sl));
  for (const [ime, q] of [['the car screen\'s', r.men], ['the garage\'s', r.gar]]) {
    T.check('4. ' + ime + ' car: the marks, the side scrape with its stretch and the broken pane on it', q[0].n === 0 && q[1].n === r.sl.d.length && s(q[1].h) === s(r.sl.d.map(e => e[3])) && s(q[1].s) === s([0.6, 0]) && s(q[1].x) === s([-1.2, 0.8]) && s(q[1].w) === s([1, 0, 0, 0]), s(q[1]));
    T.check('4. ' + ime + ' car repaired: none of them left', q[2].n === 0 && q[2].h.length === 0 && s(q[2].s) === s([0, 0]) && !q[2].w.some(Boolean), s(q[2]));
  }
  T.check('4. the next race, unrepaired: both races\' marks (one place once, the stronger), scrapes and panes', s(r.dvoje) === s([[[1, 0.5, 0.8, 0.7], [-1, 0.5, 0.8, 0.9], [0, 0.5, -0.8, 0.3]], [0.5, 0.2, -1, 1.5, -0.4, 0.4], [1, 0, 0, 0]]), s(r.dvoje));
  T.check('4. a scrape saved before the stretches: the whole side; the marks alone are damage, nothing is none', s(r.star.slice(0, 4)) === s([0.5, 0, -1000, 1000]) && r.samo && r.nic, s([r.star, r.samo, r.nic]));
  for (const id of ['kamen', 'zlatica', 'zrcalni']) {
    const q = await page.evaluate(async (id) => {
      const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)), M = Core.MODELS.find(q => q.id === id), pos = (v) => Float32Array.from(v.body.geometry.attributes.position.array), SC = Render.setShowCar;
      g.S.car = Core.MODELS.indexOf(M); g.race.skBrez = true; g.onAction('restart'); await raf(); g.pause(); await raf(); const P = g.race.player; if (P.m.id !== id) return { err: P.m.id };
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
  // 5. PERUN's right headlight comes loose where its way out is a hair's breadth from the limit of kitLoosen's choice (0.2 of its path): the
  // record's knocks, rounded to 1 mm, turned it the other way in the garage, 11 cm off (garaza-skoda-vozila, some runs only). The way is kept
  // (red, bits 4 and 8). An older save, without them: it still opens
  const TRKI = [[6, [[-0.8627249766548628, -0.98, 0.008833862436003983], [1.7761191268467809, 0.98, 0.03145358203910291], [2.0286, 0.9679989116312936, 0.06966783775249497], [2.0286, 0.5529919180599973, 0.015999470551032572], [1.8929906519916837, 0.98, 0.08158622162882238], [2.0286, 0.7623078443622217, 0.013675084710121153], [2.0286, 0.8345691991318017, 0.09370518916286528]]],
    [5, [[-0.36864932080381546, 0.98, 0.0777194715803489], [2.0286, 0.9194586477894335, 0.020301484721712768], [2.0286, 0.791354662454687, 0.02837181503418833], [2.0286, 0.5074369080318137, 0.02926180947339162], [2.0286, 0.6910202577197924, 0.03627729066181928], [2.0286, 0.7764032760821282, 0.016676594950258732]]]];
  for (const [k, [kdaj, trki]] of TRKI.entries()) {
    const q = await page.evaluate(async ([kdaj, trki]) => {
      const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)), M = Core.MODELS.find(q => q.id === 'perun'), pos = (v) => Float32Array.from(v.body.geometry.attributes.position.array), SC = Render.setShowCar, n = 'headR';
      g.S.car = Core.MODELS.indexOf(M); g.race.skBrez = true; g.onAction('restart'); await raf(); g.pause(); await raf(); const P = g.race.player; if (P.m.id !== 'perun') return { err: P.m.id };
      const v = Render.viewOf(P), a0 = pos(v), H = Core.partsOf(M)[n], R = v.body.geometry.userData.ranges[n];
      for (let i = 0; i < trki.length; i++) { const [lx, lz, amt] = trki[i]; if (i === kdaj - 1) P.dz[H.z] = Math.max(0.7, H.th); P.dents.push({ lx, lz, amt }); await raf(); await raf(); }
      const a1 = pos(v), d = JSON.parse(JSON.stringify(g.skodaOf(P, null, Render.stanjeOf(P)).dirka)), e = (d.red || []).find(q => q[1] === n);
      const razl = (d) => { SC(M, 0, 1, null); const w0 = pos(SC.car); SC(M, 0, 1, null, d); const w1 = pos(SC.car); let mx = 0, del = 0; for (let i = 0; i < a0.length; i++) { const x = Math.abs((w1[i] - w0[i]) - (a1[i] - a0[i])); mx = Math.max(mx, x); if (i >= R.o[0] * 3 && i < R.o[1] * 3) del = Math.max(del, Math.abs(w1[i] - w0[i])); } return { mx, del, visi: !!SC.car.kit.ajar[n] }; };
      return { visi: !!v.kit.ajar[n], e, zdaj: razl(d), prej: razl(Object.assign({}, d, { red: d.red.map(q => [q[0], q[1], q[2] & 3]) })) };
    }, [kdaj, trki]);
    T.check('5. PERUN ' + (k + 1) + ': the headlight right at the limit of its way out turns in the garage as in the race (within 2 cm); an older save opens it too', !!q.e && q.visi && (q.e[2] & 4) === 4 && q.zdaj.visi && q.zdaj.mx < 0.02 && q.prej.visi && q.prej.del > 0.02, s(q));
  }
  // 6. the same knocks every time. WL: the wheels off (bits) after the last one. In the race a loose bumper may lean on the road, by the body's
  // pose there (hangRoad: a wheel off, a slope); the garage's car stands level, so a bumper leaning at the end is left out, with all it carries
  for (const [id, WL] of [['kolibri', 0], ['kolibri', 8], ['perun', 0], ['truck', 0], ['kaze', 0]]) {
    const q = await page.evaluate(async ([id, WL]) => {
      const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)), M = Core.MODELS.find(q => q.id === id), pos = (v) => Float32Array.from(v.body.geometry.attributes.position.array), SC = Render.setShowCar;
      g.S.car = Core.MODELS.indexOf(M); g.race.skBrez = true; g.onAction('restart'); await raf(); g.pause(); await raf(); await raf(); const P = g.race.player; if (P.m.id !== id) return { err: P.m.id };
      const v = Render.viewOf(P), a0 = pos(v), U = v.body.geometry.userData, rn = U.ranges || {}, wr = U.wr || [], fr = (n) => { for (let i = 0; i < n; i++) Render.frame(1 / 60, 1, P, g.S.camera, { noFx: true }); };
      const viseci = () => ((v.kit && v.kit.hang) || []), kot = () => viseci().map(H => H.n + H.s).join(' '); let nihali = 0;
      P.dmg = 0.75; P.dz.fill(0.55); P.speed = 12; fr(1);
      const TRKI = [[0.98, 0.5, 0.3], [0.2, 0.98, 0.35], [-0.98, -0.6, 0.3], [-0.55, -0.98, 0.35], [-0.6, 0.98, 0.3], [0.1, -0.98, 0.35], [-0.98, 0.7, 0.3], [0.7, 0.98, 0.3]];
      for (const [k, [x, z, amt]] of TRKI.entries()) { P.speed = P.vx = k % 2 ? 2 : 14; fr(4); if (viseci().some(H => Math.abs(H.s) > 0.02)) nihali++;
        P.dents.push({ lx: x * M.len / 2, lz: z * M.wid / 2, amt }); for (let i = 0; i < 4; i++) P.dz[i] += 0.03; fr(1); }
      P.wreck.wl = WL; P.speed = P.vx = P.vz = 0; for (let k = 0, n = 0, s = kot(); k < 1500 && n < 30; k++) { fr(1); const z = kot(); n = z === s ? n + 1 : 0; s = z; }
      const a1 = pos(v), d = JSON.parse(JSON.stringify(g.skodaOf(P, null, Render.stanjeOf(P)).dirka)), kos = (i) => Object.keys(rn).find(n => ['o', 'i'].some(w => rn[n][w] && i >= rn[n][w][0] && i < rn[n][w][1])) || '-';
      const vKolesu = (i) => wr.some(e => i >= e.a && i < e.b), sloni = viseci().filter(H => H.road && H.s), brez = (i) => sloni.some(H => H.on.includes(kos(i)));
      const razl = (w0, w1, kolesa) => { let mx = a0.length === w0.length ? 0 : 9, j = 0; for (let i = 0; i < a0.length && mx < 9; i++) { const x = Math.abs((w1[i] - w0[i]) - (a1[i] - a0[i])); if (x > mx && !brez(i / 3 | 0) && (kolesa || !vKolesu(i / 3 | 0))) { mx = x; j = i; } } return [+mx.toFixed(4), kos(j / 3 | 0)]; };
      SC(M, 0, 1, null); const w0 = pos(SC.car); SC(M, 0, 1, null, d); const meni = razl(w0, pos(SC.car), true);
      const G = Render.garageCar(M, 0, 1, true, null), g0 = pos(G); Render.garageState(G, d, { m: M, color: 0, num: 1, stripe: true }); const gar = razl(g0, pos(G), false);   // (the garage's rear wheels are meshes of their own, those in its body folded away)
      let velik = 0, kolo = 0; for (let i = 0; i < a0.length; i++) { const x = Math.abs(a1[i] - a0[i]); velik = Math.max(velik, x); if (vKolesu(i / 3 | 0)) kolo = Math.max(kolo, x); }
      return { meni, gar, velik: +velik.toFixed(3), kolo: +kolo.toFixed(4), wr: wr.length, nihali, sloni: sloni.map(H => H.n + ' ' + H.s.toFixed(3)), n: d.udarci.length, wl: d.wl | 0 };
    }, [id, WL]);
    const kit = id === 'kolibri' || id === 'perun', ime = id.toUpperCase() + (WL ? ', a wheel off' : '');
    T.check('6. ' + ime + ': eight set knocks on the move, the car screen\'s and the garage\'s body within 2 mm of the race\'s', !q.err && q.n === 8 && q.velik > 0.05 && q.wl === WL && (!kit || q.nihali > 2) && q.meni[0] < 0.002 && q.gar[0] < 0.002, s(q));
    if (!kit) T.check('6. ' + ime + ': the rear wheels drawn in the body not dented', q.wr > 0 && q.kolo < 1e-4, s({ wr: q.wr, kolo: q.kolo }));
  }
  T.check('4. a broken `lost` (7) laid on: no error, the car as with no part lost', typeof r.pokv === 'number' && r.pokv >= 0 && r.pokv < 1e-4, s(r.pokv));
  T.check('4. an old body, every list of a wrong type: no error, the car as without damage, its panels and lenses hidden', typeof r.pokvK === 'number' && r.pokvK >= 0 && r.pokvK < 1e-4, s(r.pokvK));
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
