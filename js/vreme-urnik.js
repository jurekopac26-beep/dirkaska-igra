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
   Nothing jumps: every change from one weather to the next goes on over the race's own width R.w (Core wxWide: ~6 % of its usual time, 15 to 60 s),
   with a soft start and end, round the place the menu's band shows it at; two pieces that follow one another run straight into each other
   (the hail into the rain, the rain into the sun), each number of the weather on its own. Before the first drops the sky darkens, after the
   last it clears (sky); a dry thunderstorm builds up over R.prep (~8 % of the race, at least 20 s).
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
  const WIDE = 0.06;      // a change of the weather, in shares of the race: without a race's own (R.w, Core wxWide: shorter races wider, at least 15 s)
  const PREP = 0.08;      // a thunderstorm's build-up before it: the same (R.prep, at least 20 s)
  // the look of a piece of snow, OFF until the user confirms it (pictures: the branch slike/changing-P30-0101): tla, the snow whitens the ground
  // beside the road too, lightly (js/world-sneg.js, js/vreme-ucinki.js lie); mrak, the snow brings its own clouds, so the evening round it turns
  // grey, not pink (at: cl and sky; render.js applyTheme)
  const VIDEZ = { tla: false, mrak: false };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const has = (d) => !!d && IDS.indexOf(d.id) >= 0 && Array.isArray(d.vremeUrnik);   // (a listed road with its own schedule; []: sun all day, the night at the end)
  // a road's schedule: its own (def.vremeUrnik, a list of { od, do, k } in shares of the race, 0..1) checked and in order; none: sun all day
  function urnik(def) {
    const L = def && Array.isArray(def.vremeUrnik) ? def.vremeUrnik : [];
    return L.filter(p => p && KINDS[p.k] && +p.do > +p.od).map(p => ({ od: clamp(+p.od, 0, 1), do: clamp(+p.do, 0, 1), k: p.k })).sort((a, b) => a.od - b.od);
  }
  // a change's course: 0 to 1 with a soft start and end (k: how much of its width is behind)
  const soft = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  // the share of the sunny race (no rain, storm, hail or snow) in a schedule: ~0.75 by the decisions
  function sunShare(U) { let w = 0, e = 0; for (const p of U) { const a = Math.max(p.od, e); if (p.do > a) w += p.do - a; e = Math.max(e, p.do); } return 1 - w; }
  // the day at share f of the race: todK (0 day … 1 night, Render.setTodK), dawnK (the early morning: 1 at the start, over into the day round
  // DAWN; dawn: it is on), the hour (6.0 … 22.0, for the HUD and the tests). In a very short race the evening begins sooner (never under R.w long)
  function day(f, R) {
    f = clamp(f, 0, 1); const w = R && R.w || WIDE, D = Math.min(DUSK, NIGHT - w);
    const todK = f < D ? 0 : f < NIGHT ? 0.75 * (f - D) / (NIGHT - D) : 0.75 + 0.25 * (f - NIGHT) / (1 - NIGHT), dawnK = 1 - soft((f - Math.max(0, DAWN - w / 2)) / w);
    return { todK, dawnK, dawn: dawnK > 0, night: f >= NIGHT, hour: +(6 + 16 * f).toFixed(2) };
  }
  // where a number of the weather changes in a schedule: points { f, to, d } (at the share f to the level `to`, by d): from one piece straight to
  // the next one's level, with the sun between them down to 0 and up again. lev(K): the number's level in a kind of piece
  function steps(U, lev) {
    const S = []; let r = 0; const go = (f, v) => { if (v !== r) { S.push({ f, to: v, d: v - r }); r = v; } };
    U.forEach((p, i) => { const N = U[i + 1]; go(p.od, lev(KINDS[p.k]) || 0); if (!N || N.od > p.do) go(p.do, 0); });
    return S;
  }
  // a number at share f: the changes begun so far, each soft over w, round its own place; up, dn: a rise so much of w sooner, a fall so much later
  function sum(S, f, w, up, dn) { let r = 0; for (const p of S) r += p.d * soft((f - Math.max(0, p.f - w * (p.d > 0 ? 0.5 + up : 0.5 - dn))) / w); return r < 1e-6 ? 0 : r; }
  // the rain of a schedule as the race's plan (Race opts.weather, Core wxPlan): points { f, to }: round the share f of the race the rain goes to
  // `to`, over the race's own width (Core _weather sums them up the same way)
  const dez = (U) => steps(U, K => K.rain).map(p => ({ f: +p.f.toFixed(5), to: p.to }));
  function rainAt(P, f, w) {
    w = w || WIDE; let r = 0, a = 0;
    for (const p of P) { const k = (f - Math.max(0, p.f - w / 2)) / w; if (k <= 0) break; r = k >= 1 ? p.to : r + (p.to - a) * soft(k); a = p.to; }
    return r;
  }
  const LV = new WeakMap();   // (a schedule's steps, worked out once: at)
  function levels(U) {
    let L = LV.get(U); if (L) return L;
    const windy = (K) => K.snow ? 0 : K.storm ? 1 : 0.3;
    LV.set(U, L = { dez: dez(U), rain: steps(U, K => K.rain), storm: steps(U, K => K.storm), bow: steps(U, K => K.bow), wind: steps(U, windy), snow: steps(U, K => K.snow ? 1 : 0) }); return L;
  }
  // the weather at share f of the race, R the race's widths { w, prep } (race.wst.R): numbers that never jump, 0..1 (the snow 0..3):
  // rain; sky the rain's overcast, before the rain and a little after it; dark the darkness of a dry thunderstorm, from its build-up on; wind
  // (the leaves); storm (the lightning from a half on); bow the rainbow; hail; snow, its piece's depth (depth: 1..3) times its strength. The
  // hail and the snow reach their whole strength in a piece shorter than a change too. cl the snow's clouds (VIDEZ.mrak, else 0). And k: the
  // piece under way by the menu's band ('' sun)
  function at(U, f, R) {
    f = clamp(f, 0, 1); const w = R && R.w || WIDE, pr = R && R.prep || PREP, L = levels(U), one = (v) => clamp(v, 0, 1);
    const o = { k: '', rain: rainAt(L.dez, f, w), sky: one(sum(L.rain, f, w, 0.75, 0.5)), dark: 0, wind: 0, storm: one(sum(L.storm, f, w, 0, 0)), bow: one(sum(L.bow, f, w, 0, 0.5)), hail: 0, snow: 0, depth: 0, cl: 0 };
    if (VIDEZ.mrak) { o.cl = one(sum(L.snow, f, w, 0.75, 0.5)); o.sky = Math.max(o.sky, 0.8 * o.cl); }
    for (const p of U) {
      const K = KINDS[p.k], e = (p.do - p.od) / w / 2; if (f >= p.od && f < p.do) o.k = p.k;
      if (p.k === 'nevihta') o.dark = Math.max(o.dark, soft((f - Math.max(0, p.od - pr)) / pr) * (1 - soft((f - p.do) / w + 0.25)));
      if (!K.hail && !K.snow) continue;
      const s = (soft((f - Math.max(0, p.od - w / 2)) / w) - soft((f - p.do) / w + 0.5)) / (soft(0.5 + e) - soft(0.5 - e)); if (!(s > 1e-6)) continue;
      if (K.hail) o.hail = one(o.hail + s); if (K.snow * s > o.snow) { o.snow = K.snow * one(s); o.depth = K.snow; }
    }
    o.wind = one(Math.max(sum(L.wind, f, w, 0, 0), 0.55 * o.dark));
    return o;
  }
  // the grip of the road under the weather (docs/dez-sneg.md; on top of Race.cold.gk, the driving physics stay as they are): snow lying on the
  // road by its depth (a dusting: as a cold road, COLD.road 0.7; a layer: 0.46, as the snowy tarmac of the game; deep: 0.35, packed snow,
  // the sources 22–38 % of dry), hail on the road 0.7 on top of its rain's water (the ice balls roll under the tyres), each by its own strength
  const SNOW_G = [1, 0.7, 0.46, 0.35], HAIL_G = 0.7;
  // the snow's whole depth (1..3) of a weather: at()'s depth; w.snow alone is the depth times the strength (a fraction while the snow comes or goes)
  function depthOf(w) { const d = w.depth != null ? +w.depth : Math.ceil((+w.snow || 0) - 1e-9); return d > 0 ? Math.min(3, Math.round(d)) : 0; }
  function grip(w) {
    if (!w) return 1;
    const d = depthOf(w), g = (G, k) => 1 - (1 - G) * clamp(k, 0, 1);
    return +Math.min(d ? g(SNOW_G[d], (+w.snow || 0) / d) : 1, g(HAIL_G, +w.hail || 0)).toFixed(4);
  }
  const api = { VIDEZ, IDS, KINDS, NIGHT, DAWN, DUSK, WIDE, PREP, SNOW_G, HAIL_G, has, urnik, sunShare, day, dez, rainAt, at, grip, depthOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VremeUrnik = api;
})(typeof window !== 'undefined' ? window : this);
