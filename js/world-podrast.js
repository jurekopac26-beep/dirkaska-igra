'use strict';
/* Podrast ob cesti: travni šopi in nizko grmovje z listnimi ploskvami (World.podrast; prej piramide iz petih in šestih trikotnikov).

   Kje kaj raste, določajo graditelji prog kot doslej (tuft in cushion v js/world-chase-bt6.js, ki jih kličejo vse poznejše skupine, kopici iz
   js/world.js, IChunks s tuftGeo); ta datoteka zamenja obliko: tuft → skupinica manjših travnih šopov, cushion → nizek košat grm. Koliko jih je
   na enem mestu (nič do štirje) in kako veliki so, pove počasen šum po legi: skupine in praznine, ne enakomeren posev. Trkov ti šopi nimajo.
   Ob gradnji zamenjani šopi ne gredo več v mreže tal (najmanj 15 oglišč vsak, vsi v senci), ampak v seznam po celicah KV m; v igri je za vsako vrsto ena
   mreža primerkov (trava, grmi; na Koliju še smrečice in snežne kope), v katero gredo vsako sličico celice, ki jih kamera vidi do DOMET m: 1 ali 2 klica
   risanja na vso progo (Koli 3). Na koncu dometa se šop zmanjša do nič.
   Letni časi (js/render.js) barvajo seznam (nevidni nosilec z instanceColor.ground = trava), od tam gredo barve v mreži.
   Samo odprte proge (World.rastje.nova: zamrznjene in testne ter proge s seznama staro v js/data/vrste.js ostanejo, kot so); ?vrste=0 in ?podrast=0 pokažeta staro obliko. */
(function () {
  const API = World.api, LK = World.vrsteLiki, VR = World.vrste; if (!API || !LK || !VR) return;
  const { ownRnd, crH } = API, KV = 14, DOMET = [58, 74, 92], NAJVEC = [[900, 260, 110, 110, 140, 60], [1500, 420, 190, 190, 240, 100], [2200, 620, 280, 280, 360, 150]], IME = ['trava', 'grmi', 'smrecice', 'kope', 'praproti', 'agave'], ZK = Math.PI * (3 - Math.sqrt(5));
  const BREZ = (() => { try { return new URLSearchParams(location.search).get('podrast') === '0'; } catch (e) { return false; } })(), IZKLOP = () => BREZ || VR.IZKLOP_URL;   // (podrast je vključena tudi na NIZKI stopnji, kjer drevesa ostanejo stara: VR.IZKLOP)
  const VID = new THREE.Matrix4(), FR = new THREE.Frustum(), SF = new THREE.Sphere(), VC = 512, vc = new Int32Array(VC), vd = new Float32Array(VC), vn = new Int32Array(VC);
  let S = null; API.sync.push(() => { S = null; });

  const lastna = () => { const d = API.T && API.T.def; return !!(d && typeof VRSTE_DATA !== 'undefined' && VRSTE_DATA.lastnaTla && VRSTE_DATA.lastnaTla[d.id]); };   // proga gola tla riše sama (js/data/vrste.js)
  const lastnaVsa = () => { const d = API.T && API.T.def; return !!(d && typeof VRSTE_DATA !== 'undefined' && VRSTE_DATA.lastnaPodrast && VRSTE_DATA.lastnaPodrast[d.id]); };   // proga ima svoje šope, grmičke in zaplate: ostane vse njeno
  const zacni = () => {   // stanje nastane ob prvem šopu ali zaplati; null = ta proga ostane, kot je
    if (IZKLOP()) return null;
    if (!S) { const d = API.T && API.T.def; S = { ok: !!(d && World.rastje && World.rastje.nova(d)) && !lastnaVsa(), konec: false, L: IME.map(() => []), T: new Map(), P: [], tier: API.LOD.tier, wind: { value: 0 }, kam: { value: new THREE.Vector4(0, 0, 0, DOMET[API.LOD.tier]) } }; }
    return S.ok && !S.konec ? S : null;
  };
  // graditelj postavlja šop (vr 0 trava, 1 grm, 2 mlada smreka pod snegom, 3 snežna kopa): true = prevzet, piramide ni treba
  function sop(vr, x, y, z, w, h, col, a) { const st = zacni(); if (!st) return false; st.L[vr].push(x, y, z, w, h, a, col[0], col[1], col[2]); return true; }
  // drobno cvetje (enota: krog 0,45, stebla do 0,84): glavica je zvezda iz dveh trikotnikov, nagnjena vsaka po svoje. Pisano: bele, rumene, vijolične; sicer bele, barvo
  // da primerek, liste pa šop trave pod njimi (listi: IChunks.add). null = proga ostane, kot je
  const cvC = [];
  function cvetje(pisano) {
    if (!zacni()) return null; const e = pisano ? 1 : 0; if (cvC[e]) return cvC[e];
    const P = [], N = [], C = [], B = e ? [[0.92, 0.91, 0.85], [0.9, 0.74, 0.2], [0.58, 0.44, 0.74]] : [[0.96, 0.96, 0.96]], ST = e ? [0.26, 0.4, 0.15] : [0.42, 0.5, 0.34];
    for (let k = 0; k < 10; k++) {
      const a = k * ZK, d = 0.05 + 0.4 * Math.sqrt((k + 0.6 * crH(k, e, 30)) / 10), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.32 + 0.52 * crH(k, e, 31), r = 0.042 + 0.02 * crH(k, e, 32), u = 0.7 * (crH(k, e, 33) - 0.5), v = 0.7 * (crH(k, e, 34) - 0.5), b = B[[0, 1, 0, 0, 1, 2, 0, 1, 0, 2][k] % B.length];
      P.push(x - 0.007, 0, z, x + 0.007, 0, z, x, h, z); for (let j = 0; j < 3; j++) { N.push(0, 1, 0); C.push(ST[0], ST[1], ST[2]); }
      for (let j = 0; j < 6; j++) { const q = (j % 3 + (j > 2 ? 0.5 : 0)) * Math.PI * 2 / 3 + k, p = Math.cos(q) * r, s = -Math.sin(q) * r; P.push(x + p, h + p * u + s * v, z + s); N.push(-u * 0.5, 1, -v * 0.5); C.push(b[0], b[1], b[2]); }
    }
    const g = ownRnd(() => new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    if (!e) g.listi = [0.3, 0.42, 0.2]; return (cvC[e] = g);
  }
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
    if (g.mehko !== undefined || lastna()) return g; const st = zacni(); g.mehko = !!st; if (!st) return g; const prej = g.triO, tri = g.tri; let Z = null;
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

  /* proga, ki po gradnji prebarva ali pobere drobnarije ob cesti (Livorno, Luanda, Lombok), mora isto storiti tu: šopi in zaplate v mrežah sveta še niso.
     f(x, y, z, c, lezi): barvo c popravi na mestu, false = stran; lezi = oglišče zaplate, sicer šop */
  function popravi(f) {
    const st = S; if (!st || st.konec || !st.ok) return; const c = [0, 0, 0];
    st.L = st.L.map(L => { const M = []; for (let q = 0; q < L.length; q += 9) { for (let e = 0; e < 3; e++) c[e] = L[q + 6 + e]; if (f(L[q], L[q + 1], L[q + 2], c, false) !== false) M.push(L[q], L[q + 1], L[q + 2], L[q + 3], L[q + 4], L[q + 5], c[0], c[1], c[2]); } return M; });
    for (const B of st.T.values()) {
      const n = B.p.length / 3, stran = new Uint8Array(n), I = [];
      for (let v = 0; v < n; v++) { const o = v * 4; for (let e = 0; e < 3; e++) c[e] = B.c[o + e]; if (f(B.p[v * 3], B.p[v * 3 + 1], B.p[v * 3 + 2], c, true) === false) stran[v] = 1; else for (let e = 0; e < 3; e++) B.c[o + e] = c[e]; }
      for (let q = 0; q < B.i.length; q += 3) if (!stran[B.i[q]] && !stran[B.i[q + 1]] && !stran[B.i[q + 2]]) I.push(B.i[q], B.i[q + 1], B.i[q + 2]); B.i = I;
    }
    for (const [k, B] of st.T) if (!B.i.length) st.T.delete(k);
  }

  /* ---------------- oblika in snov ---------------- */
  // ploskve iz slike listja vseh vrst (js/world-vrste-liki.js) v enotah (polmer 1, višina 1): travni šop, nizek grm, mlada smreka pod snegom
  const LIKI = [{ v: 'sop', R: 1, asp: 1 }, { v: 'blazina', R: 1, asp: 1 }, { v: 'smrecica', R: 0.36, asp: 0.36 }, null, { v: 'praprotka', R: 1, asp: 1 }, { v: 'agava', R: 1, asp: 0.9 }], IGLICE = [0.2, 0.29, 0.21], SNEG = [0.94, 0.97, 1];
  function lik(vr) {
    const W = [1, 1, 1], t = LIKI[vr], g = LK.lik(t.v, { H: 1, R: t.R, foot: 0, list: W, lub: W, seme: 4, asp: t.asp }), { p, n, c } = g;
    for (let k = 0; k < p.length; k += 3) {
      if (!vr) { n[k] = p[k] * 0.2; n[k + 1] = 0.96; n[k + 2] = p[k + 2] * 0.2; }   // (trava je osvetljena kot tla pod njo)
      if (vr === 1) { n[k] *= 0.22; n[k + 1] = 0.96; n[k + 2] *= 0.22; for (let e = 0; e < 3; e++) c[k + e] *= 1.25; }   // (nizek grmiček prav tako: ob nizkem soncu je bila njegova senčna stran skoraj črna)
      if (vr === 2) { const b = Math.min(1, Math.max(0, p[k + 1] * 0.8 + n[k + 1] * 0.5 - 0.05)); for (let e = 0; e < 3; e++) c[k + e] *= IGLICE[e] + (SNEG[e] - IGLICE[e]) * b; }   // (sneg na vejah, proti vrhu ga je več)
    }
    return VR.geo(p, n, c, g.u, g.i, g.o);
  }
  // snežna kopa (grmiček ali kamen pod snegom): nizka, neenako zaobljena; zunanji venec gre pod sneg, da na pobočju ne visi
  function kopa() {
    const P = [0, 1, 0], C = [1, 1, 1], I = [], n = 9;
    [[0.4, 0.88], [0.74, 0.5], [1, 0.03], [1.04, -0.5]].forEach(([r, h], e) => { for (let k = 0; k < n; k++) {
      const a = (k + e * 0.5) / n * Math.PI * 2, j = 0.86 + 0.26 * crH(k, e < 2 ? e : 2, 5), b = 1 - 0.03 * e, p = 1 + e * n + k, q = 1 + e * n + (k + 1) % n; P.push(Math.cos(a) * r * j, h, Math.sin(a) * r * j); C.push(b * 0.98, b * 0.99, 1);
      if (!e) I.push(0, q, p); else I.push(p - n, q - n, p, q - n, q, p); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal; for (let k = 1 + 2 * n; k < N.count; k++) N.setXYZ(k, N.getX(k) * 0.3, 1, N.getZ(k) * 0.3); return g;   // (rob je osvetljen kot sneg ob njem)
  }
  // uKam: kamera in domet (na koncu se šop zmanjša do nič); veter premika vrhove; kot: ogel listne ploskve v smeri zaslona, napol pokonci in napol h kameri
  function snov(st, vr) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); if (vr) { m.map = VR.atlas(st.tier); m.alphaTest = 0.4; m.color.setScalar(LK.OJACENJE); } m.name = 'podrast'; m.userData.noVz = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uKam = st.kam; sh.uniforms.uVrW = st.wind;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (vr ? 'attribute vec3 kot;\n' : '') + 'uniform vec4 uKam;\nuniform float uVrW;').replace('#include <begin_vertex>', ['#include <begin_vertex>',
        'vec3 pdF = ( modelMatrix * vec4( instanceMatrix[ 3 ].xyz, 1.0 ) ).xyz; float pdX = length( instanceMatrix[ 0 ].xyz ), pdY = length( instanceMatrix[ 1 ].xyz ), pdV = position.y;',
        vr ? 'vec3 pdN = normalize( uKam.xyz - pdF ), pdR = normalize( vec3( pdN.z + 1e-4, 0.0, - pdN.x ) ), pdU = normalize( cross( pdN, pdR ) + vec3( 0.0, 0.7, 0.0 ) ), pdK = pdR * kot.x * pdX + pdU * kot.y * pdY; pdV += kot.y;' : 'vec3 pdK = vec3( 0.0 );',
        (vr ? '' : '// ') + 'pdK.xz += pdV * pdV * pdY * 0.08 * vec2( sin( uVrW * 2.1 + pdF.x * 0.31 + pdF.z * 0.23 ), 0.6 * sin( uVrW * 1.63 + pdF.x * 0.4 ) );',
        'transformed = ( transformed + vec3( dot( pdK, instanceMatrix[ 0 ].xyz ) / ( pdX * pdX ), pdK.y / pdY, dot( pdK, instanceMatrix[ 2 ].xyz ) / ( pdX * pdX ) ) ) * ( 1.0 - smoothstep( 0.72, 1.0, distance( pdF, uKam.xyz ) / uKam.w ) );'].join('\n'));
      VR.lahkaSenca(sh); sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
    };
    m.customProgramCacheKey = () => 'podrast' + vr; return m;
  }

  // gola tla: prosojna, brez pisanja globine, na višini, kot jo da graditelj; šum (dve velikosti) naredi neraven rob in lisasto sredino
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
  // gostota po legi: počasen šum (skupine po okoli 9 m, v njih gruče po 3 m); 0 praznina … 1 sredina skupine
  const sum = (x, z, m, s) => { x /= m; z /= m; const i = Math.floor(x), k = Math.floor(z); let u = x - i, v = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (crH(i, k, s) * (1 - u) + crH(i + 1, k, s) * u) * (1 - v) + (crH(i, k + 1, s) * (1 - u) + crH(i + 1, k + 1, s) * u) * v; };
  const skupina = (x, z) => Math.min(1, Math.max(0, (0.62 * sum(x, z, 9.5, 21) + 0.38 * sum(x, z, 3.4, 22) - 0.3) / 0.36));
  // naklon tal ob šopu iz leg sosednjih (bližji štejejo več, stopnice in zidovi izpadejo): drobni šopi ob velikem ne visijo v zraku
  function naklon(L, c, i) {
    const q = i * 9, x = L[q], y = L[q + 1], z = L[q + 2]; let a = 0.02, b = 0, d = 0.02, e = 0, f = 0;
    for (const j of c) { if (j === i) continue; const p = j * 9, u = L[p] - x, v = L[p + 2] - z, w = L[p + 1] - y, r = u * u + v * v; if (r > 64 || w * w > 0.6 * r) continue; const k = 1 / (0.3 + r * r); a += k * u * u; b += k * u * v; d += k * v * v; e += k * u * w; f += k * v * w; }
    const D = a * d - b * b; return [(d * e - b * f) / D, (a * f - b * e) / D];
  }
  // en graditeljev šop → skupinica manjših v njegovem krogu (tam je graditelj preveril tla): v sredini skupine do štirje, na robu eden, v praznini nobeden; trstje in stebla ostanejo
  const SLAMA = [0.84, 1, 1.1], VRESJE = [0.34, 0.42, 0.08];
  function razsej(M, L, c, i, vr) {
    const q = i * 9, x = L[q], y = L[q + 1], z = L[q + 2], w = L[q + 3], h = L[q + 4], a = L[q + 5], K = [L[q + 6], L[q + 7], L[q + 8]], u = crH(x, z, 3), t = crH(z, x, 7);
    if (vr === 1 && K[2] > K[1] * 0.98) for (let e = 0; e < 3; e++) K[e] += (VRESJE[e] - K[e]) * 0.7;   // (vresje je zunaj cvetenja rjavo zeleno, vijolična je le sled)
    if (vr > 1 || h > w * 2.2) { const f = vr > 1 ? 1 : 0.88 + 0.24 * t; M.push(x, y, z, w * (0.9 + 0.25 * u), h * (0.82 + 0.3 * t), a, K[0] * f, K[1] * f, K[2] * f); return; }
    const g = skupina(x, z); if (g < (vr ? 0.06 : 0.1 + 0.16 * u)) return;
    const maj = !vr && w < 0.3, m = maj ? 1 : vr ? (g > 0.5 && u > 0.45 ? 2 : 1) : 1 + Math.floor(g * 2.7 + u * 0.8), N = m > 1 ? naklon(L, c, i) : [0, 0], l = 0.3 * K[0] + 0.56 * K[1] + 0.14 * K[2], k = 0.72 + 0.4 * g, sl = K[0] > K[1];   // (sl: že slama; vrhovi bilk so rumeni sami, zato SLAMA; maj: že graditeljev šop je droben, npr. Lusail, zato ostane en sam v svoji meri)
    for (let j = 0; j < m; j++) {
      const p = crH(x + j, z, 11), s = crH(x, z + j, 13), b = a + j * ZK;
      const pw = maj ? w * (0.9 + 0.3 * s) : Math.min(vr ? 0.9 : 0.5, w * k * (vr ? (j ? 0.34 : 0.58) + 0.26 * s : (j ? 0.26 : 0.4) + 0.2 * s)), ph = maj ? h * (0.85 + 0.3 * p) : Math.max(0.5 * pw, Math.min(vr ? 0.8 : 0.6, h * k * (j ? 0.8 : 1) * (vr ? 0.46 + 0.34 * p : 0.34 + 0.4 * p)));
      const d = j ? Math.min(w * (0.42 + 0.4 * p), w - 0.8 * pw) : 0, dx = Math.cos(b) * d, dz = Math.sin(b) * d;   // (ne čez stari krog: ob asfaltu trava ne sega na cesto)
      const sv = (vr ? 0.68 : 0.86) + 0.24 * crH(z + j, x, 17), nas = (vr ? 0.58 : 0.74) * (sl ? 0.7 : 1) + 0.2 * s, suh = vr ? 0 : Math.max(0, p - 0.72) * 1.5, E = (sl ? [1.2, 1.07, 0.8] : [1.45, 1.22, 0.72]).map((o, e) => (sl ? SLAMA[e] : 1) * sv * ((l + (K[e] - l) * nas) * (1 - suh) + l * o * suh));   // (manj živo, vsak malo drugačen, tu in tam suh)
      M.push(x + dx, y + N[0] * dx + N[1] * dz, z + dz, pw, ph, b * 1.7, E[0], E[1], E[2]);
    }
  }
  // šop, ki bi segal čez rob asfalta, se zoži do roba; če je do roba manj kot 0,6 njegovega polmera (ali stoji na cesti), ga ni. Na mostu ali pod njim (2,5 m) ostane
  function obCesti(M, m0) {
    const T = API.T; let k = m0;
    for (let q = m0; q < M.length; q += 9) {
      const x = M[q], z = M[q + 2], w = M[q + 3], c = API.nearest(x, z), i = c.i; let f = 1;
      if (i >= 0 && c.dist < T.wAt(i) + w + 4 && !(T.hy && Math.abs(M[q + 1] - T.hy[i]) > 2.5)) for (const a of [(i || T.N) - 1, i]) {   // (do odsekov osi, ne le do točk na 2 m)
        const b = (a + 1) % T.N, u = T.px[b] - T.px[a], v = T.pz[b] - T.pz[a], l = u * u + v * v; if (!(l > 0) || l > 100) continue;
        const t = Math.min(1, Math.max(0, ((x - T.px[a]) * u + (z - T.pz[a]) * v) / l)); f = Math.min(f, (Math.hypot(x - T.px[a] - t * u, z - T.pz[a] - t * v) - T.wAt(a) * (1 - t) - T.wAt(b) * t) / w);
      }
      if (f < 0.6) continue; if (k !== q) for (let e = 0; e < 9; e++) M[k + e] = M[q + e]; M[k + 3] *= f; k += 9;
    }
    M.length = k;
  }
  // v celici so najprej večji šopi, vmes naključno manjši: v gneči se dlje od kamere riše le prvi del celice (del)
  function poVrsti(M, m0) {
    const P = []; for (let q = m0; q < M.length; q += 9) P.push([M[q + 3] * M[q + 4] * (0.3 + crH(M[q], M[q + 2], 29)), M.slice(q, q + 9)]);
    P.sort((a, b) => b[0] - a[0]); let q = m0; for (const p of P) for (const v of p[1]) M[q++] = v;
  }
  const GN = [58, 48, 40, 33, 27, 22, 18, 14, 11, 8, 5], del = (c, d, m) => d <= m ? c : Math.ceil(c * Math.max(1, Math.round(6 * m * m / (d * d))) / 6);   // (v šestinah, da se mreža ne polni vsako sličico)
  function* finish(o) {
    const st = S; if (!st || st.konec) return; st.konec = true; if (!st.ok || !(st.L.some(l => l.length) || st.T.size)) return;
    const grp = ownRnd(() => new THREE.Group()); grp.name = 'podrast'; grp.matrixAutoUpdate = false; let skupna = null;
    for (let vr = 0; vr < IME.length; vr++) {
      const L = st.L[vr], K = NAJVEC[st.tier][vr], cel = new Map(), M = [], ce = [], ze = [0];
      for (let i = 0; i < L.length / 9; i++) { const k = Math.floor(L[i * 9] / KV) * 65536 + Math.floor(L[i * 9 + 2] / KV); let c = cel.get(k); if (!c) cel.set(k, c = []); c.push(i); }
      for (const c of cel.values()) {
        const m0 = M.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of c) razsej(M, L, c, i, vr); obCesti(M, m0); if (M.length === m0) continue; if (M.length > m0 + 9) poVrsti(M, m0);
        for (let q = m0; q < M.length; q += 9) { const w = M[q + 3]; lo[0] = Math.min(lo[0], M[q] - w); lo[1] = Math.min(lo[1], M[q + 1]); lo[2] = Math.min(lo[2], M[q + 2] - w); hi[0] = Math.max(hi[0], M[q] + w); hi[1] = Math.max(hi[1], M[q + 1] + M[q + 4] * 1.3); hi[2] = Math.max(hi[2], M[q + 2] + w); }
        ce.push((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 0.3); ze.push(M.length / 9);
      }
      const n = M.length / 9; if (!n) continue; const A = new Float32Array(n * 16), E = new Float32Array(n * 3), C = new Float32Array(ce), Z = new Int32Array(ze);
      for (let j = 0; j < n; j++) { const q = j * 9, b = j * 16, ca = Math.cos(M[q + 5]) * M[q + 3], sa = Math.sin(M[q + 5]) * M[q + 3]; A[b] = ca; A[b + 2] = -sa; A[b + 5] = M[q + 4]; A[b + 8] = sa; A[b + 10] = ca; A[b + 12] = M[q]; A[b + 13] = M[q + 1] - 0.03; A[b + 14] = M[q + 2]; A[b + 15] = 1; for (let e = 0; e < 3; e++) E[j * 3 + e] = M[q + 6 + e]; }
      yield; ownRnd(() => {
        const nos = new THREE.Object3D(), bar = new THREE.InstancedBufferAttribute(E, 3); if (vr < 2 || vr === 4) bar.ground = true; else bar.noSeason = true; nos.isInstancedMesh = true; nos.count = 0; nos.geometry = new THREE.BufferGeometry(); nos.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3)); nos.dispose = () => {}; nos.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(0), 16); nos.instanceColor = bar; nos.name = 'podrast-barve'; nos.visible = false; nos.matrixAutoUpdate = false; grp.add(nos);   // (nosilec barv za letne čase; ne riše se; prazna mreža: koda, ki pregleduje vse mreže sveta, npr. World.woods, bere njeno obliko in lego)
        const G = vr === 3 ? kopa() : lik(vr); G.attributes.color.noSeason = true;
        const im = new THREE.InstancedMesh(G, vr === 3 ? snov(st, 0) : (skupna = skupna || snov(st, 1)), K); im.name = 'podrast-' + IME[vr]; im.count = 0; im.visible = false; im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K * 3).fill(1), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage); im.instanceColor.noSeason = true; im.userData.rob = im.userData.lj = true; grp.add(im);
        st.P.push({ vr, im, A, E, C, Z, K, bar, ver: -1, zad: 0, a: 0 });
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
  function barve(V) {
    const vr = V.vr, E = V.E; if (vr > 1) return E; let s = 0, n = 0; for (let i = 0, kor = 3 * Math.ceil(E.length / 1200); i < E.length; i += kor) { s += Math.min(E[i], E[i + 1], E[i + 2]); n++; }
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
      let T = 0; for (let k = 0; k < n; k++) T += vn[k] = Z[vc[k] + 1] - Z[vc[k]];
      if (T > V.K) {   // gneča: ne ostri konec trave pred avtom, ampak dlje od kamere vse redkeje
        let a = 0; for (; a < GN.length - 1; a++) { let t = 0; for (let k = 0; k < n; k++) t += del(vn[k], vd[k], GN[a]); if (t <= (a < V.a ? 0.88 : 1) * V.K) break; }
        V.a = a; for (let k = 0; k < n; k++) vn[k] = del(vn[k], vd[k], GN[a]);
      } else V.a = 0;
      for (let k = 0; k < n; k++) zg = (Math.imul(zg, 31) + vc[k] * 64 + vn[k]) | 0; if (zg === V.zad && n === V.n) continue; V.zad = zg; V.n = n;   // (iste celice kot prej: v mreži je že vse)
      if (V.ver !== V.bar.version) { V.ver = V.bar.version; V.F = barve(V); }
      const B = V.im.instanceMatrix.array, D = V.im.instanceColor.array;
      for (let k = 0; k < n && m < V.K; k++) { const s = Z[vc[k]], e = s + Math.min(vn[k], V.K - m); B.set(V.A.subarray(s * 16, e * 16), m * 16); D.set(V.F.subarray(s * 3, e * 3), m * 3); m += e - s; }
      V.im.count = m; V.im.visible = m > 0; if (m) { V.im.instanceMatrix.updateRange.count = m * 16; V.im.instanceMatrix.needsUpdate = true; V.im.instanceColor.updateRange.count = m * 3; V.im.instanceColor.needsUpdate = true; }
    }
  }

  // enota rastlinja z visokogorja (btPlantGeo v js/world-beartooth.js, zamrznjena proga, zato dodatek tu in pri klicateljih): trava (0) je šop, cvetje (1) zvezdice
  function enota(k, g) { if (k === 0) { g.sop = 0.75; g.sopB = [0.44, 0.5, 0.26]; } return (k === 1 && cvetje(false)) || g; }
  World.podrast = { sop, cvetje, enota, kos, popravi, finish, DOMET, NAJVEC, stanje: () => S };
})();
