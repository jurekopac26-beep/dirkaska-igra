/* =========================================================================
   WORLD — Spa (theme 'spa'): its own builder (World.ext.spa), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const SPA_ZDR = new WeakMap(), SPA_SENCE = { configurable: true, enumerable: true, get() { return undefined; }, set(L) { const z = SPA_ZDR.get(this); Object.defineProperty(this, 'shadowLo', { configurable: true, enumerable: true, writable: true, value: L }); if (L) z(L); } };   // (an accessor that holds nothing of the world: docs/nestabilni-testi.md, 51)
  /* the measured plants and ground (js/world-rastje.js, MERITVE: what the numbers are; def.lc's forest laid on WorldCover's trees, correlation 0.69) */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.spa) {
    World.rastje.MERITVE.spa = { podnebje: 'Cfb', lat: 50.44406, lon: 5.965126, delez: { drevesa: 0.337, trava: 0.093, pozidano: 0.570 },
      barva: { drevesa: 0x393e34, trava: 0x4c5143, pozidano: 0x5d5951 } };
  }
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, NRN, NRT, RB, TAU, atS, atSf, box, parkedCar, brookMat, clamp, cone, crH, crowdAt, crowdCtx, crowdFinish, crowdRun, crowdUV,
    cyl, gable, ico, lerp, nrAUV, nrDist, nrEdge, nrFir, nrGCol, nrGround, nrLC, nrLCf, nrLump, nrNUV, nrNear, nrNumTex, nrPN, nrPrep, nrShade,
    nrSlope, nrTileGeo, nrTileOn, nrTreeGeo, nrDem, nrFar, pitLaneScenery, pixAvg, propFloorTable, rng, roadsideProps, spaScreenTex, sstep, vary, pitExcl, pitKerbs, pitOpen
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ================= SPA-FRANCORCHAMPS (theme 'spa') =================
     Its own builder on the Nordschleife's corridor terrain (nrPrep and the nr* helpers: the LiDAR bare earth of def.dem on a 16 m grid, the
     OpenStreetMap land cover def.lc), in the Ardennes' own look: fresh grazed pastures, spruce planted in straight rows on the steep valley
     sides (forestry compartments of mature, young and felled spruce and of beech; birches along the edges of the woods), a top-category
     circuit's run-offs (asphalt where the barriers stand far out, gravel in a few corners: def.runoffTarmac, def.gravelStrips), red and
     yellow kerbs (Wallonia's colours, since 2022), verges in one mown green (no source for stripes), concrete walls, tyre walls and catch fences, slate-roofed houses, grandstands with coloured
     seats; the pits, the support pits behind their wall, the Eau Rouge brook, the TV towers, the big screens and the
     marshals in orange. */
  /* The Ardennes pasture and the mown verges under the vertex colours (14 m, tileable; round 18, after the photographs): short, dense grass in
     tufts of 10 to 60 cm with the shade between them, blades lying their own way in every tuft, clover, a few dry stalks, no flowers (late
     August). The mean stays the one the vertex colours were measured with (avgCol) */
  function spaGrassTex(aniso, S) {
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(4501), z = S / 512;
    const n2 = nrPN(24, 4503), n3 = nrPN(60, 4504), n4 = nrPN(S > 256 ? 140 : 110, 4505), CILJ = [63.4, 124.8, 61.4];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, v = j / S, a = n3(u, v), b = n4(u, v), m = n2(u, v), g = a * 0.58 + b * 0.42, y = a - m, o = (j * S + i) * 4;
      const k = (0.86 + m * 0.07 + g * 0.2 + (r() - 0.5) * 0.14) * (g < 0.4 ? 1 - (0.4 - g) * 0.6 : 1);
      d[o] = clamp((64 + y * 9) * k, 0, 255); d[o + 1] = clamp((126 + y * 7) * k, 0, 255); d[o + 2] = clamp((62 + y * 2) * k, 0, 255); d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); x.lineWidth = Math.max(1, 1.1 * z);
    for (let k = 0; k < 150; k++) { const px = r() * S, py = r() * S, rr = (3 + r() * 6) * z; x.fillStyle = k % 3 ? 'rgba(40,92,44,0.3)' : 'rgba(120,138,70,0.22)'; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { x.beginPath(); x.ellipse(px + a * S, py + b * S, rr, rr * 0.7, k, 0, 7); x.fill(); } }   // clover, drier spots
    for (const [st, n] of [['rgba(32,64,26,0.34)', 3200], ['rgba(62,120,46,0.36)', 2200], ['rgba(134,176,96,0.28)', 2800], ['rgba(186,182,120,0.24)', 380]]) {   // blades (drawn across the edges too: tileable)
      x.strokeStyle = st; x.beginPath();
      for (let k = 0; k < n * z * z; k++) { const px = r() * S, py = r() * S, a = n2(px / S, py / S) * 9 + (r() - 0.5) * 1.5, l = (2.4 + r() * 3.6) * z, dx = Math.cos(a) * l, dy = Math.sin(a) * l;
        for (let a = px < 8 ? 0 : px > S - 8 ? -1 : 0; a <= (px < 8 ? 1 : 0); a++) for (let b = py < 8 ? 0 : py > S - 8 ? -1 : 0; b <= (py < 8 ? 1 : 0); b++) { x.moveTo(px + a * S, py + b * S); x.lineTo(px + a * S + dx, py + b * S + dy); } }
      x.stroke(); }
    const e = x.getImageData(0, 0, S, S), q = e.data, sum = [0, 0, 0]; for (let k = 0; k < q.length; k += 4) for (let m = 0; m < 3; m++) sum[m] += q[k + m];
    const f = sum.map((v, m) => CILJ[m] / (v / (S * S))); for (let k = 0; k < q.length; k += 4) for (let m = 0; m < 3; m++) q[k + m] = clamp(Math.round(q[k + m] * f[m]), 0, 255);
    x.putImageData(e, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; t.grassPic = true; t.avgCol = pixAvg(q); return t;
  }
  /* The grass's own shader, in place of js/world.js's grassLook (Spa does not mow in stripes): the same large patches, drier places and natural
     green, so the measured tones stay; the clumps come from the grass picture itself, turned and laid 4.4 times as large (tufts and hollows of half
     a metre to seven), not from a smooth noise, which made the meadows look like velvet. One picture read in place of two noises */
  const ROBU = 512;   // (the verge's shift in the grass picture, in whole pictures: the same picture, and the shader knows the verge by it)
  // (the distance from the camera in these shaders is 1.0 / gl_FragCoord.w: three.js r128 gives cameraPosition to no MeshLambertMaterial, it reads as 0, 0, 0 there)
  function spaTrava(m, nat) {
    const av = m.map.avgCol[1].toFixed(4); m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uPat = m.userData.uPat || (m.userData.uPat = { value: 1 });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw;').replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vGw; uniform float uPat;
      float gHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float gNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), u.x), mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x), u.y); }`)
        .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('vUv', '( vUv.x > 300.0 ? vec2( vGw.x, - vGw.y ) / 14.0 : vUv )'))   // (the verge's picture by the place itself)
        .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 gc = diffuseColor.rgb; float gg = clamp((gc.g - max(gc.r, gc.b)) * 8.0, 0.0, 1.0);
        float sv = texture2D(map, mat2(0.8, 0.6, -0.6, 0.8) * vGw / 61.0).g / ${av} - 1.0;
        float rg = vColor.r / max(vColor.g, 0.01), zg = smoothstep(0.45, 0.56, vColor.g), dz = zg * smoothstep(1.45, 1.7, rg), mz = zg * smoothstep(1.26, 1.4, rg) * (1.0 - smoothstep(1.62, 1.85, rg));
        if (dz + mz > 0.0) {   // the slopes nobody mows: tussocks of dry grass, greener and rustier patches between them
          float s1 = texture2D(map, mat2(0.6, -0.8, 0.8, 0.6) * vGw / 23.0).g / ${av} - 1.0, s2 = texture2D(map, mat2(0.28, 0.96, -0.96, 0.28) * vGw / 5.2).g / ${av} - 1.0;
          float sp = sv * 0.8 + s1 * 0.45;
          gc *= 1.0 + mz * clamp((s1 * 0.7 + sv * 0.5 + s2 * 0.6) * 4.0, -1.0, 1.0) * vec3(-0.2, 0.0, 0.07);   // (where the green passes into the dry: in tufts of one and the other, not in one soft blend)
          gc *= 1.0 + dz * clamp(s1 * 0.5 + s2 * 1.0, -0.42, 0.3);
          gc = mix(gc, gc * vec3(0.72, 0.95, 0.78), dz * smoothstep(0.02, 0.2, sp)); gc = mix(gc, gc * vec3(0.91, 0.84, 0.8), dz * smoothstep(0.04, 0.22, -sp));
          gc *= mix(vec3(1.0), vec3(0.925, 1.03, 1.1), dz);   // the photographs were taken in low evening sun, which lays 1.13 on the red and 0.8 on the blue of bare steel: taken off again
        }
        if (gg > 0.0) {
          float n1 = gNoise(vGw * 0.025) * 0.65 + gNoise(vGw * 0.07 + 13.1) * 0.35, n2 = gNoise(vGw * 0.045 + 57.3);
          gc *= mix(1.0, 0.84 + 0.3 * n1, gg * uPat);
          gc = mix(gc, gc * vec3(1.12, 1.04, 0.7), gg * smoothstep(0.62, 0.95, n2 + sv * 0.3) * 0.6 * uPat);
          gc *= 1.0 + gg * clamp(sv * 0.55, -0.13, 0.13);
          gc.b = mix(gc.b, min(gc.b, gc.r * 0.88), gg);   // no patch bluer than the grass measured on Sentinel-2 (0x4c5143)
          float L = dot(gc, vec3(0.3, 0.59, 0.11)); gc = mix(gc, mix(vec3(L), gc, 0.72) * vec3(1.04, 0.96, 0.86), gg * ${nat.toFixed(3)});
        }
        gc *= 1.0 + (1.0 - gg) * clamp(sv * 0.6, -0.16, 0.16);
        if (gg < 1.0) {   // the wood's floor: litter in flecks, soft moss, thin twigs
          float gz = (1.0 - gg) * smoothstep(0.0, 0.05, gc.r - gc.b) * (1.0 - dz), gb = 1.0 - smoothstep(24.0, 58.0, 1.0 / gl_FragCoord.w), n1 = gNoise(vGw * 2.1 + 3.7), n2 = gNoise(vGw * 7.3), n3 = gNoise(vGw * 0.61 + 9.1);
          gc *= 1.0 + gz * ((n1 - 0.5) * 0.42 + (n2 - 0.5) * 0.62 * gb);
          gc *= mix(vec3(1.0), vec3(0.74, 1.04, 0.64), smoothstep(0.52, 0.72, n3 * 0.72 + n1 * 0.28) * gz * (1.0 - gg));
          vec2 vc = floor(vGw / 1.3), vq = vGw - (vc + 0.5) * 1.3; float h1 = gHash(vc), h2 = gHash(vc + 17.3), va = h1 * 6.283; vec2 vd = vec2(cos(va), sin(va));
          float vl = dot(vq, vd), vn = abs(dot(vq, vec2(-vd.y, vd.x)) + 0.05 * sin(vl * 6.0));
          gc *= 1.0 + gz * gb * step(0.5, h2) * (1.0 - smoothstep(0.22 + 0.2 * h1, 0.5, abs(vl))) * (1.0 - smoothstep(0.014, 0.045, vn)) * (h1 > 0.5 ? 0.55 : -0.45); }
        if (vUv.x > 300.0) {   // the verge (its picture's coordinates are ${ROBU}.0 on from the tiles', the second one moved by how worn the strip is): where the strip by the asphalt is worn through, bare earth with small stones between tufts of thin grass (2114 m, September)
          float T = clamp(vUv.y + vGw.y / 14.0, 0.0, 1.0);
          if (T > 0.0) {
            gc.b = mix(gc.b, min(gc.b, gc.r * 0.72), smoothstep(0.0, 0.08, T));
            float a1 = gNoise(vGw * 1.15 + 5.1), a2 = gNoise(vGw * 3.7 + 1.7), a3 = gNoise(vGw * 11.0 + 8.3);
            gc = mix(gc, vec3(0.285, 0.405, 0.185) * (0.78 + 0.44 * a3), smoothstep(0.08, 0.45, T));
            vec3 ze = vec3(0.36, 0.325, 0.25) * (0.7 + 0.34 * a3 + 0.24 * a1);
            vec2 kq = floor(vGw / 0.13), kp = fract(vGw / 0.13) - 0.5 - (vec2(gHash(kq + 3.1), gHash(kq + 7.7)) - 0.5) * 0.5;
            ze = mix(ze, vec3(0.54, 0.52, 0.47) * (0.75 + 0.5 * gHash(kq + 1.3)), step(0.84, gHash(kq)) * (1.0 - smoothstep(0.14, 0.26, length(kp * vec2(1.0, 1.3)))) * (1.0 - smoothstep(18.0, 45.0, 1.0 / gl_FragCoord.w)));
            gc = mix(gc, ze, 0.92 * smoothstep(0.4, 0.58, T + (a1 - 0.5) * 0.5 + (a2 - 0.5) * 0.55 + (a3 - 0.5) * 0.25)); } }
        diffuseColor.rgb = gc; }`);
    };
    m.customProgramCacheKey = () => 'spaTrava';
  }
  const { AB, aPuff, aTier, aTrunk } = API;   // (Drevesa A: the soft trees' kit, docs/drevesa-a.md)
  /* The near trees' leaves: one picture of four parts (512 px), drawn here: a bunch of beech leaves, a birch's hanging twigs, a spruce bough seen
     from above, and the closed part (leaves over the crown's dark core, bark below it). The cards of spaTreeGeo take a part each and cut it out
     along the leaves (alphaTest LIST), so a crown ends in leaves and twigs and not in flat plates. Grey-green, its mean undone in the shader
     (avg, avgB): the tone stays the vertex colours' (docs/proge/spa.md, 18. krog). Smaller sizes keep the share of leaves, so far crowns stay full */
  const LIST = 0.42;
  function spaListTex() {
    const S = 512, H = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(4541), TON = [92, 118, 144, 168, 194, 220], V = [], B = [];
    const list = (px, py, a, l, w, v) => { const q = r(); x.fillStyle = `rgb(${Math.min(255, Math.round(v * (0.96 + 0.12 * q)))},${v},${Math.round(v * (0.9 - 0.16 * q))})`; x.beginPath(); x.ellipse(px, py, l / 2, w / 2, a, 0, 7); x.fill(); };
    // the beech: bunches side by side, the lower ones before the upper, each dark at its foot and light on top (six layers of leaves), gaps between them
    for (let k = 0; k < 500 && V.length < 18; k++) { const q = r() * TAU, d = 96 * Math.sqrt(r()), p = [128 + Math.cos(q) * d, 130 + Math.sin(q) * d, 20 + 13 * r()]; if (V.every(o => Math.hypot(o[0] - p[0], o[1] - p[1]) > 33)) V.push(p); }
    V.sort((p, q) => p[1] - q[1]);
    for (const [cx, cy, R] of V) for (const [t, v] of [70, 92, 120, 152, 186, 216].entries()) for (let k = 0, n = Math.round(R * (1.6 - 0.2 * t)); k < n; k++) { const q = r() * TAU, s = R * Math.pow(r(), 0.45 + 0.05 * t) * (1.22 - 0.07 * t); list(clamp(cx + Math.cos(q) * s, 6, 250), clamp(cy + Math.sin(q) * s * 0.85 + R * (0.16 - 0.085 * t), 6, 250), (r() - 0.5) * 2.6, 8 + 4 * r(), 4.5 + 2 * r(), Math.round(v * (0.9 + 0.2 * r()))); }
    // the birch: thin twigs hanging from the top
    for (let k = 0; k < 19; k++) { const px = 18 + 220 * (k + 0.8 * r()) / 19, y0 = 10 + Math.abs(px - 128) * 0.5 * r(); B.push([px, y0, Math.min(246, y0 + 110 + 130 * r()), (r() - 0.5) * 26]); }
    for (const [t, v] of TON.entries()) for (const [px, y0, y1, sw] of B) for (let k = 0; k < 18; k++) { const q = r(); list(H + clamp(px + sw * q * q + (r() - 0.5) * 15, 6, 250), clamp(y0 + (y1 - y0) * q - t, 6, 250), (r() - 0.5) * 2.4, 6 + 3 * r(), 3.6 + 1.6 * r(), v); }
    // the spruce: the bough from the trunk (left) to the tip, side twigs forward and apart, each a brush of needles, lighter to its end
    const ig = (x0, y0, a, L, d, w) => { const ca = Math.cos(a), sa = Math.sin(a); for (let s = 0; s < L; s += 1.3) for (const e of [-1, 1]) { const q = s / L, v = Math.round((52 + 128 * q + 50 * r()) * d), g = a + e * (0.5 + 0.5 * r()), l = w * (0.75 + 0.5 * r()) * (1.1 - 0.55 * q), px = x0 + ca * s, py = y0 + sa * s + 3 * q * q; x.strokeStyle = `rgb(${Math.round(v * 0.94)},${v},${Math.round(v * 0.84)})`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(g) * l, py + Math.sin(g) * l); x.stroke(); } };
    x.save(); x.beginPath(); x.rect(1, H + 1, H - 3, H - 3); x.clip(); x.lineCap = 'round'; x.lineWidth = 2;
    ig(2, H + 128, 0, 246, 0.9, 9);
    for (let s = 8, k = 0; s < 236; s += 14, k++) { const e = k % 2 ? 1 : -1, L = (10 + 112 * Math.sin(Math.PI * Math.pow(s / 256, 0.6))) * (0.7 + 0.4 * r()), a = e * (0.95 - 0.4 * s / 246 + 0.3 * (r() - 0.5)); if (k % 3 === 1) { const q = L * 0.45; ig(s + Math.cos(a) * q, H + 128 + Math.sin(a) * q, a - e * 0.5, L * 0.42, 0.95, 6); } ig(s, H + 128, a, L, 1.05, 8.5); }
    x.restore();
    // the closed part: leaves over leaves, and bark with its streaks
    x.save(); x.beginPath(); x.rect(H, H, H, 128); x.clip(); x.fillStyle = 'rgb(84,84,72)'; x.fillRect(H, H, H, 128); for (let k = 0; k < 1500; k++) list(H + 256 * r(), H + 128 * r(), 3.2 * r(), 8 + 4 * r(), 4 + 3 * r(), 70 + Math.round(90 * k / 1500)); x.restore();
    x.fillStyle = 'rgb(206,206,206)'; x.fillRect(H, H + 128, H, 128); for (let k = 0; k < 420; k++) { const v = Math.round(150 + 100 * r()), l = 8 + 30 * r(); x.fillStyle = `rgba(${v},${v},${v},0.5)`; x.fillRect(H + 256 * r(), Math.min(H + 128 + 128 * r(), 511 - l), 1 + 2.4 * r(), l); }
    // a birch's own bark, a column of it at the right edge: light grey, thin dark marks lying round the trunk, here and there the black scar of a fallen bough (5659 m, September: thin greyish trunks)
    x.fillStyle = 'rgb(217,217,217)'; x.fillRect(460, H + 128, 52, 128);
    for (let k = 0; k < 96; k++) { const l = 3 + 10 * r() * r(), v = Math.round(55 + 95 * r()); x.fillStyle = `rgba(${v},${v},${v},${(0.35 + 0.5 * r()).toFixed(2)})`; x.fillRect(458 + 54 * r(), H + 128 + 127 * r(), l, r() < 0.75 ? 1 : 2); }
    for (let k = 0; k < 9; k++) { x.fillStyle = 'rgba(48,48,48,0.8)'; x.beginPath(); x.ellipse(464 + 44 * r(), H + 134 + 116 * r(), 2.2 + 2 * r(), 1.1 + 1.3 * r(), 0, 0, 7); x.fill(); }
    // the smaller sizes, each with the same share of leaves as the full one; the clear texels take the mean tone, so no dark rims
    const d0 = new Uint8Array(x.getImageData(0, 0, S, S).data.buffer.slice(0)), cut = LIST * 255, L0 = (i, j, m) => i < m / 2 || j < m / 2; let s3 = [0, 0, 0], nn = 0, ov = 0, all = 0;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { if (!L0(i, j, S)) continue; const o = (j * S + i) * 4; all++; if (d0[o + 3] >= cut) ov++; if (d0[o + 3] > 200) { for (let k = 0; k < 3; k++) s3[k] += d0[o + k]; nn++; } }
    const av = s3.map(v => v / nn), over = ov / all, mips = [{ data: d0, width: S, height: S }]; let f = new Float32Array(S * S * 4);
    for (let o = 0; o < d0.length; o += 4) { const a = d0[o + 3] / 255; if (d0[o + 3] < 8) for (let k = 0; k < 3; k++) d0[o + k] = av[k]; for (let k = 0; k < 3; k++) f[o + k] = d0[o + k] / 255 * a; f[o + 3] = a; }
    for (let m = S / 2; m >= 1; m /= 2) { const h = new Float32Array(m * m * 4), W = m * 2, out = new Uint8Array(m * m * 4), hist = new Uint32Array(257); let cnt = 0, a = 256, sum = 0;
      for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const o = (j * m + i) * 4, p = (j * 2 * W + i * 2) * 4; for (let k = 0; k < 4; k++) h[o + k] = (f[p + k] + f[p + 4 + k] + f[p + W * 4 + k] + f[p + W * 4 + 4 + k]) / 4; if (L0(i, j, m)) { hist[Math.min(256, Math.round(h[o + 3] * 256))]++; cnt++; } }
      while (a > 4 && (sum += hist[a]) < over * cnt) a--; const sc = clamp(LIST / (a / 256), 0.6, 4);
      for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const o = (j * m + i) * 4, al = h[o + 3], dv = al > 0.002 ? 1 / al : 0; for (let k = 0; k < 3; k++) out[o + k] = dv ? Math.min(255, h[o + k] * dv * 255) : av[k]; out[o + 3] = Math.min(255, (L0(i, j, m) ? al * sc : al) * 255); }
      mips.push({ data: out, width: m, height: m }); f = h; }
    const t = new THREE.DataTexture(d0, S, S, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 1; t.needsUpdate = true; t.avg = av[1] / 255; t.avgB = 0.8; return t;
  }
  // a card of the leaf picture: its middle C, half axes E and F, normal N, colours at F's two ends, the part's place in the picture (u0, v0: its middle)
  function spaKarta(b, UV, C, E, F, N, c0, c1, u0, v0, inn) {
    const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => { const i = b.v(C[0] + E[0] * e + F[0] * f, C[1] + E[1] * e + F[1] * f, C[2] + E[2] * e + F[2] * f, N[0], N[1], N[2], f > 0 ? c1 : c0); UV.set(i, [u0 + e * 0.243, v0 - f * 0.243]); return i; });
    b.t(P[0], P[1], P[2], inn); b.t(P[0], P[2], P[3], inn);
  }
  // a broadleaf's crown: a dark core of boughs (L: [angle, how far out, height, radius, its height by its radius], aPuff, 20 faces each) under
  // n cards of leaves lying over them (spaKarta; u0: the beech's or the birch's part of the picture), every one its own tilt, size and tone, so
  // light and shade lie between them; lit from above, the lower ones darker. All in the tree's own height (few: NIZKA, fewer cards, lying flatter)
  function spaKrosnja(b, UV, L, n, w, col, R, few, u0) {
    const nag = few ? 0.45 : 0.8, visi = u0 > 0.5;
    const lo = Math.min(...L.map(l => l[2] - l[3] * l[4])), hi = Math.max(...L.map(l => l[2] + l[3] * l[4])), sum = L.reduce((a, l) => a + l[3] * l[3], 0);
    for (const [a, o, y, r, sy] of L) if (r > 0.07) aPuff(b, 0.01 + Math.cos(a) * o, y, 0.01 + Math.sin(a) * o, r * (visi && !few ? 0.5 : 0.8), sy, col, R, 0.3, few ? 0.46 : visi ? 0.4 : 0.22, few ? 0.78 : visi ? 0.7 : 0.38);
    // (no card where another lobe covers it, nor on the underside, which the camera never sees: the n cards all lie on the skin that shows)
    const Z = L.map(([a, o, y, r, sy]) => [0.01 + Math.cos(a) * o, y, 0.01 + Math.sin(a) * o, r, r * sy]), M = [];
    for (const [j, l] of Z.entries()) for (let k = 0, m = Math.round(2.6 * n * l[3] * l[3] / sum), f = R(); k < m; k++) {
      const v = 1 - 2 * (k + 0.5) / m, u = Math.sqrt(1 - v * v), q = (k * 0.618 + f) * TAU, D = [Math.cos(q) * u, v, Math.sin(q) * u], rr = 0.9 + 0.16 * R(), C = [l[0] + D[0] * rr * l[3], l[1] + v * rr * l[4], l[2] + D[2] * rr * l[3]];
      if (v > -0.55 && !Z.some((e, i) => i !== j && Math.hypot((C[0] - e[0]) / e[3], (C[1] - e[1]) / e[4], (C[2] - e[2]) / e[3]) < 0.86)) M.push([v, u, q, D, C]);
    }
    while (M.length > n) {   // (too many: of the two that lie closest together one goes, so the rest cover the skin evenly)
      let d0 = 9, c = 0; for (let i = 1; i < M.length; i++) for (let j = 0; j < i; j++) { const e = M[i][4], h = M[j][4], d = Math.hypot(e[0] - h[0], e[1] - h[1], e[2] - h[2]); if (d < d0) { d0 = d; c = i; } } M.splice(c, 1); }
    for (const [v, u, q, D, C] of M) {
      // (its own axes: E round the crown, one way or the other, F up along its skin, both turned and tipped a little at random)
      const g = (R() - 0.5) * (visi ? 0.45 : 1.3), T = [-Math.sin(q), 0, Math.cos(q)], U = visi ? [-D[0] * v * 0.3, 1, -D[2] * v * 0.3] : [-D[0] * v, u, -D[2] * v], z = w * (0.8 + 0.5 * R()), t1 = (R() - 0.5) * nag, t2 = (R() - 0.5) * nag;
      const zr = R() < 0.5 ? -z : z, E = [0, 1, 2].map(e => (T[e] * Math.cos(g) + U[e] * Math.sin(g) + D[e] * t1) * zr), F = [0, 1, 2].map(e => (U[e] * Math.cos(g) - T[e] * Math.sin(g) + D[e] * t2) * z);
      const h = (C[1] - lo) / (hi - lo), ton = (0.66 + 0.46 * h) * (0.84 + 0.32 * R()), nl = Math.hypot(D[0], v + 0.5, D[2]), N = [D[0] / nl, (v + 0.5) / nl, D[2] / nl], cc = (k2) => [col[0] * ton * k2 * (1 + 0.1 * h), col[1] * ton * k2, col[2] * ton * k2];
      spaKarta(b, UV, C, E, F, N, cc(0.84), cc(1.14), u0, 0.25, [C[0] - D[0], C[1] - D[1], C[2] - D[2]]);
    }
  }
  // The trees' shadows: instead of one octahedron (a hard diamond on the grass) the crown's own outline, flat shapes that cross each other:
  // a spruce two rows of triangles (its tiers), a broadleaf three uneven discs, loose bunches round them and a thin trunk
  function spaSencaGeo(kind, few) {
    const P = [], I = [], r = World.api.rng(680 + kind), T = (...q) => { for (const p of q) { I.push(P.length / 3); P.push(...p); } };
    if (kind < 2) {
      const n = few ? 4 : 7;
      for (let s = 0; s < 2; s++) for (let t = 0; t < n; t++) {
        const q = t / n, y = 0.1 + 0.86 * q, w = (0.128 * (1 - q) + 0.018) * (0.85 + 0.3 * r()), h = 1.9 * 0.86 / n, a = s * Math.PI / 2 + 0.4, c = Math.cos(a), d = Math.sin(a), e = 0.02 * (r() - 0.5);
        T([-w * c, y + e, -w * d], [w * c, y - e, w * d], [0, Math.min(1, y + h), 0]);
      }
      T([-0.011, -0.02, 0], [0.011, -0.02, 0], [0, 0.5, 0]);
    } else {
      const [y0, ry, rw] = kind === 3 ? [0.62, 0.34, 0.285] : [0.65, 0.33, 0.18], n = few ? 8 : 13;
      for (const [u, v] of few ? [[[1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]]] : [[[1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[0.8, 0.25, 0.6], [-0.6, 0.25, 0.8]]]) {
        const at = (a, k) => { const x = Math.cos(a) * k, y = Math.sin(a) * k; return [(u[0] * x + v[0] * y) * rw, y0 + (u[1] * x + v[1] * y) * ry, (u[2] * x + v[2] * y) * rw]; }, O = [];
        for (let k = 0; k < n; k++) O.push(at((k + 0.6 * (r() - 0.5)) / n * Math.PI * 2, k % 2 ? 0.98 + 0.14 * r() : (few ? 0.8 : 0.66) + 0.16 * r()));
        for (let k = 0; k < n; k++) T(at(0, 0), O[k], O[(k + 1) % n]);
        if (!few) for (let k = 0; k < 5; k++) { const a = r() * 6.28, q = 1.02 + 0.12 * r(), s = 0.13 + 0.07 * r(); T(at(a - s, q), at(a + s, q - 0.06), at(a + 0.3 * s, q + 0.17)); }
      }
      const w = kind === 3 ? 0.016 : 0.009; T([-w, -0.02, 0], [w, -0.02, 0], [w * 0.6, 0.6, 0]); T([-w, -0.02, 0], [w * 0.6, 0.6, 0], [-w * 0.6, 0.6, 0]);
    }
    return { p: new THREE.BufferAttribute(new Float32Array(P), 3), i: I };
  }
  function spaTreeGeo(kind, few) {   // (few: NIZKA, fewer cards) unit trees (height 1, instances scale them): 0 a plantation spruce (a thin trunk, a dark core, whorls of boughs, each a card from the trunk to its tip), 1 the same far out (two tiers, no picture), 2 a birch (a white trunk, a small light crown of hanging twigs), 3 a broad beech
    const b = new AB(), R = rng(640 + kind), UV = new Map(), sp = [0.1, 0.165, 0.065].map(v => v * (few ? 1.22 : 1)), spT = [0.17, 0.25, 0.095].map(v => v * (few ? 1.15 : 1)), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    if (kind === 1) {   // (10 faces)
      aTier(b, 0, 0.1, 0, 0.18, 0.52, 5, sh(sp, 0.66), sh(spT, 1.2), 0.3); aTier(b, 0, 0.5, 0, 0.11, 0.5, 5, sh(sp, 0.8), sh(spT, 1.3), 1.1); return b.geometry();
    }
    if (kind === 0) {
      aTrunk(b, 0, -0.02, 0, 0.0135, 0.4, few ? 3 : 5, [0.285, 0.243, 0.2], 0.0105);
      aTier(b, 0, 0.2, 0, 0.042, 0.73, 4, sh(sp, 0.3), sh(sp, 0.56), 0.3);   // (the deep shade by the trunk, narrow and nearly black-green)
      for (let t = 0, W = few ? 3 : 4; t < W; t++) {   // boughs hanging steeply round it: needles close the crown between the whorls and not a smooth cone
        const y1 = lerp(0.16, 0.66, t / (W - 1)), y0 = y1 + (few ? 0.27 : 0.22), r1 = 0.128 * Math.pow(1 - (y1 - 0.1) / 0.92, 0.9), m = few ? 3 : 5, w = Math.PI * r1 / m * 1.22;
        for (let k = 0; k < m; k++) { const a = t * 0.7 + (k + 0.3 * (R() - 0.5)) / m * TAU, c = Math.cos(a), s = Math.sin(a), k2 = 0.72 + 0.2 * t / (W - 1) + 0.16 * R(), yd = (R() - 0.5) * 0.03;
          const P = [[-0.52, 0], [1.01, -1.276], [1.01, 1.276]].map(([e, f]) => { const q = 0.012 + (r1 * 1.12 - 0.012) * e, g = f * w, i = b.v(c * q - s * g, lerp(y0, y1, e) + yd, s * q + c * g, c * 0.7, 0.71, s * 0.7, sh(sp, k2 * (0.55 + 0.57 * e))); UV.set(i, [0.01 + 0.48 * e, 0.75 + f * 0.243]); return i; });
          b.t(P[0], P[1], P[2], [0, y1, 0]); }
      }
      for (let t = 0, W = few ? 6 : 9; t < W; t++) {
        const q = t / (W - 1), y = 0.17 + 0.77 * q, l0 = 0.2 * Math.pow(1 - 0.77 * q / 0.85, 0.8), m = Math.round(lerp(few ? 4.6 : 7, few ? 2.6 : 4, q));
        for (let k = 0; k < m; k++) {
          const a = t * 2.4 + (k + 0.36 * (R() - 0.5)) / m * TAU, l = l0 * (0.84 + 0.32 * R()), d = l * lerp(0.7 * (0.35 + 0.3 * R()), -0.35, q * q), c = Math.cos(a), s = Math.sin(a), y0 = y + 0.012 * (R() - 0.5), zv = (R() - 0.5) * 0.5, k2 = (0.8 + 0.3 * q) * (0.86 + 0.28 * R());
          // (E: half the bough from the trunk out, F: half its width, rolled a little; the picture's trunk side is its left)
          const E = [c * l / 2, -d / 2, s * l / 2], F = [-s * l * 0.4, l * 0.4 * zv, c * l * 0.4], nl = Math.hypot(c * 0.45, 1, s * 0.45), N = [c * 0.45 / nl, 1 / nl, s * 0.45 / nl], C = [E[0], y0 + E[1], E[2]];
          const c0 = sh(sp, k2 * 0.78), c1 = sh(spT, k2 * 1.15);   // (one triangle a bough: its point lies beyond the trunk, where the picture is empty; half the cost of a card)
          const P = [[-2.04, 0], [1, -1.276], [1, 1.276]].map(([e, f]) => { const i = b.v(C[0] + E[0] * e + F[0] * f, C[1] + E[1] * e + F[1] * f, C[2] + E[2] * e + F[2] * f, N[0], N[1], N[2], c0.map((v, j) => Math.max(0, v + (c1[j] - v) * (e + 1) / 2))); UV.set(i, [0.25 + e * 0.246, 0.75 + f * 0.243]); return i; });
          b.t(P[0], P[1], P[2], [C[0], C[1] - 1, C[2]]);
        }
      }
    } else if (kind === 3) {   // a beech or an oak near the road: a grey trunk with a broad foot, a deep crown of boughs of unequal size that starts low, its widest part below the middle, one shoulder higher than the other
      const S = [0.4, 0.38, 0.34]; if (!few) aTrunk(b, 0, -0.02, 0, 0.033, 0.07, 5, sh(S, 0.8), 0.022); aTrunk(b, 0, few ? -0.02 : 0.05, 0, few ? 0.026 : 0.022, few ? 0.5 : 0.43, 5, S, 0.013);
      const L = [[0.4, 0.03, 0.7, 0.2, 1.24], [1.2, 0.145, 0.56, 0.155, 1], [3.2, 0.155, 0.5, 0.16, 0.92], [4.9, 0.145, 0.6, 0.145, 1], [5.9, 0.17, 0.41, 0.115, 0.85], [2.2, 0.16, 0.36, 0.1, 0.8]];
      spaKrosnja(b, UV, few ? L.slice(0, 4) : L, few ? 42 : 94, few ? 0.108 : 0.084, [0.225, 0.345, 0.13], R, few, 0.25);
    } else if (kind === 4) {   // a shrub behind the barriers (hazel, willow, brambles, young broadleaves): a few lobes of leaves of unequal height down to the ground, and shoots that stand and lean out of them
      const C0 = [0.225, 0.345, 0.13], C1 = [0.285, 0.42, 0.165], nS = few ? 2 : 7;
      if (!few) spaKrosnja(b, UV, [[0.5, 0.07, 0.54, 0.27, 1.45], [2.1, 0.25, 0.35, 0.235, 1.4], [3.7, 0.23, 0.42, 0.24, 1.45], [5.3, 0.27, 0.3, 0.21, 1.4]], 32, 0.155, C0, R, few, 0.25);
      else {   // (NIZKA: one core, a card over its top and two rings of five round it: seen from above no dark hollow)
        aPuff(b, 0.01, 0.4, 0, 0.35, 1.2, C0, R, 0.24, 0.5, 0.95);
        for (let k = 0; k < 11; k++) {
          const q = k * TAU / 5 + (k > 5 ? 0.63 : 0) + 0.5 * R(), e = !k ? 1.35 : k > 5 ? 0.1 + 0.25 * R() : 0.68 + 0.25 * R(), c = Math.cos(q), t = Math.sin(q), h = Math.cos(e), v = Math.sin(e), z = 0.235 * (0.85 + 0.35 * R()), g = (R() - 0.5) * 0.8, l = Math.hypot(h, v + 0.45), w = (0.62 + 0.42 * v) * (0.86 + 0.28 * R());
          const E = [-t, 0, c], F = [-c * v, h, -t * v], cg = Math.cos(g) * z, sg = Math.sin(g) * z;
          spaKarta(b, UV, [c * h * 0.42, 0.4 + v * 0.45, t * h * 0.42], E.map((a, i) => a * cg + F[i] * sg), F.map((a, i) => a * cg - E[i] * sg), [c * h / l, (v + 0.45) / l, t * h / l], sh(C1, 0.72 * w), sh(C1, 1.06 * w), 0.25, 0.25, [0, 0.4, 0]);
        }
      }
      for (let k = 0; k < nS; k++) {   // (the birch's twigs of the picture, their free ends up)
        const q = k * 2.4 + 0.6 * R(), o = Math.sqrt((k + 0.3) / nS), h = (0.72 + 0.3 * R()) * (1 - 0.2 * o), l = 0.15 + 0.4 * o, c = Math.cos(q), t = Math.sin(q), B = [c * o * 0.34, 0.2, t * o * 0.34], A = [B[0] + c * l * h * 0.5, h, B[2] + t * l * h * 0.5];
        const F = [0, 1, 2].map(e => (B[e] - A[e]) / 2), C = [0, 1, 2].map(e => (B[e] + A[e]) / 2), a = q + Math.PI / 2 + (R() - 0.5) * 1.4, w = (0.15 + 0.08 * R()) * (few ? 1.35 : 1), nl = Math.hypot(c * 0.6, 0.8, t * 0.6), v = 0.82 + 0.36 * R();
        spaKarta(b, UV, C, [Math.cos(a) * w, 0, Math.sin(a) * w], F, [c * 0.6 / nl, 0.8 / nl, t * 0.6 / nl], sh(C1, 1.1 * v), sh(C1, 0.5 * v), 0.75, 0.25, [C[0] - c, C[1], C[2] - t]);
      }
    } else {
      // the trunk: slender, grey-white over a dark foot, a little bent, its marks in the picture (spaListTex: a column of bark, 3 cm a texel, up and down in turn)
      const db = [[-0.02, 0.0122, 0.32, 0, 0.775], [0.05, 0.0104, 0.62, 0.001, 0.83], [0.236, 0.009, 0.77, 0.006, 0.975], [0.492, 0.0066, 0.77, 0.008, 0.775], [0.86, 0.0024, 0.66, 0, 0.975]].map(([y, a, k, d, v]) => [0, 1, 2, 3, 4].map((e) => { const w = e / 4 * TAU + 0.3, c = Math.cos(w), t = Math.sin(w), i = b.v(c * a + d, y, t * a - d * 0.6, c, 0, t, [k, k * 0.98, k * 0.925]); UV.set(i, [0.922 + 0.031 * e / 4, v]); return i; }));
      for (let n = 0; n < 4; n++) for (let e = 0; e < 4; e++) { const inn = [0.003, 0.2 + 0.2 * n, -0.002]; b.t(db[n][e], db[n][e + 1], db[n + 1][e + 1], inn); b.t(db[n][e], db[n + 1][e + 1], db[n + 1][e], inn); }
      spaKrosnja(b, UV, few ? [[0.8, 0.02, 0.8, 0.095, 1.7], [3.9, 0.05, 0.56, 0.135, 1.3]] : [[0.8, 0.012, 0.87, 0.06, 1.9], [0.6, 0.075, 0.71, 0.085, 1.4], [3.7, 0.085, 0.62, 0.1, 1.3], [5.4, 0.125, 0.48, 0.09, 1.15], [2.2, 0.12, 0.43, 0.085, 1.15]], few ? 32 : 50, few ? 0.079 : 0.066, [0.3, 0.435, 0.185], R, few, 0.75);
    }
    const g = b.geometry(), P = g.attributes.position, K = g.attributes.color, uv = new Float32Array(P.count * 2), sos = [], vg = [], VOG = [[0.51, 0.51], [0.99, 0.51], [0.99, 0.74], [0.51, 0.74], [0.75, 0.62]];
    for (let k = 0; k < b.I.length; k += 3) for (let e = 0; e < 3; e++) { const p = b.I[k + e], q = b.I[k + (e + 1) % 3]; (sos[p] = sos[p] || []).push(q); (sos[q] = sos[q] || []).push(p); }
    for (let i = 0; i < P.count; i++) {   // the trunk lies on the bark, the core on the closed leaves: neighbours on different corners of them, so no face is stretched
      let q = UV.get(i);
      if (!q && K.getY(i) > K.getX(i) * 1.12) { vg[i] = [0, 1, 2, 3].find(c => !(sos[i] || []).some(n => vg[n] === c)); if (vg[i] == null) vg[i] = 4; q = VOG[vg[i]]; }
      if (!q) q = [0.51 + 0.37 * Math.abs(2 * ((Math.atan2(P.getZ(i), P.getX(i)) / TAU + 1) % 1) - 1), 0.76 + 0.23 * Math.min(1, 1.6 * Math.max(0, P.getY(i)))];
      uv[i * 2] = q[0]; uv[i * 2 + 1] = q[1];
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
  }
  // a clump of bracken (chaseBt.bush while the edges of the woods are built, with the one draw of the cone it replaces): broad fronds, each a leaf
  // narrow at its stalk, widest at some two fifths and pointed at the tip, close enough to cover each other in the middle; two rows, the lower
  // hanging out to the ground, the upper shorter and raised. The light falls on them as on one low round clump (the normals mostly up, a little
  // outwards), so no frond stands out as a flat dark or light plate. (few: NIZKA, six fronds: as many corners as the twelve plain ones before)
  const spaPraprot = (few) => function (g, x, y, z, w, h, col, R) {   // a few small plants instead of one big star; a frond is one triangle, widest by the stalk and drawn out to a point
    const rot = R() * Math.PI * 2, n = few ? 3 : 4, m = few ? 4 : 5;
    for (let p = 0; p < n; p++) {
      const u = crH(x + p * 1.7, z - p * 2.3, 78), v = crH(z + p * 2.9, x + p, 79), a0 = rot + (p + (u - 0.5) * 0.6) / n * Math.PI * 2, d = w * (p ? 0.5 + 0.5 * v : 0.12);
      const px = x + Math.cos(a0) * d, pz = z + Math.sin(a0) * d, L = w * (0.4 + 0.2 * u), ph = h * (0.45 + 0.4 * v), t = 0.8 + 0.34 * crH(px, pz, 80);
      for (let k = 0; k < m; k++) {
        const r = crH(px + k * 1.3, pz - k, 81), f = crH(pz + k, px - k * 1.9, 82), a = a0 + (k + (r - 0.5) * 0.7) / m * Math.PI * 2, c = Math.cos(a), e = Math.sin(a), up = k % 2;
        const l = L * (0.78 + 0.44 * f), q = l * (0.25 + 0.06 * r), i = l * 0.14, yb = y + ph * (up ? 1 : 0.72);
        const T = (o) => [col[0] * o * t, col[1] * o * t, col[2] * o * t], N = (o) => { const j = Math.hypot(1, o); return [c * o / j, 1 / j, e * o / j]; };
        g.triN([px + c * i - e * q, yb, pz + e * i + c * q], [px + c * l, y + ph * (up ? 0.62 : 0.26), pz + e * l], [px + c * i + e * q, yb, pz + e * i - c * q], N(0.1), N(0.6), N(0.1), T(0.78 + 0.14 * r), T(1.3), T(0.66));
      }
    }
  };
  // the brook's water (brookMat, js/world.js) over its bed: the stones in it red with iron, light and dark, a few of them grey and dry above the
  // water; the white water in fine threads along the current instead of broad white patches
  function spaPotok(m) {
    const o = m.onBeforeCompile, z = (s, a, b) => { if (!s.includes(a)) console.warn('spaPotok: ' + a); return s.replace(a, b); };
    m.onBeforeCompile = function (sh, r) { o.call(this, sh, r);
      let f = sh.fragmentShader;
      f = z(f, 'smoothstep(0.42, 0.7, n2)', 'smoothstep(0.5, 0.78, bn(vec2(u * 13.0, fl * 1.1)) * 0.6 + bn(vec2(u * 7.0 + 3.0, fl * 3.7)) * 0.4)');
      f = z(f, ' diffuseColor.rgb = mix(', ' vec2 kp = vBw.xz * 2.6, ki = floor(kp); float kd = 9.0, kh = 0.0; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 c = ki + vec2(float(a), float(b)); float h = bh(c), e = length(kp - c - 0.2 - 0.6 * vec2(h, bh(c + 7.0))) / (0.5 + 0.5 * h); if (e < kd) { kd = e; kh = bh(c + 3.0); } }' +
        ' float kn = 1.0 - smoothstep(0.45, 0.8, kd), kf = 1.0 - smoothstep(25.0, 70.0, 1.0 / gl_FragCoord.w), dry = kn * kf * step(0.9, kh); diffuseColor.rgb *= mix(1.0, mix(0.62, 0.8 + 0.75 * kh, kn), kf); foam *= 1.0 - dry; fr *= 1.0 - dry; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.33, 0.29), dry);' +
        ' diffuseColor.rgb = mix(');
      sh.fragmentShader = z(f, 'foam * 0.85)', 'foam * 0.6)'); };
    m.customProgramCacheKey = () => 'brook1spa'; return m;
  }
  let spaATex = null;
  function spaMrezaTex() {   // the catch fences: a net of thin zinc-coated wire (cells of 15 cm; one picture is 2.5 m) with a horizontal cable every 1.25 m, seen through; far off it fades into a light grey veil instead of a white lattice
    const W = 512, n = 16, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'), a = W / n;
    x.fillStyle = 'rgba(160,165,170,0.07)'; x.fillRect(0, 0, W, W); x.strokeStyle = 'rgba(176,181,186,0.9)'; x.lineWidth = 3.6;
    x.beginPath(); for (let k = -n; k <= n; k++) { x.moveTo(k * a, 0); x.lineTo(k * a + W, W); x.moveTo(k * a + W, 0); x.lineTo(k * a, W); } x.stroke();
    x.fillStyle = 'rgba(128,133,138,0.95)'; x.fillRect(0, 2, W, 6); x.fillRect(0, W / 2 + 2, W, 6);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function spaPregradaTex() {   // the barriers' faces in four bands, each one face up: the steel beam and the concrete wall (4 m along; pale: the vertex colours give the tone), the belt before the tyres and the tyres from above (14 m along)
    const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(4511);
    x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, W, 128); x.fillStyle = '#efefef'; x.fillRect(0, 128, W, 128);
    const madez = (y0, n, st, h0) => { x.fillStyle = st; for (let k = 0; k < n; k++) { const a = r() * W, l = 1 + r() * 3, h = h0 * (0.3 + r() * 0.7); for (const q of [-W, 0]) x.fillRect(a + q, y0, l, h); } };
    // the beam (the common W profile in 4 m lengths): the lap joint with its two rows of bolts, the bolt at the post halfway, dull patches of old zinc
    for (let k = 0; k < 70; k++) { x.fillStyle = r() < 0.5 ? 'rgba(120,126,134,0.10)' : 'rgba(255,255,255,0.35)'; const a = r() * W, l = 14 + r() * 60, y = r() * 116, h = 4 + r() * 12; for (const q of [-W, 0]) x.fillRect(a + q, y, l, h); }
    madez(0, 26, 'rgba(96,88,76,0.16)', 128);
    x.fillStyle = 'rgba(40,42,46,0.75)'; x.fillRect(0, 0, 3, 128); x.fillStyle = 'rgba(70,74,80,0.30)'; x.fillRect(3, 0, 34, 128);
    x.fillStyle = 'rgba(48,50,54,0.85)'; for (const a of [10, 27]) for (const y of [26, 48, 80, 102]) x.fillRect(a, y - 3, 5, 6);
    x.fillRect(W / 2 - 4, 60, 8, 8);
    // the wall: cast lengths of 4 m, a dark joint, rain streaks from the top, splashed dirt along the foot
    for (let k = 0; k < 90; k++) { x.fillStyle = r() < 0.55 ? 'rgba(110,108,100,0.08)' : 'rgba(255,255,255,0.22)'; const a = r() * W, l = 10 + r() * 70, y = 128 + r() * 112, h = 6 + r() * 16; for (const q of [-W, 0]) x.fillRect(a + q, y, l, h); }
    madez(128, 44, 'rgba(84,80,70,0.15)', 100);
    const g = x.createLinearGradient(0, 200, 0, 256); g.addColorStop(0, 'rgba(92,84,66,0)'); g.addColorStop(1, 'rgba(92,84,66,0.62)'); x.fillStyle = g; x.fillRect(0, 200, W, 56);
    x.fillStyle = 'rgba(44,44,42,0.85)'; x.fillRect(0, 128, 4, 128); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(4, 128, 2, 110);
    // the conveyor belts bolted before the tyre walls, 7 m yellow and 7 m red (as on the circuit): they give in over each stack of tyres, two rows of bolts, scuffs of rubber and paint, dirt along the foot
    for (const [a, q] of [[0, [226, 188, 58]], [256, [186, 46, 58]]]) { x.fillStyle = 'rgb(' + q.join(',') + ')'; x.fillRect(a, 256, 256, 128); }
    for (let k = 0; k < 22; k++) { const a = k * W / 22, g = x.createLinearGradient(a, 0, a + W / 22, 0); g.addColorStop(0, 'rgba(40,28,20,0.26)'); g.addColorStop(0.3, 'rgba(255,255,255,0.08)'); g.addColorStop(0.6, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(40,28,20,0.26)'); x.fillStyle = g; x.fillRect(a, 256, W / 22 + 1, 128); x.fillStyle = 'rgba(38,36,36,0.8)'; for (const y of [272, 344]) x.fillRect(a - 1, y, 3, 4); }
    for (let k = 0; k < 60; k++) { const a = r() * W, l = 6 + r() * 46, y = 262 + 104 * Math.sqrt(r()), h = 1.5 + r() * 5; x.fillStyle = r() < 0.6 ? 'rgba(44,40,40,' + (0.1 + r() * 0.22).toFixed(2) + ')' : 'rgba(240,232,214,0.16)'; for (const q of [-W, 0]) x.fillRect(a + q, y, l, h); }
    madez(256, 30, 'rgba(70,56,40,0.16)', 120);
    { const f = x.createLinearGradient(0, 330, 0, 384); f.addColorStop(0, 'rgba(84,72,52,0)'); f.addColorStop(1, 'rgba(84,72,52,0.62)'); x.fillStyle = f; x.fillRect(0, 330, W, 54); }
    x.fillStyle = 'rgba(30,26,24,0.8)'; for (const a of [0, 256]) x.fillRect(a, 256, 2, 128);
    x.fillStyle = '#2e2e30'; x.fillRect(0, 384, W, 128);
    for (let k = 0; k < 22; k++) { const a = (k + 0.5) * W / 22, d = 0.85 + r() * 0.3; for (const [rx, ry, v] of [[11, 54, 66], [9.4, 46, 92], [7.6, 37, 74], [5.4, 26, 34]]) { const q = Math.round(v * (v > 40 ? d : 1)); x.fillStyle = 'rgb(' + q + ',' + q + ',' + (q + 3) + ')'; x.beginPath(); x.ellipse(a, 448, rx, ry, 0, 0, 7); x.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function spaPesekTex() {   // the gravel beds, 2.5 m across by 5 m along the road: loose rounded pebbles of one to two centimetres, so small that no single one stands out. The grain is a height map lit from one side, every pebble with its own grey; no furrows, no outlines (photographs of the circuit, September 2026)
    const W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(4531), im = x.createImageData(W, H), d = im.data, n = W * H, z = new Float32Array(n), v = new Float32Array(n), at = (i, j) => ((j + H) % H) * W + ((i + W) % W);
    for (let k = 0; k < n; k++) z[k] = r();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) v[j * W + i] = z[at(i, j)] * 0.34 + (z[at(i - 1, j)] + z[at(i + 1, j)] + z[at(i, j - 1)] + z[at(i, j + 1)]) * 0.125 + (z[at(i - 1, j - 1)] + z[at(i + 1, j + 1)] + z[at(i + 1, j - 1)] + z[at(i - 1, j + 1)]) * 0.04 - 0.5;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, t = z[at((i >> 1) * 2 + 7, (j >> 1) * 2 + 31)], L = 139 + v[k] * 104 + (v[at(i - 1, j - 1)] - v[at(i + 1, j + 1)]) * 88 + (t - 0.5) * 46, m = (z[at((i >> 1) * 2 + 90, (j >> 1) * 2)] - 0.42) * 16;   // (height, light from one side, the pebble's own tone; m: warmer or cooler stone)
      d[k * 4] = L + m * 0.5; d[k * 4 + 1] = L - 1.5; d[k * 4 + 2] = L - 5 - m * 0.6; d[k * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    for (let k = 0; k < 420; k++) {   // a few larger pebbles lying on top: pale or dark, with a soft shade on one side
      const px = 3 + r() * (W - 6), py = 3 + r() * (H - 6), rr = 0.9 + r() * r() * 1.3, l = r() < 0.7 ? 158 + r() * 40 : 84 + r() * 24, w = r() * 8;
      x.fillStyle = 'rgba(52,49,47,0.28)'; x.beginPath(); x.arc(px + 0.6, py + 0.6, rr, 0, 7); x.fill();
      x.fillStyle = 'rgba(' + (l | 0) + ',' + ((l - w * 0.4) | 0) + ',' + ((l - w) | 0) + ',0.72)'; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function spaPesek(m) {   // the gravel's material: the same picture laid twice, the second time turned and in another scale, so that it never repeats; shallow ruts and heaps in broad soft patches
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPw;').replace('#include <project_vertex>', '#include <project_vertex>\nvPw = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vPw;
      float pHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float pNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(pHash(i), pHash(i + vec2(1.0, 0.0)), u.x), mix(pHash(i + vec2(0.0, 1.0)), pHash(i + vec2(1.0, 1.0)), u.x), u.y); }`).replace('#include <map_fragment>', `
      { vec4 pa = texture2D(map, vUv), pb = texture2D(map, mat2(0.82, 0.57, -0.57, 0.82) * vPw / vec2(3.1, 6.2));
        float n1 = pNoise(vPw * 0.9), n2 = pNoise(vPw * 0.21 + 11.7), pc = texture2D(map, mat2(0.34, -0.94, 0.94, 0.34) * vPw / vec2(8.3, 16.6)).g - 0.54;   // (pc: handfuls of pebbles, 6 to 8 cm)
        diffuseColor.rgb *= mix(pa, pb, smoothstep(0.3, 0.7, n1)).rgb * (1.0 + clamp(pc * 0.75, -0.16, 0.16) + (n1 - 0.5) * 0.05 + (n2 - 0.5) * 0.11); }`);
    };
    m.customProgramCacheKey = () => 'spaPesek'; return m;
  }
  function spaUsekTex(few) {   // the face of the cut slope on the left at some 1270 m (photograph of September 2026): ochre earth and broken rock in rough bands, dark upright clefts, straw hanging over the upper edge. 12 m along by the slope's whole height; ragged (see-through) at both edges
    const W = few ? 512 : 1024, H = W >> 1, d = new Uint8Array(W * H * 4), r = rng(6029), Z = new Float32Array(8192), h = new Float32Array(W * H), cz = new Float32Array(W * H), st = new Float32Array(W * H); for (let k = 0; k < Z.length; k++) Z[k] = r();
    const zz = (i, j, s) => Z[(i * 131 + j * 1777 + s * 2953) & 8191], n = (u, v, a, b, s) => {   // (smooth noise of a by b cells; it closes along the slope)
      const x = u * a, y = v * b + 3, p = Math.floor(x), q = Math.floor(y), f = x - p, g = y - q, F = f * f * (3 - 2 * f), G = g * g * (3 - 2 * g), z = (i, j) => zz(((i % a) + a) % a, j, s);
      return lerp(lerp(z(p, q), z(p + 1, q), F), lerp(z(p, q + 1), z(p + 1, q + 1), F), G); };
    const A = 20, B = 13;   // (the blocks: some 60 cm wide, 30 cm high)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u0 = (i + 0.5) / W, v0 = (j + 0.5) / H, u = u0 + 0.03 * (n(u0, v0, 11, 5, 1) - 0.5), v = v0 + 0.13 * (n(u0, v0, 6, 2, 2) - 0.5), x = u * A, y = v * B + 3, p = Math.floor(x), q = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const I = (((p + a) % A) + A) % A, J = q + b, e = p + a + zz(I, J, 5) - x, g = (J + zz(I, J, 6) - y) * 1.25, D = e * e + g * g; if (D < d1) { d2 = d1; d1 = D; id = zz(I, J, 7); } else if (D < d2) d2 = D; }
      const c = Math.sqrt(d2) - Math.sqrt(d1), m = n(u0, v0, 9, 3, 8), k = j * W + i;   // (m: where the rock is whole and where it has crumbled to earth)
      st[k] = id; cz[k] = sstep(-0.12, 0.16, c + 0.5 * sstep(0.35, 0.62, m) + 0.2 * (n(u0, v0, 60, 26, 25) - 0.3)) * sstep(0, 0.09, Math.abs(n(u + 0.01 * Math.sin(v0 * 9), v0, 15, 2, 9) - 0.5) + 0.3 * sstep(0.35, 0.6, n(u0, v0, 9, 2, 10)));
      h[k] = id * 0.6 * (1 - 0.7 * sstep(0.45, 0.75, m)) + 0.4 * cz[k] + 0.6 * n(u0, v0, 30, 15, 11) + 0.34 * n(u0, v0, 90, 40, 12); }
    const D = few ? 2 : 3;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, u = (i + 0.5) / W, v = (j + 0.5) / H, lu = h[Math.max(0, j - D) * W + i] - h[Math.min(H - 1, j + D) * W + i] + 0.5 * (h[j * W + (i + W - D) % W] - h[j * W + (i + D) % W]);   // (light on the upper sides of the blocks, shade under them)
      const t = clamp(0.5 * st[k] + 0.42 * n(u, v, 7, 3, 13) + 0.2 * n(u, v, 48, 22, 14) - 0.06, 0, 1), rj = sstep(0.55, 0.8, n(u, v, 5, 3, 15)) * 0.7; let q = [lerp(92, 146, t), lerp(74, 124, t), lerp(50, 88, t)];
      q = [lerp(q[0], 118, rj), lerp(q[1], 86, rj), lerp(q[2], 53, rj)]; const g = (r() - 0.5) * 0.16, l = clamp(1 + 0.95 * lu, 0.5, 1.45) * lerp(0.56, 1, cz[k]) * (1 + g); q = q.map(e => e * l);
      const ub = u + (0.011 * n(u, 0, 41, 1, 26) - 0.0055) * v * 6, vl = 0.55 * n(ub, v * 0.7, 190, 4, 16) + 0.45 * n(ub, v, 83, 7, 27) + 0.25 * (n(u, v, 31, 6, 28) - 0.5), zg = 0.8 + 0.13 * n(u, 0, 19, 1, 17) - 0.1 * n(u, 0, 7, 1, 18), tr = sstep(zg - 0.02, zg + 0.05, v + 0.3 * (vl - 0.5)), zel = sstep(0.56, 0.7, n(u, 0, 13, 1, 19)), b = 0.5 + 0.84 * vl;   // the grass over the upper edge: straw, a green tuft here and there
      q = q.map((e, m) => lerp(e, lerp([148, 133, 78][m], [90, 110, 48][m], zel) * b, tr)); const nz = 0.05 + 0.13 * n(u, 0, 23, 1, 20) * n(u, 0, 6, 1, 21) * 2, tn = 1 - sstep(nz - 0.03, nz + 0.02, v - 0.08 * (vl - 0.5));   // (and at its foot)
      q = q.map((e, m) => lerp(e, [100, 112, 52][m] * b, tn)); const o = k * 4; for (let m = 0; m < 3; m++) d[o + m] = clamp(q[m], 0, 255);
      d[o + 3] = v > 0.84 + 0.17 * n(ub, 0, 150, 1, 22) * (0.4 + 1.1 * n(u, 0, 15, 1, 23)) || v < 0.045 * n(u, 0, 110, 1, 24) ? 0 : 255; }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = few ? 2 : 8; t.needsUpdate = true; return t;
  }
  function spaZlebTex() {   // the green strip with the drain channel beside the white line, 1.05 m across by 2.8 m along (photographs of September 2026, the outside of Pouhon and of Blanchimont): painted asphalt, rough and worn; the channel's covers, two rows of slots between green bars; a smooth concrete edge. Joints across it
    const W = 256, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(6011), im = x.createImageData(W, H), d = im.data, z = new Float32Array(W * H), at = (i, j) => ((j + H) % H) * W + ((i + W) % W);
    for (let k = 0; k < z.length; k++) z[k] = r();
    const big = (i, j, n) => { const a = i / n, b = j / n, p = Math.floor(a), q = Math.floor(b), f = a - p, g = b - q, m = H / n, Z = (u, v) => z[((v + m) % m) * 31 * W % z.length + (u * 7) % W]; return (Z(p, q) * (1 - f) + Z(p + 1, q) * f) * (1 - g) + (Z(p, q + 1) * (1 - f) + Z(p + 1, q + 1) * f) * g; };   // (broad patches, closed along the strip)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u = (i + 0.5) / W * 1.05, v = (j + 0.5) / H * 2.8, g = z[at(i, j)] * 0.5 + (z[at(i - 1, j)] + z[at(i + 1, j)] + z[at(i, j - 1)] + z[at(i, j + 1)]) * 0.125 - 0.5; let q;
      if (u < 0.5) {   // (the grain shows through the paint; rubber and dirt along the white line)
        const n = big(i, j, 32), o = clamp(clamp(1 - u / 0.24, 0, 1) * 0.6 + clamp((n - 0.55) * 2.6, 0, 1) * 0.5 + (g > 0.14 ? 0.3 : 0), 0, 1), k = 1 + g * 0.95;
        q = [lerp(54, 84, o) * k, lerp(139, 97, o) * k, lerp(90, 80, o) * k];
      } else if (u < 0.745) {
        const s = (v / 0.14) % 1, e = u - 0.5, y = e < 0.122 ? e - 0.0725 : e - 0.1725, k = 1 + g * 0.16;
        if (e < 0.011 || e > 0.234 || (v % 1.4) < 0.012) q = [14, 52, 34];
        else if (Math.abs(y) < 0.042 && s > 0.2 && s < 0.82) q = s < 0.3 || y < -0.034 ? [13, 44, 29] : [7, 17, 13];   // (a slot; its near walls catch a little light)
        else q = [52 * k, 128 * k, 86 * k];
      } else { const n = big(i, j, 64), k = 0.97 + g * 0.12 + n * 0.08; q = [70 * k, 152 * k, 104 * k]; }
      if (Math.abs(v - 0.93) < 0.008 && (u < 0.5 || u > 0.745)) q = q.map(t => t * 0.55);
      const k = at(i, j) * 4; d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  /* The road close up (round 18, after the photographs of September 2026): three small pictures for the shader in the road builder.
     L, once round the lap: r = where the racing line runs across the road, g = how strong the tyre lines are there (braking, turning),
     b = where a single car's black pair runs that leaves the line towards the edge (SPA_SLEDI), a = how strong it is (0 = none there);
     G, 6.4 m across by 128 m along: the tyre lines, narrow pairs side by side that start, wander and end;
     Z, 1.28 m square: the diagonal grooves sawn into the climb (drawn wider apart than the real 6 cm, or they would only shimmer). */
  // [from (m), length (m), side, strength]: seen in the photographs at 4130, 4912, 6585 and about 6730 m; the others are an estimate (corner exits)
  const SPA_SLEDI = [[452, 58, 1, 0.5], [1010, 74, 1, 0.55], [2250, 66, -1, 0.5], [2452, 60, 1, 0.45], [3070, 92, -1, 0.6], [3560, 70, 1, 0.5], [4092, 84, -1, 0.62], [4486, 72, 1, 0.5], [4876, 88, 1, 0.66], [5130, 62, -1, 0.45], [6520, 104, 1, 0.68], [6694, 78, -1, 0.6]];
  function spaCestaTex(T, brk, N, ds, aniso) {
    const n = 2048, hd = T.hd, rl = T.gl || T.rl, w = T.w, st = [], L = new Uint8Array(n * 4), G = new Uint8Array(128 * 1024 * 4), SR = 0.3595, rnd = World.api.rng(4421);
    for (let k = 0; k < n; k++) { const i = Math.floor((k + 0.5) / n * N), a = hd[(i + 4) % N] - hd[(i + N - 4) % N], c = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / (8 * ds); st.push(Math.min(1, 0.22 + 0.62 * brk[i] + 0.6 * Math.min(1, c / 0.012))); }
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n * N, i = Math.floor(f), o = rl[i] + (rl[(i + 1) % N] - rl[i]) * (f - i); let g = 0; for (let q = -6; q <= 6; q++) g += st[(k + q + n) % n] / 13;
      L[k * 4] = Math.round(Math.max(0, Math.min(1, (o + w) / (2 * w))) * 255); L[k * 4 + 1] = Math.round(g * 255); L[k * 4 + 2] = 128;
    }
    for (const [s0, dol, side, moc] of SPA_SLEDI) {   // (one car's pair at a time: off the racing line, out to the edge)
      const k0 = Math.round(s0 / (N * ds) * n), m = Math.max(3, Math.round(dol / (N * ds) * n)), a = L[k0 * 4] / 255;
      for (let q = -1; q <= m + 1; q++) { const t = Math.max(0, Math.min(1, q / m)), k = (k0 + q + n) % n, e = side > 0 ? 1.02 : -0.02, u = a + (e - a) * t * t * (1.6 - 0.6 * t); L[k * 4 + 2] = Math.round(Math.max(0, Math.min(1, u)) * 255); L[k * 4 + 3] = Math.round(255 * moc * Math.max(0, Math.min(1, t * 5, (1 - t) * 7))); }
    }
    const v = new Float32Array(128 * 1024).fill(1);
    for (const par of [-1.15, -0.62, -0.2, 0.16, 0.55, 1.05]) for (let kos = 0; kos < 2; kos++) {   // (each car leaves two lines 1.66 m apart; two stretches per car in every 128 m)
      const zac = rnd() * 1024, dol = 260 + rnd() * 380, moc = 0.3 + rnd() * 0.42, f1 = rnd() * 6.28, am = 0.05 + rnd() * 0.12, hw = 0.085 + rnd() * 0.045;
      for (let q = 0; q < dol; q++) {
        const y = Math.floor(zac + q) % 1024, rob = Math.min(1, q / 90, (dol - q) / 130), xc = par + am * Math.sin(q / dol * 5 + f1);
        for (const sd of [-0.83, 0.83]) { const c = (xc + sd) / 0.05 + 64, h = hw / 0.05; for (let x = Math.max(1, Math.floor(c - h - 2)); x <= Math.min(126, Math.ceil(c + h + 2)); x++) { const t = Math.max(0, Math.min(1, h + 0.8 - Math.abs(x + 0.5 - c))); v[y * 128 + x] *= 1 - moc * rob * t * (sd < 0 ? 1 : 0.85); } }
      }
    }
    for (let k = 0; k < v.length; k++) { G[k * 4] = G[k * 4 + 1] = G[k * 4 + 2] = Math.round(v[k] * 255); G[k * 4 + 3] = 255; }
    const Zm = [1, 0.5, 0.1, 0, 0, 0, 0, 0].map((m, l) => {   // the grooves of the climb, 1.28 m, with their own smaller pictures: gone to the even tone by the time one is under some five points of the screen wide (the picture's own averaging kept them to one and a half, a slanting mesh)
      const W = 128 >> l, d = new Uint8Array(W * W * 4); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; d[k] = d[k + 1] = d[k + 2] = Math.round(127.5 + 127.5 * m * (Math.pow(0.5 + 0.5 * Math.sin((5 * (x + 0.5) + 6 * (y + 0.5)) / W * 2 * Math.PI), 2.2) - SR)); d[k + 3] = 255; }
      return { data: d, width: W, height: W }; });
    const dt = (d, W, H, mip, cl) => { const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.wrapS = cl ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = !!mip; if (mip) t.anisotropy = aniso || 1; t.needsUpdate = true; return t; };
    const tZ = dt(Zm[0].data, 128, 128, true); tZ.mipmaps = Zm; tZ.generateMipmaps = false;
    return { L: dt(L, n, 1, false), G: dt(G, 128, 1024, true, true), Z: tZ };
  }
  function spaRobnikTex() {   // the kerbs, 8 m (four blocks of 2 m, yellow and red) by the whole width, with the green strip along their back and its toothed edge in the soil: concrete where the paint has worn off along the road side, dark rubber rubbed on lengthwise, dirt towards the grass
    const W = 128, H = 1024, B = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(4521);
    for (let k = 0; k < 4; k++) { const t = 0.94 + r() * 0.06, q = k % 2 ? [242, 208, 66] : [204, 44, 58]; x.fillStyle = 'rgb(' + q.map(v => Math.round(v * t)).join(',') + ')'; x.fillRect(0, k * 2 * B, W, 2 * B); }
    const ZP = Math.round(W * 0.71); x.fillStyle = 'rgb(44,156,98)'; x.fillRect(ZP, 0, W - ZP, H); x.fillStyle = 'rgba(40,44,38,0.7)'; x.fillRect(ZP - 1, 0, 2, H);
    const po = (y, h, f) => { for (const q of [-H, 0, H]) if (y + q < H && y + q + h > 0) f(y + q); };   // (tileable along the road)
    for (let k = 0; k < 150; k++) { const a = Math.pow(r(), 2.2) * W * 0.8, l = 2 + r() * 7, h = 6 + r() * 34, y = r() * H; x.fillStyle = 'rgba(158,152,140,' + (0.3 + r() * 0.45).toFixed(2) + ')'; po(y, h, (v) => x.fillRect(a, v, l, h)); }   // chipped paint
    for (let k = 0; k < 46; k++) { const a = W * (0.04 + 0.66 * r()), l = 3 + r() * 9, h = 90 + r() * 330, y = r() * H; po(y, h, (v) => { const g = x.createLinearGradient(0, v, 0, v + h), m = 0.1 + r() * 0.22; g.addColorStop(0, 'rgba(30,30,32,0)'); g.addColorStop(0.5, 'rgba(30,30,32,' + m.toFixed(2) + ')'); g.addColorStop(1, 'rgba(30,30,32,0)'); x.fillStyle = g; x.fillRect(a, v, l, h); }); }   // rubber
    for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? 'rgba(48,44,40,0.2)' : 'rgba(48,44,40,0.5)'; x.fillRect(0, k * B, W, 3); }   // the joints
    for (let y = 0; y < H; y += 32) { x.fillStyle = 'rgba(72,66,46,0.9)'; x.fillRect(W - 7, y, 7, 15); }
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(70,66,60,0.38)'); g.addColorStop(0.12, 'rgba(70,66,60,0)'); g.addColorStop(0.86, 'rgba(74,70,48,0)'); g.addColorStop(1, 'rgba(74,70,48,0.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  function spaAtlas(names) {   // text boards (4 x 16 cells of 256 x 64): the braking boards 300-100 m, DRS, the corner names, banners
    if (spaATex) spaATex.dispose();
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const cell = (k, bg, fg, txt, px, stripe) => { const cx = (k % 4) * 256, cy = Math.floor(k / 4) * 64; x.fillStyle = bg; x.fillRect(cx, cy, 256, 64); if (stripe) { x.fillStyle = stripe; x.fillRect(cx, cy + 56, 256, 8); x.fillRect(cx, cy, 256, 4); }
      x.fillStyle = fg; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cx + 128, cy + 33, 240); };
    for (let k = 1; k <= 3; k++) cell(k - 1, '#f4f4f0', '#111', String(k * 100), 50, '#c8261f');
    cell(3, '#101114', '#fff', 'DRS', 44, '#39c84a');   // (where a DRS zone opens)
    names.forEach((n, k) => cell(20 + k, '#17306a', '#fff', n.toUpperCase(), n.length > 14 ? 26 : 32, '#e8e8e0'));
    const B = 20 + names.length;
    cell(B, '#16181c', '#fff', 'SPA · ARDENNES', 28);   // (the place, not the circuit's name: CLAUDE.md, legal safety)
    cell(B + 1, '#c8261f', '#fff', 'EAU ROUGE', 38); cell(B + 2, '#f2c21a', '#111', 'BELGIQUE · BELGIË', 28); cell(B + 3, '#123f86', '#fff', 'DÉPART · ARRIVÉE', 28);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (spaATex = t);
  }
  // the verge's cross-section beyond the road edge ([offset, height above the road]), lifted onto the ground where it rises: the verges, the
  // concrete strip before the support pits' wall and the knocked props' floor (spaProps) use the same rows
  function spaVerge(i, side) {   // (not lifted before the barrier where a run-off is paved there: the grass would rise through the asphalt)
    const w = T.w, ro = (side > 0 ? T.gravR : T.gravL)[i], bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o; return [o, Math.max(h, nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y)]; };
    return [[w, 0.0], [w + 1.2, -0.04], ro ? [Math.max(w + 1.8, bar - 0.4), -0.1] : lift(Math.max(w + 1.8, bar - 0.4), -0.1), lift(bar + 0.8, -0.16), lift(bar + 3.2, -0.4)];
  }
  // knockable props: tyre stacks at the corner exits and apexes, 2.2-3 m past the edge (no roadside posts on a grand-prix circuit), not on
  // the pit straight. Drawn out to 150 m
  function spaProps(out, skip) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, (i, side) => spaVerge(i, side));
    return out.propStats = roadsideProps(out.props, { exits: 12, apexes: 4, wallEdge: [2.2, 3.0], stacks: [5, 7], rows2: 0.3, floor: out.propFloor, skip });
  }

  /* ---- fewer draw calls (round 15; the look stays as it is, every triangle is where it was) ---- */
  // a wood's chunk with only a few trees goes into the nearest one of its kind: one draw and one shadow draw less. (gone: its names are still drawn, IChunks)
  function spaSkupineDreves(t) {
    const FEW = 25, R = 130, sr = new Map(), mid = (L) => { let x = 0, z = 0; for (let k = 0; k < L.length; k += 9) { x += L[k]; z += L[k + 2]; } const n = L.length / 9; return [x / n, z / n]; };
    const reach = (A, B) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const L of [A, B]) for (let k = 0; k < L.length; k += 9) { x0 = Math.min(x0, L[k]); x1 = Math.max(x1, L[k]); z0 = Math.min(z0, L[k + 2]); z1 = Math.max(z1, L[k + 2]); } return Math.hypot(x1 - x0, z1 - z0) / 2; };
    for (const [k, L] of t.map) sr.set(k, mid(L));
    for (const k of [...t.map.keys()].sort((a, b) => t.map.get(a).length - t.map.get(b).length)) {
      const L = t.map.get(k); if (L.length / 9 >= FEW) continue;
      let best = null, bd = Infinity; const m = sr.get(k);
      for (const [q, M] of t.map) { if (q === k) continue; const n = sr.get(q), d = Math.hypot(n[0] - m[0], n[1] - m[1]); if (d < bd && d < 2 * R && reach(L, M) <= R) { bd = d; best = q; } }
      if (!best) continue;
      const M = t.map.get(best); for (const v of L) M.push(v); sr.set(best, mid(M)); t.map.delete(k); (t.gone || (t.gone = new Set())).add(k);
    }
  }
  // the trees' shadow copies (M: each with its trees' mesh, by out.shadowLo's pairs) of neighbouring chunks of one kind in one mesh: a few faces a tree, but each chunk was a draw of its own.
  // A copy takes the shape of the first chunk's, narrowed or widened to its own kind
  function spaSenceDreves(out, root, M) {
    const FEWT = 90, R = 260, own = World.api.ownRnd;
    const zdruzi = (L) => {
      const P = L.filter(([m]) => M.has(m)), G = [], obl = (m) => Array.from(m.geometry.attributes.position.array), ista = (a, b) => a.length === b.length && a.every((v, k) => Math.abs(v - b[k]) < 0.05), wide = (g) => { const p = g.attributes.position; let r = 0; for (let k = 0; k < p.count; k++) r = Math.max(r, Math.hypot(p.getX(k), p.getZ(k))); return r; };
      for (const p of P.sort((a, b) => b[0].count - a[0].count)) {
        const m = p[0], r = m.geometry.boundingSphere.radius; let best = null, bd = Infinity;
        for (const g of G) { if (g.n + m.count > FEWT || !ista(g.o, obl(m))) continue; const d = Math.hypot(g.x - m.position.x, g.z - m.position.z), q = Math.max(g.r, d + r); if (q <= Math.max(R, g.r) && d < bd) { bd = d; best = g; } }
        if (best) { best.l.push(p); best.n += m.count; best.r = Math.max(best.r, bd + r); } else G.push({ o: obl(m), l: [p], n: m.count, x: m.position.x, z: m.position.z, r });
      }
      const m4 = new THREE.Matrix4(), t = new THREE.Matrix4(), s = new THREE.Matrix4();
      for (const g of G) {
        if (g.l.length < 2) continue;
        const [m0] = g.l[0], w0 = wide(m0.geometry), geo = own(() => new THREE.BufferGeometry()); geo.setAttribute('position', m0.geometry.attributes.position); geo.setIndex(m0.geometry.index);
        const sm = own(() => new THREE.InstancedMesh(geo, m0.material, g.n)), vbw = [], B = new THREE.Box3(); let k = 0;
        for (const [m, of] of g.l) {
          of.updateWorldMatrix(true, false); for (const b of of.userData.vb) { const q = b.clone().applyMatrix4(of.matrixWorld); vbw.push(q); B.union(q); }
          const w = wide(m.geometry) / w0; s.makeScale(w, 1, w); t.makeTranslation(m.position.x - m0.position.x, 0, m.position.z - m0.position.z);
          for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); sm.setMatrixAt(k++, m4.premultiply(t).multiply(s)); }
          root.remove(m); L.splice(L.findIndex(q => q[0] === m), 1);
        }
        geo.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); geo.boundingSphere.center.sub(m0.position);
        sm.position.copy(m0.position); sm.updateMatrix(); sm.matrixAutoUpdate = false; sm.frustumCulled = true; sm.castShadow = true; sm.receiveShadow = false; sm.visible = false; root.add(sm);
        const O = g.l.map(p => p[1]); for (const o of O) L.push([sm, o]);   // (each tree mesh keeps its copy, or js/render-senca.js would let it cast itself; the last entry decides)
        L.push([sm, { get visible() { return O.some(o => o.visible || o.userData.ov); }, userData: { vb: vbw, vbw } }]);
      }
    };
    SPA_ZDR.set(out, zdruzi); Object.defineProperty(out, 'shadowLo', SPA_SENCE);   // (World.finish hands the list out after this builder)
  }
  // the faces of a still mesh that turn their backs on every place a camera can be at (the road and 25 m to each side of it, up to 15 m over it): never drawn
  // anyway (one-sided), so they go. Only what casts no shadow
  function spaSkrite(m, T) {
    const g = m.geometry, A = g.attributes, P = A.position && A.position.array, NC = T.px.length; if (m.castShadow || m.material.side !== THREE.FrontSide || !P || A.position.itemSize !== 3 || A.position.isInterleavedBufferAttribute || g.groups.length) return 0;
    if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox, C = [], step = 3;
    for (let i = 0; i < NC; i += step) for (const q of [-25, 0, 25]) { const x = T.px[i] + T.nx[i] * q, z = T.pz[i] + T.nz[i] * q; if (Math.hypot(Math.max(bb.min.x - x, x - bb.max.x, 0), Math.max(bb.min.z - z, z - bb.max.z, 0)) < 800) C.push(x, T.hy[i] - 0.5, z, x, T.hy[i] + 15, z); }
    const ix = g.index ? g.index.array : null, cnt = ix ? ix.length : P.length / 3, keep = []; let last = 0;
    // (the places in lots of 32 with a box about each: a lot whose box lies all behind a face is passed over)
    const LOT = 96, lots = []; for (let o = 0; o < C.length; o += LOT) { const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], z = Math.min(C.length, o + LOT); for (let k = o; k < z; k++) { const c = (k - o) % 3; b[c] = Math.min(b[c], C[k]); b[c + 3] = Math.max(b[c + 3], C[k]); } lots.push([o, z, ...b]); }
    for (let k = 0; k < cnt; k += 3) {
      const a = (ix ? ix[k] : k) * 3, b = (ix ? ix[k + 1] : k + 1) * 3, c = (ix ? ix[k + 2] : k + 2) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, d = nx * P[a] + ny * P[a + 1] + nz * P[a + 2]; let on = false;
      if (C.length && nx * C[last] + ny * C[last + 1] + nz * C[last + 2] > d) on = true;   // (the place that saw the one before first)
      else for (const l of lots) { if (nx * l[nx > 0 ? 5 : 2] + ny * l[ny > 0 ? 6 : 3] + nz * l[nz > 0 ? 7 : 4] <= d) continue; for (let o = l[0]; o < l[1]; o += 3) if (nx * C[o] + ny * C[o + 1] + nz * C[o + 2] > d) { on = true; last = o; break; } if (on) break; }
      if (on) keep.push(k);
    }
    const gone = cnt - keep.length * 3; if (!gone) return 0;
    if (ix) { const I = new ix.constructor(keep.length * 3); keep.forEach((k, j) => { for (let e = 0; e < 3; e++) I[j * 3 + e] = ix[k + e]; }); g.setIndex(new THREE.BufferAttribute(I, 1)); return gone; }
    for (const n in A) { const q = A[n], w = q.itemSize * 3, arr = new q.array.constructor(keep.length * w); keep.forEach((k, j) => arr.set(q.array.subarray(k * q.itemSize, k * q.itemSize + w), j * w)); g.setAttribute(n, new THREE.BufferAttribute(arr, q.itemSize, q.normalized)); }
    return gone;
  }
  // a long still mesh in n pieces along its longer side, the same corners in all: what is out of the picture is not drawn
  function spaRazrezi(m, n) {
    const g = m.geometry, P = g.attributes.position, ix = g.index ? g.index.array : null, cnt = ix ? ix.length : P.count, at = (k) => ix ? ix[k] : k, B = new THREE.Box3().setFromBufferAttribute(P), x = B.max.x - B.min.x > B.max.z - B.min.z;
    const lo = x ? B.min.x : B.min.z, w = (x ? B.max.x : B.max.z) - lo, get = x ? (i) => P.getX(i) : (i) => P.getZ(i), L = Array.from({ length: n }, () => []);
    for (let k = 0; k < cnt; k += 3) { const a = at(k), b = at(k + 1), c = at(k + 2); L[Math.min(n - 1, Math.floor(((get(a) + get(b) + get(c)) / 3 - lo) / w * n))].push(a, b, c); }
    const v = new THREE.Vector3(), rnd = Math.random, novi = []; let s = 7; Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
    try {
      L.filter(I => I.length).forEach((I, j) => {
        const q = new THREE.BufferGeometry(), b = new THREE.Box3(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(I);
        for (const i of I) b.expandByPoint(v.fromBufferAttribute(P, i)); q.boundingBox = b; q.boundingSphere = b.getBoundingSphere(new THREE.Sphere());
        if (!j) { m.geometry = q; return; }
        const t = new THREE.Mesh(q, m.material); t.castShadow = m.castShadow; t.receiveShadow = m.receiveShadow; t.matrixAutoUpdate = false; m.parent.add(t); novi.push(t);
      });
    } finally { Math.random = rnd; }
    return novi;
  }
  /* ---- the edges of the car parks, the yards and the service roads (round 20). Laid as cells and ribbons they end in a cut as of a knife; a real one is overgrown:
     the grass comes in over it by a hand or three, in places trodden earth, dust on its last metre. No draw and no vertex more: the outer edges are found in the mesh
     itself (an edge of one triangle only, no other paving beyond it: vTlaku(x, z)), every corner gets its distance to the nearest one; spaRobMat's shader leaves the
     paving out there in a ragged line, and the ground itself is seen, which lies a hand below ---- */
  const TLAD = 2.5;   // (how far in the distance is known, m)
  function spaRobovi(m, vTlaku, mat = spaRobMat) {   // mat: gives the mesh's material its shader
    const g = m.geometry, p = g.attributes.position, K = new Map(), E = new Map(), V = [], id = new Int32Array(p.count), H = new Map(), C = 4; let n = 0;
    if (g.index) return 0;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), key = Math.round(x * 50) + ',' + Math.round(z * 50); let q = K.get(key); if (q === undefined) { K.set(key, q = V.length); V.push([x, z]); } id[k] = q; }
    for (let k = 0; k < p.count; k += 3) for (let e = 0; e < 3; e++) { const a = id[k + e], b = id[k + (e + 1) % 3]; if (a === b) continue; const key = Math.min(a, b) * 1048576 + Math.max(a, b), o = E.get(key); if (o) o.n++; else E.set(key, { a: V[a], b: V[b], n: 1 }); }
    for (const e of E.values()) {
      const [ax, az] = e.a, [bx, bz] = e.b, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (e.n > 1 || l < 0.03 || vTlaku((ax + bx) / 2 - dz / l * 0.25, (az + bz) / 2 + dx / l * 0.25)) continue; n++;
      for (let i = Math.floor((Math.min(ax, bx) - TLAD) / C); i <= (Math.max(ax, bx) + TLAD) / C; i++) for (let j = Math.floor((Math.min(az, bz) - TLAD) / C); j <= (Math.max(az, bz) + TLAD) / C; j++) { const k = i * 65536 + j, L = H.get(k); if (L) L.push(e); else H.set(k, [e]); }
    }
    if (!n) return 0;
    const d = V.map(([x, z]) => { let q = TLAD; for (const { a: [ax, az], b: [bx, bz] } of H.get(Math.floor(x / C) * 65536 + Math.floor(z / C)) || []) { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); q = Math.min(q, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return TLAD - q; });
    g.setAttribute('rob', new THREE.BufferAttribute(Float32Array.from(id, q => d[q]), 1)); mat(m.material);
    return n;
  }
  const SUM = `
      float rHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float rNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(rHash(i), rHash(i + vec2(1.0, 0.0)), u.x), mix(rHash(i + vec2(0.0, 1.0)), rHash(i + vec2(1.0, 1.0)), u.x), u.y); }`;
  function spaRobMat(mat) {
    if (mat.userData.spaRob) return; mat.userData.spaRob = true;
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float rob; varying vec3 vRob;').replace('#include <project_vertex>', '#include <project_vertex>\nvRob = vec3((modelMatrix * vec4(transformed, 1.0)).xz, rob);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRob;${SUM}`).replace('#include <color_fragment>', `#include <color_fragment>
      if (vRob.z > 0.0) {
        float e = ${TLAD.toFixed(1)} - vRob.z, bl = 1.0 - smoothstep(30.0, 90.0, 1.0 / gl_FragCoord.w);   // (e: metres in from the laid edge)
        float a1 = rNoise(vRob.xy * 0.42 + 2.3), a2 = rNoise(vRob.xy * 1.7 + 9.1), a3 = mix(0.5, rNoise(vRob.xy * 8.3 + 4.7), bl), a4 = smoothstep(0.45, 0.75, rNoise(vRob.xy * 0.19 + 31.7));
        float r = e - 0.08 - a1 * a1 * (0.25 + 0.65 * a2) - 0.2 * (a2 - 0.4) - 0.32 * (a3 - 0.5);   // (what the grass has left of it)
        if (r < 0.0) discard;
        vec3 ze = vec3(0.34, 0.325, 0.275) * (0.66 + 0.36 * a3 + 0.2 * a1);
        float wz = 0.07 + 0.75 * a4 * a2;
        diffuseColor.rgb = mix(diffuseColor.rgb, ze, max((1.0 - smoothstep(0.5 * wz, wz, r)) * 0.9, (1.0 - smoothstep(0.0, 1.5, r)) * (0.15 + 0.5 * a2 * a1)));
      }`);
    };
    mat.customProgramCacheKey = () => 'spaRobovi';
  }
  /* ---- the unpaved ways, the gravel yards and the trodden strips round the houses (round 21). The makadam road's picture, stones a hand wide in brown and white over
     6 m, looked from the car like a strip of bark with a cut edge. In its place the fine crushed stone of spaPesekTex, trodden in: on a way for vehicles two paler, smoother
     ruts, on a footpath one trodden line; weeds come in from the edges and between the ruts (left out of the paving, as in spaRobMat: the ground under it is seen).
     osi: the ways' centre lines { w: half width, p: [x, z, ...], b: the box round it }; every corner gets its distance to the nearest one (to the left and right of it
     with its own sign, so that the middle is not lost between two corners). The half width on a way decides the kind: from 1.4 m up it is for vehicles ---- */
  function spaPoti(m, osi, mat, vTlaku) {
    const p = m.geometry.attributes.position, A = new Float32Array(p.count * 2);
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), z = p.getZ(k); let q = 9, w = 0;
      for (const o of osi) if (x > o.b[0] && x < o.b[1] && z > o.b[2] && z < o.b[3]) for (let e = 0; e + 3 < o.p.length; e += 2) {
        const ax = o.p[e], az = o.p[e + 1], dx = o.p[e + 2] - ax, dz = o.p[e + 3] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        if (d < Math.abs(q) && d < o.w + 0.35) { q = (x - ax) * dz < (z - az) * dx ? -d : d; w = o.w; }
      }
      A[k * 2] = q; A[k * 2 + 1] = w;
    }
    m.geometry.setAttribute('os', new THREE.BufferAttribute(A, 2)); m.material = mat; if (vTlaku) spaRobovi(m, vTlaku, () => {});
  }
  function spaPotiMat(map, few) {   // few: NIZKA, no weeds (the edges are not looked for)
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true }); mat.userData.vzm = mat.userData.prehod = true;   // (js/vzmetenje.js and js/world-prehod.js: no relief and no soil painted over it)
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float rob; attribute vec2 os; varying vec3 vRob; varying vec2 vOs;').replace('#include <project_vertex>', '#include <project_vertex>\nvRob = vec3((modelMatrix * vec4(transformed, 1.0)).xz, rob); vOs = os;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRob; varying vec2 vOs;${SUM}`).replace('#include <map_fragment>', `
      { float d = abs(vOs.x), voz = smoothstep(1.2, 1.45, vOs.y), pes = smoothstep(0.5, 0.8, vOs.y) * (1.0 - voz), a1 = rNoise(vRob.xy * 0.42 + 2.3), a2 = rNoise(vRob.xy * 1.7 + 9.1);
        float kol = voz * (1.0 - smoothstep(0.14, 0.42, abs(d - 0.76 - 0.12 * (a1 - 0.5)))) + pes * (1.0 - smoothstep(0.2, 0.75, d));   // (the ruts; a footpath's trodden middle)
        vec3 pa = texture2D(map, vRob.xy / vec2(2.5, 5.0)).rgb, pb = texture2D(map, mat2(0.82, 0.57, -0.57, 0.82) * vRob.xy / vec2(3.1, 6.2)).rgb, c = mix(pa, pb, smoothstep(0.3, 0.7, rNoise(vRob.xy * 0.9 + 5.0)));
        ${few ? '' : `float bl = 1.0 - smoothstep(40.0, 110.0, 1.0 / gl_FragCoord.w), a3 = mix(0.5, 0.62 * rNoise(vRob.xy * 3.4 + 4.7) + 0.38 * rNoise(vRob.xy * 8.0 + 1.9), bl), e = ${TLAD.toFixed(1)} - vRob.z;
        float r = e - 0.2 - a1 * a1 * 0.4 - 1.25 * (a3 - 0.5), s = voz * (1.0 - smoothstep(0.0, 0.66, d)) * (0.45 + 0.75 * a1) + 1.5 * (a3 - 0.5), zel = max(1.0 - smoothstep(0.0, 0.7, r), smoothstep(0.0, 0.5, s));   // (what the grass has left at the edge; the weeds in the middle)
        if (r < 0.0 || s > 0.5) discard;
        c = mix(c, c * vec3(0.84, 0.9, 0.72), zel * (0.35 + 0.65 * a2));`}
        c = mix(c, vec3(dot(c, vec3(0.333))) * 0.35 + 0.37, 0.5 * kol) * (0.9 + 0.13 * kol) * (1.0 + (a1 - 0.5) * 0.12 + (a2 - 0.5) * 0.1);
        diffuseColor.rgb *= c * vec3(1.04, 0.985, 0.875); }`);
    };
    mat.customProgramCacheKey = () => 'spaPoti' + (few ? 1 : 0); return mat;
  }
  // small still meshes of one material, near one another, in one mesh (those with a shadow more: each is two draws). Not the road (cesta), what is moved, named, marked or kept by out, and nothing see-through
  // (drawn in its order). to: only the first so many of the group's
  function spaZdruzi(group, out, cesta, to, meje) {
    const { VMAX = 4500, VS = 7500, RMAX = 170, FEWV = 1800, RFEW = 300, START } = meje || {}, kept = new Set(Object.values(out)), G = new Map(), nal = THREE.Object3D.prototype.onBeforeRender, I = new THREE.Matrix4();
    for (const m of group.children.slice(0, to)) {
      if (!m.isMesh || m.isInstancedMesh || !m.visible || kept.has(m) || Array.isArray(m.material) || m.children.length || !(START && START.spoj.has(m)) && (m.name || m.material.transparent || m.renderOrder) || Object.keys(m.userData).length || m.onBeforeRender !== nal || m.customDepthMaterial) continue;
      m.updateMatrix(); const g = m.geometry, p = g.attributes.position; if (!m.matrix.equals(I) || !p || g.groups.length || g.drawRange.count !== Infinity || Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute)) continue;
      const n = g.index ? g.index.count : p.count; if (n > (START && START.containsBox(g.boundingBox || (g.computeBoundingBox(), g.boundingBox)) ? START.VMAX : m.castShadow ? VS : VMAX) || p.count > 3 * n || !START && m.material === cesta && n === 4608) continue;   // (4608: a whole piece of the road)
      const key = m.material.uuid + m.name + m.renderOrder + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0) + !!g.index + Object.keys(g.attributes).sort().map(a => a + g.attributes[a].itemSize + g.attributes[a].array.constructor.name + g.attributes[a].normalized).join();
      if (!g.boundingBox) g.computeBoundingBox();
      if (!G.has(key)) G.set(key, []); G.get(key).push({ max: m.castShadow ? VS : VMAX, l: [m], n, b: g.boundingBox.clone(), r: g.boundingBox.getSize(new THREE.Vector3()).length() / 2 });
    }
    const v = new THREE.Vector3(), rnd = Math.random; let s = 1, fewer = 0;
    for (const L of G.values()) {
      for (;;) {   // (the pair with the smallest box first)
        let bi = -1, bj = -1, br = RFEW;
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const u = L[i].b.clone().union(L[j].b), r = u.getSize(v).length() / 2, st = START && START.containsBox(u) && r < START.R * Math.max(L[i].r, L[j].r) && r < START.RMAX; if (L[i].n + L[j].n > (st ? START.VMAX : L[i].max)) continue; if (r < br && (st || r < RMAX || L[i].n + L[j].n < FEWV)) { br = r; bi = i; bj = j; } }
        if (bi < 0) break;
        const [q] = L.splice(bj, 1); L[bi].l.push(...q.l); L[bi].n += q.n; L[bi].b.union(q.b); L[bi].r = L[bi].b.getSize(v).length() / 2;
      }
      for (const { l } of L) {
        if (l.length < 2) continue;
        Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;   // (their names from numbers of their own: the seeded race draws what it drew)
        try {
          const g = new THREE.BufferGeometry(), g0 = l[0].geometry, nv = l.reduce((a, m) => a + m.geometry.attributes.position.count, 0);
          for (const a in g0.attributes) { const A = g0.attributes[a], arr = new A.array.constructor(nv * A.itemSize); let o = 0; for (const m of l) { const q = m.geometry.attributes[a]; arr.set(q.array.subarray(0, q.count * q.itemSize), o); o += q.count * q.itemSize; } g.setAttribute(a, new THREE.BufferAttribute(arr, A.itemSize, A.normalized)); }
          if (g0.index) { const ix = new (nv > 65535 ? Uint32Array : Uint16Array)(l.reduce((a, m) => a + m.geometry.index.count, 0)); let o = 0, b = 0; for (const m of l) { const q = m.geometry.index; for (let k = 0; k < q.count; k++) ix[o++] = q.array[k] + b; b += m.geometry.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(ix, 1)); }
          g.computeBoundingSphere(); const m = new THREE.Mesh(g, l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; m.matrixAutoUpdate = false; m.name = l[0].name; m.renderOrder = l[0].renderOrder;
          group.children[group.children.indexOf(l[0])] = m; m.parent = group; l[0].parent = null;   // (in the place of the first one: the order of drawing stays)
          for (const q of l.slice(1)) { group.remove(q); } for (const q of l) q.geometry.dispose(); fewer += l.length - 1;
        } finally { Math.random = rnd; }
      }
    }
    return fewer;
  }
  const SONCE = 0.1, SPOJ = { VMAX: 9000, VS: 7500, RMAX: 170, FEWV: 1800, RFEW: 300 };   // (SONCE: under the tangent of the lowest sun: 0.15, a wet evening)
  // the shadows of all that stands still (L: [mesh, its place]) in a few meshes of places alone, drawn only into the shadow map (world.shadowLo): one for each piece of
  // ground of up to KOS corners. A one-sided face that looks up is lit from any sun, and three.js casts from the faces turned away from it: such a face casts nothing and stays out
  function spaSence(root, lo, L, mat, of) {
    const KOS = 14000, two = mat.side === THREE.DoubleSide, M4 = new THREE.Matrix4(); let max = 0, nq = 0;
    for (const m of L) { const g = m.geometry; max += (g.index ? g.index.count : g.attributes.position.count) * (m.isInstancedMesh ? m.count : 1); }
    const Q = new Float32Array(max * 3), v = new THREE.Vector3();
    for (const m of L) for (let t = m.isInstancedMesh ? m.count - 1 : 0; t >= 0; t--) { const g = m.geometry, p = g.attributes.position, ix = g.index && g.index.array, N = ix ? ix.length : p.count; if (m.isInstancedMesh) { m.getMatrixAt(t, M4); M4.premultiply(m.matrixWorld); } else M4.copy(m.matrixWorld);
      const V = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) v.fromBufferAttribute(p, k).applyMatrix4(M4).toArray(V, k * 3);
      for (let k = 0; k + 2 < N; k += 3) { const a = (ix ? ix[k] : k) * 3, b = (ix ? ix[k + 1] : k + 1) * 3, c = (ix ? ix[k + 2] : k + 2) * 3;
        if (!two) { const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], wx = V[c] - V[a], wy = V[c + 1] - V[a + 1], wz = V[c + 2] - V[a + 2], ny = uz * wx - ux * wz; if (ny > 0 && ny * SONCE > Math.hypot(uy * wz - uz * wy, ux * wy - uy * wx)) continue; }
        for (let e = 0; e < 3; e++) { Q[nq + e] = V[a + e]; Q[nq + 3 + e] = V[b + e]; Q[nq + 6 + e] = V[c + e]; } nq += 9; } }
    const kos = (q) => { if (!q.length) return; const lim = [Infinity, -Infinity, Infinity, -Infinity]; for (const t of q) { const x = Q[t], z = Q[t + 2]; if (x < lim[0]) lim[0] = x; if (x > lim[1]) lim[1] = x; if (z < lim[2]) lim[2] = z; if (z > lim[3]) lim[3] = z; }
      const dx = lim[1] - lim[0], dz = lim[3] - lim[2], w = Math.max(dx, dz);
      if (w > 60 && q.length * 3 > KOS || w > 260) { const o = dx > dz ? 0 : 2, mid = w > 260 ? (lim[o] + lim[o + 1]) / 2 : q.map(t => Q[t + o]).sort()[q.length >> 1], A = q.filter(t => Q[t + o] < mid), B = q.filter(t => Q[t + o] >= mid); if (A.length && B.length) { kos(A); kos(B); return; } }
      const P = new Float32Array(q.length * 9); q.forEach((t, k) => P.set(Q.subarray(t, t + 9), k * 9));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.computeBoundingBox(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = 'senca'; m.castShadow = true; m.visible = false; m.matrixAutoUpdate = false; root.add(m); lo.push([m, of]); };
    kos(Float64Array.from({ length: nq / 9 }, (_, k) => k * 9));
  }

  /* the finished world (World.build is done: the people, the yard and the steps of the stands are in), SREDNJA and VISOKA, for the crowded start: 22 cars leave the
     world few draws. The same picture from fewer pieces:
     - the shadows of what stands still in a few meshes of their own (spaSence), so that a thing is one draw and not two
     - equal materials made one, and what is then alike and near in one mesh (spaZdruzi), without the faces nobody can see (spaSkrite)
     - the people in the stands cast the shadow of a plain body each */
  function spaKonec(w, track, tex) {
    const nal = THREE.Object3D.prototype.onBeforeRender, root = w.root, lo = w.shadowLo || (w.shadowLo = []), skip = new Set(), W = w.peopleW; root.updateMatrixWorld(true);
    for (const c of w.cull || []) skip.add(c.m); for (const [a, b] of lo) { skip.add(a); skip.add(b); }
    const M = new Map(), refs = new Set(Object.values(w).filter(m => m && m.isMaterial)), D = new THREE.MeshLambertMaterial(), bare = ['uuid', 'id', 'name', 'version', 'userData', 'type'];
    // (js/world.js and js/world-dez.js have dressed each material in the same shaders by now, the clouds' shade and the rain's: alike if the names of the shaders and all the marks are)
    const own = D.customProgramCacheKey(), znan = (m) => m.customProgramCacheKey().split('|').every(q => q === own || ['cloud', 'asph', 'cqp', 'dez', 'vzm'].includes(q)), pov = (q, v) => v && v.isColor ? v.toArray().join() : v && v.uuid ? v.uuid : v;
    const key = (m) => m.customProgramCacheKey() + Object.keys(m).filter(q => !bare.includes(q) && q[0] !== '_' && typeof m[q] !== 'function').sort().map(q => q + JSON.stringify(pov(q, m[q]), pov)).join('|') + JSON.stringify(m.userData, pov);
    const plain = (m) => m.isMeshLambertMaterial && !m.transparent && !m.userData.robnik && znan(m);
    const one = (m) => { if (!plain(m)) return m; const k = key(m), o = M.get(k); if (!o || refs.has(m)) { M.set(k, m); return m; } return o; };
    for (const m of refs) one(m);
    const still = (m) => m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && !skip.has(m) && !m.customDepthMaterial && !Array.isArray(m.material) && m.onBeforeRender === nal && !m.material.transparent && !(m.material.alphaTest > 0) && m.geometry.drawRange.count === Infinity && !m.geometry.groups.length && !Object.values(m.geometry.attributes).some(a => a.isInterleavedBufferAttribute) && m.matrixWorld.determinant() > 0;
    const L = [], P = [], walk = (o, l) => { if (!o.visible) return; if (o !== root && o.name === 'people' && o.isGroup) l = P; if (still(o) && o.name !== 'people') l.push(o); for (const c of o.children) walk(c, l); }; walk(root, L);
    for (const m of L) if (!m.name) m.material = one(m.material);
    // the people sitting in the stands: legs, a body and a head, each a box, cast for them
    const B = [], box = (b) => { const [x, y, z] = b.min.toArray(), [X, Y, Z] = b.max.toArray(), q = (a, b, c, d) => B.push(...a, ...b, ...c, ...a, ...c, ...d); q([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]); q([X, y, z], [x, y, z], [x, Y, z], [X, Y, z]); q([X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z]); q([x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]); q([x, y, z], [X, y, z], [X, y, Z], [x, y, Z]); };
    for (const S of W ? W.scenes : []) { if (!S.stand) continue; const from = B.length, v = new THREE.Vector3(); let ok = true;
      for (const p of S.people) { const V = []; for (const q of p.P.parts) for (let k = 0; k < q.P.length; k += 3) V.push(v.fromArray(S.pos, q.o + k).clone()); const all = new THREE.Box3().setFromPoints(V), h = all.max.y - all.min.y; if (!(h > 0.3 && h < 3)) { ok = false; break; }
        for (const [a, b] of [[0, 0.42], [0.42, 0.78], [0.78, 1]]) { const c = new THREE.Box3().setFromPoints(V.filter(u => u.y >= all.min.y + a * h - 0.01 && u.y <= all.min.y + b * h + 0.01)); if (!c.isEmpty()) box(c); } }
      if (ok) S.ppl.castShadow = false; else B.length = from; }
    if (B.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B), 3)); const m = new THREE.Mesh(g, P.length ? P[0].material : w.matV); m.castShadow = true; P.push(m); }
    const side = (m) => { const s = m.material.shadowSide != null ? m.material.shadowSide : m.material.side; return s === THREE.DoubleSide ? THREE.DoubleSide : m.material.side === THREE.FrontSide && m.material.shadowSide == null ? THREE.FrontSide : -1; };
    const i0 = T.idx(T.startS + 130), S0 = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(T.px[i0], T.hy[i0], T.pz[i0]), new THREE.Vector3(480, 400, 480)); S0.VMAX = 36000; S0.RMAX = 230; S0.R = 2;
    const at = { visible: true, userData: {} }, lj = { get visible() { return !W || W.root.visible; }, userData: {} };
    for (const [l, of] of [[L, at], [P, lj]]) for (const sd of [THREE.FrontSide, THREE.DoubleSide]) {
      const C = l.filter(m => m.castShadow && side(m) === sd); if (l === L && sd === THREE.FrontSide) for (const m of w.stebri || []) if (m.castShadow && side(m) === sd && !m.customDepthMaterial) C.push(m); if (!C.length) continue;
      const mat = (C.find(m => m.material === w.matV && m.parent) || C.reduce((a, b) => b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a)).material; spaSence(root, lo, C, mat, of); for (const m of C) m.castShadow = false; }
    // the pieces of the groups (nothing named, nothing marked) into the world itself, where they can join; and round the start, all of it in view from the grid, into larger ones
    for (const m of L) if (!m.name && !m.userData.noVz && m.geometry.attributes.position.count > 300 && m.matrixWorld.equals(root.matrixWorld)) { const gone = spaSkrite(m, T); if (gone && m.material.userData.stavbe && w.stats.stavbe) w.stats.stavbe.vertices -= gone; }   // (the houses' count stays what is in the world)
    // (what is strewn along the whole lap in one mesh, the edge lines and the numbers: cut in squares of 256 m, that join what lies there)
    for (const m of L) { const g = m.geometry; if (m.name || m.parent !== root || g.index || Object.keys(m.userData).length) continue; g.computeBoundingBox(); if (g.boundingBox.getSize(new THREE.Vector3()).length() < (g.attributes.position.count < 3000 ? 400 : 900)) continue;
      const p = g.attributes.position, K = new Map(); for (let k = 0; k < p.count; k += 3) { const q = Math.floor(p.getX(k) / 256) + ',' + Math.floor(p.getZ(k) / 256); if (!K.has(q)) K.set(q, []); K.get(q).push(k, k + 1, k + 2); }
      for (const I of K.values()) { const q = new THREE.BufferGeometry(); for (const a in g.attributes) { const A = g.attributes[a], z = A.itemSize, arr = new A.array.constructor(I.length * z); I.forEach((k, o) => { for (let c = 0; c < z; c++) arr[o * z + c] = A.array[k * z + c]; }); q.setAttribute(a, new THREE.BufferAttribute(arr, z, A.normalized)); }
        q.computeBoundingSphere(); const t = new THREE.Mesh(q, m.material); t.castShadow = m.castShadow; t.receiveShadow = m.receiveShadow; t.matrixAutoUpdate = false; root.add(t); } root.remove(m); g.dispose(); }
    for (const m of L) if (!m.name && m.parent && m.parent !== root && !m.children.length && !Object.keys(m.userData).length && m.matrixWorld.equals(root.matrixWorld) && S0.containsBox(new THREE.Box3().setFromObject(m))) root.add(m);
    // (there the see-through small ones too: the fences' wire and the soft dark at the foot of things)
    S0.spoj = new Set(root.children.filter(m => m.isMesh && m.material.transparent && (!m.name || m.name === 'ao') && S0.containsBox(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position))));
    spaZdruzi(root, w, w.asphaltMat, undefined, Object.assign({ START: S0 }, SPOJ));
    // (up the hill at Les Combes the whole lot is still together, with all its lights at night, and the view reaches down two straights: what little pieces lie there join over a wider
    // reach, and so do the plants and patches along the edge, World.ext.spaRob: each pass laid meshes of its own over the same ground. Only there: elsewhere it would only add corners)
    const i1 = T.idx(2450), LC = new THREE.Vector3(T.px[i1], 0, T.pz[i1]), g1 = new THREE.Group(), g2 = new THREE.Group(), c1 = new THREE.Vector3(), blizu = [], rob = [];
    root.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible || skip.has(m) || m.castShadow || m.renderOrder || m.children.length || Array.isArray(m.material) || m.material.transparent || !m.matrixWorld.equals(root.matrixWorld)) return;
      const r = m.name === 'rob' && Object.keys(m.userData).sort().join() === 'lj,rob'; if (!r && (m.name || m.parent !== root || m.material === w.asphaltMat || Object.keys(m.userData).length || Object.values(w).includes(m))) return;
      const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.getCenter(c1).setY(0).distanceTo(LC) < 400) (r ? rob : blizu).push(m); });
    for (const m of rob) { m.name = ''; m.userData = {}; g1.add(m); } for (const m of blizu) g2.add(m);
    spaZdruzi(g1, w, null, undefined, { VMAX: 27000, VS: 0, RMAX: 215, FEWV: 0, RFEW: 215 }); spaZdruzi(g2, w, null, undefined, { VMAX: 9000, VS: 0, RMAX: 170, FEWV: 6000, RFEW: 480 });
    for (const m of g1.children) { m.name = 'rob'; m.userData.rob = m.userData.lj = true; } for (const m of g2.children.slice()) root.add(m); if (g1.children.length) root.add(g1);
    // (the road's and the paint's meshes counted again: spaZdruzi has joined some)
    if (w.cesta) { let a = 0, b = 0; root.traverse(o => { const k = o.isMesh && o.material && o.material.userData && o.material.userData.cesta; if (k === 'asfalt') a++; else if (k === 'barva') b++; }); w.cesta.asfalt = a; w.cesta.barva = b; }
    spaPogled(w);
  }
  // of a large still mesh only the run of its faces that reaches into the view is drawn, in the shadow map the run whose shadow can be seen: the same
  // picture with fewer corners, no draw more (as js/world-batangas.js btPogled). RUN: corners in one box; ROB: metres to spare (the wind, the wheels' ruts)
  const RUN = 300, ROB = 2;
  // (its faces along its longer side, so that a run is one end of it. Without a picture's change only where nothing is see-through)
  function spaUredi(m) {
    const g = m.geometry, A = g.attributes, P = A.position, I = g.index && g.index.array, n = I ? I.length : P.count, at = (k) => I ? I[k] : k; g.computeBoundingBox();
    const b = g.boundingBox, get = b.max.x - b.min.x > b.max.z - b.min.z ? (i) => P.getX(i) : (i) => P.getZ(i), K = new Float32Array(n / 3); for (let t = 0; t < K.length; t++) K[t] = get(at(t * 3)) + get(at(t * 3 + 1)) + get(at(t * 3 + 2));
    const O = Array.from(K, (_, t) => t).sort((a, c) => K[a] - K[c] || a - c), put = (arr, z) => { const r = new arr.constructor(arr.length); O.forEach((t, j) => { for (let c = 0; c < 3 * z; c++) r[j * 3 * z + c] = arr[t * 3 * z + c]; }); return r; };
    if (I) g.setIndex(new THREE.BufferAttribute(put(I, 1), 1)); else for (const a in A) g.setAttribute(a, new THREE.BufferAttribute(put(A[a].array, A[a].itemSize), A[a].itemSize, A[a].normalized));
  }
  function spaPogled(w) {
    const root = w.root, nal = THREE.Object3D.prototype.onBeforeRender, F = new THREE.Frustum(), S = new THREE.Frustum(), M = new THREE.Matrix4(), d = new THREE.Vector3(), pl = [], num = new Map(); let R = null, sun = null;
    for (const m of root.children) if (m.isMesh) num.set(m.geometry, (num.get(m.geometry) || 0) + 1);
    for (const m of root.children) { if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || m.material.transparent || m.onBeforeRender !== nal || num.get(m.geometry) > 1) continue; const g = m.geometry, A = Object.values(g.attributes), n = g.index ? g.index.count : g.attributes.position.count;
      if (n < 3 * RUN || n % 3 || g.groups.length || g.drawRange.count !== Infinity || A.some(a => a.isInterleavedBufferAttribute || a.usage !== THREE.StaticDrawUsage) || !g.index && (m.name && m.name !== 'senca' || Object.keys(m.userData).length)) continue; spaUredi(m); }
    const vse = (q) => { q.g.setDrawRange(0, Infinity); q.st = q.s0 = 0; q.len = q.s1 = Infinity; };
    function vzemi() {   // (at the first picture: what the world's list of still meshes holds, js/render.js stillList)
      R = []; const v = new THREE.Vector3(), use = new Map(); for (const s of w.still) use.set(s.g, (use.get(s.g) || 0) + 1);
      for (const s of w.still) { const m = s.m, g = s.g, I = g.index && g.index.array, n = I ? I.length : s.a.count; if (n < 3 * RUN || use.get(g) > 1 || m.onBeforeRender !== nal || Array.isArray(m.material) || g.groups.length || g.drawRange.count !== Infinity || g.drawRange.start || s.a.usage !== THREE.StaticDrawUsage) continue;
        const B = []; for (let t = 0; t < n; t += RUN) { const b = new THREE.Box3(); for (let i = t; i < Math.min(n, t + RUN); i++) b.expandByPoint(v.fromBufferAttribute(s.a, I ? I[i] : i)); B.push(b.expandByScalar(ROB)); }
        const q = { m, g, a: s.a, v: s.v, all: s.b, B, n, st: 0, len: Infinity, s0: 0, s1: Infinity }; R.push(q);
        m.onBeforeRender = () => { if (m.geometry === g) g.setDrawRange(q.st, q.len); }; m.onAfterRender = () => { if (m.castShadow) g.setDrawRange(q.s0, q.s1); }; }
    }
    const kos = (q, vidi) => { const B = q.B; let i = 0, j = B.length - 1; if (!vidi(q.all)) return [0, 0]; while (i <= j && !vidi(B[i])) i++; if (i > j) return [0, 0]; while (!vidi(B[j])) j--; return [i * RUN, Math.min(q.n, (j + 1) * RUN) - i * RUN]; };
    const mimo = (b, p) => { const n = p.normal; return n.x * (n.x > 0 ? b.max.x : b.min.x) + n.y * (n.y > 0 ? b.max.y : b.min.y) + n.z * (n.z > 0 ? b.max.z : b.min.z) + p.constant < 0; };
    const vF = (b) => F.intersectsBox(b), vS = (b) => { if (!S.intersectsBox(b)) return false; for (const p of pl) if (mimo(b, p)) return false; return true; };
    const h = new THREE.Object3D(); h.name = 'spa pogled'; h.isLOD = true; h.levels = []; h.autoUpdate = true; h.matrixAutoUpdate = false;   // (three.js asks an LOD before what comes after it in the root: it is the root's first)
    h.update = (cam) => {
      if (!w.still) return; if (!R) vzemi();
      if (!sun) { let o = root; while (o.parent) o = o.parent; o.traverse(l => { if (l.isDirectionalLight && l.shadow && !sun && l.castShadow) sun = l; }); }
      F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); pl.length = 0; const sh = !!(sun && sun.castShadow);
      if (sh) { sun.shadow.updateMatrices(sun); S.setFromProjectionMatrix(M.multiplyMatrices(sun.shadow.camera.projectionMatrix, sun.shadow.camera.matrixWorldInverse)); d.subVectors(sun.target.position, sun.position); for (const p of F.planes) if (p.normal.dot(d) <= 0) pl.push(p); }
      for (const q of R) { const m = q.m; if (m.geometry !== q.g || q.g.attributes.position !== q.a || q.a.version !== q.v) { vse(q); continue; }
        [q.st, q.len] = kos(q, vF); if (m.castShadow) { [q.s0, q.s1] = sh ? kos(q, vS) : [0, 0]; q.g.setDrawRange(q.s0, q.s1); } }
    };
    root.add(h); root.children.unshift(root.children.pop());
  }
  function buildSpa(scene, tex, opts) {
    const R = rng(9120), N = T.N, w = T.w, ds = T.ds, dens = opts.density || 1, sStart = T.startS, def = T.def, L = T.len;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    let pesT = null; const pesekT = () => pesT || (pesT = ownTex(spaPesekTex()));   // (the crushed stone: the gravel beds and the unpaved ways)
    const dS = (s) => { let d = s - sStart; d = ((d % L) + L) % L; return d; };   // metres after the start line along the lap
    const sAt = (d) => ((sStart + d) % L + L) % L;
    const nameD = (n) => { const f = T.names.find(q => q.n === n); return f ? f.d : null; };
    const side2 = (side) => (side > 0 ? 1 : 0);
    nrPrep();
    const P = API.NR, G = P.G;
    // the ground right of the pit straight paved at the road's own height from the rail out behind the garages (the cars in the lane run at the
    // road's height; lane centre + 3.5 lane + 9 apron + 7.2 garages + 2.3), easing into the landscape beyond; the same behind the walls the track
    // sets itself (def.walls: the support pit lane and its garages, out to 30 m from the centre line). (nrH calls it right after its nrNear: NRN
    // holds the nearest sample, the lateral offset and the road's height there). First of all the real ground right behind the barriers
    // (popis #1627: the shared blend reached the land's height only 60 m out, so the banks stood 4-12 m too low and the ground falling away
    // 3-7 m too high at 32 m from the axis; Relief de la Wallonie, MNT 2021-2022): up from 1.5 m behind the barrier, down from 3 m (the verge
    // keeps its footing), the land's own height from about 12-16 m on; the made-up relief comes in only farther out
    { const PP = def.pit, WL = def.walls || [], PJ = PP ? T.pitJ() : null;
      P.pad = (x, z, h) => { const i = NRN.i; if (i < 0) return h;
        const dd = NRN.dd; if (dd > 1.5) { const e = nrDem(x, z), hr = lerp(NRN.hn, NRN.h, sstep(0, 6, dd)) - 0.3, l = e + (nrFar(x, z) - e) * sstep(12, 60, dd);
          h = lerp(hr, l, l > hr ? sstep(1.5, 12, dd) : sstep(3, 16, dd)); if (dd < 8) h = Math.min(h, NRN.hn - 0.3 + 0.12 * dd * dd); }
        else { const sg = NRN.lat > 0 ? 1 : -1, bar = sg > 0 ? T.br[i] : T.bl[i], a = Math.max(0, bar - NRN.lat * sg); let D = 0;   // (under the run-offs and the verge: lower where a bank rises outside, so the 8 m triangles across the barrier never show through them)
          if (a > 0.5 && a < 11) for (let b = 3; b < 11.4 - a + 2; b += 2) { const q = sg * (bar + b), H = Math.min(nrDem(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - NRN.hn, 0.12 * b * b - 0.3); if (H > 0) D = Math.max(D, H * a / b); }
          let dw = i * ds - sStart; dw = ((dw % L) + L) % L; if (dw > L / 2) dw -= L;
          for (const q of WL) if (dw > q[0] - 30 && dw < q[1] + 50 && NRN.lat * q[2] > -2.5) D = 0;   // (on the wall's side, and 2.5 m past the axis for the cells that reach across it; not by the walls the track sets itself: the ground behind them is levelled at the road's height below, the paved lane lies on it)
          h -= Math.min(D, 4); }
        const lat = NRN.lat, hn = NRN.hn; let d = i * ds - sStart; d = ((d % L) + L) % L; if (d > L / 2) d -= L;
        if (PJ && lat > 0 && d >= PJ.a - 12 && d <= PJ.b + 12) { const p = T.pitAt(i * ds), reach = (p ? p.o : w + 3.6) + 22;   // (PJ: with the deceleration and acceleration lanes)
          return lat < reach ? hn - 0.06 : lat < reach + 14 ? lerp(hn - 0.06, h, sstep(reach, reach + 14, lat)) : h; }
        for (const [a, b, sd] of WL) { if (lat * sd <= 0) continue;
          const f = Math.min(sstep(a - 30, a - 10, d), sstep(b + 50, b + 30, d)) * (1 - sstep(30, 44, lat * sd));
          if (f > 0) return lerp(h, hn - 0.06, f); }
        return h; }; }
    // the forestry compartments (the nearest point of a jittered 84 m grid): 0 mature spruce, 1 young spruce, 2 felled (bracken and heather, a few
    // birches and saplings), 3 beech; the spruce planted in rows, their direction and spacing the compartment's own (hashed: no draws from R)
    const CS = 84, CPS = new Map();
    const comp = (x, z) => {
      const ci = Math.floor(x / CS), cj = Math.floor(z / CS); let best = 1e18, bi = 0, bj = 0;
      for (let b = cj - 1; b <= cj + 1; b++) for (let a = ci - 1; a <= ci + 1; a++) { const px = (a + 0.15 + 0.7 * crH(a, b, 71)) * CS, pz = (b + 0.15 + 0.7 * crH(a, b, 72)) * CS, e = (x - px) * (x - px) + (z - pz) * (z - pz); if (e < best) { best = e; bi = a; bj = b; } }
      const id = bi * 65536 + bj; let c = CPS.get(id);
      if (!c) { const h = crH(bi, bj, 73), an = crH(bi, bj, 74) * Math.PI, kind = h < 0.6 ? 0 : h < 0.75 ? 1 : h < 0.83 ? 2 : 3;
        c = { id, kind, ca: Math.cos(an), sa: Math.sin(an), s: kind === 1 ? 3.2 : 4.3 + crH(bi, bj, 75) * 0.7, h: kind === 1 ? 4 + crH(bi, bj, 76) * 6 : 21 + crH(bi, bj, 76) * 9, tint: 0.86 + crH(bi, bj, 77) * 0.24 };
        CPS.set(id, c); }
      return c;
    };
    // the ground's colours (multiplying the pasture map): grazed meadows in fresher and darker patches, a few hay fields, the reddish brown needle
    // floor under the spruce (the trees' canopy, G.cov; beyond 250 m the land cover alone), dry bracken and heather on the felled compartments,
    // scrub, lawns and car parks by the village, earth and slate on the steep banks, mown grass right behind the barriers
    const SUHO = [[0.45, 0.43, 0.178], [0.31, 0.36, 0.15], [0.33, 0.275, 0.14], [0.375, 0.325, 0.215]];   // straw, olive, heather, earth: after the slopes at 1668, 3016 and 3668 m in September (docs/proge/spa.md, 19. krog)
    const KOSENO = [[4380, -22, 30], [4430, -24, 32], [4480, -24, 32], [4530, -24, 32], [4580, -24, 32], [4630, -22, 30], [6490, 23, 30], [6530, 24, 32], [6570, 24, 32], [6610, 23, 30]].map(([m, o, r]) => { const i = T.idx(T.startS + m); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, r]; });   // lawns mown as far as the wall behind them (the left side before the last corners, the right side before the last one): metres of the lap, off the centre line, radius
    const VRES = [[2950, 34, 30], [3000, 42, 36], [3050, 40, 32], [3290, 24, 22], [3320, 25, 24], [3350, 25, 24], [3380, 25, 24], [3410, 24, 22]].map(([m, o, r]) => { const i = T.idx(T.startS + m); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, r]; });   // the slopes of brown heather with straw, olive patches and bare earth on the right at 3016 and 3350 m (September; how far they run on is an estimate): as above
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3);
      let r = 0.97 + (m - 0.5) * 0.3 + (q - 0.5) * 0.42, g = 0.99 + (m - 0.5) * 0.18 + (q - 0.5) * 0.24, b = 0.97 + (m - 0.5) * 0.12 + (q - 0.5) * 0.18;
      const hay = sstep(0.54, 0.62, P.n5(x, z)) * (0.75 + 0.5 * q); r += hay * 0.34 - 0.05; g += hay * 0.1 - 0.012; b -= hay * 0.08 - 0.012;   // the hay meadows, in ripe grass: straw over the green, with an edge where the mown pasture begins (mountain hay meadows, habitat 6520, are listed for the valley of the Eau Rouge); the rest a little greener, so that the mean stays Sentinel-2's (below)
      const lu = sstep(0.55, 0.8, P.n2(x, z)) * 0.6; r -= lu * 0.22; g -= lu * 0.12; b -= lu * 0.08;   // lush, darker patches
      const rb = sstep(0.02, 0.2, fo) * sstep(0.85, 0.5, fo) * (0.6 + 0.4 * sstep(0.35, 0.65, q)); r = lerp(r, 1.14, rb); g = lerp(g, 0.88, rb); b = lerp(b, 0.7, rb);   // the wood's edge: tall, dry grass and bracken nobody mows
      const kd = fo > 0.5 ? comp(x, z).kind : -1, av = gMat.map.avgCol, tlo = kd === 3 ? [0.285, 0.27, 0.155] : [0.215, 0.215, 0.125], ton = 0.84 + m * 0.3;   // the forest floor's own colour, in the grass picture's terms (multiplied over the green it came out olive): the measured grass colour, World.rastje.barve below, still lays about 1.18 on the red and 0.96 on the green: with less red here it does not come out brick red; needles under the spruce, last year's leaves under the beech
      let fl = Math.max(sstep(0, 0.5, clamp(cov, 0, 1)) * lerp(0.8, 1, fo), fo * lerp(0.75, 1, sstep(225, 250, nrDist(x, z)))), fr = tlo[0] * ton / av[0], fg = tlo[1] * ton / av[1], fb = tlo[2] * ton / av[2];
      const mah = sstep(0.56, 0.78, q) * 0.55; fr = lerp(fr, 0.7, mah); fg = lerp(fg, 0.62, mah); fb = lerp(fb, 0.5, mah);   // moss and grass where the light comes through
      if (kd === 2) { fl = Math.max(fl, fo * 0.85); fr = lerp(1.0, 1.2, m); fg = lerp(0.9, 0.82, m); fb = lerp(0.66, 0.58, m); }   // a felled compartment: dry bracken and heather
      r *= 1.13; g *= 0.91; b *= 1.12;   // (the meadows' tone as Sentinel-2 sees them, the median of six clear days of 2023-2025: a dull olive green, red 0.62 and blue 0.5 of the green; before it was 0.4-0.5 and 0.33, an emerald)
      r = lerp(r, fr, fl); g = lerp(g, fg, fl); b = lerp(b, fb, fl);
      r = lerp(r, 0.95, sc * 0.5); g = lerp(g, 0.9, sc * 0.5); b = lerp(b, 0.78, sc * 0.5);   // scrub
      r = lerp(r, 1.02, se * 0.6); g = lerp(g, 0.98, se * 0.6); b = lerp(b, 0.96, se * 0.6);   // lawns and car parks
      const nk = Math.sqrt(Math.max(0, 1 / (ny * ny) - 1)), rz = nrDist(x, z), pro = (1 - clamp(fl * 1.4, 0, 1)) * (1 - se), s0 = sstep(0.09 + 0.09 * q, 0.22 + 0.09 * m, nk) * sstep(105, 55, rz) * pro;   // the slopes beside the track, which nobody mows: dry grass
      const s1 = 0.86 * sstep(0.43, 0.56, P.n2(x + 311, z - 173) * 0.55 + P.n4(x - 91, z + 37) * 0.45) * sstep(2, 7, dd) * sstep(85, 45, rz) * pro * KOSENO.reduce((v, k) => Math.min(v, sstep(k[2], k[2] + 12, Math.hypot(x - k[0], z - k[1]))), 1), vr = (1 - se) * (1 - clamp(fl * 1.4 - 0.4, 0, 1)) * sstep(1.5, 5, dd) * VRES.reduce((v, k) => Math.max(v, 1 - sstep(k[2] - 11, k[2], Math.hypot(x - k[0], z - k[1]))), 0), su = Math.max(s0, s1, vr * 0.95), pol = clamp(s1 - s0, 0, 1) * (1 - vr);   // and in patches on the flatter ground behind the barriers (rough grass, heather and bracken on both sides at 1200, 2798 and 3350 m, September), green between them; the strip at the barrier is mown
      if (su > 0) {   // the colours as they are (the grass picture's green divided out): straw, olive, heather and bracken in patches, earth and slate where it is steep
        const o1 = Math.max(sstep(0.42, 0.7, P.n4(x * 0.6 + 51, z * 0.6)) * 0.85 * (1 - 0.7 * vr), pol * 0.6), v1 = Math.max(sstep(0.62, 0.78, P.n4(x + 113, z - 71)) * 0.75, vr * (0.62 + 0.36 * sstep(0.34, 0.6, P.n4(x + 113, z - 71)))), e1 = Math.max(sstep(0.36, 0.66, nk), vr * 0.75) * sstep(0.35, 0.6, P.n4(x - 29, z + 67) - vr * 0.16), h1 = 0.9 + 0.2 * P.n7(x, z);
        const sb = SUHO[0].map((v, k) => lerp(lerp(lerp(v, SUHO[1][k], o1), SUHO[2][k], v1), SUHO[3][k], e1) * h1 / av[k]); r = lerp(r, sb[0], su); g = lerp(g, sb[1], su); b = lerp(b, sb[2], su);
      }
      const st = sstep(0.82, 0.55, ny) * 0.7 * (1 - su); r = lerp(r, 1.02, st); g = lerp(g, 0.84, st); b = lerp(b, 0.8, st);   // earth and slate on the steep banks
      if (dd < 5) { const t = sstep(5, 0.5, dd) * (1 - 0.6 * fo) * (1 - su); r = lerp(r, 1.06, t); g = lerp(g, 0.99, t); b = lerp(b, 1.02, t); }   // mown right behind the barriers
      o[0] = r; o[1] = g; o[2] = b; return o;
    };
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 64;   // tree exclusion circles (buildings, stands, crowds), hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (let k = 0; k < Lc.length; k++) { const e = Lc[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };

    /* ---- terrain tiles: which ones (they are built at the end, when the trees have darkened the ground under them) ---- */
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(spaGrassTex(tex.grass.anisotropy, opts && opts.tier === 0 ? 256 : 512)), vertexColors: true }), tiles = []; spaTrava(gMat, def.grassNat || 0); gMat.userData.vzm = true;   // (vzm: js/vzmetenje.js draws no relief on a circuit's rolled grass, but it took the grass between a gravel trap and the barrier for the raked gravel and laid its ridges over it)
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- road: asphalt (resurfaced in 2022: even, the rubbered line darker, more so in the braking zones), white edge lines, red and white
       kerbs (256 m chunks, culled; the grass verges at the end) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    // (the videz of 30. 12. 2026: half the lap was laid anew in 2022, the rest is even too: no cloudy blotches over the road from near. userData.beton
    //  asks js/render-cesta.js for its calm grain, the one it gives concrete; ceVoda tells js/world-cesta.js that this is no concrete road: the water
    //  in the rain is laid by the road's own material)
    const mirno = (m) => { m.userData.beton = m.userData.ceVoda = true; return m; }; mirno(aMat);
    // (the calm grain has no tone of its own, the circuits' had 1.08 / 1.06 / 1.02: the lanes laid in the road's material but not coloured here (the pit
    //  lane's, js/world.js, and the access roads') get it in their corners, else they are blue next to the road)
    const TOPLO = [1.08, 1.06, 1.02], toplo = (m) => { const c = m.geometry.attributes.color; for (let k = 0; k < c.count; k++) c.setXYZ(k, c.getX(k) * TOPLO[0], c.getY(k) * TOPLO[1], c.getZ(k) * TOPLO[2]); };
    // (round 12: the car parks (js/world-stavbe.js) and the service roads (js/world.js) come in the bluish 0.9 / 0.9 / 0.92 and the circuits' coarse grain;
    //  here the road's calm one and its warm grey. A footway keeps its own tone)
    const sivo = (m) => { mirno(m.material); const c = m.geometry.attributes.color; for (let k = 0; k < c.count; k++) { const [a, b, d] = c.getZ(k) > c.getX(k) ? [1.075, 1.055, 0.985] : TOPLO; c.setXYZ(k, c.getX(k) * a, c.getY(k) * b, c.getZ(k) * d); }
      if (opts.tier !== 0) spaRobovi(m, (x, z) => { const q = nrNear(x, z); return (q.i >= 0 && q.dd < 0.3) || !!(OK && OK.on(x, z, 0)); });
      // (levelled ground has no hard folds: the light by the slope over 14 m, else each 8 m cell of the ground stands out as a dark or a light square)
      const p = m.geometry.attributes.position, n = m.geometry.attributes.normal; if (n) for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), a = (nrGround(x - 7, z) - nrGround(x + 7, z)) / 14, b = (nrGround(x, z - 7) - nrGround(x, z + 7)) / 14, l = Math.hypot(a, 1, b); n.setXYZ(k, a / l, 1 / l, b / l); } };
    const crMat = new THREE.MeshLambertMaterial({ vertexColors: true });   // (the lap's own lines: joined with other things of lMat (spaZdruzi) a stretch of them would not be known as paint, js/world-cesta.js isPaint)
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), cMat = new THREE.MeshLambertMaterial({ map: ownTex(spaRobnikTex()), vertexColors: true }); cMat.userData.wet = cMat.userData.robnik = true;   // (userData.wet: darker in the rain; robnik: a kerb and no ground, js/world-prehod.js)
   
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const kerb = [new Uint8Array(N), new Uint8Array(N)];   // inside of every bend, outside in the tighter ones
    for (let i = 0; i < N; i++) if (T.curb[i]) { const k = T.k[i]; for (const side of [-1, 1]) { const inside = side * k > 0; if (inside || Math.abs(k) > 1 / 70) kerb[side2(side)][i] = 1; } }
    pitKerbs(kerb);   // (none on the pit lane's side where it joins the circuit)
    for (const K of kerb) for (let i = 0; i < N; i++) if (K[i] && !K[(i + N - 1) % N]) { let n = 1; while (n < 40 && K[(i + n) % N]) n++; if ((n - 1) * ds < 13) for (let q = 0; q < n; q++) K[(i + q) % N] = 0; }   // (no stray pieces under 13 m, a real kerb runs along the whole bend; the look only, T.curb stays)
    const CH = 128, offs = [-w, -w * 2 / 3, -w / 3, 0, w / 3, w * 2 / 3, w], tileL = 8;
    const brk = new Float32Array(N);
    for (const c of T.corners) if (c.sev >= 2) for (let k = -70; k <= 6; k++) { const i = (c.i0 + k + N) % N, f = k < -10 ? sstep(-70, -12, k) : sstep(6, -10, k); if (f > brk[i]) brk[i] = f; }
    const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = 0.79 - (0.08 + 0.07 * brk[i]) * Math.exp(-((o - rl) * (o - rl)) / 5); if (Math.abs(o) > w * 0.92) k -= 0.03; return [k * 1.045, k * 1.03, k * 0.985]; };   // (a neutral grey, a touch warm: Sentinel-2 sees no blue in it)
    /* ---- the road close up (round 18): the shader part for the road itself (js/world-cesta.js clones this material for it and marks the
       clone 'asfalt'; the pit lane, the run-offs and the service roads stay as they are). uv * 8 = metres from the left edge, metres round the lap ---- */
    const cT = World.api.ownRnd(() => spaCestaTex(T, brk, N, ds, tex.asphalt.anisotropy)), brazde = !(opts && opts.tier === 0); for (const k in cT) ownTex(cT[k]);
    aMat.onBeforeCompile = function (sh) {
      if (this.userData.cesta !== 'asfalt') return;
      const B = this.userData.ceU && this.userData.ceU.uCeB.value; if (B) { B.y = 0.014; B.z = 0.014; B.w = 0.05; }   // (round 22: the photographs show an even road, no cloudy blotches: js/world-cesta.js kOdsek, kLise, kProge, for this road alone; set, not multiplied: this runs again for each new program)
      sh.uniforms.uSpL = { value: cT.L }; sh.uniforms.uSpG = { value: cT.G }; sh.uniforms.uSpZ = { value: cT.Z };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSp;').replace('#include <project_vertex>', '#include <project_vertex>\nvSp = uv * 8.0;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSpL, uSpG, uSpZ;\nvarying vec2 vSp;').replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec4 spq = texture2D(uSpL, vec2(vSp.y / ${(N * ds).toFixed(2)}, 0.5));
        float spg = texture2D(uSpG, vec2((vSp.x - spq.r * ${(2 * w).toFixed(2)}) / 6.4 + 0.5, vSp.y / 128.0)).r;
        diffuseColor.rgb *= 1.0 - (1.0 - spg) * spq.g * 0.62;
        float spd = 0.0016 / gl_FragCoord.w, spw = ${(2 * w).toFixed(2)}, sps = abs(abs(vSp.x - spq.b * spw) - 0.83);
        diffuseColor.rgb *= 1.0 - spq.a * (1.0 - smoothstep(0.075, 0.125 + spd, sps));
        vec2 spv = vec2(vSp.x - spw * 0.34 - 0.12 * sin(vSp.y * 0.021), vSp.x - spw * 0.67 - 0.1 * sin(vSp.y * 0.017 + 2.0));
        vec2 spu = smoothstep(vec2(-0.12), vec2(0.12), spv);
        diffuseColor.rgb *= 1.0 + 0.026 * mix(mix(sin(vSp.y * 0.0071), sin(vSp.y * 0.0093 + 2.1), spu.x), sin(vSp.y * 0.0062 + 4.0), spu.y);
        ${brazde ? `float spb = smoothstep(1196.0, 1204.0, vSp.y) * (1.0 - smoothstep(1985.0, 2060.0, vSp.y));
        vec2 spz = vSp / 1.28; if (vSp.y < 1400.0) spz.x = -spz.x;
        diffuseColor.rgb *= 1.0 - spb * (0.058 + 0.28 * spg * (texture2D(uSpZ, spz).r - 0.5));` : ''}
        float spk = smoothstep(4806.0, 4806.1, vSp.y) * (1.0 - smoothstep(4898.0, 4898.1, vSp.y)) * smoothstep(2.3, 2.36, vSp.x) * (1.0 - smoothstep(4.1, 4.16, vSp.x));
        diffuseColor.rgb *= 1.0 + 0.16 * spk;
      }`);
    };
    aMat.customProgramCacheKey = () => 'spaCesta' + (brazde ? 1 : 0);
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new RB(true), gl = new RB(), gk = new RB(true);
      let pr = -1, pl = -1; const pk = [-1, -1];
      for (let ii = c0; ii <= Math.min(c0 + CH, N); ii++) {
        const i = ii % N, v = ii * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o)), offs.map(o => [(o + w) / tileL, v]));
        if (pr >= 0) gr.link(pr, r, 0, offs.length - 1); pr = r;
        const crta = (o, q) => { const u = 0.96 - 0.04 * crH(ii % N, o > 0 ? 1 : 2, 58 + q) - 0.05 * Math.exp(-Math.pow((T.gl || T.rl)[i] - o, 2) / 3); return [u, u, u * 0.965]; };   // (the edge lines: a little greyer in patches and where the cars run over them; bright enough, 0.86, for js/world-cesta.js to know them as paint and wear them)
        const l = gl.row([Pt(i, -w + 0.2, 0.034), Pt(i, -w + 0.5, 0.034), Pt(i, w - 0.5, 0.034), Pt(i, w - 0.2, 0.034)], [crta(-w, 0), crta(-w, 1), crta(w, 1), crta(w, 0)]);
        if (pl >= 0) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } pl = l;
        for (const side of [-1, 1]) {
          const si = side2(side);
          if (kerb[si][i]) {   // red/yellow kerb in 1 m blocks: a sloped inner edge, a flat top, a low outer lip; a run's first and last 2 m ramp up from the road, and the paint is dulled here and there
            const cw = T.curbW, pf = [[w - 0.02, 0.035], [w + 0.14, 0.078], [w + cw - 0.12, 0.085], [w + cw + 0.02, 0.03]], vv = ii * ds / 8;
            const kon = kerb[si][(i + 1) % N] && kerb[si][(i + N - 1) % N] ? 1 : 0, um = 0.97 - 0.12 * clamp(P.n3(Pt(i, side * w, 0)[0] * 3, Pt(i, side * w, 0)[2] * 3) + 0.4, 0, 1), sh = [0.8, 1, 1, 0.74].map(k => [k * um, k * um, k * um * 0.985]), us = [0, 0.1, 0.92, 1], o = side > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
            const rk = gk.row(o.map(k => Pt(i, side * pf[k][0], kon ? pf[k][1] : 0.03 + (pf[k][1] - 0.03) * 0.08)), o.map(k => sh[k]), o.map(k => [us[k], vv]));
            if (pk[si] >= 0) gk.link(pk[si], rk, 0, 3); pk[si] = rk;
          } else pk[si] = -1;
        }
      }
      addM(gr, aMat); addM(gl, crMat); addM(gk, cMat);
    }
    /* ---- drains along the edge line (round 18, where the photographs show them): concrete, a dark slot with cross bars, concrete ---- */
    for (const [a, b, side, o0, b1, g, b2, ton] of [[1176, 1330, -1, 0.1, 0.24, 0.17, 0.3, [0.66, 0.62, 0.55]], [3316, 3392, -1, 0.12, 0.1, 0.13, 0.12, [0.62, 0.6, 0.56]]]) {
      const go = new RB(), si = side2(side), rob = [0, b1, b1, b1 + g, b1 + g, b1 + g + b2], red = side > 0 ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0]; let pr = -1;
      for (let i = Math.round(a / ds); i <= Math.round(b / ds); i++) {
        if (kerb[si][i % N]) { pr = -1; continue; }
        const r = go.row(red.map(q => Pt(i % N, side * (w + o0 + rob[q]), 0.05)), red.map(q => { const k = (q === 2 || q === 3) ? 0.2 : 0.94 + 0.1 * crH(i, q, 71); return ton.map(c => c * k); }));
        if (pr >= 0) { go.link(pr, r, 0, 1); go.link(pr, r, 2, 3); go.link(pr, r, 4, 5); } pr = r;
        if (!kerb[si][(i + 1) % N] && i < Math.round(b / ds)) for (let q = 0; q < 6; q++) {   // (the cross bars, three to the metre)
          const t = [0, 1].map(e => go.row((side > 0 ? [0, 1] : [1, 0]).map(u => { const f = (q + 0.5) / 6 + e * 0.035, A = Pt(i % N, side * (w + o0 + b1 + u * g), 0.056), B = Pt((i + 1) % N, side * (w + o0 + b1 + u * g), 0.056); return A.map((x, m) => x + (B[m] - x) * f); }), [0, 1].map(() => ton.map(c => c * 0.8))));
          go.link(t[0], t[1], 0, 1);
        }
      }
      addM(go, lMat);
    }
    /* ---- the access roads for the look (package Realizem E, js/world-cesta.js; def.stranske: OpenStreetMap's service roads that meet the
       circuit, for the marshals and the rescuers; nobody drives there): a strip through an opening in the barrier with a row of orange posts
       across it. A circuit has its own lines: the edge line and the kerbs run on across a mouth; the track's model and the invisible
       barrier stay as they are ---- */
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a, i = ((a % N) + N) % N; if (t < 1e-4) return Pt(i, o, y); const p = Pt(i, o, y), q = Pt((i + 1) % N, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    const barF = (f, side) => { const a = Math.floor(f), i = ((a % N) + N) % N, j = (i + 1) % N; return side > 0 ? lerp(T.br[i], T.br[j], f - a) : lerp(T.bl[i], T.bl[j], f - a); };
    const vergeAt = (i, side, d) => { const pr = spaVerge(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => shade(i, SC && (SC.rez[1][i] & 2) ? w : -w)[0], drzava: 'Belgija', ustjeAsfalt: def.ustjeAsfalt }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const usta = (i, side) => !!SC && (SC.rez[side2(side)][i] & 1) !== 0;   // (the sample lies in an access road's opening in the barrier)
    const naCesti = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] + m; if ((x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]) < r * r) return true; } return false; };   // (on an access road or within m of its edge + 1.8 m)
    if (SC) { out.cestaRob = SC.ustja.slice(); out.stranske = SC.n; out.cestaKrogi = SC.krogi; }   // (cestaKrogi: the shared verge() plants no grass clumps on the strips)
    // (where an access road crosses a run-off, the run-off's own layers lie over its strip: lifted 4 cm there, easing out over 8 m either
    //  way; the gravel stays gravel, as the cars feel it, and the road shows from the opening in the barrier on)
    const UP = [new Float32Array(N), new Float32Array(N)];
    if (SC) for (const si of [0, 1]) {
      const side = si ? 1 : -1, bar = si ? T.br : T.bl, on = new Uint8Array(N); let any = false;
      for (const k of SC.krogi) {
        const c = T.nearestIdx(k[0], k[1]), n = Math.ceil((k[2] + 4) / ds), r = k[2] - 0.8;
        for (let q = c - n; q <= c + n; q++) {   // (the samples whose line across the run-off passes over the strip or its shoulders)
          const i = ((q % N) + N) % N, dx = k[0] - T.px[i], dz = k[1] - T.pz[i], o = clamp((dx * T.nx[i] + dz * T.nz[i]) * side, w, Math.max(w, bar[i] - 0.5)) * side;
          const ex = dx - T.nx[i] * o, ez = dz - T.nz[i] * o; if (ex * ex + ez * ez < r * r) { on[i] = 1; any = true; }
        }
      }
      if (any) for (let i = 0; i < N; i++) { let m = 9; for (let q = -5; q <= 5; q++) if (on[(i + q + N) % N]) m = Math.min(m, Math.abs(q)); UP[si][i] = 0.04 * clamp((5 - m) / 4, 0, 1); }
    }

    /* ---- run-offs: asphalt from the kerb (or the edge) to just before the barrier where the barrier stands far out (Core: T.gravL / gravR; with
       def.runoffTarmac the cars drive on asphalt there), tapering in and out: an asphalt of the road's own tone, a green painted band
       along the kerb; gravel where the map has it, from the kerb or from further out (def.gravelStrips: Core's gravel there; def.wide moves the
       barrier back for it at Blanchimont), a pale strip of painted concrete along its inner edge ---- */
    {
      const rc = new Chunks(128, true), hs = (a, b) => crH(a * 1.7 + 0.3, b * 2.3 + 0.7, 57);
      // the gravel's edges as drawn, from the kerb's outer edge (GS the outer one, G0 the inner one): Core's (steps every 5 m, from the map) as the
      // mean over ~9 m each way within a strip, so they run in curves
      const nS = Math.round(9 / ds), soft = (E) => E && E.map((S, si) => S.map((v, i) => {
        const on = T.gstrip[si]; if (!(on[i] > 0)) return 0;
        let sum = v, n = 1; for (const dir of [-1, 1]) for (let q = 1; q <= nS; q++) { const u = (i + dir * q + N) % N; if (!(on[u] > 0)) break; sum += S[u]; n++; }
        return sum / n;
      })), rob2 = (E, meja) => soft(E && meja ? E.map((S, si) => S.map((v, i) => (v > 0 ? Math.min(v, (si ? T.br : T.bl)[i] - 0.7 - w - T.curbW) : 0))) : E), GS = soft(rob2(T.gstrip, true)), G0 = soft(rob2(T.gstrip0));   // (twice over, the outer one held inside the barrier first: no corners where a slope changes)
      // the ends of the gravel and of the paved run-offs drawn round instead of cut square across: fE the share (0-1) of its width a strip has at
      // sample i, a parabola over the last metres (the look only: what the cars drive on, Core's strips, stays as it was)
      const fE = (on, i, m, r = 0.5) => { const n = Math.ceil(m / ds); let q = 1; while (q < n && on[(i + q) % N] > 0 && on[(i - q + N) % N] > 0) q++; const u = 1 - Math.min(1, (q - r) / n); return Math.max(0, 1 - u * u); },   // (r 1: closed to a point at its last sample)
        fR = (on, i, m) => { const s = Math.pow(1 - Math.sqrt(1 - fE(on, i, m)), 0.75); return s * s * (3 - 2 * s); },   // (a paved run-off's: it leaves the road's edge along it and meets the barrier's line without a corner)
        dE = (b, a, c) => clamp(1.5 * b, a, c), dF = (bar, i) => dE(bar[i] - w, 14, 34);   // (how long an end is: longer where the strip is wide, so it leaves the road at a slant, not across it)
      if (GS) for (let si = 0; si < 2; si++) { const on = T.gstrip[si]; for (let i = 0; i < N; i++) { if (!(GS[si][i] > 0)) continue;
        const a = G0 ? G0[si][i] : 0, b = GS[si][i], f = fE(on, i, dE(b - a, 9, 26), 1); if (f >= 1) continue; const c = lerp(a, (a + b) / 2, sstep(1.5, 6, a));   // (from the kerb out: its outer edge comes in; a strip further out closes to its middle)
        GS[si][i] = Math.max(0.01, c + (b - c) * f); if (G0) G0[si][i] = c - (c - a) * f; } }
      // (as dark as the road beside it, the same mixture, with no broad patches: photographs of 2026 at 332, 4130, 5927 and 6730 m. The one at the
      // end of the long straight is younger, darker than the road, with a slot drain along it: photograph at about 2370 m)
      const roT = (i, side) => (side < 0 ? 1 - 0.2 * sstep(2232, 2246, i * ds) * (1 - sstep(2364, 2374, i * ds)) : 1);
      const roC = (p, f) => { const k = 0.77 * f * (0.95 + P.n3(p[0], p[2]) * 0.06 + P.n3(p[0] * 0.21 + 5, p[2] * 0.21) * 0.04); return [k * 1.03, k * 1.02, k * 0.985]; };
      const ZLEB = [[3636, 4262], [5850, 6138]], ZLW = 1.05;   // (right of the road, metres from the start line: the green strip with the drain channel, its width)
      for (const side of [-1, 1]) {
        const flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, K = kerb[side2(side)], S2 = GS ? GS[side2(side)] : null, S0 = G0 && G0[side2(side)], U = UP[side2(side)];
        const KE = new Float32Array(N), nE = Math.ceil(12 / ds);   // the kerb's width beside each sample, eased over 12 m past a kerb's end: the green band's outer edge runs on without a step
        for (let i = 0; i < N; i++) { let m = nE; for (let q = 1 - nE; q < nE; q++) if (K[(i + q + N) % N]) m = Math.min(m, Math.abs(q)); KE[i] = T.curbW * sstep(nE, 0, m); }
        const FE = new Float32Array(N); for (let i = 0; i < N; i++) if (flag[i]) FE[i] = fR(flag, i, dF(bar, i));
        // the green band's own width at each sample (0: none there)
        const GW = new Float32Array(N);
        for (let i = 0; i < N; i++) if (flag[i]) { const a = w + (K[i] ? T.curbW : 0.05), gr = S2 && S2[i] > 0, m = gr ? lerp(a, Math.min(w + T.curbW + (S0 ? S0[i] : 0), bar[i] - 0.7), FE[i]) : lerp(a + 0.1, bar[i] - 0.7, FE[i]); GW[i] = Math.max(0, Math.min(m, w + 2.45 + KE[i]) - a); }
        // the band's outer edge as drawn: it widens and narrows by at most a quarter of a metre a metre, so between two beds of gravel and at a kerb's
        // end it runs in and out at a slant, with no steps; a piece under 24 m is left out (a real band runs along a whole bend)
        const aZ = (i) => w + (K[i] ? T.curbW : 0.05), Z = GW.map((v, i) => aZ(i) + v), nZ = Math.ceil(14 / ds);
        const ZE = Z.map((v, i) => { for (let q = 1; q <= nZ; q++) v = Math.min(v, Z[(i + q) % N] + 0.25 * q * ds, Z[(i - q + N) % N] + 0.25 * q * ds); return Math.max(v, aZ(i)); });
        for (let i = 0; i < N; i++) if (ZE[i] - aZ(i) > 0.1 && !(ZE[(i + N - 1) % N] - aZ((i + N - 1) % N) > 0.1)) { let n = 1; while (n < N && ZE[(i + n) % N] - aZ((i + n) % N) > 0.1) n++; const u = K[(i + N - 1) % N] || K[(i + n) % N]; if (n * ds < (u ? 8 : 24)) for (let q = 0; q < n; q++) ZE[(i + q) % N] = aZ((i + q) % N); }
        for (let c = 0; c < 2; c++) { const V = ZE.slice(); for (let i = 0; i < N; i++) { let s = 0; for (let q = -3; q <= 3; q++) s += V[(i + q + N) % N]; ZE[i] = Math.max(aZ(i), Math.min(V[i] + 0.4, s / 7)); } }   // (and its corners rounded over some 12 m: painted in one sweep)
        if (side > 0) for (const [a, b] of ZLEB) for (let i = Math.ceil(a / ds); i * ds <= b; i++) ZE[i % N] = Math.min(ZE[i % N], aZ(i % N) + ZLW - 0.24);
        // the green paint, on the asphalt's own grain: worn in patches, greyed by rubber and dust toward the road
        const grC = (p, o) => { const n = clamp(P.n3(p[0] * 2.1, p[2] * 2.1) + 0.5, 0, 1), m = P.n3(p[0] * 0.45, p[2] * 0.45), t = clamp(0.1 + 0.5 * n * n + (o ? 0 : 0.14), 0, 0.75), k = 0.94 + m * 0.16; return [lerp(0.3, 0.84, t) * k, lerp(1.06, 0.88, t) * k, lerp(0.62, 0.82, t) * k]; };
        // the run-offs painted in Belgium's three colours (the circuit's own notice of August 2022: left and right of the Raidillon and at the exit of the
        // Bus Stop chicane), instead of the green band: three bands side by side, PASW metres each at the most; the black one is drawn a mid grey (no dark faces)
        const PAS = side < 0 ? [[962, 1126]] : [[1108, 1220], [6618, 6750]], PASW = 2.6, PC = [[0.55, 0.54, 0.51], [2.05, 1.52, 0.42], [1.62, 0.42, 0.34]];
        const pasT = (i) => { const m = i * ds; for (const [a, b] of PAS) if (m > a && m < b) { const t = 1 - clamp(Math.min(m - a, b - m) / 5, 0, 1); return Math.sqrt(1 - t * t); } return -1; };   // (-1: none; 0-1: how wide: the ends are round)
        const trC = (k) => (p) => { const n = clamp(P.n3(p[0] * 2.1, p[2] * 2.1) + 0.5, 0, 1), t = 0.06 + 0.26 * n * n, m = 0.96 + P.n3(p[0] * 0.45, p[2] * 0.45) * 0.12; return PC[k].map(v => lerp(v, 0.92, t) * m); };   // (worn like the green)
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N; if (!flag[i] && !flag[j]) continue;
          const fi = FE[i], fj = FE[j], inI = w + (K[i] && K[j] ? T.curbW : 0.05), inJ = inI, yI = 0.028 + U[i], yJ = 0.028 + U[j];
          const outI = lerp(inI + 0.1, bar[i] - 0.7, fi), outJ = lerp(inJ + 0.1, bar[j] - 0.7, fj);
          const grv = S2 && S2[i] > 0 && S2[j] > 0, rim = (k, v) => Math.min(w + T.curbW + v, bar[k] - 0.7), gI = grv && S0 ? S0[i] : 0, gJ = grv && S0 ? S0[j] : 0;
          const tar = (sI, sJ, eI, eJ) => { if (sI > eI - 0.05 && sJ > eJ - 0.05) return;   // asphalt between two edges
            const a = Pt(i, side * sI, yI), b = Pt(i, side * Math.max(sI, eI), yI), c = Pt(j, side * Math.max(sJ, eJ), yJ), d = Pt(j, side * sJ, yJ), uvp = (p) => [p[0] / 8, -p[2] / 8];
            rc.get(a[0], a[2]).quadUp(a, b, c, d, [roC(a, roT(i, side)), roC(b, roT(i, side)), roC(c, roT(j, side)), roC(d, roT(j, side))], [uvp(a), uvp(b), uvp(c), uvp(d)]); };
          let sI = inI, sJ = inJ;   // where the asphalt starts: past the green band (side by side, not overlapping)
          const mI = grv ? lerp(inI, rim(i, gI), fi) : outI, mJ = grv ? lerp(inJ, rim(j, gJ), fj) : outJ;   // (and where it ends: at the gravel, or near the barrier)
          if (flag[i] && flag[j] && mI > inI + 0.2 && mJ > inJ + 0.2) { sI = clamp(ZE[i], inI, mI); sJ = clamp(ZE[j], inJ, mJ); const a = Pt(i, side * inI, yI), b = Pt(i, side * sI, yI), c = Pt(j, side * sJ, yJ), d = Pt(j, side * inJ, yJ), uvp = (p) => [p[0] / 8, -p[2] / 8];
            
            const pI = pasT(i), pJ = pasT(j);
            if (pI >= 0 && pJ >= 0) {
              const bI = Math.max(inI, w + KE[i]), bJ = Math.max(inJ, w + KE[j]), e = (b, s1, k) => (k ? Math.max(0, s1 - b) * k / 3 + Math.min(b, s1) : 0);   // (the bands' edges, from the kerb's eased edge: no step where a kerb ends)
              sI = Math.max(sI, Math.min(mI, bI + 3 * PASW * pI)); sJ = Math.max(sJ, Math.min(mJ, bJ + 3 * PASW * pJ));
              for (let k = 0; k < 3; k++) { const f = trC(k), q = [Pt(i, side * (e(bI, sI, k) || inI), yI), Pt(i, side * e(bI, sI, k + 1), yI), Pt(j, side * e(bJ, sJ, k + 1), yJ), Pt(j, side * (e(bJ, sJ, k) || inJ), yJ)]; rc.get(a[0], a[2]).quadUp(...q, q.map(f), q.map(uvp)); }
            } else rc.get(a[0], a[2]).quadUp(a, b, c, d, [grC(a, 0), grC(b, 1), grC(c, 1), grC(d, 0)], [uvp(a), uvp(b), uvp(c), uvp(d)]); }
          if (!grv) tar(sI, sJ, outI, outJ);
          else { tar(sI, sJ, mI, mJ); tar(rim(i, S2[i]), rim(j, S2[j]), outI, outJ); }   // (up to the gravel, and past it)
        }
      }
      // the paved run-offs as laid and used: the joints between the paver's lanes along them, and here and there a pair of tyre marks leaving the
      // road, running out toward the barrier and fading (thin strips over the asphalt, in its own meshes)
      {
        const uvp = (p) => [p[0] / 8, -p[2] / 8], tone = (p, k, f) => roC(p, f).map(v => v * k);
        const strip = (side, i, j, a0, a1, b0, b1, ki, kj, h) => { const U = UP[side2(side)], a = Pt(i, side * a0, h + U[i]), b = Pt(i, side * a1, h + U[i]), c = Pt(j, side * b1, h + U[j]), d = Pt(j, side * b0, h + U[j]);
          rc.get(a[0], a[2]).quadUp(a, b, c, d, [tone(a, ki, roT(i, side)), tone(b, ki, roT(i, side)), tone(c, kj, roT(j, side)), tone(d, kj, roT(j, side))], [uvp(a), uvp(b), uvp(c), uvp(d)]); };
        for (const side of [-1, 1]) {
          const si = side2(side), flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, K = kerb[si];
          // how far out the asphalt reaches from the green band at sample i (0: none): to the gravel, or near the barrier
          const out1 = (i) => { if (!flag[i]) return 0; const e = lerp(w, GS && GS[si][i] > 0 ? w + T.curbW + (G0 ? G0[si][i] : 0) : bar[i] - 0.7, fR(flag, i, dF(bar, i))); return Math.min(e, bar[i] - 0.7); };
          const E = new Float32Array(N); for (let i = 0; i < N; i++) E[i] = out1(i);
          const in0 = w + 2.6 + T.curbW;
          for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (let o = in0 + 3.4; o < Math.min(E[i], E[j]) - 1; o += 4.2) strip(side, i, j, o, o + 0.09, o, o + 0.09, 0.72, 0.72, 0.034);
            if (side < 0 && i * ds > 2256 && i * ds < 2352 && in0 + 1.5 < Math.min(E[i], E[j])) strip(side, i, j, in0 + 1.2, in0 + 1.38, in0 + 1.2, in0 + 1.38, 0.38, 0.38, 0.036); }
          const len = Math.round(34 / ds); let next = 0;
          for (let i = 0; i < N; i++) { if (i < next || !(E[i] > in0 + 3)) continue;
            const h0 = hs(i, side), n = Math.round(len * (0.6 + 0.7 * hs(i, side + 5))), ang = 0.1 + 0.16 * hs(i, side + 9); next = i + Math.round((9 + 34 * h0) / ds);
            const o0 = w + 0.5 + (K[i] ? T.curbW : 0) + 2 * hs(i, side + 13), at = (q) => o0 + ang * q * ds + 0.0035 * q * q * ds * ds;
            // from where it leaves the green band to where it stops, short of the barrier or the gravel: faded in and out over that length
            let q0 = 0; while (q0 < n && at(q0) < in0) q0++;
            let q1 = q0; while (q1 < n && at(q1 + 1) + 2.1 < Math.min(E[(i + q1) % N], E[(i + q1 + 1) % N])) q1++;
            if ((q1 - q0) * ds < 9) continue;
            const dark = (q) => { const u = (q - q0) / (q1 - q0); return 1 - (0.2 + 0.18 * h0) * sstep(0, 0.3, u) * (1 - sstep(0.55, 1, u)); };
            for (let q = q0; q < q1; q++) for (const g of [0, 1.55]) strip(side, (i + q) % N, (i + q + 1) % N, at(q) + g, at(q) + g + 0.24, at(q + 1) + g, at(q + 1) + g + 0.24, dark(q), dark(q + 1), 0.035); }
        }
      }
      rc.addTo(root, mirno(new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true })), false, true);
      {   // the green strip with the drain channel: one long run beside the white line, cut off at a slant at its ends; lighter and darker pieces along it
        const zlM = mirno(new THREE.MeshLambertMaterial({ map: ownTex(spaZlebTex()), vertexColors: true })), si = side2(1); zlM.userData.vzm = zlM.userData.prehod = true;   // (paving: no relief and no soil drawn on it)
        for (const [a, b] of ZLEB) {
          const g = new RB(true); let pr = -1;
          for (let i = Math.ceil(a / ds); i * ds <= b; i++) {
            if (kerb[si][i % N]) { pr = -1; continue; }
            const wd = ZLW * clamp(Math.min(i * ds - a, b - i * ds) / 5, 0.05, 1), O = [0, 0.48, 1].map(u => Math.min(u * ZLW, wd)), p = O.map(o => Pt(i % N, w - 0.19 + o, 0.05 + UP[si][i % N]));   // (from the white line's outer edge)
            const r = g.row(p, p.map((q, c) => { const k = 0.98 + P.n3(q[0] * 0.22, q[2] * 0.22) * 0.22 + P.n3(q[0] * 1.1, q[2] * 1.1) * 0.12 - (c ? 0 : 0.06); return [k * 1.02, k, k * 0.99]; }), O.map(o => [o / ZLW, i * ds / 2.8]));
            if (pr >= 0) g.link(pr, r, 0, 2); pr = r;
          }
          addM(g, zlM);
        }
      }
      if (GS) {
        const gs = new Chunks(128, true), gcA = (p, o) => { const k = 1 + P.n3(p[0] * 0.8, p[2] * 0.8) * 0.24 - (o ? 0.12 : 0), v = P.n3(p[0] * 0.3 + 9, p[2] * 0.3) * 0.08; return [0.995 * k, (0.962 + v * 0.3) * k, (0.938 + v * 0.7) * k]; },   // (raked up and driven through: lighter and darker, dusty by the barrier)
          pcA = (i, si) => { const k = 0.55 + 0.05 * hs(Math.floor(i * ds / 6), si + 21); return [k, k * 0.985, k * 0.94]; }, gp = new GB();
        for (const side of [-1, 1]) {
          const S2 = GS[side2(side)], S0 = G0 && G0[side2(side)], bar = side > 0 ? T.br : T.bl, o0 = w + T.curbW, U = UP[side2(side)];
          for (let i = 0; i < N; i++) {
            const j = (i + 1) % N; if (!(S2[i] > 0) || !(S2[j] > 0)) continue;
            const oI = Math.min(o0 + S2[i], bar[i] - 0.7), oJ = Math.min(o0 + S2[j], bar[j] - 0.7); const aI = o0 + (S0 ? S0[i] : 0), aJ = o0 + (S0 ? S0[j] : 0);   // (its inner edge)
            const ozek = (k) => { const m = (k + N) % N, n = (m + 1) % N, sg = (q) => Math.min(o0 + S2[q], bar[q] - 0.7) < o0 + (S0 ? S0[q] : 0) + 1; return !(S2[m] > 0) || !(S2[n] > 0) || (sg(m) && sg(n)); };   // (no bed there)
            if (ozek(i)) continue; const eI = Math.min(aI + 0.5, lerp(aI, oI, 0.5)), eJ = Math.min(aJ + 0.5, lerp(aJ, oJ, 0.5));   // (the concrete edge's far side)
            const A = Pt(i, side * eI, 0.036 + U[i]), B = Pt(i, side * oI, 0.036 + U[i]), C = Pt(j, side * oJ, 0.036 + U[j]), D = Pt(j, side * eJ, 0.036 + U[j]);
            const nk = clamp(Math.round(Math.max(oI - eI, oJ - eJ) / 7), 1, 3), mx = (P0, P1, k) => P0.map((v, q) => v + (P1[q] - v) * k / nk);   // (a wide bed in lanes, so its tone changes across it too)
            for (let k = 0; k < nk; k++) { const a = mx(A, B, k), b = mx(A, B, k + 1), c = mx(D, C, k + 1), d = mx(D, C, k), o = k === nk - 1 ? 1 : 0, uG = (e, f, n, q) => [lerp(e, f, n / nk) / 2.5, q * ds / 5];   // (the picture runs with the road: so do the rake's furrows)
              gs.get(A[0], A[2]).quadUp(a, b, c, d, [gcA(a, 0), gcA(b, o), gcA(c, o), gcA(d, 0)], [uG(eI, oI, k, i), uG(eI, oI, k + 1, i), uG(eJ, oJ, k + 1, i + 1), uG(eJ, oJ, k, i + 1)]); }
            const c0 = pcA(i, side2(side)), c1 = [c0[0] * 1.07, c0[1] * 1.06, c0[2] * 1.05], lega = (ka, kb, a0, a1, b0, b1, h, cA, cB) => { const q = (k, l) => { const u = Pt(i, side * l[0], h + U[i]), v = Pt(j, side * l[1], h + U[j]); return u.map((e, m) => lerp(e, v[m], k)); }; gp.quadUp(q(ka, [a0, a1]), q(ka, [b0, b1]), q(kb, [b0, b1]), q(kb, [a0, a1]), [cA, cB, cB, cA]); };   // (a piece of this cell, from ka to kb along the road)
            lega(0, 1, aI, aJ, eI, eJ, 0.038, c0, c1);   // (the concrete edge: cast in pieces of ~6 m, each its own tone, dusty on the gravel's side)
            if (Math.floor(i * ds / 6) !== Math.floor((i + 1) * ds / 6)) lega(0.97, 1, aI, aJ, eI, eJ, 0.0385, [0.3, 0.29, 0.27], [0.36, 0.35, 0.32]);   // (the joint between two pieces)
            if (ozek(i - 1)) lega(0, Math.min(1, 0.5 / ds), eI, eJ, oI, oJ, 0.0382, c1, c1); if (ozek(i + 1)) lega(Math.max(0, 1 - 0.5 / ds), 1, eI, eJ, oI, oJ, 0.0382, c1, c1);   // (and it closes the bed's ends)
          }
        }
        const gsM = spaPesek(new THREE.MeshLambertMaterial({ map: pesekT(), vertexColors: true })); gsM.userData.vzm = gsM.userData.prehod = true;   // (crushed stone raked level: vzm: its relief is not drawn on it, but the wheels stand on it, js/vzmetenje.js (noVz would take it out of the ground and the wheels would sink ~10 cm); prehod: not the land's soil, js/world-prehod.js)
        gs.addTo(root, gsM, false, true); const gpM = World.api.ownRnd(() => new THREE.MeshLambertMaterial({ vertexColors: true })); gpM.userData.vzm = true; addM(gp, gpM);   // (the concrete edge is smooth too: js/vzmetenje.js drew grey smudges on it)
      }
    }
    // chequered start / finish line and the grid boxes (a box for every car, staggered)
    {
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wh = [0.93, 0.93, 0.9], HYp = (p) => T.hy[p[3]], nBox = Math.max(14, (def.rivals || 0) + 1);
      const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      for (let k = 1; k <= nBox; k++) {
        const sb = sStart - 9 - (k - 1) * 7.5 + 2.6, lat = (k % 2 === 1 ? -1 : 1) * 3.4;
        const p0 = atSf(sb, lat - 1.5), p1 = atSf(sb, lat + 1.5), p2 = atSf(sb + 0.35, lat + 1.5), p3 = atSf(sb + 0.35, lat - 1.5);
        gw.quadUp([p0[0], HYp(p0) + 0.037, p0[1]], [p1[0], HYp(p1) + 0.037, p1[1]], [p2[0], HYp(p2) + 0.037, p2[1]], [p3[0], HYp(p3) + 0.037, p3[1]], [wh, wh, wh, wh]);
        const q0 = atSf(sb - 1.6, lat - 1.5), q1 = atSf(sb + 0.35, lat - 1.5), q2 = atSf(sb + 0.35, lat - 1.25), q3 = atSf(sb - 1.6, lat - 1.25);
        gw.quadUp([q0[0], HYp(q0) + 0.037, q0[1]], [q1[0], HYp(q1) + 0.037, q1[1]], [q2[0], HYp(q2) + 0.037, q2[1]], [q3[0], HYp(q3) + 0.037, q3[1]], [wh, wh, wh, wh]);
      }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat.clone());   // (a material of its own: joined with other things of lMat it would not be known as paint, js/world-cesta.js isPaint)
    }
    if (T.drs) {   // the DRS lines across the road (def.drs, as on Štajerska): a solid one at each detection point, a dashed one where the zone opens
      const gd = new GB(), wl = [0.95, 0.95, 0.92], HYp = (p) => T.hy[p[3]];
      for (const z of T.drs) for (const [at, dash] of [[z.det, false], [z.act, true]]) {
        const s0 = sAt(at), s1 = s0 + 0.3;
        for (let o = -w + 0.2; o < w - 0.2 - 1e-6; o += dash ? 1.2 : 2) { const o1 = Math.min(w - 0.2, o + (dash ? 0.7 : 2)), A = atSf(s0, o), B = atSf(s0, o1), C = atSf(s1, o1), D = atSf(s1, o);
          gd.quadUp([A[0], HYp(A) + 0.036, A[1]], [B[0], HYp(B) + 0.036, B[1]], [C[0], HYp(C) + 0.036, C[1]], [D[0], HYp(D) + 0.036, D[1]], [wl, wl, wl, wl]); }
      }
      addM(gd, lMat);
    }

    /* ---- barriers: concrete walls along the pit straight (Bus Stop to La Source), the support pits' wall (def.walls) and in front of the
       grandstands, tyre walls round the outside of the slower corners' run-offs, double armco on posts elsewhere; none where the pit lane
       leaves and joins the circuit ---- */
    const t13 = (i) => { const d = dS(i * ds); return d > L - 320 || d < 225; };   // the pit straight
    const wallOn = [new Uint8Array(N), new Uint8Array(N)];   // the walls the track sets itself, and in front of the grandstands (OpenStreetMap)
    for (const [a, b, sd] of def.walls || []) for (let d = a; d <= b; d += ds) wallOn[side2(sd)][T.idx(sAt(d))] = 1;
    for (const [bx, bz, Lb, Wb, ang, , k] of def.bld || []) { if (k !== 2) continue;
      const i = T.nearestIdx(bx, bz), lat = (bx - T.px[i]) * T.nx[i] + (bz - T.pz[i]) * T.nz[i], bar = lat > 0 ? T.br[i] : T.bl[i]; if (Math.abs(lat) - Math.max(Lb, Wb) / 2 > bar + 40) continue;
      const half = (Math.abs(Math.cos(ang - T.hd[i])) * Lb + Math.abs(Math.sin(ang - T.hd[i])) * Wb) / 2 + 10;
      for (let d = -half; d <= half; d += ds) wallOn[lat > 0 ? 1 : 0][T.idx(i * ds + d)] = 1; }
    const tyreOn = [new Uint8Array(N), new Uint8Array(N)];
    for (const c of T.corners) { if (c.sev < 2) continue; const i1c = c.i1 < c.i0 ? c.i1 + N : c.i1, si = side2(-c.dir);
      for (let k = c.i0 - 10; k <= i1c + 14; k++) { const ii = ((k % N) + N) % N; if ((si ? T.gravR : T.gravL)[ii]) tyreOn[si][ii] = 1; } }
    const kindAt = (i, side) => {   // -1 none (where the pit lane leaves and joins the circuit), 0 armco, 1 concrete wall, 2 tyre wall
      if (side > 0 && def.pit) { if (pitOpen(i)) return -1; const p = T.pitAt(i * ds); if (p) return p.gap ? -1 : 1; }   // (pitOpen: the deceleration and acceleration lanes too)
      if (tyreOn[side2(side)][i]) return 2;
      return t13(i) || wallOn[side2(side)][i] ? 1 : 0;
    };
    out.wearBare = () => true;   // (js/world.js, roadWear: resurfaced in 2022, so no patches nor sealed cracks on the asphalt, only the racing line's rubber)
    out.wearGum = 1.25;   // (and that rubber a little stronger where the cars brake and turn: on an even new asphalt it is all there is to see, as at Lusail)
    out.barKind = kindAt;   // (Render: what a car that knocks the barrier at sample i on that side breaks grit off, a concrete wall only; P4)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const rMat = new THREE.MeshLambertMaterial({ map: ownTex(spaPregradaTex()), vertexColors: true, side: THREE.DoubleSide });
    const fMat = new THREE.MeshLambertMaterial({ map: ownTex(spaMrezaTex()), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const postGeo = (() => { const g = new GB(); box(g, 0, 0, 0, 0.13, 1, 0.13, 0, [0.42, 0.43, 0.46], null, true); return g.geometry(); })();
    const posts = new IChunks(postGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), 256);
    const fence = [new Uint8Array(N), new Uint8Array(N)];   // catch fences (1: behind a rail or a wall, 2: behind a tyre wall); more below where the spectators stand
    const steel = [0.8, 0.82, 0.85], steelD = [0.5, 0.52, 0.56], conc = [0.78, 0.78, 0.76], concD = [0.64, 0.64, 0.62], W1 = [1, 1, 1];
    // the armco: three W beams one above the other, as on the circuit, 31 cm high and 6 cm deep, of dull old zinc; the top one a row of six points
    // [height, depth behind the face, tone, up the picture]
    const ZID = [0.43, 0.64, 0.36], JV = [0.68, 0.69, 0.7], TRAM = [[0.1, 0.06, 0.55, 0.76], [0.25, 0, 0.92, 0.92], [0.405, 0.06, 0.74, 0.99], [0.445, 0.06, 0.55, 0.76], [0.595, 0, 0.96, 0.92], [0.745, 0.06, 0.78, 0.99], [0.785, 0.06, 0.58, 0.76], [0.85, 0, 0.96, 0.82], [0.93, 0.07, 0.66, 0.875], [1.0, 0, 1.06, 0.93], [1.08, 0.05, 0.9, 0.99], [1.085, 0.17, 1.1, 0.99]];
    const railRow = (gr, i, side, k, m) => {   // armco / wall cross-section at station i, m metres along (a fractional one beside an access road's mouth; rows run so that the faces look at the road)
      const bar = barF(i, side), o = side * (bar + 0.12), h = 1.1, o2 = side * (bar + 0.45), Pt = PtF, u = m / 4;
      let p = k === 0 ? TRAM.map(q => Pt(i, o + side * q[1], q[0])) : [Pt(i, o, -0.4), Pt(i, o, 0), Pt(i, o, h - 0.06), Pt(i, o + side * 0.04, h), Pt(i, o2, h)];
      const zel = k === 1 && side < 0 && i * ds > 1186 && i * ds < 1244;   // (the green painted wall at the foot of the climb)
      let c = k === 0 ? TRAM.map(q => JV.map(v => v * q[2])) : zel ? [ZID.map(v => v * 0.78), ZID, ZID, ZID.map(v => v * 1.1), ZID.map(v => v * 0.96)] : [concD, conc, conc, [0.94, 0.94, 0.92], [0.86, 0.86, 0.84]];
      let uv = k === 0 ? TRAM.map(q => [u, q[3]]) : [[u, 0.505], [u, 0.515], [u, 0.72], [u, 0.73], [u, 0.74]];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); uv = uv.slice().reverse(); }
      return gr.row(p, c, uv);
    };
    const railLink = (gr, a, b, k, side) => { if (k) return gr.link(a, b, 0, 4); for (const [p, q] of side > 0 ? [[0, 2], [3, 5], [6, 11]] : [[0, 5], [6, 8], [9, 11]]) gr.link(a, b, p, q); };   // (the beams apart: the gaps and the posts behind them show)
    const ravno = (f, side) => { const [a, b, c] = [f - 1, f, f + 1].map(g => PtF(g, side * (barF(g, side) + 0.12), 0.9)); return Math.hypot(...b.map((v, q) => v - (a[q] + c[q]) / 2)) < 0.03; };   // (within 3 cm of the line between its neighbours: a beam 4 m long needs no row there)
    const tyreRow = (gr, i, side, u) => {   // a tyre wall: the belt along its face, the tyres from above (two strips in the barriers' one material)
      const bar = barF(i, side), o = side * (bar + 0.1), o2 = side * (bar + 0.9), lo = [0.84, 0.83, 0.82], Pt = PtF;
      let p = [Pt(i, o, -0.1), Pt(i, o, 0.95), Pt(i, o, 0.95), Pt(i, o2, 0.95)], uv = [[u, 0.255], [u, 0.495], [u, 0.245], [u, 0.005]], c = [lo, W1, W1, lo];
      if (side < 0) { p = p.reverse(); uv = uv.slice().reverse(); c = c.slice().reverse(); }
      return gr.row(p, c, uv);
    };
    const tyreLink = (gr, a, b) => { gr.link(a, b, 0, 1); gr.link(a, b, 2, 3); };
    const tyreCap = (gr, i, side, u) => {   // the end of a tyre wall: closed, seen from both ways
      const bar = barF(i, side), P4 = [[0.1, -0.1], [0.1, 0.95], [0.9, 0.95], [0.9, -0.1]].map(([o, y]) => PtF(i, side * (bar + o), y)), uv = [[u, 0.005], [u, 0.245], [u + 0.06, 0.245], [u + 0.06, 0.005]], c = [W1, W1];
      for (const [a, b, d, e] of [[0, 1, 3, 2], [3, 2, 0, 1]]) gr.link(gr.row([P4[a], P4[b]], c, [uv[a], uv[b]]), gr.row([P4[d], P4[e]], c, [uv[d], uv[e]]), 0, 1);
    };
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new RB(true), c1 = Math.min(c0 + CH, N), accs = [c0 * ds]; for (let n = 1; n <= c1 - c0; n++) accs.push(accs[n - 1] + ds);
      const accF = (f) => { const a = Math.max(c0, Math.floor(f)); return accs[a - c0] + (f - a) * ds; };   // (metres along the samples, summed as the tyre walls' texture has always run)
      for (const side of [-1, 1]) for (const run of tek(side2(side), 1, c0, c1)) {   // (open at the access roads' mouths: a run ends at a fractional station there)
        let prev = -1, pk = -2; const nR = run.length;
        for (let q = 0; q < nR; q++) {
          const ii = run[q], whole = ii === Math.round(ii), i = ((Math.round(ii) % N) + N) % N, k = kindAt(i, side), acc = accF(ii), e0 = q === 0 && run.z0, e1 = q === nR - 1 && run.z1;
          if (prev >= 0 && k !== pk) { if (pk === 2) { tyreLink(gr, prev, tyreRow(gr, ii, side, acc / 14)); tyreCap(gr, ii, side, acc / 14); } else if (pk >= 0) railLink(gr, prev, railRow(gr, ii, side, pk, acc), pk, side); prev = -1; }   // the old kind runs up to here
          if (k < 0) { pk = k; continue; }
          if (k < 2 && prev >= 0 && whole && ii % 2 && q < nR - 1 && run[q + 1] === ii + 1 && kindAt((i + 1) % N, side) === k && ravno(ii, side)) { if (k) fence[side2(side)][i] = k; continue; }
          const r = k === 2 ? tyreRow(gr, ii, side, acc / 14) : railRow(gr, ii, side, k, acc);
          if (k === 2 && (e0 || e1 || (prev < 0 && !(q === 0 && kindAt((i + N - 1) % N, side) === 2)))) tyreCap(gr, ii, side, acc / 14);
          if (prev >= 0) { if (k === 2) tyreLink(gr, prev, r); else railLink(gr, prev, r, k, side); } prev = r; pk = k;
          if (k === 0 && (e0 || e1 || (whole && ii % 2 === 0 && ii < c0 + CH))) { const f = ii + (e0 ? 0.05 : e1 ? -0.05 : 0), p = PtF(f, side * (barF(f, side) + 0.24), 0); posts.add(p[0], p[1] - 0.35, p[2], T.hd[i], 1, 1.25); }   // (a post at the rail's end by a mouth too)
          if (k >= 1 && whole) fence[side2(side)][i] = k;
        }
      }
      addM(gr, rMat, true);
    }
    const nk0 = root.children.length, nPosts = posts.addTo(root, true); out.stebri = root.children.slice(nk0);   // (spaKonec: their shadows)
    spaProps(out, (i) => t13(i));   // knockable tyre stacks at the exits and apexes

    /* ---- scenery helpers (vertex coloured, 128 m chunks) ---- */
    const scen = new Chunks(128), ban = new GB(true), crowdG = new GB(true);
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.9, 0.2, 0.15], [0.96, 0.82, 0.2], [0.2, 0.45, 0.9], [0.95, 0.95, 0.95], [0.2, 0.7, 0.3], [1, 0.55, 0.1], [0.15, 0.5, 0.55], [0.7, 0.2, 0.5], [0.12, 0.14, 0.2]];
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.8 });   // spectators (instanced)
    if (SC) for (const k of SC.krogi) CR.avoid(k[0], k[1], k[2]);   // (nobody stands on an access road)
    const lay = (g, n0, x, z) => {   // what was drawn level into g from its n0-th number on, laid along the slope at (x, z): no corner in the air
      const r = 1.6, y = nrGround(x, z), gx = (nrGround(x + r, z) - nrGround(x - r, z)) / (2 * r), gz = (nrGround(x, z + r) - nrGround(x, z - r)) / (2 * r), P = g.P;
      let d = 0; for (const [a, b] of [[r, r], [r, -r], [-r, r], [-r, -r]]) d = Math.min(d, nrGround(x + a, z + b) - y - gx * a - gz * b);   // (a hollow under a corner: a little lower)
      for (let k = n0; k < P.length; k += 3) P[k + 1] += gx * (P[k] - x) + gz * (P[k + 2] - z) + Math.max(d, -0.15);
    };
    const carPk = (x, z, rot, col) => { const g = scen.get(x, z), n0 = g.P.length;
      parkedCar(g, x, nrGround(x, z), z, rot, col); lay(g, n0, x, z); };   // (the car: parkedCar in js/world.js)
    const DR = rng(9331);   // (the camp props' own random stream)
    const BE = [[0.08, 0.08, 0.09], [0.97, 0.82, 0.06], [0.84, 0.12, 0.14]];   // the Belgian flag (upright stripes)
    const flagPole = (g, x, y, z, rot, cols) => { const c = Math.cos(rot), s = Math.sin(rot); cyl(g, x, y - 0.2, z, 0.05, 6.4, 5, [0.86, 0.86, 0.88]);
      API.flags.add(x + c * 0.05, y + 6.15, z + s * 0.05, rot, { up: cols }, 1.5, 0.95); };   // (the cloth waves: js/world-zastave.js)
    const tent = (x, z, rot, col) => {   // the fans' camp, by hash: a dome tent, a ridge tent, a gazebo or a camper van; now and then a Belgian flag beside it
      const g = scen.get(x, z), y = nrGround(x, z), h = crH(x, z, 31), c = Math.cos(rot), s = Math.sin(rot), dk = [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72], dark = [0.16, 0.2, 0.26], n0 = g.P.length;
      if (h < 0.34) nrLump(g, x, y + 0.05, z, 1.5, 0.78, col, DR, 0.05);
      else if (h < 0.56) gable(g, x, y, z, 3.4, 2.4, 1.35, rot, col, dk);
      else if (h < 0.78) { for (const [a, b] of [[1.45, 1.45], [1.45, -1.45], [-1.45, 1.45], [-1.45, -1.45]]) { const lx = x + c * a - s * b, lz = z + s * a + c * b, ly = Math.min(y, nrGround(lx, lz)) - 0.1; cyl(g, lx, ly, lz, 0.04, y + 2.15 - ly, 4, [0.86, 0.86, 0.88]); }   // (its legs down to the ground)
        cone(g, x, y + 2.1, z, 2.2, 0.8, 4, col, [0.97, 0.97, 0.95], rot + Math.PI / 4); }
      else { box(g, x, y + 0.3, z, 5.4, 2.1, 2.2, rot, [0.93, 0.92, 0.88], [0.84, 0.84, 0.82], true); box(g, x, y + 1.05, z, 5.44, 0.22, 2.24, rot, col, null, true);
        for (const [a, Lw] of [[1.2, 1.3], [-1.4, 0.9]]) box(g, x + c * a, y + 1.55, z + s * a, Lw, 0.5, 2.26, rot, dark, null, true);
        for (const a of [-1.0, 0.6]) box(g, x + c * a, y, z + s * a, 0.6, 0.6, 2.3, rot, [0.08, 0.08, 0.09], null, true); }
      if (h < 0.56 || h >= 0.78) lay(g, n0, x, z);
      if (crH(x, z, 32) < 0.3) { const fx = x + c * 2.6 - s * 1.6, fz = z + s * 2.6 + c * 1.6; flagPole(g, fx, nrGround(fx, fz), fz, rot + 1.2, BE); }
    };
    const nm = T.names.map(q => q.n), atlas = spaAtlas(nm), BAN = 20 + nm.length;
    const board = (cx, cy, cz, tx, tz, Wd, H, cellK) => {   // text board (bottom centre cx, cy, cz) facing -t (read by cars driving along +t), a dark back behind it
      const [u0, v0, u1, v1] = nrAUV(cellK), ux = tz, uz = -tx, hw = -Wd / 2;   // (the text's left edge on the driver's left)
      const A = [cx - ux * hw, cy, cz - uz * hw], B = [cx + ux * hw, cy, cz + uz * hw], C = [B[0], cy + H, B[2]], D = [A[0], cy + H, A[2]];
      ban.quadO(A, B, C, D, W1, [cx + tx, cy + H / 2, cz + tz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      box(scen.get(cx, cz), cx + tx * 0.06, cy - 0.02, cz + tz * 0.06, 0.08, H + 0.04, Wd + 0.04, Math.atan2(tz, tx), [0.3, 0.31, 0.33], null, true);
    };
    const signPost = (s, side, extra, cellK, Wd, H, y0) => {   // a board on two posts beside the track, facing the traffic
      const [x, z, i] = onSide(s, side, extra), y = nrGround(x, z), g = scen.get(x, z), nx = T.nx[i], nz = T.nz[i];
      for (const o of [-Wd / 2 + 0.2, Wd / 2 - 0.2]) box(g, x + nx * o + T.tx[i] * 0.16, y - 0.3, z + nz * o + T.tz[i] * 0.16, 0.1, y0 + H + 0.3, 0.1, T.hd[i], [0.55, 0.56, 0.58]);
      board(x, y + y0, z, T.tx[i], T.tz[i], Wd, H, cellK); exclPush(x, z, 3);
    };
    const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };

    /* ---- START / FINISH: the gantry with the start lights, the banner; Belgian flags behind the walls of the pit straight, banners on them ---- */
    {
      const TB = World.table ? World.table.on(out, T, { ring: true, name: ['FRANCORCHAMPS', '#f4f3ee', '#1a1c20', '#c8102e'], at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i], gray = [0.2, 0.22, 0.26];
      if (TB) TB.frame(0, i, { aL: -span, aR: span, wall: 1 });
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.8, 7.9, 0.8, h, gray);
        box(g, x, gy + 6.4, z, 1.1, 1.3, span * 2 + 0.8, h, [0.14, 0.15, 0.18], [0.24, 0.25, 0.3]);
        box(g, x, gy + 5.2, z, 0.5, 1.4, 5.2, h, [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, gy + 7.95, z + nz * o); m.rotation.y = -h; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
        board(x - T.tx[i] * 0.6, gy + 6.45, z - T.tz[i] * 0.6, T.tx[i], T.tz[i], span * 2 - 2, 1.2, BAN);
      }
      exclPush(x, z, span + 6);
      for (let d = -300; d < 210; d += 14) {   // flag poles behind the wall on the grandstand side: the Belgian flag, the circuit's, plain ones
        const [px, pz, ii] = onSide(sAt(d), -1, 2.2), py = nrGround(px, pz), gg = scen.get(px, pz), k = Math.floor(crH(d, 3, 57) * 4); CR.avoid(px, pz, 0.45);
        if (k < 2) flagPole(gg, px, py, pz, T.hd[ii], BE);
        else { cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [k === 2 ? [0.07, 0.18, 0.42] : fans[Math.floor(crH(d, 4, 57) * fans.length)]], 1.2, 0.8); }
      }
      for (let d = -210, n = 0; d < 150; d += 30, n++) for (const side of [-1, 1]) {   // banners on the walls of the straight: EAU ROUGE, BELGIQUE · BELGIË, DÉPART · ARRIVÉE
        const s0 = sAt(d), a0 = T.idx(s0), b0 = T.idx(s0 + 3.6), [u0, v0, u1, v1] = nrAUV(BAN + 1 + (n + (side > 0 ? 1 : 0)) % 3);
        if (kindAt(a0, side) !== 1 || kindAt(b0, side) !== 1) continue;
        const Wp = (ii, yy) => { const o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 0.1); return [T.px[ii] + T.nx[ii] * o, T.hy[ii] + yy, T.pz[ii] + T.nz[ii] * o]; };
        const A = Wp(a0, 1.14), ins = [A[0] + T.nx[a0] * side * 2, A[1], A[2] + T.nz[a0] * side * 2];
        ban.quadO(A, Wp(b0, 1.14), Wp(b0, 2.0), Wp(a0, 2.0), W1, ins, side > 0 ? [[u1, v0], [u0, v0], [u0, v1], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);   // (over the wall, on the fence)
      }
    }

    /* ---- buildings (OpenStreetMap footprints near the track): Ardennes houses (stone or whitewashed walls, dark slate roofs), halls, the grandstands
       (tiers of coloured seats packed with fans, a roof on steel pillars), the support pits' buildings ---- */
    let nBld = 0, nStands = 0; const crB0 = excl.length, halls = [];   // (halls: the outlines drawn as they are)
    const inHall = (x, z, r) => halls.some((o) => { let m = -1e9; const s = o.reduce((a, [ax, az], j) => { const [ex, ez] = o[(j + 1) % o.length]; return a + ax * ez - ex * az; }, 0) > 0 ? 1 : -1;   // (within r m of one of them)
      for (let j = 0; j < o.length; j++) { const [ax, az] = o[j], [ex, ez] = o[(j + 1) % o.length]; m = Math.max(m, s * ((x - ax) * (ez - az) - (z - az) * (ex - ax)) / Math.hypot(ex - ax, ez - az)); } return m < r; });
    const pitZone = (x, z) => { if (!def.pit) return false; const i = T.nearestIdx(x, z), lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], d = dS(i * ds), dd = d > L / 2 ? d - L : d;
      return lat > 0 && lat < 80 && dd > def.pit[1] - 20 && dd < def.pit[2] + 20; };
    // a flat roof as laid: the membrane in lanes 2.4 m wide along the building, each its own tone, greyed in broad patches and darker with dirt where
    // the water stands along the edge (o: its convex outline in the world, y its height, col its tone, which stays the same on the whole)
    const krov = (g, o, y, ang, col) => {
      const ca = Math.cos(ang), sa = Math.sin(ang), q = o.map(([x, z]) => [ca * x + sa * z, -sa * x + ca * z]), vs = q.map(e => e[1]), v0 = Math.min(...vs), v1 = Math.max(...vs);
      const cut = (v) => { let a = 1e9, b = -1e9; for (let j = 0; j < q.length; j++) { const [ax, ay] = q[j], [bx, by] = q[(j + 1) % q.length];
        if ((ay - v) * (by - v) > 1e-9) continue; if (Math.abs(ay - by) < 1e-6) { a = Math.min(a, ax, bx); b = Math.max(b, ax, bx); continue; } const u = ax + (bx - ax) * (v - ay) / (by - ay); a = Math.min(a, u); b = Math.max(b, u); } return [a, b]; };
      const rows = [v0, v1, ...vs]; if (v1 - v0 > 3) rows.push(v0 + 0.9, v1 - 0.9); for (let v = v0 + 2.4; v < v1 - 1; v += 2.4) rows.push(v);
      rows.sort((a, b) => a - b); const R1 = rows.filter((v, j) => !j || v - rows[j - 1] > 0.02);
      for (let j = 0; j < R1.length - 1; j++) { const A = cut(R1[j] + 1e-4), B = cut(R1[j + 1] - 1e-4), n = Math.max(1, Math.round(Math.max(A[1] - A[0], B[1] - B[0]) / 9)), lane = 0.95 + 0.1 * crH(Math.floor(((R1[j] + R1[j + 1]) / 2 - v0) / 2.4), v0, 71);
        const at = (E, f, v) => { const u = lerp(E[0], E[1], f), x = ca * u - sa * v, z = sa * u + ca * v; return [x, y, z]; };
        const tone = (p, f, v) => { const e = f < 1e-6 || f > 1 - 1e-6 || v - v0 < 0.05 || v1 - v < 0.05, k = lane * (1 + P.n3(p[0] * 0.5, p[2] * 0.5) * 0.16) * (e ? 0.8 : 1); return [col[0] * k, col[1] * k, col[2] * k * 0.99]; };
        for (let m = 0; m < n; m++) { const a = at(A, m / n, R1[j]), b = at(A, (m + 1) / n, R1[j]), c = at(B, (m + 1) / n, R1[j + 1]), d = at(B, m / n, R1[j + 1]);
          g.quadUp(a, b, c, d, [tone(a, m / n, R1[j]), tone(b, (m + 1) / n, R1[j]), tone(c, (m + 1) / n, R1[j + 1]), tone(d, m / n, R1[j + 1])]); } }
    };
    const krovP = (g, x, y, z, L, W, ang, col) => { const ca = Math.cos(ang), sa = Math.sin(ang); krov(g, [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([a, b]) => [x + ca * a - sa * b, z + sa * a + ca * b]), y + 0.03 * crH(x, z, 73), ang, col); };   // (a rectangle; its height a hair apart from its neighbour's)
    const SEATS = [[0.14, 0.3, 0.62], [0.72, 0.14, 0.14], [0.9, 0.72, 0.12], [0.2, 0.5, 0.3]];
    // (the houses: the builder of js/world-stavbe.js with Belgium's kit, where the track has it; the halls, the grandstands and the pits stay here)
    const HS = World.stavbe ? World.stavbe.setup({ Chunks, list: def.bld || [], T, near: nrNear, gH: nrGround }) : null; let bi = -1;
    // (the ground round the houses: the map's car parks and unpaved ways and, where the map has nothing at a house, a modest yard, driveway and
    // trodden strip; js/world-stavbe.js okolica. The trees and the fans' camp keep off it and off the ways of def.yard)
    // T.nearestIdx with the same answer (the first of the nearest samples), quicker: the runs of 32 samples whose circle lies farther than the nearest yet are passed over
    const RUN = 32, runs = []; let last = 0;
    for (let a = 0; a < T.N; a += RUN) { const e = Math.min(T.N, a + RUN), m = (a + e) >> 1, cx = T.px[m], cz = T.pz[m]; let r = 0; for (let i = a; i < e; i++) r = Math.max(r, Math.hypot(T.px[i] - cx, T.pz[i] - cz)); runs.push([a, e, cx, cz, r + 0.01]); }
    const nearIdx = (x, z) => { let best = 0, bd = 1e18, lim = Math.hypot(T.px[last] - x, T.pz[last] - z) + 0.01;   // (lim: no farther than the last answer's sample)
      for (const [a, e, cx, cz, r] of runs) { const far = lim + r, ex = cx - x, ez = cz - z; if (ex * ex + ez * ez > far * far) continue;
        for (let i = a; i < e; i++) { const dx = T.px[i] - x, dz = T.pz[i] - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
        lim = Math.min(lim, Math.sqrt(bd) + 0.01); }
      return last = best; };
    // the ground as drawn: the verge where it lies over the terrain (up to 3.2 m behind the barrier); the paving on it: OK below, yardH at the end
    const cover = (x, z, i0) => {   // the highest drawn ground at (x, z)
      const g = nrGround(x, z); let i = i0; for (let k = 0; k < 6; k++) { const al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]; if (Math.abs(al) <= ds * 0.6) break; i = T.idx((i + Math.sign(al)) * ds); }
      const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], s = lat > 0 ? 1 : -1, o = Math.abs(lat), bar = s > 0 ? T.br[i] : T.bl[i]; if (o < bar + 0.8 || o > bar + 3.2) return g;
      const at = (q, h) => Math.max(T.hy[i] + h, nrGround(T.px[i] + T.nx[i] * s * q, T.pz[i] + T.nz[i] * s * q) + 0.06);
      return Math.max(g, lerp(at(bar + 0.8, -0.16), at(bar + 3.2, -0.4), (o - bar - 0.8) / 2.4)); };
    const top = (x, z, i0) => { const g = cover(x, z, i0), i = nearIdx(x, z), lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], o = Math.abs(lat) - (lat > 0 ? T.br[i] : T.bl[i]);
      return o > -0.7 && o < 0.9 ? Math.max(g, T.hy[i] - 0.13) : g; };   // (and the verge's flat part at the barrier)
    // (raised only by what it bulges over 1 m)
    const hug = (x, z, i) => { const g = top(x, z, i); let up = 0;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4, cx = Math.cos(a) / 2, cz = Math.sin(a) / 2; up = Math.max(up, g - (top(x + cx, z + cz, i) + top(x - cx, z - cz, i)) / 2); }
      return g + Math.min(up, 0.2); };
    const tlak = (x, z) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < 5 ? hug(x, z, n.i) : nrGround(x, z); };
    const OK = World.stavbe && World.stavbe.okolica ? World.stavbe.okolica({ Chunks, T, near: nrNear, gH: tlak, o: [G.x0, G.z0], yard: def.yard, fold: true }) : null;
    for (const [bx, bz, Lb, Wb, ang, H, k] of def.bld || []) {
      bi++;
      if (k === 3 && pitZone(bx, bz)) continue;   // (the pit building on the pit straight is the pit lane's garages, below)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let clash = false, y0 = 1e9, dnH = 1e9, riH = -1;   // (dnH, riH: how far beyond the road's barrier the house stands, the nearest sample)
      for (const [cx, cz] of corners.concat([[bx, bz]])) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < 1.5) clash = true; if (n.i >= 0 && n.dd < dnH) { dnH = n.dd; riH = n.i; } y0 = Math.min(y0, nrGround(cx, cz)); }
      if (def.bldDeli && def.bldDeli[bi]) {   // (a house in its own parts, each as the map's outline and the LiDAR's roofs have it: none of the world's draws, so that all else stays where it was)
        if (!clash) { for (let q = 0; q < 4; q++) R(); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 3); }   // (the draws and the clearing of the house that stood here)
        for (const [x, z, l, w, h, kind, o] of def.bldDeli[bi]) {
          if (o) {   // (a flat-roofed part by its own convex outline o; h over the ground at x, z, so that the parts' roofs meet)
            const yT = nrGround(x, z) + h, wall = [0.86, 0.85, 0.81], roof = [0.5, 0.51, 0.54], gg = scen.get(bx, bz), q = o.map(([a, b]) => [ca * (a - bx) + sa * (b - bz), -sa * (a - bx) + ca * (b - bz)]);
            if (o.some(([a, b]) => { const n = nrNear(a, b); return n.i >= 0 && n.dd < 1.5; })) continue;
            const mn = [0, 1].map((k) => Math.min(...q.map((e) => e[k]))), mx = [0, 1].map((k) => Math.max(...q.map((e) => e[k]))), mu = (mn[0] + mx[0]) / 2, mv = (mn[1] + mx[1]) / 2, cx = bx + ca * mu - sa * mv, cz = bz + sa * mu + ca * mv;
            for (let j = 0; j < o.length; j++) { const [ax, az] = o[j], [ex, ez] = o[(j + 1) % o.length];
              gg.quadO([ax, nrGround(ax, az) - 0.6, az], [ex, nrGround(ex, ez) - 0.6, ez], [ex, yT, ez], [ax, yT, az], wall, [cx, yT, cz]); }
            krov(gg, o, yT, ang, roof);
            halls.push(o); CR.block(cx, cz, mx[0] - mn[0], mx[1] - mn[1], ang); exclPush(cx, cz, Math.hypot(mx[0] - mn[0], mx[1] - mn[1]) / 2 + 1); continue;
          }
          const cs = [[l / 2, w / 2], [l / 2, -w / 2], [-l / 2, w / 2], [-l / 2, -w / 2], [0, 0]].map(([a, b]) => [x + ca * a - sa * b, z + sa * a + ca * b]);
          let y = 1e9, dn = 1e9, ri = -1; for (const [cx, cz] of cs) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < dn) { dn = n.dd; ri = n.i; } y = Math.min(y, nrGround(cx, cz)); }
          if (dn < 1.5) continue;
          const wall = [0.92, 0.91, 0.87]; CR.block(x, z, l, w, ang); exclPush(x, z, Math.max(l, w) / 2 + 3);
          if (kind === 2 || !HS) { const gg = scen.get(x, z); box(gg, x, y - 0.4, z, l, h + 0.4, w, ang, wall, null, true); box(gg, x, y + h, z, l + 0.2, 0.2, w + 0.2, ang, [0.5, 0.51, 0.54]); }   // the low annexe under its flat roof
          else HS.put(Object.assign({ x, z, L: l, W: w, ang, y0: y, hh: h, type: 'house', u: [0.4, 0.5, 0.5], wall, fin: 0, dn, ri, id: bi }, kind === 1 ? { shape: 3, att: [0, 0, 1, 0], noYard: true } : { shape: 1, pitch: 0.61, att: [0, 0, 0, 1] }));
        }
        nBld++; continue;
      }
      if (clash) continue;
      const g = scen.get(bx, bz); nBld++; CR.block(bx, bz, Lb, Wb, ang);   // (nobody stands inside it)
      if (k === 2) {   // grandstand: tiers climbing away from the track, a crowd on every tier's seats, a roof on steel pillars over the back half
        const n = nrNear(bx, bz), i = n.i >= 0 ? n.i : T.nearestIdx(bx, bz), fa = ((T.px[i] - bx) * -sa + (T.pz[i] - bz) * ca) > 0 ? 1 : -1;   // +1: the front faces the local +b axis
        const tiers = Math.max(6, Math.min(12, Math.round(Wb / 1.6))), dep = Wb / tiers, seat = SEATS[Math.floor(crH(bx, bz, 61) * SEATS.length)];
        for (let t = 0; t < tiers; t++) { const b = fa * (Wb / 2 - (t + 0.5) * dep), cx = bx - sa * b, cz = bz + ca * b, hgt = 0.9 + t * 0.8;
          box(g, cx, y0, cz, Lb, hgt, dep, ang, [0.6, 0.61, 0.64], seat);
          const b0 = b - fa * dep * 0.5, b1 = b + fa * dep * 0.5, yy = y0 + hgt + 0.02, A = [bx - ca * Lb / 2 - sa * b0, yy, bz - sa * Lb / 2 + ca * b0], B = [bx + ca * Lb / 2 - sa * b0, yy, bz + sa * Lb / 2 + ca * b0], C = [bx + ca * Lb / 2 - sa * b1, yy, bz + sa * Lb / 2 + ca * b1], D = [bx - ca * Lb / 2 - sa * b1, yy, bz - sa * Lb / 2 + ca * b1];
          crowdG.quadUp(A, B, C, D, [W1, W1, W1, W1], [[0, t * 0.11], [Lb / 12, t * 0.11], [Lb / 12, t * 0.11 + 0.1], [0, t * 0.11 + 0.1]]); }
        const top = 0.9 + tiers * 0.8, bb = -fa * (Wb / 2 + 0.3); box(g, bx - sa * bb, y0, bz + ca * bb, Lb, top + 0.6, 0.5, ang, [0.52, 0.53, 0.57]);   // the back wall
        const rb = -fa * (Wb / 2 - Wb * 0.32), rW = Wb * 0.7, ry = y0 + top + 3.2;
        for (let a = -Lb / 2; a <= Lb / 2 + 0.1; a += Lb / Math.max(2, Math.round(Lb / 14))) { const px = bx + ca * a - sa * bb * 0.98, pz = bz + sa * a + ca * bb * 0.98; box(g, px, y0, pz, 0.4, ry - y0, 0.4, ang, [0.84, 0.85, 0.88]); }
        box(g, bx - sa * rb, ry, bz + ca * rb, Lb + 0.6, 0.35, rW, ang, [0.72, 0.74, 0.78], [0.93, 0.94, 0.95]);   // the roof
        box(g, bx - sa * (rb + fa * rW / 2), ry - 0.9, bz + ca * (rb + fa * rW / 2), Lb + 0.6, 0.9, 0.12, ang, [0.07, 0.18, 0.42], null, true);   // its fascia (the circuit's blue)
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 8); nStands++;
      } else if (k === 3) { const STREHA3 = [0.4, 0.41, 0.43];   // the support pits' buildings: garages open to their lane, offices with a glass front above, a flat roof
        const n = nrNear(bx, bz), i = n.i >= 0 ? n.i : T.nearestIdx(bx, bz), fa = ((T.px[i] - bx) * -sa + (T.pz[i] - bz) * ca) > 0 ? 1 : -1;   // +1: the lane side is the local +b side
        const hh = H || 9.2, fb = fa * (Wb / 2 + 0.05), fx = bx - sa * fb, fz = bz + ca * fb;
        box(g, bx, y0 - 0.4, bz, Lb, hh + 0.4, Wb, ang, [0.88, 0.89, 0.9], [0.6, 0.61, 0.64]);
        for (let a = -Lb / 2 + 2.3, k = 0; a < Lb / 2 - 1.8; a += 4.6, k++) {   // the garages: most with their roller door down (light grey, each its own tone), every third one open a good half (an estimate: no public source gives their colour)
          const gx = fx + ca * a, gz = fz + sa * a, odp = (k + Math.round(Math.abs(bx))) % 3 === 0, t = 0.7 + crH(k, Math.round(bz), 91) * 0.1, vr = [t, t * 1.01, t * 1.03];
          if (odp) { box(g, gx, y0, gz, 3.6, 2.4, 0.14, ang, [0.3, 0.31, 0.33], null, true); box(g, gx, y0 + 2.4, gz, 3.6, 1.3, 0.2, ang, vr, null, true); }
          else { box(g, gx, y0, gz, 3.6, 0.22, 0.2, ang, [0.42, 0.43, 0.45], null, true); box(g, gx, y0 + 0.22, gz, 3.6, 3.48, 0.14, ang, vr, null, true); } }
        box(g, fx, y0 + 5.0, fz, Lb - 0.5, 2.8, 0.14, ang, [0.22, 0.3, 0.4], [0.3, 0.37, 0.46], true);   // the glass front of the first floor
        box(g, bx, y0 + hh, bz, Lb + 0.3, 0.35, Wb + 0.3, ang, [0.72, 0.73, 0.75], [0.66, 0.67, 0.7]);   // roof edge
        krovP(g, bx, y0 + hh + 0.37, bz, Lb - 0.5, Wb - 0.5, ang, STREHA3);
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 4);
      } else if (k === 1) {   // hall: metal walls, a flat roof
        const hh = H || 8 + R() * 3, wc = vary([0.6, 0.64, 0.7], R, 0.12);
        if (H > 0 && H < 4) R();   // (a booth's height is the LiDAR's now; its old draw is kept, so that the camps and cars further on stay where they were)
        box(g, bx, y0 - 0.4, bz, Lb, hh + 0.4, Wb, ang, wc, [0.46, 0.48, 0.52]); if (Lb > 6 && Wb > 5) krovP(g, bx, y0 + hh + 0.02, bz, Lb - 0.4, Wb - 0.4, ang, [0.46, 0.48, 0.52]);
        if (hh > 9) for (const sd of [1, -1]) {   // (the hotel above La Source, three floors as high as the LiDAR's roof: a band of windows on each floor of both long sides)
          const fb = sd * (Wb / 2 + 0.05), fx = bx - sa * fb, fz = bz + ca * fb;
          for (let fl = 0; fl < Math.floor(hh / 3.3); fl++) box(g, fx, y0 + 1.1 + fl * 3.3, fz, Lb - 1.2, 1.5, 0.14, ang, [0.22, 0.3, 0.4], [0.3, 0.37, 0.46], true);
        }
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 4);
      } else {   // an Ardennes house: grey stone or whitewashed walls (now and then red brick), a steep dark slate roof along the long side
        const hh = H || 5.4 + R() * 2.2, walls = [[0.66, 0.64, 0.6], [0.94, 0.93, 0.89], [0.72, 0.7, 0.66], [0.62, 0.38, 0.3]], uw = R(), wc = walls[Math.floor(uw * walls.length)];
        if (HS && Lb * Wb < 1500) {   // (the builder's house: the same three draws as below, so that all else in the world stays where it was)
          // (a small footprint is a shed or a garage unless the map says it is high; its height and every house's floors are the builder's to
          // decide, by the map's height where it has one)
          const small = Lb * Wb < 45;
          HS.put({ x: bx, z: bz, L: Lb, W: Wb, ang, y0, hh: small && !H ? 0 : hh, type: small && !(H > 3.6) ? 'small' : 'house', u: [uw, R(), R()], dn: dnH, ri: riH, id: bi });
          exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 3); continue;
        }
        box(g, bx, y0 - 0.4, bz, Lb, hh + 0.4, Wb, ang, vary(wc, R, 0.05), null, true);
        if (Lb * Wb < 1500) gable(g, bx, y0 + hh, bz, Lb + 0.5, Wb + 0.5, Math.min(5, Wb * 0.55), ang, vary([0.2, 0.22, 0.26], R, 0.08), wc);
        else box(g, bx, y0 + hh, bz, Lb, 0.5, Wb, ang, [0.36, 0.37, 0.4]);
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 3);
      }
    }
    const crB1 = excl.length;

    /* ---- the pit lane right of the pit straight, the crews' boxes and the pit building's garages (on the road's height) ---- */
    if (def.pit) { const prej = root.children.length; pitLaneScenery({ R, scen, prop: (kind, x, z, yaw, col) => out.props.push({ kind, x, z, yaw: yaw || 0, col: col || 0 }), excl: exclPush, root, out, ownTex, Y: (s) => T.elevAt(s).y, spa: true, lightGarages: true });
      for (const m of root.children.slice(prej)) if (m.material === aMat) toplo(m); else if (m.isMesh && !m.material.map && m.geometry.attributes.position.count > 9000) { spaSkrite(m, T); spaRazrezi(m, 3); }
      // (where the pit lane meets the lanes out of and into the circuit: asphalt a hair under both, else the grass shows as a thin green line through the seam)
      { const gz = new GB(true); for (const d of [def.pit[1], def.pit[2]]) { const p = T.pitAt(sStart + d + (d < 0 ? 1 : -1)); if (!p) continue;
          for (let q = d - 3; q < d + 3; q += 1.5) { const at = (e, o) => { const s = sStart + e, i = T.idx(s); return [T.px[i] + T.nx[i] * o * p.sd, T.hy[i] + 0.012, T.pz[i] + T.nz[i] * o * p.sd]; }, A = at(q, p.o - 3.45), B = at(q, p.o + 3.45), C = at(q + 1.5, p.o + 3.45), D = at(q + 1.5, p.o - 3.45), uv = (e) => [e[0] / 8, -e[2] / 8];
            gz.quadUp(A, B, C, D, [TOPLO, TOPLO, TOPLO, TOPLO], [uv(A), uv(B), uv(C), uv(D)]); } } addM(gz, aMat); }
      for (let d = def.pit[1]; d <= def.pit[2]; d += 6) { const s = sAt(d), p = T.pitAt(s); if (!p) continue;   // no trees, no crowd from the rail to behind the garages
        const r = (p.o + 20 - p.wall) / 2, [x, z] = onSide(s, 1, r); exclPush(x, z, r + 2); }
      // the crews' apron as concrete in slabs: the grain of a real surface, each slab its own tone, the joints between them, darker where the cars stop
      { const ga = new GB(true), at = (i, o) => Pt(i, o, 0.027), uv = (p) => [p[0] / 5, -p[2] / 5], jt = [0.62, 0.63, 0.58], SL = 4.5;
        for (let q = def.pit[1]; q < def.pit[2]; q += 2) { const i = T.idx(sStart + q), j = T.idx(sStart + q + 2), pi = T.pitAt(i * ds), pj = T.pitAt(j * ds); if (!pi || !pj || !(pi.t > 0.999 && pj.t > 0.999)) continue;
          const e = Math.floor((q - def.pit[1]) / 6), jn = (q - def.pit[1]) % 6 >= 4;
          for (let c = 0; c < 2; c++) { const a0 = pi.o + 3.5 + c * SL, b0 = pj.o + 3.5 + c * SL, k = 1.62 + 0.2 * (crH(e + 0.5, c + 0.5, 61) - 0.5) - (c ? 0 : 0.08), cc = [k, k * 0.985, k * 0.92];
            const quad = (u0, u1, col, P0, P1) => { const A = at(P0, a0 + u0), B = at(P0, a0 + u1), C = at(P1, b0 + u1), D = at(P1, b0 + u0); ga.quadUp(A, B, C, D, [col, col, col, col], [uv(A), uv(B), uv(C), uv(D)]); };
            quad(0.06, SL, cc, i, j); quad(0, 0.06, jt, i, j);
            if (jn) { const A = at(j, a0 + 0.06), B = at(j, a0 + SL), dx = -T.tx[j] * 0.08, dz = -T.tz[j] * 0.08, up = (p, f) => [p[0] + dx * f, p[1] + 0.004, p[2] + dz * f], C = up(B, 0), D = up(A, 0), A1 = up(A, 1), B1 = up(B, 1); ga.quadUp(A1, B1, C, D, [jt, jt, jt, jt], [uv(A1), uv(B1), uv(C), uv(D)]); } } }
        const map = tex.asphalt.clone(); addM(ga, new THREE.MeshLambertMaterial({ map, vertexColors: true })); }   // (its own texture object, the same picture: concrete does not go as dark in the rain as the road, js/render.js wetMats)
      pitExcl(exclPush); }   // (nor anything on the deceleration and acceleration lanes)
    /* ---- the support pit lane (the endurance series' pits on the way down to Eau Rouge: scenery, behind the pit wall): asphalt from the wall to the
       garages of the pit buildings off the pit straight, a white line along it; the strip between the road and the wall in concrete ---- */
    {
      const edge = [new Float32Array(N), new Float32Array(N)];   // per sample and side: the distance of the garages' front from the centre line (0: none)
      for (const [bx, bz, Lb, Wb, ang, , k] of def.bld || []) { if (k !== 3 || pitZone(bx, bz)) continue;
        const i = T.nearestIdx(bx, bz), lat = (bx - T.px[i]) * T.nx[i] + (bz - T.pz[i]) * T.nz[i], sd = lat > 0 ? 1 : 0, bar = sd ? T.br[i] : T.bl[i];
        const c = Math.abs(Math.cos(ang - T.hd[i])), sn = Math.abs(Math.sin(ang - T.hd[i])), front = Math.abs(lat) - (c * Wb + sn * Lb) / 2, half = (c * Lb + sn * Wb) / 2;
        if (front - bar < 3 || front - bar > 18) continue;
        for (let d = -half; d <= half; d += ds) { const ii = T.idx(i * ds + d); edge[sd][ii] = edge[sd][ii] ? Math.min(edge[sd][ii], front) : front; } }
      const gs = new GB(true), gsl = new GB(), one = TOPLO, wl = [0.94, 0.94, 0.9];
      for (const side of [-1, 1]) { const E = edge[side2(side)], bar = side > 0 ? T.br : T.bl;
        const at = (k, o) => { const q = side * o, x = T.px[k] + T.nx[k] * q, z = T.pz[k] + T.nz[k] * q; return [x, nrGround(x, z) + 0.1, z]; };   // (above the verge)
        const nM = Math.round(18 / ds), sred = E.map((e, i) => { if (!e) return 0; let a = 0, n = 0; for (let q = -nM; q <= nM; q++) { const u = (i + q + N) % N; if (E[u]) { a += (bar[u] + E[u] - 0.1) / 2; n++; } } return clamp(a / n, bar[i] + 1, e - 1); });   // (the lane's middle as a mean over 36 m: the line runs on where the garages' fronts step)
        for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (!E[i] || !E[j]) continue;
          const A = [bar[i] + 0.3, sred[i], E[i] + 2.2], B = [bar[j] + 0.3, sred[j], E[j] + 2.2];   // (from the wall's back to under the garages: a building stands a little askew to the road, no grass shows before its far corner)
          const a = A.map(o => at(i, o)), b = B.map(o => at(j, o)), uv = (p) => [p[0] / 8, -p[2] / 8];
          for (let c = 0; c < 2; c++) gs.quadUp(a[c], a[c + 1], b[c + 1], b[c], [one, one, one, one], [uv(a[c]), uv(a[c + 1]), uv(b[c + 1]), uv(b[c])]);
          const la = sred[i], lb = sred[j], l0 = at(i, la - 0.08), l1 = at(i, la + 0.08), l2 = at(j, lb + 0.08), l3 = at(j, lb - 0.08); for (const p of [l0, l1, l2, l3]) p[1] += 0.012;
          gsl.quadUp(l0, l1, l2, l3, [wl, wl, wl, wl]);
          if (i % 5 === 0) { const [x, , z] = a[1]; exclPush(x, z, (E[i] - bar[i]) / 2 + 3); } } }   // (no trees, no crowd on the lane)
      addM(gs, aMat); addM(gsl, lMat);
      const gc = new GB(true), cc = [1.16, 1.15, 1.12].map((v, c) => v * TOPLO[c]), sw = [new Uint8Array(N), new Uint8Array(N)];
      for (const [a, b, sd] of def.walls || []) for (let d = a; d <= b; d += ds) sw[side2(sd)][T.idx(sAt(d))] = 1;
      for (const side of [-1, 1]) { const SW = sw[side2(side)], bar = side > 0 ? T.br : T.bl;
        const row = (k) => { const vr = spaVerge(k, side), b = bar[k] - 0.2;
          return [w, (w + b) / 2, b].map(o => { let m = 0; while (m < vr.length - 2 && vr[m + 1][0] < o) m++; const p = vr[m], q = vr[m + 1];
            return Pt(k, side * o, p[1] + (q[1] - p[1]) * clamp((o - p[0]) / Math.max(1e-3, q[0] - p[0]), 0, 1) + 0.03); }); };
        for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (!SW[i] || !SW[j]) continue;
          const A = row(i), B = row(j), uv = (p) => [p[0] / 8, -p[2] / 8];
          for (let c = 0; c < 2; c++) gc.quadUp(A[c], A[c + 1], B[c + 1], B[c], [cc, cc, cc, cc], [uv(A[c]), uv(A[c + 1]), uv(B[c + 1]), uv(B[c])]); } }
      addM(gc, aMat);
    }

    // (within m of a service road's middle line: def.yard)
    const naVrsti = (V, x, z, m) => V.some(r => { if (r[0]) return false; for (let k = 1; k + 3 < r.length; k += 2) { const ax = r[k], az = r[k + 1], dx = r[k + 2] - ax, dz = r[k + 3] - az, f = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(ax + dx * f - x, az + dz * f - z) < m) return true; } return false; });
    const naServisni = (x, z, m) => naVrsti(def.yard || [], x, z, m);

    /* ---- the mouths of the underpasses (def.portals: OpenStreetMap's tunnels under the circuit). The ground's cells are too coarse for the
       ramps down to them, so nothing is cut: where the ground lies below the road the opening shows in its concrete front, elsewhere only what
       stands over the ground: the even parapet round the ramp, closed across its deep end, and the ramp's floor going dark between its walls ---- */
    if (def.portals) {
      const cw = [0.66, 0.66, 0.64], ct = [0.76, 0.76, 0.73], sw = [0.36, 0.37, 0.31], st = [0.55, 0.55, 0.5], dk = [0.2, 0.21, 0.22], gp = new Chunks(256), ge = new Chunks(256, true), uvg = (p) => [p[0] / 14, -p[2] / 14];
      const niz = opts.tier === 0;   // (longer pieces of wall without the streaks and the joints, no grass against the walls by the service roads)
      // a length of concrete wall from A to B ([x, ground, z]), its top at tA and tB: left out in the weather, darker at the foot and in streaks under the pale cap, which is a little wider
      // than the wall and throws the rain off; a thin joint where the next length begins. k0: its tone; e0, e1: an end to close
      const kos = (A, B, tA, tB, k0, e0, e1) => {
        const dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1, ex = -dz / l * 0.15, ez = dx / l * 0.15, I = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], g = gp.get(I[0], I[2]), nS = niz ? 1 : Math.max(1, Math.round(l / 1.4));
        const v = (e, s, h) => { const u = h > 1 ? 1.5 : h < 0 ? 1.06 : 1, k = h < 0 ? -1 - h : h; return [A[0] + dx * e + ex * s * u, k ? lerp(tA, tB, e) - (k === 1 || k === 2 ? 0.14 : 0) : lerp(A[1], B[1], e) - 0.5, A[2] + dz * e + ez * s * u]; };   // h: 0 the foot, 1 under the cap, 2 and 3 the cap's lower and upper edge (-1, -2: the foot and under the cap, a finger before the face)
        const ca = (e, h) => { const w = crH(A[0] + dx * e, A[2] + dz * e, 78), k = k0 * (h ? 0.68 - 0.2 * w * w : 0.44 + 0.06 * w); return [cw[0] * k * 1.03, cw[1] * k * (h ? 1 : 1.03), cw[2] * k * (h ? 0.95 : 0.88)]; }, t = ct.map(q => q * k0 * 0.92), u = ct.map(q => q * k0 * 0.74), fu = cw.map(q => q * k0 * 0.3), jw = 0.035 / l;
        for (const s of [-1, 1]) {
          for (let q = 0; q < nS; q++) { const a = q / nS, b = (q + 1) / nS; g.quadO(v(a, s, 0), v(b, s, 0), v(b, s, 1), v(a, s, 1), cw, I, null, [ca(a, 0), ca(b, 0), ca(b, 1), ca(a, 1)]); }
          if (!e0 && !niz) g.quadO(v(0, s, -1), v(jw, s, -1), v(jw, s, -2), v(0, s, -2), fu, I);
          g.quadO(v(0, s, 2), v(1, s, 2), v(1, s, 3), v(0, s, 3), u, I);
        }
        g.quadUp(v(0, -1, 3), v(1, -1, 3), v(1, 1, 3), v(0, 1, 3), [t, t, t, t]);
        for (const e of [0, 1]) if (e ? e1 : e0) g.quadO(v(e, -1, 0), v(e, 1, 0), v(e, 1, 3), v(e, -1, 3), cw, I, null, [ca(e, 0), ca(e, 0), ca(e, 1), ca(e, 1)]);
      }, tonZ = (p) => 0.74 + 0.07 * crH(p[0], p[2], 75) + 0.08 * P.n3(p[0], p[2]);
      for (const [x, z, ux, uz, W, H] of def.portals) {
        const g = gp.get(x, z), vx = -uz, vz = ux, ang = Math.atan2(vz, vx), y = nrGround(x + ux, z + uz), n = nrNear(x, z), op = n.i >= 0 ? clamp(T.hy[n.i] - y - 0.3, 0, H) : 0, open = op > 1.2;
        const L = open ? 8.8 : 13.2, hs = W / 2 + 0.35, yL = nrGround(x + ux * L, z + uz * L), at = (o, e) => { const px = x + ux * o + vx * e, pz = z + uz * o + vz * e; return [px, nrGround(px, pz), pz]; };
        if (open) {
          const y1 = Math.min(y, nrGround(x + vx * W / 2, z + vz * W / 2), nrGround(x - vx * W / 2, z - vz * W / 2));
          box(g, x - ux * 0.25, y1 - 0.5, z - uz * 0.25, W + 1, y + op + 0.7 - y1 + 0.5, 0.5, ang, sw, st); box(g, x + ux * 0.02, y - 0.3, z + uz * 0.02, W, op + 0.3, 0.06, ang, dk, dk);
        }
        // the floor, darker towards the mouth: one even slab, straight from wall to wall; along each wall it lies as much above the straight ramp between its ends (C: the ground at its corners)
        // as the folds of the ground under it ask for (R; the widest of two steps each way, then evened out: never under the ground); its outer edge is closed down to the ground
        const nO = Math.round(L / 1.1), N = 4 * nO, C = [at(0, -W / 2)[1], at(0, W / 2)[1], at(L, W / 2)[1], at(L, -W / 2)[1]], c = (a) => { const k = lerp(0.16, 0.6, sstep(0, nO * 0.8, a)); return [k * 1.03, k * 1.01, k * 0.96]; };
        const ba = (r, s) => lerp(lerp(C[0], C[1], s), lerp(C[3], C[2], s), r), R = [], F = [];
        for (let a = 0; a <= N; a++) { const u = (s) => Math.max(0, at(L * a / N, (s - 0.5) * W)[1] - ba(a / N, s)), h = [u(0), u(1)]; let m = 0; for (let b = 1; b < 12; b++) m = Math.max(m, u(b / 12) - lerp(h[0], h[1], b / 12)); R.push(h.map(v => v + m)); }
        for (let a = 0; a <= nO; a++) F.push([0, 1].map(s => {
          const p = at(L * a / nO, (s - 0.5) * W), j0 = Math.max(0, 4 * a - 4), j1 = Math.min(N, 4 * a + 4); let h = 0;
          for (let j = j0; j <= j1; j++) { let m = 0; for (let i = Math.max(0, j - 8); i <= Math.min(N, j + 8); i++) m = Math.max(m, R[i][s]); h += m / (j1 - j0 + 1); }
          p[1] = ba(a / nO, s) + h + 0.05; return p; }));
        for (let a = 0; a < nO; a++) g.quadUp(F[a][0], F[a][1], F[a + 1][1], F[a + 1][0], [c(a), c(a), c(a + 1), c(a + 1)]);
        { const [A, B] = F[nO], k = c(nO), u = k.map(v => v * 0.7); g.quadO([A[0], C[3] - 0.4, A[2]], [B[0], C[2] - 0.4, B[2]], B, A, cw, at(L / 2, 0), null, [u, u, k, k]); }
        // the walls: one even top from end to end, falling to the ground where the ramp comes up to it
        const ht = (o) => lerp(y, yL, o / L) + (open ? lerp(op + 0.7, 0.5, o / L) : 1.05 - 0.6 * sstep(L - 3, L, o)), nL = niz ? 2 : open ? 3 : 4, nW = niz ? 1 : Math.max(2, Math.round(W / 3.4));
        const tp = (r, p, e) => { const a = Math.min(nO - 1, Math.floor(r * nO)), s = e > 0 ? 1 : 0; return Math.max(ht(L * r), p[1] + 0.35, lerp(F[a][s][1], F[a + 1][s][1], r * nO - a) + 0.35); };
        for (const e of [-hs, hs]) for (let q = 0; q < nL; q++) { const A = at(L * q / nL, e), B = at(L * (q + 1) / nL, e); kos(A, B, tp(q / nL, A, e), tp((q + 1) / nL, B, e), tonZ(A), open && !q, q === nL - 1); }
        if (!open) for (let q = 0; q < nW; q++) { const A = at(0, lerp(-hs, hs, q / nW)), B = at(0, lerp(-hs, hs, (q + 1) / nW)), t = Math.max(tp(0, A, -hs), tp(0, B, hs)) + 0.01; kos(A, B, t, t, tonZ(A), !q, q === nW - 1); }
        if (open) {   // the earth over the tunnel, from the front's top back to where the ground is as high (else the front stood bare on the bank)
          let p0 = null, qc = 0; const c = W / 2 + 0.5;
          // (where a service road of def.yard crosses over the tunnel, the earth comes down to the ground by its edge: the road lies on the ground, not under the earth)
          for (let q = 3; q <= 24 && !qc; q++) for (const e of [-c, 0, c]) if (naServisni(x - ux * q + vx * e, z - uz * q + vz * e, 2.6)) qc = q;
          const gc = qc ? Math.min(...[-c, 0, c].map(e => nrGround(x - ux * qc + vx * e, z - uz * qc + vz * e))) - 0.06 : 0;
          for (let q = 0; q <= 24; q += 3) {
            const bx = x - ux * (q + 0.25), bz = z - uz * (q + 0.25), row = [], ht = qc ? lerp(y + op, gc, Math.min(1, q / qc)) : y + op; if (q && nrNear(bx, bz).dd < 3) break;
            let hi = 0;
            for (const s of [-1, 1]) { const at = (e) => nrGround(bx + vx * s * e, bz + vz * s * e); let e = c, d = ht - at(c); if (d > 0) { for (let m = 0; m < 6; m++) e = c + 1.3 * Math.max(0, ht - at(e)); } hi = Math.max(hi, d);
              const A = [bx + vx * s * c, d > 0 ? ht : at(c) - 0.05, bz + vz * s * c], B = [bx + vx * s * e, at(e) - 0.05, bz + vz * s * e]; if (s < 0) row.push(B, A); else row.push(A, B); }
            if (p0) for (let k = 0; k < 3; k++) { const Q = [p0[k], p0[k + 1], row[k + 1], row[k]]; ge.get(bx, bz).quadUp(...Q, Q.map(v => nrGCol(v[0], v[2])), Q.map(uvg)); }
            p0 = row; if (hi <= 0) break;
          }
        }
        exclPush(x + ux * L / 2, z + uz * L / 2, Math.max(W / 2, L / 2) + 1.5);
      }
      // the walls (def.zidovi), 1 m over the ground, the top an even line, the ground's small steps (its cells) smoothed out along the wall. Away from the pits they hold the bank: the grass
      // lies against them on the higher side up to a hand under the cap and runs out over 4 m (round 21: bare on both sides they stood in the meadow like a board fence)
      for (const L of def.zidovi || []) {
        const Q = [];
        for (let k = 0; k < L.length - 2; k += 2) { const ax = L[k], az = L[k + 1], dx = L[k + 2] - ax, dz = L[k + 3] - az, n = Math.max(1, Math.round(Math.hypot(dx, dz) / (niz ? 7.6 : 3.8))); for (let m = 0; m < n; m++) Q.push([ax + dx * m / n, 0, az + dz * m / n]); }
        Q.push([L[L.length - 2], 0, L[L.length - 1]]); for (const p of Q) p[1] = nrGround(p[0], p[2]);
        const nQ = Q.length, top = Q.map((p, k) => { let v = 0, c = 0; const h = Math.min(niz ? 4 : 8, k, nQ - 1 - k); for (let e = -h; e <= h; e++) { const o = Q[k + e]; v += o[1] * (h + 1 - Math.abs(e)); c += h + 1 - Math.abs(e); } return clamp(v / c + 1, p[1] + 0.5, p[1] + 1.9); });
        for (let m = 0; m < nQ - 1; m++) kos(Q[m], Q[m + 1], top[m], top[m + 1], tonZ(Q[m]), !m, m === nQ - 2);
        if (niz || Q.some(p => pitZone(p[0], p[2]))) continue;
        const nor = Q.map((p, k) => { const a = Q[Math.max(0, k - 1)], b = Q[Math.min(nQ - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; });
        let hi = 0; Q.forEach((p, k) => { const [nx, nz] = nor[k], a = [p[0] + nx * 4, p[2] + nz * 4], b = [p[0] - nx * 4, p[2] - nz * 4]; hi += nrGround(...a) - nrGround(...b) + 0.04 * (nrNear(...a).dd - nrNear(...b).dd); });   // (level ground: on the side away from the road)
        const sb = hi < 0 ? -1 : 1, E = Q.map((p, k) => {
          const [nx, nz] = nor[k], h = top[k] - 0.1 - p[1], r = 3.2 + 1.2 * P.n4(p[0], p[2]), q = (o) => [p[0] + nx * sb * o, p[2] + nz * sb * o], pr = k > 0 && k < nQ - 1 && ![0.5, 2, 3.5].some(o => naServisni(...q(o), 1) || (OK && OK.on(...q(o), 0.6)));   // (none over a way or a service road)
          return [0.1, r * 0.45, r].map((o, e) => { const [a, b] = q(o), y = nrGround(a, b); return [a, e === 2 || !pr ? y - 0.05 : Math.max(y + 0.02, e ? lerp(p[1] + h, nrGround(...q(r)), 0.52) : p[1] + h), b]; }); });
        for (let m = 0; m < nQ - 1; m++) for (let e = 0; e < 2; e++) { const V = [E[m][e], E[m][e + 1], E[m + 1][e + 1], E[m + 1][e]]; ge.get(V[0][0], V[0][2]).quadUp(...V, V.map(p => nrGCol(p[0], p[2])), V.map(uvg)); }
      }
      ge.addTo(root, gMat, false, true);
      gp.addTo(root, lMat, true, true);
    }

    /* ---- the Eau Rouge brook (def.brook: its course, rust-brown with iron): water on the valley floor between muddy banks, through culverts under
       the road and the service roads beside it (concrete headwalls where it goes in and out); only near the track, where the ground is built ---- */
    let inBrook = () => false;   // (x, z, r): within r of the water (the fans' tents and cars keep out of it)
    if (def.brook) {
      const pts = [];   // the course resampled every 3 m
      for (let k = 0; k < def.brook.length - 1; k++) { const [ax, az] = def.brook[k], [bx, bz] = def.brook[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 3));
        for (let m = 0; m < n; m++) pts.push([ax + (bx - ax) * m / n, az + (bz - az) * m / n]); }
      pts.push(def.brook[def.brook.length - 1]);
      const sir = (k, sd, o) => 1 + 0.34 * Math.sin(k * 0.83 + sd * 1.9 + o) + 0.2 * Math.sin(k * 1.97 - sd * 2.7 + o * 3);   // (the banks wander: no two metres of the water are as wide)
      const wg = new Chunks(256, true), bg = new Chunks(256), HW = 1.1, BW = 1.9, mud = [0.33, 0.25, 0.18], mud2 = [0.3, 0.34, 0.17], rust = [0.34, 0.215, 0.12], deep = [0.17, 0.125, 0.08];
      const under = (x, z) => { const n = nrNear(x, z); return n.i >= 0 && (n.dd < 2.5 || (n.dd < 40 && naServisni(x, z, 3))); }, far = (x, z) => nrDist(x, z) > 240;
      const cul = []; for (let k = 0; k < pts.length - 1; k++) if (under(pts[k][0], pts[k][1]) !== under(pts[k + 1][0], pts[k + 1][1])) cul.push(pts[k]);   // (the culverts' mouths: white water by them)
      // (across the water at a point of the course: halfway between its two legs, so that the bank and the water have no gap at a bend)
      const prec = (k, nx, nz) => { const a = pts[k - 1], b = pts[k], c = pts[k + 1]; if (!a || !c) return [nx, nz];
        const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, mx = -(b[1] - a[1]) / l1 - (c[1] - b[1]) / l2, mz = (b[0] - a[0]) / l1 + (c[0] - b[0]) / l2, q = Math.max(0.6, mx * nx + mz * nz); return [mx / q, mz / q]; };
      let dist = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], ua = under(ax, az), ub = under(bx, bz), d0 = dist; dist += Math.hypot(bx - ax, bz - az);
        if (far(ax, az) || far(bx, bz)) continue;
        if (ua !== ub) {   // a culvert mouth: a concrete headwall across the water where the brook goes under the road
          const [cx, cz] = ua ? [bx, bz] : [ax, az], hd = Math.atan2(bz - az, bx - ax), y = nrGround(cx, cz);
          box(scen.get(cx, cz), cx, y - 0.6, cz, 0.5, 1.5, 4.2, hd, [0.62, 0.62, 0.6], [0.7, 0.7, 0.68]); exclPush(cx, cz, 3); }
        if (ua || ub) continue;
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, M0 = prec(k, nx, nz), M1 = prec(k + 1, nx, nz);
        const Pb = (x, z, o, dy) => { const M = x === ax && z === az ? M0 : M1, X = x + M[0] * o, Z = z + M[1] * o; return [X, nrGround(X, Z) + dy, Z]; };
        const g = wg.get(ax, az), ha = [-1, 1].map(s => HW * sir(k, s, 0)), hb = [-1, 1].map(s => HW * sir(k + 1, s, 0)), ba = [-1, 1].map((s, e) => ha[e] + (BW - HW) * sir(k, s, 1.3)), bb = [-1, 1].map((s, e) => hb[e] + (BW - HW) * sir(k + 1, s, 1.3)), w0 = Pb(ax, az, -ha[0], 0.07), m0 = Pb(ax, az, 0, 0.07), w1 = Pb(ax, az, ha[1], 0.07), w2 = Pb(bx, bz, hb[1], 0.07), m1 = Pb(bx, bz, 0, 0.07), w3 = Pb(bx, bz, -hb[0], 0.07);
        const st = Math.max(clamp((nrGround(ax, az) - nrGround(bx, bz)) / l / 0.1, 0, 1), cul.some(c => (c[0] - ax) ** 2 + (c[1] - az) ** 2 < 49) ? 0.8 : 0), S2 = 2 * Math.round(st * 10), d1 = d0 + l;   // (steep, or by a culvert: white water)
        g.quadUp(w0, m0, m1, w3, [rust, deep, deep, rust], [[S2, d0], [S2 + 0.5, d0], [S2 + 0.5, d1], [S2, d1]]); g.quadUp(m0, w1, w2, m1, [deep, rust, rust, deep], [[S2 + 0.5, d0], [S2 + 1, d0], [S2 + 1, d1], [S2 + 0.5, d1]]);   // (the iron-red shallows at the sides, darker in the middle)
        const b = bg.get(ax, az);
        for (const sd of [-1, 1]) b.quadUp(Pb(ax, az, sd * ha[side2(sd)], 0.06), Pb(ax, az, sd * ba[side2(sd)], 0.05), Pb(bx, bz, sd * bb[side2(sd)], 0.05), Pb(bx, bz, sd * hb[side2(sd)], 0.06), [mud, mud2, mud2, mud]);
        if (k % 2 === 0) exclPush(ax, az, BW + 0.8);   // (no tree in the water)
        CR.block((ax + bx) / 2, (az + bz) / 2, l + 0.4, BW * 2 + 0.6, Math.atan2(dz, dx));   // (nobody standing in it)
      }
      out.dyn.brook = { uT: { value: 0 } }; wg.addTo(root, spaPotok(brookMat(out.dyn.brook)), false, true);
      bg.addTo(root, matV, false, true);
      const bh = new Map(); for (const [x, z] of pts) { const k = Math.floor(x / 16) + ',' + Math.floor(z / 16); let Lc = bh.get(k); if (!Lc) bh.set(k, Lc = []); Lc.push(x, z); }
      inBrook = (x, z, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const Lc = bh.get((Math.floor(x / 16) + a) + ',' + (Math.floor(z / 16) + b)); if (Lc) for (let q = 0; q < Lc.length; q += 2) if ((x - Lc[q]) ** 2 + (z - Lc[q + 1]) ** 2 < (r + BW) ** 2) return true; } return false; };
    }

    /* ---- marshal posts (the real ones, OpenStreetMap: numbered in the order of the lap, moved out behind the barrier where they would stand in front
       of it): a small white cabin on a plinth under an orange roof, its number and two amber lights facing the road; braking boards 300 / 200 / 100 m
       before the heavy stops; the corner names ---- */
    const numTex = ownTex(nrNumTex()), numC = new Chunks(512, true);
    const postsAt = [];   // (the posts' places: js/world-spa-dan.js sets their kit beside them)
    const post = (x, z, i, side, num) => {
      postsAt.push([x, z, i, side]);
      const y = nrGround(x, z), g = scen.get(x, z), hd = T.hd[i], tx = T.tx[i], tz = T.tz[i], nx = T.nx[i] * side, nz = T.nz[i] * side;
      box(g, x, y - 0.3, z, 2.3, 0.75, 2.1, hd, [0.52, 0.53, 0.56]);   // the plinth
      box(g, x, y + 0.45, z, 2.0, 2.0, 1.8, hd, [0.95, 0.95, 0.93], null, true);   // the cabin
      box(g, x - nx * 0.25, y + 2.45, z - nz * 0.25, 2.5, 0.16, 2.5, hd, [0.93, 0.44, 0.09], [0.98, 0.5, 0.12]);   // its roof, overhanging towards the road
      box(g, x - nx * 0.92, y + 1.2, z - nz * 0.92, 1.4, 0.7, 0.06, hd, [0.18, 0.24, 0.32], null, true);   // the window
      for (const a of [-0.12, 0.12]) box(g, x - tx * side * (0.72 + a) - nx * 0.95, y + 2.05, z - tz * side * (0.72 + a) - nz * 0.95, 0.12, 0.12, 0.04, hd, [1, 0.74, 0.12], null, true);   // the amber lights
      const [u0, v0, u1, v1] = nrNUV((num - 1) % 128), lx = tx * side * 0.26, lz = tz * side * 0.26, px = x - nx * 0.93, pz = z - nz * 0.93;   // the number beside them, facing the road
      numC.get(px, pz).quadO([px + lx, y + 1.62, pz + lz], [px - lx, y + 1.62, pz - lz], [px - lx, y + 2.14, pz - lz], [px + lx, y + 2.14, pz + lz], W1, [x, y + 1.8, z], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      exclPush(x, z, 4); };
    const postMv = new Map();   // (the posts moved out of an access road's way: OpenStreetMap's point -> the sample they stand at)
    const postOff = (i, side) => { for (const d of [3, -3, 4, -4, 5, -5, 6, -6, 8, -8, 10, -10, 12, -12]) { const j = (((i + d) % N) + N) % N, q = onSide(j * ds, side, 2.4); if (!naCesti(q[0], q[1], 2.2) && !excluded(q[0], q[1])) return [q[0], q[1], j]; } return null; };
    { const ps = (def.posts || []).map(([px, pz]) => { const i = T.nearestIdx(px, pz); return [px, pz, i, dS(i * ds)]; }).sort((a, b) => a[3] - b[3]);
      let np = 0;
      for (const [px, pz, i] of ps) {
        const lat = (px - T.px[i]) * T.nx[i] + (pz - T.pz[i]) * T.nz[i], side = lat > 0 ? 1 : -1, bar = side > 0 ? T.br[i] : T.bl[i];
        const [x, z] = Math.abs(lat) < bar + 2.4 ? onSide(i * ds, side, 2.4) : [px, pz]; scen.get(x, z);
        if (excluded(x, z)) continue;
        const m = naCesti(x, z, 2.2) ? postOff(i, side) : null;   // (a post in an access road's way stands beside its mouth: the same number)
        if (m) { postMv.set(px + ',' + pz, m[2]); post(m[0], m[1], m[2], side, ++np); } else post(x, z, i, side, ++np);
      } }
    for (const n of ['La Source', 'Les Combes', 'Bruxelles', 'Bus Stop']) { const d = nameD(n); if (d == null) continue;   // braking boards before the heavy stops
      for (let k = 3; k >= 1; k--) { const s = sAt(d - k * 100); signPost(s, roomSide(s), 1.4, k - 1, 1.5, 0.7, 0.9); } }
    T.names.forEach((q, k) => { const s = sAt(q.d - 55); signPost(s, roomSide(s), 1.6, 20 + k, 3.2, 0.8, 1.2); });
    for (const z of T.drs || []) { const s = sAt(z.act), side = roomSide(s); if (side > 0 && def.pit && T.pitAt(s)) continue; signPost(s, side, 1.4, 3, 2.4, 1.0, 1.6); }   // DRS boards where each zone opens

    /* ---- the TV cameras (on a scaffold tower on the outside of the famous corners: the cameraman at his camera under a sunshade), big video
       screens across the track from the grandstands (no advertising boards along the rails: no source for them), and the marshals in
       orange at their posts, a flag in hand (both of them figures of the instanced crowd: filming, waving a flag) ---- */
    {
      const free = (x, z, r) => !excluded(x, z) && !naCesti(x, z, r) && nrSlope(x, z) < 0.45 && nrNear(x, z).dd > r;   // (clear of other scenery, not on a steep bank, not near another leg)
      const place = (d0, side, extra, r) => { for (const dd of [0, 12, -12, 24, -24, 40, -40]) { const p = onSide(sAt(d0 + dd), side, extra); if (free(p[0], p[1], r)) return p; } return null; };
      const outside = (d) => { let k = 0; for (let e = -40; e <= 40; e += 4) k += T.k[T.idx(sAt(d + e))]; return k > 0 ? -1 : 1; };   // (the outside of the bend around d)
      const person = (x, y, z, fx, fz, col, pose) => { CR.ppl.put(x, y, z, Math.atan2(fx, fz), 0.98, 1, col, pose + crH(x, z, 9) * 0.998, Math.floor(crH(x, z, 11) * 4) + 4 * Math.floor(crH(x, z, 10) * 256)); CR.n++; };
      const grey = [0.6, 0.62, 0.64], dark = [0.17, 0.18, 0.2], plank = [0.42, 0.34, 0.24];
      for (const [n, dd] of [['La Source', 10], ['Raidillon', 25], ['Les Combes', 0], ['Pouhon', 0], ['Blanchimont', 30], ['Bus Stop', -25]]) {   // the TV towers
        const d = nameD(n); if (d == null) continue;
        let side = outside(d + dd), p = place(d + dd, side, 6.5, 4);
        if (!p) { side = -side; p = place(d + dd, side, 6.5, 4); } if (!p) continue;
        const [x, z, i] = p, g = scen.get(x, z), y = nrGround(x, z), H = 4.4, hd = T.hd[i], c = Math.cos(hd), sn = Math.sin(hd);
        const at = (a, b) => [x + c * a - sn * b, z + sn * a + c * b];   // a along the track, b across (+b: the track's +n side)
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [lx, lz] = at(a, b); cyl(g, lx, y - 0.1, lz, 0.07, H + 1.15, 5, grey); }   // (the legs run up into the railing)
        for (const hy of [1.4, 2.9]) for (const [a, b, rot] of [[0, -1, 0], [0, 1, 0], [-1, 0, Math.PI / 2], [1, 0, Math.PI / 2]]) { const [lx, lz] = at(a, b); box(g, lx, y + hy, lz, 2.0, 0.07, 0.07, hd + rot, grey); }
        box(g, x, y + H, z, 2.6, 0.16, 2.6, hd, plank, [0.5, 0.41, 0.3]);                                          // the platform
        for (const [a, b, rot] of [[0, -1.25, 0], [0, 1.25, 0], [-1.25, 0, Math.PI / 2], [1.25, 0, Math.PI / 2]]) { const [lx, lz] = at(a, b); box(g, lx, y + H + 0.95, lz, 2.5, 0.06, 0.06, hd + rot, grey); }   // the railing
        { const [lx, lz] = at(0.6, 0.6 * side); cyl(g, lx, y + H, lz, 0.04, 2.5, 4, grey); cone(g, lx, y + H + 2.15, lz, 1.35, 0.5, 8, [0.95, 0.44, 0.1], [0.97, 0.97, 0.95], 0); }   // the sunshade
        const tf = -side, [cx, cz] = at(0, 0.55 * tf), [mx, mz] = at(0.1, -0.35 * tf), ny = T.nx[i] * tf, nz = T.nz[i] * tf;   // the camera on its tripod at the front rail, the cameraman behind it
        for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; cyl(g, cx + Math.cos(a) * 0.28, y + H + 0.08, cz + Math.sin(a) * 0.28, 0.025, 1.25, 3, dark, null, 0.02); }
        box(g, cx, y + H + 1.3, cz, 0.72, 0.36, 0.3, Math.atan2(nz, ny), dark, [0.25, 0.26, 0.28]);
        cyl(g, cx + ny * 0.45, y + H + 1.4, cz + nz * 0.45, 0.12, 0.12, 6, [0.08, 0.08, 0.09]);
        person(mx, y + H + 0.08, mz, ny, nz, [0.13, 0.3, 0.62], 3);
        exclPush(x, z, 4.5); CR.avoid(x, z, 2.4);
      }
      const scrTex = ownTex(spaScreenTex()), scrG = new GB(true);   // the big screens: across the track from the grandstands, facing them
      for (const [d0, sg] of [[1150, -1], [620, -1], [276, -1]]) {   // (the grandstand's distance and side: Raidillon, the descent, La Source; the pit straight's is the live one, js/world-zaslon.js)
        const p = place(d0, -sg, 5.5, 5); if (!p) continue;
        const [x, z, i] = p, g = scen.get(x, z), y = nrGround(x, z), Wsc = 7.2, Hs = 4.05, y0 = y + 3.2, fx = T.nx[i] * sg, fz = T.nz[i] * sg, ux = -fz, uz = fx;
        for (const o of [-Wsc / 2 + 0.5, Wsc / 2 - 0.5]) box(g, x + ux * o - fx * 0.3, y - 0.2, z + uz * o - fz * 0.3, 0.3, y0 - y + Hs + 0.2, 0.3, Math.atan2(uz, ux), dark);
        box(g, x - fx * 0.12, y0 - 0.25, z - fz * 0.12, Wsc + 0.5, Hs + 0.5, 0.35, Math.atan2(uz, ux), dark, [0.25, 0.26, 0.28]);   // the frame
        for (const f of [1, -1]) {   // the picture on both sides (read the right way round from either)
          const o = f > 0 ? 0.07 : -0.31, A = [x + fx * o - ux * f * Wsc / 2, y0, z + fz * o - uz * f * Wsc / 2], B = [x + fx * o + ux * f * Wsc / 2, y0, z + fz * o + uz * f * Wsc / 2];
          scrG.quadO(A, B, [B[0], y0 + Hs, B[2]], [A[0], y0 + Hs, A[2]], W1, [x - fx * f, y0 + Hs / 2, z - fz * f], [[1, 0], [0, 0], [0, 1], [1, 1]]);
        }
        exclPush(x, z, 6); CR.avoid(x, z, 4);
      }
      if (!scrG.empty) { const m = addM(scrG, new THREE.MeshBasicMaterial({ map: scrTex, color: 0xe6e6e6 })); if (m) m.castShadow = false; }
      for (const [px, pz] of def.posts || []) {   // the marshals at their posts: two in orange, one with a flag
        const i0 = T.nearestIdx(px, pz), lat = (px - T.px[i0]) * T.nx[i0] + (pz - T.pz[i0]) * T.nz[i0], side = lat > 0 ? 1 : -1, mv = postMv.get(px + ',' + pz), i = mv == null ? i0 : mv;   // (beside a post moved out of an access road's way)
        const [x, z] = onSide(i * ds, side, 1.1), fx = -T.nx[i] * side, fz = -T.nz[i] * side, y = nrGround(x, z);
        if (nrSlope(x, z) > 0.6) continue;
        for (const [d, pose] of [[2.6, 5], [-1.2, 0]]) { const qx = x + T.tx[i] * d, qz = z + T.tz[i] * d; if (!naCesti(qx, qz, -1.2)) person(qx, y, qz, fx, fz, [0.98, 0.5, 0.08], pose); }   // (never on an access road)
        CR.avoid(x, z, 3.5);
      }
    }

    /* ---- spectators on the grass banks at the famous places, fans' tents and cars in the woods behind the bigger crowds, catch fences in front ---- */
    const FANS = { 'La Source': 3, 'Eau Rouge': 3, 'Raidillon': 3, 'Kemmel': 1, 'Les Combes': 2, 'Malmedy': 1, 'Bruxelles': 2, 'Kratki levi': 1, 'Pouhon': 3, 'Fagnes': 2, 'Campus': 1, 'Dolgi desni': 2, 'Blanchimont': 2, 'Bus Stop': 3 };
    const tcols = [[0.85, 0.16, 0.14], [0.15, 0.36, 0.8], [0.95, 0.75, 0.12], [0.2, 0.62, 0.3], [0.92, 0.92, 0.9], [0.55, 0.3, 0.7]];
    let nFans = 0; const crE0 = excl.length;
    // the ways to the houses (def.yard rows from def.houseWays on: OpenStreetMap, drawn by yardWorld in js/world.js): the fans' camp keeps off them
    const waySeg = []; if (def.houseWays >= 0) for (const w of (def.yard || []).slice(def.houseWays)) if (w[0] < 2) for (let j = 1; j + 3 < w.length; j += 2) waySeg.push([w[j], w[j + 1], w[j + 2] - w[j], w[j + 3] - w[j + 1], w[0] ? 1 : 2]);
    const onWay = (x, z, r) => { for (const [ax, az, ux, uz, hw] of waySeg) { const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))), dx = x - ax - ux * t, dz = z - az - uz * t;
      if (dx * dx + dz * dz < (hw + r) * (hw + r)) return true; } return false; };
    for (const q of T.names) {
      const wgt = FANS[q.n]; if (!wgt) continue;
      const sm = sAt(q.d), side = roomSide(sm), half = 18 + wgt * 12;
      for (let s = sm - half; s < sm + half; s += 1.15) for (let row = 0; row < wgt; row++) {
        if (R() > 0.72 - row * 0.12) continue;
        const ex = 2.4 + row * 1.2 + (R() - 0.5) * 0.4, [x, z] = onSide(s, side, ex); if (nrNear(x, z).dd < 1.2 || nrSlope(x, z) > 0.8) continue;
        const sc = fans[Math.floor(R() * fans.length)]; R();
        crowdAt(CR, s, side, ex, x, z, { col: sc, sit: 0.25, flag: 0.08 }, row, (a, b) => nrNear(a, b).dd >= 1.2 && nrSlope(a, b) <= 0.8); nFans++;
      }
      for (let ii = T.idx(sm - half - 6), n = 0; n < (2 * half + 12) / ds; n++, ii = (ii + 1) % N) if (!fence[side2(side)][ii]) fence[side2(side)][ii] = 1;
      if (wgt >= 2) for (let k = 0; k < wgt * 5; k++) {   // camping in the woods behind the crowd
        const s = sm + (R() - 0.5) * half * 2, [x, z, i] = onSide(s, side, 9 + R() * 22); if (nrSlope(x, z) > 0.45 || inBrook(x, z, 3)) continue;
        const way = onWay(x, z, 3.2) || (OK && OK.on(x, z, 2)) || nrNear(x, z).dd < 4 || inHall(x, z, 4);   // (on a way to a house, in or against a hall, or within 4 m of the barrier of another part of the track: no camp there; the random stream runs on as before)
        if (R() < 0.55) { const rot = T.hd[i] + (R() - 0.5) * 0.6, col = tcols[Math.floor(R() * tcols.length)]; if (!way) tent(x, z, rot, col); }
        else { const rot = T.hd[i] + (R() - 0.5) * 0.8, col = vary(fans[Math.floor(R() * fans.length)], R, 0.2); if (!way) carPk(x, z, rot, col); }
      }
      const [ex, ez] = onSide(sm, side, 14); exclPush(ex, ez, half + 10);
    }
    /* ---- more spectators (instanced, hashed): the far side at the famous places, more rows at the big five, the grandstand side of the pit
       straight (the pits are on its right), the Kemmel straight, small groups everywhere; chain link in front of the bigger crowds ---- */
    {
      const fanE = new Set(excl.slice(crE0)), bldE = new Set(excl.slice(crB0, crB1));   // (the famous places' and the buildings' tree exclusions are large; the new crowds may stand inside them)
      const hard = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) { if (fanE.has(e) || bldE.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 1.2, gap: 1.15, excluded: hard, below: 3, above: 8, sit: 0.3, flag: 0.07 };
      const run = (d0, d1, side, o, fc) => { const n = crowdRun(CR, sStart + d0, sStart + d1, side, Object.assign({}, M, o));
        if (n && fc) for (let ii = T.idx(sStart + d0 - 6), k = 0; k < (d1 - d0 + 12) / ds; k++, ii = (ii + 1) % N) if (!fence[side2(side)][ii]) fence[side2(side)][ii] = 1; return n; };
      const BIG = { 'La Source': 1, 'Eau Rouge': 1, 'Raidillon': 1, 'Pouhon': 1, 'Bus Stop': 1 };
      for (const q of T.names) {
        const wgt = FANS[q.n] || 0, sm = sAt(q.d), side = roomSide(sm), d = q.d; if (!wgt) continue;
        const half = 18 + wgt * 12;
        run(d - half, d + half, -side, { rows: Math.min(3, wgt + 1), dens: 0.62, label: 'SPA far ' + q.n }, true);
        if (BIG[q.n]) run(d - half - 24, d + half + 24, side, { first: 2.4 + wgt * 1.2, rows: 2, dens: 0.55, label: 'SPA more ' + q.n });
      }
      run(-300, 210, -1, { rows: 3, gap: 1.0, dens: 0.6, sit: 0, label: 'SPA pit straight' });
      for (const sd of [-1, 1]) run(1420, 2150, sd, { rows: 2, dens: 0.3, clump: 0.85, strip: false, label: 'SPA Kemmel' });   // (no ground strips: under a sparse crowd they read as dark squares)
      for (const sd of [-1, 1]) run(200, L - 250, sd, { rows: 2, dens: 0.06, clump: 0.95, strip: false, label: 'SPA groups' });
      for (const e of CR.circ) exclPush(e.x, e.z, e.r);   // the forest keeps clear of them
    }
    if (World.ext.spaDan) out.dan = World.ext.spaDan({ scen, CR, naCesti, SC, sAt, nameD, roomSide, inBrook, posts: postsAt, exclPush, def });   // the race day beside the circuit: js/world-spa-dan.js
    // catch fences (chain link on posts) behind the walls, the tyre walls and wherever the spectators stand
    const fenceC = new Chunks(256, true);
    if (SC) for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (SC.rez[si][i] & 1) fence[si][i] = 0;   // (none across an access road's mouth)
    for (const side of [-1, 1]) {
      const fc = fence[side2(side)], bar = side > 0 ? T.br : T.bl; let acc = 0;
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N; if (!fc[i] || !fc[j] || kindAt(i, side) < 0 || kindAt(j, side) < 0) { acc += ds; continue; }
        const e = fc[i] === 2 ? 1.25 : 0.55, Q = (ii, y) => { const o = side * (bar[ii] + e); return [T.px[ii] + T.nx[ii] * o, T.hy[ii] + y, T.pz[ii] + T.nz[ii] * o]; };
        const u0 = acc / 2.5, u1 = (acc + ds) / 2.5, ins = Q(i, 1); ins[0] += T.nx[i] * side * 3; ins[2] += T.nz[i] * side * 3;
        const q0 = Q(i, 0.9); fenceC.get(q0[0], q0[2]).quadO(q0, Q(j, 0.9), Q(j, 4.2), Q(i, 4.2), W1, ins, [[u0, 0], [u1, 0], [u1, 1.3], [u0, 1.3]]);
        if (i % 3 === 0) { const p = Q(i, 0); box(scen.get(p[0], p[2]), p[0], p[1] - 0.2, p[2], 0.1, 4.45, 0.1, T.hd[i], [0.6, 0.61, 0.64]); }
        acc += ds;
      }
    }

    /* ---- the woods: spruce planted in rows in their compartments (mature, young; a gap now and then), felled compartments with a few birches and
       saplings, beech stands; birches and young spruce along the edges of the woods and on the scrub, lone trees on the pastures and in the village.
       Farther than 70 m from the road every other spruce, cheaper and without shadows. The ground under the crowns turns to needles (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true }); tMat.userData.noVz = true;   // (leaves, not ground)
    const WIND = { value: 0 }, sMat = tMat.clone(); sMat.color = tMat.color; out.dyn.wind = WIND;   // (sMat: the spruces', the same colour object: js/world-rastje.js measures it once) the crowns sway a little, each tree in its own rhythm (the higher up, the more)
    // the leaves (round 12): the crowns' big even faces broken up near the camera in the shader, no vertex more: clumps of leaves with darker gaps between
    // them (VISOKA: the deepest gaps open, so the outline is ragged too); on a spruce layer over layer of drooping twigs, light on top, dark below, and
    // there the holes only along the boughs' lower rim (rob: 0.7 of the tier's radius): the tier is a single skin, so higher up they showed the bright land behind, in specks all over the tree; they are dark gaps there. In
    // the tree's own metres, so it is the same size on every tree; it fades out by 90 m, where it would only shimmer. The bark (not green) stays
    const listje = (mat, smreka, luknje) => {
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uWind = WIND;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;\nvarying vec4 vLi;\nvarying vec3 vLj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLj = position;\n' +
          '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\nvLi.xyz = position * vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) ) + wPh * 9.0;\n#else\nfloat wPh = 0.0;\nvLi.xyz = position;\n#endif\n' +
          'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvLi.w = - mvPosition.z;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLi;\nvarying vec3 vLj;\n' +
          'float liN( vec3 p ) { vec3 q = p + 1.7 * sin( p.yzx * 0.61 + 1.3 ); return sin( q.x + 1.4 * sin( q.y * 1.13 ) ) * sin( q.y + 1.4 * sin( q.z * 0.91 ) ) + 0.6 * sin( q.z * 1.21 + 1.4 * sin( q.x * 0.83 ) ); }')
          .replace('#include <color_fragment>', '#include <color_fragment>\n{ float liK = 1.0 - smoothstep( 35.0, 90.0, vLi.w );\nif ( liK > 0.0 && vColor.g > vColor.r * 1.12 ) {\n' + (smreka ?
            'float a = liN( vLi.xyz * 3.1 ), c = liN( vLi.xyz * vec3( 11.0, 7.0, 11.0 ) ), b = liN( vLi.xyz * vec3( 14.0, 4.0, 14.0 ) ) * ( 1.0 - smoothstep( 14.0, 45.0, vLi.w ) );\n' + (luknje ? 'float vr = c + 0.45 * a, rob = 0.133 * ( 1.0 - 0.2 * clamp( floor( ( vLj.y - 0.14 ) * 5.0 ), 0.0, 3.0 ) );\nif ( vr < - 1.0 && vLi.w < 60.0 && length( vLj.xz ) > rob ) discard;\n' : '') + 'float l = fract( vLi.y * 1.1 + 0.55 * a + 0.3 * sin( vLi.x * 1.9 ) * sin( vLi.z * 2.3 ) );\nfloat t = mix( 0.86, 1.1, smoothstep( 0.0, 0.7, l ) * ( 1.0 - smoothstep( 0.7, 1.0, l ) ) ) * ( 1.0 + 0.08 * a + 0.11 * b + 0.13 * c )' + (luknje ? ' * mix( 0.6, 1.0, smoothstep( - 1.15, - 0.85, vr ) )' : '') + ';\n' :
            'float a = liN( vLi.xyz * 4.2 ), b = liN( vLi.xyz * 11.0 ) * ( 1.0 - smoothstep( 14.0, 45.0, vLi.w ) ), h = a + 0.7 * b;\n' + (luknje ? 'if ( h < - 1.25 && vLi.w < 60.0 ) discard;\n' : '') + 'float t = 1.02 + 0.1 * a + 0.12 * b - 0.24 * smoothstep( 0.3, 1.3, - h );\n') +
            'diffuseColor.rgb *= mix( 1.0, t, liK ); } }');
      };
      mat.customProgramCacheKey = () => 'spaListje' + (smreka ? 1 : 0) + (luknje ? 1 : 0);
    };
    listje(tMat, false, opts.tier !== 0); listje(sMat, true, opts.tier !== 0);
    // the near trees: tMat's own colour (one object, measured once), the leaf picture with its mean undone, seen from both sides; a leaf lets
    // the light through, so a card takes most of its sunny side and some of the other whichever way it faces (as js/world-bathurst.js)
    const kTex = World.api.ownRnd(() => ownTex(spaListTex())), kMat = World.api.ownRnd(() => tMat.clone()); kMat.color = tMat.color; kMat.map = kTex; kMat.side = THREE.DoubleSide; listje(kMat, false, false);
    { const prej = kMat.onBeforeCompile, gl = (v) => (1 / v).toFixed(3), LI = '{ float liK = 1.0 - smoothstep( 35.0, 90.0, vLi.w );';
      kMat.onBeforeCompile = (sh, r) => {
        prej(sh, r); sh.vertexShader = sh.vertexShader.replace('vLi.w = - mvPosition.z;', 'vLi.w = - mvPosition.z;\nvLj = mvPosition.xyz;');
        sh.fragmentShader = sh.fragmentShader.replace(LI, `bool liZ = vColor.g > vColor.r * 1.12; diffuseColor.rgb *= liZ ? ${gl(kTex.avg)} : ${gl(kTex.avgB)};\n{ float liK = 0.5 - 0.5 * smoothstep( 35.0, 90.0, vLi.w );`)
          // (a card seen nearly from its edge is a streak, not leaves: left out, those beside it face the camera)
          .replace('#include <alphatest_fragment>', '#if __VERSION__ >= 300 || defined( GL_OES_standard_derivatives )\nif ( vUv.y < 0.5 ) diffuseColor.a *= smoothstep( 0.06, 0.34, abs( dot( normalize( cross( dFdx( vLj ), dFdy( vLj ) ) ), normalize( vLj ) ) ) );\n#endif\n#include <alphatest_fragment>')
          .replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vIndirectFront\s*:\s*vIndirectBack/g, '( liZ ? vIndirectFront * 1.2 : vIndirectFront )').replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack/g, '( liZ ? vLightFront * 0.9 + vLightBack * 0.42 : vLightFront )');
      };
      kMat.customProgramCacheKey = () => 'spaKarte'; kMat.extensions = Object.assign({}, kMat.extensions, { derivatives: true }); }
    // the cut slope on the left beside the grandstand (krog videza 23; photograph at some 1270 m: a face of ochre earth and rock about as high as the mesh on the wall, straw on its edge, a shelf above it).
    // One photograph: its course from 1150 to 1325 m and its height are an estimate. No tree in it (its two strips are built with the ground, below)
    const usekH = (s, x, z) => lerp(2.15, 2.75, sstep(1215, 1245, s)) * sstep(1148, 1166, s) * (1 - sstep(1286, 1328, s)) * (0.84 + 0.28 * P.n4(x + 5, z - 9));
    for (let s = 1150; s <= 1325; s += 5) for (const e of [4, 9]) { const q = onSide(s, -1, e); exclPush(q[0], q[1], 3.2); }
    const few = opts.tier === 0, tk = [new IChunks(spaTreeGeo(0, few), kMat, 128), new IChunks(spaTreeGeo(3, few), kMat, 128), new IChunks(spaTreeGeo(2, few), kMat, 128)];   // near the road (casting shadows): spruce, beech, birch
    const tf = [new IChunks(spaTreeGeo(1), sMat, 192), new IChunks(nrTreeGeo(3), tMat, 192)];   // farther out: spruce, broadleaf
    let nTrees = 0, nRows = 0; const grm = [], tg = World.api.ownRnd(() => new IChunks(spaTreeGeo(4, few), kMat, 224));   // (and the shrubs)
    {
      const Lt = NRC * NRT, maxT = Math.round(140000 * dens), seen = new Set(), CRW = [0.14, 0.33, 0.2];   // (crown radius / width: spruce, beech, birch)
      const plant = (sp, far, x, z, hgt, wid, c) => {
        if (excluded(x, z) || (OK && OK.on(x, z, 1.5)) || naCesti(x, z, sp ? 0 : Math.max(0, wid * CRW[0] - 2.1))) return false;   // (no tree on an access road, no spruce's skirt over it: the forest elsewhere stays as it was)
        const y = nrGround(x, z) - 0.1, rot = crH(x, z, 88) * TAU;
        if (far) tf[sp === 0 ? 0 : 1].add(x, y, z, rot, wid, hgt, c); else tk[sp].add(x, y, z, rot, wid, hgt, c);
        nrShade(x, z, wid * CRW[sp], (sp === 0 ? 1 : 0.8) * Math.min(1, (wid / 9) ** 3)); nTrees++; return true; };   // (a young tree of a few metres keeps the grass under it: on the 8 m grid its shade was a brown blotch beside it)
      const nearOk = (x, z, rd, r2) => { if (rd >= 48) return true; const nn = nrNear(x, z); return !(nn.i >= 0 && (nn.dd < 3.2 || (nn.dd < 7 && r2 < 0.4))); };
      // the trees by the track that the land cover's 16 m cells miss (def.krosnje: the crowns measured by the LiDAR, the tree belt along the Kemmel
      // straight, the rows by Blanchimont and the Bus Stop): each at its measured height, beech, spruce or birch by chance, never on the road
      const KR = def.krosnje || [];
      for (let k = 0; k + 2 < KR.length; k += 3) {
        const x = KR[k], z = KR[k + 1], hgt = KR[k + 2], rd = nrDist(x, z), q = crH(x, z, 101), sp = q < 0.5 ? 1 : q < 0.8 ? 0 : 2;
        if (nearOk(x, z, rd, 1)) plant(sp, rd > 70, x, z, hgt, hgt * (sp === 1 ? 0.95 : sp === 0 ? 0.7 : 0.75), [1, 1, 1]);
      }
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za + 1.55; zz < za + Lt; zz += 3.1) for (let xx = xa + 1.55; xx < xa + Lt; xx += 3.1) {
          const rd = nrDist(xx, zz); if (rd > 250) continue;
          const cl = nrLC(xx, zz), far = rd > 70, h1 = crH(xx, zz, 81);
          if (cl === 1) {
            const C = comp(xx, zz);
            if (C.kind === 0 || C.kind === 1) {   // a spruce plantation: the lattice point of this spot's row
              const u = xx * C.ca + zz * C.sa, v = -xx * C.sa + zz * C.ca, iu = Math.round(u / C.s), iv = Math.round(v / C.s), key = C.id + ':' + iu + ':' + iv;
              if (seen.has(key)) continue; seen.add(key);
              if (far && ((iu + iv) & 1)) continue;   // (far out: every other one, a bigger crown)
              const hq = crH(iu * 3 + C.id, iv, 82); if (hq < 0.04) continue;   // (a gap in the rows)
              const uu = iu * C.s + (crH(iu, iv + C.id, 83) - 0.5) * 0.5, vv = iv * C.s + (crH(iu + C.id, iv, 84) - 0.5) * 0.5, x = uu * C.ca - vv * C.sa, z = uu * C.sa + vv * C.ca;
              if (nrLC(x, z) !== 1 || comp(x, z) !== C || !nearOk(x, z, rd, hq)) continue;
              const hgt = C.h * (0.88 + hq * 0.24), cv = C.tint * (0.93 + crH(x, z, 85) * 0.14);
              if (plant(0, far, x, z, hgt, hgt * (far ? 0.82 : 0.7), [cv * 0.96, cv, cv * (0.97 + crH(x, z, 86) * 0.08)])) nRows++;
              continue;
            }
            if (C.kind === 2) {   // felled: a few birches and saplings in the bracken
              if (h1 < 0.035 && nearOk(xx, zz, rd, 1)) { const bi = crH(xx, zz, 87) < 0.5, hgt = bi ? 6 + h1 * 120 : 2 + h1 * 60; plant(bi ? 2 : 0, far, xx + (crH(xx, zz, 89) - 0.5) * 2.5, zz, hgt, hgt * (bi ? 0.75 : 0.72), [1, 1, 1]); }
              continue;
            }
            if (h1 < 0.25 && nearOk(xx, zz, rd, h1 * 4)) {   // a beech stand (a spot in four)
              const hgt = (15 + crH(xx, zz, 90) * 8) * (far ? 1.1 : 1), cv = 0.88 + crH(xx, zz, 91) * 0.24;
              plant(1, far, xx + (crH(xx, zz, 92) - 0.5) * 2.6, zz + (crH(xx, zz, 93) - 0.5) * 2.6, hgt, hgt * (0.9 + crH(xx, zz, 94) * 0.25), [cv * 1.02, cv, cv * 0.9]);
            }
            continue;
          }
          if (far) continue;
          if (cl === 0 && rd > 9 && rd < 42 && !few) {   // shrubs in groups on the steep banks behind the barriers (at about 6000 and 3670 m, September): a beech's crown with its foot in the ground
            const sl = Math.hypot(nrGround(xx + 2, zz) - nrGround(xx - 2, zz), nrGround(xx, zz + 2) - nrGround(xx, zz - 2)) / 4;
            if (sl > 0.32 && crH(xx, zz, 103) < 0.62 * sstep(0.46, 0.66, P.n4(xx + 211, zz - 73)) && nrNear(xx, zz).dd > 3.5) grm.push([xx + (crH(xx, zz, 104) - 0.5) * 2, zz + (crH(xx, zz, 105) - 0.5) * 2, 2.4 + 2.4 * crH(xx, zz, 106)]);
          }
          const e = cl === 0 ? nrEdge(xx, zz) : 0;
          if (cl === 2 || e > 0) {   // the edge of the woods and the scrub: birches and young spruce
            if (h1 < (cl === 2 ? 0.1 : e * 0.16) && nearOk(xx, zz, rd, h1 * 6)) { const bi = crH(xx, zz, 95) < 0.6, hgt = bi ? 7 + crH(xx, zz, 96) * 9 : 3 + crH(xx, zz, 96) * 6;
              plant(bi ? 2 : 0, false, xx + (crH(xx, zz, 97) - 0.5) * 2.5, zz + (crH(xx, zz, 98) - 0.5) * 2.5, hgt, hgt * (bi ? 0.75 : 0.72), [1, 1, 1]); }
            continue;
          }
          if (h1 < (cl === 3 ? 0.012 : 0.0035) && nearOk(xx, zz, rd, 1)) {   // lone trees: an oak or a beech on the pasture, the gardens' trees
            const hgt = 11 + crH(xx, zz, 99) * 7; plant(1, false, xx, zz, hgt, hgt * 1.15, [1.02, 1, 0.9]); }
        }
      }
      // the shrubs: single ones on the steep open slopes, and the belts of hazel, willow, brambles and young birches that stand right behind the
      // barriers (after the photographs of 15 September 2026, docs/proge/spa.md, 23. krog; between two photographs their course is an estimate).
      // [from m, to m, side (+ right), m behind the barrier, rows, height from, to, tone (1)]
      const GRMOVJE = [[1255, 1345, -1, 11.5, 2, 2.2, 2.9], [1380, 1500, 1, 1.6, 2, 2, 2.8], [1530, 1760, 1, 1.4, 2, 2.4, 2.9], [1760, 1930, 1, 3.5, 2, 2.2, 2.9], [1930, 2200, 1, 1.6, 2, 2.2, 2.9], [2440, 2570, 1, 1.6, 2, 2, 2.8], [3300, 3420, 1, 2.5, 1, 1, 1.8],
        [4400, 4700, 1, 2, 2, 2.2, 2.9], [5640, 5800, 1, 1.8, 1, 2, 2.8], [6230, 6460, 1, 1.6, 2, 2.2, 2.9], [4990, 5660, -1, 1.8, 2, 2, 2.8, 0.92], [5660, 6420, -1, 2.5, 3, 1.6, 2.8, 0.84], [6440, 6520, -1, 2, 2, 1.4, 2.4]];
      const odide = (x, z) => !!CR.ppl.fans && CR.ppl.fans.has(x + ',' + z) && crH(Math.floor(x / 30), Math.floor(z / 30), 77) >= 0.07;   // (the spectators whom crowdFinish takes away later: js/world.js, CR_KEEPC)
      const clovek = (x, z, r) => { const c0 = Math.floor((x - r) / 0.8), c1 = Math.floor((x + r) / 0.8), d0 = Math.floor((z - r) / 0.8), d1 = Math.floor((z + r) / 0.8);   // (a figure of the crowd within r)
        for (let a = c0; a <= c1; a++) for (let b = d0; b <= d1; b++) { const L = CR.sp.get(a + ',' + b); if (L) for (let q = 0; q < L.length; q += 2) if ((x - L[q]) ** 2 + (z - L[q + 1]) ** 2 < r * r && !odide(L[q], L[q + 1])) return true; } return false; };
      const vGozdu = new Set(excl.slice(crE0)), zaprto = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); return !!L && L.some(e => !vGozdu.has(e) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r); };   // (the clearings round the famous places and the crowds hold for the forest, not for the shrubs at the barrier)
      const prosto = (x, z) => !zaprto(x, z) && !naCesti(x, z, 1.5) && !(OK && OK.on(x, z, 1.5)) && !inBrook(x, z, 1) && !inHall(x, z, 1) && !CR.avoidL.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < (r + 1) ** 2)
        && !CR.blocks.some(b => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c + dz * b.s) < b.hw + 1 && Math.abs(dz * b.c - dx * b.s) < b.hd + 1; }) && !clovek(x, z, 3.5);
      const grmT = (x, z) => { const k = 0.78 + 0.36 * crH(x, z, 107), y = crH(x, z, 109); return [k * lerp(0.84, 1.08, y), k, k * lerp(1.06, 0.88, y)]; };   // (lighter and darker, greyer and yellower)
      for (const [x, z, h] of grm) { if (excluded(x, z) || (OK && OK.on(x, z, 2.5)) || naCesti(x, z, 1.5)) continue;
        const wid = h * (0.8 + 0.35 * crH(x, z, 108)); tg.add(x, nrGround(x, z) - 0.06 * h, z, crH(x, z, 88) * TAU, wid, h * 0.86, grmT(x, z)); nrShade(x, z, wid * 0.4, 0.6); }
      for (const [a, c, side, off, rows, h0, h1, ton = 1] of GRMOVJE) for (let r = 0; r < (few ? Math.min(2, rows) : rows); r++) for (let s = a + 1.2 * r, dS = few ? 2.7 : 2.3; s < c; s += dS) {
        const q = (n) => crH(s, side * 9 + r, n), [gx, gz] = onSide(T.startS + s, side, off), g = P.n4(gx + 210, gz - 95); if (P.n4(gx - 70, gz + 40) < 0.24 || q(111) < 0.05) continue;   // (gaps, a few metres wide)
        const h = lerp(h0, h1, clamp(1.5 * g - 0.45 + 0.5 * q(114), 0, 1)) * (r ? 1 : 0.9), w = h * (1.1 + 0.45 * q(115)) * (few ? 1.25 : 1);   // (in groups: higher and lower, darker and lighter ones together)
        const [x, z] = onSide(T.startS + s + (q(112) - 0.5) * 1.4, side, Math.max(w * 0.46 + 0.1, off + r * 2.1 + (q(113) - 0.5) * 1.1)), nn = nrNear(x, z); if ((nn.i >= 0 && nn.dd < w * 0.4) || !prosto(x, z)) continue;
        const k = ton * (0.66 + 0.3 * P.n4(x - 130, z + 60) + 0.16 * q(107)), y = clamp(1.6 * P.n2(x + 75, z - 20) - 0.5 + 0.4 * q(109), 0, 1);
        tg.add(x, nrGround(x, z) - 0.08, z, q(116) * TAU, w, h, [k * lerp(0.8, 1.02, y), k, k * lerp(1.1, 0.9, y)]); nrShade(x, z, w * 0.5, 0.55); out.nGrm = (out.nGrm || 0) + 1;
      }
    }
    if (World.rastje) out.rastje = World.rastje.barve(def, { tla: gMat, drevesa: tMat, chunks: tk.concat(tf), trava: { lc: nrLC, dist: nrDist, gcol: nrGCol, avg: gMat.map.avgCol,
      x0: G.x0, z0: G.z0, x1: G.x0 + G.ntx * NRC * NRT, z1: G.z0 + G.ntz * NRC * NRT } });   // (Realizem G0: the measured colours, js/world-rastje.js)
    if (out.rastje && out.rastje.drevesa) for (const t of tk) { const m = out.rastje.drevesa, a = t.base.attributes.color, q = a.array; for (let k = 0; k < q.length; k += a.itemSize) if (q[k + 1] <= q[k]) for (let e = 0; e < 3; e++) q[k + e] /= m[e]; a.needsUpdate = true; }   // (the measured colour is the leaves': the bark keeps its own, not a pink one)
    if (!few) for (const t of tk) spaSkupineDreves(t);   // (not at NIZKA, nor the shadows' merging below: its draws are well under the budget, and bigger chunks cost a phone more vertices)
    const senceDr = new Set();
    for (const t of tk) {   // (their shadows from a shape of their own in the coarse copy's place, on every tier: spaSencaGeo)
      const n0 = root.children.length; t.addTo(root, true, true); for (const m of root.children.slice(n0)) if (!m.visible && m.castShadow) senceDr.add(m);
      const S = spaSencaGeo([0, 3, 2][tk.indexOf(t)], few); for (const m of root.children.slice(n0)) if (!m.visible && m.castShadow && m.geometry.attributes.position.array !== t.base.attributes.position.array) { m.geometry.setAttribute('position', S.p); m.geometry.setIndex(S.i); }
    }
    for (const t of tf) t.addTo(root, false);
    World.api.ownRnd(() => tg.addTo(root, !few, true));
    kMat.alphaTest = LIST;   // (only now: a cut-out material gets no coarse shadow copy, IChunks.addTo)
    if (!few) spaSenceDreves(out, root, senceDr);

    /* ---- terrain tiles and the grass verges inside the barriers (256 m chunks), coloured now; the verge in one mown green (the map and the
       sources have no mower's bands, so none are drawn) ---- */
    let nTiles = 0, nStb = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vM0 = [0.9, 0.985, 0.86], vM1 = [1.12, 0.985, 0.82];   // the mown verge: fresher and drier lengths, half in the colour of the grass behind the barrier
      const DO_CRTE = [[380, 640, -1], [1340, 1650, 0], [1760, 2010, 0]], doCrte = (i, side) => { const s = ((i * ds - sStart) % L + L) % L; return DO_CRTE.reduce((q, [od, d, st]) => Math.max(q, st && st !== side ? 0 : sstep(od - 20, od, s) * (1 - sstep(d, d + 20, s))), 0); };   // (mown grass up to the white line, no bare earth: [from, to, side (0 both)], the photographs at ~450 m left and at ~1480 and ~1890 m on both sides; see docs/proge/spa.md, krog videza 24)
      const mesaj = (a, b, t) => a.map((v, k) => lerp(v, b[k], t)), suh = (c) => sstep(1.45, 1.7, c[0] / Math.max(0.01, c[1])) * sstep(0.45, 0.56, c[1]);   // (suh: the ground there is the slopes' dry grass, as the shader tells it)
      const vZ = [0.47, 0.41, 0.3].map((v, k) => v / Math.max(0.02, gMat.map.avgCol[k] * gMat.color.toArray()[k]));   // (the bare, dusty soil in the grass picture's own terms)
      const PH = World.rastje && World.rastje.aktivna(def) ? World.rastje.prehod : null;   // (js/world-rastje.js)
      for (let c0 = 0; c0 < N; c0 += CH) {
        const gv = new RB(true), pv = [-1, -1], pw = [null, null];
        for (let ii = c0; ii <= Math.min(c0 + CH, N); ii++) {
          const i = ii % N;
          for (const side of [-1, 1]) {
            const si = side2(side), pr = spaVerge(i, side), pts = pr.map(([o, h]) => Pt(i, side * o, h)), nL = pr.length;   // the verge inside the barrier: its cross-section
            const g3 = nrGCol(pts[nL - 2][0], pts[nL - 2][2]), g4 = nrGCol(pts[nL - 1][0], pts[nL - 1][2]);
            const sg = suh(g4), vM = mesaj(mesaj(vM0, vM1, sstep(0.3, 0.7, P.n4(pts[2][0] + 37, pts[2][2] - 11))), g4, lerp(0.6, 0.1, sg));   // (below a slope of dry grass the mown strip stays green to the barrier, the strongest edge in the picture of this track)
            let cols = [vM, vM, vM, vM.map((v, k) => lerp(v, g3[k], lerp(0.5, 1, sg))), g4];
            if (PH) { const oa = pr[0][0], ow = Math.max(1e-6, pr[nL - 1][0] - oa); cols = cols.map((c, k) => k === nL - 1 ? c : mesaj(PH(c, g4, (pr[k][0] - oa) / ow), c, sg)); }   // (Realizem G0: the soft step to the slope)
            {   // the look of a used verge: a worn, dusty lip along the road's edge (none where a run-off is paved; past the kerb where there is one) and the grass left longer at the barrier's foot. Three points on the same section: the ground stays where it was
              const ro = (side > 0 ? T.gravR : T.gravL)[i], e0 = w + (kerb[si][i] ? T.curbW : 0), nz = clamp(P.n3(pts[0][0] * 2.3, pts[0][2] * 2.3) + 0.5, 0, 1), vst = (o, k, c) => {   // (a point o metres out between the points k and k + 1)
                const t = clamp((o - pr[k][0]) / Math.max(1e-6, pr[k + 1][0] - pr[k][0]), 0, 1), h = lerp(pr[k][1], pr[k + 1][1], t); pr.splice(k + 1, 0, [o, h]); pts.splice(k + 1, 0, Pt(i, side * o, h)); cols.splice(k + 1, 0, c); };
              const nog = [cols[2][0] * 1.0, cols[2][1] * 0.8, cols[2][2] * 0.74]; vst(Math.max(pr[1][0], pr[2][0] - 0.8), 1, cols[1]); cols[3] = nog;
              const m = 0.1 + 0.8 * sstep(0.55, 1, nz) * sstep(0.25, 0.6, P.n4(pts[0][0] * 1.7, pts[0][2] * 1.7)), gr = cols[1], ma = (t) => mesaj(gr, vZ, t), kr = ro || kerb[si][i] ? 0 : sstep(0.64, 0.8, P.n4(pts[0][0] + 91, pts[0][2] - 17)) * (1 - doCrte(i, side));   // (worn through only in places, elsewhere the grass grows to the asphalt)
              if (ro || !kerb[si][i]) { vst(pr[1][0], 1, cols[1]); vst(ro ? w : w + 0.18 + 0.42 * nz, 0, ro ? cols[1] : ma(0.8 * m)); if (!ro) cols[0] = ma(0.25 + 0.7 * m);
                if (kr > 0) {   // here and there worn through to the earth, 1.5 to 2.5 m wide (seen at 2114 m; the other places are an estimate): the point between the lip and the lawn marks its outer edge, the shader draws it
                  const o = clamp(w + 1.3 + (0.3 + 0.9 * P.n7(pts[0][0] * 1.3, pts[0][2] * 1.3)) * kr, pr[3][0], pr[4][0]), t = (o - pr[3][0]) / Math.max(1e-6, pr[4][0] - pr[3][0]), h = lerp(pr[3][1], pr[4][1], t), cn = (c) => c.concat(c[2]), zk = (q) => mesaj(cn(gr), [vZ[0] * 0.76, vZ[1] * 0.78, vZ[2] * 0.82, vZ[1] * 2.5], q);   // (the tone of the earth the grass picture draws there, so that the road's own strip of dust beside the asphalt fits it; the fourth number: how worn, see the row below)
                  pr[3] = [o, h]; pts[3] = Pt(i, side * o, h); cols[0] = mesaj(cn(cols[0]), zk(1), Math.min(1, kr * 1.5)); cols[1] = mesaj(cn(cols[1]), zk(1), Math.min(1, kr * 1.2)); cols[2] = zk(0.95 * kr * kr); } }
              else { vst(e0 + 0.35 + 0.6 * nz, 1, cols[1]); vst(e0, 1, ma(m)); cols[1] = cols[0] = ma(m); }
            }
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };   // rows run left -> right
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map((p, k) => { const c = ordered.c[k]; return [p[0] / 14 + ROBU, -p[2] / 14 + ((c.length > 3 ? c[3] : c[2]) - 1.16) / 0.9]; }));   // (the terrain tiles' grass scale; the second number also carries how worn the strip is, above 0 only there: spaTrava takes it out again. Not in the colours: js/world-prehod.js reads the land's colour from them)
            const ow = side > 0 ? pr.map(e => e[0]) : pr.map(e => e[0]).reverse(), qw = pw[si];
            if (pv[si] >= 0) for (let k = 0; k < ow.length - 1; k++) if (Math.abs(ow[k + 1] - ow[k]) > 1e-3 || Math.abs(qw[k + 1] - qw[k]) > 1e-3) gv.link(pv[si], rv, k, k + 1);   // (not a strip of no width)
            pv[si] = rv; pw[si] = ow;
          }
        }
        if (SC) SC.robovi(gv, c0, Math.min(c0 + CH, N), nrGCol);
        addM(gv, gMat);
      }
      {   // the cut slope's face and the shelf of straw grass on it, down to the ground behind
        const uMat = World.api.ownRnd(() => new THREE.MeshLambertMaterial({ map: ownTex(spaUsekTex(few)), vertexColors: true, alphaTest: 0.5 })), gu = new RB(true), gp = new RB(true); uMat.userData.vzm = uMat.userData.prehod = true;
        const E = [1.5, 1.8, 2.5, 2.8, 3.5, 3.8, 4.6], F = [-0.02, 0.33, 0.42, 0.72, 0.79, 1, 1.07], V = [0, 0.2, 0.35, 0.56, 0.7, 0.87, 1], Q = [3.8, 4.6, 6, 7.6, 9.6, 12, 14.5, 16.5, 17.5];
        const sl = [0.45, 0.43, 0.178].map((v, k) => v / Math.max(0.02, gMat.map.avgCol[k] * gMat.color.toArray()[k])), nn = []; let a = -1, b = -1;   // (nn: the ground's normal under the shelf and how much of it the shelf takes, so that no crease shows where the two meet)
        for (let i = Math.round(1150 / ds); i <= Math.round(1326 / ds); i++) {
          const o0 = T.bl[i], at = (e) => [T.px[i] - T.nx[i] * (o0 + e), T.pz[i] - T.nz[i] * (o0 + e)], [x0, z0] = at(1.5), y0 = nrGround(x0, z0), H = usekH(i * ds, x0, z0), ni = 0.9 * (P.n7(x0, z0) - 0.5) + 0.34 * (crH(i, 3, 211) - 0.5), lice = H > 0.5 && i * ds < 1314;   // (ni: the face steps in and out; lice: a face only where it is high enough, its ends run out as a grassed bank)
          const f = E.map((e, k) => { const g = e + ni * (k ? 1 : 0.5) + 0.14 * (crH(i, k, 212) - 0.5), p = at(Math.max(1.35, g)), y = Math.max(y0 + H * (F[k] + (k ? 0.07 * (crH(i, k, 213) - 0.5) : 0)), nrGround(p[0], p[1]) + 0.03 - (k ? 0 : 0.08)); return [p[0], y, p[1]]; });
          const cf = f.map((p, k) => { const t = [0.8, 0.9, 0.94, 1, 1.02, 1.05, 1.05][k] * (0.94 + 0.12 * crH(i, k, 214)); return [t, t, t]; });
          if (lice) { const ra = gu.row(f.slice().reverse(), cf, V.map(v => [i * ds / 12, v]).reverse()); if (a >= 0) gu.link(a, ra, 0, E.length - 1); a = ra; } else a = -1;
          const yp = y0 + H * 1.07, cp = [], no = [], g = Q.map((e, k) => { const p = at(e + (k < 2 ? ni : 0)), gr = nrGround(p[0], p[1]), t = sstep(1236, 1256, i * ds);
            const y = k < 2 ? (lice ? f[k + 5][1] - 0.07 : gr - 0.08) : lerp(yp + 0.05 * (e - 4.6), gr, sstep(5, 14.8, e) * (1 - t)) + 0.24 * (P.n7(p[0], p[1] + 17) - 0.5) * (1 - sstep(8, 13, e)) + 0.03, w = k < 2 ? 0 : 1 - sstep(0, 0.9, y - gr), nx = nrGround(p[0] - 2, p[1]) - nrGround(p[0] + 2, p[1]), nz = nrGround(p[0], p[1] - 2) - nrGround(p[0], p[1] + 2), nl = Math.hypot(nx, 4, nz);
            cp.push(mesaj(sl.map(v => v * (0.86 + 0.28 * P.n7(p[0] + 31, p[1]))), nrGCol(p[0], p[1]), Math.max(w, sstep(lerp(4.6, 6.5, t), 11.4, e)))); no.push([w, nx / nl, 4 / nl, nz / nl]);
            return [p[0], k === Q.length - 1 || y < gr ? gr - (t > 0.5 ? 0.3 : 0.08) : y, p[1]]; });
          const rb = gp.row(g.reverse(), cp.reverse(), g.map(p => [p[0] / 14, -p[2] / 14])); nn.push(...no.reverse()); if (b >= 0) gp.link(b, rb, 0, Q.length - 1); b = rb;
        }
        addM(gu, uMat); const mp = addM(gp, gMat), na = mp && mp.geometry.attributes.normal;
        if (na) nn.forEach(([w, x, y, z], k) => { const a = lerp(na.getX(k), x, w), b = lerp(na.getY(k), y, w), c = lerp(na.getZ(k), z, w), l = Math.hypot(a, b, c) || 1; na.setXYZ(k, a / l, b / l, c / l); });
      }
      if (SC) {   // (the access roads' strips and the orange posts across their openings in the barriers)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, nrGCol)) { const m = addM(g, sMat); if (m) { m.userData.stranska = 1; toplo(m); } }
        nStb = SC.predmeti((x, z) => scen.get(x, z)); out.stebricki = SC.stebricki;   // (where the posts stand: read by the tests)
      }
      if (World.ext.spaRob) out.rob = (() => { const m = matV.clone(); m.color.setRGB(0.6, 0.56, 0.72);
        const B = API.chaseBt, b0 = B && B.bush, av = gMat.map.avgCol.map((v, k) => v * [gMat.color.r / 0.6, gMat.color.g / 0.56, gMat.color.b / 0.72][k]), tla = (x, z) => { const c = nrGCol(x, z); const v = [c[0] * av[0], c[1] * av[1], c[2] * av[2]], kc = Math.round((z - G.z0) / NRC) * G.nx + Math.round((x - G.x0) / NRC), o = 1 - clamp((G.cov[kc] || 0) * 2, 0, 1);
          return v.map((e, k) => lerp(e, (e * 0.98 - [0.36, 0.29, 0.2][k] * 0.35) / 0.65, o)); };   // (o: no crown over it. There a patch keeps the ground's own colour, the brown taken out: no needles lie on a glade's grass, only under the spruces; the groups mix 0.65 of this with 0.35 of the brown.  tla: the ground's own colour there, in this material's terms)
        if (B) B.bush = spaPraprot(opts.tier === 0);
        const PO = World.podrast, prej = new Set(); if (PO && PO.popravi) PO.popravi((x, y, z, c, lezi) => { if (lezi) prej.add(x + ',' + z); });
        try { return World.ext.spaRob({ tla, excluded: (x, z) => excluded(x, z) || naCesti(x, z, 0.5) || !!(OK && OK.on(x, z, 1)), inBrook, root, matV: m }); } finally { if (B) B.bush = b0;
          if (PO && PO.popravi) PO.popravi((x, y, z, c, lezi) => { if (lezi && !prej.has(x + ',' + z)) { c[0] *= m.color.r; c[1] *= m.color.g; c[2] *= m.color.b; } }); } })();   // (the bracken in the shade of the wood's edge, not lime green; the patches of bare ground are drawn by js/world-podrast.js in a white material of its own, so this one's colour goes into theirs, else they lay there 1.7 times too bright)
        // the roadside ground from the camera behind the car: js/world-chase-bt9.js
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    const nScen = sceneryGroup.children.length;   // (the builder's own chunks: spaZdruzi)
    if (HS) HS.addTo(sceneryGroup);
    if (OK) {
      const prej = sceneryGroup.children.length, osi = [...def.okolica.osm, ...def.okolica.gen].filter(r => r[0] === 1 && r[1]).map(([, , w, ...p]) => { const X = p.filter((v, k) => !(k & 1)), Z = p.filter((v, k) => k & 1), e = w + 0.5; return { w, p, b: [Math.min(...X) - e, Math.max(...X) + e, Math.min(...Z) - e, Math.max(...Z) + e] }; });
      OK.addTo(sceneryGroup, tex); let mat = null;
      for (const m of sceneryGroup.children.slice(prej)) if (m.isMesh && m.material.map === tex.asphalt) sivo(m); else if (m.isMesh && tex.makadam && m.material.map === tex.makadam)
        spaPoti(m, osi, mat || (mat = World.api.ownRnd(() => spaPotiMat(pesekT(), opts.tier === 0))), opts.tier === 0 ? null : (x, z) => { const q = nrNear(x, z); return (q.i >= 0 && q.dd < 0.3) || !!OK.on(x, z, 0) || naServisni(x, z, 0); });
    }
    { const dodaj = root.add; root.add = function (...l) { for (const m of l) if (m.isMesh && m.name === 'standSteps') spaSkrite(m, T); else if (m.isMesh && !m.name && m.material.map === tex.asphalt && m.geometry.attributes.color) { const c = m.geometry.attributes.color; if (Math.abs(c.getX(0) - 0.9) + Math.abs(c.getZ(0) - 0.92) < 0.01 || Math.abs(c.getX(0) - 1.16) + Math.abs(c.getZ(0) - 1.1) < 0.01) sivo(m); } dodaj.apply(this, l);
        // (the big stands' steps in three pieces: at the old pits about half of each is out of the picture. The pieces go with the distance as the whole did)
        if (opts.tier !== 0) for (const m of l) if (m.isMesh && m.name === 'standSteps' && m.geometry.attributes.position.count > 12000 && !m.geometry.index) for (const t of spaRazrezi(m, 3)) { t.name = m.name; const b = t.geometry.boundingSphere; if (out.cull) out.cull.push({ m: t, x: b.center.x, z: b.center.z, r: b.radius }); }
        return this; }; }   // (yardWorld lays the service roads after this builder)
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: atlas })); if (bm) bm.castShadow = false;
    addM(crowdG, crowdUV(new THREE.MeshLambertMaterial({ map: tex.crowd, vertexColors: true }), 1, 0.11, 0.1));
    numC.addTo(root, new THREE.MeshLambertMaterial({ map: numTex }), false, true);
    fenceC.addTo(root, fMat, false, true);
    if (opts.tier !== 0) { spaZdruzi(root, out, aMat); spaZdruzi(sceneryGroup, out, null, nScen); }   // (not at NIZKA: its draws are well under the budget, and bigger pieces cost a phone more vertices)
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, rows: nRows, posts: nPosts, buildings: nBld, stands: nStands, fans: nFans, stranske: SC ? SC.n : 0, stebricki: nStb };   // (read by the tests)
    if (HS) out.stats.stavbe = HS.stats; if (OK) out.stats.okolica = OK.stats;
    out.okolica = OK;   // (js/world-potke.js: where the footpaths are drawn)
    out.lifeAvoid = (x, z, r) => naServisni(x, z, r + 2);   // (js/world-zivali.js: nothing of the woods' life, a trough or a woodpile, on a service road)
    // the ground given to what js/world.js and js/world-ljudje.js lay on it after this builder, along the service roads and footways (def.yard) and round
    // the grandstands: the ground as drawn, the verge where it lies over the terrain. Their paving is laid on it in pieces of 1 m (yardH: yardWorld in
    // js/world.js, slab in js/world-ljudje.js): no grass through it and no edge over the ground. The terrain itself, the camera's floor and the ground
    // everywhere else stay as they are
    { const Q = 2, near = new Map(), key = (x, z) => Math.floor(x / Q) * 65536 + Math.floor(z / Q);
      const mark = (x, z, r) => { for (let a = x - r; a <= x + r + 0.01; a += Q / 2) for (let b = z - r; b <= z + r + 0.01; b += Q / 2) { const k = key(a, b); if (!near.has(k)) near.set(k, nearIdx(a, b)); } };
      const hg = (x, z) => hug(x, z, nearIdx(x, z)), GL = (def.yardGladko || []).map(k => def.yard[k]);
      // (a service road laid over the uneven earth above an underpass, def.yardGladko: the ground's bumps evened out, the heights at every metre raised to
      // their neighbours' highest and averaged; never under the ground as drawn)
      const memo = (M, f) => (i, j) => { const k = i * 65536 + j; let v = M.get(k); if (v === undefined) M.set(k, v = f(i, j)); return v; };
      const okol = (f, i, j, g) => { const l = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) l.push(f(i + a, j + b)); return g(l); };
      const h1 = memo(new Map(), hg), hM = memo(new Map(), (i, j) => okol(h1, i, j, l => Math.max(...l))), hA = memo(new Map(), (i, j) => okol(hM, i, j, l => l.reduce((p, q) => p + q) / 9));
      out.yardH = (x, z) => { const g = hg(x, z); if (!GL.length || !naVrsti(GL, x, z, 2.2)) return g;
        const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; return Math.max(g, lerp(lerp(hA(i, j), hA(i + 1, j), u), lerp(hA(i, j + 1), hA(i + 1, j + 1), u), v)); };
      for (const row of def.yard || []) if (row[0] < 2) for (let k = 1; k + 3 < row.length; k += 2) { const ax = row[k], az = row[k + 1], ex = row[k + 2] - ax, ez = row[k + 3] - az, n = Math.max(1, Math.ceil(Math.hypot(ex, ez) / 2)); for (let m = 0; m <= n; m++) mark(ax + ex * m / n, az + ez * m / n, 3); }
      for (const [bx, bz, Lb, Wb, ang, , k] of def.bld || []) { if (k !== 2) continue;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let a = -Lb / 2 - 14; a <= Lb / 2 + 14; a += 2) for (let b = -Wb / 2 - 15; b <= Wb / 2 + 15; b += 2) mark(bx + ca * a - sa * b, bz + sa * a + ca * b, 1);
      }
      out.groundH = (x, z) => { const i = near.get(key(x, z)); if (i === undefined) return nrGround(x, z);
        const l = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(l) < (l > 0 ? T.br[i] : T.bl[i]) ? nrGround(x, z) : hug(x, z, i); }; }   // (not inside the barriers: the cars)
    return out;
  }

  { const build = World.build; World.build = function (scene, track, tex, opts) { const w = build.apply(this, arguments);
    if (w && w.root && track.def.id === 'spa' && opts && opts.tier > 0) World.api.ownRnd(() => spaKonec(w, track, tex)); return w; }; }
  World.keep('NR', 'spa');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.spa = (scene, tex, opts) => buildSpa(scene, tex, opts);
})();
