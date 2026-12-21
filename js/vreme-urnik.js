/* =========================================================================
   VREME — the changing day on the roads over 10 km (»Changing« in the weather menu, 'change'): Hakone, Nordschleife (nring), Livorno,
   Caracoles, Pikes Peak (pikes and pikesg, the same weather) and Tatev. Docs: docs/vprasanja.md, »vreme-nad-10km«; the plan in #1621.
   The shared core only, no picture of its own: a schedule by the race's distance (the same on every run, no random draw), the course of
   the day (an early sunny morning, the sun up through the day, the evening, the night in the last 10 % of the race) and the weather the
   schedule gives at a point of the race. js/game.js (vremeStep) reads it and drives the rain (Race rain), the storm (Render.setStorm),
   the rainbow and the time of day (Render.setAtmos / setTodK). The roads' own schedules (def.vremeUrnik in js/tracks/<id>.js, from the
   local climate's sources) are the next step, one session a road; until then a road has the default: sun all day, the night at the end.
   The kinds of a schedule's piece (k): 'dez1' light rain with a rainbow, 'dez2' rain, 'dez3' a downpour with lightning, 'nevihta' a
   thunderstorm without rain (a build-up before it: the sky darkens, the wind rises), 'toca' hail, 'sneg1' / 'sneg2' / 'sneg3' snow (thin,
   middle, deep on the road). Only the rain's grip is the race's (as »Rain«); snow and hail may lessen it later (»Dež in sneg«), the
   driving otherwise as ever.
   ========================================================================= */
(function (root) {
  'use strict';
  const IDS = ['hakone', 'nring', 'livorno', 'caracoles', 'pikes', 'pikesg', 'tatev'];
  const KINDS = { dez1: { rain: 0.3, bow: 1 }, dez2: { rain: 0.6 }, dez3: { rain: 1, storm: 1 }, nevihta: { rain: 0, storm: 1 }, toca: { rain: 0.4, hail: 1 },
    sneg1: { rain: 0, snow: 1 }, sneg2: { rain: 0, snow: 2 }, sneg3: { rain: 0, snow: 3 } };
  const NIGHT = 0.9;      // the night: the last 10 % of the race
  const DAWN = 0.08;      // the early morning: the first 8 % (a low sun from the east), then the day
  const DUSK = 0.72;      // the evening from here: todK from 0 (day) to 0.75 (the night) at NIGHT, 1 at the finish
  const RAMP = 0.015;     // a piece comes and goes over 1.5 % of the race (the rain grows and eases, it does not snap)
  const PREP = 0.03;      // a thunderstorm's build-up: 3 % of the race before it (about a minute of a 20-minute run)
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const has = (id) => IDS.indexOf(id) >= 0;
  // a road's schedule: its own (def.vremeUrnik, a list of { od, do, k } in shares of the race, 0..1) checked and in order; none: the default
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
  // the weather at share f of the race: the strength (0..1) of the piece under way (RAMP in and out), its rain, storm, hail, snow and
  // rainbow; prep: a thunderstorm's build-up to come (0..1); k: the piece's kind ('' sun)
  function at(U, f) {
    f = clamp(f, 0, 1);
    const o = { k: '', s: 0, rain: 0, storm: 0, hail: 0, snow: 0, depth: 0, bow: 0, prep: 0 };   // (snow: the falling snow, depth × strength; depth: the piece's whole depth 1..3)
    for (const p of U) {
      const s = Math.min(1, (f - p.od) / RAMP + 1, (p.do - f) / RAMP + 1);   // (full inside, falling to 0 a RAMP outside each end)
      if (p.k === 'nevihta' && f < p.od && f > p.od - PREP) o.prep = Math.max(o.prep, (f - p.od + PREP) / PREP);
      if (s <= 0 || s < o.s) continue;
      const K = KINDS[p.k]; o.k = p.k; o.s = s;
      o.rain = (K.rain || 0) * s; o.storm = K.storm && s > 0.5 ? 1 : 0; o.hail = K.hail ? s : 0; o.snow = K.snow ? K.snow * s : 0; o.depth = K.snow || 0; o.bow = K.bow && s > 0.5 ? 1 : 0;
    }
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
    const d = depthOf(w), g = d ? SNOW_G[d] : w.hail ? HAIL_G : 1, s = Math.max(0, Math.min(1, +w.s || 0));
    return +(1 - (1 - g) * s).toFixed(4);
  }
  const api = { IDS, KINDS, NIGHT, DAWN, DUSK, SNOW_G, HAIL_G, has, urnik, sunShare, day, at, grip, depthOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VremeUrnik = api;
})(typeof window !== 'undefined' ? window : this);
