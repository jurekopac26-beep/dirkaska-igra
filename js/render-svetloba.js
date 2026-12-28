/* =========================================================================
   RENDER — the light as in reality (the user's order of 25. 12. 2026, »čim bolj kot v resnici«; issue #2308, the part SVETLOBA IN SENCE).
   Render works in the screen's own values: a surface is its colour × (the sky's light + the sun's). In reality light adds up before the eye
   (or the camera) takes its root, and three things came out wrong because of it. They are put right here, on every quality, without a single
   draw call or vertex more:
   1. THE LIGHT BACK FROM THE GROUND. Sunlit ground throws about as much light up at a wall, a rock face or the underside of a tree as the
      whole clear sky throws down (an albedo of 0.2 × the sun and the sky on it, about six times the sky alone). The themes' ground light
      (gnd × hemiI) was some six times less than that, so whatever faced away from the sun was almost black. light() works it out from the
      sun and the sky of the hour: BNC (the root of the ground's albedo), and LIT, the share of the ground round about that the sun reaches
      (the rest lies in the shade of trees and houses). The ground's own hue stays, a little paler; snow: BNC_S.
   2. THE SUN ON A SLANTED FACE. The shader adds the sun to the sky's light as light, not as the screen's values: the root of (shade² + sun),
      with the sun's share scaled so that level ground, in the sun and in the shade, keeps exactly the colour it had (whatever is tuned on the
      road stays tuned). A face turned a little to the sun is clearly lit now, one turned straight at it no longer burns out, a soft shadow's
      edge is as wide as it is in reality. Fades out towards the night (the lamps and headlights are lights of their own there).
   3. THE EXPOSURE. A camera is set so that sunlit level ground comes out about the same everywhere: light() lifts a track whose noon is
      dimmer than DAY to it (at most EXP_MAX times). In the evening and at dawn the eye gets used to the dimmer light half way: the root of
      EVE / the level ground's light (at most EVE_MAX times; the low sun by EVE_S of that). The shade then lies in the blue of the sky and the
      sun's last light on it is golden, not the whole picture brown (EVE_T, EVE_SH). What is brighter than KNEE is rolled off softly below
      white (a shoulder, as film's) instead of cut off, and on quality high the finished picture gets a film's gentle curve (CRV). The
      shoulder comes after the shade of the drifting clouds (js/world.js clouds()) and before the haze: a cloud dims the light, not the film,
      else sunlit snow under it would be grey. Sand and snow (a theme's gnd paler than PALE_G) send back three times as much: lifted like
      grass and tar they lay in the shoulder whole, a flat pale sheet; the exposure stops at EXP_PALE there, on a winter's snow at EXP_SNOW,
      and the grain, the ripples and the wheel tracks stay.
   4. NOTHING IS BLACK. The darkest things outdoors, a spruce, wet tar, send back some 4 % of the light (0.2 on the screen); the crowns'
      and rocks' colours go down to a tenth of that and stayed black holes in full sun. FLOOR lifts the darkest surfaces' colour to it and
      leaves the rest alone (at 0.3 it is 5 % more); see-through things (glass, water, smoke) are left out.
   5. RAIN FALLS FROM CLOUDS. The themes keep 38 % of the sun in a downpour, so sharp shadows and golden walls stood in the rain. Under a
      closed sky the light comes from all of it: with the rain (whole from CLD_R on) the share CLD of the sun's light goes over to the sky's,
      level ground as light as before, a shadow hardly to be seen. The puddles mirror that same sky: with the road lighter by 3 and 5 and the sky
      in them as it was, they were gone from the asphalt. uW (1 in the dry, at night and where the light is off) is how much lighter the sky in
      the water is: as much as the road round it, WET of the way (js/render.js puddles(), js/world-zurich.js zhMat, js/world-dez.js).
   Only on the real tracks (not test: true or pending: true, those stay as they are until they are deleted: CLAUDE.md) and on PLUS (Monaco:
   frozen, but one of the demo tracks of #2308); the menu, the garage and the cars' pictures are drawn outside frame .. off, so they too stay
   the same to the bit.
   How: three.js r128's Lambert shader (the world's materials; the cars' paint has a roll-off of its own, js/render.js CG_ROLL) is changed
   here once, when the page loads, before any shader is compiled; the two uniforms reach every material as in js/render-senca.js.
   Render.ext.svet: { on(def), light(D, K, dawn, def, o) (js/render.js applyTheme: the hour's states, day and dusk), frame(def, hemi, sun,
   sunOff, todK), off() (js/render.js frame: before and after the scene is drawn), P (the numbers), debug }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const { clamp, sstep } = Core;
  const PLUS = new Set(['monaco']);   // (a frozen track that gets the light too: the new light goes on every track, Monte Carlo, London and Koli too: the user, 27. 12. 2026, question 716, A)
  const P = {
    BNC: 0.45, BNC_S: 0.8, LIT: 0.45, PALE: 0.4,   // the root of the ground's albedo (0.2; snow's 0.64), its share in the sun, how much paler than the theme's gnd
    DAY: 1.4, EXP_MAX: 1.22,                       // sunlit level ground at noon (the sky's light + the sun's), the most a track is lifted to it
    PALE_G: [0.5, 0.6], EXP_PALE: 0.9, EXP_SNOW: 1,   // pale ground (the brightness of the theme's gnd: none .. sand, snow), the most on it, on a winter's snow
    EVE: 1.25, EVE_MAX: 2.1, EVE_S: 0.6,           // the evening's exposure: the level it goes half way to, the most, the sun's share of it
    EVE_T: [1.03, 0.985, 0.97], EVE_SH: [0.95, 0.97, 1.08], EVE_K: 0.8,   // the evening's tint, its shade's, how far towards them from the golden hour's brown
    LIN: 1, KNEE: 0.8,                             // how much of 2 (0 none .. 1), the shoulder's start (0 none)
    CLD: 0.85, CLD_R: 0.7,                         // how much of the sun's light the rain clouds spread over the sky, the rain (0 .. 1) from which on
    WET: 1,                                        // how far the sky in the puddles follows the road's light
    FLOOR: 0.205, CRV: 0.2,                        // the darkest a surface outdoors is (0 none), the film's curve on the finished picture (quality high; 0 none)
  };
  let lowT = false;   // (the world was built at quality low: tier(), below)
  const debug = { on: null, low: null };   // (null: as the track says, as the quality says; 0, 1: the harness and the tests)
  const real = (def) => !!def && ((!def.test && !def.pending) || PLUS.has(def.id));
  const on = (def) => debug.on != null ? !!debug.on && !!def : real(def);
  const uK = { value: new THREE.Vector4(0, 0, 0, 0) }, uT = { value: new THREE.Vector4(0, 0, 0, 0) }, uF = { value: 0 }, uF0 = { value: 0 }, uC = { value: 0 }, uW = { value: 1 };

  // the shader (2 and the shoulder of 3)
  {
    const L = THREE.ShaderLib.lambert, sum = 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', em = '#include <emissivemap_fragment>', fg = '#include <fog_fragment>', C = THREE.ShaderChunk;
    if ([sum, em, fg].every((q) => L.fragmentShader.split(q).length === 2)) {
      L.fragmentShader = '#define SV_LAM\nuniform vec4 uSvK;\nuniform vec4 uSvT;\nuniform float uSvF;\n' + L.fragmentShader.replace(em, em + '\n#ifndef SV_LOW\n' +
        '\tif ( uSvF > 0.0 ) {\n' +
        '\t\tfloat svL = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) + 0.002, svQ = svL * svL;\n' +
        '\t\tdiffuseColor.rgb = ( diffuseColor.rgb + 0.002 ) * ( sqrt( sqrt( svQ * svQ + uSvF ) ) / svL );\n' +
        '\t}\n#endif').replace(sum,
        '\n#ifndef SV_LOW\n\tif ( uSvK.a > 0.0 ) {\n' +
        '\t\tvec3 svH = reflectedLight.indirectDiffuse, svD = reflectedLight.directDiffuse;\n' +
        '\t\treflectedLight.directDiffuse = mix( svD, sqrt( svH * svH + svD * diffuseColor.rgb * uSvK.rgb ) - svH, uSvK.a );\n' +
        '\t}\n#endif\n\t' + sum);
      // the shoulder at the head of the fog's chunk (outside its USE_FOG): after what a material's own patch puts in front of the include
      // (1 - e^-u as 1 - 1 / (1 + u + u²/2 + u³/6 + u⁴/24): within 0.6 of a 255th of the screen, and no exp for every pixel: on quality low the
      // software renderer's frame was 7 to 12 % slower with it, 27. 12.)
      C.fog_fragment = '#if defined( SV_LAM ) && ! defined( SV_LOW )\n' +
        '\tif ( uSvT.x > 0.0 ) {\n' +
        '\t\tfloat svM = max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) );\n' +
        '\t\tif ( svM > uSvT.x ) {\n' +
        '\t\t\tfloat svU = ( svM - uSvT.x ) * uSvT.y, svP = 1.0 + svU * ( 1.0 + svU * ( 0.5 + svU * ( 0.16666667 + svU * 0.04166667 ) ) );\n' +
        '\t\t\tgl_FragColor.rgb *= ( svP - 1.0 + uSvT.x ) / ( svP * svM );\n' +
        '\t\t}\n' +
        '\t}\n' +
        '#endif\n' + C.fog_fragment;
      const b0 = THREE.Material.prototype.onBuild;
      // quality low (NIZKA): the three per-pixel parts are not compiled in (SV_LOW), the shader is main's own. Measured on the software renderer,
      // 27. 12., Zürich and Trebević without shadows: each of the three cost 4 to 8 % of the frame, together 8 to 11 %; what light() does (1, 5 and
      // the exposure of 3) costs nothing and stays on every quality. The tier is part of the program's key, so a program built on another
      // quality is not taken over.
      const low = () => debug.low != null ? !!debug.low : lowT;
      THREE.Material.prototype.onBuild = function (sh, r) {
        if (sh && sh.uniforms) { sh.uniforms.uSvK = uK; sh.uniforms.uSvT = uT; sh.uniforms.uSvF = this.transparent ? uF0 : uF; }
        if (sh && low() && typeof sh.fragmentShader === 'string' && sh.fragmentShader.indexOf('#define SV_LAM') === 0) sh.fragmentShader = '#define SV_LOW\n' + sh.fragmentShader;
        return b0.call(this, sh, r);
      };
      const k0 = THREE.Material.prototype.customProgramCacheKey;
      THREE.Material.prototype.customProgramCacheKey = function () { return k0.call(this) + (low() ? '|svLow' : ''); };
    } else console.warn('render-svetloba: three.js Lambert shader not as expected, the light as before');
  }

  const lum = (c) => c.r * 0.299 + c.g * 0.587 + c.b * 0.114;
  const _c = new THREE.Color();
  // the light on level ground in a state of the hour: h the sky's, s the sun's
  function level(S) { return { h: S.hemiI * lum(S.sky), s: S.sunI * lum(S.sunC) * S.off[1] / (Math.hypot(S.off[0], S.off[1], S.off[2]) || 1) }; }
  // 5: the clouds of a rain r in a state: the sun's light on level ground handed over to the sky
  function cloud(S, r) {
    const k = P.CLD * sstep(0, P.CLD_R, r), h = lum(S.sky); if (!(k > 0 && h > 1e-3)) return;
    S.hemiI += level(S).s * k / h; S.sunI *= 1 - k;
  }
  // 1: the ground's light of a state (S.gnd) from its sun and sky
  function bounce(S, snow) {
    if (!(S.hemiI > 0)) return;
    const q = level(S), sunlit = (q.h + q.s) * (q.h + q.s), want = (snow ? P.BNC_S : P.BNC) * Math.sqrt(q.h * q.h * (1 - P.LIT) + sunlit * P.LIT) / S.hemiI, g = lum(S.gnd);
    if (want <= g) return;   // (a theme that has it already: snow, a white quay)
    if (g > 1e-3) S.gnd.multiplyScalar(want / g); else S.gnd.setRGB(want, want, want);
    S.gnd.lerp(_c.setRGB(want, want, want), P.PALE);
  }
  // 5: how much lighter the road is than it was (q0: level() before), half of it in the open, half where a house or a wood takes the sun away; with the rain r
  let wetD = 1, wetK = 1;
  function wetter(q0, S, r) { const q = level(S), a = (q.h + q.s) / (q0.h + q0.s || 1), b = q.h / (q0.h || 1); return 1 + clamp(Math.sqrt(a * b) - 1, 0, 0.8) * P.WET * sstep(0, 0.4, r); }
  const mix3 = (a, b) => a.map((v, k) => v + (b[k] - v) * P.EVE_K);   // (a new array: the theme's own stays)
  // the hour's states of a track, once the theme, the track's sun and its sky have set them (js/render.js applyTheme): D the day, K the dusk
  // (dawn: the morning). o: { r the rain 0 .. 1, snow: a winter's day on snow, gnd: the theme's own ground colour, before the rain's }
  function light(D, K, dawn, def, o) {
    if (!on(def)) return;
    const dry = (S) => { const q = level(S); return q.h / (1 + 0.3 * o.r) + q.s / (1 - 0.62 * o.r) || 1; };   // (the exposure is the dry hour's: the rain stays as much darker as it was)
    const pale = o.gnd == null ? 0 : sstep(P.PALE_G[0], P.PALE_G[1], lum(_c.set(o.gnd))), m = Math.min(P.EXP_MAX + (P.EXP_PALE - P.EXP_MAX) * pale, o.snow ? P.EXP_SNOW : 9);
    const e = clamp(P.DAY / dry(D), Math.min(1, m), m), x = clamp(Math.sqrt(P.EVE / (dry(K) * e)), 1, P.EVE_MAX);
    const d0 = level(D), k0 = level(K);
    D.hemiI *= e; D.sunI *= e; K.hemiI *= e * x; K.sunI *= e * (1 + (x - 1) * P.EVE_S);
    if (!dawn) { K.tint = mix3(K.tint, P.EVE_T); K.shT = mix3(K.shT, P.EVE_SH); }
    cloud(D, o.r); cloud(K, o.r); wetD = wetter(d0, D, o.r); wetK = wetter(k0, K, o.r); bounce(D, o.snow); bounce(K, o.snow);
  }

  // each frame, just before the scene is drawn: 2's scale from the lights as they are now (after the weather's, the tunnel's and Pikes'
  // changes), the shoulder
  function frame(def, hemi, sun, sunOff, todK) {
    if (!on(def)) { off(); return; }
    const y = Math.max(0, sunOff[1]) / (Math.hypot(sunOff[0], sunOff[1], sunOff[2]) || 1), a = sun.intensity * y, b = 2 * hemi.intensity, s = sun.color, h = hemi.color;
    uK.value.set(s.r * a + h.r * b, s.g * a + h.g * b, s.b * a + h.b * b, P.LIN * (1 - sstep(0.5, 0.85, todK)));
    uT.value.set(P.KNEE, 1 / (1 - P.KNEE), 0, 0); uF.value = P.FLOOR ** 4; uC.value = P.CRV * (1 - sstep(0.5, 0.85, todK));
    uW.value = 1 + (wetD + (wetK - wetD) * clamp(todK * 2, 0, 1) - 1) * (1 - sstep(0.5, 0.85, todK));
  }
  function off() { uK.value.set(0, 0, 0, 0); uT.value.set(0, 0, 0, 0); uF.value = uC.value = 0; uW.value = 1; }
  // the quality the world was built at (js/render.js buildWorld, after the world is built and before it is first drawn). When it changes
  // between low and the others, the materials that live on (the cars', the sky's) are compiled again, so the whole picture is of one kind.
  function tier(t, scene) {
    const l = t === 0; if (l === lowT) return; lowT = l;
    if (scene) scene.traverse((o) => { const m = o.material; if (!m) return; (Array.isArray(m) ? m : [m]).forEach((q) => { if (q && q.isMeshLambertMaterial) q.needsUpdate = true; }); });
  }

  Render.ext.svet = { on, light, frame, off, tier, level, P, debug, uK, uT, uF, uC, uW };
})();
