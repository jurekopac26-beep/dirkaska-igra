/* =========================================================================
   RENDER — the sky and the light of a real track's hour (Grafika: nebo in svetloba, on top of H3 and H4).
   A real track that names its day (def.sonce, js/render-sonce.js) gets, by day and in the dry:
   - the hour: late afternoon, when the sun stands LOW_EL high in the west (Matej's choice B, 4. 12.; def.sonce.ura when the sun never
     climbs that high that day);
   - the season of its date (astronomical, by the hemisphere): season(def), read by the docs and the tests (the player's own season setting
     stays the player's: winter keeps its own sky and light);
   - the sky overhead: a deeper blue the lower the sun (a clear sky is darkest about 90° from the sun: the CIE standard clear sky,
     ISO 15469 / CIE S 011, its direction only, the amounts by eye), a warm band low over the horizon towards a low sun;
   - the shade: lit by that blue sky (the hemisphere light a little bluer), a little deeper under a low sun;
   - the mist in the valleys: a second, shallow layer of js/render-megla.js's haze (def.megla's stays), thin in the afternoon, a little
     thicker towards the evening. The numbers (DOL) are this file's assumption, by eye.
   Every other track (no def.sonce, test: true, pending: true), and winter: as they were (the rain, the dusk and the night: only the sun's direction and the haze, barely seen).
   Render.ext.nebo: { ura(def), season(def), zenith(color, def), warm(U, def, k), light(D, def, id, r), dol(def) }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext) return;
  const LOW_EL = 20;                       // (the late afternoon: the sun this high, degrees)
  const ZEN = [0x2f66c4, 0.55];            // (the zenith's deep blue under a low sun, its share at the horizon; none from HIGH up)
  const HIGH = 60, LOW = 35;               // (degrees: the zenith as it was from HIGH up; the low sun's effects from LOW down)
  const BAND = [0xf2c9a0, 0.5];            // (the warm band towards a low sun: its colour, its share at the horizon)
  const SHADE = [0x9db9ec, 0.22, 0.1];     // (the shade's sky light: towards this blue by this share; under a low sun this much weaker)
  // the valley's layer: visibility (km) and scale height (m) at the track's lowest point: [afternoon, late afternoon]
  const DOL = { vid: [30, 14], H: [150, 130] };
  const real = (def) => !!def && !def.test && !def.pending && !!def.sonce;
  const S = () => Render.ext.sonce;
  const cl = (x) => Math.max(0, Math.min(1, x));

  // the late afternoon's hour (bisection on the sun's elevation between the noon and the evening)
  const memo = new Map();
  function ura(def) {
    const s = def.sonce;
    const key = JSON.stringify(s); if (memo.has(key)) return memo.get(key);
    const noon = 12 + s.tz - s.lon / 15; let a = noon, b = noon + 9;
    if (S().pos(s, a).el <= LOW_EL) { memo.set(key, s.ura); return s.ura; }   // (the sun never that high that day: the track's hour)
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (S().pos(s, m).el > LOW_EL) a = m; else b = m; }
    const h = Math.round(a * 60) / 60; memo.set(key, h); return h;
  }
  // the season of the track's date: the astronomical one, the other way round south of the equator
  function season(def) {
    const [m, d] = String(def.sonce.datum).split('-').map(Number), x = m * 100 + d;
    const n = x >= 321 && x < 621 ? 'spring' : x >= 621 && x < 923 ? 'summer' : x >= 923 && x < 1221 ? 'autumn' : 'winter';
    return def.sonce.lat >= 0 ? n : { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[n];
  }
  // the sun now: its elevation, how low (0 at LOW .. 1 at the horizon)
  function now(def) { const p = S().pos(def.sonce, ura(def)); return { el: p.el, low: cl((LOW - p.el) / LOW) }; }

  // skyTop's hook: the day's zenith colour (before the dusk and the night are blended in)
  function zenith(c, def) {
    if (!real(def) || !S()) return;
    const k = ZEN[1] * cl((HIGH - now(def).el) / HIGH); if (!(k > 0)) return;
    const r = (ZEN[0] >> 16 & 255) / 255, g = (ZEN[0] >> 8 & 255) / 255, b = (ZEN[0] & 255) / 255;
    c.r += (r - c.r) * k; c.g += (g - c.g) * k; c.b += (b - c.b) * k;
  }
  // the sky dome's hook: the warm band towards a low sun (k: the day's and the dry's share), only where the theme has none of its own
  function warm(U, def, k) {
    if (!real(def) || !S() || U.uWarmK.value > 0) return;
    const a = BAND[1] * now(def).low * k; if (!(a > 0)) return;
    U.uWarmK.value = a; U.uWarm.value.setHex(BAND[0]);
  }
  // applyTheme's hook, after the sun's: the day's shade (r: the rain 0..1)
  function light(D, def, id, r) {
    if (!real(def) || !S() || (def.theme && def.theme !== id)) return;
    const n = now(def), k = SHADE[1] * (1 - r), c = D.sky;
    c.r += ((SHADE[0] >> 16 & 255) / 255 - c.r) * k; c.g += ((SHADE[0] >> 8 & 255) / 255 - c.g) * k; c.b += ((SHADE[0] & 255) / 255 - c.b) * k;
    D.hemiI *= 1 - SHADE[2] * n.low * (1 - r);
  }
  // the valley's layer for js/render-megla.js: { vid (km), H (m) } now, null: none
  function dol(def) {
    if (!real(def) || !S()) return null;
    const k = cl(now(def).low / ((LOW - LOW_EL) / LOW));   // (the full late afternoon at LOW_EL)
    return { vid: DOL.vid[0] + (DOL.vid[1] - DOL.vid[0]) * k, H: DOL.H[0] + (DOL.H[1] - DOL.H[0]) * k };
  }

  Render.ext.nebo = { LOW_EL, ura, season, zenith, warm, light, dol };
})();
