/* THE GARAGE'S SHOWS FOR THE PARTS THAT HAD NONE (21. 12. 2026; the templates: docs/garaza-animacije.md)
   Till now js/garage3d.js knew nothing of these elements: its fitPart took them for a decal on the side's middle (partSpot's default),
   so an arm carried a roof scoop to the door. Here: where each sits on the car, what happens as it snaps on, the camera's look at it
   at the end, and for the three films (no part to carry) a show of their own by the paint's template.
   - by the lamps' template (the nose): relijske_luci (snapped on, the car's lamps flash once)
   - by the wing's template (carried by the arm, snapped on, the old one back to the trolley): stresna_zajemalka, antena, zaluzije,
     vlecne_kljuke, lovilci_blata
   - by the aero kit's template (a large piece off the trolley, the car settles under it): streha
   - by the paint's template (the glass chamber down, from the top down, the drying column): zatemnitev, soncni_pas, crte
   (stevilke: abolished, docs/deli.md; no show.)
   js/garage3d.js calls: spot (partSpot), snap and look (fitPart, after the swap and before KONČANO), film + show (its API's fitPart).
   Its helpers come in GX (the scene's own coroutines, camera, arms' chamber and dryer, particles); nothing here touches the race. */
const GarageAnimDeli = (function () {
  'use strict';
  // where on the car (in its frame: x forward, y up, z to the side sd); out: the way the part faces (the arm comes from there)
  const HARD = {
    relijske_luci:     { at: (K, hh) => ({ x: K.front, y: hh(0.42), z: K.hw * 0.3, out: [1, 0, 0] }), cam: { yaw: 1.05, pitch: 0.2, dist: 4.6 }, tpl: 'luci' },
    stresna_zajemalka: { at: (K) => ({ x: roofX(K), y: K.top + 0.1, z: 0, out: [0, 1, 0] }), cam: { yaw: 0.75, pitch: 0.62, dist: 5.2 }, tpl: 'krilo' },
    antena:            { at: (K) => ({ x: roofX(K) - 0.45, y: K.top + 0.1, z: K.hw * 0.3, out: [0, 1, 0] }), cam: { yaw: -0.5, pitch: 0.5, dist: 4.8 }, tpl: 'krilo' },
    zaluzije:          { at: (K) => ({ x: (roofX(K) - 0.5 + K.deckX) / 2, y: K.top + 0.1, z: 0, out: [0, 1, 0] }), cam: { yaw: -0.75, pitch: 0.55, dist: 5.0 }, tpl: 'krilo' },
    streha:            { at: (K) => ({ x: roofX(K), y: K.top + 0.1, z: 0, out: [0, 1, 0] }), cam: { yaw: 0.9, pitch: 0.5, dist: 6.0 }, tpl: 'aero' },
    vlecne_kljuke:     { at: (K, hh) => ({ x: K.rear, y: hh(0.12), z: K.hw * 0.3, out: [-1, 0, 0] }), cam: { yaw: -1.1, pitch: 0.14, dist: 4.4 }, tpl: 'krilo' },
    lovilci_blata:     { at: (K) => ({ x: K.wrx - K.wr - 0.06, y: K.wr * 0.7, z: K.hw, out: [0, 0, 1] }), cam: { yaw: -0.55, pitch: 0.12, dist: 4.6 }, tpl: 'krilo' },
  };
  // the films: the band of the car's height the film is laid over (k of the height from the bottom: from, to), the look, the mist's colour
  const FILM = {
    soncni_pas: { band: [1.0, 0.72], yaw: 0.95, pitch: 0.3, dk: 0.72, t: 1.0, col: [0.75, 0.9, 1.0] },   // (the windscreen's top)
    zatemnitev: { band: [1.0, 0.5], yaw: 0.45, pitch: 0.26, dk: 0.86, t: 1.4, col: [0.55, 0.62, 0.72] },   // (the glass, down to the sills)
    crte:       { band: [1.0, 0.0], yaw: 0.4, pitch: 0.34, dk: 1.0, t: 1.7, col: [1.0, 1.0, 1.0] },        // (the whole body)
  };
  const roofX = (K) => (K.wfx + K.wrx) / 2 - 0.12 * (K.wfx - K.wrx);   // (the roof's middle: a little behind the middle between the axles)
  const has = (el) => !!HARD[el], film = (el) => !!FILM[el], list = () => Object.keys(HARD).concat(Object.keys(FILM));
  const spot = (el, K, hh) => HARD[el] ? HARD[el].at(K, hh) : null;
  // (K154, 24. 12.: a tap on the car's roof, js/garage3d.js carHit: q the place in the car's frame, ny how far up its face looks, mt the
  // car's mounts (js/deli.js): the roof's front the scoop's, the rest the sunroof's; a car that draws only one of the two: that one on
  // the whole roof; neither (or not the roof): null, the tap the paint's as before)
  const roofEl = (K, q, ny, mt) => { if (!K || !mt || !(mt.streha || mt.stresna_zajemalka) || !(q.y > K.top - 0.2 * (K.top - K.bottom)) || !(ny > 0.6 || q.y > K.top - 0.02)) return null;
    if (!mt.streha || !mt.stresna_zajemalka) return mt.streha ? 'streha' : 'stresna_zajemalka';
    return q.x > roofX(K) + 0.15 ? 'stresna_zajemalka' : 'streha'; };

  // snapped on (the new car in the old one's place): a click, a few sparks from the seam, the car takes the weight
  function snap(X, el, P) {
    const H = HARD[el], p = P.at, o = P.S.out, big = H.tpl === 'aero';
    X.fitLog('deli.snap', { el, tpl: H.tpl, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) });
    for (let j = 0; j < (big ? 14 : 7); j++) X.spark(p.x + X.rnd(-0.1, 0.1), p.y, p.z + X.rnd(-0.1, 0.1), o.x * 1.2 + X.rnd(-1.4, 1.4), Math.abs(o.y) * 1.2 + X.rnd(0.2, 1.4), o.z * 1.2 + X.rnd(-1.4, 1.4), X.rnd(0.2, 0.45), 0.05, 0.012, [1, 0.75, 0.35], 1, 9, 0.4, 0);
    X.glint(p, big ? 0.6 : 0.4); X.SFX.clunk(big ? 0.5 : 0.25);
    if (X.cur) X.spawn(X.settle(X.cur, big ? 0.012 : o.y > 0.7 ? 0.006 : 0.004));
  }
  // the look at the part where it sits (the arm away first: 0.8 s, then 1.5 s); the rally lamps: lit twice, the light on the floor before the nose
  function* look(X, el, P, away) {
    const H = HARD[el], K = P.K, cv = X.cur, c = H.cam, L = P.S.sd < 0 ? -1 : 1;
    const a = H.at(K, (f) => K.bottom + (K.top - K.bottom) * f), V = X.view({ at: [a.x * 0.8, Math.max(0.35, a.y - 0.1), a.z * L * 0.6], yaw: c.yaw * (a.out[2] ? L : 1), pitch: c.pitch, dist: c.dist + Math.max(0, K.front - K.rear - 4.2) * 0.4 });
    X.fitLog('deli.look', { el });
    yield* away;   // (the arm out of the picture first)
    yield* X.par(X.camTo(V, 0.8, X.EZ.io), (function* () {
      yield* X.wait(0.6);
      if (el === 'relijske_luci' && cv) { for (let n = 0; n < 2; n++) { X.lamps(cv, 1, 0); X.fitLog('deli.flash', { lit: cv.head && cv.head[0] ? +cv.head[0].material.opacity.toFixed(2) : null }); X.SFX.click(); X.glint(P.at, 0.9, 0xfff2c8); yield* X.wait(0.22); X.lamps(cv, 0, 0); yield* X.wait(0.14); } X.idleOn(cv); }   // (then as the car stands in the garage: its lamps out)
      else { X.glint(P.at, 0.55); if (cv) X.sparkle(cv, 4); yield* X.wait(0.5); }
    })());
    yield* X.wait(0.25);
  }

  // a film (no part: nothing for an arm to carry): by the paint's template. The glass chamber down, the arms parked; the new body over
  // the old one from the top down to the film's band's lower edge, a fine mist at the edge (the film wetted on); the chamber up, the
  // drying column out, its warm air over the car, glints; KONČANO, the column down, home
  function* show(X, el, spec, o) {
    const F = FILM[el], cv = X.cur; if (!cv) return;
    X.previewOff(); X.FIT.n++; X.FIT.log.length = 0;
    yield* X.wheelsIn();   // (the wheels back in first, as in fitPart)
    if (X.liftOn()) yield* X.liftDown(cv, false);
    const K = cv.kit, x0 = K.front + 0.25, x1 = K.rear - 0.25, hh = (f) => K.bottom + (K.top - K.bottom) * f;
    const dC = X.clamp(5.6 + (K.front - K.rear) * 0.52 + Math.max(0, K.top - 1.5) * 0.6, 7.2, 9.6) * F.dk, yC = 0.5 + K.top * 0.3;
    const V0 = X.view({ at: [x0 * 0.12, yC, 0], yaw: F.yaw, pitch: F.pitch, dist: dC }), V1 = X.view({ at: [x1 * 0.08, yC, 0], yaw: F.yaw - 0.14, pitch: F.pitch, dist: dC });
    const VD = X.view({ at: [(K.front + X.DRY.x) * 0.22, 0.85 + K.top * 0.15, 0], yaw: X.HOME.yaw + 0.12, pitch: 0.25, dist: dC / F.dk + 0.8 });
    X.fitLog('plan', { el, film: 1, from: o.from || 0, to: o.to || 0 });
    X.chamberColor(0xdfeaff);
    X.fitLog('film.chamber', { el });
    yield* X.par(X.chamberTo(1, 1.2), X.armsPark(1.2), X.camTo(V0, 1.2));
    const nw = yield* X.built(spec); X.bodyOver(cv, nw);
    const h0 = K.top + 0.05, hA = Math.min(h0, hh(F.band[0]) + 0.05), hB = F.band[1] <= 0 ? -0.15 : hh(F.band[1]);
    const mist = (h, n) => { for (let j = 0; j < n; j++) { const sd = Math.random() < 0.5 ? -1 : 1, top = h > K.top - 0.2, p = X.carPt(cv, X.rnd(x1 + 0.3, x0 - 0.3), h + 0.03, top ? X.rnd(-0.8, 0.8) * K.hw : sd * K.hw * 1.02);
      X.puff(p.x, p.y, p.z, X.rnd(-0.1, 0.1), X.rnd(-0.35, -0.1), X.rnd(-0.1, 0.1), X.rnd(0.3, 0.6), 0.04, 0.22, F.col, 0.22, 0.3, 1.2, 0.02); } };
    X.cutAt(cv, nw, hA);
    X.fitLog('film.lay', { el, h0: +hA.toFixed(2), h1: +hB.toFixed(2) });
    X.sLoop('paint', 'bandpass', 5200, 0.9, 0.07);
    yield* X.par(X.camTo(V1, F.t + 0.2, X.EZ.sine), X.tween(F.t, (k, u) => { const h = X.lerp(hA, hB, X.EZ.sine(u)); X.cutAt(cv, nw, h); mist(h, 2); }));
    X.sLoop('paint', 'bandpass', 5200, 0.9, 0);
    X.takeOver(cv, nw);   // (the rest of the new body at once: under the band nothing changes)
    X.fitLog('swap', { el, to: o.to || 0 });
    X.SFX.click();
    // drying: the glass up, the column out, warm air from the nose; no wet paint here (the film is dry: only the air and the glints)
    X.fitLog('film.dry', { el }); X.dryerHeat(1); X.chamberColor(null);
    const D = X.DRY, air = (n) => { for (let j = 0; j < n; j++) { const y = X.rnd(0.45, 2.0) - (1 - D.k) * D.H; if (y < 0.3) continue; X.puff(D.x - D.hx - 0.05, y, D.z + X.rnd(-0.42, 0.42), X.rnd(-3.6, -2.6), X.rnd(-0.1, 0.25), X.rnd(-0.5, 0.5), X.rnd(0.6, 0.9), 0.12, 0.8, [1.0, 0.5, 0.2], 0.1 * D.heat, -0.25, 1.1, 0.02); } };
    yield* X.par(X.chamberTo(0, 1.0), X.dryerTo(1, 0.7), X.camTo(VD, 0.9), X.tween(1.3, () => { air(2); if (Math.random() < 0.25) X.sparkle(nw, 1); }));
    X.sparkle(nw, 10); X.SFX.ping(1760); X.dryerHeat(0);
    X.hud('done', { kind: el });
    yield* X.par(X.home(1.0), X.dryerTo(0, 1.0));
  }

  return { has, film, list, spot, roofEl, snap, look, show, HARD, FILM };
})();
