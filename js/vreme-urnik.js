/* =========================================================================
   VREME — the changing day (»Changing« in the weather menu, 'change') on the roads that have a schedule of their own (def.vremeUrnik in
   js/tracks/<id>.js, by the local climate): first the roads over 10 km (Hakone, Nordschleife nring, Livorno, Caracoles, Tatev, Pikes Peak on
   tarmac and on gravel, the same weather), then the other free roads, each with its own list. IDS: the roads that may have one; without a list
   (def.vremeUrnik) such a road keeps the weather of every other road (game.js weatherOf). Docs: docs/vreme-med-dirko.md.
   The shared core only, no picture of its own: a schedule by the share of the whole race (on a circuit all its laps; the same on every run, no
   random draw), the course of the day (the start at 6.00 in a low morning sun, the sun up through the day, the evening, the night in the last
   10 % and the finish at 22.00) and the weather the schedule gives at a point of the race. The rain is the race's own plan: dez() gives its
   points in shares of the race (Race opts.weather, Core wxPlan and _wxShare: the water, the tyres, the rivals, the forecast and the radio as
   on any changing day); the rest is js/game.js vremeStep's: the storm (Render.setStorm), the rainbow, the time of day (Render.setAtmos /
   setTodK), the hail and the snow (js/render-vreme.js, js/vreme-ucinki.js).
   The kinds of a schedule's piece (k): 'dez1' light rain with a rainbow, 'dez2' rain, 'dez3' a downpour with lightning, 'nevihta' a
   thunderstorm without rain (a build-up before it: the sky darkens, the wind rises), 'toca' hail, 'sneg1' / 'sneg2' / 'sneg3' snow (thin,
   middle, deep on the road). The driving changes only on snow and hail (grip, docs/dez-sneg.md) and on the water of the rain, as ever.
   ========================================================================= */
(function (root) {
  'use strict';
  const IDS = ['hakone', 'nring', 'livorno', 'caracoles', 'pikes', 'pikesg', 'tatev', 'chapman', 'monaco', 'zurich', 'koror', 'tapini', 'spa', 'mapileng'];
  const KINDS = { dez1: { rain: 0.3, bow: 1 }, dez2: { rain: 0.6 }, dez3: { rain: 1, storm: 1 }, nevihta: { rain: 0, storm: 1 }, toca: { rain: 0.4, hail: 1 },
    sneg1: { rain: 0, snow: 1 }, sneg2: { rain: 0, snow: 2 }, sneg3: { rain: 0, snow: 3 } };
  const NIGHT = 0.9;      // the night: the last 10 % of the race
  const DAWN = 0.08;      // the early morning: the first 8 % (a low sun from the east), then the day
  const DUSK = 0.72;      // the evening from here: todK from 0 (day) to 0.75 (the night) at NIGHT, 1 at the finish
  const RAMP = 0.015;     // a piece comes and goes over 1.5 % of the race (the rain grows and eases, it does not snap)
  const PREP = 0.03;      // a thunderstorm's build-up: 3 % of the race before it (about a minute of a 20-minute run)
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const has = (d) => !!d && IDS.indexOf(d.id) >= 0 && Array.isArray(d.vremeUrnik);   // (a listed road with its own schedule; []: sun all day, the night at the end)
  // a road's schedule: its own (def.vremeUrnik, a list of { od, do, k } in shares of the race, 0..1) checked and in order; none: sun all day
  function urnik(def) {
    const L = def && Array.isArray(def.vremeUrnik) ? def.vremeUrnik : [];
    return L.filter(p => p && KINDS[p.k] && +p.do > +p.od).map(p => ({ od: clamp(+p.od, 0, 1), do: clamp(+p.do, 0, 1), k: p.k })).sort((a, b) => a.od - b.od);
  }
  // the share of the sunny race (no rain, storm, hail or snow) in a schedule: ~0.75 by the decisions
  function sunShare(U) { let w = 0, e = 0; for (const p of U) { const a = Math.max(p.od, e); if (p.do > a) w += p.do - a; e = Math.max(e, p.do); } return 1 - w; }
  // the day at share f of the race: todK (0 day … 1 night, Render.setTodK), dawn (the early morning), the hour (6.0 … 22.0, for the HUD and the tests)
  function day(f) {
    f = clamp(f, 0, 1);
    const todK = f < DUSK ? 0 : f < NIGHT ? 0.75 * (f - DUSK) / (NIGHT - DUSK) : 0.75 + 0.25 * (f - NIGHT) / (1 - NIGHT);
    return { todK, dawn: f < DAWN, night: f >= NIGHT, hour: +(6 + 16 * f).toFixed(2) };
  }
  // the rain of a schedule as the race's plan (Race opts.weather, Core wxPlan): points { f, fd, to }: from the share f of the race the rain goes
  // to `to` over fd. Every piece's rain is there from its start to its end, it comes and goes over a RAMP outside them (two pieces closer than
  // two RAMPs: straight from the one's rain to the other's)
  const DZ = new WeakMap();   // (a schedule's plan, worked out once: at)
  function dez(U) {
    const P = []; let r = 0, e = 0;
    const to = (f, fe, v) => { if (v === r) return; f = Math.max(f, e, 0); fe = Math.max(fe, f + 0.001); P.push({ f: +f.toFixed(5), fd: +(fe - f).toFixed(5), to: v }); r = v; e = fe; };
    U.forEach((p, i) => { const N = U[i + 1]; to(p.od - RAMP, p.od, KINDS[p.k].rain || 0); if (!N || N.od - p.do >= 2 * RAMP) to(p.do, p.do + RAMP, 0); });
    return P;
  }
  function rainAt(P, f) { let r = 0; for (const p of P) { if (f <= p.f) break; const k = (f - p.f) / p.fd; r = k >= 1 ? p.to : r + (p.to - r) * k; } return r; }
  // the weather at share f of the race: the strength (0..1) of the piece under way (RAMP in and out), its rain, storm, hail, snow and
  // rainbow; prep: a thunderstorm's build-up to come (0..1); k: the piece's kind ('' sun)
  function at(U, f) {
    f = clamp(f, 0, 1);
    const o = { k: '', s: 0, rain: 0, storm: 0, hail: 0, snow: 0, depth: 0, bow: 0, prep: 0 };   // (snow: the falling snow, depth × strength; depth: the piece's whole depth 1..3)
    for (const p of U) {
      const s = Math.min(1, (f - p.od) / RAMP + 1, (p.do - f) / RAMP + 1);   // (full inside, falling to 0 a RAMP outside each end)
      if (p.k === 'nevihta' && f < p.od && f > p.od - PREP) o.prep = Math.max(o.prep, (f - p.od + PREP) / PREP);
      if (s <= 0) continue;
      const K = KINDS[p.k];   // (the hail and the snow each by its own ramp: no jump of the grip between two pieces)
      if (K.hail) o.hail = Math.max(o.hail, s); if (K.snow && K.snow * s > o.snow) { o.snow = K.snow * s; o.depth = K.snow; }
      if (s < o.s) continue; o.k = p.k; o.s = s; o.storm = K.storm && s > 0.5 ? 1 : 0; o.bow = K.bow && s > 0.5 ? 1 : 0;
    }
    let P = DZ.get(U); if (!P) DZ.set(U, P = dez(U)); o.rain = rainAt(P, f);   // (the race's own rain: one source, dez)
    return o;
  }
  // the grip of the road under the weather (docs/dez-sneg.md; on top of Race.cold.gk, the driving physics stay as they are): snow lying on the
  // road by its depth (a dusting: as a cold road, COLD.road 0.7; a layer: 0.46, as the snowy tarmac of the game; deep: 0.35, packed snow,
  // the sources 22–38 % of dry), hail on the road 0.7 on top of its rain's water (the ice balls roll under the tyres); s: the piece's strength
  const SNOW_G = [1, 0.7, 0.46, 0.35], HAIL_G = 0.7;
  // the snow's whole depth (1..3) of a weather: at()'s depth; w.snow alone is the depth times the strength (a fraction on a piece's ramp)
  function depthOf(w) { const d = w.depth != null ? +w.depth : Math.ceil((+w.snow || 0) - 1e-9); return d > 0 ? Math.min(3, Math.round(d)) : 0; }
  function grip(w) {
    if (!w) return 1;
    const d = depthOf(w), s = clamp(+w.s || 0, 0, 1), g = (G, k) => 1 - (1 - G) * Math.min(s, k);   // (k: the snow's, the hail's own strength)
    return +Math.min(d ? g(SNOW_G[d], w.depth ? (+w.snow || 0) / w.depth : 1) : 1, w.hail ? g(HAIL_G, +w.hail) : 1).toFixed(4);
  }
  const api = { IDS, KINDS, NIGHT, DAWN, DUSK, RAMP, PREP, SNOW_G, HAIL_G, has, urnik, sunShare, day, dez, rainAt, at, grip, depthOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VremeUrnik = api;
})(typeof window !== 'undefined' ? window : this);
