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
   Every live track (not test: true, not pending: true) has, whatever its day, the dome drawn by FRAG below: the clear sky's gradient by the air
   mass (Rozenberg's formula), the blue of the spectrum hazed first; the sun's disc in its glow; high thin wisps; the fair-weather clouds in step
   with their shadows on the ground (js/world.js, CLOUD_VB), lit from the sun's side, their thick middles grey from below; far away, low over the
   horizon, a bank of them seen from the side, flat below and puffed above, pale in the haze; the overcast in the rain. The clouds' texture is
   made here once (oblaki(): no picture file, no source).
   Render.ext.nebo: { ura(def), season(def), zenith(color, def), warm(U, def, k), light(D, def, id, r), dol(def), live(def), kupola(mat, def, S) }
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

  /* ---------------- the dome of the live tracks ---------------- */
  const MIRUJE = { london: 1, koli: 1 };   // (not on the list of tracks to change, though their files carry no flag: their look stays)
  const live = (def) => !!def && !def.test && !def.pending && !MIRUJE[def.id];
  // the clouds' texture (256 x 256, it tiles, made once in ~10 ms when the sky is first seen): R: puffs in three sizes (round heads, the
  // cauliflower of a cumulus), G: soft streaks (the high wisps), B: the small puffs alone (the frayed edges)
  let tx = null;
  function oblaki() {
    if (tx) return tx;
    const N = 256, R = new Float32Array(N * N), F = new Float32Array(N * N), G = new Float32Array(N * N); let q = 20251;
    const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    // round heads: at every point the highest of the domes round the scattered centres
    const puffs = (cells, amp, out) => {
      const L = N / cells, W = Math.ceil(L * 1.15), H = new Float32Array(N * N);
      for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
        const cx = (i + rnd()) * L, cy = (j + rnd()) * L, r = L * (0.75 + 0.4 * rnd()), x0 = Math.floor(cx), y0 = Math.floor(cy);
        for (let y = -W; y <= W; y++) for (let x = -W; x <= W; x++) {
          const dx = x0 + x - cx, dy = y0 + y - cy, d = 1 - (dx * dx + dy * dy) / (r * r); if (!(d > 0)) continue;
          const k = ((y0 + y + N) % N) * N + (x0 + x + N) % N; if (d > H[k]) H[k] = d;
        }
      }
      for (let k = 0; k < H.length; k++) for (const [o, a] of out) o[k] += amp * a * Math.sqrt(H[k]);
    };
    puffs(8, 0.55, [[R, 1]]); puffs(16, 0.28, [[R, 1]]); puffs(32, 0.17, [[R, 1], [F, 3.5]]); puffs(64, 0.1, [[F, 4]]);
    // streaks: a smooth lattice noise in five octaves, drawn out along x
    for (let o = 0, a = 0.5; o < 5; o++, a *= 0.55) {
      const cx = 2 << o, cy = 6 << o, V = new Float32Array(cx * cy); for (let k = 0; k < V.length; k++) V[k] = rnd();
      for (let y = 0; y < N; y++) { const v = y / N * cy, j = Math.floor(v), f = v - j, g = f * f * (3 - 2 * f), a0 = (j % cy) * cx, a1 = ((j + 1) % cy) * cx;
        for (let x = 0; x < N; x++) { const u = x / N * cx, i = Math.floor(u), e = u - i, h = e * e * (3 - 2 * e), i1 = (i + 1) % cx;
          G[y * N + x] += a * ((V[a0 + i] * (1 - h) + V[a0 + i1] * h) * (1 - g) + (V[a1 + i] * (1 - h) + V[a1 + i1] * h) * g); } }
    }
    const D = new Uint8Array(N * N * 4), b = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
    for (let k = 0; k < N * N; k++) { D[k * 4] = b(R[k] ** 4); D[k * 4 + 1] = b(G[k] * 0.92); D[k * 4 + 2] = b(F[k] ** 4); D[k * 4 + 3] = 255; }
    tx = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.needsUpdate = true;
    return tx;
  }
  // the dome's vertices: its own direction, and the turn round the horizon (the sphere's u, whole at the seam: no line where an angle would jump)
  const VERT = 'varying vec3 vD; varying float vA; void main(){ vD = position; vA = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FRAG = [
    'uniform vec3 uBot; uniform vec3 uTop; uniform vec3 uSun; uniform vec3 uSunC; uniform float uSunA; uniform float uStar; uniform vec3 uWarm; uniform float uWarmK; varying vec3 vD; varying float vA;',
    'uniform float uCl; uniform vec2 uCO; uniform vec3 uCL; uniform vec3 uCD; uniform float uOv; uniform vec3 uTau; uniform float uCK; uniform float uGlow; uniform vec3 uGlowC; uniform sampler2D uTx;',
    'float clHash(vec2 i, float n) { i = mod(i, n); return fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453); }',   // (the ground shadows' noise: js/world.js)
    'float clVN(vec2 p, float n) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(clHash(i, n), clHash(i + vec2(1.0, 0.0), n), f.x), mix(clHash(i + vec2(0.0, 1.0), n), clHash(i + 1.0, n), f.x), f.y); }',
    'float clF(vec2 q) { return 0.65 * clVN(q, 64.0) + 0.35 * clVN(q * 2.0 + vec2(17.0, 5.0), 128.0); }',
    'void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0), s = max(dot(d, uSun), 0.0), ch = acos(min(s, 1.0));',
    // the clear sky: the way through the air against the zenith's (Rozenberg: 1 / (sin h + 0.025 exp(-11 sin h)), 40 at the horizon)
    ' float am = 1.0 / (h + 0.025 * exp(-11.0 * h));',
    ' vec3 c = mix(uTop, uBot, 1.0 - exp(-uTau * (am - 1.0)));',
    ' float hl = length(d.xz), sl = length(uSun.xz), a = hl > 1e-4 && sl > 1e-4 ? dot(d.xz / hl, uSun.xz / sl) : 0.0;',   // (1 towards the sun, -1 away from it)
    ' if (uWarmK > 0.0) c = mix(c, uWarm, uWarmK * pow(max(a, 0.0), 3.0) * smoothstep(-0.01, 0.05, d.y) * (1.0 - smoothstep(0.0, 0.55, d.y)));',
    // (a low sun: the band of the horizon under it gold, and paler all round, over the far haze)
    ' if (uGlow > 0.0) c = mix(c, uGlowC, uGlow * (0.16 + 0.74 * pow(0.5 + 0.5 * a, 6.0)) * smoothstep(-0.01, 0.045, d.y) * exp(-h * 7.5));',
    // the sun: its disc, the bright ring of the haze round it, the wide glow
    ' c += uSunC * uSunA * (smoothstep(0.99982, 0.99993, s) + 0.42 * exp(-ch * 17.0) + 0.17 * exp(-ch * 3.6));',
    ' float D = 0.0;',
    ' if (uCK > 0.0) {',
    // the high wisps: thin streaks far above the rest
    '  vec2 w = d.xz / (h + 0.09);',
    '  float ci = texture2D(uTx, w * vec2(0.055, 0.075) - uCO / 64.0).g * 0.65 + texture2D(uTx, w.yx * vec2(0.021, 0.034) + 0.37 - uCO / 128.0).g * 0.5;',
    '  c = mix(c, uCL, smoothstep(0.56, 0.95, ci) * 0.42 * smoothstep(0.02, 0.22, h) * (1.0 - uOv) * uCK);',
    // the clouds far away: five rows of single clouds seen from the side, each with a flat grey foot and puffed heads; the further the row, the
    // lower, smaller and paler (a foot 1 km up stands 0.8 degree high at 70 km, 2.5 at 23, 7.5 at 7.5); one in most cells of the turn round the
    // horizon, 1 to 2.5 km wide; lit from above and from the sun's side; against a low sun they are dark with bright rims
    '  if (h < 0.3 && uOv < 1.0) { float lt = hl > 1e-4 && sl > 1e-4 ? (d.z * uSun.x - d.x * uSun.z) / (hl * sl) : 0.0, f = 0.008, m = max(a, 0.0) * uGlow;',
    '   for (int i = 0; i < 5; i++) { f *= 1.75; float r = float(i), t = (d.y - f) / f;',
    '    if (t > -0.06 && t < 1.3) { float n = floor(2.4 / f + 0.5), x = vA * n, ce = floor(x), h1 = clHash(vec2(ce, r * 5.0 + 1.0), 512.0), h2 = clHash(vec2(ce, r * 5.0 + 2.0), 512.0);',
    '     float w = 0.14 + 0.2 * h2 + 0.08 * h1, u = (x - ce - 1.15 * w - (1.0 - 2.3 * w) * clHash(vec2(ce, r * 5.0 + 3.0), 512.0)) / w, H = (1.3 + 1.6 * h1) * w;',
    '     if (abs(u) < 1.15 && h1 < 0.72) { vec2 tc = vec2(x * 0.7, t * 0.27) + h2 * vec2(3.7, 5.3); vec4 b = texture2D(uTx, tc), b2 = texture2D(uTx, tc * 2.7 + 0.37);',
    '      float v = 0.85 - length(vec2(u, max(t, 0.0) / H)) + 0.7 * (b.r - 0.55) + 0.3 * (b2.r - 0.55) - 2.5 * max(abs(u) - 0.85, 0.0), e = smoothstep(0.0, 0.13, v) * smoothstep(-0.05, 0.02 + 0.08 * b2.b, t);',
    '      float li = 0.12 + 0.62 * smoothstep(0.0, 0.8 * H, t) + 0.9 * (b.r - 0.55) + 0.5 * (b2.r - 0.55) + 0.25 * u * lt - 0.12 * a;',
    '      li = clamp(li * (1.0 - 0.7 * m) + 0.75 * m * (1.0 - smoothstep(0.0, 0.3, v)), 0.0, 1.0);',
    '      c = mix(c, mix(mix(uCD, uCL, li), uBot, 0.55 * exp(-r * 0.55)), e * uCK * (1.0 - uOv)); D = max(D, e); } } } }',
    // the clouds overhead, 450 m up, where their shadows on the ground come from: cut twice, at the flat foot and higher through the heads,
    // the higher cut moved towards the horizon as a height does, so that a cloud shows its side
    '  if (d.y > 0.1) {',
    '   vec2 g = d.xz / d.y, q = (cameraPosition.xz + (g - uSun.xz / max(uSun.y, 0.1)) * 450.0) / 110.0 - uCO, sh = g * 0.42;',
    '   vec4 b = texture2D(uTx, q * 0.171875), b1 = texture2D(uTx, (q + sh) * 0.171875), b2 = texture2D(uTx, (q + sh * 0.5) * 0.53125 + 0.4), b3 = texture2D(uTx, (q + sh * 0.7) * 1.703125 + 0.7);',
    '   float n = clF(q), n1 = clF(q + sh), fr = (b2.r - 0.6) * 0.14 + (b3.r - 0.6) * 0.07, v = n + (b.r - 0.6) * 0.16 + fr, v1 = n1 + (b1.r - 0.6) * 0.3 + fr;',
    '   float K0 = smoothstep(0.55, 0.64, v), K1 = smoothstep(0.61, 0.665, v1), K = max(K0, K1);',
    '   float th = smoothstep(0.56, 0.74, v), ov = uOv * (0.82 + 0.6 * (n - 0.5) + 0.25 * (b.r - 0.5));',
    '   K = max(K * smoothstep(0.2, 0.34, d.y), ov * smoothstep(0.1, 0.2, d.y)) * uCK;',
    '   if (K > 0.0) {',
    '    float up = v1 - clF(q + sh + uSun.xz * 0.3) - (texture2D(uTx, (q + sh + uSun.xz * 0.3) * 0.171875).r - 0.6) * 0.3 - fr;',   // (towards the sun thinner: the lit side)
    '    float li = clamp(mix(0.85 + up * 1.5 + (b1.r - 0.6) * 0.6, 0.72 - 0.62 * th + 0.4 * (b.r - 0.6) + 0.3 * (b2.r - 0.6) + 0.2 * (b3.r - 0.6), K0 * (0.35 + 0.65 * d.y)), 0.0, 1.0) * (1.0 - 0.45 * uOv);',
    '    li = mix(li, li * 0.55 + 0.4 * (1.0 - smoothstep(0.0, 0.5, th)), uGlow * 0.6);',
    '    vec3 cc = mix(uCD, uCL, li) + uSunC * uSunA * (1.0 - th) * 0.5 * exp(-ch * 5.0);',
    '    c = mix(c, mix(cc, uBot, 1.0 - exp(-0.055 * (am - 1.0))), K); D = max(D, K); } } }',
    // the stars, as in every sky of the game (js/render.js)
    ' if (uStar > 0.0) { vec3 p = d * 150.0, cl = floor(p); float g = fract(sin(dot(cl, vec3(127.1, 311.7, 74.7))) * 43758.5453);',
    '  if (g > 0.972) { vec3 o = vec3(fract(g * 17.13), fract(g * 71.71), fract(g * 37.37)); float b = (g - 0.972) / 0.028;',
    '   float k = smoothstep(0.34, 0.06, length(p - cl - 0.2 - 0.6 * o)) * (0.35 + 0.65 * b * b) * smoothstep(0.03, 0.3, d.y);',
    '   c += mix(vec3(1.0, 0.86, 0.7), vec3(0.78, 0.88, 1.0), o.x) * k * uStar * (1.0 - D); } }',
    ' gl_FragColor = vec4(c, 1.0); }'].join('\n');
  // skyStep's last word: the live tracks' dome (the other tracks keep the old one); S: { todK, r (rain), low (quality 'retro') }
  let _a = null; const GLOW = 0xffc27c, LIT = 0xffdcc0;   // (a low sun's gold on the horizon, its light on the clouds)
  function kupola(mat, def, S) {
    const on = live(def), D = mat.userData, U = mat.uniforms;
    if (!D.old) D.old = [mat.vertexShader, mat.fragmentShader];
    const f = on ? FRAG : D.old[1];
    if (on && !U.uTx) { U.uTx = { value: null }; U.uTau = { value: new THREE.Vector3() }; U.uCK = { value: 0 }; U.uGlow = { value: 0 }; U.uGlowC = { value: new THREE.Color() }; }
    if (mat.fragmentShader !== f) { mat.vertexShader = on ? VERT : D.old[0]; mat.fragmentShader = f; mat.needsUpdate = true; }
    if (!on) return;
    U.uTx.value = oblaki(); U.uCK.value = S.low ? 0 : 1;
    // (the haze's depth at the zenith by the channel: a clear day's; at dusk a little more; the rain's overcast a grey ceiling)
    const e = Math.min(1, S.todK / 0.5), n = Math.max(0, S.todK - 0.5) / 0.5, k = (a, b, c) => a + (b - a) * e + (c - a - (b - a) * e) * S.r;
    U.uTau.value.set(k(0.14, 0.16, 0.3), k(0.18, 0.2, 0.3), k(0.3, 0.32, 0.3));
    // (the shaded side of a cloud: by day a light blue-grey, at dusk the colour of the sky behind it)
    const g = e * (1 - n) * (1 - S.r); U.uGlow.value = g;
    if (g > 0) { _a = _a || new THREE.Color(); U.uGlowC.value.setHex(GLOW).lerp(U.uBot.value, 0.25); U.uCD.value.lerp(_a.copy(U.uTop.value).lerp(U.uBot.value, 0.45), 0.6 * g); U.uCL.value.lerp(_a.setHex(LIT), 0.55 * g); }
  }

  Render.ext.nebo = { LOW_EL, ura, season, zenith, warm, light, dol, live, kupola, FRAG };
})();
