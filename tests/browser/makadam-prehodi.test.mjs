// The gravel's soft seams and the trail the tyres carry onto the asphalt (js/makadam-prehodi.js), looks only:
// Kildare, Harju and Krásna Hôrka (def.surf, not frozen) get the seam overlay (js/world.js gravelSeams, as Medvode's): one mesh, one draw call,
// a seam at each boundary of asphalt and gravel; Spa gets none. A wheel that rolled on gravel lays a pale trail on the asphalt (80 m, 3 minutes: the user's choice), fainter by the
// metre and gone after `doseg` m; a rival's in fewer, longer pieces by its rear wheels only (a full field's fit in the mesh); a frozen track none; none off clean tyres, none on the grass, none in the cold; the trail fades away over `cas` s; one mesh; a new
// race clears it.
//   node tests/browser/makadam-prehodi.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Gravel: soft seams and the trail on the asphalt');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', mode: 'tt' }, { width: 360, height: 640 });
  const seams = () => page.evaluate(() => {
    const Tr = window.__game.race.track, ms = []; Render.world.root.traverse(o => { if (o.name === 'roadSeams') ms.push(o); });
    const out = { n: ms.length, frozen: !!(Tr.def.test || Tr.def.pending) }; if (ms.length !== 1) return out;
    const m = ms[0], sd = m.userData.seams || {};
    return Object.assign(out, { cuts: (sd.at || []).length, verts: m.geometry.attributes.position.count, oneMat: !Array.isArray(m.material), cast: m.castShadow, ton: m.userData.ton });
  });
  const want = { kildare: 4, harju: 6, krasnahorka: 1 }, across = { kildare: 6, harju: 8, krasnahorka: 8 };   // (seams on the lap; quads across the road, each track's own road strips)
  for (const id of Object.keys(want)) {
    await startTrack(page, id);
    const a = await seams();
    console.log(id, JSON.stringify(a));
    T.check(`${id}: not frozen, one overlay mesh (roadSeams), one material, no shadow cast`, !a.frozen && a.n === 1 && a.oneMat && !a.cast, JSON.stringify({ n: a.n, frozen: a.frozen }));
    T.check(`${id}: ${want[id]} seams, 22 rows x ${across[id]} quads each`, a.cuts === want[id] && a.verts === want[id] * 22 * across[id] * 6, `${a.cuts} seams, ${a.verts} vertices`);
    T.check(`${id}: the trail's colour from the track's gravel (0.2 .. 0.9)`, Array.isArray(a.ton) && a.ton.length === 3 && a.ton.every(v => v >= 0.2 && v <= 0.9), JSON.stringify(a.ton));
    if (id !== 'kildare') continue;

    // one draw call: drawn behind the car at the first seam, with and without the overlay
    const dc = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl'), Pr = Object.getPrototypeOf(gl); let calls = 0;
      for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = Pr[f]; if (o) Pr[f] = function (...x) { calls++; return o.apply(this, x); }; }
      window.__calls = () => calls;
      const g = window.__game, Tr = g.race.track, P = g.race.player, m = Render.world.root.getObjectByName('roadSeams'); g.pause();
      const i = Tr.idx(m.userData.seams.at[1][0] - 8), hd = Tr.hd[i]; P.place(Tr.px[i], Tr.pz[i], hd); if (Tr.hasElev) P.y = P.py = Tr.hy[i]; P.q = Tr.query(P.x, P.z, i, P.q); P.roadY = P.y;
      Render.resetCam(); for (let k = 0; k < 6; k++) Render.frame(1 / 60, 1, P, 'chase', {});
      const count = () => { Render.frame(1 / 60, 1, P, 'chase', {}); const c0 = calls; Render.frame(1 / 60, 1, P, 'chase', {}); return calls - c0; };
      const w = count(); m.visible = false; const wo = count(); m.visible = true; return { w, wo };
    });
    T.check('the overlay drawn in one draw call', dc.w - dc.wo === 1, JSON.stringify(dc));

    // the trail: a wheel rolled along the road ahead of the car, by hand (kolo: the wheel's surface as Core's, 0 asphalt, 2 grass, 5 gravel)
    const tr = await page.evaluate(() => {
      const mk = Render.ext.makadam, g = window.__game, P = g.race.player, ux = 1, uz = 0;
      const o = mk.nastavi(), n = () => mk.stanje.n, mesh = () => { const l = []; Render.scene.traverse(q => { if (q.name === 'makadamSled') l.push(q); }); return l; };
      const roll = (v, k, surf, from, to, wet, cold, rival) => { for (let d = from; d <= to; d += 0.25) mk.kolo(v, k, surf, P.x + ux * d, P.z + uz * d, 0, !!wet, !!cold, !rival); };
      const out = { o, n0: n() };
      roll({}, 0, 0, 0, 30); out.clean = n();                                   // clean tyres: nothing
      const v = {}; roll(v, 0, 5, 0, 10); out.onGravel = n();                    // on the gravel: nothing laid, the tyre picks it up
      roll(v, 0, 0, 10, 10 + o.doseg / 2); out.half = n();                       // the asphalt: a trail
      roll(v, 0, 0, 10 + o.doseg / 2, 10 + o.doseg + 30); out.all = n();
      roll(v, 0, 0, 10 + o.doseg + 30, 10 + o.doseg + 60); out.after = n();      // past its reach: no more
      const ms = mesh(); out.meshes = ms.length;
      if (ms.length === 1) { const c = ms[0].geometry.attributes.color.array; out.aFirst = c[3]; let last = 0; for (let i = 0; i < out.all; i++) if (c[i * 16 + 3] > 0) last = c[i * 16 + 3]; out.aLast = last; out.rgb = [c[0], c[1], c[2]]; out.draw = ms[0].geometry.drawRange.count; }
      const w = {}; roll(w, 1, 5, 0, 10); roll(w, 1, 2, 10, 40); const g0 = n(); roll(w, 1, 0, 40, 60); out.grass = n() - g0;   // over the grass: wiped, none after
      const c = {}; roll(c, 2, 5, 0, 10, false, true); const c0 = n(); roll(c, 2, 0, 10, 30, false, true); out.cold = n() - c0;   // snow, ice: none
      const r = {}; roll(r, 3, 5, 0, 10, true); const r0 = n(); roll(r, 3, 0, 10, 20, true); out.wet = n() - r0;                // rain: mud, darker
      if (ms.length === 1) { const cc = ms[0].geometry.attributes.color.array, q = r0 * 16; out.mud = [cc[q], cc[q + 1], cc[q + 2]]; }
      const rv = {}, lay = (k) => { roll(rv, k, 5, 0, 10, false, false, true); const n0 = n(); roll(rv, k, 0, 10, 10 + o.doseg + 5, false, false, true); return n() - n0; };
      out.rival = [0, 1, 2, 3].map(lay); out.max = mk.stanje.max;                                                           // a rival: the rear wheels only, coarser
      // one draw call more with the trail than without it
      const calls = window.__calls, count = () => { Render.frame(1 / 60, 1, P, 'chase', {}); const c0 = calls(); Render.frame(1 / 60, 1, P, 'chase', {}); return calls() - c0; };
      if (ms.length === 1) { const wi = count(); ms[0].visible = false; const wo = count(); ms[0].visible = true; out.dc = wi - wo; }
      // the fade: after `cas` s every trail's alpha is 0
      mk.flush(performance.now() / 1000 + o.cas + 5);
      if (ms.length === 1) { const cc = ms[0].geometry.attributes.color.array; let mx = 0; for (let i = 0; i < n(); i++) mx = Math.max(mx, cc[i * 16 + 3], cc[i * 16 + 11]); out.faded = mx; }
      mk.clear(); out.cleared = n();
      // the drawn car itself (Render.frame), off the first gravel onto the asphalt: a trail; the same on a frozen track: none
      const Tr = g.race.track, at = Render.world.root.getObjectByName('roadSeams').userData.seams.at[1][0];
      const drive = () => { mk.clear(); for (let m = at - 20; m < at + 20; m += 0.5) { const i = Tr.idx(m), sf = m < at ? 5 : 0; P.place(Tr.px[i], Tr.pz[i], Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i]; P.q = Tr.query(P.x, P.z, i, P.q); P.roadY = P.y; for (let k = 0; k < 4; k++) P.ws[k] = sf; Render.frame(1 / 60, 1, P, 'chase', {}); } return n(); };
      out.car = drive(); const was = Tr.def.pending; Tr.def.pending = true; out.frozen = drive(); if (was === undefined) delete Tr.def.pending; else Tr.def.pending = was; mk.clear();
      return out;
    });
    console.log('trail', JSON.stringify(tr));
    T.check('clean tyres lay nothing, nor does a wheel on the gravel', tr.clean === tr.n0 && tr.onGravel === tr.n0, `${tr.n0} / ${tr.clean} / ${tr.onGravel}`);
    T.check('off the gravel onto the asphalt: a trail, laid as far as its reach and no further', tr.half > tr.onGravel && tr.all > tr.half && tr.after === tr.all, `${tr.half} / ${tr.all} / ${tr.after}`);
    T.check('the trail as chosen: 80 m, 3 minutes', tr.o.doseg === 80 && tr.o.cas === 180 && tr.o.moc === 0.7, JSON.stringify(tr.o));
    T.check('a rival: the rear wheels only, in at most half the pieces; room for a full field (~15300 on Kildare)', tr.rival[0] > 0 && tr.rival[1] > 0 && !tr.rival[2] && !tr.rival[3] && tr.rival[0] * 2 <= tr.all - tr.onGravel && tr.max >= 16000, `${tr.rival} of ${tr.all}, ${tr.max}`);
    T.check('the drawn car lays it off the gravel, on a frozen track it does not', tr.car > 0 && tr.frozen === 0, `${tr.car} / ${tr.frozen}`);
    T.check('one trail mesh (makadamSled), one draw call', tr.meshes === 1 && tr.dc === 1, `${tr.meshes} meshes, ${tr.dc} draw calls`);
    T.check('the trail is fainter by the metre, pale (no dark trail on a dry road)', tr.aFirst > tr.aLast && tr.aFirst <= 0.8 && tr.rgb && Math.min(...tr.rgb) >= 0.2, JSON.stringify({ a0: tr.aFirst, a1: tr.aLast, rgb: tr.rgb }));
    T.check('none after the grass, none in the cold; in the rain it is mud, darker', tr.grass === 0 && tr.cold === 0 && tr.wet > 0 && tr.mud && tr.mud[0] < tr.rgb[0], JSON.stringify({ grass: tr.grass, cold: tr.cold, wet: tr.wet, mud: tr.mud }));
    T.check('the trail fades away (alpha 0 after its time) and a new race clears it', tr.faded === 0 && tr.cleared === 0, `${tr.faded} / ${tr.cleared}`);
  }

  await startTrack(page, 'spa');
  const s = await page.evaluate(() => { let n = 0; Render.world.root.traverse(o => { if (o.name === 'roadSeams') n++; }); return { n, trail: Render.ext.makadam.stanje.n }; });
  T.check('no seam overlay on spa, no trail left from the track before', s.n === 0 && s.trail === 0, JSON.stringify(s));
  T.check('no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
