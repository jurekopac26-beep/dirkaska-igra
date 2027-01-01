/* WORLD — Vrste rastja: prave vrste dreves in grmov (js/world-vrste-liki.js) na mestih, ki jih je izbral graditelj proge.
     blizu kamere   prava oblika: deblo, veje, listne ploskve (ena instancirana mreža na vrsto, vsako sličico najbližja vidna drevesa),
     dlje           slika iste oblike: ena ploskev na drevo, obrnjena h kameri (štirje pogledi po višini kamere, dve strani, zrcaljeno),
     vmes           prehod z vzorcem pik, da oblika ne preskoči: zadnja osmina dometa, največ osem metrov (na SREDNJI štiri, da je pikčastih dreves ob avtu malo).
   Razpored, velikosti, barve, sence in trki ostanejo graditeljevi: oblika se zamenja šele v IChunks.addTo (js/world.js). Samo žive proge
   (World.rastje.nova); na NIZKI stopnji podrobnosti samo podrast, drevesa ostanejo stara; ?vrste=0 v naslovu jih izklopi. Katera oblika je katera vrsta: js/data/vrste.js. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.vrsteLiki || typeof THREE === 'undefined') return;
  const API = World.api, LK = World.vrsteLiki, ownRnd = API.ownRnd, D = typeof VRSTE_DATA === 'undefined' ? { skupno: {}, proge: {} } : VRSTE_DATA;
  const IZKLOP = typeof location !== 'undefined' && /[?&]vrste=0\b/.test(location.search);
  // na NIZKI stopnji ostanejo drevesa in grmi stare oblike: listne ploskve in slike dreves so tam merljivo podaljšale čas slike (docs/realizem/paket-g.md, »Vrste rastja«);
  // šopi trave in nizka podrast (stozec, js/world-podrast.js) so novi na vseh stopnjah
  const brez = () => IZKLOP || (!!API.LOD && API.LOD.tier === 0);
  const LUC = 1.5;   // (listje prepušča svetlobo: krošnja iz ploskev je v povprečju enako svetla kot prejšnja gladka, izmerjeno na posnetkih)
  const DOMET = [40, 32, 95], NAJVEC = [60, 60, 240];   // (po stopnjah: do koliko m od kamere stoji prava oblika in največ koliko dreves)
  const VEC = 4000, KOS = 4, SV = Math.sqrt, VID = new THREE.Matrix4(), FR = new THREE.Frustum(), SF = new THREE.Sphere(), TEX = {};
  const cd = new Float32Array(VEC), cv = new Uint8Array(VEC), cq = new Uint16Array(VEC), ci = new Int32Array(VEC), red = new Uint16Array(VEC), zac = new Int32Array(34);
  let S = null, Z = { grm: [], makija: [] }, popis = []; API.sync.push(() => { S = null; Z = { grm: [], makija: [] }; popis = []; });   // (popis: katera oblika proge je dobila katero vrsto; bere ga tests/vrste.test.js)

  /* ---------------- 1. snovi ---------------- */
  // uBliz: kamera in domet prave oblike; uMere: R in H slike (izotropno), razmerje sxz : sy, premik vzorca sence proti luči (krošnja ne stoji v svoji stari senci); uVrW: čas vetra
  const GLAVA = '#include <common>\nuniform vec4 uBliz;\nuniform vec4 uMere;\nuniform float uVrW;\nvarying float vVr;\nvec3 vrKam() { return - ( vec4( viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz; }';   // (three r128 pri Lambertovi snovi ne nastavi lege kamere: izračunana iz viewMatrix)
  const VRF = 'vec3 vrF = ( modelMatrix * vec4( instanceMatrix[ 3 ].xyz, 1.0 ) ).xyz;\nvVr = clamp( ( distance( vrF, uBliz.xyz ) - uBliz.w ) / min( 8.0, uBliz.w * 0.125 ) + 1.0, 0.0, 1.0 );';
  const SENCA = '#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHTS > 0\nworldPosition.xyz += inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ) * uMere.w * length( instanceMatrix[ 0 ].xyz );\n#endif\n#include <shadowmap_vertex>';
  const PIKE = 'float vrT = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) );\n';
  /* senca na listju: eno rahlo razpršeno branje senčne slike na piko namesto sedemnajstih (mehki rob se med listi ne vidi, ta branja pa so bila največji strošek
     krošenj in podrasti); proti robu senčne slike zbledi enako kot drugod (uShEdge, js/render-senca.js) */
  function lahkaSenca(sh) {
    const rob = THREE.ShaderChunk.shadowmap_pars_fragment.includes('uniform vec2 uShEdge;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmask_pars_fragment>', ['#include <shadowmask_pars_fragment>', 'float vrSenca() {', '#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0',
      'DirectionalLightShadow q = directionalLightShadows[ 0 ]; vec3 c = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w; vec2 e = min( c.xy, 1.0 - c.xy );',
      'if ( ! receiveShadow || min( e.x, e.y ) < 0.0 || c.z + q.shadowBias > 1.0 ) return 1.0;',
      'float t = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) );',
      'float s = texture2DCompare( directionalShadowMap[ 0 ], c.xy + ( vec2( t, fract( t * 7.31 ) ) - 0.5 ) * 1.6 * q.shadowRadius / q.shadowMapSize, c.z + q.shadowBias );',
      rob ? 'if ( uShEdge.x > 0.0 ) { e /= uShEdge; s = mix( 1.0, s, smoothstep( 0.0, 1.0, clamp( min( e.x, e.y ), 0.0, 1.0 ) ) ); }' : '', 'return s;', '#else', 'return 1.0;', '#endif', '}'].join('\n'))
      .replace(/getShadowMask\(\)/g, 'vrSenca()');
  }
  function pike(sh, pogoj) {   // (list je z obeh strani osvetljen enako: normala kaže iz krošnje, ne iz ploskve)
    lahkaSenca(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vVr;').replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n' + PIKE + 'if ( ' + pogoj + ' ) discard;')
      .replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
  }
  function blizu(sh) {
    // kot: ogel šopa v smeri zaslona (desno, gor, proti kameri); 0 pri deblu in vejah
    sh.vertexShader = sh.vertexShader.replace('#include <common>', GLAVA + '\nattribute vec3 kot; uniform float uZad; uniform vec4 uDeblo;')
      // lubje (celica »skorja«) ne dobi odtenka drevesa, le njegovo svetlost: listje je zeleno ali jesensko, deblo ostane sivo rjavo
      .replace('#include <color_vertex>', '#include <color_vertex>\nif ( uDeblo.w * step( abs( uv.x - 0.625 ), 0.125 ) * step( abs( uv.y - 0.625 ), 0.125 ) > 0.5 ) vColor.xyz = color * uDeblo.xyz * dot( instanceColor, vec3( 0.3, 0.59, 0.11 ) );')
      .replace('#include <beginnormal_vertex>', ['#include <beginnormal_vertex>', VRF,
      'float vrX = length( instanceMatrix[ 0 ].xyz ), vrY = length( instanceMatrix[ 1 ].xyz );',
      'vec3 vrN = normalize( vrKam() - vrF - vec3( 0.0, 0.6 * uMere.y * vrY, 0.0 ) ), vrR = normalize( vec3( vrN.z + 1e-4, 0.0, - vrN.x ) ), vrK = ( vrR * kot.x + cross( vrN, vrR ) * kot.y + vrN * kot.z ) * vrY;',
      'vrK *= max( 1.0 - uZad, smoothstep( -0.15, 0.05, dot( normalize( mat3( instanceMatrix ) * normal ), vrN ) ) );'   /* šopi na hrbtni strani polne krošnje se skrčijo: spredaj se ne vidijo, senčijo pa se vseeno */].join('\n'))
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalize( transformedNormal ) + ( viewMatrix * vec4( vrK * 0.45 / max( length( vrK ), 1e-5 ), 0.0 ) ).xyz;')
      .replace('#include <begin_vertex>', ['#include <begin_vertex>', 'transformed += vec3( dot( vrK, instanceMatrix[ 0 ].xyz ) / ( vrX * vrX ), vrK.y / vrY, dot( vrK, instanceMatrix[ 2 ].xyz ) / ( vrX * vrX ) );',
      'float vrS = position.y * position.y / uMere.y * 0.011, vrP = vrF.x * 0.31 + vrF.z * 0.23, vrO = position.y / uMere.y * 2.5;',
      'transformed.x += vrS * sin( uVrW * 1.7 + vrP + vrO ); transformed.z += vrS * 0.7 * sin( uVrW * 1.31 + vrP * 1.3 );'].join('\n')).replace('#include <shadowmap_vertex>', SENCA);
    pike(sh, 'vrT < vVr * 2.0 - 1.0');   // (oblika začne izginjati šele, ko je slika čez njo cela: v prehodu se skozi krošnjo ne vidi)
  }
  // (normala slike se nagne s pogledom: od zgoraj se vidi vrh krošnje, ki ga obsije sonce; od strani je enaka kot prej)
  function dalec(sh) {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', GLAVA).replace('#include <uv_vertex>', [VRF, 'vec3 vrC = vrKam() - vrF;',
      'float vrX = length( instanceMatrix[ 0 ].xyz ), vrY = length( instanceMatrix[ 1 ].xyz ), vrD = max( length( vrC.xz ), 0.01 ); vec2 vrH = vrC.xz / vrD;',
      'float vrE = clamp( atan( vrC.y - 0.5 * uMere.y * vrY, vrD ), 0.0, 1.35 );',
      'float vrK = vrE < 0.195 ? 0.0 : vrE < 0.51 ? 1.0 : vrE < 0.915 ? 2.0 : 3.0, vrL = vrE < 0.195 ? 0.05 : vrE < 0.51 ? 0.34 : vrE < 0.915 ? 0.68 : 1.15;',
      'vec3 vrR = vec3( vrH.y, 0.0, - vrH.x ), vrU = vec3( - vrH.x * sin( vrE ), cos( vrE ), - vrH.y * sin( vrE ) );',
      'float vrV = mix( - uMere.x * sin( vrL ), uMere.y * cos( vrL ) + uMere.x * sin( vrL ), uv.y ) * clamp( cos( vrE ) / cos( vrL ), 0.7, 1.4 ) * vrY;',
      'vec3 vrP = vrR * ( uv.x * 2.0 - 1.0 ) * uMere.x / uMere.z * vrX + vrU * vrV; if ( vVr <= 0.0 ) vrP = vec3( 0.0 );',
      'vUv = vec2( vrK + ( instanceMatrix[ 0 ].z > 0.0 ? 1.0 - uv.x : uv.x ), ( instanceMatrix[ 0 ].x > 0.0 ? 0.0 : 1.0 ) + uv.y ) * vec2( 0.25, 0.5 );'].join('\n'))
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = ( viewMatrix * vec4( normalize( vrR * ( uv.x - 0.5 ) * 1.5 + vec3( vrH.x * cos( vrE ), sin( vrE ), vrH.y * cos( vrE ) ) * 0.55 + vrU * ( 0.2 + 0.4 * uv.y ) ), 0.0 ) ).xyz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = vec3( dot( vrP, instanceMatrix[ 0 ].xyz ) / ( vrX * vrX ), vrP.y / vrY, dot( vrP, instanceMatrix[ 2 ].xyz ) / ( vrX * vrX ) );')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 vrZ = projectionMatrix * vec4( mvPosition.xy, min( mvPosition.z + 0.7 * uMere.x / uMere.z * vrX, - 1.0 ), 1.0 ); gl_Position.z = vrZ.z / vrZ.w * gl_Position.w;')
      .replace('#include <shadowmap_vertex>', SENCA);
    pike(sh, 'vrT >= vVr * 2.0');
  }
  // luknje v senci krošnje (pike sonca) so iste kot pri starih krošnjah: js/render-senca.js, leaves; slika leži čez sončne žarke od vznožja drevesa, deblo ostane celo, rob krošnje (position.x -1 in 1) prepušča več; na NIZKI ne (pike false)
  // senca drevesa: silhueta krošnje (K višin, poln lik brez slike), obrnjena proti soncu; štirje stolpci so štiri višine sonca, smer sonca je iz matrike kamere sence (kosi dreves niso zasukani)
  function senca(sh, pike) {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uMere; attribute vec4 vrx, vry;').replace('#include <begin_vertex>', ['vec3 vrS = normalize( vec3( modelViewMatrix[ 0 ].z, modelViewMatrix[ 1 ].z, modelViewMatrix[ 2 ].z ) );',
      'float vrX = length( instanceMatrix[ 0 ].xyz ), vrY = length( instanceMatrix[ 1 ].xyz ), vrD = max( length( vrS.xz ), 0.001 ); vec2 vrH = vrS.xz / vrD;',
      'float vrE = clamp( atan( vrS.y, vrD ), 0.0, 1.5 ), vrL = vrE < 0.195 ? 0.05 : vrE < 0.51 ? 0.34 : vrE < 0.915 ? 0.68 : 1.15;',
      'vec4 vrK = vrE < 0.195 ? vec4( 1.0, 0.0, 0.0, 0.0 ) : vrE < 0.51 ? vec4( 0.0, 1.0, 0.0, 0.0 ) : vrE < 0.915 ? vec4( 0.0, 0.0, 1.0, 0.0 ) : vec4( 0.0, 0.0, 0.0, 1.0 );',
      'vec3 vrR = vec3( vrH.y, 0.0, - vrH.x ), vrU = vec3( - vrH.x * sin( vrE ), cos( vrE ), - vrH.y * sin( vrE ) );',
      'float vrV = mix( - uMere.x * sin( vrL ), uMere.y * cos( vrL ) + uMere.x * sin( vrL ), dot( vry, vrK ) ) * clamp( cos( vrE ) / cos( vrL ), 0.7, 1.4 ) * vrY;',
      'vec3 vrP = vrR * ( dot( vrx, vrK ) * 2.0 - 1.0 ) * ( instanceMatrix[ 0 ].z > 0.0 ? - 1.0 : 1.0 ) * uMere.x / uMere.z * vrX + vrU * vrV + vrS * 0.6 * uMere.y * vrY * sin( vrE );',   // (ravnina skozi sredino krošnje)
      'vec3 transformed = vec3( dot( vrP, instanceMatrix[ 0 ].xyz ) / ( vrX * vrX ), vrP.y / vrY, dot( vrP, instanceMatrix[ 2 ].xyz ) / ( vrX * vrX ) );'].join('\n'));
    const E = typeof Render !== 'undefined' && Render.ext && Render.ext.senca; if (!pike || !E || !E.leaves) return;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uHoles; varying vec4 vLf;').replace('#include <project_vertex>', ['#include <project_vertex>', 'vec4 vrO = modelViewMatrix * vec4( instanceMatrix[ 3 ].xyz, 1.0 );',
      'vLf = vec4( ( mvPosition.xy - vrO.xy ) * uHoles.x + fract( instanceMatrix[ 3 ].xz * 0.37 ), dot( vrP, vrR ), position.x );'].join('\n'));
    E.leaves(sh, 'vec4( vLf.xy, abs( vLf.z ), sqrt( max( 0.0, 1.0 - vLf.w * vLf.w ) ) )');
  }
  /* krošnja, zamaknjena z debla (ic.nagib v širinah drevesa, v smer njegove osi x; samo platane na nabrežju v Zürichu, js/world-zurich.js, leanT): deblo stoji, kjer je,
     nad njim gre krošnja v stran, na drugi strani (nad cesto) pa je porezana. Mreža za blizu se zamakne ob gradnji (zamakni), slika za daljavo (zamikSlike) in senca (zamik) v senčilniku. */
  function zamakni(p, m, nag) {
    const o = p.slice(), a = 0.8 * m.foot, b = m.foot + 0.2 * m.H;
    for (let i = 0; i < o.length; i += 3) { const t = Math.min(1, Math.max(0, (o[i + 1] - a) / (b - a))), x = o[i] + nag * t * t * (3 - 2 * t); o[i] = x < -0.04 ? (x + 0.04) * 0.3 - 0.04 : x; } return o;
  }
  const zamik = (sh, V, v) => { if (V.nagib) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'transformed.x += ' + V.nagib.toFixed(3) + ' * smoothstep( ' + (0.8 * V.foot).toFixed(3) + ', ' + (V.foot + 0.2 * V.H).toFixed(3) + ', mix( - uMere.x * sin( vrL ), uMere.y * cos( vrL ) + uMere.x * sin( vrL ), ' + v + ' ) / cos( vrL ) );\n#include <project_vertex>'); };
  // slika za daljavo: ngQ je višina na sliki (0 vznožje debla), ngB spodnji rob krošnje na njej (od zgoraj je nižji in zakrije deblo); od njega navzgor gre v stran cela krošnja, tudi njen kameri bližnji del
  const zamikSlike = (sh, V) => { const a = (V.H - V.foot) / 2, s = (V.H + V.foot) / 2; sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', ['float ngC = cos( vrL ), ngS = uMere.x * sin( vrL ), ngQ = mix( - ngS, uMere.y * ngC + ngS, uv.y );',
    'float ngB = ' + s.toFixed(3) + ' * ngC - sqrt( ' + (a * a).toFixed(4) + ' * ngC * ngC + ngS * ngS ), ngX = transformed.x + ' + V.nagib.toFixed(3) + ';',
    'transformed.x = mix( transformed.x, ngX < - 0.04 ? ( ngX + 0.04 ) * 0.1 - 0.04 : ngX, ngB < 0.02 ? 1.0 : smoothstep( 0.3 * ngB, ngB, ngQ ) );', '#include <project_vertex>'].join('\n')); };
  function snov(ic, V, hook, ime, map, k, side) {   // (dodatek stare snovi ostane, npr. izrez krošenj pred avtom: ouCutMat)
    const st = S, stara = ic.mat, prev = stara.onBeforeCompile, kljuc = stara.customProgramCacheKey ? stara.customProgramCacheKey() : '', m = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.4, side });
    m.color.copy(stara.color).multiplyScalar(k); m.name = ime; m.userData.noVz = true;
    m.onBeforeCompile = (sh, r) => { sh.uniforms.uBliz = st.bliz; sh.uniforms.uMere = V.mere; sh.uniforms.uZad = V.zad; sh.uniforms.uDeblo = V.deblo; sh.uniforms.uVrW = st.wind; hook(sh); sh.vrsta = true; if (prev) prev.call(stara, sh, r); };   // (sh.vrsta: list je že na sliki, zato stara snov svojega vzorca listja ne doda)
    m.customProgramCacheKey = () => ime + (V.nagib ? 'Zamik' : '') + '|' + kljuc; return m;
  }
  const OBR = [0, 1 / 3, 2 / 3, 1];   // pasovi ploskve za daljavo: ko je slika znana, dobijo višine in širine obrisa krošnje (samo uv), da praznih vogalov ne riše
  const OBR_NAGIB = Array.from({ length: 17 }, (_, i) => i / 16);   // (zamaknjena krošnja, zamikSlike: gosteje, da deblo ostane na mestu, krošnja nad njim pa gre v stran cela)
  const prazna = () => new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat);
  function nastavi(t, at) { t.image = { data: at.mip[0].data, width: at.N, height: at.N }; t.mipmaps = at.mip; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
  const atlas = (tier, s, g) => { const n = tier === 0 ? 128 : 256, k = g ? 'g' + n : s ? 's' + n : n; return TEX[k] || (TEX[k] = nastavi(prazna(), (g ? LK.goli : s ? LK.siv : LK.atlas)(n))); };   // (ena slika listja za vse vrste in podrast; s: brez odtenka, za zasnežena drevesa; g: vejice brez listja)
  function geo(p, n, c, u, i, o) {
    const g = new THREE.BufferGeometry(), A = (a, k) => new THREE.BufferAttribute(a, k); g.setAttribute('position', A(p, 3)); g.setAttribute('normal', A(n, 3)); g.setAttribute('color', A(c, 3)); g.setAttribute('uv', A(u, 2)); if (o) g.setAttribute('kot', A(o, 3)); g.setIndex(A(i, 1)); return g;
  }

  // Vrstni red risanja v krošnji: najprej deblo in veje, nato šopi od zunanjih k notranjim. Slika je ista, šopi v notranjosti pa padejo že na globini, zato se jih ne senči.
  function zunajNaprej(p, i, o) {
    if (!o) return i; const trd = [], sop = []; let cy = 0, R = 1e-6, H = 1e-6;
    for (let k = 0; k < i.length; k += 3) { const a = i[k] * 3, b = i[k + 1] * 3; if (o[a] || o[a + 1] || o[b] || o[b + 1]) { sop.push(k); cy += p[a + 1]; } else trd.push(k); }
    if (!sop.length) return i; cy /= sop.length;
    for (const k of sop) { const a = i[k] * 3; R = Math.max(R, Math.hypot(p[a], p[a + 2])); H = Math.max(H, Math.abs(p[a + 1] - cy)); }
    const q = new Map(sop.map(k => { const a = i[k] * 3; return [k, Math.hypot(p[a] / R, p[a + 2] / R, (p[a + 1] - cy) / H)]; }));
    const out = new i.constructor(i.length); let n = 0; for (const k of [...trd, ...sop.sort((a, b) => q.get(b) - q.get(a) || a - b)]) { out[n++] = i[k]; out[n++] = i[k + 1]; out[n++] = i[k + 2]; }
    return out;
  }

  /* ---------------- 2. katera vrsta je to ---------------- */
  const sredina = (q) => q.sort((x, y) => x - y)[q.length >> 1];
  // (belo, samo breza: belo lubje je ponekod zelenkasto obarvano, v Spa; modrikasto svetlo oglišče je zato lubje, drugod pa so taki listi)
  function mere(ic, belo) {   // višina, doseg in začetek krošnje stare oblike, barva lista in lubja (zeleno = list), srednja velikost primerkov
    const P = ic.base.attributes.position, C = ic.base.attributes.color, sx = [], sy = [], l = [0, 0, 0], d = [0, 0, 0], nag = ic.nagib || 0; if (!P || !C) return null;
    for (const L of ic.map.values()) for (let i = 0; i < L.length; i += 9) { sx.push(L[i + 4]); sy.push(L[i + 5]); } if (!sx.length) return null;
    let H = 0, dno = 1e9, R = 0, nl = 0, nd = 0, foot = 1e9;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i), r = C.getX(i), g = C.getY(i), q = C.getZ(i); H = Math.max(H, y); dno = Math.min(dno, y); R = Math.max(R, Math.hypot(P.getX(i) - nag, P.getZ(i)));
      if (g > r && !(belo && q > r && q > g * 0.8)) { l[0] += r; l[1] += g; l[2] += q; nl++; foot = Math.min(foot, y); } else { d[0] += r; d[1] += g; d[2] += q; nd++; }
    }
    if (H <= 0) return null; if (!nl) foot = 0.2 * H; foot = Math.max(0, foot);
    const my = sredina(sy); return { sig: 'f' + (ic.base.index ? ic.base.index.count : P.count) / 3 + 'v' + P.count, H, visina: H - dno, R, asp: sredina(sx) / my, h: H * my, foot, delez: nl / P.count,
      list: nl ? l.map(q => q / nl) : d.map(q => q / nd), lub: nl && nd ? [belo ? Math.max(d[0], d[1]) : d[0], d[1], d[2]].map(q => q / nd) : [0.3, 0.24, 0.18] };
  }
  // (število oglišč se med brskalniki loči za kako oglišče: združena so po zaokroženih legah, te pa po Math.sin; zato šteje tudi zapis z istimi trikotniki in do 3 % drugačnim številom oglišč)
  function zapis(o, sig) {
    if (sig in o) return sig; const [f, v] = sig.split('v'), d = Math.max(2, v * 0.03); let b = null, n = d;
    for (const k in o) { const q = k.split('v'); if (q[0] === f && Math.abs(q[1] - v) <= n) { b = k; n = Math.abs(q[1] - v); } } return b;
  }
  function vrsta(id, m) {
    const p = D.proge[id] || {}, a = m.R * m.asp / m.H; const kp = zapis(p, m.sig), ks = kp ? null : zapis(D.skupno, m.sig); let v = kp ? p[kp] : ks ? D.skupno[ks] : null; if (Array.isArray(v)) v = (v[0] === 'a' ? a : m.h) < v[1] ? v[2] : v[3];
    return v && v in LK.VRSTE ? v : null;
  }

  /* ---------------- 3. zamenjava ob gradnji ---------------- */
  // IChunks.addTo vpraša ob vsaki skupini rastlin: null = stara oblika, sicer { geo, mat } za ploskve daljave in dodaj(mreža kosa, cx, cz)
  /* jesen (js/render.js, seasonWorld): vsaka listopadna vrsta v svoji barvi [odtenek, nasičenost, svetlost], drevesa iste vrste se malo razlikujejo;
     iglavci (razen macesna), palme, oljke in druge zimzelene rastline ostanejo zelene */
  const JESEN = { breza: [0.13, 0.85, 1.35], topol: [0.135, 0.8, 1.3], macesen: [0.112, 0.8, 1.2], bukev: [0.072, 0.78, 1.1], hrast: [0.085, 0.58, 0.95], listavec: [0.085, 0.82, 1.15], grm: [0.1, 0.62, 1.05], trst: [0.115, 0.5, 1.4] };
  const jesen = (v, kaj) => (src, dst) => {   // kaj: 0 mreža za blizu (listi z odstopanji, lubje ostane), 2 barve posameznih dreves
    const J = JESEN[v]; dst.set(src); if (!J) return; const q = new THREE.Color(), b = {};
    for (let i = 0; i < src.length; i += 3) {
      const u = API.crH(i, 3, 5), w = API.crH(i, 7, 5);
      if (kaj === 2) { const t = u * 1.3 - 0.65, k = 0.9 + w * 0.2; dst[i] = src[i] * k * (1 + t * 0.16); dst[i + 1] = src[i + 1] * k * (1 - t * 0.3); dst[i + 2] = src[i + 2] * k; continue; }
      if (src[i + 1] <= src[i]) continue; q.setRGB(src[i], src[i + 1], src[i + 2]).getHSL(b); if (u < 0.12) { q.setHSL(b.h * 0.8, b.s, b.l); } else q.setHSL(J[0] + (w - 0.5) * 0.035, J[1], Math.min(0.62, b.l * J[2]));
      dst[i] = q.r; dst[i + 1] = q.g; dst[i + 2] = q.b;
    }
  };
  /* Letni časi po vrstah (render.js, seasonWorld): splošna pot barva vsako barvo posebej (oglišča, drevesa, snov), kar je na listju s sliko rožnato ali slamnato. Tu so jesen in zima
     nastavljene na mreži za blizu, slika za daljavo pa je z njimi narisana znova: deblo je na obeh enako. Listavci in macesen so pozimi goli z malo snega, iglavci zeleni s snegom na
     vejah, toploljubne vrste le rahlo pobeljene; trst je slamnat. */
  const GOLE = { breza: 1, topol: 1, macesen: 1, bukev: 1, hrast: 1, listavec: 1, grm: 1 }, SNEZI = { smreka: 0.95, jelka: 0.95, smrecica: 0.95, bor: 0.85, cemprin: 0.9, rusevje: 0.9, cedra: 0.85, cipresa: 0.55, araukarija: 0.6 }, SNEG = [0.7, 0.73, 0.76];
  const sv = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
  function srednja(V) { const c = [0, 0, 0]; let n = 0; for (const q of V.kosi) if (q.poletje) { for (let i = 0; i < q.poletje.length; i += 3) for (let f = 0; f < 3; f++) c[f] += q.poletje[i + f]; n += q.poletje.length / 3; } return n ? c.map(x => x / n) : [1, 1, 1]; }
  function zima(V, src, dst) {   // barve mreže pozimi: barva vrste (povprečje dreves) je že v njih, drevesa se ločijo samo še po svetlosti
    const l = V.g.m.list, t0 = V.matN.color, t1 = sv(t0.r, t0.g, t0.b), k = V.srednja, u = V.g.u, n = V.g.n, gol = GOLE[V.v], kol = gol ? 0 : SNEZI[V.v] || 0.3, L = V.v === 'trst' ? [0.6, 0.52, 0.36] : l.map((q, f) => q * k[f]), e = sv(...L), I = L.map(q => (e + (q - e) * 0.8) * 0.92);
    for (let i = 0, j = 0; i < src.length; i += 3, j++) {
      const a = src[i] / l[0], b = src[i + 1] / l[1], c = src[i + 2] / l[2], s = (a + b + c) / 3;
      const deb = LUBJE(u, j); if (deb || Math.max(a, b, c) - Math.min(a, b, c) > 0.06 * s) { const K = deb && V.deblo.value.w ? [V.lub0, V.lub0, V.lub0] : k, r = src[i] * K[0], g = src[i + 1] * K[1], m = src[i + 2] * K[2], w = sv(r, g, m); dst[i] = (r + w * 1.08) / 2; dst[i + 1] = (g + w) / 2; dst[i + 2] = (m + w * 0.92) / 2; continue; }   // (lubje, brez snega)
      if (gol) { const w = 0.42 * (0.55 + 0.45 * Math.min(1.1, s)); dst[i] = w; dst[i + 1] = w; dst[i + 2] = w; continue; }
      const t = Math.min(1, Math.max(0, n[i + 1] * 1.3 + 0.15)) * Math.min(1, Math.max(0, (s - 0.45) * 2)) * kol * (0.35 + 0.65 * API.crH(j >> 2, 11, V.g.p.length));
      for (let f = 0; f < 3; f++) dst[i + f] = (I[f] + (SNEG[f] - I[f]) * t) * (s + (1 - s) * 0.5 * t);
    }
    // (odtenek stare snovi, npr. rdečkast v Spaju, je mišljen za zelene krošnje: sive vejice in sneg bi bili rožnati)
    for (let i = 0; i < dst.length; i += 3) { dst[i] *= t1 / t0.r; dst[i + 1] *= t1 / t0.g; dst[i + 2] *= t1 / t0.b; }
  }
  function zimskaPlosca(V) {   // goli krošnji brez neprosojne sredice (polni del celice »plasc«, liki.js: gosto)
    const I = V.g.i, u = V.g.u, o = []; const g = (k) => u[k * 2] > 0.75 && u[k * 2 + 1] > 0.75 && u[k * 2 + 1] < 0.86;
    for (let t = 0; t < I.length; t += 3) if (!(g(I[t]) && g(I[t + 1]) && g(I[t + 2]))) o.push(I[t], I[t + 1], I[t + 2]); return o;
  }
  function slikaCasa(V, c, i, dod) {   // slika za daljavo iz pobarvane mreže; osnova = barva ploskve, slika je razmerje do nje
    const l = V.g.m.list, B = [0, 0, 0], M = [0, 0, 0]; for (let k = 0; k < c.length; k++) { B[k % 3] += c[k] * 3 / c.length; M[k % 3] = Math.max(M[k % 3], c[k]); }
    const list = l.map((q, f) => Math.max(B[f], M[f] / 2.1)); return { list, q: LK.slike({ ...V.g, c, i, ...dod, m: { ...V.g.m, list } }, 128, 128) };
  }
  function naPlosco(V, list, q) {
    nastavi(V.tex, q); V.mere.value.x = q.R; V.mere.value.y = q.H; const u = V.geo.attributes.uv, c = V.geo.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, list[0], list[1], list[2]); c.needsUpdate = true;
    const O = q.obris, vmes = (a, t) => { const k = Math.min(OBR.length - 2, Math.floor(t)), f = t - k; return a[k] * (1 - f) + a[k + 1] * f; };
    (V.nagib ? OBR_NAGIB.map(t => vmes(O.y, t * (OBR.length - 1))) : O.y).forEach((y, i) => { const w = (V.nagib ? vmes(O.x, OBR_NAGIB[i] * (OBR.length - 1)) : O.x[i]) / 2; u.setXY(i * 2, 0.5 - w, y); u.setXY(i * 2 + 1, 0.5 + w, y); }); u.needsUpdate = true;
  }
  const ENA = new THREE.Vector4(1, 1, 1, 1);
  function letniCas(cas) {
    if (!S || (S.cas || 'summer') === cas) return; S.cas = cas;
    for (const V of S.ics) {
      if (!V.im || ZASNEZENE[V.v]) continue; const vrsta = V.v, N = V.near.attributes.color, c = cas === 'autumn' && !JESEN[vrsta] ? 'summer' : cas; if ((V.cas || 'summer') === c) continue; V.cas = c;
      if (!V.poletje) { V.poletje = { c: N.array.slice(), i: V.near.index, q: V.slika }; for (const k of V.kosi) k.poletje = k.im.instanceColor ? k.im.instanceColor.array.slice() : null; V.srednja = srednja(V); V.casi = { summer: { list: V.g.m.list, q: V.slika } }; }
      const P = V.poletje, gol = c === 'winter' && GOLE[vrsta], siva = c === 'winter' && !gol, m = V.srednja, e = sv(...m);
      if (c === 'autumn') jesen(vrsta, 0)(P.c, N.array); else if (c === 'winter') zima(V, P.c, N.array); else N.array.set(P.c); N.needsUpdate = true;
      const i = gol ? V.goliI || (V.goliI = zimskaPlosca(V)) : V.g.i; V.zad.value = gol ? 0 : 1; if (V.deblo.value.w) V.deblo.value.copy(c === 'winter' ? ENA : V.deblo0); V.near.setIndex(gol ? V.goliR || (V.goliR = zunajNaprej(V.g.p, i, V.g.o)) : P.i);
      const K = V.near.attributes.kot, o = gol ? V.goliO || (V.goliO = V.g.o.map(q => q * 1.4)) : V.g.o; if (K && K.array !== o) V.near.setAttribute('kot', new THREE.BufferAttribute(o, 3));   // (gole vejice so redkejše in segajo druga v drugo: sicer so v daljavi okrogle lise)
      const t = atlas(S.tier, siva, gol); V.matN.map = t;
      for (const k of V.kosi) { if (!k.poletje) continue; const a = k.im.instanceColor, s = k.poletje, d = a.array; if (c === 'autumn') jesen(vrsta, 2)(s, d); else if (c === 'winter') for (let j = 0; j < s.length; j += 3) d[j] = d[j + 1] = d[j + 2] = Math.min(1.3, Math.max(0.75, sv(s[j], s[j + 1], s[j + 2]) / e)); else d.set(s); a.needsUpdate = true; }
      const D = V.casi[c] || (V.casi[c] = slikaCasa(V, c === 'winter' ? N.array.slice() : zaDaljavo(V, N.array), i, { siv: siva, goli: gol, o })); naPlosco(V, D.list, D.q);
    }
  }
  // zelo temne krošnje (bori, veliki grmi): list iz ploskev senči sam sebe bolj kot nekdanja gladka krogla, zato bi bile skoraj črne; svetle ostanejo, kot so
  function osvetli(C, l) { for (let i = 0; i < C.length; i += 3) { const f = Math.min(2.4, Math.pow(Math.max(1, 0.27 / Math.max(0.01, C[i] * l[0], C[i + 1] * l[1], C[i + 2] * l[2])), 0.85)); C[i] *= f; C[i + 1] *= f; C[i + 2] *= f; } }
  // barva listja v soncu: nekdanje krogle so bile živo zelene (rdeče manj kot pol zelene), kar je na listih kričeče. Rdeča gre proti dvema tretjinama zelene, svetla zelena je omejena (tudi palme);
  // temne, modrikaste (smreke), sive, rjave in rdeče krošnje ostanejo, kot so
  function umiri(C, l) {
    const od = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    for (let i = 0; i < C.length; i += 3) {
      const r = C[i] * l[0], g = C[i + 1] * l[1], b = C[i + 2] * l[2]; if (!(r > 0 && b > 0 && g > r && g > b)) continue;
      const w = od(r / g, 0.66, 0.48) * od(b / g, 0.7, 0.5) * od(g, 0.14, 0.24), G = g > 0.3 ? 0.276 + (g - 0.3) * 0.4 : g * 0.92; if (!w) continue;
      C[i] *= 1 + w * (Math.max(r, 0.66 * G) / r - 1); C[i + 1] *= 1 + w * (G / g - 1); C[i + 2] *= 1 + w * (Math.max(b * G / g, 0.33 * G) / b - 1);
    }
  }
  // debla: barva je lubje stare oblike v svetlosti starih dreves. Odtenek dreves in snovi velja za listje (blizu ga senčilnik na lubju izpusti, na sliki za daljavo ga lubje izravna);
  // vrste z zelenimi stebli (bambus) ostanejo, kot so
  const LUBJE = (u, j) => Math.floor(u[j * 2] * 4) === 2 && Math.floor(u[j * 2 + 1] * 4) === 2;
  function debla(V) {
    const b = V.g.m.lub, t = V.matN.color, e = sv(t.r, t.g, t.b); V.lub0 = V.nd ? V.sv0 / V.nd : 1; V.odt = [1, 1, 1]; if (b[1] > b[0] || !(e > 0)) return;
    const c = [0, 0, 0]; let n = 0; for (const q of V.kosi) if (q.im.instanceColor) { const a = q.im.instanceColor.array; for (let i = 0; i < a.length; i++) c[i % 3] += a[i]; n += a.length / 3; } const M = n ? c.map(x => x / n) : [1, 1, 1], T = [t.r, t.g, t.b], k = V.lub0 / sv(...M);
    V.deblo.value.set(k * e / t.r, k * e / t.g, k * e / t.b, 1); V.deblo0 = V.deblo.value.clone(); V.odt = M.map((x, f) => V.lub0 * e / (Math.max(0.02, x) * T[f]));
  }
  const zaDaljavo = (V, c) => { const o = c.slice(), u = V.g.u; for (let j = 0; j * 3 < o.length; j++) if (LUBJE(u, j)) for (let f = 0; f < 3; f++) o[j * 3 + f] *= V.odt[f]; return o; };
  const sivina = c => (c[0] + c[1] + c[2]) / 3;
  const ZASNEZENE = { zasnezena: 1, zasnezenbor: 1, tykky: 1 };   // sneg in iglice pobarva js/world-vrste-liki.js, barva lista je le skupno merilo slike za daljavo
  const PERNATE = { palma: 1, datlja: 1, pahljaca: 1, praprot: 1, banana: 1, agava: 1, aloja: 1 };   // (listi v zvezdi: obris po višinah bi bil packa, zato meče senco stara oblika)
  function za(ic) {
    const T = API.T, def = T && T.def; if (brez() || !def || !World.rastje || !World.rastje.nova(def) || ic.constructor !== API.IChunks || ic.mat.map || ic.mat.transparent || !ic.mat.color) return null;
    let m = mere(ic); const v = m && (ic.vrsta || vrsta(def.id, m)); if (m && !ic.vrsta) popis.push({ znak: m.sig, vrsta: v, h: m.h, a: m.R * m.asp / m.H, H: m.H, R: m.R, foot: m.foot, delez: m.delez, list: m.list }); if (!v) return null; if (v === 'breza') m = mere(ic, true);
    if (v === 'macesen') { m.R = Math.max(m.R, 0.17 * m.H / m.asp); const e = sivina(m.list); m.list = m.list.map(q => (q + (e - q) * 0.3) * 0.8); }   // (stari macesni so vitki koli: krošnja vsaj tretjina višine; polna krošnja v njihovi barvi bi bila kričeča)
    if (ZASNEZENE[v]) { m.list = [0.5, 0.56, 0.55]; m.lub = [0.31, 0.25, 0.2]; }
    if (!S) S = { ics: [], bliz: { value: new THREE.Vector4(0, 0, 0, 0) }, wind: { value: 0 }, tier: API.LOD.tier, R: 0, px: 1e9, pz: 1e9 };
    return ownRnd(() => {
      const l = m.list, F = Float32Array, no = [0, 0.5, 0.86], R = m.R * m.asp, g = LK.lik(v, { H: m.H, R, foot: m.foot, list: l, lub: m.lub, seme: 1 + S.ics.length, asp: m.asp, redko: S.tier === 0 }); g.siv = ZASNEZENE[v];
      const O = ic.nagib ? OBR_NAGIB : OBR, V = { v, g, H: m.H, R: m.R, foot: m.foot, nagib: ic.nagib || 0, kosi: [], n: 0, im: null, zad: { value: 1 }, deblo: { value: new THREE.Vector4(1, 1, 1, 0) }, sv0: 0, nd: 0, mere: { value: new THREE.Vector4(R, m.H, m.asp, 2 * m.R) } };
      // (ploskev slike ima pravo višino in širino: po meri mreže štejejo drevesa zvok gozda in živali, World.woods, ter sončni žarki, sunWood; riše jo senčilnik po uv; bližnja kopija se ne šteje še enkrat)
      V.near = geo(V.nagib ? zamakni(g.p, m, V.nagib) : g.p, g.n, g.c, g.u, zunajNaprej(g.p, g.i, g.o), g.o); V.near.boundingBox = new THREE.Box3(); V.geo = geo(new F(O.flatMap(y => [-m.R, m.H * y, 0, m.R, m.H * y, 0])), new F(O.flatMap(() => [...no, ...no])), new F(O.flatMap(() => [...l, ...l])), new F(O.flatMap(y => [0, y, 1, y])), new Uint16Array(O.slice(1).flatMap((_, q) => [0, 1, 3, 0, 3, 2].map(k => k + q * 2))));
      V.near.attributes.color.noSeason = V.geo.attributes.color.noSeason = true; V.geo.attributes.position.visina = m.visina; /* višina stare oblike z delom pod zemljo: js/world-zivali.js šteje ista drevesa kot prej */ V.tex = prazna();   // (letni časi: letniCas zgoraj)
      V.mat = snov(ic, V, V.nagib ? (sh) => { dalec(sh); zamikSlike(sh, V); } : dalec, 'vrDalec', V.tex, LK.OJACENJE_DALEC * LUC, THREE.FrontSide); V.matN = snov(ic, V, blizu, 'vrBlizu', atlas(S.tier, ZASNEZENE[v]), LK.OJACENJE * LUC, g.dvo ? THREE.DoubleSide : THREE.FrontSide); V.mat.userData.vrste = V.matN.userData.vrste = true;
      V.dodaj = (im, cx, cz) => { let r = 0; const A = im.instanceMatrix.array; for (let j = 12; j < A.length; j += 16) r = Math.max(r, Math.hypot(A[j], A[j + 2])); if (im.instanceColor) { const C = im.instanceColor.array; for (let i = 0; i < C.length; i += 3) V.sv0 += sv(C[i], C[i + 1], C[i + 2]); V.nd += C.length / 3; osvetli(C, l); if (!ZASNEZENE[v]) umiri(C, l); if (ZASNEZENE[v]) for (let i = 0; i < C.length; i += 3) { const e = (C[i] + C[i + 1] + C[i + 2]) / 3; for (let f = 0; f < 3; f++) C[i + f] = e + (C[i + f] - e) * 0.15; } im.instanceColor.noSeason = true; } V.kosi.push({ im, cx, cz, r }); };
      const pike = S.tier > 0; V.matS = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); V.matS.onBeforeCompile = (sh) => { sh.uniforms.uMere = V.mere; senca(sh, pike); zamik(sh, V, 'dot( vry, vrK )'); }; V.matS.customProgramCacheKey = () => (pike ? 'vrSencaPike' : 'vrSenca') + (V.nagib ? 'Zamik' : '');
      const nS = LK.visin(g.m), iS = [], polje = (n) => new THREE.BufferAttribute(new F(nS * 2 * n), n); for (let q = 0; q + 1 < nS; q++) iS.push(q * 2, q * 2 + 1, q * 2 + 3, q * 2, q * 2 + 3, q * 2 + 2); V.sA = { position: polje(3), vrx: polje(4), vry: polje(4) }; for (let q = 0; q < nS * 2; q++) V.sA.position.array[q * 3] = q % 2 * 2 - 1; const iA = new THREE.BufferAttribute(new Uint16Array(iS), 1);   // (rob silhuete napolni drevesa(), ko so slike narejene)
      V.senca = (sm) => { if (PERNATE[v]) return; const G = sm.geometry; if (!G.boundingBox) G.computeBoundingBox(); for (const n in V.sA) G.setAttribute(n, V.sA[n]); G.setIndex(iA); sm.customDepthMaterial = V.matS; };   // (js/world.js, IChunks.addTo: mreža, ki se riše samo v senco; mere za štetje dreves ostanejo stare)
      S.ics.push(V); return V;
    });
  }
  /* zelene krogle, ki jih graditelji zlagajo naravnost v mrežo tal (ico v Chunks): grm iz listja na istem mestu, iste velikosti in barve. Nizke blazine gredo
     k podrasti (js/world-podrast.js), višje so rastline kot druge: blizu oblika, daleč slika. Rjavkasto zelene so suhe grmovnice (makija). */
  function krogla(x, y, z, r, sy, c) {
    const d = API.T && API.T.def; if (brez() || !d || r < 0.25 || r > 4.5 || c[1] < c[0] * 1.04 || c[1] < c[2] * 1.15 || !World.rastje || !World.rastje.nova(d)) return false;
    const h = 1.5 * r * sy; y -= 0.5 * r * sy; if (h < 0.85 && VRSTE_DATA.lastnaPodrast[d.id]) return false; if (h < 0.85 && World.podrast && World.podrast.sop(1, x, y, z, r, h, c, API.crH(x, z, 5) * 6.283)) return true;
    Z[c[0] > c[1] * 0.82 ? 'makija' : 'grm'].push(x, y, z, r, h, c[0], c[1], c[2]); return true;
  }
  // posamezna rastlina vrste v, ki jo je graditelj doslej zložil naravnost v mrežo tal (mlada drevesa in drevesne praproti: js/world-gore.js); false = stara oblika
  function posadi(v, x, y, z, r, h, c) {
    const d = API.T && API.T.def; if (brez() || !d || !World.rastje || !World.rastje.nova(d)) return false;
    (Z[v] = Z[v] || []).push(x, y, z, r, h, c[0], c[1], c[2]); return true;
  }
  function stozec(x, y, z, r, h, n, c, a) {   // nizek zelen ali slamnat stožec: pet stranic = šop trave, šest ali sedem = blazina (drugo, npr. senčniki in špice streh, ostane)
    if (IZKLOP || !World.podrast || r < 0.2 || r > 1.4 || h < 0.15 || h > 1.9 || c[1] < c[0] * 0.82 || c[1] > c[0] * 2.4 || c[1] < c[2] * 1.25 || (n > 5 && h > r * 1.5)) return false;   // (vitek šesterokoten stožec je mlada smreka)
    return World.podrast.sop(n > 5 ? 1 : 0, x, y, z, r, h, c, a || 0);
  }
  function grmi(o) {
    Object.keys(Z).forEach((v) => { const L = Z[v];
      if (!L.length) return; const c = [0, 0, 0], g = new API.GB(); for (let i = 0; i < L.length; i++) if (i % 8 > 4) c[i % 8 - 5] += L[i] * 8 / L.length;
      API.ico(g, 0, 0.5, 0, 1, 0.5, c, () => 0.5, 0); const ic = new API.IChunks(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), 256); ic.vrsta = v;
      for (let i = 0; i < L.length; i += 8) ic.add(L[i], L[i + 1], L[i + 2], API.crH(L[i], L[i + 2], 5) * 6.283, L[i + 3], L[i + 4], c.map((q, e) => L[i + 5 + e] / q * (v === 'grm' || v === 'makija' ? 0.78 : 1)), true);   // (nizek grm senči sam sebe manj kot krošnja: LUC je zanj premočen)
      ic.addTo(o.root, true);
    }); Z = { grm: [], makija: [] };
  }
  function* finish(o) { ownRnd(() => grmi(o)); yield* drevesa(o); if (World.podrast) yield* World.podrast.finish(o); }
  function* drevesa(o) {   // slike za daljavo (ena vrsta na korak, da nalaganje ne zastane) in mreže za blizu
    const st = S; if (!st) return; const K = NAJVEC[st.tier], grp = ownRnd(() => new THREE.Group()); grp.name = 'vrste'; grp.matrixAutoUpdate = false;
    for (const V of st.ics) {
      if (!V.kosi.length) continue; debla(V); const q = V.slika = LK.slike({ ...V.g, c: zaDaljavo(V, V.g.c) }, 128, 128); (o.ownTex = o.ownTex || []).push(V.tex); naPlosco(V, V.g.m.list, q); q.sen.forEach((z, k) => { for (let i = 0; i < z.x.length; i++) { V.sA.vrx.array[i * 4 + k] = z.x[i]; V.sA.vry.array[i * 4 + k] = z.y[i >> 1]; } }); V.sA.vrx.needsUpdate = V.sA.vry.needsUpdate = true;   // (ownTex: js/render.js jo sprosti ob menjavi proge)
      const im = V.im = ownRnd(() => new THREE.InstancedMesh(V.near, V.matN, K)); im.name = 'vrsta-' + V.v; im.renderOrder = -0.5;   /* pred terenom in cesto: zakritega za krošnjo ni treba senčiti */ im.count = 0; im.visible = false; im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K * 3).fill(1), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage); im.instanceColor.noSeason = true; grp.add(im); yield;
    }
    o.root.add(grp); const prev = o.dyn.afterCam; o.dyn.afterCam = (cam, target) => { if (prev) prev(cam, target); posodobi(st, o, cam); };
  }

  /* ---------------- 4. vsako sličico: najbližja vidna drevesa v mreže za blizu, od spredaj nazaj ---------------- */
  function posodobi(st, o, cam) {
    const p = cam.position, R0 = DOMET[st.tier], K = NAJVEC[st.tier], RR = R0 * R0; let n = 0; st.wind.value = o.dyn.wind ? o.dyn.wind.value : 0;
    cam.updateMatrixWorld(); VID.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(VID); zac.fill(0);
    for (let k = 0; k < st.ics.length; k++) {
      const V = st.ics[k]; if (!V.im) continue;
      for (let u = 0; u < V.kosi.length; u++) {
        const q = V.kosi[u], ax = q.cx - p.x, az = q.cz - p.z, rr = q.r + R0; if (ax * ax + az * az > rr * rr) continue; const A = q.im.instanceMatrix.array, e = q.im.count * 16;
        for (let j = 0; j < e; j += 16) {
          const dx = A[j + 12] + ax, dy = A[j + 13] - p.y, dz = A[j + 14] + az, dd = dx * dx + dy * dy + dz * dz; if (dd >= RR || n >= VEC) continue;
          const hh = V.H * A[j + 5], rx = V.R * SV(A[j] * A[j] + A[j + 2] * A[j + 2]); SF.center.set(dx + p.x, dy + p.y + hh * 0.5, dz + p.z); SF.radius = SV(hh * hh * 0.3 + rx * rx * 1.5); if (!FR.intersectsSphere(SF)) continue;
          cd[n] = SV(dd); cv[n] = k; cq[n] = u; ci[n] = j; zac[(cd[n] / KOS | 0) + 1]++; n++;
        }
      }
    }
    let c = 0, Rk = R0; for (let b = 0; b * KOS < R0; b++) { if (c + zac[b + 1] > K) { Rk = Math.max(b * KOS, 10); break; } c += zac[b + 1]; }   // (pregosto: krajši domet, da ni skokov)
    st.R = Math.abs(p.x - st.px) + Math.abs(p.z - st.pz) > 30 || Rk < st.R ? Rk : Math.min(Rk, st.R + 0.4); st.px = p.x; st.pz = p.z;
    for (let b = 1; b < zac.length; b++) zac[b] += zac[b - 1]; for (let i = 0; i < n; i++) red[zac[cd[i] / KOS | 0]++] = i; for (const V of st.ics) V.n = 0;
    for (let u = 0; u < n; u++) {
      const i = red[u], V = st.ics[cv[i]]; if (cd[i] >= st.R || V.n >= K) continue; const q = V.kosi[cq[i]], A = q.im.instanceMatrix.array, B = V.im.instanceMatrix.array, a = q.im.instanceColor, j = ci[i], w = V.n * 16;
      for (let e = 0; e < 16; e++) B[w + e] = A[j + e]; B[w + 12] += q.cx; B[w + 14] += q.cz; if (a) { const E = V.im.instanceColor.array, f = V.n * 3, t = j / 16 * 3; E[f] = a.array[t]; E[f + 1] = a.array[t + 1]; E[f + 2] = a.array[t + 2]; } V.n++;
    }
    for (const V of st.ics) if (V.im) { const m = V.im; m.count = V.n; m.visible = V.n > 0; if (V.n) { m.instanceMatrix.updateRange.count = V.n * 16; m.instanceMatrix.needsUpdate = true; m.instanceColor.updateRange.count = V.n * 3; m.instanceColor.needsUpdate = true; } }
    st.bliz.value.set(p.x, p.y, p.z, st.R);
  }

  World.vrste = { popis: () => popis, za, krogla, posadi, stozec, finish, atlas, geo, lahkaSenca, get IZKLOP() { return brez(); }, IZKLOP_URL: IZKLOP, DOMET, NAJVEC, letniCas, stanje: () => S };
})();
