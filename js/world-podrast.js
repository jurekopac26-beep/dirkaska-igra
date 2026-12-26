'use strict';
/* Podrast ob cesti: travni šopi in nizko grmovje z listnimi ploskvami (World.podrast; prej piramide iz petih in šestih trikotnikov).

   Kje kaj stoji, kako veliko je in kakšne barve je, določajo graditelji prog kot doslej (tuft in cushion v js/world-chase-bt6.js, ki jih kličejo
   vse poznejše skupine); ta datoteka zamenja samo obliko: tuft → travni šop, cushion → nizek košat grm. Trkov ti šopi nimajo.
   Ob gradnji zamenjani šopi ne gredo več v mreže tal (najmanj 15 oglišč vsak, vsi v senci), ampak v seznam po celicah KV m; v igri sta dve mreži primerkov
   (trava, grmi), v kateri gredo vsako sličico celice, ki jih kamera vidi do DOMET m: 1 ali 2 klica risanja na vso progo. Na koncu dometa se šop zmanjša do nič.
   Letni časi (js/render.js) barvajo seznam (nevidni nosilec z instanceColor.ground = trava), od tam gredo barve v mreži.
   Samo odprte proge (World.rastje.prava: zamrznjene in testne ostanejo, kot so); ?vrste=0 in ?podrast=0 pokažeta staro obliko. */
(function () {
  const API = World.api, LK = World.vrsteLiki, VR = World.vrste; if (!API || !LK || !VR) return;
  const { ownRnd, crH } = API, KV = 14, DOMET = [58, 74, 92], NAJVEC = [[420, 300], [700, 480], [1000, 700]], IME = ['trava', 'grmi'];
  const IZKLOP = VR.IZKLOP || (() => { try { return new URLSearchParams(location.search).get('podrast') === '0'; } catch (e) { return false; } })();
  const VID = new THREE.Matrix4(), FR = new THREE.Frustum(), SF = new THREE.Sphere(), VC = 512, vc = new Int32Array(VC), vd = new Float32Array(VC);
  let S = null; API.sync.push(() => { S = null; });

  const zacni = () => {   // stanje nastane ob prvem šopu ali zaplati; null = ta proga ostane, kot je
    if (IZKLOP) return null;
    if (!S) { const d = API.T && API.T.def; S = { ok: !!(d && World.rastje && World.rastje.prava(d)), konec: false, L: [[], []], T: new Map(), P: [], tier: API.LOD.tier, wind: { value: 0 }, kam: { value: new THREE.Vector4(0, 0, 0, DOMET[API.LOD.tier]) } }; }
    return S.ok && !S.konec ? S : null;
  };
  // graditelj postavlja šop (vr 0 trava, 1 grm): true = prevzet, piramide ni treba
  function sop(vr, x, y, z, w, h, col, a) { const st = zacni(); if (!st) return false; st.L[vr].push(x, y, z, w, h, a, col[0], col[1], col[2]); return true; }
  /* zaplata golih tal, kot jo zlagajo graditelji: ležeči trikotniki, sredina v barvi col, rob v drugi (g.triO). Tu gre v prosojno mrežo na 256 m, sredina
     polna, rob 0: od tretjine proti robu se pretanji do nič, črto nagrize še šum v snovi (snovTal) */
  function tla(st, a, b, c, ca, cb, cc, u, v, w) {
    const key = Math.floor(a[0] / 256) + ',' + Math.floor(a[2] / 256); let B = st.T.get(key); if (!B) st.T.set(key, B = { p: [], c: [], i: [], m: new Map() });
    const dod = (v, k, q) => { let i = B.m.get(v); if (i === undefined) { i = B.p.length / 3; B.p.push(v[0], v[1], v[2]); B.c.push(k[0], k[1], k[2], q); B.m.set(v, i); } return i; };
    if (B.m.size > 60) B.m.clear(); B.i.push(dod(a, ca, u), dod(b, cb, v), dod(c, cc, w));
  }
  /* kos mreže za drobnarije ob cesti (softScen in podobni; ne bere ga nihče drug): šopi v njem postanejo trava in grmi, zaplate dobijo mehak rob.
     Prestreže se šele tri, ki ga kliče triO: tako velja tudi obarvanje prog, ki triO ovijejo same (Canaries, Hiva) */
  function kos(g) {
    if (g.mehko !== undefined) return g; const st = zacni(); g.mehko = !!st; if (!st) return g; const prej = g.triO, tri = g.tri; let Z = null;
    const pol = v => v === Z[0] || v === Z[1] || v === Z[2] ? 1.6 : 0;
    g.tri = function (a, b, c, ca, cb, cc, ua, ub, uc) { if (Z) tla(st, a, b, c, ca, cb || ca, cc || ca, pol(a), pol(b), pol(c)); else tri.call(g, a, b, c, ca, cb, cc, ua, ub, uc); };
    g.triO = function (a, b, c, col, inside, cb, cc, ua, ub, uc) {
      if (cb && cc && (cb !== col || cc !== col) && (cb === cc || cb === col || cc === col) && inside && inside[1] < a[1] - 2.5 && !st.konec) {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        if (ny * ny > 0.5 * (nx * nx + ny * ny + nz * nz)) Z = [a, cb === col ? b : null, cc === col ? c : null];
      }
      prej.call(g, a, b, c, col, inside, cb, cc, ua, ub, uc); Z = null;
    };
    return g;
  }

  /* ---------------- oblika in snov ---------------- */
  // travni šop v enotah (polmer 1, višina 1): bilke so ozki trikotniki, spodaj v barvi tal, vrhovi svetli; notranje pokonci, zunanje se razlezejo
  function trava() {
    const P = [], C = [], N = [], ZK = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < 18; k++) {
      const t = (k + 0.5) / 18, a = k * ZK, C0 = Math.cos(a), S0 = Math.sin(a), b = 0.08 + 0.42 * t, nag = 0.12 + 0.62 * t * (0.7 + 0.3 * (k % 3)), h = (1.12 - 0.62 * t) * (0.82 + 0.13 * (k % 4)), w = 0.1, q = 0.86 + 0.09 * (k % 4), a1 = a + (k % 2 ? 0.5 : -0.5), C1 = Math.cos(a1), S1 = Math.sin(a1);
      P.push(C0 * b - S1 * w, 0, S0 * b + C1 * w, C0 * b + S1 * w, 0, S0 * b - C1 * w, C0 * b + C1 * nag, h, S0 * b + S1 * nag);
      C.push(0.6 * q, 0.64 * q, 0.56 * q, 0.6 * q, 0.64 * q, 0.56 * q, 1.24 * q, 1.18 * q, 1.02 * q); for (let i = 0; i < 3; i++) N.push(C0 * 0.18, 1, S0 * 0.18);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
  }
  // nizek grm: listne ploskve iz slike listja vseh vrst (js/world-vrste-liki.js)
  function grm() { const W = [1, 1, 1], g = LK.lik('blazina', { H: 1, R: 1, foot: 0, list: W, lub: W, seme: 4, asp: 1 }); return VR.geo(g.p, g.n, g.c, g.u, g.i, g.o); }
  // uKam: kamera in domet (na koncu se šop zmanjša do nič); veter premika vrhove; kot: ogel listne ploskve v smeri zaslona, napol pokonci in napol h kameri
  function snov(st, vr) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); if (vr) { m.map = VR.atlas(st.tier); m.alphaTest = 0.4; m.color.setScalar(LK.OJACENJE); } m.name = 'podrast';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uKam = st.kam; sh.uniforms.uVrW = st.wind;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (vr ? 'attribute vec3 kot;\n' : '') + 'uniform vec4 uKam;\nuniform float uVrW;').replace('#include <begin_vertex>', ['#include <begin_vertex>',
        'vec3 pdF = ( modelMatrix * vec4( instanceMatrix[ 3 ].xyz, 1.0 ) ).xyz; float pdX = length( instanceMatrix[ 0 ].xyz ), pdY = length( instanceMatrix[ 1 ].xyz ), pdV = position.y;',
        vr ? 'vec3 pdN = normalize( uKam.xyz - pdF ), pdR = normalize( vec3( pdN.z + 1e-4, 0.0, - pdN.x ) ), pdU = normalize( cross( pdN, pdR ) + vec3( 0.0, 0.7, 0.0 ) ), pdK = pdR * kot.x * pdX + pdU * kot.y * pdY; pdV += kot.y;' : 'vec3 pdK = vec3( 0.0 );',
        'pdK.xz += pdV * pdV * pdY * 0.08 * vec2( sin( uVrW * 2.1 + pdF.x * 0.31 + pdF.z * 0.23 ), 0.6 * sin( uVrW * 1.63 + pdF.x * 0.4 ) );',
        'transformed = ( transformed + vec3( dot( pdK, instanceMatrix[ 0 ].xyz ) / ( pdX * pdX ), pdK.y / pdY, dot( pdK, instanceMatrix[ 2 ].xyz ) / ( pdX * pdX ) ) ) * ( 1.0 - smoothstep( 0.72, 1.0, distance( pdF, uKam.xyz ) / uKam.w ) );'].join('\n'));
      VR.lahkaSenca(sh); sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
    };
    m.customProgramCacheKey = () => 'podrast' + vr; return m;
  }

  // gola tla: prosojna, brez pisanja globine, malo nad tlemi; šum (dve velikosti) naredi neraven rob in lisasto sredino
  function snovTal() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); m.name = 'podrast-tla';
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 pdP;').replace('#include <begin_vertex>', '#include <begin_vertex>\npdP = ( modelMatrix * vec4( position, 1.0 ) ).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 pdP;\nfloat pdH( vec2 p ) { p = fract( mod( p, 289.0 ) * vec2( 0.1031, 0.1137 ) ); p += dot( p, p.yx + 19.19 ); return fract( ( p.x + p.y ) * p.x * 7.31 ); }\nfloat pdS( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( pdH( i ), pdH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( pdH( i + vec2( 0.0, 1.0 ) ), pdH( i + vec2( 1.0 ) ), f.x ), f.y ); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat pdA = 0.55 * pdS( pdP * 0.9 ) + 0.3 * pdS( pdP * 2.7 ) + 0.15 * pdS( pdP * 8.3 );\ndiffuseColor.a = smoothstep( 0.16, 0.7, diffuseColor.a + 1.1 * ( pdA - 0.5 ) ) * smoothstep( 0.0, 0.3, diffuseColor.a ) * 0.82;\ndiffuseColor.rgb *= 0.86 + 0.28 * pdA;');
    };
    m.customProgramCacheKey = () => 'podrast-tla'; return m;
  }

  /* ---------------- konec gradnje: seznam po celicah in mreži ---------------- */
  function* finish(o) {
    const st = S; if (!st || st.konec) return; st.konec = true; if (!st.ok || !(st.L[0].length + st.L[1].length + st.T.size)) return;
    const grp = ownRnd(() => new THREE.Group()); grp.name = 'podrast'; grp.matrixAutoUpdate = false;
    for (let vr = 0; vr < 2; vr++) {
      const L = st.L[vr], n = L.length / 9, K = NAJVEC[st.tier][vr]; if (!n) continue; const cel = new Map();
      for (let i = 0; i < n; i++) { const k = Math.floor(L[i * 9] / KV) * 65536 + Math.floor(L[i * 9 + 2] / KV); let c = cel.get(k); if (!c) cel.set(k, c = []); c.push(i); }
      const A = new Float32Array(n * 16), E = new Float32Array(n * 3), C = new Float32Array(cel.size * 4), Z = new Int32Array(cel.size + 1); let j = 0, u = 0;
      for (const c of cel.values()) {
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (const i of c) {
          const q = i * 9, x = L[q], y = L[q + 1], z = L[q + 2], t = crH(x, z, 3), s = crH(z, x, 7), w = L[q + 3] * (0.92 + 0.3 * t), h = L[q + 4] * (0.8 + 0.42 * s), a = L[q + 5], ca = Math.cos(a) * w, sa = Math.sin(a) * w, b = j * 16, f = 0.9 + 0.2 * crH(x, z, 11), g = (s - 0.5) * 0.14;
          A[b] = ca; A[b + 2] = -sa; A[b + 5] = h; A[b + 8] = sa; A[b + 10] = ca; A[b + 12] = x; A[b + 13] = y - 0.05; A[b + 14] = z; A[b + 15] = 1;
          E[j * 3] = L[q + 6] * f * (1 + g); E[j * 3 + 1] = L[q + 7] * f; E[j * 3 + 2] = L[q + 8] * f * (1 - g); j++;
          lo[0] = Math.min(lo[0], x - w); lo[1] = Math.min(lo[1], y); lo[2] = Math.min(lo[2], z - w); hi[0] = Math.max(hi[0], x + w); hi[1] = Math.max(hi[1], y + h * 1.3); hi[2] = Math.max(hi[2], z + w);
        }
        C[u * 4] = (lo[0] + hi[0]) / 2; C[u * 4 + 1] = (lo[1] + hi[1]) / 2; C[u * 4 + 2] = (lo[2] + hi[2]) / 2; C[u * 4 + 3] = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 0.3; Z[++u] = j;
      }
      yield; ownRnd(() => {
        const nos = new THREE.Object3D(), bar = new THREE.InstancedBufferAttribute(E, 3); bar.ground = true; nos.isInstancedMesh = true; nos.dispose = () => {}; nos.instanceColor = bar; nos.name = 'podrast-barve'; nos.visible = false; nos.matrixAutoUpdate = false; grp.add(nos);   // (nosilec barv za letne čase; ne riše se)
        const G = vr ? grm() : trava(); G.attributes.color.noSeason = true;
        const im = new THREE.InstancedMesh(G, snov(st, vr), K); im.name = 'podrast-' + IME[vr]; im.count = 0; im.visible = false; im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K * 3).fill(1), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage); im.instanceColor.noSeason = true; im.userData.rob = im.userData.lj = true; grp.add(im);
        st.P.push({ im, A, E, C, Z, K, bar, ver: -1, zad: 0 });
      }); yield;
    }
    if (st.T.size) {
      const mat = ownRnd(() => snovTal()); yield;
      for (const B of st.T.values()) ownRnd(() => {
        const g = new THREE.BufferGeometry(), nv = B.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 4)); g.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(B.i, 1) : new THREE.Uint16BufferAttribute(B.i, 1)); g.computeVertexNormals();
        const m = new THREE.Mesh(g, mat); m.name = 'podrast-tla'; m.renderOrder = -1; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.rob = m.userData.lj = true; grp.add(m);
      });
      yield;
    }
    st.L = st.T = null; o.root.add(grp); const prev = o.dyn.afterCam; o.dyn.afterCam = (cam, target) => { if (prev) prev(cam, target); posodobi(st, o, cam); };
  }

  // zima (render.js travo skoraj pobeli): mrtva trava stoji iz tankega snega slamnata, grmički so rjavi od vejic, oboje malo zasneženo
  const SUHO = [[[0.74, 0.66, 0.5], [0.64, 0.56, 0.43], [0.56, 0.5, 0.42], [0.68, 0.65, 0.58]], [[0.42, 0.34, 0.27], [0.36, 0.31, 0.26], [0.48, 0.42, 0.34], [0.33, 0.3, 0.27]]];
  function barve(V, vr) {
    const E = V.E; let s = 0, n = 0; for (let i = 0, kor = 3 * Math.ceil(E.length / 1200); i < E.length; i += kor) { s += Math.min(E[i], E[i + 1], E[i + 2]); n++; }
    if (!V.bar.version || s / n < 0.6) return E;   // (kot zgrajeno ali drug letni čas)
    const F = new Float32Array(E.length); for (let i = 0; i < E.length; i += 3) { const u = crH(i, 5, 1), c = SUHO[vr][Math.floor(u * 4) & 3], k = 0.08 + 0.34 * crH(1, i, 3); F[i] = c[0] + (0.92 - c[0]) * k; F[i + 1] = c[1] + (0.95 - c[1]) * k; F[i + 2] = c[2] + (0.99 - c[2]) * k; }
    return F;
  }

  /* ---------------- vsako sličico: vidne celice, od bližnjih k daljnim ---------------- */
  function posodobi(st, o, cam) {
    const p = cam.position, R = st.kam.value.w; cam.updateMatrixWorld(); st.kam.value.set(p.x, p.y, p.z, R); st.wind.value = o.dyn.wind ? o.dyn.wind.value : 0;
    VID.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(VID);
    for (const V of st.P) {
      const C = V.C, Z = V.Z; let n = 0, m = 0, zg = V.bar.version;
      for (let u = 0, e = 0; e < C.length; u++, e += 4) {
        const dx = C[e] - p.x, dz = C[e + 2] - p.z, r = C[e + 3], rr = R + r; if (dx * dx + dz * dz > rr * rr) continue; const dy = C[e + 1] - p.y, d = Math.sqrt(dx * dx + dy * dy + dz * dz) - r; if (d > R || n >= VC) continue;
        SF.center.set(C[e], C[e + 1], C[e + 2]); SF.radius = r; if (!FR.intersectsSphere(SF)) continue;
        let k = n++; while (k > 0 && vd[k - 1] > d) { vd[k] = vd[k - 1]; vc[k] = vc[k - 1]; k--; } vd[k] = d; vc[k] = u;
      }
      for (let k = 0; k < n; k++) zg = (Math.imul(zg, 31) + vc[k]) | 0; if (zg === V.zad && n === V.n) continue; V.zad = zg; V.n = n;   // (iste celice kot prej: v mreži je že vse)
      if (V.ver !== V.bar.version) { V.ver = V.bar.version; V.F = barve(V, V.im.name === 'podrast-' + IME[1] ? 1 : 0); }
      const B = V.im.instanceMatrix.array, D = V.im.instanceColor.array;
      for (let k = 0; k < n && m < V.K; k++) { const s = Z[vc[k]], e = Math.min(Z[vc[k] + 1], s + V.K - m); B.set(V.A.subarray(s * 16, e * 16), m * 16); D.set(V.F.subarray(s * 3, e * 3), m * 3); m += e - s; }
      V.im.count = m; V.im.visible = m > 0; if (m) { V.im.instanceMatrix.updateRange.count = m * 16; V.im.instanceMatrix.needsUpdate = true; V.im.instanceColor.updateRange.count = m * 3; V.im.instanceColor.needsUpdate = true; }
    }
  }

  World.podrast = { sop, kos, finish, DOMET, NAJVEC, stanje: () => S };
})();
