/* Šola vožnje – realizem makete: svetloba in meglica, površine (asfalt, trava, tlak), vzorci na fasadah, strehah in steklih,
   drevesne vrste. Samo maketa za slike; igra ostane nedotaknjena. Vse teksture so narisane v kodi (brez slik, brez napisov).
   Vzorci se rišejo v senčilniku po oznaki v uv (uv.x = 8 * oznaka, uv.y = 2 * različica), zato ni novih klicev risanja.
   Lastni generatorji naključnih števil in zgoščene vrednosti položaja: vsebina parkirišča, steze in mesta se ne premakne. */
(function () {
  'use strict';
  const PI = Math.PI;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const R = { mulberry, hash };

  /* --- skupna tekstura podrobnosti: R mehki madeži, G razpoke, B drobno zrno, A zaplate (128 = brez) --- */
  let DET = null;
  function det() {
    if (DET) return DET;
    const N = 512, d = new Uint8Array(N * N * 4), r = mulberry(9917);
    const acc = new Float32Array(N * N);
    for (const [per, amp] of [[8, 0.5], [16, 0.27], [32, 0.15], [64, 0.08]]) {
      const lat = new Float32Array(per * per); for (let i = 0; i < lat.length; i++) lat[i] = r();
      const sm = t => t * t * (3 - 2 * t);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const fx = x / N * per, fy = y / N * per, ix = Math.floor(fx), iy = Math.floor(fy), kx = sm(fx - ix), ky = sm(fy - iy), ix1 = (ix + 1) % per, iy1 = (iy + 1) % per;
        acc[y * N + x] += amp * ((lat[iy * per + ix] * (1 - kx) + lat[iy * per + ix1] * kx) * (1 - ky) + (lat[iy1 * per + ix] * (1 - kx) + lat[iy1 * per + ix1] * kx) * ky);
      }
    }
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    // razpoke (zeleni kanal) in zaplate (modri kanal platna, pozneje alfa)
    g.fillStyle = 'rgb(0,0,128)'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 9; i++) {   // zaplate: pravokotniki drugačne starosti asfalta
      const w = 16 + r() * 46, h = 10 + r() * 30, x = r() * N, y = r() * N, v = r() < 0.6 ? 78 + r() * 26 : 150 + r() * 30;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.fillStyle = 'rgb(0,0,' + Math.round(v) + ')'; g.fillRect(x + ox, y + oy, w, h); g.strokeStyle = 'rgb(0,90,' + Math.round(v * 0.8) + ')'; g.lineWidth = 1; g.strokeRect(x + ox + 0.5, y + oy + 0.5, w, h); }
    }
    g.lineCap = 'round';
    for (let i = 0; i < 13; i++) {   // razpoke: lomljene črte z vejami
      let x = r() * N, y = r() * N, a = r() * 6.28; const n = 14 + Math.floor(r() * 30); const pts = [[x, y]];
      for (let k = 0; k < n; k++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 7; y += Math.sin(a) * 7; pts.push([x, y]); }
      g.strokeStyle = 'rgba(0,' + Math.round(150 + r() * 105) + ',0,1)'; g.globalCompositeOperation = 'lighter'; g.lineWidth = 0.8 + r() * 0.5;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
    }
    const im = g.getImageData(0, 0, N, N).data;
    for (let i = 0; i < N * N; i++) { d[i * 4] = Math.round(255 * Math.min(1, acc[i])); d[i * 4 + 1] = im[i * 4 + 1]; d[i * 4 + 2] = Math.round(255 * r()); d[i * 4 + 3] = im[i * 4 + 2]; }
    DET = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); DET.wrapS = DET.wrapT = THREE.RepeatWrapping; DET.magFilter = THREE.LinearFilter; DET.minFilter = THREE.LinearMipmapLinearFilter; DET.generateMipmaps = true; DET.anisotropy = 4; DET.needsUpdate = true;
    return DET;
  }

  /* --- svetloba: preslikava tonov in videz (samo v maketi) --- */
  /* Videz (`&videz=a|b|c`): a = filmska preslikava (ACES), osvetlitev 0,92, svoje luči in meglica: privzeto, ker ga je uporabnik
     izbral s primerjave `slike/prej-potem/videz.jpg` (barve so namenoma bolj umirjene, tega ne popravljamo); b = brez filmske
     preslikave (linearno, kot igra), nova smer sonca, redkejša meglica; c = filmska preslikava z višjo osvetlitvijo, belo točko
     na 1 ter popravkom kontrasta, senc in nasičenosti. `&vz=osvetlitev,nebo,sonce,nasičenost,sence,kontrast,belina` je samo za umerjanje. */
  const VQ = new URLSearchParams(location.search), VZ = (VQ.get('vz') || '').split(',').map(parseFloat);
  const VIDEZI = {
    a: { tm: 'aces', exp: 0.92, bg: 0xc4d3de, fog: [0xc6d4de, 42, 430], hemi: [0xcfe0ff, 0x8d8672, 0.62], sun: [0xfff0d0, 1.22], gar: 0.55, sat: 1, lift: 0, con: 1, ws: 1 },
    b: { tm: 'lin', exp: 1.0, bg: 0xb4cde4, fog: [0xb8cee0, 110, 620], hemi: [0xd8e8ff, 0x8f8a78, 0.95], sun: [0xfff1d6, 0.95], gar: 0.55, sat: 1, lift: 0, con: 1, ws: 1 },
    c: { tm: 'film', exp: 1.10, bg: 0xb9cfe2, fog: [0xbcd0e0, 80, 560], hemi: [0xd4e4ff, 0x8f8a78, 0.78], sun: [0xfff0d2, 1.08], gar: 0.55, sat: 1.12, lift: 0.6, con: 1.65, ws: 1.22 }
  };
  R.PRIVZETI_VIDEZ = 'a';
  R.videz = (VQ.get('videz') || R.PRIVZETI_VIDEZ).toLowerCase(); if (!VIDEZI[R.videz]) R.videz = R.PRIVZETI_VIDEZ;
  const LK = R.look = VIDEZI[R.videz];
  if (VZ[0] > 0) LK.exp = VZ[0]; if (VZ[1] > 0) LK.hemi[2] = VZ[1]; if (VZ[2] > 0) LK.sun[1] = VZ[2]; if (VZ[3] > 0) LK.sat = VZ[3]; if (VZ[4] >= 0) LK.lift = VZ[4]; if (VZ[5] > 0) LK.con = VZ[5]; if (VZ[6] > 0) LK.ws = VZ[6];
  R.renderer = function (r) {
    r.toneMappingExposure = LK.exp;
    if (LK.tm === 'aces') r.toneMapping = THREE.ACESFilmicToneMapping;
    else if (LK.tm === 'lin') r.toneMapping = THREE.LinearToneMapping;
    else {   // filmska krivulja, bela točka na 1, kontrast (potenca), dvig najtemnejših senc in nasičenost okoli svetlosti
      const SC = THREE.ShaderChunk, K0 = 'vec3 CustomToneMapping( vec3 color ) { return color; }', f = (v) => v.toFixed(3);
      if (SC.tonemapping_pars_fragment.indexOf(K0) >= 0) SC.tonemapping_pars_fragment = SC.tonemapping_pars_fragment.replace(K0,
        'vec3 CustomToneMapping( vec3 color ) { vec3 c = pow( clamp( ACESFilmicToneMapping( color ) * ' + f(LK.ws) + ', 0., 1. ), vec3( ' + f(LK.con) + ' ) ); ' +
        'float l0 = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( c, sqrt( c ), ' + f(LK.lift) + ' * ( 1. - smoothstep( .0, .35, l0 ) ) ); ' +
        'float l = dot( c, vec3( .2126, .7152, .0722 ) ); return clamp( mix( vec3( l ), c, ' + f(LK.sat) + ' ), 0., 1. ); }');
      r.toneMapping = THREE.CustomToneMapping;
    }
  };
  R.LAWN = new THREE.Vector4(-64, 53, 150, 96);   // košena trata ob stavbi (x0, z0, x1, z1)

  /* --- površine z zemljevidom (tla): razgibanost po svetovnih koordinatah --- */
  const SURF = {
    asphalt: `
      float n1 = texture2D(uDet, vWp / 67.0).r, n2 = texture2D(uDet, vWp / 9.7 + 0.37).r, sp = texture2D(uDet, vWp / 2.3).b;
      float pa = texture2D(uDet, vWp / 58.0 + 0.11).a, cr = texture2D(uDet, vWp.yx / 15.0 + 0.21).g;
      diffuseColor.rgb *= 0.80 + 0.30 * n1 + 0.20 * (n2 - 0.5) + 0.10 * (sp - 0.5);
      diffuseColor.rgb *= 1.0 + 0.8 * (pa - 0.502);                                   // zaplate različne starosti
      diffuseColor.rgb *= 1.0 - 0.42 * cr * smoothstep(0.5, 0.66, n1 * 0.55 + n2 * 0.45);   // razpoke v obrabljenih pasovih
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.35))) * vec3(1.05, 1.0, 0.93), 0.35 * n2);`,
    track: `
      float n1 = texture2D(uDet, vWp / 53.0).r, n2 = texture2D(uDet, vWp / 8.3 + 0.37).r, sp = texture2D(uDet, vWp / 2.1).b;
      float cr = texture2D(uDet, vWp.yx / 24.0 + 0.41).g;
      diffuseColor.rgb *= 0.84 + 0.24 * n1 + 0.14 * (n2 - 0.5) + 0.09 * (sp - 0.5);
      diffuseColor.rgb *= 1.0 - 0.22 * cr * smoothstep(0.55, 0.72, n1 * 0.6 + n2 * 0.4);`,
    grass: `
      float n1 = texture2D(uDet, vWp / 89.0).r, n2 = texture2D(uDet, vWp / 19.0 + 0.4).r, n3 = texture2D(uDet, vWp / 4.3 + 0.13).r, sp = texture2D(uDet, vWp / 1.1).b;
      vec3 gc = diffuseColor.rgb * (0.74 + 0.36 * n2 + 0.22 * (n3 - 0.5) + 0.2 * (sp - 0.5));
      float dry = smoothstep(0.50, 0.68, n1 * 0.62 + n3 * 0.38);                      // suhe zaplate
      gc = mix(gc, vec3(gc.g) * vec3(1.04, 0.93, 0.56), 0.55 * dry);
      float cl = smoothstep(0.62, 0.8, texture2D(uDet, vWp / 37.0 + 0.7).r * 0.7 + n3 * 0.3);   // temnejša detelja
      gc = mix(gc, gc * vec3(0.72, 0.9, 0.7), cl);
      float lw = step(uLawn.x, vWp.x) * step(vWp.x, uLawn.z) * step(uLawn.y, vWp.y) * step(vWp.y, uLawn.w);
      vec3 mow = diffuseColor.rgb * vec3(0.9, 1.0, 0.82) * (0.84 + 0.16 * step(0.5, fract(vWp.x / 3.6))) * (0.93 + 0.14 * sp);   // košeni pasovi
      gc = mix(gc, mow, lw);
      diffuseColor.rgb = mix(vec3(dot(gc, vec3(0.3, 0.59, 0.11))), gc, 0.78) * 0.9;`,
    paving: `
      float n1 = texture2D(uDet, vWp / 31.0).r, n2 = texture2D(uDet, vWp / 5.3 + 0.2).r, sp = texture2D(uDet, vWp / 1.7).b;
      diffuseColor.rgb *= 0.84 + 0.2 * n1 + 0.16 * (n2 - 0.5) + 0.1 * (sp - 0.5);
      diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.6, 0.78, texture2D(uDet, vWp / 13.0 + 0.6).r);   // madeži
      diffuseColor.rgb *= 1.0 - 0.2 * texture2D(uDet, vWp / 11.0 + 0.3).g * step(0.56, n1);`
  };
  R.surf = function (m, kind) {
    m.onBeforeCompile = sh => {
      sh.uniforms.uDet = { value: det() }; sh.uniforms.uLawn = { value: R.LAWN };
      sh.vertexShader = 'varying vec2 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform sampler2D uDet; uniform vec4 uLawn; varying vec2 vWp;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{' + SURF[kind] + '\n}');
    };
    m.customProgramCacheKey = () => 'surf-' + kind;
    return m;
  };

  /* --- vzorci na zlitih mrežah z barvo oglišč (oznaka v uv) --- */
  const GRAIN_HEAD = `uniform sampler2D uDet; varying vec2 vGuv; varying vec3 vGp; varying vec3 vGn; varying float vGd;
    float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n`;
  const GRAIN_PLAIN = `
      float fd = 1.0 - smoothstep(50.0, 120.0, vGd); vec3 c = diffuseColor.rgb;
      vec2 wc = abs(vGn.y) > 0.7 ? vGp.xz : vec2(dot(vGp.xz, normalize(vec2(-vGn.z, vGn.x) + 1e-5)), vGp.y);
      float nz = texture2D(uDet, wc / 2.9).b, bl = texture2D(uDet, wc / 23.0).r;
      float sd = smoothstep(0.05, 0.14, c.r - c.b) * (1.0 - smoothstep(0.3, 0.5, c.r - c.b)) * step(0.4, c.g);   // pesek: kamenčki
      c *= 0.93 + (0.12 + 0.5 * sd) * (nz - 0.5) * fd + 0.16 * (bl - 0.5) + 0.14 * sd * (texture2D(uDet, wc / 0.9).b - 0.5) * fd;
      diffuseColor.rgb = c;`;
  const GRAIN = `
      float tg = floor(vGuv.x / 8.0 + 0.4), vk = floor(vGuv.y / 2.0 + 0.25);
      vec2 fu = vec2(vGuv.x - 8.0 * tg, vGuv.y - 2.0 * vk);
      vec2 tn = normalize(vec2(-vGn.z, vGn.x) + 1e-5);
      float flatf = step(0.7, abs(vGn.y));
      vec2 wc = flatf > 0.5 ? vGp.xz : vec2(dot(vGp.xz, tn), vGp.y);
      float fd = 1.0 - smoothstep(50.0, 120.0, vGd);
      vec3 c = diffuseColor.rgb;
      float nz = texture2D(uDet, wc / 2.9).b, bl = texture2D(uDet, wc / 23.0).r;
      if (tg < 0.5) { c *= 0.94 + 0.12 * (nz - 0.5) * fd + 0.14 * (bl - 0.5); }
      else if (tg < 1.5) {   // listje
        float lf = texture2D(uDet, (vGp.xz * 1.7 + vGp.y * vec2(1.3, 0.7)) / 3.3).b, l2 = texture2D(uDet, (vGp.xy + vGp.zz * 0.8) / 5.1).r, l3 = texture2D(uDet, (vGp.zy + vGp.xx * 0.6) / 1.3).r;
        c *= 0.66 + 0.34 * lf * fd + 0.34 * l2 + 0.3 * (l3 - 0.5) * fd; c *= 0.86 + 0.26 * vGn.y;
        c = mix(c, c * vec3(1.12, 1.06, 0.72), smoothstep(0.55, 0.8, l2) * 0.5);
      }
      else if (tg < 2.5) {   // opeka
        vec2 b = wc / vec2(0.30, 0.10); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 id = floor(b), f = fract(b);
        float mo = min(1.0, step(f.x, 0.06) + step(f.y, 0.17));
        c = mix(c * (0.78 + 0.42 * h21(id)), vec3(0.74, 0.71, 0.66) * (0.9 + 0.2 * bl), mo * 0.85 * fd); c *= 0.9 + 0.2 * bl;
      }
      else if (tg < 3.5) {   // omet: zrno, sledi dežja pod vencem, umazanija pri tleh
        float st = texture2D(uDet, vec2(wc.x / 2.7, wc.y / 41.0)).r;
        c *= 0.95 + 0.08 * (nz - 0.5) * fd + 0.12 * (bl - 0.5);
        c *= 1.0 - 0.2 * smoothstep(0.52, 0.8, st) * (0.35 + 0.65 * fu.y) * (1.0 - flatf);
        c = mix(c, c * vec3(0.8, 0.78, 0.74), (1.0 - smoothstep(0.0, 0.09, fu.y)) * 0.6 * (1.0 - flatf));
      }
      else if (tg < 4.5) {   // strešniki
        float sl = max(length(vGn.xz), 0.25); vec2 r = vec2(dot(vGp.xz, tn) / 0.34, vGp.y / sl / 0.44);
        r.x += 0.5 * mod(floor(r.y), 2.0); vec2 id = floor(r), f = fract(r);
        if (flatf < 0.5 || vGn.y < 0.97) {
          c *= 0.8 + 0.34 * h21(id); c *= mix(1.0, 0.6 + 0.4 * smoothstep(0.0, 0.35, f.y), fd); c *= 1.0 - 0.2 * fd * step(f.x, 0.1);
        }
        c *= 0.86 + 0.28 * bl; c = mix(c, c * vec3(0.78, 0.86, 0.7), smoothstep(0.6, 0.85, texture2D(uDet, vGp.xz / 11.0).r) * 0.5);
      }
      else if (tg < 5.5) {   // okensko steklo: odsev neba, zavese, senčila
        vec3 sky = mix(vec3(0.16, 0.22, 0.29), vec3(0.60, 0.72, 0.84), smoothstep(0.05, 1.0, fu.y + 0.22 * sin(wc.x * 0.83) + 0.2 * (bl - 0.5)));
        c = mix(c * 0.5, sky, 0.62);
        float ax = abs(fu.x - 0.5);
        if (vk > 0.5 && vk < 3.5) c = mix(c, vec3(0.92, 0.9, 0.84) * (0.84 + 0.16 * sin(fu.x * 70.0)), 0.8 * smoothstep(0.36 - 0.07 * vk, 0.4 - 0.07 * vk, ax));
        else if (vk > 3.5 && vk < 5.5) c = mix(c, vec3(0.86, 0.85, 0.8) * (0.86 + 0.14 * step(0.5, fract(fu.y * 16.0))), 0.85 * step(vk > 4.5 ? 0.3 : 0.62, fu.y));
        else if (vk > 5.5) c = mix(c, vec3(1.0, 0.8, 0.5), 0.3);
        c *= 1.0 - 0.55 * step(ax, 0.025) * fd;
      }
      else if (tg < 6.5) {   // kamen: zidaki neenakih dolžin
        float hh = vk > 1.5 ? 0.17 : (vk > 0.5 ? 0.42 : 0.26); float row = floor(wc.y / hh);
        vec2 b = vec2(wc.x / (hh * 2.1) + h21(vec2(row, 7.0)) * 3.0, wc.y / hh); vec2 id = floor(b), f = fract(b);
        float e = min(min(f.x, 1.0 - f.x) * 2.1, min(f.y, 1.0 - f.y));
        c *= 0.74 + 0.46 * h21(id); c = mix(c, c * vec3(1.06, 1.0, 0.9), h21(id + 3.7) * 0.5);
        c *= mix(1.0, 0.5 + 0.5 * smoothstep(0.0, 0.13, e), fd); c *= 0.9 + 0.2 * bl;
      }
      else if (tg < 7.5) {   // opažni beton: stiki plošč, luknje vezi, sledi vode
        vec2 f = fract(wc / vec2(1.25, 0.62)); float st = texture2D(uDet, vec2(wc.x / 3.1, wc.y / 33.0)).r;
        c *= 0.92 + 0.1 * (nz - 0.5) * fd + 0.16 * (bl - 0.5);
        c *= 1.0 - 0.22 * fd * min(1.0, step(f.x, 0.025) + step(f.y, 0.05)) * (1.0 - flatf);
        c *= 1.0 - 0.3 * fd * (1.0 - smoothstep(0.02, 0.045, length((f - vec2(0.5, 0.5)) * vec2(1.25, 0.62)))) * (1.0 - flatf);
        c *= 1.0 - 0.22 * smoothstep(0.5, 0.8, st) * (1.0 - flatf);
      }
      else if (tg < 8.5) { c *= 0.84 + 0.2 * sin(wc.x * 34.9) * fd + 0.12 * (bl - 0.5); c = mix(c, c * vec3(1.0, 0.78, 0.6), smoothstep(0.66, 0.9, texture2D(uDet, wc / 7.0).r) * 0.5); }   // valovita pločevina
      else if (tg < 9.5) {   // les: deske
        float pl = floor(wc.x / 0.15); c *= 0.8 + 0.32 * h21(vec2(pl, 3.0)); c *= 1.0 - 0.3 * fd * step(fract(wc.x / 0.15), 0.09);
        c *= 0.92 + 0.18 * (texture2D(uDet, vec2(wc.x * 2.3, wc.y / 6.0)).b - 0.5) * fd;
      }
      else if (tg < 10.5) {   // granitne kocke
        vec2 b = wc / vec2(0.22, 0.15); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 id = floor(b), f = fract(b);
        float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
        c *= 0.76 + 0.4 * h21(id); c *= mix(1.0, 0.55 + 0.45 * smoothstep(0.0, 0.14, e), fd);
      }
      else {   // opečne ali kamnite plošče; različica 1: dvobarvni vzorec
        vec2 b = wc / 0.45; vec2 id = floor(b), f = fract(b);
        float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
        c *= 0.86 + 0.24 * h21(id); if (vk > 0.5) c = mix(c, c * vec3(1.22, 1.2, 1.12), mod(id.x + id.y, 2.0));
        c *= mix(1.0, 0.68 + 0.32 * smoothstep(0.0, 0.07, e), fd); c *= 0.92 + 0.16 * bl;
      }
      diffuseColor.rgb = c;`;
  R.grain = function (m, plain) {
    m.onBeforeCompile = sh => {
      sh.uniforms.uDet = { value: det() };
      sh.vertexShader = 'varying vec2 vGuv; varying vec3 vGp; varying vec3 vGn; varying float vGd;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGuv = uv; vGp = (modelMatrix * vec4(transformed, 1.0)).xyz; vGn = normalize(mat3(modelMatrix) * objectNormal); vGd = -mvPosition.z;');
      sh.fragmentShader = GRAIN_HEAD + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{' + (plain ? GRAIN_PLAIN : GRAIN) + '\n}');
    };
    m.customProgramCacheKey = () => 'grain-' + (plain ? 1 : 0);
    return m;
  };
  R.TAG = { leaf: 1, brick: 2, plaster: 3, tile: 4, glass: 5, stone: 6, concrete: 7, sheet: 8, wood: 9, sett: 10, slab: 11 };

  /* --- geometrije z oznako --- */
  const GC = {};
  function geo(kind, tag, vk) {
    const key = kind + '|' + (tag || 0) + '|' + (vk || 0); if (GC[key]) return GC[key];
    let g;
    if (kind === 'box') g = new THREE.BoxGeometry(1, 1, 1);
    else if (kind === 'ico' || kind === 'ico0') {   // gladek, rahlo razgiban ikozaeder (listje, skale)
      g = new THREE.IcosahedronGeometry(1, kind === 'ico' ? 1 : 0); const p = g.attributes.position, nn = g.attributes.normal, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const k = 0.86 + 0.28 * hash(Math.round(v.x * 50) + Math.round(v.y * 50) * 3.1, Math.round(v.z * 50)); nn.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
    }
    else if (kind === 'cone') g = new THREE.CylinderGeometry(0.04, 1, 1, 9);
    else { const q = kind.split('_'); g = new THREE.CylinderGeometry(+q[1], 1, 1, +q[0].slice(1)); }   // 'c8_1': 8 stranic, zgornji polmer 1
    if (g.index) g = g.toNonIndexed();
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + 8 * (tag || 0), uv.getY(i) + 2 * (vk || 0));
    return GC[key] = g;
  }
  R.geo = geo;
  // obstoječi ikozaeder listja iz scena.js: gladke normale in oznaka listja
  R.leafIco = function (g) { const p = g.attributes.position, nn = g.attributes.normal, uu = g.attributes.uv, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); nn.setXYZ(i, v.x, v.y, v.z); uu.setX(i, uu.getX(i) + 8); } };
  // doda oznako vsemu, kar funkcija fn doda v mrežo b
  R.tag = function (b, code, vk, fn) { const i0 = b.u.length; fn(); for (let i = i0; i < b.u.length; i += 2) { b.u[i] += 8 * code; if (vk) b.u[i + 1] += 2 * vk; } };

  /* --- lokalni okvir za predmete: x desno, z naprej, y navzgor; vse gre v podano mrežo --- */
  R.frame = function (c, b, x, y, z, ry) {
    const M0 = c.mat(x, y, z, 1, 1, 1, ry || 0);
    return {
      M: M0,
      b(lx, ly, lz, sx, sy, sz, col, tag, vk, ry2, rx2, rz2) { b.add(geo('box', tag, vk), M0.clone().multiply(c.mat(lx, ly + sy / 2, lz, sx, sy, sz, ry2 || 0, rx2 || 0, rz2 || 0)), col); },
      c(lx, ly, lz, r, h, col, seg, k, tag, rx2, ry2, rz2) { b.add(geo('c' + (seg || 8) + '_' + (k == null ? 1 : k), tag), M0.clone().multiply(c.mat(lx, ly + h / 2, lz, r, h, r, ry2 || 0, rx2 || 0, rz2 || 0)), col); },
      s(lx, ly, lz, rx, ry2, rz, col, tag, lo, rot) { b.add(geo(lo ? 'ico0' : 'ico', tag), M0.clone().multiply(c.mat(lx, ly, lz, rx, ry2, rz, rot || 0)), col); },
      k(lx, ly, lz, r, h, col, tag) { b.add(geo('cone', tag), M0.clone().multiply(c.mat(lx, ly + h / 2, lz, r, h, r)), col); },
      // palica med dvema točkama v lokalnih koordinatah
      rod(a, d, r, col, seg, tag) { const dx = d[0] - a[0], dy = d[1] - a[1], dz = d[2] - a[2], L = Math.hypot(dx, dy, dz), m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L)); m.compose(new THREE.Vector3((a[0] + d[0]) / 2, (a[1] + d[1]) / 2, (a[2] + d[2]) / 2), q, new THREE.Vector3(r, L, r)); b.add(geo('c' + (seg || 5) + '_1', tag), M0.clone().multiply(m), col); }
    };
  };

  /* --- drevesne vrste: enaka poraba naključnih števil kot prej (krošnje pridejo izračunane od klicatelja) --- */
  const hsl = {};
  function dz(hex, ks, kl) { const c = new THREE.Color(hex); c.getHSL(hsl); c.setHSL(hsl.h, hsl.s * ks, hsl.l * kl); return c; }
  // blobs: [[bx, by, bz, r, k, rot], ...] (položaji v svetu)
  R.tree = function (c, b, x, y0, z, s, g, blobs, city) {
    const cell = city ? 58 : 34, h = hash(Math.floor(x / cell) + 0.37, Math.floor(z / cell) + 0.11), hl = hash(x, z), F = R.frame(c, b, x, y0, z, hl * 6.28);
    const sp = city ? (h < 0.46 ? 0 : h < 0.66 ? 5 : h < 0.84 ? 1 : 4) : (h < 0.36 ? 0 : h < 0.52 ? 1 : h < 0.68 ? 2 : h < 0.85 ? 3 : 4);
    const col = (hex, k) => c.tint(hex, k), n = blobs.length;
    const clumps = (bl, rr0, col0, m, fy) => { for (let j = 0; j < m; j++) { const a = hash(bl[0] + j * 3.3, bl[2]) * 6.28, e = (hash(bl[2], bl[0] + j * 1.7) - 0.35) * 1.3, rr = rr0 * (0.34 + 0.2 * hash(j + bl[0], j * 2.1 + bl[2])); b.add(geo('ico0', 1), c.mat(bl[0] + Math.cos(a) * Math.cos(e) * rr0 * 0.92, bl[1] + Math.sin(e) * rr0 * 0.7 * (fy || 1), bl[2] + Math.sin(a) * Math.cos(e) * rr0 * 0.92, rr, rr * 0.82 * (fy || 1), rr, a), c.tint(col0, 0.86 + 0.3 * hash(j * 5.1 + bl[2], bl[0]))); } };
    if (sp === 0) {   // listavec: deblo, veje, krošnje z manjšimi šopi
      const gg = dz(g, 0.88, 0.93), bark = 0x6b5440;
      F.c(0, 0, 0, 0.26 * s, 3.1 * s, bark, 7, 0.55);
      for (let i = 0; i < 3; i++) { const a = i * 2.1, t = 0.65; F.rod([0, 2.0 * s, 0], [Math.sin(a) * 1.3 * s, 3.5 * s, Math.cos(a) * 1.3 * s], 0.09 * s, bark, 5); }
      for (const q of blobs) { c.blob(b, q[0], q[1], q[2], q[3], q[3] * 0.84, q[3], col(gg, q[4]), q[5]); clumps(q, q[3], gg, 4); }
    } else if (sp === 1) {   // breza: belo deblo, zračna svetla krošnja
      const gg = dz(0x8fb552, 0.86, 0.94);
      F.c(0, 0, 0, 0.13 * s, 5.4 * s, 0xe9e6dc, 6, 0.45);
      for (let i = 0; i < 4; i++) F.c(0, (0.7 + i * 0.95 + 0.4 * hash(x + i, z)) * s, 0, (0.135 - i * 0.012) * s, 0.1 * s, 0x3a3a38, 6, 1);
      for (let i = 0; i < n; i++) { const q = blobs[i], a = hl * 6.28 + i * 2.4, d = i ? 0.75 * s : 0, yy = (3.0 + i * 0.95) * s, r = q[3] * (0.62 - i * 0.05), bl = [x + Math.cos(a) * d, y0 + yy, z + Math.sin(a) * d]; c.blob(b, bl[0], bl[1], bl[2], r, r * 1.05, r, col(gg, q[4]), q[5]); clumps(bl, r, gg, 4, 1.3); }
    } else if (sp === 2) {   // smreka: stožci
      const gg = dz(0x2f5d3c, 0.9, 1.04), rs = blobs[0][3] / (1.85 * s);
      F.c(0, 0, 0, 0.2 * s, 1.5 * s, 0x5a4636, 6, 0.8);
      for (let i = 0; i < 5; i++) F.k(0, (0.9 + i * 1.3) * s, 0, (2.1 - i * 0.37) * s * rs, 2.3 * s, col(gg, blobs[i % n][4] * (0.92 + 0.04 * i)), 1);
    } else if (sp === 3) {   // nizka široka krošnja (senčno drevo): razprte veje, sploščeni šopi
      const gg = dz(0x4f8a3c, 0.88, 0.96), bark = 0x75604a;
      F.c(0, 0, 0, 0.32 * s, 2.3 * s, bark, 7, 0.7);
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; F.rod([0, 1.9 * s, 0], [Math.sin(a) * 2.5 * s, 3.9 * s, Math.cos(a) * 2.5 * s], 0.11 * s, bark, 5); }
      for (let i = 0; i < n; i++) { const q = blobs[i], dx = (q[0] - x) * 1.9, dzz = (q[2] - z) * 1.9, bl = [x + dx, y0 + (4.3 + 0.25 * (i % 2)) * s, z + dzz]; c.blob(b, bl[0], bl[1], bl[2], q[3] * 1.3, q[3] * 0.5, q[3] * 1.3, col(gg, q[4]), q[5]); clumps(bl, q[3] * 1.3, gg, 5, 0.5); }
    } else if (sp === 4) {   // bor z dežnikasto krošnjo
      const gg = dz(0x467a4c, 0.86, 1.0), bark = 0x8a5e46;
      F.c(0, 0, 0, 0.22 * s, 5.3 * s, bark, 7, 0.6);
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.7; F.rod([0, 4.2 * s, 0], [Math.sin(a) * 1.5 * s, 5.5 * s, Math.cos(a) * 1.5 * s], 0.08 * s, bark, 5); }
      for (let i = 0; i < n; i++) { const q = blobs[i], bl = [x + (q[0] - x) * 1.5, y0 + (5.7 + 0.3 * (i ? 0 : 1)) * s, z + (q[2] - z) * 1.5]; c.blob(b, bl[0], bl[1], bl[2], q[3] * 1.05, q[3] * 0.46, q[3] * 1.05, col(gg, q[4]), q[5]); clumps(bl, q[3] * 1.05, gg, 4, 0.5); }
    } else {   // oljka: kratko zvito deblo, sivozelena krošnja
      const gg = dz(0x8a9c7a, 0.92, 1.0), bark = 0x7b6f5e;
      F.rod([0, 0, 0], [0.25 * s, 1.3 * s, 0.1 * s], 0.27 * s, bark, 6); F.rod([0.25 * s, 1.2 * s, 0.1 * s], [-0.2 * s, 2.5 * s, -0.15 * s], 0.2 * s, bark, 6); F.rod([0.25 * s, 1.2 * s, 0.1 * s], [0.9 * s, 2.5 * s, 0.5 * s], 0.14 * s, bark, 5);
      for (let i = 0; i < n; i++) { const q = blobs[i], bl = [q[0], y0 + (2.9 + 0.5 * hash(q[0], q[2])) * s, q[2]], r = q[3] * 0.8; c.blob(b, bl[0], bl[1], bl[2], r, r * 0.72, r, col(gg, q[4]), q[5]); clumps(bl, r, gg, 5, 0.8); }
    }
  };

  window.Realizem = R;
})();
