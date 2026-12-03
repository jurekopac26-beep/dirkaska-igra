/* =========================================================================
   RENDER — the sky and the light of a real track's hour (Grafika: nebo in svetloba, on top of H3 and H4).
   A real track that names its day (def.sonce, js/render-sonce.js) gets, by day and in the dry:
   - the hour: def.sonce.ura, or one of the options below (the hour when the sun stands LOW_EL high that afternoon / that morning);
   - the season of its date (astronomical, by the hemisphere): season(def), read by the docs and the tests (the player's own season setting
     stays the player's: winter keeps its own sky and light);
   - the sky overhead: a deeper blue the lower the sun (a clear sky is darkest about 90° from the sun: the CIE standard clear sky,
     ISO 15469 / CIE S 011, its direction only, the amounts by eye), a warm band low over the horizon towards a low sun;
   - the shade: lit by that blue sky (the hemisphere light a little bluer), a little deeper under a low sun; the morning's sun less warm
     than the evening's;
   - the mist in the valleys: a second, shallow layer of js/render-megla.js's haze (def.megla's stays), thicker in the morning (the night's
     cold air pooled in the valley: radiation fog, burnt off by midday), thin in the afternoon, a little thicker again towards the evening.
     The numbers (DOL) are this file's assumption, by eye.
   The options (Matej picks one; ?nebo=A|B|C on the address tries one, e.g. ?proga=spa&nebo=B; removed with the decision):
     A  the track's own hour (the default);  B  late afternoon (the sun LOW_EL high, in the west);  C  morning (LOW_EL, in the east).
   Every other track (no def.sonce, test: true, pending: true), the rain, the dusk and the night, winter: as they were.
   Render.ext.nebo: { ura(def), season(def), zenith(color, def), warm(U, def, k), light(D, def, id, r), dol(def), debug: { v } }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext) return;
  const LOW_EL = 20;                       // (options B and C: the sun this high, degrees)
  const ZEN = [0x2f66c4, 0.55];            // (the zenith's deep blue under a low sun, its share at the horizon; none from HIGH up)
  const HIGH = 60, LOW = 35;               // (degrees: the zenith as it was from HIGH up; the low sun's effects from LOW down)
  const BAND = [0xf2c9a0, 0.5];            // (the warm band towards a low sun: its colour, its share at the horizon)
  const SHADE = [0x9db9ec, 0.22, 0.1];     // (the shade's sky light: towards this blue by this share; under a low sun this much weaker)
  const COOL = [0xf4f6ff, 0.45];           // (the morning's sun: towards this, by this share of the low sun's warmth)
  // the valley's layer: visibility (km) and scale height (m) at the track's lowest point: [afternoon, late afternoon, morning]
  const DOL = { vid: [30, 14, 7], H: [150, 130, 100] };
  const debug = { v: null };
  try { const q = new URLSearchParams(location.search).get('nebo'); if (/^[ABC]$/.test(q || '')) debug.v = q; } catch (e) { /* (no address: node) */ }
  const real = (def) => !!def && !def.test && !def.pending && !!def.sonce;
  const S = () => Render.ext.sonce;
  const cl = (x) => Math.max(0, Math.min(1, x));

  // the hour of the option (bisection on the sun's elevation between the noon and the evening / the morning)
  const memo = new Map();
  function ura(def) {
    const s = def.sonce, v = debug.v;
    if (v !== 'B' && v !== 'C') return s.ura;
    const key = v + JSON.stringify(s); if (memo.has(key)) return memo.get(key);
    const noon = 12 + s.tz - s.lon / 15; let a = noon, b = noon + (v === 'B' ? 9 : -9);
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
  // the sun now: its elevation, morning or not, how low (0 at LOW .. 1 at the horizon)
  function now(def) { const p = S().pos(def.sonce, ura(def)); return { el: p.el, am: p.d[0] > 0, low: cl((LOW - p.el) / LOW) }; }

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
  // applyTheme's hook, after the sun's: the day's shade and the morning's sun (r: the rain 0..1)
  function light(D, def, id, r) {
    if (!real(def) || !S() || (def.theme && def.theme !== id)) return;
    const n = now(def), k = SHADE[1] * (1 - r), c = D.sky;
    c.r += ((SHADE[0] >> 16 & 255) / 255 - c.r) * k; c.g += ((SHADE[0] >> 8 & 255) / 255 - c.g) * k; c.b += ((SHADE[0] & 255) / 255 - c.b) * k;
    D.hemiI *= 1 - SHADE[2] * n.low * (1 - r);
    if (n.am && n.low > 0) { const m = COOL[1] * n.low, s = D.sunC; s.setRGB(s.r + ((COOL[0] >> 16 & 255) / 255 - s.r) * m, s.g + ((COOL[0] >> 8 & 255) / 255 - s.g) * m, s.b + ((COOL[0] & 255) / 255 - s.b) * m); }
  }
  // the valley's layer for js/render-megla.js: { vid (km), H (m) } now, null: none
  function dol(def) {
    if (!real(def) || !S()) return null;
    const n = now(def), i = n.am ? 2 : 1, k = cl(n.low / ((LOW - LOW_EL) / LOW));   // (the full morning / late afternoon at LOW_EL)
    return { vid: DOL.vid[0] + (DOL.vid[i] - DOL.vid[0]) * k, H: DOL.H[0] + (DOL.H[i] - DOL.H[0]) * k };
  }

  Render.ext.nebo = { LOW_EL, ura, season, zenith, warm, light, dol, debug };
})();
