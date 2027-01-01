/* =========================================================================
   WORLD — Lusail, Katar (theme 'lusail'): the circuit in the flat coastal desert north of Doha by the new town of Lusail, its own parts on
   the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.lusail) goes on API.rbLook;
   World.ext.lusail builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A18), the track: docs/proge/lusail.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.ground, LK.fl, LK.colMod): the desert round the circuit (the ground's shader:
   the grass picture taken out where the land is not green, a pale gravel plain with darker and lighter patches and pebbles near the camera,
   the drifts of sand warmer; luGround), the watered lawns and gardens by the buildings and the roads (def.lc: OpenStreetMap), the date
   palms in rows along the roads and in the gardens (def.sk.tr: OpenStreetMap), the shade trees, the garden shrubs and the desert's grey
   scrub (luTreeGeo), the service roads round the circuit (def.sk.svc: OpenStreetMap) as plain asphalt on the ground at their class's width
   (def.sk.svk), the buildings by the circuit (def.sk.bld: OpenStreetMap; those of no rectangle by their outline, def.sk.bldo), the low
   flat roofs on posts over the footprints OSM draws as sculptures (def.sk.nad), the paddock building behind the garages (def.sk.pitb) with its glass front, the Qatari flag among
   the fans' flags (World.flagMesh's serrated band, look.serr), maroon turn numbers, the flat horizon with the towers of the new town by the
   sea (def.far: Riverside's rsFar). Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, RB, TAU, box, clamp, cyl, ico, lerp, nrGround, nrLCf, nrLump, nrNear, nrShade, rng, sstep, vary } = API;
  // the text boards: place names (the town, the country, its capital, the municipality round the circuit, the towns of the coast and the
  // inland), the grandstands' names (def.stands), the start line's, the DRS boards
  const LU_BAN = [['LUSAIL', '#8a1538', '#fff', '#fff'], ['QATAR', '#8a1538', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#8a1538'], ['DOHA', '#2b2d33', '#fff', '#8a1538'],
    ['AL DAAYEN', '#8a1538', '#fff', '#d8c39a'], ['AL KHOR', '#2b2d33', '#fff', '#fff'], ['AL WAKRAH', '#6b5236', '#fff', '#fff'], ['AL RAYYAN', '#8a1538', '#fff', '#fff'],
    ['UMM SALAL', '#2b2d33', '#fff', '#8a1538'], ['DRS', '#101114', '#fff', '#39c84a']];
  const LU_AT = { num: 0, brake: 16, ban: 19, rbr: 19, spielberg: 20 };   // atlas cells: the 16 turn numbers, the braking boards, the banners
  const LU_SHIRTS = [[0.54, 0.08, 0.22], [0.96, 0.96, 0.94], [0.94, 0.94, 0.92], [0.14, 0.14, 0.16], [0.45, 0.47, 0.5], [0.86, 0.1, 0.12], [0.98, 0.79, 0.1], [0.16, 0.36, 0.72],
    [0.92, 0.92, 0.9], [0.62, 0.12, 0.26], [0.98, 0.55, 0.1], [0.2, 0.5, 0.32]];   // the fans' shirts: maroon and white, the white of the long robes, black and grey, a few red, yellow, blue, orange and green
  // the Qatari flag: a white band at the pole, serrated into the maroon field with nine white points (World.flagMesh's look.serr, as
  // assets/flags/qatar.svg): the band solid to 0.293 of the length, the points' tips at 0.373
  const QA = { serr: [[0.96, 0.96, 0.95], [0.54, 0.08, 0.22], 0.293, 0.373, 9] };

  // ---- the trees (unit height 1, instanced; LK.woods and the lone trees): 0 a date palm (a straight trunk in rough bands, a round crown of
  //      long fronds arching out and down, folded along their ribs, both faces: the crowns are seen from below), 1 a shade tree of the
  //      desert (a short trunk, a low wide crown of dull olive lumps), 2 a garden shrub (a dark green dome, flowers on it near the road), 3 the
  //      desert's grey scrub (a few low twiggy lumps); far from the road (k >= 4) plainer ----
  function luTreeGeo(kind, far) {
    const g = new GB(), R = rng(9311 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const seg = far ? 2 : 4, top = 0.76, bark = [0.55, 0.47, 0.37], barkD = [0.45, 0.38, 0.3];
      for (let s = 0; s < seg; s++) { const y0 = top * s / seg, y1 = top * (s + 1) / seg; cyl(g, 0, y0 - 0.02, 0, 0.034 - 0.006 * s / seg, y1 - y0 + 0.02, far ? 3 : 5, s % 2 ? bark : barkD, null, 0.034 - 0.006 * (s + 1) / seg); }
      const n = far ? 6 : 12;
      for (let k = 0; k < n; k++) {
        const a = (k + R() * 0.45) / n * TAU, up = k % 3 === 0, ca = Math.cos(a), sa = Math.sin(a), L = (up ? 0.3 : 0.4) * (0.9 + R() * 0.16), w = 0.05 + R() * 0.012;
        const b = [ca * 0.02, top + 0.02, sa * 0.02], m = [ca * L * 0.5, top + (up ? 0.2 : 0.11), sa * L * 0.5], t = [ca * L, top + (up ? 0.27 : -0.08 - R() * 0.1), sa * L];
        const pl = [m[0] - sa * w, m[1] - 0.035, m[2] + ca * w], pr = [m[0] + sa * w, m[1] - 0.035, m[2] - ca * w];   // (the leaflets either side, lower: the frond folded along its rib)
        const cU = vary(up ? [0.33, 0.42, 0.24] : [0.27, 0.36, 0.19], R, 0.07), cD = [cU[0] * 1.12 + 0.03, cU[1] * 1.08 + 0.02, cU[2] * 1.05];   // (the dusty blue-green of the date palm)
        const below = [m[0], m[1] - 1, m[2]], above = [m[0], m[1] + 1, m[2]], tris = far ? [[b, pl, t], [b, t, pr]] : [[b, pl, m], [b, m, pr], [pl, t, pr]];
        for (const [p, q, r] of tris) { g.triO(p, q, r, cU, below); g.triO(p, q, r, cD, above); }
      }
      if (!far) ico(g, 0, top - 0.01, 0, 0.05, 0.6, [0.4, 0.33, 0.22], R, 0.2);   // (the crown's heart, the old leaf bases)
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.05, 0.55, far ? 3 : 5, [0.42, 0.36, 0.29], null, 0.04);   // (up into the crown, whose underside is at ~0.43)
      ico(g, 0, 0.62, 0, far ? 0.46 : 0.36, far ? 0.42 : 0.5, [0.37, 0.42, 0.27], R, far ? 0.14 : 0.2);   // (greener than red by over 8 %: only so World's IChunks takes it for a tree and thins it by the road)
      if (!far) for (let k = 0; k < 6; k++) { const a = k * 1.05 + R() * 0.5, r = 0.24 + R() * 0.08, c = [[0.4, 0.455, 0.29], [0.32, 0.37, 0.22], [0.44, 0.49, 0.33]][k % 3]; nrLump(g, Math.cos(a) * r, 0.6 + R() * 0.1, Math.sin(a) * r, 0.17 + R() * 0.06, 0.6, c, R, 0.22); }   // (the crown in clumps, not one slab)
    } else if (kind === 2) {
      ico(g, 0, 0.42, 0, 0.5, 0.82, [0.2, 0.34, 0.15], R, 0.26);
      if (!far) { nrLump(g, 0.22, 0.62, 0.14, 0.24, 0.7, [0.76, 0.18, 0.46], R, 0.3); nrLump(g, -0.18, 0.56, -0.2, 0.2, 0.7, [0.86, 0.36, 0.56], R, 0.3); }   // (bougainvillea and oleander in flower)
    } else {
      const C = [[0.5, 0.5, 0.38], [0.44, 0.45, 0.33], [0.55, 0.53, 0.41]];
      for (let k = 0; k < (far ? 1 : 3); k++) { const a = k * 2.1 + R(), r = k ? 0.22 : 0; ico(g, Math.cos(a) * r, 0.3, Math.sin(a) * r, 0.42 - k * 0.07, 0.62, C[k], R, 0.4); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the desert's gravel plain, 1 the lawns and the gardens, 2 the sand, 3 the car parks and the town): the grey scrub
  // here and there on the desert and the sand, a lone shade tree; palms, shrubs and shade trees on the lawns and the gardens; palms and
  // shrubs by the car parks and the buildings
  const LU_WOODS = {
    // (species 0 a date palm, 1 a shade tree, 2 a garden shrub, 4 the desert's scrub; 3 left out: the shared builder keeps it for Rio's trees
    // in bloom, its own chunks; its chunk here stays empty, so it costs no draw)
    n: 5, geo: (k) => luTreeGeo([0, 1, 2, 2, 3][k % 5], k >= 5), cr: [0.3, 0.44, 0.42, 0.42, 0.4], p: [0.006, 0.14, 0.004, 0.012],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(), r3 = R(); let sp;
      if (cl === 1) sp = r < 0.42 ? 0 : r < 0.78 ? 2 : 1;
      else if (cl === 3) sp = r < 0.5 ? 0 : 2;
      else sp = r < 0.93 ? 4 : 1;
      if (sp === 0) { const h = (6.5 + r2 * 5) * (far ? 1.04 : 1); return [0, h, h * (0.62 + r3 * 0.14)]; }
      if (sp === 1) { const h = (4.5 + r2 * 3) * (far ? 1.06 : 1); return [1, h, h * (1.25 + r3 * 0.3)]; }
      if (sp === 2) { const h = 1.1 + r2 * 1.3; return [2, h, h * (1.3 + r3 * 0.4)]; }
      const h = 0.5 + r2 * 0.8; return [4, h, h * (1.7 + r3 * 0.6)];
    },
  };

  // the ground's shader (LK.ground; in place of World's grassLook, which leaves a material it finds marked): where the vertex colours are
  // green (the watered lawns) the grass picture with lighter and darker patches, its loud green toned down; elsewhere the desert: the grass
  // picture's blades and flowers taken out (a little of its light and dark kept: grain), patches tens of metres across, and near the camera
  // a fine mottle and pebbles, darker and paler (world-space noise: no texture, no extra draw)
  const LU_GLSL = [
    'varying vec2 vLuW; varying float vLuD; uniform vec3 uLuAvg;',
    'float luHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }',   // (no sine: steady on phones' GPUs)
    'float luNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(luHash(i), luHash(i + vec2(1.0, 0.0)), u.x), mix(luHash(i + vec2(0.0, 1.0)), luHash(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float luStone(vec2 p) { vec2 i = floor(p), c = 0.25 + 0.5 * vec2(luHash(i + 17.0), luHash(i + 43.0)); float r = 0.24 * luHash(i + 71.0) - 0.04; return r > 0.0 ? smoothstep(r, r * 0.55, length(fract(p) - c)) : 0.0; }'].join('\n');
  function luGround(m) {
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22];
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLuAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLuW; varying float vLuD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLuW = (modelMatrix * vec4(transformed, 1.0)).xz; vLuD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nfloat luRel = 1.0;\n#define uVzK (uVzK * luRel)\n' + LU_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 base = vColor * uLuAvg;   // (the colour the vertex colours mean: over the grass picture's average)
          float gg = clamp((base.g - max(base.r, base.b)) * 8.0, 0.0, 1.0), near = 1.0 - smoothstep(35.0, 110.0, vLuD);
          float na = luNoise(vLuW * 0.021), nb = luNoise(vLuW * 0.067 + 7.1), n1 = na * 0.6 + nb * 0.4, n2 = luNoise(vLuW * 0.5 + 2.3) * 0.55 + luNoise(vLuW * 1.7 + 5.9) * 0.45;
          float q = base.r / max(base.g, 0.001), tf = smoothstep(-0.03, 0.03, base.b / max(base.g, 0.001) - 0.77 - (q - 1.06) * 0.8) * gg;   // (tf: the artificial grass, gg: anything green)
          vec3 gc = diffuseColor.rgb, sc = gc, tc = gc;   // (each ground's noise is worked out only where that ground shows: the picture is the same, the frame shorter)
          gc *= mix(1.0, 0.87 + 0.26 * n1, gg);
          float L = dot(gc, vec3(0.3, 0.59, 0.11)); gc = mix(gc, mix(vec3(L), gc, 0.56) * vec3(1.1, 0.93, 0.86), gg * 0.9);   // (round 10: a watered lawn in the dust, no bright green)
          if (gg < 1.0) {
          float tl = dot(texelColor.rgb, vec3(0.3, 0.59, 0.11)) / dot(uLuAvg, vec3(0.3, 0.59, 0.11));
          // the plain in two grounds (round 7): pale blown sand and, in broad patches with a ragged edge, a darker pavement of fine gravel, its pebbles closer
          float dz = smoothstep(0.06, 0.16, (base.r - base.b) / max(base.r, 0.001)), gp = dz * smoothstep(0.46, 0.6, luNoise(vLuW * 0.0085 + 23.0) * 0.62 + nb * 0.26 + n2 * 0.12);
          float peb = 0.0; if (near > 0.0) peb = (-0.16 * luStone(mat2(0.8, 0.6, -0.6, 0.8) * vLuW * 1.9) + 0.1 * luStone(mat2(0.6, -0.8, 0.8, 0.6) * vLuW * 3.7 + 11.3)) * (0.75 + 0.9 * gp);   // (pebbles: darker flint, paler limestone)
          sc = diffuse * base * (0.92 + 0.16 * n1) * (1.0 + ((n2 - 0.5) * 0.12 + peb) * near) * mix(1.0, tl, 0.12) * mix(vec3(1.0), vec3(0.83, 0.835, 0.87), gp);
          sc *= mix(vec3(1.0), vec3(1.16, 1.11, 1.12), dz);   // (round 12: the plain pale beige, not olive)
          sc *= 1.0 + dz * ((luNoise(vLuW * 0.0042 + 61.0) - 0.5) * 0.16 + (luNoise(vLuW * vec2(0.031, 0.012) + 29.0) - 0.5) * 0.1);   // (round 10: in place of the waves, broad paler and darker sheets of the plain, drawn out as the wind lays them)
          // the wheel tracks of cars over the plain: pairs of paler lines winding across it, here and there, none on the grey car parks
          if (near * dz > 0.0) {
          vec2 tw = vLuW + 34.0 * vec2(luNoise(vLuW * 0.011 + 3.0), luNoise(vLuW * 0.011 + 41.0));
          vec2 tq = abs(abs(mod(vec2(dot(tw, vec2(0.86, 0.51)), dot(tw, vec2(-0.34, 0.94))), vec2(43.0, 61.0)) - vec2(21.0, 30.0)) - 0.82);
          vec2 tm = (1.0 - smoothstep(0.1, 0.3, tq)) * vec2(smoothstep(0.45, 0.62, luNoise(vLuW * 0.017 + 19.0)), smoothstep(0.45, 0.62, luNoise(vLuW * 0.015 + 67.0)));
          sc *= 1.0 + 0.1 * max(tm.x, tm.y) * (0.6 + 0.4 * n2) * near * dz;
          } }
          // the artificial grass by the track, a bluer green than the watered lawns (the colour's blue against its red tells them apart, also where
          // either runs into the desert): one even colour, a muted olive as in the photographs (docs/proge/lusail.md), only the pile's fine grain near the camera; the sand lies along its edge (round 11: a calm line, low tongues; it was torn like paper)
          if (tf > 0.0) {
          float sf = clamp((q * 0.382 - 0.175) / max(0.545 - 0.298 * q, 0.05), 0.0, 1.0), sn = luNoise(vLuW * 0.9 + 3.1) * 0.6 + luNoise(vLuW * 3.3 + 8.7) * 0.4;
          tc = vec3(0.292, 0.334, 0.19) * (0.97 + 0.06 * n1);
          if (near > 0.0) tc *= 1.0 + ((luNoise(vLuW * vec2(11.0, 9.0)) - 0.5) * 0.16 + (luNoise(vLuW * 4.3 + 3.7) - 0.5) * 0.07) * near;
          // (round 14: the wind carries the sand over it on to the track: a thin veil in broad patches, drawn out in streaks, thicker towards the sand's edge)
          float sv = smoothstep(0.38, 0.8, luNoise(vLuW * 0.045 + 37.0) * 0.6 + luNoise(mat2(0.82, 0.57, -0.57, 0.82) * vLuW * vec2(0.09, 0.7) + 15.0) * 0.4);
          tc = mix(tc, vec3(0.6, 0.55, 0.42), (0.07 + 0.3 * sv + 0.25 * smoothstep(0.05, 0.5, sf)) * (0.8 + 0.4 * sn));
          tc = diffuse * mix(tc, vec3(0.7, 0.66, 0.53) * (0.92 + 0.16 * n1), smoothstep(0.42, 0.7, sf + (sn - 0.5) * 0.18) * 0.92);
          }
          diffuseColor.rgb = mix(mix(sc, gc, gg), tc, tf);
          // in the rain (round 10; Render darkens the material's own colour, m.userData.wet: diffuse 1 dry, 0.64 wet): the desert damp and browner, unevenly, the water standing
          // in shallow pans where the ground is lowest; the grass less dark than the sand
          float wk = clamp((1.0 - diffuse.r) / 0.36, 0.0, 1.0);
          if (wk > 0.0) {
          float pan = smoothstep(0.68, 0.74, luNoise(vLuW * vec2(0.13, 0.085) + 83.0) * 0.75 + n2 * 0.25) * (1.0 - gg) * wk;
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.2, 1.12, 1.02) * (0.86 + 0.34 * n1), vec3(1.3), gg), wk);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.27, 0.26), pan * 0.4);
          }
          luRel = mix(mix(0.07, 0.1, gg), 0.06, tf);   // (js/vzmetenje.js's relief of the ground: the flat gravel plain has no dunes, the lawns and the laid artificial grass no waves at all)
        }`);
    };
    m.customProgramCacheKey = () => 'luGround';
    m.userData.wet = true; m.needsUpdate = true;
  }

  // the service roads round the circuit (def.sk.svc: OSM's highway=service and =unclassified): plain asphalt on the ground, 3.5 m wide
  // for a service road and 5.5 m for an unclassified one, its tar a little darker (def.sk.svk, 1 a way), 8 cm
  // over it and drawn over it; the way walked every 8 m, but two points across only at every bend and the points either side of it (its row
  // turned half way), at either end of a stretch and where the ground between would part from the straight line by more than 2 cm (the flat
  // desert: most of the 8 m points are not needed). A road that OSM takes over the lap runs up to the barrier on either side and ends
  // along it, LU_GATE m short (the user's choice; nothing within the barriers, no underpass: OSM has them, their depth is not known): by
  // the barrier walked every metre and laid over the lap's verge there (luTop). The trees and the people off them (at every 8 m point)
  const LU_GATE = 0.35;
  // the sand on the service roads: their edges run out under it, a little further here and there, and a thin dust lies on them, thicker in
  // places, swept off where the wheels run (round 7: the edges straighter, no more smoke-like patches). The road is let through to the ground drawn under it (its own colour, whatever that is there): no extra draw nor vertex.
  function luWidth(g) {   // (each point given its row's width in the picture's u, 4 m to one: a row is two points, u 0 and the width)
    const u = g.attributes.uv, a = new Float32Array(u.count); for (let k = 0; k + 1 < a.length; k += 2) a[k] = a[k + 1] = Math.max(u.getX(k), u.getX(k + 1));
    g.setAttribute('luU', new THREE.BufferAttribute(a, 1)); return g;
  }
  function luDust(m) {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float luU; varying vec2 vLuE, vLuW; varying float vLuD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLuW = (modelMatrix * vec4(transformed, 1.0)).xz; vLuE = vec2(uv.x, luU - uv.x) * 4.0; vLuD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLuE;\n' + LU_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          float n1 = luNoise(vLuW * 0.055 + 13.0), n2 = luNoise(vLuW * 0.45 + 3.1) * 0.5 + luNoise(vLuW * 2.6 + 8.7) * 0.5, d = min(vLuE.x, vLuE.y), c = abs(vLuE.x - vLuE.y) * 0.5;
          float e = 0.02 + 0.3 * n1 * n1 + (n2 - 0.5) * 0.16, tr = 1.0 - smoothstep(0.12, 0.62, abs(c - 0.8));   // (tr: where the wheels run and sweep it clean)
          float du = smoothstep(0.4, 0.85, luNoise(vLuW * 0.038 + 51.0) * 0.8 + n2 * 0.2);
          // (round 10: the asphalt picture's large dark blots taken out, its own blurred copy in their place: an old, sun-bleached road, one even grey; a clear edge)
          vec3 flat3 = mapTexelToLinear(texture2D(map, vUv, 6.0)).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vColor.rgb * flat3, 0.72) * (0.95 + 0.1 * n1);
          diffuseColor.a *= smoothstep(e - 0.02, e + 0.12, d) * (1.0 - (0.08 + 0.36 * du) * (1.0 - 0.45 * tr) * (0.75 + 0.5 * n2));
          diffuseColor.rgb *= 1.0 - 0.05 * tr;
        }`);
    };
    m.customProgramCacheKey = () => 'luDust'; return m;
  }
  const luTop = (x, z) => {   // the ground as drawn: the terrain, or the lap's verge (rbVerge, to 3.2 m past the barrier) where that is higher
    const g = nrGround(x, z), n = nrNear(x, z); if (n.i < 0 || n.dd > 3.2) return g;
    const d = Math.abs(n.lat), v = API.rbVerge(n.i, n.lat > 0 ? 1 : -1); let k = 1; while (k < v.length - 1 && d > v[k][0]) k++;
    const a = v[k - 1], b = v[k]; return Math.max(g, API.T.hy[n.i] + lerp(a[1], b[1], clamp((d - a[0]) / (b[0] - a[0] || 1), 0, 1)));
  };
  const LU_SVC_HW = [1.75, 2.75];   // (half the width of a service road and of an unclassified one)
  function luRoads({ root, tex, exclPush, CR }, st) {
    const sk = API.T.def.sk || {}, S = sk.svc || [], K = sk.svk || [], rb = new RB(true), COL = [[1.12, 1.07, 1.0], [1.04, 1.0, 0.95]], HWS = LU_SVC_HW;
    let col = COL[0], HW = HWS[0];
    const rowAt = (q, pts, al) => {   // (left to right in the way's direction: (nx, nz) its right)
      const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], la = Math.hypot(x - a[0], z - a[1]) || 1, lb = Math.hypot(b[0] - x, b[1] - z) || 1, even = Math.abs(la - lb) < 2, dx = even ? b[0] - a[0] : (x - a[0]) / la + (b[0] - x) / lb, dz = even ? b[1] - a[1] : (z - a[1]) / la + (b[1] - z) / lb, dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
      return { row: [-HW, HW].map(o => { const px = x + nx * o, pz = z + nz * o; return [px, luTop(px, pz) + 0.08, pz]; }), al };
    };
    const off = (x, z) => { const n = nrNear(x, z); return n.i < 0 || n.dd >= LU_GATE; }, clear = (R) => R.row.every(e => off(e[0], e[2])) && off((R.row[0][0] + R.row[1][0]) / 2, (R.row[0][2] + R.row[1][2]) / 2);
    // a row with one edge within the barrier: that edge at the barrier, if over 1.2 m of the road is left past it (it runs on along the barrier, narrower)
    const byBar = (R) => {
      const [a, b] = R.row, ia = off(a[0], a[2]), ib = off(b[0], b[2]); if (ia === ib) return R;
      const A = ia ? a : b, B = ia ? b : a; let lo = 0, hi = 1;
      for (let k = 0; k < 8; k++) { const t = (lo + hi) / 2; if (off(lerp(A[0], B[0], t), lerp(A[2], B[2], t))) lo = t; else hi = t; }
      if (lo * HW * 2 < 1.2) return R;
      const x = lerp(A[0], B[0], lo), z = lerp(A[2], B[2], lo), C = [x, luTop(x, z) + 0.08, z]; return { row: ia ? [a, C] : [C, b], al: R.al, cut: true };
    };
    // the end of a stretch at the barrier: from its last whole row (at q0) either edge on by itself (way dir) to the barrier, so that the road ends along it, not across
    const tail = (rows, q0, dir) => {
      const out = [], end = [null, null]; let cur = rows[q0];
      for (let q = q0 + dir, s = 0; s < 9 && (!end[0] || !end[1]); q += dir, s++) {
        const nx = rows[q]; if (!nx || Math.abs(nx.al - rows[q0].al) > 9) break;
        const row = [0, 1].map(e => {
          if (end[e]) return end[e];
          const A = cur.row[e], B = nx.row[e]; if (off(B[0], B[2])) return B;
          let lo = 0, hi = 1; for (let k = 0; k < 8; k++) { const t = (lo + hi) / 2; if (off(lerp(A[0], B[0], t), lerp(A[2], B[2], t))) lo = t; else hi = t; }
          const x = lerp(A[0], B[0], lo), z = lerp(A[2], B[2], lo); return end[e] = [x, luTop(x, z) + 0.08, z]; });
        out.push({ R: { row, al: nx.al }, bend: true }); cur = { row };
      }
      return out;
    };
    const emit = (run) => {   // a stretch of points off the barriers: its rows, the straight ones between bends thinned
      let prev = -1;
      const put = (R) => { const r = rb.row(R.row, [col, col], R.row.map((e, j) => [j * HW / 2, R.al / 4])); if (prev >= 0) rb.link(prev, r, 0, 1); prev = r; };
      let i = 0; put(run[0].R);
      while (i < run.length - 1) {
        let j = i + 1;
        while (j + 1 < run.length && !run[j].bend && run[j + 1].R.al - run[i].R.al < 200) {   // (as far as the ground between stays within 2 cm of the straight line, under 200 m)
          const A = run[i].R.row, B = run[j + 1].R.row, L = run[j + 1].R.al - run[i].R.al;
          let ok = true;
          for (let m = i + 1; m <= j && ok; m++) { const f = (run[m].R.al - run[i].R.al) / L; for (let e = 0; e < 2; e++) if (Math.abs(lerp(A[e][1], B[e][1], f) - run[m].R.row[e][1]) > 0.02) { ok = false; break; } }
          if (!ok) break; j++;
        }
        put(run[j].R); i = j;
      }
    };
    for (let k = 0, w = 0; k < S.length; w++) {
      const n = S[k], p = [], cl = K[w] ? 1 : 0; col = COL[cl]; HW = HWS[cl]; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2;
      const pts = [], bend = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8)); for (let t = 0; t < m; t++) { pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); bend.push(t === 0); } }
      pts.push(p[n - 1]); bend.push(true);
      for (let q = pts.length - 2; q >= 0; q--) {   // (by the barrier every metre)
        const [ax, az] = pts[q], [bx, bz] = pts[q + 1], L = Math.hypot(bx - ax, bz - az); let by = false;
        for (let t = 0; t <= 4 && !by; t++) { const nn = nrNear(lerp(ax, bx, t / 4), lerp(az, bz, t / 4)); by = nn.i >= 0 && nn.dd < 4 + HW; }
        if (by && L > 1.5) { const m = Math.ceil(L), add = []; for (let t = 1; t < m; t++) add.push([lerp(ax, bx, t / m), lerp(az, bz, t / m), 1]); pts.splice(q + 1, 0, ...add); bend.splice(q + 1, 0, ...add.map(() => false)); }
      }
      let along = 0, run = [], from = 0; const rows = [];
      for (let q = 0; q < pts.length; q++) { if (q) along += Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]); rows.push(byBar(rowAt(q, pts, along))); }
      const done = (to) => {   // the stretch from..to of whole rows, with its ends at the barrier; none under 40 m between two barriers (a piece that leads nowhere), nor a stub under 2 m
        const c0 = from > 0, c1 = to < pts.length - 1, L = run.length ? rows[to].al - rows[from].al : 0;
        if (run.length && L >= (c0 && c1 ? 40 : c0 || c1 ? 2 : 0)) emit([...(c0 ? tail(rows, from, -1).reverse() : []), ...run, ...(c1 ? tail(rows, to, 1) : [])]);
        run = [];
      };
      for (let q = 0; q < pts.length; q++) {
        const [x, z, fine] = pts[q];
        if (!clear(rows[q])) { done(q - 1); continue; }
        if (!run.length) from = q;
        run.push({ R: rows[q], bend: bend[q] || !!bend[q - 1] || !!bend[q + 1] || [q - 1, q, q + 1].some(e => rows[e] && rows[e].cut) });
        if (!fine || q % 4 === 0) { exclPush(x, z, HW + 1.5); const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, HW + 0.5); }
        if (q) st.road += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
      }
      done(pts.length - 1);
    }
    if (rb.empty) return;
    const m = new THREE.Mesh(luWidth(rb.geometry()), luDust(new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'lusail service roads'; root.add(m);
  }

  // the palms and the other lone trees (def.sk.tr: [x, z, ...]: OSM natural=tree and tree_row): date palms, every seventh a shade tree; not
  // where the builder put a stand, a building or a road (excluded), nor by the track; those within 70 m of the road in full and casting
  // shadows, the others plainer and without (as the builder's own trees out there); one instanced draw a kind (and its far kind) a chunk.
  // The full ones in chunks of 128 m: a chunk none of whose trees is within LU_LOD of the camera drawn with the plainer tree (the same
  // instances, its geometry swapped each frame: luLod, World.update's dyn.ext), as those 70 m off the road seen from it; its shadow with it
  // (NIZKA's coarse shadow copy as it was)
  const LU_LOD = 120;
  // the night (the user's choice of 27. 12. 2026 on the Odločitve page, 664, B: a bluish white light, the road lit over its whole width, the pools
  // still to be seen): the pools of js/render.js floodlights in a cool white, two and a half times as wide (8 half widths of the road: 46 m, so
  // that those every 30 m run into each other) and three quarters as strong; the same poles, no mesh more
  const LU_NIGHT = { col: 0xdee6ff, w: 8, k: 0.75, off: 0.2 };
  // in front of the stands the light is their lamps' (js/render-vecer.js stands: narrow pools on the stand's half of the road): there a strip of the
  // same white over the whole road and its verges, LU_STAND[0] of a pole's pool at its brightest by each pool and [1] between them, so that the main
  // straight is as light as the rest of the lap. One mesh, one draw call, built when the lights first come on; none by day nor in the morning
  const LU_STAND = [0.5, 0.36], LU_ACR = [-22, -15, -9.5, -5.7, 0, 5.7, 9.5, 15, 22], LU_ACK = [0, 0.2, 0.62, 0.92, 1, 0.92, 0.62, 0.2, 0];   // (across: metres from the road's middle, its share there)
  function luStandLight(o) {
    const T = API.T, prev = o.out.nightK, STEP = 4; let me = null;
    const build = () => {
      const V = typeof Render !== 'undefined' && Render.ext && Render.ext.vecer, P = V ? V.stands(o.out, T).pool : [], pos = [], col = [], idx = [], n = Math.round(T.len / STEP), W = LU_ACR.length; let last = -2;
      const at = P.map(p => p[0] * T.ds);
      for (let q = 0; q <= n; q++) {
        const s = q * T.len / n, i = T.idx(s); let d = 1e9; for (const c of at) { const e = Math.abs(s - c) % T.len; d = Math.min(d, e, T.len - e); }
        if (d > 30) continue;   // (the poles' light from there on)
        const g = (d < 8 ? lerp(LU_STAND[0], LU_STAND[1], d / 8) : LU_STAND[1] * (1 - Math.min(1, (d - 8) / 22)));
        for (let c = 0; c < W; c++) { const x = T.px[i] + T.nx[i] * LU_ACR[c], z = T.pz[i] + T.nz[i] * LU_ACR[c], v = g * LU_ACK[c]; pos.push(x, Math.max(T.hy[i], Math.abs(LU_ACR[c]) > T.w ? luTop(x, z) : 0) + 0.1, z); col.push(v, v, v); }
        const b = pos.length / 3 - W; if (last === q - 1) for (let c = 0; c + 1 < W; c++) idx.push(b - W + c, b - W + c + 1, b + c, b - W + c + 1, b + c + 1, b + c);
        last = q;
      }
      if (!idx.length) return false;
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx);
      const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: LU_NIGHT.col, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.name = 'lusail stand light'; m.renderOrder = 1; o.root.add(m); return m;
    };
    o.out.nightK = (k) => { if (prev) prev(k); const e = 0.56 * LU_NIGHT.k * sstep(0.3, 0.4, k) * (0.6 + 0.4 * k); if (e > 0 && me === null) me = API.ownRnd(build); if (me) { me.visible = e > 0; me.material.opacity = e; } };
  }
  function luLoneTrees({ root, exclPush, excluded, out }, st) {
    const tr = (API.T.def.sk || {}).tr || [], R = rng(9319), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const matF = API.ownRnd(() => new THREE.MeshLambertMaterial({ vertexColors: true })); out.floodLook = LU_NIGHT;   // (round 13: no light of the palms' own at night, only the road is lit, 664 B; it made every trunk by the road glow green)
    const ch = [[0, false], [1, false], [0, true], [1, true]].map(([k, far]) => new IChunks(luTreeGeo(k, far), far ? matF : mat, far ? 512 : 128));   // (in chunks: those behind the camera not drawn)
    const old = [0, 1].map(() => ({ map: new Set(), gone: new Set() }));   // (the full ones' chunks as they were, 384 m: how many names they took)
    for (let k = 0; k + 1 < tr.length; k += 2) {
      const x = tr[k], z = tr[k + 1], kind = (k >> 1) % 7 === 3 ? 1 : 0, nn = nrNear(x, z), r1 = R(), r2 = R(), r3 = R();
      if ((nn.i >= 0 && nn.dd < 3) || excluded(x, z)) continue;
      const far = nn.i < 0 || nn.dd > 70, h = kind === 0 ? 7 + r1 * 5 : 5 + r1 * 3, w = h * (kind === 0 ? 0.6 + r2 * 0.14 : 1.25 + r2 * 0.3), cv = 0.9 + r3 * 0.2;
      const c = ch[kind + (far ? 2 : 0)], g0 = c.gone ? c.gone.size : 0;
      c.add(x, nrGround(x, z) - 0.1, z, R() * TAU, w, h, [cv, cv, cv]); nrShade(x, z, w * (kind === 0 ? 0.3 : 0.44), 1); exclPush(x, z, w * 0.4); st.trees++;
      if (!far) (c.gone && c.gone.size > g0 ? old[kind].gone : old[kind].map).add(Math.floor(x / 384) + ',' + Math.floor(z / 384));
    }
    const lod = [];
    ch.forEach((c, j) => {
      const n0 = root.children.length;
      if (j < 2) {   // the full ones: built on World's own generator, then as many of the seeded race's numbers taken as its 384 m chunks took
        let cnt = 0; const at = [], add = root.add;   // (the numbers taken by the time each chunk's mesh joins: the same for each chunk, k)
        root.add = function (o) { if (o.isInstancedMesh && o.material === mat) at.push(cnt); return add.apply(this, arguments); };
        API.ownRnd(() => { const r = Math.random; Math.random = () => { cnt++; return r(); }; try { c.addTo(root, true); } finally { Math.random = r; root.add = add; } });
        const gn = (S) => S.map.size + (S.gone ? [...S.gone].filter(q => !S.map.has(q)).length : 0), d = gn(c) - gn(old[j]), k = at.length > 1 ? at[1] - at[0] : at.length ? at[0] : 0;
        for (let u = cnt - d * k; u > 0; u--) Math.random();
      } else c.addTo(root, false);
      if (j < 2) for (const im of root.children.slice(n0)) if (im.isInstancedMesh && im.material === mat) {   // (not NIZKA's shadow copies)
        const fb = ch[j + 2].base, g = API.ownRnd(() => new THREE.BufferGeometry());   // (World's own generator for its name: a seeded race runs as before)
        for (const a in fb.attributes) g.setAttribute(a, fb.attributes[a]); if (fb.index) g.setIndex(fb.index); g.boundingSphere = im.geometry.boundingSphere;
        const P = [], M = im.instanceMatrix.array; for (let t = 0; t < im.count; t++) P.push(im.position.x + M[t * 16 + 12], im.position.z + M[t * 16 + 14]);
        lod.push({ im, near: im.geometry, far: g, P });
      }
    });
    if (!lod.length) return;
    const prev = out.dyn.ext, L2 = LU_LOD * LU_LOD;
    out.dyn.ext = (t, car, cam, race) => { if (prev) prev(t, car, cam, race); luLod(lod, car && cam ? cam.position : null, L2); };
  }
  function luLod(lod, c, L2) {   // each chunk of full trees: the full tree while one of them is within LU_LOD of the camera (no car: as built)
    for (const o of lod) {
      let g = o.near;
      if (c) { g = o.far; for (let k = 0; k < o.P.length; k += 2) { const dx = o.P[k] - c.x, dz = o.P[k + 1] - c.z; if (dx * dx + dz * dz < L2) { g = o.near; break; } } }
      if (o.im.geometry !== g) o.im.geometry = g;
    }
  }

  // a band of windows on a wall (in the facade picture: bays of 3.3 m, floors of 3.2 m; they light up at dusk and at night: Render.litWindows),
  // 3 cm out from it: the wall's middle at (fx, fz), along it (ux, uz), hl to each side of the middle less a pillar at each end; from y0 to y1
  // high; (cx, cz) the building's middle, for which way the band faces
  function luBand(fac, fx, fz, ux, uz, hl, y0, y1, cx, cz, col) {
    if (hl < 3 || y1 - y0 < 2) return;
    const bays = Math.max(1, Math.round(hl * 2 / 3.3)), fl = Math.max(1, Math.round((y1 - y0) / 3.2));
    fac.quadO([fx - ux * hl, y0, fz - uz * hl], [fx + ux * hl, y0, fz + uz * hl], [fx + ux * hl, y1, fz + uz * hl], [fx - ux * hl, y1, fz - uz * hl], col, [cx, (y0 + y1) / 2, cz], [[0, 0], [bays, 0], [bays, fl], [0, fl]]);
  }

  // the paddock building behind the garages (def.sk.pitb: [x, z, length, width, angle (deg), height]): a long white block, its glass front
  // to the straight (luBand), a pale roof
  function luPaddock({ scen, exclPush, CR }, st, fac) {
    const B = (API.T.def.sk || {}).pitb; if (!B) return;
    const [x, z, L, W, deg, h] = B, rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), nx = -s, nz = c;   // (nx, nz: its back, away from the straight: the straight's right)
    let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
    box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, [0.93, 0.92, 0.89], [0.8, 0.8, 0.79], true);
    {   // (round 10, by eye: its long roof no blank slab: a low upstand round it, the sheets' joints every 8 m, air units on it; its own row of numbers)
      const g = scen.get(x, z), R = rng(9410), yt = y + h, at = (a, b) => [x + a * c - b * s, z + a * s + b * c], IN = [0.76, 0.75, 0.72], UT = [0.93, 0.92, 0.89], JO = [0.62, 0.62, 0.6];
      for (const e of [-1, 1]) { const [ax, az] = at(0, e * (W / 2 - 0.15)), [bx, bz] = at(e * (L / 2 - 0.15), 0); box(g, ax, yt - 0.05, az, L, 0.5, 0.3, rot, IN, UT); box(g, bx, yt - 0.05, bz, 0.3, 0.5, W - 0.6, rot, IN, UT); }
      for (let t = -L / 2 + 8; t < L / 2 - 4; t += 8) { const q = (a, b) => { const [u, v] = at(a, b); return [u, yt + 0.05, v]; }; g.quadUp(q(t - 0.08, -W / 2 + 0.3), q(t + 0.08, -W / 2 + 0.3), q(t + 0.08, W / 2 - 0.3), q(t - 0.08, W / 2 - 0.3), [JO, JO, JO, JO]); }
      for (let t = -L / 2 + 12; t < L / 2 - 8; t += 14 + R() * 10) { const [u, v] = at(t, (R() - 0.5) * W * 0.5); box(g, u, yt, v, 2 + R() * 1.6, 1 + R() * 0.5, 1.5 + R() * 0.6, rot, [0.6, 0.61, 0.61], [0.74, 0.75, 0.75]); }
    }
    luBand(fac, x - nx * (W / 2 + 0.03), z - nz * (W / 2 + 0.03), c, s, L / 2 - 3, y + 3.4, y + h - 0.9, x, z, [0.86, 0.9, 0.96]);
    for (let t = -L / 2; t <= L / 2; t += 20) { exclPush(x + c * t, z + s * t, W / 2 + 4); CR.avoid(x + c * t, z + s * t, W / 2 + 2); }
    st.buildings++;
  }

  // the buildings OSM draws as no rectangle (B, def.sk.bldo and, further out, bldof: [height, n, x, z, ...]: an L, wings round a court) by their own outline: its walls
  // straight up from the lowest ground under it, a flat roof over it (the outline cut into triangles), bands of windows on the walls long
  // enough for them (the taller ones), as the boxes'; the ground kept clear along its walls
  function luOutlines({ scen, exclPush, CR }, st, fac, R, WALL, ROOF, GLASS, B) {
    for (let k = 0; k < B.length;) {
      const h = B[k], n = B[k + 1], P = []; for (let q = 0; q < n; q++) P.push([B[k + 2 + q * 2], B[k + 3 + q * 2]]); k += 2 + n * 2;
      let y = 1e9, cx = 0, cz = 0, ar = 0;
      for (let q = 0; q < n; q++) { const [ax, az] = P[q], [bx, bz] = P[(q + 1) % n]; y = Math.min(y, nrGround(ax, az)); cx += ax / n; cz += az / n; ar += ax * bz - bx * az; }
      const sg = ar > 0 ? 1 : -1, g = scen.get(cx, cz), wall = WALL[Math.floor(R() * 3)], roof = ROOF[Math.floor(R() * 2)], gl = GLASS[Math.floor(R() * 2)], y0 = y - 0.4, y1 = y + h;
      for (let q = 0; q < n; q++) {   // (the inside of each wall: 1 m from its middle towards the outline's inside, by the outline's turning)
        const [ax, az] = P[q], [bx, bz] = P[(q + 1) % n], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, mx = (ax + bx) / 2, mz = (az + bz) / 2;
        const ix = mx - uz * sg, iz = mz + ux * sg;
        g.quadO([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], wall, [ix, (y0 + y1) / 2, iz]);
        if (h >= 5) luBand(fac, mx + uz * sg * 0.03, mz - ux * sg * 0.03, ux, uz, l / 2 - 2.5, y + 0.9, y1 - 1, ix, iz, gl);
        for (let t = 0; t <= l; t += 12) { exclPush(ax + ux * t, az + uz * t, 3); CR.avoid(ax + ux * t, az + uz * t, 2); }
      }
      const tri = THREE.ShapeUtils.triangulateShape(P.map(([a, b]) => new THREE.Vector2(a, b)), []);
      for (const [a, b, c] of tri) g.triO([P[a][0], y1, P[a][1]], [P[b][0], y1, P[b][1]], [P[c][0], y1, P[c][1]], roof, [cx, y1 - 1, cz]);
      st.buildings++;
    }
  }

  // a slanting beam from a to b (four sides, r half its thickness), and a post of the paddock's canopies (round 15): its trunk to 0.55 of the
  // height, four boughs from there up to the roof, as a tree's (the designer's page: the metal canopies recall the branches of a tree)
  function luTram(g, a, b, r, col) {
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, px = -dz / l * r, pz = dx / l * r, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const P = (q, s, h) => [q[0] + px * s, q[1] + r * h, q[2] + pz * s], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) { const [s, h] = C[k], [u, v] = C[(k + 1) % 4]; g.quadO(P(a, s, h), P(a, u, v), P(b, u, v), P(b, s, h), col, m); }
  }
  function luDrevo(g, x, gy, z, top, ux, uz, ix, iz, col) {
    const y = gy + (top - gy) * 0.55;
    cyl(g, x, gy - 0.2, z, 0.17, y - gy + 0.2, 6, col);
    for (const [u, i] of [[-2.4, -0.7], [2.4, -0.7], [-1.7, 2.6], [1.7, 2.6]]) luTram(g, [x, y - 0.1, z], [x + ux * u + ix * i, top, z + uz * u + iz * i], 0.09, col);
  }

  // the club's terrace on the north end of the pit building (round 15; the designer's page: spacious terraces at the building's northern end
  // over the main straight, a spiral staircase up to them): a deck over the last 40 m of the garages' roof, a glass balustrade to the straight,
  // a light shade roof over its back half, and the staircase round a column at the building's end. Its sizes and colours by eye
  function luKlub({ scen, exclPush, CR }, st) {
    const T = API.T, W = [0.93, 0.92, 0.89], DECK = [0.7, 0.62, 0.51], GL = [0.62, 0.74, 0.8], UND = [0.6, 0.58, 0.54], ST = [0.74, 0.73, 0.7];
    const over = Object.prototype.hasOwnProperty.call(scen, 'get') ? Object.getPrototypeOf(scen) : scen;   // (the shared builder's scen drops what stands over a garage; the terrace belongs there)
    const pos = (q, o) => { const i = T.idx(T.startS + q), a = T.br[i] + 18 + o, e = T.startS + q - i * T.ds; return { x: T.px[i] + T.tx[i] * e + T.nx[i] * a, z: T.pz[i] + T.tz[i] * e + T.nz[i] * a, y: T.hy[i], r: Math.atan2(T.tz[i], T.tx[i]) }; };   // (e: on from the track's sample, one every 2 m, so the ends meet)
    const B = (q, o, y, l, h, w, c, top) => { const p = pos(q, o); box(over.get(p.x, p.z), p.x, p.y + y, p.z, l, h, w, p.r, c, top || c); };
    for (let q = 65; q < 100; q += 10) {
      B(q, 4, 8.2, 10.02, 1.46, 9.2, W, DECK);                                                     // the deck, over the roof's own fittings (the air units reach 9.62)
      B(q, -0.5, 9.6, 9.9, 0.95, 0.06, GL); B(q, -0.5, 10.55, 10.02, 0.08, 0.14, W);               // the balustrade and its rail
      B(q, 8.57, 9.6, 9.9, 0.95, 0.06, GL); B(q, 8.57, 10.55, 10.02, 0.08, 0.14, W);               // the same along the back, over the garages' roof
      B(q, 5.6, 12.6, 10.02, 0.28, 6, UND, W);                                                     // the shade roof
      for (const e of [-3.3, 3.3]) { B(q + e, 3, 9.6, 0.16, 3, 0.16, W); B(q + e, 1, 9.6, 1.5, 0.75, 1.5, DECK, W); }   // its posts; tables before it
    }
    const c = pos(104.2, 4.2), g = scen.get(c.x, c.z), n = 30, y0 = c.y, H = 9.6, P = (a, r, y) => [c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r], a0 = c.r + Math.PI - 1.75 * TAU;
    cyl(g, c.x, y0 - 0.3, c.z, 0.45, H + 1.5, 10, W);
    for (let k = 0; k < n; k++) {   // (1.75 turns, ending at the deck: each step's tread and the white parapet outside it)
      const a = a0 + 1.75 * TAU * k / n, b = a0 + 1.75 * TAU * (k + 1) / n, ya = y0 + H * k / n, yb = y0 + H * (k + 1) / n, m = (a + b) / 2;
      g.quadO(P(a, 0.4, yb), P(b, 0.4, yb), P(b, 3, yb), P(a, 3, yb), ST, P(m, 1.7, yb - 1)); g.quadO(P(a, 0.4, ya - 0.2), P(b, 0.4, yb - 0.2), P(b, 3, yb - 0.2), P(a, 3, ya - 0.2), UND, P(m, 1.7, yb + 1));
      if (k === n - 1) break;   // (the last step opens onto the landing)
      g.quadO(P(a, 3.05, ya - 0.3), P(b, 3.05, yb - 0.3), P(b, 3.05, yb + 1.05), P(a, 3.05, ya + 1.05), W, P(m, 1, ya)); g.quadO(P(a, 3, ya - 0.3), P(b, 3, yb - 0.3), P(b, 3, yb + 1.05), P(a, 3, ya + 1.05), W, P(m, 5, ya));
    }
    // the landing from the last step to the deck, its two parapets (the inner one closes the stairs' open end too), and the glass on the deck's end beside it
    B(100.7, 4.755, 9.38, 1.46, 0.25, 1.2, ST); B(101.85, 4.13, 9.3, 3.9, 1.35, 0.06, W); B(100.6, 5.38, 9.3, 1.6, 1.35, 0.06, W);
    for (const [o, w] of [[1.8, 4.6], [7, 3.2]]) { B(99.97, o, 9.6, 0.06, 0.95, w, GL); B(99.97, o, 10.55, 0.14, 0.08, w, W); }
    B(60.03, 4, 9.6, 0.06, 0.95, 9.1, GL); B(60.03, 4, 10.55, 0.14, 0.08, 9.2, W);   // and across the deck's far end
    exclPush(c.x, c.z, 5); CR.avoid(c.x, c.z, 5); st.buildings++;
  }

  // the footprints OSM draws as sculptures (def.sk.nad: [height, n, x, z, ...], no form nor height there): each a low, thin, pale flat roof
  // over its footprint (its top, its shaded underside, its edge) on slender posts 1.2 m in from the edge, some 9 m apart, none on a service
  // road that runs under it (def.sk.svc: the post moved on along the edge to the road's side); the ground under it kept clear of the trees
  // and the crowd
  function luCanopies({ scen, exclPush, CR }, st) {
    const sk = API.T.def.sk || {}, B = sk.nad || [], S = sk.svc || [], K = sk.svk || [], TOP = [0.9, 0.88, 0.83], EDGE = [0.94, 0.93, 0.9], UND = [0.58, 0.56, 0.52], POST = [0.82, 0.81, 0.78];
    const onRoad = (x, z) => {   // (on a service road's asphalt or within 0.5 m of it)
      for (let k = 0, w = 0; k < S.length; k += 1 + S[k] * 2, w++) for (let q = 0, hw = LU_SVC_HW[K[w] ? 1 : 0] + 0.5; q + 1 < S[k]; q++) {
        const ax = S[k + 1 + q * 2], az = S[k + 2 + q * 2], dx = S[k + 3 + q * 2] - ax, dz = S[k + 4 + q * 2] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(x - ax - dx * t, z - az - dz * t) < hw) return true;
      }
      return false;
    };
    for (let k = 0; k < B.length;) {
      const h = B[k], n = B[k + 1], P = []; for (let q = 0; q < n; q++) P.push([B[k + 2 + q * 2], B[k + 3 + q * 2]]); k += 2 + n * 2;
      let y = 1e9, cx = 0, cz = 0, ar = 0;
      for (let q = 0; q < n; q++) { const [ax, az] = P[q], [bx, bz] = P[(q + 1) % n]; y = Math.min(y, nrGround(ax, az)); cx += ax / n; cz += az / n; ar += ax * bz - bx * az; }
      const sg = ar > 0 ? 1 : -1, g = scen.get(cx, cz), y1 = y + h, y0 = y1 - 0.45; let acc = 9;
      for (let q = 0; q < n; q++) {
        const [ax, az] = P[q], [bx, bz] = P[(q + 1) % n], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, ix = -uz * sg, iz = ux * sg;   // (ix, iz: towards the outline's inside)
        g.quadO([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], EDGE, [(ax + bx) / 2 + ix, (y0 + y1) / 2, (az + bz) / 2 + iz]);
        for (let t = 1.2; t < l; t += 1) { if (acc >= 9 && l - t > 0.8) { const x = ax + ux * t + ix * 1.2, z = az + uz * t + iz * 1.2; if (!onRoad(x, z)) { const gy = nrGround(x, z); luDrevo(g, x, gy, z, y0, ux, uz, ix, iz, POST); acc = 0; } } acc += 1; }
        acc += Math.min(1.2, l);
      }
      const tri = THREE.ShapeUtils.triangulateShape(P.map(([a, b]) => new THREE.Vector2(a, b)), []);
      for (const [a, b, c] of tri) for (const [yy, col, iy] of [[y1, TOP, y1 - 1], [y0, UND, y0 + 1]]) g.triO([P[a][0], yy, P[a][1]], [P[b][0], yy, P[b][1]], [P[c][0], yy, P[c][1]], col, [cx, iy, cz]);
      {   // (round 10, by eye: the sheets the flat roof is laid of, their seams along its longest edge every 3 m, and a low upstand round it: not one blank slab)
        let e = 0, el = 0; for (let q = 0; q < n; q++) { const l = Math.hypot(P[(q + 1) % n][0] - P[q][0], P[(q + 1) % n][1] - P[q][1]); if (l > el) { el = l; e = q; } }
        const ux = (P[(e + 1) % n][0] - P[e][0]) / el, uz = (P[(e + 1) % n][1] - P[e][1]) / el, Q = P.map(([a, b]) => [a * ux + b * uz, b * ux - a * uz]), v0 = Math.min(...Q.map(p => p[1])), v1 = Math.max(...Q.map(p => p[1])), SEAM = [0.7, 0.68, 0.63];
        for (let v = v0 + 3; v < v1 - 1; v += 3) {
          const X = []; for (let q = 0; q < n; q++) { const [a, b] = Q[q], [c, d] = Q[(q + 1) % n]; if ((b <= v) !== (d <= v)) X.push(a + (c - a) * (v - b) / (d - b)); }
          X.sort((a, b) => a - b); for (let q = 0; q + 1 < X.length; q += 2) { const at = (a, b) => [a * ux - b * uz, y1 + 0.05, a * uz + b * ux]; g.quadUp(at(X[q], v - 0.07), at(X[q + 1], v - 0.07), at(X[q + 1], v + 0.07), at(X[q], v + 0.07), [SEAM, SEAM, SEAM, SEAM]); }
        }
        for (let q = 0; q < n; q++) { const [ax, az] = P[q], [bx, bz] = P[(q + 1) % n], l = Math.hypot(bx - ax, bz - az); if (l > 0.6) box(g, (ax + bx) / 2, y1 - 0.02, (az + bz) / 2, l, 0.24, 0.22, Math.atan2(bz - az, bx - ax), EDGE, EDGE); }
      }
      const inP = (x, z) => { let r = false; for (let q = 0; q < n; q++) { const [ax, az] = P[q], [bx, bz] = P[(q + 1) % n]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) r = !r; } return r; };
      for (let x = Math.min(...P.map(p => p[0])) + 2; x < Math.max(...P.map(p => p[0])); x += 5) for (let z = Math.min(...P.map(p => p[1])) + 2; z < Math.max(...P.map(p => p[1])); z += 5) if (inP(x, z)) { exclPush(x, z, 4.5); CR.avoid(x, z, 4.5); }
      st.canopies++;
    }
  }

  // the horizon (def.far, Riverside's rsFar): the flat desert in its pale haze, the new town's towers by the sea to the east greyer and bluer
  const luFarCol = (h, d) => {
    const c = h < 22 ? [0.72, 0.64, 0.5] : h < 50 ? [0.64, 0.61, 0.56] : [0.56, 0.59, 0.64], f = (1 - Math.exp(-d / 9000)) * 0.9;
    return c.map((v, k) => lerp(v, [0.88, 0.84, 0.78][k], f));
  };

  // LK.extra: the service roads, the paddock building, the buildings by the circuit (OSM outlines as boxes, those of no rectangle by their own outline: white, sand and stone-coloured
  // render, flat pale roofs; the taller ones with bands of windows on their long walls, the big ones all round), the low roofs over OSM's sculptures (luCanopies), the palms and the lone
  // trees, the horizon; before the crowds and the builder's trees, which keep clear of them. The glass of all of them one draw
  // the kerbs maroon and white: until round 13 in slanting stripes (the photographs of 2016-2021), since round 14 in the woven triangles the kerbs
  // were painted in for 2025 together with the run-offs (docs/proge/lusail.md; the shapes and their size an estimate); one picture is 2 m of the kerb
  const LU_MAR = '#7d1a35';
  // and on 16 m of it (LU_CURB pictures' lengths in one, the paint worn: round 5, by eye) the rubber that tyres leave along it, thickest by the
  // track, scuffs across, chips in the paint down to the concrete and the dust in the outer corner
  const LU_CURB = 8;
  function luCurb() {
    const W = 64, P = 256, H = P * LU_CURB, R = rng(9351), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#f1eee6'; x.fillRect(0, 0, W, H); x.fillStyle = LU_MAR;
    for (let k = 0, n = 12, q = H / n; k < n; k++) {   // (round 14: woven triangles 1.3 m long, their points to the track, a small pale one in each)
      const y = k * q, tri = (a, b, h) => { x.beginPath(); x.moveTo(b, y + q / 2 - h); x.lineTo(a, y + q / 2); x.lineTo(b, y + q / 2 + h); x.fill(); };
      x.fillStyle = LU_MAR; tri(3, W, q / 2 - 2); x.fillStyle = '#e4d9c2'; tri(W * 0.6, W * 0.9, q * 0.13);
    }
    x.fillStyle = '#5b3a2a'; x.fillRect(W * 0.94, 0, W * 0.06, H);
    const wrap = (y, h, f) => { f(y); if (y + h > H) f(y - H); if (y - h < 0) f(y + H); };   // (what runs over the picture's end goes on at its start)
    for (let k = 0; k < 26 * LU_CURB; k++) {   // chips: bare concrete
      const y = R() * H, u = R() * W, r = 0.8 + R() * R() * 3.4, h = r * (1.5 + 3 * R()); x.fillStyle = `rgba(150,145,135,${0.25 + 0.4 * R()})`;
      wrap(y, h, (q) => { x.beginPath(); x.ellipse(u, q, r, h, 0.4 * (R() - 0.5), 0, 7); x.fill(); });
    }
    x.lineCap = 'round';
    for (let k = 0; k < 7 * LU_CURB; k++) {   // rubber: long streaks along the kerb, bent off it at one end
      const y = R() * H, h = 90 + R() * 330, u = W * (0.04 + 0.8 * R() * R()), v = u + W * (R() - 0.35) * 0.3; x.strokeStyle = `rgba(22,20,22,${0.07 + 0.17 * R()})`; x.lineWidth = 3 + R() * 9;
      wrap(y, h, (q) => { x.beginPath(); x.moveTo(u, q); x.quadraticCurveTo(u, q + h * 0.6, v, q + h); x.stroke(); });
    }
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(20,18,20,0.2)'); g.addColorStop(0.35, 'rgba(20,18,20,0.03)'); g.addColorStop(0.7, 'rgba(120,100,70,0.05)'); g.addColorStop(1, 'rgba(110,92,62,0.4)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1 / LU_CURB); t.anisotropy = 4; t.userData = { luCurb: true }; return t;
  }
  // the dust and the sun on all that lies flat and is painted by vertex colours alone (the pit building's and the houses' roofs, the stands' steps,
  // the walls' tops, the white lines): faint blotches of sand and a fine grain; on what stands upright and is pale and bare (houses, end walls,
  // the concrete barrier) faint runs of dust from the top down, a grey foot and a joint every 5 m (round 8, by eye). All that is coloured or dark left clean. In the shader, no extra draw
  function luFlat(m) {
    if (!m || m.userData.luFlat) return; m.userData.luFlat = true;
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLuW, vLuU; varying float vLuD, vLuN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec3 luP = (modelMatrix * vec4(transformed, 1.0)).xyz; vLuW = luP.xz; vLuU = vec2(dot(luP.xz, vec2(-normal.z, normal.x)), luP.y); vLuD = -mvPosition.z; vLuN = normal.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLuN; varying vec2 vLuU;\n' + LU_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        if (vLuN > 0.9 && min(diffuseColor.r, diffuseColor.g) > 0.25) {
          vec3 c = diffuseColor.rgb; float pale = smoothstep(0.25, 0.6, min(c.r, c.g)), near = 1.0 - smoothstep(45.0, 130.0, vLuD);
          float n1 = luNoise(vLuW * 0.16 + 9.0) * 0.6 + luNoise(vLuW * 0.53 + 4.7) * 0.4, n2 = luNoise(vLuW * 1.3 + 1.9);
          vec3 li = abs(vColor - vec3(0.945, 0.945, 0.91)); if (max(li.r, max(li.g, li.b)) < 0.012) { c *= vec3(0.99, 1.02, 1.12); pale = 0.0; }   // (round 14: the white lines of the track, repainted and swept: white, no sand)
          c = mix(c, vec3(0.72, 0.65, 0.52) * dot(c, vec3(0.42)), pale * (0.05 + 0.15 * smoothstep(0.25, 0.95, n1 + (n2 - 0.5) * 0.3 * near)));
          diffuseColor.rgb = c * (1.0 - pale * 0.05 * near * n2);
        } else if (abs(vLuN) < 0.2 && vLuD < 260.0) {
          vec3 c = diffuseColor.rgb; float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), k = smoothstep(0.42, 0.6, lo) * (1.0 - smoothstep(0.16, 0.3, hi - lo)) * (1.0 - smoothstep(120.0, 260.0, vLuD));
          if (k > 0.0) {
            float a = luNoise(vec2(vLuU.x * 1.7, vLuU.y * 0.16)), b = luNoise(vLuU * vec2(0.22, 0.4) + 3.0), j = abs(fract(vLuU.x * 0.2) - 0.5) * 5.0;
            float w = 0.03 + vLuD * 0.0012, line = (1.0 - smoothstep(w, w * 2.0, j)) * (1.0 - smoothstep(50.0, 110.0, vLuD));
            diffuseColor.rgb = mix(c, c * vec3(0.9, 0.85, 0.75), k * (0.3 * b + 0.32 * smoothstep(0.45, 0.95, a))) * (1.0 - 0.16 * k * line);
          }
        }`);
    };
    m.customProgramCacheKey = () => 'luFlat'; m.needsUpdate = true;
  }
  // the run-offs' asphalt a shade paler and warmer than the track (round 8; the photographs from the air show it so: the track alone was laid anew): the
  // shared builder's own pieces, their vertex colours in place
  // The run-offs painted in woven bands (round 13): the circuit's run-offs (over 120,000 m2) and kerbs were painted for 2025 in a brightly coloured geometric
  // pattern after Sadu, the weaving of the Bedouin tribes (docs/proge/lusail.md). Narrow bands along the track, triangles and diamonds, in the weave's own
  // red, beige and brown; which band is where, its widths and the exact shades are an estimate. aLuS: [metres along the lap, metres out from the kerb, how wide the run-off is there]
  const LU_SADU = `
    float luPas(float a, float b, float x, float w) { return clamp((x - a) / w + 0.5, 0.0, 1.0) - clamp((x - b) / w + 0.5, 0.0, 1.0); }
    vec4 luSadu(vec2 p, vec2 w) {   // (one band 14 m wide, the same from both edges; w: how much of it a pixel covers. rgb and how much of the paint is there)
      const vec3 BO = vec3(0.37, 0.085, 0.12), KR = vec3(0.70, 0.64, 0.53), RJ = vec3(0.33, 0.215, 0.15);
      float x = p.y, m = 7.0 - abs(x - 7.0), wx = max(w.y, 0.02), wd = max(w.x / 1.5 + w.y / 3.0, 0.02);
      vec3 c = KR;
      float tr = clamp((abs(fract(p.x / 3.0) - 0.5) * 2.0 - (m - 0.4) / 2.7) / wd + 0.5, 0.0, 1.0);   // (triangles, their points towards the middle)
      c = mix(c, BO, luPas(0.4, 3.1, m, wx) * tr);
      c = mix(c, RJ, luPas(3.45, 4.35, m, wx));
      float d = abs(fract(p.x / 4.6) - 0.5) * 2.0 + (7.0 - m) / 2.3, we = max(w.x / 2.3 + w.y / 2.3, 0.02);   // (diamonds, one in another)
      vec3 r = mix(BO, KR, luPas(0.5, 0.72, d, we)); r = mix(r, RJ, 1.0 - clamp((d - 0.26) / we + 0.5, 0.0, 1.0)); r = mix(r, RJ, clamp((d - 1.0) / we + 0.5, 0.0, 1.0));
      c = mix(c, r, luPas(4.7, 9.0, m, wx));
      return vec4(c, luPas(0.0, 14.0, x, wx));
    }
  `;
  function luSaduAt(g) {
    const T = API.T, N = T.N, P = g.attributes.position, A = new Float32Array(P.count * 3), seen = new Map(), S = [], W = new Map();
    for (let k = 0; k < P.count; k++) {
      const x = P.getX(k), z = P.getZ(k), key = x.toFixed(2) + ',' + z.toFixed(2); let r = seen.get(key);
      if (!r) { let b = 0, bd = Infinity;   // (each corner lies straight out from a sample of the track: the nearest one it does)
        for (let i = 0; i < N; i++) { const dx = x - T.px[i], dz = z - T.pz[i], o = Math.abs(dx * T.nx[i] + dz * T.nz[i]), d = o + 20 * Math.abs(dx * T.nz[i] - dz * T.nx[i]); if (d < bd) { bd = d; b = i; } }
        r = [b * T.ds, Math.hypot(x - T.px[b], z - T.pz[b]) - T.w - T.curbW, b * 2 + ((x - T.px[b]) * T.nx[b] + (z - T.pz[b]) * T.nz[b] > 0 ? 1 : 0)]; seen.set(key, r); W.set(r[2], Math.max(W.get(r[2]) || 0, r[1])); }
      S.push(r);
    }
    S.forEach((r, k) => { A[k * 3] = r[0]; A[k * 3 + 1] = r[1]; A[k * 3 + 2] = W.get(r[2]); });
    const I = g.index, n = I ? I.count : P.count;   // (over the lap's seam: the piece on it counts on)
    for (let k = 0; k < n; k += 3) { const v = [0, 1, 2].map((q) => I ? I.getX(k + q) : k + q), mx = Math.max(...v.map((q) => A[q * 3])); for (const q of v) if (mx - A[q * 3] > T.len / 2) A[q * 3] += N * T.ds; }
    g.setAttribute('aLuS', new THREE.BufferAttribute(A, 3));
  }
  function luRunoff(root, tex) {
    let n = 0; const own = new Map();
    // (round 10) their own copy of the asphalt's material: the picture's coarse grain mostly taken out (from above it read as gravel)
    // and wide faint stains; still the shared picture, so Render wets and lights it as the road
    const even = (m0) => { let m = own.get(m0); if (m) return m; m = API.ownRnd(() => m0.clone()); m.userData = {}; own.set(m0, m);
      m.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLuS; varying vec3 vLuS; varying vec2 vLuW; varying float vLuD;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvLuW = (modelMatrix * vec4(transformed, 1.0)).xz; vLuD = -mvPosition.z; vLuS = aLuS;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + LU_EVEN + LU_FILM + '\nvarying vec3 vLuS;\n' + LU_GLSL + LU_SADU).replace('#include <color_fragment>', `#include <color_fragment>
          {
            vec3 fl = mapTexelToLinear(texture2D(map, vUv, 6.0)).rgb; float a = luNoise(vLuW * 0.028 + 5.0), b = luNoise(vLuW * 0.21 + 17.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vColor.rgb * fl, 0.965) * (0.94 + 0.09 * a + 0.03 * b) * (1.0 + (luNoise(vLuW * 7.0) - 0.5) * 0.05 * (1.0 - smoothstep(20.0, 60.0, vLuD)));   // (round 11: one even new asphalt)
            float od = vLuS.y - 3.0, p2 = step(19.0, od); vec4 sa = luSadu(vec2(vLuS.x, od - 19.0 * p2), fwidth(vLuS.xy)); sa.a *= mix(1.0, step(36.0, vLuS.z), p2);   // (3 m from the kerb, clear of the green band and the gravel; where a whole second one fits, one more 5 m on)
            float obr = 0.72 + 0.10 * smoothstep(0.35, 0.75, a * 0.6 + b * 0.4) - 0.10 * smoothstep(0.62, 0.8, luNoise(vLuW * 1.3 + 9.0));   // (the paint: worn a little, sand on it)
            diffuseColor.rgb = mix(diffuseColor.rgb, sa.rgb * (0.9 + 0.12 * b), sa.a * obr);
          }`);
      };
      m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'luRunoff'; return m; };
    root.traverse((o) => { const c = o.isMesh && o.material.map === tex.asphalt && !o.material.transparent && o.geometry.attributes.color; if (!c || Math.abs(c.getX(0) - 1.02) + Math.abs(c.getY(0) - 1.02) + Math.abs(c.getZ(0) - 1.04) > 0.01) return;
      for (let k = 0; k < c.count; k++) c.setXYZ(k, c.getX(k) * 1.2, c.getY(k) * 1.19, c.getZ(k) * 1.14); c.needsUpdate = true; luSaduAt(o.geometry); o.material = even(o.material); n++; });
    return n;
  }
  // the camps' cloths (js/world.js campLot, its tents in every full colour there is): white, cream and sand, some in maroon, as a winter camp in the
  // desert here (by eye); each piece keeps its own light and shade. In the scenery's vertices, before anything of this file stands in them
  const LU_CLOTH = [[[0.94, 0.48, 0.12], [0.87, 0.78, 0.61]], [[0.18, 0.6, 0.28], [0.85, 0.81, 0.71]], [[0.18, 0.39, 0.79], [0.93, 0.92, 0.88]], [[0.85, 0.15, 0.16], [0.52, 0.15, 0.24]], [[0.94, 0.76, 0.18], [0.92, 0.87, 0.74]], [[0.54, 0.23, 0.55], [0.72, 0.66, 0.57]], [[0.13, 0.52, 0.56], [0.9, 0.89, 0.84]]]
    .map(([a, b]) => { const m = Math.max(...a); return [a.map(v => v / m), b, m]; });
  function luCamps({ scen, out }) {
    let n = 0;
    for (const [x, z, rot] of out.lots || []) { const c = Math.cos(rot), s = Math.sin(rot);
      for (const g of scen.map.values()) { const P = g.P, C = g.C; if (C.length !== P.length) continue;
        for (let k = 0; k < P.length; k += 3) { const dx = P[k] - x, dz = P[k + 2] - z; if (Math.abs(dx * c + dz * s) > 8.6 || Math.abs(dz * c - dx * s) > 8.6) continue;
          const hi = Math.max(C[k], C[k + 1], C[k + 2]); if (hi - Math.min(C[k], C[k + 1], C[k + 2]) < 0.45 * hi) continue;
          let q = null, best = 0.2; for (const e of LU_CLOTH) { const d = Math.hypot(C[k] / hi - e[0][0], C[k + 1] / hi - e[0][1], C[k + 2] / hi - e[0][2]); if (d < best) { best = d; q = e; } }
          if (!q) continue;
          for (let e = 0; e < 3; e++) C[k + e] = Math.min(1, q[1][e] * hi / q[2]); n++; } } }
    return n;
  }
  // the green band along the run-offs (the shared builder's, 6 mm over the asphalt): its own material, drawn a little nearer (else the asphalt's
  // wide pieces show through it in stripes), the paint worn to the asphalt in specks and long scuffs and dusted (by eye); same meshes, no extra draw. Where the run-off runs out the band ends cut across
  // (round 8): its pieces narrower than 1.1 m, a horn a few metres long, drawn no more (their corners in one point)
  function luGreen(root) {
    let mat = null;
    root.traverse((o) => {
      const c = o.isMesh && !o.material.map && o.geometry.attributes.color; if (!c || Math.abs(c.getX(0) - 0.22) + Math.abs(c.getY(0) - 0.55) + Math.abs(c.getZ(0) - 0.32) > 0.01) return;
      if (!mat) {
        mat = API.ownRnd(() => new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })); mat.userData.wet = mat.userData.luFlat = true;   // (luFlat: its own dust, not the roofs')
        mat.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLuW; varying float vLuD;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvLuW = (modelMatrix * vec4(transformed, 1.0)).xz; vLuD = -mvPosition.z;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LU_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
            {
              float n1 = luNoise(vLuW * 0.12 + 5.0), n2 = luNoise(vLuW * 1.1 + 2.0), n3 = luNoise(vLuW * 9.0 + 7.0), near = 1.0 - smoothstep(40.0, 110.0, vLuD);
              float w = smoothstep(0.42, 0.72, n1 * 0.4 + n2 * 0.35 + mix(0.5, n3, near) * 0.25);
              vec3 gr = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.5) * vec3(1.06, 0.92, 0.82);   // (rounds 10 and 11: paint bleached by the sun, no emerald)
              diffuseColor.rgb = mix(gr * (0.86 + 0.2 * n2), diffuse * vec3(0.32, 0.31, 0.29), 0.16 + 0.56 * w);
            }`);
        };
        mat.customProgramCacheKey = () => 'luGreen';
      }
      o.material = mat;
      const p = o.geometry.attributes.position, d = (a, b) => Math.hypot(p.getX(a) - p.getX(b), p.getZ(a) - p.getZ(b));
      for (let k = 0; k + 5 < p.count; k += 6) {   // (GB.quadO: a b c, a c d, or turned over a c b, a d c; a-b and d-c across the band)
        const t = d(k + 1, k + 5) < 1e-4, b = t ? k + 2 : k + 1, c = t ? k + 1 : k + 2, e = t ? k + 4 : k + 5;
        if (Math.min(d(k, b), d(c, e)) < 1.1) for (let q = 1; q < 6; q++) p.setXYZ(k + q, p.getX(k), p.getY(k), p.getZ(k));
      }
      p.needsUpdate = true;
    });
  }
  // the kerbs' ends (round 7, by eye): the kerb runs down to the verge and narrows towards the track, not cut square; since round 11 over
  // LU_KEND samples of 2 m and painted to its tip (it was a bare block of concrete 2 m long)
  const LU_KEND = 3;
  function luKerbEnds({ root }) {
    const T = API.T, N = T.N, w = T.w, kerb = [0, 1].map(h => {
      if (T.kerbLR || T.curbS) return (T.kerbLR || T.curbS)[h];
      const a = new Uint8Array(N); for (let i = 0; i < N; i++) if (T.curb[i]) { const k = T.k[i]; if ((h ? 1 : -1) * k > 0 || Math.abs(k) > 1 / 70) a[i] = 1; } return a; });
    // (on the kerbs' own meshes, their picture run on: the same paint in either quality and in the rain, no draw call more)
    const M = []; root.traverse((o) => { const t = o.isMesh && o.material.map; if (t && t.userData && t.userData.luCurb && o.geometry.index) M.push({ g: o.geometry, P: [], C: [], U: [], I: [] }); });
    const near = (x, z) => { let b = null, bd = 1e9; for (const m of M) { const p = m.g.attributes.position; for (let k = 0; k < p.count; k += 4) { const d = (p.getX(k) - x) ** 2 + (p.getZ(k) - z) ** 2; if (d < bd) { bd = d; b = m; } } } return b; };
    let n = 0;
    for (const side of [-1, 1]) { const K = kerb[side > 0 ? 1 : 0], at = (i, o, y) => { const b = T.bank ? API.nrBankY(i, side * o) : 0; return [T.px[i] + T.nx[i] * side * o, T.hy[i] + y + b, T.pz[i] + T.nz[i] * side * o]; };
      const vy = (j, o) => { const V = API.rbVerge(j, side); let q = 1; while (q < V.length - 1 && o > V[q][0]) q++; const a = V[q - 1], b = V[q]; return Math.max(0.03, a[1] + (b[1] - a[1]) * clamp((o - a[0]) / (b[0] - a[0] || 1), 0, 1) + 0.012); };
      for (let i = 0; i < N; i++) for (const d of [-1, 1]) { if (!K[i] || K[(i + d + N) % N]) continue;
        let m = 1; while (m < LU_KEND && !K[(i + d * (m + 1) + 2 * N) % N]) m++;   // (samples it runs over: none into the next kerb)
        const A = [[w - 0.02, 0.035], [w + 0.14, 0.078], [w + T.curbW - 0.12, 0.085], [w + T.curbW + 0.02, 0.03]], e = (i + d * m + 2 * N) % N, B = [w, w + 0.06, w + 0.3, w + 0.36].map(o => [o, vy(e, o)]), g = near(...at(i, w + 0.7, 0).filter((v, k) => k !== 1)); if (!g) continue;
        const at4 = (t, c) => { const f = t * m, k = Math.min(m - 1, Math.floor(f)), i0 = (i + d * k + 2 * N) % N, i1 = (i0 + d + N) % N, o = lerp(A[c][0], B[c][0], t), y = lerp(A[c][1], B[c][1], t), P = at(i0, o, y), Q = at(i1, o, y); return P.map((v, x) => lerp(v, Q[x], f - k)); };
        const n0 = g.g.attributes.position.count + g.P.length / 3;
        for (let q = 0; q <= m; q++) for (let c = 0; c < 4; c++) { const e2 = c % 3 ? 1 : 0.8; g.P.push(...at4(q / m, c)); g.C.push(e2, e2, e2); g.U.push([0, 0.1, 0.92, 1][c], (i + d * q) * T.ds / 2); }
        for (let q = 0; q < m; q++) for (let c = 0; c < 3; c++) { const A0 = n0 + q * 4 + c, B0 = A0 + 1, C0 = A0 + 5, D0 = A0 + 4; if (side * d > 0) g.I.push(A0, B0, C0, A0, C0, D0); else g.I.push(A0, C0, B0, A0, D0, C0); }
        n++; } }
    for (const { g, P, C, U, I } of M) { if (!P.length) continue;
      const add = (name, v) => { const a = g.attributes[name], f = new Float32Array(a.array.length + v.length); f.set(a.array); f.set(v, a.array.length); g.setAttribute(name, new THREE.BufferAttribute(f, a.itemSize)); }, up = []; for (let q = 0; q < P.length / 3; q++) up.push(0, 1, 0);
      add('position', P); add('color', C); add('uv', U); add('normal', up); g.setIndex([...g.index.array, ...I]); g.computeBoundingSphere(); g.computeBoundingBox(); }
    return n;
  }
  // what stands on the flat roofs near the track and breaks up the blank end walls (round 7, by eye; OSM gives outlines alone): a parapet round
  // the roof, a few cooling units with a darker fan side, a door and a window on an end without a band of windows
  function luRoof(g, x, z, L, W, rot, y0, y1, wall, R, ends) {
    const c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => [x + a * c - b * s, z + a * s + b * c], P = wall.map(v => Math.min(1, v * 1.02)), IN = wall.map(v => v * 0.8);
    for (const e of [-1, 1]) { const [ax, az] = at(0, e * (W / 2 - 0.14)), [bx, bz] = at(e * (L / 2 - 0.14), 0); box(g, ax, y1 - 0.05, az, L, 0.5, 0.28, rot, IN, P); box(g, bx, y1 - 0.05, bz, 0.28, 0.5, W - 0.56, rot, IN, P); }
    const n = Math.min(5, 1 + Math.floor(L * W / 160)), b0 = (R() - 0.5) * (W - 5) * 0.6;
    for (let k = 0; k < n; k++) { const [ux, uz] = at((k + 0.5) / n * (L - 4) - (L - 4) / 2 + (R() - 0.5) * 1.6, W > 6 ? b0 + (R() - 0.5) * 0.8 : 0), h = 0.8 + R() * 0.5; box(g, ux, y1, uz, 1.5 + R() * 1.3, h, 1.1 + R() * 0.5, rot, [0.6, 0.61, 0.61], [0.74, 0.75, 0.75]); }
    if (!ends || W < 5) return;
    for (const e of [-1, 1]) { const q = (b, w, a0, a1, col) => { const o = e * (L / 2 + 0.03), [ax, az] = at(o, b - w / 2), [bx, bz] = at(o, b + w / 2); g.quadO([ax, a0, az], [bx, a0, bz], [bx, a1, bz], [ax, a1, az], col, [x, (a0 + a1) / 2, z]); };
      q(-W * 0.2, 1.2, y0, y0 + 2.2, [0.4, 0.42, 0.43]); q(W * 0.2, 1.6, y0 + 1, y0 + 2.2, [0.26, 0.31, 0.36]); }
  }
  // the paint of the photographs: the concrete walls' tops in maroon and white blocks 4 m long, the length of a board on them; white lines across
  // the artificial grass on the stand's side of the main straight. All of it in the scenery's own chunks: no draw call of its own
  function luPaint({ scen, root, out, matV }) {
    const T = API.T, N = T.N, M = [0.36, 0.06, 0.13], W = [0.93, 0.93, 0.91], at = (i, side, o, y) => { const k = (i + N) % N; return [T.px[k] + T.nx[k] * side * o, T.hy[k] + y, T.pz[k] + T.nz[k] * side * o]; };
    for (const side of [-1, 1]) { const bar = side > 0 ? T.br : T.bl;
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (out.barKind(i, side) !== 1 || out.barKind(j, side) !== 1) continue;
        const c = Math.floor(i / 2) % 2 ? W : M, a = at(i, side, bar[i] + 0.11, 1.115);
        scen.get(a[0], a[2]).quadUp(a, at(i, side, bar[i] + 0.46, 1.115), at(j, side, bar[j] + 0.46, 1.115), at(j, side, bar[j] + 0.11, 1.115), [c, c, c, c]); } }
    for (let s = -280; s <= 350; s += 16) {   // (every second row of the grid; the spacing by eye from the photographs)
      const i = T.idx(T.startS + s), k = (i + N) % N, V = API.rbVerge(k, -1), y = (o) => { let q = 1; while (q < V.length - 1 && o > V[q][0]) q++; const a = V[q - 1], b = V[q]; return a[1] + (b[1] - a[1]) * clamp((o - a[0]) / (b[0] - a[0] || 1), 0, 1) + 0.02; };
      const tx = T.nz[k] * 0.09, tz = -T.nx[k] * 0.09, O = [T.w + 0.05, T.w + 1.5, T.w + 3.5, T.w + 6.5];
      for (let q = 0; q < 3; q++) { const a = at(k, -1, O[q], y(O[q])), b = at(k, -1, O[q + 1], y(O[q + 1])), sh = (p, d) => [p[0] + tx * d, p[1], p[2] + tz * d]; scen.get(a[0], a[2]).quadUp(sh(a, -1), sh(b, -1), sh(b, 1), sh(a, 1), [W, W, W, W]); }
    }
    root.traverse((o) => { const m = o.material; if (m && m.map && m.map.userData && m.map.userData.luCurb) m.userData.wet = true; });   // (Render finds what the rain darkens by the shared kerb's picture; this one by its mark)
    luFlat(matV); root.traverse((o) => { const m = o.material; if (m && m.isMeshLambertMaterial && !m.map && m.vertexColors && !m.transparent && !o.isInstancedMesh) luFlat(m); });
  }
  // the small marks on the verge and the run-offs (round 3): the artificial grass in strips along the track, every second a shade paler; on the
  // run-offs' asphalt the lanes it was laid in, the tyre marks of cars that ran wide and the sand blown in along the barrier. Soft-edged,
  // see-through, in a few pieces of the lap (LU_PART m), each a single draw; only the drawing, the grip is Core's. By eye, no photograph
  // shows them near enough to measure (docs/proge/lusail.md)
  const LU_PART = 1100;   // (900 before round 11: a piece less in view makes room for the gravel's draw call)
  // the gravel strips of 2024 and 2025 (round 11; sources in docs/proge/lusail.md): 2 m of grey gravel right behind the kerb at the exits of
  // turns 1 to 6, 10 and 12 to 16, with a narrow concrete edging. [side, from, to] in samples' metres (i * ds): each from past the apex to the
  // kerb's end. Only the picture: Core's surface there is the run-off's asphalt, as before
  const LU_PROD = [[-1, 548, 618], [1, 850, 910], [-1, 1070, 1106], [-1, 1482, 1528], [-1, 1650, 1700], [1, 1950, 1996], [1, 2918, 2968], [-1, 3544, 3596], [-1, 3734, 3770], [-1, 3904, 3980], [1, 4264, 4306], [-1, 4736, 4802]];
  function luProd(side, flag, out, ry, inn, gb) {
    const T = API.T, N = T.N, ds = T.ds, LIP = [1.45, 1.42, 1.34], uv = (p) => [p[0] / 2.1, -p[2] / 2.1]; let n = 0;
    for (const [sd, a, b] of LU_PROD) { if (sd !== side) continue;
      const i0 = Math.round(a / ds), i1 = Math.round(b / ds), wd = (i) => 2 * sstep(0, 1, Math.min(i - i0, i1 - i) * ds / 7), col = (i, o) => { const k = 0.9 + 0.06 * Math.sin(i * ds * 0.31 + o * 2.1) + 0.05 * Math.sin(i * ds * 0.83 - o * 1.7); return [k, k * 0.985, k * 0.94]; };
      const at = (i, o, h) => { const k = i % N; return [T.px[k] + T.nx[k] * side * o, T.hy[k] + ry(k, o) + h + (T.bank ? API.nrBankY(k, side * o) : 0), T.pz[k] + T.nz[k] * side * o]; };
      for (let i = i0; i < i1; i++) { if (!flag[i % N] || !flag[(i + 1) % N] || out[i % N] < inn + 3 || out[(i + 1) % N] < inn + 3) continue;
        const p = wd(i), q = wd(i + 1), m = 0.4, A = at(i, inn, 0), M = at(i, inn + p * m, 0.012), B = at(i, inn + p, 0.004), D = at(i + 1, inn, 0), E = at(i + 1, inn + q * m, 0.012), C = at(i + 1, inn + q, 0.004), ka = col(i, 0), kb = col(i, 1), kc = col(i + 1, 1), kd = col(i + 1, 0);
        gb.quadUp(A, M, E, D, [ka, kb, kc, kd], [uv(A), uv(M), uv(E), uv(D)]); gb.quadUp(M, B, C, E, [kb, ka, kd, kc], [uv(M), uv(B), uv(C), uv(E)]);
        const F = at(i, inn + p + 0.22 * Math.min(1, p), 0.004), G = at(i + 1, inn + q + 0.22 * Math.min(1, q), 0.004); gb.quadUp(B, F, G, C, [LIP, LIP, LIP, LIP], [uv(B), uv(F), uv(G), uv(C)]); n++; } }
    return n;
  }
  function luMarks({ root, out: { ownTex: own } }) {
    const T = API.T, N = T.N, ds = T.ds, R = rng(9341), W = (i) => ((i % N) + N) % N, cells = new Map(), st = { marks: 0, sand: 0 };
    const vt = (c, i, q, y, col, a) => { const k = W(i), b = T.bank ? API.nrBankY(k, q) : 0; c.P.push(T.px[k] + T.nx[k] * q, T.hy[k] + y + b, T.pz[k] + T.nz[k] * q); c.C.push(col[0], col[1], col[2], a); return c.P.length / 3 - 1; };
    // a ribbon: rows of [sample, [[offset, height, alpha]...]], from the track outwards; a new piece of the lap begins with the last row again
    const ribbon = (rows, side, col) => {
      let p = null, pr = null, pc = null;
      for (const r of rows) {
        const key = Math.floor(W(r[0]) * ds / LU_PART); let c = cells.get(key); if (!c) cells.set(key, c = { P: [], C: [], I: [] });
        const put = (e) => e[1].map(([o, y, a]) => vt(c, e[0], side * o, y, col, a));
        if (pr && pc !== c) p = put(pr);
        const ids = put(r);
        if (p) for (let q = 0; q + 1 < ids.length; q++) { const A = p[q], B = p[q + 1], C = ids[q + 1], D = ids[q]; if (side > 0) c.I.push(A, B, C, A, C, D); else c.I.push(A, C, B, A, D, C); }
        p = ids; pr = r; pc = c;
      }
    };
    const prod = new GB(true); st.prod = 0;
    const DARK = [0.05, 0.05, 0.055], PALE = [0.62, 0.62, 0.42], LANE = [0.1, 0.1, 0.11], SAND = [0.74, 0.67, 0.52];
    for (const side of [-1, 1]) {
      const bar = side > 0 ? T.br : T.bl, flag = side > 0 ? T.gravR : T.gravL, inn = T.w + T.curbW, nT = Math.max(1, Math.round(14 / ds));
      const V = []; for (let i = 0; i < N; i++) V.push(API.rbVerge(i, side));
      const vy = (i, o) => { const v = V[W(i)]; let q = 1; while (q < v.length - 1 && o > v[q][0]) q++; const a = v[q - 1], b = v[q]; return a[1] + (b[1] - a[1]) * clamp((o - a[0]) / (b[0] - a[0] || 1), 0, 1); };
      // the run-off's outer edge and its height there, as the shared builder draws them (roTaper)
      const rob = API.roRob(flag, bar, T.w + 0.15, nT, Math.round(API.rbLook.lusail.roMehko / ds)), out = new Float32Array(N), hO = new Float32Array(N).fill(0.028);
      for (let i = 0; i < N; i++) { if (!flag[i]) continue; out[i] = Math.max(inn + 0.1, rob[i]); hO[i] = Math.max(0.028, vy(i, out[i]) + 0.03); }
      for (let q = 0; q < 2 * N; q++) { const i = q % N, j = W(i + 1), a = N - 1 - i, b = W(a - 1); if (flag[j]) hO[j] = Math.max(hO[j], hO[i] - 0.012); if (flag[b]) hO[b] = Math.max(hO[b], hO[a] - 0.012); }
      const ry = (i, o) => { const k = W(i), a = Math.min(T.w, inn); return 0.04 + (hO[k] - 0.028) * clamp((o - a) / (out[k] - a || 1), 0, 1); };
      st.prod += luProd(side, flag, out, ry, inn, prod);
      // stretches of samples where ok holds, as lists (the lap's seam cut)
      const runs = (ok, f) => { let a = -1; for (let i = 0; i <= N; i++) { const y = i < N && ok(i); if (y && a < 0) a = i; if (!y && a >= 0) { if (i - a > 3) f(a, i - 1); a = -1; } } };
      const every = (a, b) => { const l = []; for (let i = a; i < b; i += 2) l.push(i); l.push(b); return l; };   // (the soft bands and marks on every second sample: half the triangles, the same picture)
      const band = (ok, o0, o1, y, col, al) => runs(ok, (a, b) => { const rows = []; for (const i of every(a, b)) { const e = Math.min(1, (i - a) / 3, (b - i) / 3) * al; rows.push([i, [[o0, y(i, o0), e], [o1, y(i, o1), e]]]); } ribbon(rows, side, col); });
      for (const o of [2.2, 10.2, 18.2]) band((i) => !flag[i] && !flag[W(i + 1)] && !flag[W(i - 1)] && bar[i] - 2.4 > T.w + o + 4, T.w + o, T.w + o + 4, (i, q) => vy(i, q) + 0.018, PALE, 0.06);
      for (const o of [3.4, 11.4, 19.4]) band((i) => flag[i] && out[i] > inn + o + 4.2, inn + o, inn + o + 4, ry, LANE, 0.03);
      runs((i) => flag[i] && out[i] > inn + 1.5, (a, b) => {
        const rows = []; for (const i of every(a, b)) { const s = i * ds, w = Math.min(out[i] - inn - 0.4, 0.6 + 4.4 * luWave(s, side) * (0.6 + 0.4 * Math.sin(s * 0.9))), e = Math.min(1, (i - a) / 4, (b - i) / 4), O = out[i]; rows.push([i, [[O - w, ry(i, O - w), 0], [O - w * 0.35, ry(i, O - w * 0.35), 0.42 * e], [O, ry(i, O), 0.85 * e]]]); }
        ribbon(rows, side, SAND); st.sand++;
        const len = (b - a) * ds; if (len < 40) return;
        for (let s = 6 + R() * 14; s < len - 24; s += 16 + R() * 44) {
          const L = Math.min(len - s - 4, 34 + R() * 44), n = Math.max(4, Math.round(L / ds)), i0 = a + Math.round(s / ds), back = R() < 0.6, deep = Math.min(L * 0.11, 2 + R() * 7), al = 0.25 + R() * 0.3;   // (back: it comes back onto the track; else it runs out and stops)
          const lat = (t) => back ? inn - 0.4 + deep * Math.sin(Math.PI * t) : inn - 0.4 + deep * t * (0.6 + 0.4 * t);
          for (const h of [0, 1.55]) { let rows = []; const end = () => { if (rows.length > 3) ribbon(rows, side, DARK); rows = []; };
            for (const q of every(0, n)) { const i = i0 + q, t = q / n, o = lat(t) + h, e = Math.min(1, t * 5, (1 - t) * (back ? 5 : 9)) * al; if (i > b || o < inn + 0.2 || o > out[i] - 0.5) { end(); continue; }
              rows.push([i, [[o - 0.2, ry(i, o - 0.2) + 0.004, 0], [o, ry(i, o) + 0.004, 1.3 * e], [o + 0.2, ry(i, o + 0.2) + 0.004, 0]]]); }
            end(); }
          st.marks++;
        }
      });
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    mat.userData.wet = true;   // (Render: darker in the rain, as the asphalt under it)
    for (const c of cells.values()) {
      if (!c.I.length) continue;
      const g = new THREE.BufferGeometry(), n = new Float32Array(c.P.length); for (let k = 1; k < n.length; k += 3) n[k] = 1;
      g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 4));
      g.setIndex(c.I); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = 'lusail marks'; m.receiveShadow = true; m.renderOrder = 0.4; m.matrixAutoUpdate = false; root.add(m); st.verts = (st.verts || 0) + c.P.length / 3;
    }
    if (st.prod) {   // (opaque and drawn over the green band and the tyre marks; its offset stays under that of the night's pools of light, -2 / -2 in js/render.js, else the gravel hides them and is a black patch at night; the relief of js/vzmetenje.js not drawn, as on Styria's gravel)
      const map = API.rbGravelTex(), m = new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1.6, polygonOffsetUnits: -3 }); own.push(map);   // (both sides: js/world-prehod.js leaves such alone, else it takes the strip for ground and lays its dust and grass over the gravel and the edging)
      m.userData.vzm = m.userData.wet = true; const o = new THREE.Mesh(prod.geometry(), m); o.name = 'lusail gravel'; o.receiveShadow = true; o.matrixAutoUpdate = false; root.add(o);
    }
    return st;
  }
  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  function luExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR, root, out, tex } = o, sk = API.T.def.sk || {}, R = rng(9317), st = { road: 0, buildings: 0, canopies: 0, trees: 0, far: 0 }, fac = new GB(true);
    out.wearBare = () => true;   // (js/world.js, roadWear: no patches nor sealed cracks on the asphalt of 2023, only the racing line's rubber)
    out.wearGum = 1.6;   // (and that rubber laid down more strongly where the cars brake and turn, the straights nearly as pale as before: on an even new asphalt it is all there is to see)
    st.cloth = luCamps(o); st.runoffs = luRunoff(root, tex);
    luRoads(o, st);
    luPaddock(o, st, fac); luKlub(o, st);
    luGreen(root); luPaint(o); st.kerbEnds = luKerbEnds(o);
    st.marks = luMarks(o);
    const WALL = [[0.94, 0.93, 0.9], [0.88, 0.82, 0.7], [0.8, 0.76, 0.66]], ROOF = [[0.8, 0.79, 0.76], [0.62, 0.63, 0.64]], GLASS = [[0.8, 0.86, 0.94], [0.72, 0.76, 0.8]];
    const RR = rng(9371), boxes = (b6, R, far) => { for (let k = 0; k < b6.length; k += 6) {   // (far: the ground kept clear along the box, not in a circle round it)
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), gl = GLASS[Math.floor(R() * 2)], wall = WALL[Math.floor(R() * 3)];
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, wall, ROOF[Math.floor(R() * 2)], true);
      if (!far) luRoof(scen.get(x, z), x, z, L, W, rot, y, y + h, wall, RR, W < 14 || h < 5);
      if (h >= 5) for (const sg of [-1, 1]) {   // (the long walls; the ends too where they are long enough for windows)
        luBand(fac, x - s * sg * (W / 2 + 0.03), z + c * sg * (W / 2 + 0.03), c, s, L / 2 - 2.5, y + 0.9, y + h - 1, x, z, gl);
        if (W >= 14) luBand(fac, x + c * sg * (L / 2 + 0.03), z + s * sg * (L / 2 + 0.03), -s, c, W / 2 - 2.5, y + 0.9, y + h - 1, x, z, gl);
      }
      st.buildings++;
      if (!far) { exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); continue; }
      const m = Math.max(1, Math.ceil(L / W)), l = L / m, r = Math.hypot(l, W) / 2 + 1;
      for (let q = 0; q < m; q++) { const t = (q + 0.5) * l - L / 2; exclPush(x + c * t, z + s * t, r); CR.avoid(x + c * t, z + s * t, r); }
    } };
    boxes(sk.bld || [], R);
    luOutlines(o, st, fac, R, WALL, ROOF, GLASS, sk.bldo || []);
    luCanopies(o, st);
    const RF = rng(9323);   // (the buildings 60-140 m out: their colours on their own numbers, the others' as they were)
    boxes(sk.bldf || [], RF, true); luOutlines(o, st, fac, RF, WALL, ROOF, GLASS, sk.bldof || []);
    if (!fac.empty) { const m = new THREE.Mesh(fac.geometry(), new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true })); m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'lusail glass fronts'; root.add(m); }
    luLoneTrees(o, st); luStandLight(o);
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, 'summer', 6, luFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  // the artificial grass between the asphalt and the fence (LK.verge: the verge's vertex colours): laid there against the blowing sand, which
  // gathers on its outer edge, a strip of ~0.4-2.6 m by the fence, wider and narrower along the track
  const LU_TURF = [0.5, 0.78, 0.8], luWave = (s, side) => 0.5 + 0.22 * Math.sin(s * 0.061 + side) + 0.17 * Math.sin(s * 0.173 + 2.1 * side) + 0.11 * Math.sin(s * 0.41 + 4 * side);
  function luVerge(cols, pr, nb, i, side) {
    const T = API.T, bar = side > 0 ? T.br[i] : T.bl[i], g = cols[cols.length - 1], w = 0.4 + 2.2 * luWave(i * T.ds, side);
    for (let k = 1; k <= nb + 1; k++) {
      const t = k > nb ? 0.85 : Math.min(1, Math.max(0, (pr[k][0] - (bar - w)) / w)) * 0.8; if (!t) continue;
      cols[k] = cols[k].map((v, q) => lerp(v, g[q], t));
    }
  }

  // the debris fences of 2023 (round 16; sources in docs/proge/lusail.md: by one description over 2.5 km of new ones, posts 6 m apart): behind the
  // steel rail on the outside of the corners, along the run-offs, where a car that runs wide comes to it. [from, to, side] in metres from the
  // finish line; which corners by eye, no source lists them
  const LU_MREZA = [[404, 650, -1], [726, 940, 1], [990, 1134, -1], [1380, 1730, -1], [1852, 2026, 1], [2220, 2468, -1], [2606, 2760, -1], [2812, 3000, 1], [3444, 3626, -1], [3646, 3800, -1], [3856, 4010, -1], [4174, 4338, 1], [4616, 4832, -1]];

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    lusail: { ban: LU_BAN, at: LU_AT, nums: 16, numC: ['#8a1538', '#fff', '#fff'], shirts: LU_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.6, 1.2, 2.3], gravel: false, noVid: true,
      pitBox: [-290, 100, 1], gantryNotri: 0.5, pitTower: -275, vg: LU_TURF, mow: 0.001, verge: luVerge,   // (the pit building on the right of the main straight, race control's tower on its south end (round 15, the designer's page); the green verges by the track artificial grass: no mowing stripes; no farms in the desert)
      curbTex: luCurb, garDoors: true, fence: { sides: [-1, 1], col: [0.1, 0.32, 0.2], top: 4.2, post: [0.22, 0.35, 0.27] },   // (two garage doors to a 10 m bay: 50 garages since 2023; the chain link and its posts green as in the 2013 photograph, 721 B, 28. 12.)
      railProfil: true, netS: LU_MREZA,   // (round 16: the steel rail as the W beam it is; a debris fence behind it on the outside of the corners. Both only drawn: the barrier and what stands on it, out.barKind, as before)
      wear: [-1e9, 1e9, 0], roTaper: [14, 10], roMehko: 10, pasOdmik: true,   // (the whole track resurfaced in 2023: no cracks nor patches; the run-offs' ends run out along the track, not cut square across)
      woods: LU_WOODS, extra: luExtra, ground: luGround, lane: true, fl: { qa: QA }, ck: 1,   // (ck: 1, the shared builder's 128 m chunks, not twice as big: with 256 m ones the busiest place on the phone tier, the esses after the first corners (x 345, z -569), drew 896k vertices of the budget's 900k; with 128 m ones more of the circuit falls outside the view: 613k there, at most 240 draw calls against 241; tests/browser/perf.test.mjs, 29. 11. 2026)
      seats: [0.184, 0.373, 0.69],   // (every stand's seats one blue: the user's choice of 30. 12. 2026, d19-lusail-sedezi, B; the main stand's in the 2013 photograph)
      flags: { stand: [{ qa: 0.8, tm: 0.2 }, { qa: 0.7, tm: 0.2, rb: 0.1 }], ga: { qa: 0.75, tm: 0.25 }, camp: { qa: 0.85, tm: 0.15 }, pole: 'qa', podium: 'qa' },
      vid: [], poles: [-280, 115, -1], runoff: ['LUSAIL', 'QATAR', 'DOHA'], gbEase: 12, kerbMin: 8, straight: [-560, -320, -1],
      farm: { wall: [0.93, 0.9, 0.82], roof: [0.8, 0.79, 0.76], end: [0.9, 0.86, 0.78], barn: [0.7, 0.62, 0.5], barnRoof: [0.62, 0.63, 0.64], barnEnd: [0.66, 0.58, 0.46] },
      tvSkip: [2, 4, 7, 12], recov: [0, 5, 9], photo: [0, 5, 9, 15], jets: [[0.54, 0.08, 0.22], [0.96, 0.96, 0.95], [0.54, 0.08, 0.22]],   // (TV towers at the big corners, not at the kinks nor at the second parts of the double corners)
      colMod: (P) => (x, z, c, dd) => {   // the coastal desert: a pale grey-beige gravel plain in broad patches, the drifts of sand warmer and lighter, the car parks and the town grey; the watered lawns a fresh, even green
        const n = P.n5(x * 0.4 + 300, z * 0.4), m = P.n3(x * 1.3 + 90, z * 1.3), v = 0.93 + 0.1 * m, k = 0.96 + (n - 0.5) * 0.12;
        const lw = nrLCf(x, z, 1), sa = nrLCf(x, z, 2), pv = nrLCf(x, z, 3);
        let r = 2.06, g = 1.39, b = 2.5;   // (the gravel plain, over the grass picture's average: World.nrCol's colours multiply it)
        r = lerp(r, 2.42, sa); g = lerp(g, 1.56, sa); b = lerp(b, 2.62, sa);
        r = lerp(r, 1.74, pv); g = lerp(g, 1.23, pv); b = lerp(b, 2.64, pv);
        r *= k * v; g *= k * v; b *= k * v;
        if (lw > 0) { const t = Math.min(1, lw * 1.1); r = lerp(r, 0.95 * v, t); g = lerp(g, 1.08 * v, t); b = lerp(b, 0.82 * v, t); }
        c[0] = r; c[1] = g; c[2] = b;
      } },
  });
  World.keep('NR', 'lusail');   // (its grids kept between its builds; World.build frees the others')
  // the blown sand and the pebbles on the plain (js/world-chase-bt16.js, meshes 'rob'): thin sheets, their relief of js/vzmetenje.js as faint as the
  // ground's under them (luGround's luRel): at full strength they stood out as pale lumps (round 11)
  function luCalm(root) {
    const seen = new Set();
    root.traverse((o) => { const m = o.isMesh && (o.name === 'rob' || o.parent && o.parent.name === 'rob') && o.material; if (!m || seen.has(m)) return; seen.add(m);
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.onBeforeCompile = (sh, rr) => { prev.call(m, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#define uVzK (uVzK * 0.08)'); };
      m.customProgramCacheKey = () => 'luCalm|' + key; m.needsUpdate = true; });
  }
  // VISOKA in a crowd (22 cars, each its own draws): the shared builder's 128 m chunks of one material put together, the nearest pair first, up to
  // LU_KOS.max index entries: fewer draws, the same triangles, so the same picture, and no more vertices, as js/perf-mesta.js draws of a bigger mesh
  // only the stretch in view. Left as they are: a kind heavier than LU_KOS.vse on the whole track (the verge's pebbles), the ground's tiles, the
  // plants (instanced: with their distance they cost more than they save), what World keeps a hold of and what moves. The see-through layers (the
  // road's wear over its marks) are drawn in the order they were made: those are joined only where no other layer comes between; and
  // the paint on the road (the grid, the DRS lines) stays by itself until js/world-cesta.js has worn it, mesh by mesh, and is joined in a second pass after
  // World.build (round 14, LU_POZNO). Only after the build and under
  // World's own numbers (the seeded race as before), and only on VISOKA: the lower tiers are as they were
  const LU_POZNO = new WeakSet();
  const LU_KOS = { max: 60000, zid: 95000, rob: 30000, vse: 450000, tla: 1024, sedezi: 45000, blizu: 500 };
  function luZdruzi(out) {
    const T = API.T, root = out.root, G = new Map(), VR = new Map(), I0 = new THREE.Matrix4(), num = (o) => (o.geometry.index || o.geometry.attributes.position).count;
    const S = []; root.traverse((o) => { if (o.material && o.material.transparent) S.push(o); }); S.sort((a, b) => a.renderOrder - b.renderOrder || a.id - b.id);
    S.forEach((o, i) => { const p = S[i - 1]; VR.set(o, !p ? 0 : VR.get(p) + (p.material !== o.material || p.renderOrder !== o.renderOrder ? 1 : 0)); });
    const crta = (o) => {   // (a plain coloured mesh with a third of its points on the road or more)
      const m = o.material, P = o.geometry.attributes.position; if (!m.isMeshLambertMaterial || !m.vertexColors || m.map || m.transparent) return false;
      let n = 0, on = 0; for (let k = 0, st = Math.max(1, Math.floor(P.count / 40)); k < P.count; k += st) {
        const x = P.getX(k), z = P.getZ(k); let bd = Infinity, b = 0; for (let i = 0; i < T.N; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < bd) { bd = d; b = i; } }
        n++; if (Math.sqrt(bd) < T.wAt(b)) on++; }
      return on > 0.33 * n; };
    const add = (o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o.matrixAutoUpdate || o.children.length || Array.isArray(o.material) || o.hasOwnProperty('onBeforeRender') || o.geometry.groups.length || o === out.dyn.far || !o.matrix.equals(I0) || crta(o)) return;
      const at = o.geometry.attributes, k = [o.parent.id, o.name, o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, VR.get(o), !o.geometry.index, ...Object.keys(at).sort().map((a) => a + at[a].itemSize)].join();
      if (!G.has(k)) G.set(k, []); G.get(k).push(o);
    };
    // (round 14) two meshes with one picture, apart only by a number of their material: the boards' and the painted names' (the nearer one's kept), the houses' windows and the glass fronts
    { const M = new Map(); for (const o of root.children) { const m = o.material, at = o.isMesh && o.geometry.attributes; if (!m || !m.map || !m.isMeshLambertMaterial || m.transparent || m.alphaTest || m.side || o.castShadow || o.isInstancedMesh || o.name && o.name !== 'lusail glass fronts') continue;
        const k = [m.map.uuid, m.vertexColors, m.color.getHex(), m.customProgramCacheKey(), o.renderOrder, !o.geometry.index, ...Object.keys(at).sort()].join(); if (!M.has(k)) M.set(k, []); M.get(k).push(o); }
      for (const L of M.values()) { const a = L.find((o) => o.material.polygonOffset) || L.find((o) => !o.name) || L[0]; for (const o of L) if (o.material !== a.material) { o.material = a.material; o.name = a.name; o.receiveShadow = a.receiveShadow; } } }
    for (const o of root.children) if (o.isGroup) { if (o !== out.ground) o.children.forEach(add); } else add(o);
    const join = (L) => {
      const g0 = L[0].geometry, g = new THREE.BufferGeometry(); let n = 0, q = 0, v = 0; for (const o of L) n += o.geometry.attributes.position.count;
      for (const a in g0.attributes) { const A = g0.attributes[a], arr = new A.array.constructor(n * A.itemSize); q = 0; for (const o of L) { const b = o.geometry.attributes[a].array; arr.set(b, q); q += b.length; } g.setAttribute(a, new THREE.BufferAttribute(arr, A.itemSize, A.normalized)); }
      if (g0.index) { const I = new (n > 65535 ? Uint32Array : Uint16Array)(L.reduce((s, o) => s + num(o), 0)); q = 0; for (const o of L) { for (const i of o.geometry.index.array) I[q++] = i + v; v += o.geometry.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(I, 1)); }
      g.computeBoundingSphere(); return g;
    };
    // (round 14) where on the lap a mesh lies, counted from its middle: laid out so in a joined mesh the start's straight, the fullest view, is one stretch and not the mesh's two ends
    const naKrogu = (o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere.center; let b = 0, bd = Infinity;
      for (let i = 0; i < T.N; i++) { const d = (T.px[i] - c.x) ** 2 + (T.pz[i] - c.z) ** 2; if (d < bd) { bd = d; b = i; } } return (b + (T.N >> 1)) % T.N; };
    const poKrogu = (L) => { const M = new Map(L.map((o) => [o, naKrogu(o)])); return L.sort((a, b) => M.get(a) - M.get(b) || a.id - b.id); };
    if (LU_POZNO.has(out)) {   // (round 14: the second time round, after World.build: luPozno below)
      const B = new Map(); let n = 0; for (const o of root.children) { if (!o.isMesh || !(o.name === 'ao' || o.name === 'roadwear' || o.name === 'lusail marks' || !o.name && o.material.userData.cesta && !o.material.map && !o.material.transparent) || o.children.length || o.geometry.groups.length || !o.matrix.equals(I0)) continue;
        const at = o.geometry.attributes, k = [o.name, o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, ...Object.keys(at).sort().map((a) => a + at[a].itemSize + at[a].array.constructor.name)].join(); if (!B.has(k)) B.set(k, []); B.get(k).push(o); }
      for (const L of B.values()) if (L.length > 1) { if (L.some((o) => o.geometry.index)) for (const { geometry: g } of L) if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); poKrogu(L); const g = join(L); for (const o of L) { n++; o.geometry.dispose(); } L[0].geometry = g; L.slice(1).forEach((o) => root.remove(o)); }
      // (round 15) the ground's tiles, a draw apiece, in fields of LU_KOS.tla metres (those without the road's side's numbers get their zeros, as the graphics card reads a missing one)
      const Tl = new Map(); if (out.ground && out.ground.isGroup) for (const o of out.ground.children) if (o.isMesh && !o.children.length && o.geometry.index && o.matrix.equals(I0)) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const c = o.geometry.boundingSphere.center, k = [o.material.uuid, o.castShadow, o.receiveShadow, Math.floor(c.x / LU_KOS.tla), Math.floor(c.z / LU_KOS.tla + 0.5)].join(); if (!Tl.has(k)) Tl.set(k, []); Tl.get(k).push(o); }
      for (const L of Tl.values()) if (L.length > 1) { const W = {}; for (const o of L) Object.assign(W, o.geometry.attributes);
        for (const { geometry: g } of L) for (const a in W) if (!g.attributes[a]) g.setAttribute(a, new THREE.BufferAttribute(new W[a].array.constructor(g.attributes.position.count * W[a].itemSize), W[a].itemSize, W[a].normalized));
        const g = join(L); for (const o of L) o.geometry.dispose(); L[0].geometry = g; L.slice(1).forEach((o) => { n++; out.ground.remove(o); }); }
      // (round 15) the place names' boards and the wall's bands: two plain pictures, one beside the other in one
      { const L = root.children.filter((o) => { const m = o.material, im = o.isMesh && !o.isInstancedMesh && !o.name && m.map && m.map.image; return im && m.isMeshLambertMaterial && !m.vertexColors && !m.transparent && !m.alphaTest && !m.side && !o.castShadow && !o.geometry.index && im.getContext && im.width >= 512 && im.width <= 1024 && im.height <= 1024 && o.matrix.equals(I0) && m.map.repeat.x === 1 && m.map.repeat.y === 1; });
        const a = L.find((o) => o.material.polygonOffset), b = L.find((o) => o !== a), uv = (o) => o.geometry.attributes.uv.array;
        if (L.length === 2 && a && b && a.material.color.equals(b.material.color) && a.material.customProgramCacheKey() === b.material.customProgramCacheKey() && [...uv(a), ...uv(b)].every((q) => q >= 0 && q <= 1)) {
          const A = a.material.map, B = b.material.map, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 1024; x.drawImage(A.image, 0, 0, 1024, 1024); x.drawImage(B.image, 1024, 0, 1024, 1024);
          API.ownRnd(() => { const t = new THREE.CanvasTexture(c); t.anisotropy = Math.max(A.anisotropy, B.anisotropy); t.encoding = A.encoding; a.material.map = t; a.material.needsUpdate = true; });
          for (const [o, u0] of [[a, 0], [b, 0.5]]) { const U = o.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, u0 + Math.min(0.4995, Math.max(0.0005, U.getX(i) / 2))); }
          const g = join([a, b]); a.geometry.dispose(); b.geometry.dispose(); a.geometry = g; a.receiveShadow = a.receiveShadow || b.receiveShadow; root.remove(b); n++; } }
      // (round 15) the debris fences and the fences beside the service roads: one picture, one look, two materials
      { const L = root.children.filter((o) => o.isMesh && !o.isInstancedMesh && o.material.map && o.material.alphaTest === 0.5 && o.material.side === THREE.DoubleSide && o.material.vertexColors && !o.castShadow && !o.children.length && o.matrix.equals(I0)), a = L[0];
        const M = L.filter((o) => o.material.map === a.material.map && o.material.color.equals(a.material.color) && o.material.customProgramCacheKey() === a.material.customProgramCacheKey() && Object.keys(o.geometry.attributes).sort().join() === Object.keys(a.geometry.attributes).sort().join());
        if (M.length > 1) { for (const { geometry: g } of M) if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const g = join(M); for (const o of M) o.geometry.dispose(); a.geometry = g; M.slice(1).forEach((o) => { n++; root.remove(o); }); } }
      // (round 15) the stands' steps and seats, a draw a stand: neighbours together up to LU_KOS.sedezi index entries (their own shader: a joined one is drawn whole)
      { const M = new Map(); root.traverse((o) => { if (o.name === 'standSteps' && o.isMesh && !o.children.length && !o.geometry.index && o.matrix.equals(I0)) { const k = o.parent.id + '|' + o.material.uuid; if (!M.has(k)) M.set(k, []); M.get(k).push(o); } });
        for (const L of M.values()) for (;;) { let b = null, bd = LU_KOS.blizu; for (const p of L) for (const q of L) { if (p.id >= q.id || num(p) + num(q) > LU_KOS.sedezi) continue; for (const o of [p, q]) if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
            const d = p.geometry.boundingSphere.center.distanceTo(q.geometry.boundingSphere.center); if (d < bd) { bd = d; b = [p, q]; } }
          if (!b) break; const g = join(b); for (const o of b) o.geometry.dispose(); b[0].geometry = g; b[1].parent.remove(b[1]); L.splice(L.indexOf(b[1]), 1); n++; } }
      return n;
    }
    // (round 14) the scenery's one two-sided mesh kind (canopies, thin walls), else a draw and a shadow of its own by every piece: its back sides as triangles of their own, turned round, and then the
    // same material as the walls beside it. The same light on either side (three.js lights a back with the normal turned round, as here)
    const obrni = (g0) => { const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count, h = new THREE.BufferGeometry();
      for (const a in g.attributes) { const A = g.attributes[a], w = A.itemSize, arr = new A.array.constructor(n * 2 * w); arr.set(A.array);
        for (let k = 0; k < n; k++) { const q = k - k % 3 + 2 - k % 3; for (let e = 0; e < w; e++) arr[(n + k) * w + e] = a === 'normal' ? -A.array[q * w + e] : A.array[q * w + e]; }
        h.setAttribute(a, new THREE.BufferAttribute(arr, w, A.normalized)); }
      g0.dispose(); return h; };
    const oba = [...G.entries()].find(([, L]) => L[0].material.side === THREE.DoubleSide && L[0].castShadow && L[0].material.userData.luFlat && !L[0].material.map),
      ena = oba && [...G.values()].filter((L) => L[0].material.side === THREE.FrontSide && L[0].castShadow && L[0].material.userData.luFlat && !L[0].material.map && !L[0].geometry.index).sort((a, b) => b.length - a.length)[0];
    if (ena && Object.keys(ena[0].geometry.attributes).sort().join() === Object.keys(oba[1][0].geometry.attributes).sort().join()) { G.delete(oba[0]);
      for (const o of oba[1]) { o.geometry = obrni(o.geometry); o.material = ena[0].material; ena[0].parent.add(o); ena.push(o); } }
    // (round 14) the pit boxes' white paint, a small mesh of the walls' kind that laid no shadow: among the walls (flat on the ground, its shadow falls on nothing)
    if (ena) for (const [k, L] of [...G]) { const m = L[0].material, e = ena[0]; if (L === ena || !L[0].isMesh || L[0].name || L[0].castShadow || L[0].renderOrder || !m.userData.luFlat || m.map || m.side || m.transparent || m.polygonOffset || m.emissive.getHex() || m.color.getHex() !== e.material.color.getHex() || !L[0].geometry.index !== !e.geometry.index || Object.keys(L[0].geometry.attributes).sort().join() !== Object.keys(e.geometry.attributes).sort().join()) continue;
      G.delete(k); for (const o of L) { o.material = e.material; o.castShadow = true; e.parent.add(o); ena.push(o); } }
    // (round 16) the undersides of the posts, the blocks and the walls down at the ground: turned straight down and lower than the road beside them, so no camera sees them; left out, they pay for the new fence's posts
    if (ena) for (const o of ena) { const g = o.geometry; if (g.index) continue; const P = g.attributes.position.array, M = g.attributes.normal.array, n = P.length / 9, keep = [];
      for (let t = 0; t < n; t++) { const q = t * 9; let dol = M[q + 1] < -0.99 && M[q + 4] < -0.99 && M[q + 7] < -0.99;
        if (dol) { let b = 0, bd = Infinity; for (let i = 0; i < T.N; i += 8) { const d = (T.px[i] - P[q]) ** 2 + (T.pz[i] - P[q + 2]) ** 2; if (d < bd) { bd = d; b = i; } } dol = Math.max(P[q + 1], P[q + 4], P[q + 7]) < T.hy[b] - 0.05; }
        if (!dol) keep.push(t); }
      if (keep.length === n || !keep.length) continue;
      const h = new THREE.BufferGeometry(); for (const a in g.attributes) { const A = g.attributes[a], w = A.itemSize * 3, arr = new A.array.constructor(keep.length * w); keep.forEach((t, k) => arr.set(A.array.subarray(t * w, t * w + w), k * w)); h.setAttribute(a, new THREE.BufferAttribute(arr, A.itemSize, A.normalized)); }
      g.dispose(); o.geometry = h; }
    API.ownRnd(() => { for (const L of G.values()) {
      if (L.reduce((s, o) => s + num(o), 0) > LU_KOS.vse) continue;
      const C = L.map((o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return { L: [o], s: g.boundingSphere.clone(), n: num(o) }; });
      for (;;) {
        let b = null, bd = Infinity;
        for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const p = C[i], q = C[j]; if (p.n + q.n > (p.L[0].name === 'rob' ? LU_KOS.rob : L === ena ? LU_KOS.zid : LU_KOS.max)) continue; const d = p.s.center.distanceTo(q.s.center) + p.s.radius + q.s.radius; if (d < bd) { bd = d; b = [p, q]; } }
        if (!b) break; const [p, q] = b; p.L.push(...q.L); p.s.union(q.s); p.n += q.n; C.splice(C.indexOf(q), 1);
      }
      for (const c of C) if (c.L.length > 1) { if (c.L[0].material.transparent && c.L[0].name !== 'rob') c.L.sort((a, b) => a.id - b.id); else poKrogu(c.L); const [A, ...B] = c.L, g = join(c.L); for (const o of c.L) o.geometry.dispose(); A.geometry = g; for (const o of B) o.parent.remove(o); }   // (in the first one's place)
    } });
  }
  // (round 15) the seated people lay no shadow of their own, on seats of their own size under them: along the start's straight seven draws and 58k vertices a frame, the
  // most of what a full field had over the measure there (300 draws, 900k vertices). The stands, the roofs and everybody down by the road keep theirs
  const luTribuneSence = (w) => w.root.traverse((o) => { if (o.name === 'people' && o.isMesh && o.parent && o.parent.userData.scene === 'tribune') o.castShadow = false; });
  // (round 15) the three jets' smoke over the grid, a draw a ribbon, just where the whole field stands: one mesh for the three, in the same order. js/world-rbring.js
  // (rbAirStep) goes on writing each ribbon's own part of it, and its length and whether it shows
  const luDim = (w) => { const A = w.air, L = A && A.trails; if (!L || L.length < 2 || L.some((q) => !q.m.isMesh)) return;
    const m = L[0].m, g = m.geometry, np = L[0].P.length / 3, P = new Float32Array(np * 3 * L.length), C = new Float32Array(np * 4 * L.length), U = new Float32Array(np * 2 * L.length), one = L[0].m.geometry.index.array, I = new Uint16Array(one.length * L.length), G = new THREE.BufferGeometry();
    const S = L.map((q, k) => { P.set(q.P, k * np * 3); C.set(q.C, k * np * 4); U.set(q.m.geometry.attributes.uv.array, k * np * 2); return { n: q.m.geometry.drawRange.count, on: q.m.visible }; });
    G.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); G.setAttribute('color', new THREE.BufferAttribute(C, 4).setUsage(THREE.DynamicDrawUsage)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    G.setIndex(new THREE.BufferAttribute(I, 1).setUsage(THREE.DynamicDrawUsage)); G.boundingSphere = g.boundingSphere;
    const set = () => { let c = 0; S.forEach((s, k) => { if (s.on) for (let i = 0; i < s.n; i++) I[c++] = one[i] + k * np; }); G.index.needsUpdate = true; G.setDrawRange(0, c); m.visible = S.some((s) => s.on); };
    L.forEach((q, k) => { if (k) w.root.remove(q.m); q.m.geometry.dispose(); q.P = P.subarray(k * np * 3, (k + 1) * np * 3); q.C = C.subarray(k * np * 4, (k + 1) * np * 4);
      q.m = { get visible() { return S[k].on; }, set visible(v) { if (v !== S[k].on) { S[k].on = v; set(); } }, geometry: { setDrawRange(a, n) { if (n !== S[k].n) { S[k].n = n; set(); } }, attributes: G.attributes } }; });
    m.geometry = G; set(); };
  // (the shader change on the material's prototype, not as its own property: js/world-cesta.js leaves a circuit whose asphalt has an own one without its wear, its rubber
  // and its puddles; laid like this the road's copy takes these changes first and all of that on top)
  const luPod = (m, fn, key) => { Object.setPrototypeOf(m, Object.create(Object.getPrototypeOf(m), { onBeforeCompile: { value: fn, writable: true }, customProgramCacheKey: { value: () => key, writable: true } })); m.needsUpdate = true; };
  // the asphalt of 2023 (round 12): new and even. On VISOKA the shared layers (js/render-cesta.js: the stones' grain, the blotches and the sun on them; js/world-cesta.js:
  // the streaks, the stretches of older asphalt and the wide blotches, the dust by the edges) made it a coarse, mottled old road, on NIZKA it was even already:
  // here both keep a share of themselves, the racing line's rubber all of it. A material's own shader comes before theirs: the names of their numbers read anew
  // (this: the road's own copy of the material, js/world-cesta.js, or the pit lane's, m itself)
  const LU_EVEN = '\n#define uCqK (uCqK * vec4(0.35, 0.25, 0.5, 1.0))', LU_FILM = '\n#define uCqT (uCqT * vec4(1.0, 1.0, 1.0, 0.3))\n#define uCqW (uCqW * vec4(1.0, 1.0, 0.35, 1.0))';   // (LU_FILM: in the rain the run-offs and the pit lane, evenly drained, under a thin film, no camouflage of black pools at night; the road keeps its puddles)
  function luEven(m) {
    if (!m) return; const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    luPod(m, function (sh, rr) { prev.call(this, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + LU_EVEN + (this === m ? LU_FILM : '') + '\n#define uCeB (uCeB * vec4(0.5, 0.35, 0.3, 1.0))\n#define uCeA (uCeA * vec4(1.0, 1.0, 0.5, 1.0))')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuse * mapTexelToLinear(texture2D(map, vUv, 6.0)).rgb, 0.6);'); }, 'luEven|' + key);
  }
  World.ext.lusail = function* (scene, tex, opts) { const out = yield* World.ext.rbring(scene, tex, opts); luCalm(out.root); luEven(out.asphaltMat); if (API.LOD && API.LOD.tier >= 2) luZdruzi(out); return out; };   // (the shared builder: js/world-rbring.js)
  // (round 14) the same for what the game lays over the finished world: the dark feet of the walls, the road's wear and the paint of its lines, worn
  // by then: each one mesh over the whole lap, in the order they were made; js/perf-mesta.js, loaded later and so after this, draws the stretch in view
  const build0 = World.build;
  World.build = function (scene, track, tex, opts) { const w = build0.apply(this, arguments);
    if (w && w.root && track && track.def && track.def.id === 'lusail' && opts && opts.tier >= 2) { LU_POZNO.add(w); luZdruzi(w); luTribuneSence(w); luDim(w); } return w; };
})();
