/* world-prehod.js: the way from the road into the land beside it, as it is out there: no straight line and no band of another colour, but
   layers of uneven width: the asphalt's broken rim, dust and stones, thin grass with bare earth, the full grass; here a tongue of grass
   lies over the stones and the asphalt's rim, there the earth is bare. docs/realizem/cesta-povrsina.md, »Prehod ceste v tla«.

   Nothing is built: the ground's and the shoulder's own meshes get one small attribute (metres beyond the asphalt's edge, the bare verge's
   width there) and their materials a few lines of shader; no draw call and no vertex more. The colours all come from the land beside the
   road at that very place (its vertex colour and picture): dust, earth and grass are made of it by the same three formulas on the ground,
   on the shoulder and on the asphalt's rim, so no layer has a colour of its own.
   How wide: by the land (dry brown earth: wide and bare; green: narrow, the grass comes to the road), a town narrow, a circuit narrow and
   tidy; nothing on the bridges, in the galleries and at the side roads' mouths (World.cesta.cisto). The widths are assumptions (domneva).

   Only the look: where the road ends for the car (its width, the grip, the surfaces) stays as it is; the frozen tracks as they were.
   A track's file may set it in one line: `prehod: 0` (off) or the bare verge's width in metres (0.3 a town, 1 a dry mountain);
   `prehodCesta: true` when the road and its edging strip are one mesh of the builder's own (as on santoantao, ngorongoro).
   ?prehod=0|1|2 off, moderate, strong. World.prehod = { stopnja, barve, ... }. */
(function () {
  'use strict';
  if (!World || !World.cesta) return;
  const STOPNJE = [0, 0.6, 1], PRIVZETO = 2;   // (the strengths; the one without a parameter)
  const stopnja = () => { try { const m = /[?&]prehod=([0-2])/.exec(location.search); return m ? +m[1] : PRIVZETO; } catch (e) { return PRIVZETO; } };
  const DOSEG = 64, SIR = 4;   // (the attribute's scales, metres: Int16 normalised)
  const MESTO = { seoul: 0.3, livorno: 0.3, luanda: 0.45, mombasa: 0.5, kotor: 0.4, portobelo: 0.6, zurich: 0, tuzla: 0.2 };   // (towns: the verge's width by hand, metres; domneva)
  const JAVNA = new Set(['hakone', 'hiva']);   // (closed loops of ordinary roads: the verge of an open road, not the neat one of a circuit)
  const LIN = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // the noise: r 4, g 16, b 32, a 64 waves a tile, each spread evenly over 0..1; no mipmaps (it is read inside a branch: WebGL1)
  let sum = null;
  function sumTex() {
    if (sum) return sum;
    const S = 128, D = new Uint8Array(S * S * 4); let r = 9137;
    const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    [4, 16, 32, 64].forEach((n, c) => {
      const V = new Float32Array(S * S), oct = n < 64 ? [[n, 1], [n * 2, 0.45]] : [[n, 1]];
      for (const [m, w] of oct) { const G = new Float32Array(m * m); for (let i = 0; i < G.length; i++) G[i] = rnd();
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const fx = x * m / S, fy = y * m / S, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % m, y1 = (y0 + 1) % m; let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
          V[y * S + x] += w * ((G[y0 * m + x0] * (1 - u) + G[y0 * m + x1] * u) * (1 - v) + (G[y1 * m + x0] * (1 - u) + G[y1 * m + x1] * u) * v); } }
      const I = Array.from(V.keys()).sort((a, b) => V[a] - V[b]); I.forEach((k, j) => { D[k * 4 + c] = Math.round(j / (S * S - 1) * 255); });
    });
    sum = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); sum.wrapS = sum.wrapT = THREE.RepeatWrapping; sum.minFilter = sum.magFilter = THREE.LinearFilter; sum.generateMipmaps = false; sum.needsUpdate = true;
    return sum;
  }

  const srednja = () => !!(World.api && World.api.LOD && World.api.LOD.tier < 2);   // (SREDNJA: two fetches in the place of four, on the ground and on the road's rim alike)
  /* the layers, the same on the ground, the shoulder and the road's rim. prSloj(e, w, p): e metres beyond the asphalt's edge, w the bare
     verge's width there, p the place in the world. prT 0 bare .. 1 grass, prS earth in the thin grass, prZ the grain, prC tufts in the bare */
  const KNJ = (L) => `#ifndef PR_KNJ
#define PR_KNJ
uniform sampler2D uPrN; uniform vec4 uPrV;
  float prT, prS, prZ, prC, prF;
  vec3 prPrah(vec3 c) { float l = dot(c, vec3(.3, .59, .11)), r = max(c.r, c.g * .93), z = smoothstep(0., .15, (c.g - max(c.r, c.b)) / max(c.g, .05)); return mix(vec3(r, min(c.g, r * .96), c.b), l * vec3(1.08, 1., .86), .5) * mix(mix(1.08, .92, z), .84, smoothstep(.5, .85, l)); }
  void prSloj(float e, float w, vec2 p) {
    float z = 1. / gl_FragCoord.w; prF = 1. - smoothstep(26., 70., z);
    vec4 a = texture2D(uPrN, p / 23.), b = vec4(.5); if (prF > 0.) { b = texture2D(uPrN, vec2(p.x * .78 + p.y * .625, p.y * .78 - p.x * .625) / 6.7); b.r = mix(.5, b.r, prF); }   // (nothing of the finer picture is left beyond 70 m)
    float am = .05 + .8 * w, g = w * (1.7 * a.r - .3) + am * (a.g * .65 + b.r * .65 - .65) + prF * min(1., .3 + 1.6 * w) * (.36 * (b.g - .5) + .18 * (b.b - .5));
    float s = .04 + .0025 * z; prT = smoothstep(g - s, g + s, e);
    float r = 1. - smoothstep(g, g + .12 + 2.2 * w, e), q = .22 + .5 * b.g + .28 * mix(.5, b.b, prF); prS = smoothstep(q - .1, q + .1, r);
    prC = smoothstep(.66, .74, .5 * b.r + .5 * b.g) * smoothstep(-.15, .3, e) * prF;
    prZ = 1. + prF * (.2 * (b.a - .5) + .22 * (b.b - .5) + .16 * (a.a - .5));
    ${L ? '' : 'float k = 1. - smoothstep(12., 34., z); if (k > 0.) { vec4 d = texture2D(uPrN, p.yx / 2.3); prZ += k * (.34 * smoothstep(.8, .92, d.b) - .3 * smoothstep(.84, .94, d.g)); }'}
  }
#endif
`;
  // the bare part and the thin grass over a colour c0 of the full grass; C the land's colour, w0 the bare part's own colour (a shoulder's stones) or the dust
  const BARVA = `#ifndef PR_BARVA
#define PR_BARVA
vec3 prBarva(vec3 c0, vec3 C, vec3 go, vec3 D) {   // (D: prPrah(C), worked out once)
    float mo = 1. - .3 * uPrV.x, ze = smoothstep(-.02, .1, (C.g - max(C.r, C.b)) / max(C.g, .05)); vec3 t = mix(c0, mix(D, C, .4) * .8 * prZ * mo, prS * mix(.45, .85, ze)); t *= 1. - .2 * prF * prT * (1. - prT) * 4.;
    return mix(mix(go * prZ * mo, C * (.62 + .3 * prZ), prC * .8), t, prT);
  }
#endif
`;
  const PC = (v) => `\n#ifndef PR_PC\n#define PR_PC\n${v ? 'attribute vec4 aPc; ' : ''}varying vec3 vPc;\n#endif\n`;   // (the land's colour at the vertices; a gravel road and its shoulder may share a material)
  const VS = (dodaj, vrste) => (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + dodaj).replace('#include <project_vertex>', '#include <project_vertex>\n' + vrste); };
  const SVET = '(modelMatrix * vec4(transformed, 1.)).xz';

  function zavij(m, oznaka, uredi) {   // (a material's shader on top of what it has; its key's end stays as it was: others read it)
    const prev = m.onBeforeCompile, lastna = m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey, kf = m.customProgramCacheKey, k0 = lastna ? null : prev === THREE.Material.prototype.onBeforeCompile ? '' : prev.toString();
    m.onBeforeCompile = function (s, r) { prev.call(this, s, r); uredi(s); };
    m.customProgramCacheKey = function () { return oznaka + '|' + (lastna ? kf.call(this) : k0); };
    m.userData.prehod = true; m.needsUpdate = true;
  }
  /* a track whose verge is ploughed snow (Gudauri, Kotor): prPrah() warms the land's colour to dry earth, so under snow a rusty band with green
     blotches lay along the asphalt. Where W is over 0.5 the bare part is grey grit and slush of the same lightness, on the ground and on the
     road's rim alike. Only the materials in this world's root, only the tracks that call it. tla: a line of the ground's vertex shader after its
     colour, on NIZKA (no transition there) too: the land is the mesh with the attribute steep */
  function zimski(root, W, tla) {
    const L = new Set(); root.traverse((m) => { const a = m.material; if (a && !Array.isArray(a) && !a.userData.prZima && (a.userData.prehod || (a.userData.ceU && a.userData.ceU.uPrN) || (tla && m.geometry.attributes.steep))) L.add(a); });
    L.forEach((m) => { const t = m.userData.ceU ? '' : tla; m.userData.prZima = true; zavij(m, 'prZ' + (t ? 'T' : ''), senciloZime(W, t)); });
    return L.size;
  }
  const senciloZime = (W, tla) => (s) => {
    s.uniforms.uPrZi = W;
    s.fragmentShader = s.fragmentShader.replace('vec3 prPrah(vec3 c) {', 'uniform float uPrZi;\n  vec3 prPrah(vec3 c) { if (uPrZi > .5) { float s = dot(c, vec3(.3, .59, .11)); return s * vec3(.95, 1., 1.05) * mix(1., .78, smoothstep(.5, .85, s)); }')
      .replace('vec3 prBarva(vec3 c0, vec3 C, vec3 go, vec3 D) {', 'vec3 prBarva(vec3 c0, vec3 C, vec3 go, vec3 D) { if (uPrZi > .5) C = dot(C, vec3(.3, .59, .11)) * vec3(.96, 1., 1.04);');
    if (tla) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPrZi;').replace('#include <color_vertex>', '#include <color_vertex>\n' + tla);
  };
  const mokro = () => (typeof Render !== 'undefined' && Render.ext && Render.ext.cesta && Render.ext.cesta.U ? Render.ext.cesta.U.P : { value: new THREE.Vector4() });

  // a picture's mean colour (vertex colours are multiplied by it); a ground that packs its layers into the picture (pkGround ...) has none
  const SRED = new WeakMap();
  function sredina(m) {
    const t = m.map; if (!t) return [1, 1, 1];
    if (/(pk|lb|lu)Ground/.test(m.customProgramCacheKey())) return [0.95, 0.95, 0.95];
    if (t.avgCol) return t.avgCol;
    if (!SRED.has(t)) { let c = [0.9, 0.9, 0.9];
      try { const im = t.image, k = document.createElement('canvas'); k.width = k.height = 8; const x = k.getContext('2d'); x.drawImage(im, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) c[j] += d[i + j] / 255 / 64; } catch (e) { /* no picture yet: nearly white */ }
      SRED.set(t, c); }
    return SRED.get(t);
  }

  /* the survey, before the road's own finish (js/world-cesta.js takes the land's colour for the asphalt's rim from it): which meshes are the
     ground and the shoulder, where each vertex lies, the land's colour and the verge's width along the road */
  function popis(o, T, tex) {
    const k = STOPNJE[stopnja()], d = T.def; o.prehod = null; if (!k || d.prehod === 0 || World.cesta.staro(d) || !o.root) return null;
    const N = T.N, ds = T.ds, near = World.cesta.bliznji(T), clean = World.cesta.cisto(T, o), KW = T.curbW || 0, open = !!T.open;
    const niTla = new Set(Object.keys(tex).filter((n) => n !== 'grass' && n !== 'grassPic').map((n) => tex[n])), kosi = [], poMat = new Map(), v = new THREE.Vector3();
    // how far out the kerbs reach, side by side, from their own meshes (T.curb only says that there is one, and not on which side; userData.robnik: a kerb with a picture of its own, the Nordschleife's)
    const rk = 1, KR = [new Float32Array(N), new Float32Array(N)]; let robnik = false;
    if (KW && tex.curb) o.root.traverse((m) => { if (!m.isMesh || !m.material || (m.material.map !== tex.curb && !m.material.userData.robnik) || !m.geometry.attributes.position) return; m.updateWorldMatrix(true, false); const P = m.geometry.attributes.position;
      for (let q = 0; q < P.count; q++) { v.set(P.getX(q), P.getY(q), P.getZ(q)).applyMatrix4(m.matrixWorld); const i = near(v.x, v.y, v.z); if (i < 0) continue; const oo = (v.x - T.px[i]) * T.nx[i] + (v.z - T.pz[i]) * T.nz[i], e = Math.abs(oo) - T.wAt(i); if (e < 0.1 || e > KW + 1) continue;
        robnik = true; for (let h = -rk; h <= rk; h++) { const j = open ? i + h : (i + h + N) % N; if (j >= 0 && j < N) { const K = KR[oo < 0 ? 0 : 1]; if (e > K[j]) K[j] = e; } } } });
    if (!robnik && T.curb) for (let i = 0; i < N; i++) if (T.curb[i]) KR[0][i] = KR[1][i] = KW;
    o.root.traverse((m) => {
      const g = m.geometry, mt = m.material; if (!m.isMesh || m.isInstancedMesh || !g || !mt || Array.isArray(mt) || mt === o.asphaltMat || mt.userData.wear || mt.userData.robnik || mt.transparent || !mt.vertexColors || mt.alphaTest > 0 || mt.side === THREE.DoubleSide || !(mt.isMeshLambertMaterial || mt.isMeshPhongMaterial)) return;
      const rama = !!tex.makadam && mt.map === tex.makadam, A = g.attributes; if (!A.position || !A.color || !A.normal || !mt.map || (!rama && (niTla.has(mt.map) || !mt.isMeshLambertMaterial))) return;
      m.updateWorldMatrix(true, false); const E = m.matrixWorld.elements, enota = Math.abs(E[0] - 1) + Math.abs(E[5] - 1) + Math.abs(E[10] - 1) + Math.abs(E[12]) + Math.abs(E[13]) + Math.abs(E[14]) < 1e-6;
      const P = A.position, n = P.count, I = new Int32Array(n), Ev = new Float32Array(n), Fv = new Float32Array(n); let blizu = 0, ravno = 0;
      for (let q = 0; q < n; q++) {
        let x = P.getX(q), y = P.getY(q), z = P.getZ(q); if (!enota) { v.set(x, y, z).applyMatrix4(m.matrixWorld); x = v.x; y = v.y; z = v.z; }
        const i = near(x, y, z); if (i < 0) { I[q] = -1; Ev[q] = 30; continue; }
        const dx = x - T.px[i], dz = z - T.pz[i], oo = dx * T.nx[i] + dz * T.nz[i], al = dx * T.tx[i] + dz * T.tz[i], e = Math.abs(oo) - T.wAt(i) - KR[oo < 0 ? 0 : 1][i], dy = y - (T.hasElev ? T.hy[i] : 0), ny = A.normal.getY(q);
        I[q] = i * 2 + (oo < 0 ? 0 : 1); Ev[q] = e; if (e > 14 || (e < -0.6 && dy > -0.01) || Math.abs(al) > ds * 2 + e) continue;   // (ground on top of the road is the road itself: an unpaved stretch, a crossing)
        const pod = Math.abs(dy) - 0.35 * Math.max(0, e); Fv[q] = LIN(0.5, 0.8, ny) * (1 - LIN(0.35, 1.1, pod));
        if (e > -0.3 && e < 3) { blizu++; if (Fv[q] > 0.7) ravno++; }
      }
      const kos = { m, mt, rama, I, Ev, Fv }; kosi.push(kos); let M = poMat.get(mt); if (!M) poMat.set(mt, M = { blizu: 0, ravno: 0 }); M.blizu += blizu; M.ravno += ravno;
    });
    const raba = kosi.filter((c) => { const M = poMat.get(c.mt); return M.ravno >= 12 && M.ravno > 0.25 * M.blizu; }); if (!raba.some((c) => !c.rama)) return null;
    // the land's colour in bins of ~10 m on each side
    const B = Math.max(1, Math.round(10 / ds)), nb = Math.ceil(N / B), viri = [];
    for (const c of raba) { if (c.rama) continue; for (let q = 0; q < c.I.length; q++) if (c.I[q] >= 0 && c.Fv[q] > 0.6 && c.Ev[q] > 0.3 && c.Ev[q] < 7) viri.push(c, q); }
    const R = { k, B, nb, open, sea: 'summer', KR, robovi: [], slike: [], G: new Float32Array(nb * 6), W: [new Float32Array(N), new Float32Array(N)], raba, info: { materiali: 0, mrez: 0, vir: viri.length / 2 } };
    R.barve = () => { for (const c of raba) c.sr = null;   // (under snow the grass has another picture)
      const S = new Float32Array(nb * 2), G = R.G; G.fill(0); const vs = [0, 0, 0]; let nv = 0;
      for (let j = 0; j < viri.length; j += 2) { const c = viri[j], q = viri[j + 1]; if (c.g === null) continue; const C = (c.g || c.m.geometry).attributes.color, o = c.o || 0, a = c.sr || (c.sr = sredina(c.mt)), mc = c.mt.color, b = Math.floor((c.I[q] >> 1) / B) * 2 + (c.I[q] & 1), r = C.getX(q + o) * a[0] * mc.r, g = C.getY(q + o) * a[1] * mc.g, u = C.getZ(q + o) * a[2] * mc.b;
        S[b]++; G[b * 3] += r; G[b * 3 + 1] += g; G[b * 3 + 2] += u; vs[0] += r; vs[1] += g; vs[2] += u; nv++; }
      const sr = nv ? vs.map((x) => x / nv) : [0.45, 0.42, 0.33];
      for (let si = 0; si < 2; si++) { const F = new Float32Array(nb * 3), ok = new Uint8Array(nb);
        for (let b = 0; b < nb; b++) { let s = 0, r = 0, g = 0, u = 0; for (let h = -2; h <= 2; h++) { const c = open ? b + h : (b + h + nb) % nb; if (c < 0 || c >= nb) continue; const w = (3 - Math.abs(h)) * S[c * 2 + si] ? (3 - Math.abs(h)) / S[c * 2 + si] : 0, t = (c * 2 + si) * 3; s += w * S[c * 2 + si]; r += w * G[t]; g += w * G[t + 1]; u += w * G[t + 2]; } if (s) { ok[b] = 1; F[b * 3] = r / s; F[b * 3 + 1] = g / s; F[b * 3 + 2] = u / s; } }
        for (let b = 0; b < nb; b++) { const t = (b * 2 + si) * 3; for (let c = 0; c < 3; c++) R.zg ? (R.zg[t + c] = ok[b] ? F[b * 3 + c] : sr[c]) : 0; } }
      G.set(R.zg);
    };
    R.zg = new Float32Array(nb * 6); R.barve();
    R.pri = (i, si, c) => { const f = i / B - 0.5, b0 = Math.floor(f), u = f - b0, q = (b) => ((open ? Math.max(0, Math.min(nb - 1, b)) : (b + nb) % nb) * 2 + si) * 3, a = q(b0), b = q(b0 + 1); return R.G[a + c] * (1 - u) + R.G[b + c] * u; };
    /* the asphalt's rim (js/world-cesta.js, its profile picture): two rows, left and right: [the land's colour there, the bare verge's
       width / 2 m; 0 where the edge is a kerb or stays clean] */
    R.vrste = []; R.vrsti = (D, NP, r0, t) => { const P = { t, pisi() { for (let k = 0; k < NP; k++) { const i = Math.min(N - 1, Math.floor((k + 0.5) / NP * N)); for (let si = 0; si < 2; si++) { const q = ((r0 + si) * NP + k) * 4; for (let c = 0; c < 3; c++) D[q + c] = Math.round(Math.min(1, R.pri(i, si, c)) * 255); D[q + 3] = KR[si][i] > 0 ? 0 : Math.round(Math.min(1, R.W[si][i] / 2) * 255); } } if (P.t) P.t.needsUpdate = true; } }; R.vrste.push(P); P.pisi(); return P; };
    // the verge's width: dry land wide, green narrow
    const krog = !open && !JAVNA.has(d.id), mesto = d.prehod != null ? d.prehod : MESTO[d.id], prod = (i) => T.sf && T.sf[i] === 5;
    for (let si = 0; si < 2; si++) { const W0 = new Float32Array(N), W = R.W[si];
      for (let i = 0; i < N; i++) { const t = (Math.min(nb - 1, Math.floor(i / B)) * 2 + si) * 3, g = R.G[t + 1], zel = (g - Math.max(R.G[t], R.G[t + 2])) / Math.max(0.05, g), suho = 1 - LIN(-0.02, 0.15, zel);
        W0[i] = clean[si][i] ? 0 : k * (mesto != null ? mesto : krog ? (prod(i) ? 0.6 : 0.1) : 0.5 + 0.55 * suho); }
      for (let i = 0; i < N; i++) { let s = 0, n = 0, nic = clean[si][i]; for (let h = -3; h <= 3; h++) { const j = open ? i + h : (i + h + N) % N; if (j < 0 || j >= N) continue; s += W0[j]; n++; } W[i] = nic ? 0 : s / n; }
      // (out of a clean stretch - a bridge, a gallery, a side road - it grows from nothing over 15 m, as the asphalt's own edge does: js/world-cesta.js, PRELAZ)
      const D = new Float32Array(N).fill(1e6); for (let k = 0; k < 2 * N; k++) { const i = k % N, j = N - 1 - i, a = open ? i - 1 : (i + N - 1) % N, b = open ? j + 1 : (j + 1) % N; D[i] = clean[si][i] ? 0 : Math.min(D[i], a < 0 ? 1e6 : D[a] + ds); D[j] = clean[si][j] ? 0 : Math.min(D[j], b >= N ? 1e6 : D[b] + ds); }
      for (let i = 0; i < N; i++) W[i] *= Math.min(1, D[i] / 15);
      // where a kerb begins or ends the edge jumps by its width: the layers fade out before it
      const K = KR[si], M = Math.ceil(7 / ds), F = new Float32Array(N).fill(1);
      for (let i = 0; i < N; i++) { const j = open ? Math.min(N - 1, i + 1) : (i + 1) % N; if ((K[i] > 0) === (K[j] > 0)) continue; for (let h = -M; h <= M + 1; h++) { const q = open ? i + h : (i + h + N) % N; if (q >= 0 && q < N) F[q] = Math.min(F[q], LIN(2.5, 7, Math.abs(h - 0.5) * ds)); } }
      for (let i = 0; i < N; i++) W[i] *= F[i];
      // wider and narrower in runs of tens of metres, worked out here once and not at every point of the picture
      if (open) { const D = sumTex().image.data, m = (x) => ((Math.floor(x / 87 * 128) % 128) + 128) % 128;
        for (let i = 0; i < N; i++) { const h = (si ? 1 : -1) * T.wAt(i), x = T.px[i] + T.nx[i] * h, z = T.pz[i] + T.nz[i] * h; W[i] *= 0.4 + 1.2 * D[(m(x * 0.8 + z * 0.6) * 128 + m(z * 0.8 - x * 0.6)) * 4 + 1] / 255; } } }
    // not among the world's own keys: js/perf-gore.js would take the ground and the shoulders for held by it, and leave their pieces unjoined
    return Object.defineProperty(o, 'prehod', { value: R, enumerable: false, configurable: true, writable: true }).prehod;
  }

  // The two shaders, each made in a function of its own: a track's module may keep such a material (js/world-realizem15-tuzla.js), and a shader
  // made inside sence or lastna holds their R as well, so the meshes and the whole world of a track long gone (tests/browser/memory3.test.mjs).
  // (prY: beyond 60 m the verge is a pixel or two high; it narrows to nothing by 90 m, and the far ground costs nothing)
  const senciloTal = (rama, lite, N0, U, uT) => (s) => {
    s.uniforms.uPrN = { value: N0 }; s.uniforms.uPrV = U; s.uniforms.uPrT = uT;
    VS('attribute vec2 aPr; varying vec4 vPr;' + (rama ? PC(1) : ''), `vPr = vec4(aPr.x * ${DOSEG}., aPr.y * ${SIR}., ${SVET});` + (rama ? ' vPc = aPc.xyz;' : ''))(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPr; uniform vec3 uPrT;' + (rama ? PC(0) : '\n') + KNJ(lite) + BARVA)
      .replace('#include <alphamap_fragment>', `float prY = vPr.y * min(1., 3. - 1. / (30. * gl_FragCoord.w)); if (prY > .004 && vPr.x < .4 + 3.8 * prY) { prSloj(vPr.x, prY, vPr.zw); if (prT < .999 || prS > .002) { vec3 prK = ${rama ? 'vPc' : 'diffuse * vColor.rgb * uPrT'}, prD = prPrah(prK);
          ${rama ? 'vec3 prO = diffuseColor.rgb; ' : ''}diffuseColor.rgb = prBarva(${rama ? 'prK * (.75 + .5 * prZ - .25)' : 'diffuseColor.rgb'}, prK, ${rama ? 'mix(diffuseColor.rgb, prD, .7), prD' : 'prD, prD'}); ${rama ? 'float prN = .2 * clamp((prZ - .8) * 2.5, 0., 1.); diffuseColor.rgb = mix(prO, diffuseColor.rgb, smoothstep(prN, prN + .08, prY)); ' : ''}}}
          #include <alphamap_fragment>`);
  };
  const senciloCeste = (lite, N0, U) => (s) => {
    s.uniforms.uPrN = { value: N0 }; s.uniforms.uPrV = U;
    VS('attribute vec4 aPo, aPc; varying vec4 vPo; varying vec2 vPp; varying vec3 vPc;', `vPo = aPo * vec4(16., 16., ${SIR}., ${SIR}.); vPp = ${SVET}; vPc = aPc.xyz;`)(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPo; varying vec2 vPp; varying vec3 vPc;\n' + KNJ(lite) + BARVA)
      .replace('#include <alphamap_fragment>', `float poE = abs(vPo.x) - vPo.y, poW = vPo.x < 0. ? vPo.z : vPo.w;
        if (poW > .004 && poE > -1.2) { vec3 prD = prPrah(vPc); prSloj(poE < 0. ? poE * 1.8 : poE, poW, vPp);
          float poN = .6 * texture2D(uPrN, vPp / 5.3).g + .4 * texture2D(uPrN, vPp.yx / 1.9).b, poR = smoothstep(-.42, -.28, poE),
            poA = max(prT, min(1., poW * 2.) * (.3 + .6 * poR) * smoothstep(0., .3, poN - .58 + .5 * smoothstep(-.9, .05, poE)));
          diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .14 * poR), prBarva(vPc * (.5 + .5 * prZ), vPc, prD, prD), poA); }
        #include <alphamap_fragment>`);
  };

  // the ground and the shoulder, after everyone else has set their shaders (the grass, js/world.js grassLook)
  function sence(o, T, tex) {
    const R = o.prehod; if (!R) return; const lite = !T.open || srednja(), mats = new Map(), U = mokro();
    for (const c of R.raba) {
      const { m, I, Ev, Fv } = c, g = m.geometry, n = I.length; if (g.attributes.aPr || g.attributes.aCgS || g.attributes.position.count !== n) continue;   // (a gravel road wears its own rim: js/world-cesta.js's prod)
      const A = new Int16Array(n * 2); let kaj = 0;
      for (let q = 0; q < n; q++) { A[q * 2] = Math.round(Math.max(-1, Math.min(1, Ev[q] / DOSEG)) * 32767); if (I[q] < 0) continue; const w = R.W[I[q] & 1][I[q] >> 1] * Fv[q]; if (w > 0) { A[q * 2 + 1] = Math.round(Math.min(1, w / SIR) * 32767); if (Ev[q] < 6) kaj++; } }
      if (!kaj) continue;
      g.setAttribute('aPr', new THREE.BufferAttribute(A, 2, true)); R.info.mrez++; mats.set(m.material, c.rama);
      if (c.rama) { c.aC = new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true); g.setAttribute('aPc', c.aC); }
    }
    R.rame = () => { for (const c of R.raba.concat(R.robovi)) if (c.aC) { const aC = c.g && c.g.attributes.aPc || c.aC, D = aC.array; if (!D) continue; const o = c.o || 0; for (let q = 0; q < c.I.length; q++) { if (c.I[q] < 0) continue; for (let j = 0; j < 3; j++) D[(q + o) * 4 + j] = Math.round(Math.min(1, R.pri(c.I[q] >> 1, c.I[q] & 1, j)) * 255); } aC.needsUpdate = true; } };
    R.rame();
    const N0 = sumTex();
    mats.forEach((rama, mt) => {
      if (mt.userData.prehod) return; const sr = sredina(mt), uT = { value: new THREE.Vector3(sr[0], sr[1], sr[2]) }; R.info.materiali++; R.slike.push(() => uT.value.fromArray(sredina(mt)));
      zavij(mt, 'prehod' + (rama ? 'R' : '') + (lite ? 'L' : ''), senciloTal(rama, lite, N0, U, uT));
    });
    if (T.def.prehodCesta || LASTNA.has(T.def.id)) lastna(o, T, R, lite, N0, U);
    for (const c of R.raba) c.Ev = c.Fv = null;   // (only the build needs them)
  }

  // Roads with a paving of their own, whose mesh reaches past the edge (Santo Antão's light border stones, the setts of Ngorongoro):
  // the outer row of stones sinks into dust, bare earth and grass in the colour of the land beside it. Everything further in stays.
  const LASTNA = new Set(['santoantao', 'ngorongoro']);
  function lastna(o, T, R, lite, N0, U) {
    const near = World.cesta.bliznji(T), v = new THREE.Vector3(), mt = o.asphaltMat; if (!mt || !mt.isMeshLambertMaterial || mt.userData.prehod) return; let kaj = 0;
    o.root.traverse((m) => {
      const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || m.material !== mt || !g || !g.attributes.position || g.attributes.aPo) return;
      const P = g.attributes.position, n = P.count, A = new Int16Array(n * 4), I = new Int32Array(n).fill(-1), h = (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767); m.updateWorldMatrix(true, false);
      for (let q = 0; q < n; q++) {
        v.set(P.getX(q), P.getY(q), P.getZ(q)).applyMatrix4(m.matrixWorld); const i = near(v.x, v.y, v.z); if (i < 0) continue;
        const oo = (v.x - T.px[i]) * T.nx[i] + (v.z - T.pz[i]) * T.nz[i]; I[q] = i * 2 + (oo < 0 ? 0 : 1);
        A[q * 4] = h(oo / 16); A[q * 4 + 1] = h(T.wAt(i) / 16); A[q * 4 + 2] = h(R.W[0][i] / SIR); A[q * 4 + 3] = h(R.W[1][i] / SIR); kaj++;
      }
      const c = { m, mt, rama: true, I, aC: new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true) };
      g.setAttribute('aPo', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('aPc', c.aC); R.robovi.push(c); R.info.mrez++;
    });
    if (!kaj) return; R.rame(); R.info.materiali++;
    zavij(mt, 'prehodC' + (lite ? 'L' : ''), senciloCeste(lite, N0, U));
  }

  // the season repaints the ground after the build: the shoulder's copy of the land's colour follows (js/render-cesta.js calls it when it changes)
  // On the lowest level still meshes are joined after this survey (js/telefon-spoj.js): each surveyed mesh is looked up in the world as it
  // now stands, by the place of its first vertex — c.g the geometry that is drawn, c.o its first vertex there. (Without this the winter's
  // colours were read from meshes no longer in the world: a green edge on a snowy road.)
  const najdi = (w, R) => {
    const iz = new Map(), mats = new Set();
    for (const c of R.raba.concat(R.robovi)) { c.o = 0; if (c.m) { c.g = c.m.geometry; continue; } c.g = null; const x = c.kje[0]; if (!iz.has(x)) iz.set(x, []); iz.get(x).push(c); mats.add(c.mt); }
    if (iz.size) w.root.traverse((m) => {
      if (!m.isMesh || !mats.has(m.material)) return; const g = m.geometry, P = g.attributes.position;
      for (let q = 0; q < P.count;) {
        const L = iz.get(P.getX(q)); let n = 1;
        if (L) for (const c of L) if (c.mt === m.material && c.kje[1] === P.getY(q) && c.kje[2] === P.getZ(q) && q + c.I.length <= P.count) { c.g = g; c.o = q; n = c.I.length; }
        q += n;
      }
    });
  };
  const odlozi = (w, R) => { const v = (m) => { while (m && m !== w.root) m = m.parent; return !!m; };
    for (const c of R.raba.concat(R.robovi)) if (!v(c.m)) { const P = c.m.geometry.attributes.position; c.kje = [P.getX(0), P.getY(0), P.getZ(0)]; c.mt = c.m.material; c.m = null; c.aC = c.aC ? {} : null; } };
  const barve = (w) => { const R = w && w.prehod; if (!R || !R.rame) return; if (!R.odlozeno) { R.odlozeno = true; odlozi(w, R); } if (R.sea === w.seasonKey) return; R.sea = w.seasonKey; najdi(w, R); R.barve(); R.rame(); for (const f of R.slike) f(); for (const v of R.vrste) v.pisi(); };

  const F0 = World.cesta.finish; let TX = null;
  World.cesta.finish = function (o, tex, T) { TX = tex; if (T && T.def) popis(o, T, tex); return F0.apply(this, arguments); };
  const R0 = World.rob;
  World.rob = (o, T) => { const r = R0 ? R0(o, T) : null; if (TX) sence(o, T, TX); TX = null; return r; };
  Object.assign(World.rob, R0 || {});
  World.prehod = { stopnja, barve, zimski, sumTex, srednja, KNJ, BARVA, PC, DOSEG, SIR, PRIVZETO };
})();
