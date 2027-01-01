/* The rain on the real tracks, from the camera behind the car (graphics only: the driving, the grip in the rain and Car.wx do not
   change, docs/dez-sneg.md). render.js already darkens the wet road (applyRoad), mirrors the cars' lights in it (Streaks), throws the
   spray off the wheels and greys the theme (applyTheme); this file adds, on the tracks of LOOK only, what each place's rain looks like:
   - the wet road mirrors the overcast sky: a sheen that grows towards a glancing view (water's Fresnel term, n = 1.33), patchy where
     the film of water is thicker (no extra draw call: the road's own materials, as world.js's cloud shadows);
   - the light of a rain cloud: the sun's direct share much lower (no hard shadows under a nimbostratus), the sky's share a little higher;
   - each place's own cloud and haze: its colour and how near it closes in (the fog's distances), the Ligurian Sea grey-green in a
     libeccio (Livorno).
   The places (only from sources; no data of their own here):
     nring    the Eifel: rain from Atlantic fronts under a low, even grey deck (the Nordschleife's changeable 'Eifel weather')
     spa      the Ardennes by the Hautes Fagnes, the wettest corner of Belgium: low cloud and drizzle in the forest
     livorno  a libeccio, the south-west wind off the sea: dark squalls, a slate-grey, choppy sea along the coast road
     pikes    a summer thunderstorm on the mountain (cumulonimbus by the afternoon): the dark base of the cloud, less light from the whole sky
     tianmen  the mountain in its cloud (Zhangjiajie's humid subtropical rain): a pale, close fog round the cliffs
     rastro   the 'cerração' of the Serra Geral: the orographic fog that closes the road on the escarpment, pale and close
     montreal a June thunderstorm shower (June is Quebec's third stormiest month): the dark base of the cloud, the river greyed
     rbring   a summer thunderstorm over the Murtal (Styria has Austria's most lightning, June to August): the dark cloud, less light
     chapman  a winter cold front off the Atlantic (heavy rain and wind; in the heaviest the road is closed): low cloud on the
              mountain, the sea a dark slate grey
     balea    the road above 2,000 m in its cloud (the Făgăraș weather that changes fast, the fog that closes the road): pale, close
     katu     a shower over the sheltered Chulyshman valley (the Altai's sharply continental summer): an even grey sky; the gravel
              (the road's own picture) only a little glossy, a rough surface holds no film of water
     caracoles a frontal system on the cordillera (rain, wind and snow, short and intense): cold, blue-grey cloud low in the
              valley, the Laguna del Inca dark under it
     isuna    the monsoon in the Paro Chhu's valley (late June to September: cloud sitting on the mountainsides, fog): pale, close
     ghoufi   a short shower over the semi-arid Aurès (little rain, hot dry summers): a warm grey haze that stays far, the sun dimmed
              rather than gone; the dusty road only a little glossy
     santoantao the north-east trade wind's cloud on the Delgadim ridge (the island's rain falls mostly above 600 m, fog nets work
              there): the ridge in its cloud, pale and close; the basalt setts glossy between their joints
     ujarras  an afternoon downpour of the Orosi valley's long rainy season (May to November, heavy showers, mist): the dark base
              of the cloud over the green valley, less light from the whole sky
     killar   rain in the Pangi valley, a cold, dry zone the monsoon hardly reaches: an even, cool grey cloud in the Chenab's gorge;
              the gravel only a little glossy
     canaries a shower of Saint Lucia's wet season (June to November: heavy showers and thunderstorms; the west coast, in the trade
              wind's lee, drier than the east): grey cloud over the forested ridge, the Caribbean slate grey-green below
     koror    a heavy tropical shower over the lagoon (Palau's wet months, May to October: short heavy showers, the longer rain then
              too): a low, dark cloud, less light from the whole sky, the lagoon slate green-grey
     savusavu a brief, heavy afternoon shower of Fiji's wet season (November to April, the South Pacific Convergence Zone): dark grey
              cloud over the coast road and the ridge, the bay grey under it
     sacalobra an autumn depression on the Tramuntana (it reaches the north and the north-west first; the mountains wring out short,
              local bursts): a grey cloud on the limestone walls, the hairpins glossy
     cusco    an afternoon storm of the Andes' rainy season (November to March, January and February the wettest; lightning, hail):
              a cool grey cloud low over the valley and the hills, less light from the whole sky
     isalo    a late-afternoon thunderstorm of the Isalo's rains (December to March, January the peak): a warm grey haze over the red
              sandstone and the grass, the sun dimmed
     ngorongoro a shower of the long rains (March to May, April the wettest; rarely all day) on the crater's rim at Windy
              Gap (~2200 m, cold, foggy mornings): the rim in its cool grey cloud, the floor and the far rim gone in it; the setts
              glossy between their joints
    koli     rain on Koli's snow (the track is always in the snow): a thaw of the early winter, when the first snow of November
             melts again into late December, or of the spring, the snow deepest in mid-March: a cool grey cloud on the spruce
    medeu    a storm of late spring and summer in the Trans-Ili Alatau (May the wettest month; heavy rain, thunder and gusts in the
             mountains above Almaty): the dark base of the cloud on the spruce slopes, the peaks gone in it
    kanaba   a shower of the Kigezi highlands' rains (March to May, April the wettest, and September to December; short, heavy
             bursts between the sunny spells): the cloud low on the ridges and the terraces, the Virunga volcanoes gone in it
    ella     a shower of the inter-monsoon in the Uva hills (October and November the wettest, thunderstorms): a low, humid
             green-grey cloud in the gap below Ella Rock, the forest dark under it
    gudauri  a summer shower on the open slopes of the Greater Caucasus (June the wettest month; foggy mornings, showers later
             in the day): the road in a pale cloud, the valley of the White Aragvi gone in it
    portomoniz rain of an Atlantic front on Madeira's north coast (the rain falls in the cool months, November to January; the
             trade wind's cloud belt hangs above the slope): low grey cloud on the slope, the Atlantic slate grey below the town
    izoard   a late-afternoon storm over the Briançonnais, one of the sunniest corners of the Alps (summer's showers and storms
             are short): the dark base of the cloud over the larches and the scree, the sun dimmed
    tuzla    a lodos front over the hills above the Sea of Marmara (Istanbul's rain falls mostly from November to February, December
             and January the wettest; the warm, wet south-wester or the poyraz off the Black Sea bring it): a low grey cloud, the
             town on the coast and the far shore greyed, the sea slate grey
    sepang   a tropical downpour over the plain south of Kuala Lumpur (about 3,000 mm a year, a storm possible in any month, most in
             April and May and from October to December, on a hot afternoon or in the evening, out of clouds built up over the
             land): a dark grey-green cloud over the oil palms, the far stands half gone in it
     In winter's snow (render.js's snowy(): the season winter, a world without noSnow) none of this: the snow is no rain.
     (Medvode, pending, and Suzuka, a test track, are frozen: no entry.)
   Hooks (no change to render.js or the worlds' files): World.build (the patch, once per world), World.update (the race: its rain and
   water) and the scene's onBeforeRender / onAfterRender: the light, the haze and the sea set for this one picture only and put back
   right after it, so what render.js sets (the camera's fog distances, applyTheme, Pikes Peak's light by the altitude, a lightning
   flash) it always finds as it left it, never scaled twice. */
(function () {
  if (typeof World === 'undefined' || typeof THREE === 'undefined' || !World.build) return;

  // fog: the haze's colour in the rain (mixed in by fogK), near / far: the fog's distances (x), sun / hemi: the direct and the sky light (x),
  // sheen: how much the wet road mirrors, sea: the sea's colour in the rain (and how much)
  const LOOK = {
    nring:   { fog: 0x8a959c, fogK: 0.45, near: 0.9, far: 0.85, sun: 0.32, hemi: 1.12, sheen: 0.8 },
    spa:     { fog: 0x87929a, fogK: 0.5, near: 0.8, far: 0.72, sun: 0.3, hemi: 1.12, sheen: 0.8 },
    livorno: { fog: 0x7f8a92, fogK: 0.5, near: 0.95, far: 0.9, sun: 0.34, hemi: 1.1, sheen: 0.85, sea: [0x4c6266, 0.8] },
    pikes:   { fog: 0x7a838d, fogK: 0.5, near: 0.85, far: 0.8, sun: 0.38, hemi: 0.9, sheen: 0.8 },
    tianmen: { fog: 0xb3bcbf, fogK: 0.55, near: 0.6, far: 0.62, sun: 0.3, hemi: 1.15, sheen: 0.75 },
    rastro:  { fog: 0xaeb7b8, fogK: 0.55, near: 0.62, far: 0.62, sun: 0.3, hemi: 1.15, sheen: 0.75 },
    montreal: { fog: 0x7e888f, fogK: 0.5, near: 0.9, far: 0.82, sun: 0.34, hemi: 0.95, sheen: 0.85, sea: [0x5c6a64, 0.7] },
    rbring:  { fog: 0x78828b, fogK: 0.5, near: 0.85, far: 0.78, sun: 0.34, hemi: 0.9, sheen: 0.8 },
    chapman: { fog: 0x86919a, fogK: 0.5, near: 0.85, far: 0.78, sun: 0.3, hemi: 1.08, sheen: 0.8, sea: [0x435660, 0.75] },
    balea:   { fog: 0xaab4ba, fogK: 0.55, near: 0.62, far: 0.64, sun: 0.3, hemi: 1.12, sheen: 0.75, sea: [0x5a676d, 0.6] },
    katu:    { fog: 0x8c959a, fogK: 0.45, near: 0.9, far: 0.85, sun: 0.34, hemi: 1.1, sheen: 0.35 },
    caracoles: { fog: 0x98a2a9, fogK: 0.55, near: 0.72, far: 0.7, sun: 0.3, hemi: 1.1, sheen: 0.75, sea: [0x506461, 0.6] },
    isuna:   { fog: 0xa9b3b5, fogK: 0.55, near: 0.66, far: 0.66, sun: 0.3, hemi: 1.12, sheen: 0.75 },
    ghoufi:  { fog: 0xa59c90, fogK: 0.42, near: 0.92, far: 0.88, sun: 0.36, hemi: 1.0, sheen: 0.6 },
    santoantao: { fog: 0xb4bdbf, fogK: 0.58, near: 0.58, far: 0.6, sun: 0.3, hemi: 1.15, sheen: 0.6 },
    ujarras: { fog: 0x7f8b86, fogK: 0.52, near: 0.78, far: 0.74, sun: 0.28, hemi: 0.95, sheen: 0.85 },
    killar:  { fog: 0x969c9f, fogK: 0.45, near: 0.82, far: 0.8, sun: 0.34, hemi: 1.05, sheen: 0.35 },
    canaries: { fog: 0x84928c, fogK: 0.5, near: 0.88, far: 0.84, sun: 0.36, hemi: 1.0, sheen: 0.85, sea: [0x51666a, 0.65] },
    koror:   { fog: 0x76848a, fogK: 0.5, near: 0.8, far: 0.74, sun: 0.28, hemi: 0.92, sheen: 0.85, sea: [0x4f6a6c, 0.7] },
    savusavu: { fog: 0x7a868c, fogK: 0.5, near: 0.86, far: 0.8, sun: 0.3, hemi: 0.9, sheen: 0.85, sea: [0x55686a, 0.6] },
    sacalobra: { fog: 0x8f989d, fogK: 0.5, near: 0.8, far: 0.75, sun: 0.32, hemi: 1.05, sheen: 0.8 },
    cusco:   { fog: 0x868f99, fogK: 0.5, near: 0.88, far: 0.82, sun: 0.32, hemi: 0.92, sheen: 0.8 },
    isalo:   { fog: 0x8e8a86, fogK: 0.45, near: 0.9, far: 0.85, sun: 0.32, hemi: 0.95, sheen: 0.8 },
    ngorongoro: { fog: 0xa4acad, fogK: 0.55, near: 0.72, far: 0.7, sun: 0.3, hemi: 1.1, sheen: 0.65 },
    koli:    { fog: 0x8f9aa0, fogK: 0.5, near: 0.85, far: 0.8, sun: 0.32, hemi: 1.05, sheen: 0.8 },
    medeu:   { fog: 0x7f8992, fogK: 0.5, near: 0.82, far: 0.76, sun: 0.32, hemi: 0.95, sheen: 0.8 },
    kanaba:  { fog: 0x9ea7a8, fogK: 0.55, near: 0.7, far: 0.68, sun: 0.3, hemi: 1.1, sheen: 0.75 },
    ella:    { fog: 0x8d9a96, fogK: 0.52, near: 0.78, far: 0.74, sun: 0.28, hemi: 0.95, sheen: 0.85 },
    gudauri: { fog: 0xa5afb5, fogK: 0.55, near: 0.66, far: 0.66, sun: 0.3, hemi: 1.12, sheen: 0.75 },
    portomoniz: { fog: 0x87939a, fogK: 0.5, near: 0.85, far: 0.8, sun: 0.32, hemi: 1.05, sheen: 0.8, sea: [0x4a5c64, 0.75] },
    izoard:  { fog: 0x8a939b, fogK: 0.5, near: 0.86, far: 0.8, sun: 0.34, hemi: 0.95, sheen: 0.8 },
    tuzla:   { fog: 0x86909a, fogK: 0.5, near: 0.88, far: 0.8, sun: 0.32, hemi: 1.05, sheen: 0.85, sea: [0x4e5f68, 0.7] },
    sepang:  { fog: 0x7b8788, fogK: 0.52, near: 0.8, far: 0.74, sun: 0.28, hemi: 0.93, sheen: 0.85 },
  };

  // the sheen: shared uniforms (the patched programs are the same on every rebuild)
  const U = { dzQ: { value: new THREE.Vector4() }, dzW: { value: 0 }, dzSky: { value: new THREE.Color(0.6, 0.63, 0.66) }, dzC: { value: new THREE.Vector3() },
    dzS: typeof Render !== 'undefined' && Render.ext && Render.ext.svet ? Render.ext.svet.uW : { value: 1 } };   // (dzS: how much lighter the sky in the puddles is, js/render-svetloba.js 5; 1 without it)
    // (dzC: the camera; three.js r128 gives a Lambert material no cameraPosition)
  /* the wet asphalt's look (docs/mokra-cesta.md, Matej's choice B, 5. 12.): only the picture, no mesh, no draw call, no vertex more.
     dzQ = (glare, puddles, drops, time):
       glare    the wet road bright towards the horizon (the low sky in the film of water, a broader lobe than the smooth water's Fresnel)
       puddles  standing water where the film is thickest: a darker bottom looking down into it, a mirror of the sky towards a glancing view
       drops    the rain's rings on the water, spreading and fading (near the camera only: far away they would only flicker) */
  const MOKRO = [0.6, 0.6, 0.8];
  const VS = '#include <common>\nvarying vec3 dzP;\nvarying vec3 dzU;';
  const VB = '#include <project_vertex>\n{ vec4 dzQ = vec4( transformed, 1.0 ); vec3 dzM = objectNormal;\n#ifdef USE_INSTANCING\ndzQ = instanceMatrix * dzQ; dzM = mat3( instanceMatrix ) * dzM;\n#endif\n' +
    'dzP = ( modelMatrix * dzQ ).xyz; dzM = mat3( modelMatrix ) * dzM; dzU = dot( dzM, dzM ) > 1e-8 ? normalize( dzM ) : vec3( 0.0, 1.0, 0.0 ); }';
  const FS = '#include <common>\nuniform float dzW;\nuniform vec4 dzQ;\nuniform vec3 dzSky;\nuniform float dzS;\nuniform vec3 dzC;\nvarying vec3 dzP;\nvarying vec3 dzU;\n' +
    'float dzH(vec2 i) { return fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453); }\n' +
    'float dzN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dzH(i), dzH(i + vec2(1.0, 0.0)), f.x), mix(dzH(i + vec2(0.0, 1.0)), dzH(i + 1.0), f.x), f.y); }\n' +
    // the puddles' own noise: whole numbers small enough to be exact in a phone's floats, so that lisa() below finds each puddle where it is drawn (the sine's last bits differ from one graphics chip to the next)
    'float dzJ(vec2 i) { i -= 169.0 * floor((i + 0.5) / 169.0); float p = (26.0 * i.x + 1.0) * i.x + i.y; p -= 169.0 * floor((p + 0.5) / 169.0); p = (26.0 * p + 1.0) * p + 57.0 * i.y; p -= 169.0 * floor((p + 0.5) / 169.0);\n' +
    '  p = (52.0 * p + 1.0) * p; return (p - 169.0 * floor((p + 0.5) / 169.0) + 0.5) / 169.0; }\n' +
    'float dzB(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dzJ(i), dzJ(i + vec2(1.0, 0.0)), f.x), mix(dzJ(i + vec2(0.0, 1.0)), dzJ(i + 1.0), f.x), f.y); }\n' +
    // a drop's ring: one drop at a time in each 0.6 m cell (three cells in four), at its own place and beat, the ring spreading to ~19 cm and fading (larger than a real drop's: seen from the camera behind the car)
    'float dzR(vec2 p, float t) { vec2 g = p * 1.6, i = floor(g), f = fract(g) - 0.5; float h = dzH(i + 3.1), a = fract(t * (0.9 + 0.5 * h) + h * 7.0);\n' +
    '  float d = length(f - (vec2(dzH(i + 17.0), dzH(i + 29.0)) - 0.5) * 0.36); return smoothstep(0.08, 0.0, abs(d - a * 0.3)) * (1.0 - a) * step(h, 0.75); }';
  const FB = 'if ( dzW > 0.0 ) {\n' +
    '  vec3 dzV = normalize( dzC - dzP ), dzM = normalize( dzU );\n' +
    '  float dzF = 0.02 + 0.98 * pow( 1.0 - clamp( abs( dot( dzV, dzM ) ), 0.0, 1.0 ), 5.0 );\n' +   // (Fresnel, Schlick: water, n = 1.33)
    '  float dzT = 0.65 * dzN( dzP.xz * 0.05 ) + 0.35 * dzN( dzP.xz * 0.23 + 11.0 );\n' +   // (where the film of water is thicker: still patches, a mirror; else the rough, wet stone)
    '  float dzK = smoothstep( 0.75, 0.95, dzM.y );\n' +   // (only what faces the sky holds a film of water: the road, not a kerb's side or a wall)
    '  float dzA = clamp( dzF * ( 0.7 + 0.35 * smoothstep( 0.45, 0.8, dzT ) ), 0.0, 0.85 );\n' +
    '  float dzL = 0.0;\n' +
    '  {\n' +
    '    float dzE = 1.0 - clamp( abs( dot( dzV, dzM ) ), 0.0, 1.0 ), dzG = 0.74 - 0.14 * dzQ.y;\n' +
    '    dzL = dzQ.y * smoothstep( dzG, dzG + 0.05, 0.6 * dzB( dzP.xz * 0.13 + 3.7 ) + 0.4 * dzB( dzP.xz * 0.41 + 7.1 ) );\n' +   // (the puddles: more and larger with dzQ.y)
    '    float dzO = dzQ.z * dzR( dzP.xz, dzQ.w ) * ( 1.0 - smoothstep( 16.0, 38.0, length( dzC - dzP ) ) );\n' +
    '    dzA = mix( dzA, max( dzA, ( 0.1 + 0.7 * pow( dzE, 1.5 ) ) * ( 0.75 + 0.5 * dzT ) ), dzQ.x );\n' +
    '    gl_FragColor.rgb *= 1.0 - 0.3 * dzW * dzK * dzL;\n' +
    '    dzA = clamp( mix( dzA, 0.3 + 0.7 * pow( dzE, 2.0 ), dzL ) + dzO * ( 0.25 + 0.3 * dzL ), 0.0, 0.92 );\n' +
    '  }\n' +
    '  gl_FragColor.rgb = mix( gl_FragColor.rgb, dzSky * ( 1.0 + dzL * ( dzS - 1.0 ) ), dzW * dzK * dzA );\n' +
    '}\n#include <fog_fragment>';
  // the same sums here (FS dzJ, dzB; FB dzL): is there a puddle of this road's film of water at (x, z), w the water on the road (0-1). For the splash of
  // the wheels (js/pljusk.js), which reads the place alone: the race knows nothing of it, no car is held back by it
  const md = (a) => a - 169 * Math.floor(a / 169);
  function hJ(i, j) { i = md(i); j = md(j); let p = md((26 * i + 1) * i + j); p = md((26 * p + 1) * p + 57 * j); return (md((52 * p + 1) * p) + 0.5) / 169; }
  function nB(x, z) { const i = Math.floor(x), j = Math.floor(z); let f = x - i, g = z - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
    const a = hJ(i, j), b = hJ(i, j + 1); return (a + (hJ(i + 1, j) - a) * f) * (1 - g) + (b + (hJ(i + 1, j + 1) - b) * f) * g; }
  function lisa(x, z, w) {
    if (!S || S.snow || !(w * S.L.sheen > 0.1)) return false;   // (under a tenth of the look the puddle does not show yet)
    return 0.6 * nB(x * 0.13 + 3.7, z * 0.13 + 3.7) + 0.4 * nB(x * 0.41 + 7.1, z * 0.41 + 7.1) > 0.74 - 0.14 * MOKRO[1] + 0.025;   // (the middle of the outline's soft edge)
  }
  function patch(m, pod) {   // (pod: render.js's EXT.streha on a track with galleries: under their roof no puddle and no drop's ring)
    if (m.userData.dez || !(m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return;
    const prev = m.onBeforeCompile, key = (pod ? 'dez-pod|' : 'dez|') + m.customProgramCacheKey(); m.userData.dez = true;   // (on top of world.js's cloud shadows: its own programs)
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      sh.uniforms.dzW = U.dzW; sh.uniforms.dzQ = U.dzQ; sh.uniforms.dzSky = U.dzSky; sh.uniforms.dzC = U.dzC; sh.uniforms.dzS = U.dzS;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', VS).replace('#include <project_vertex>', VB);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', FS).replace('#include <fog_fragment>', FB);
      if (!pod) return;
      Object.assign(sh.uniforms, pod.U);
      sh.vertexShader = sh.vertexShader.replace('varying vec3 dzU;', 'varying vec3 dzU;\nvarying float dzKr;\n' + pod.GL).replace('dzU = dot(', 'dzKr = streha( dzP ); dzU = dot(');
      sh.fragmentShader = sh.fragmentShader.replace('varying vec3 dzU;', 'varying vec3 dzU;\nvarying float dzKr;').replace('dzL = dzQ.y', 'dzL = dzKr * dzQ.y').replace('dzO = dzQ.z', 'dzO = dzKr * dzQ.z');
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  }

  let S = null;   // the world being shown, on a track of LOOK: { o, L, scene, sea: [materials], r, w }
  const CAM = []; let camD = 0;   // (the camera of each picture, put back after it)
  const _c = new THREE.Color(), _d = new THREE.Color();
  // the scene's hooks, once for good: set outside World.build, whose scope holds the world (hooks set in it kept the first such world for ever, about 150 MB)
  function hook(scene) {
    if (scene.userData.dez) return; scene.userData.dez = true;
    const pre = scene.onBeforeRender, post = scene.onAfterRender;
    scene.onBeforeRender = function (renderer, sc, camera) { pre.apply(this, arguments);
      (CAM[camD] || (CAM[camD] = new THREE.Vector3())).copy(U.dzC.value); camD++; if (camera) U.dzC.value.setFromMatrixPosition(camera.matrixWorld);
      if (S && S.scene === this) before(S, this, renderer); };
    scene.onAfterRender = function (renderer) { post.apply(this, arguments); after(this, renderer); if (camD > 0) U.dzC.value.copy(CAM[--camD]); };
  }
  const build = World.build;
  World.build = function (scene, track, tex, opts) {
    const o = build.apply(this, arguments), L = LOOK[track && track.def && track.def.id];
    S = null; U.dzW.value = 0; lightsOf = null;   // (the lights looked up again: a new world may bring its own)
    if (!L || !o || !o.root || !o.dyn) return o;
    const st = S = { o, L, scene, sea: [], r: 0, w: 0, snow: !!(opts && opts.season === 'winter' && !o.noSnow) };   // (snow: render.js's snowy())
    const pod = track.def.galleries && Render.ext.streha, maps = [tex.asphalt, tex.paving, tex.curb, tex.makadam].filter(Boolean);   // (the road as render.js's applyRoad finds it: its wet materials)
    o.root.traverse(n => { for (const m of n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : []) {
      if (m.color && (maps.includes(m.map) || m.userData.wear)) patch(m, pod);   // (the see-through wear too: the same sheen over it and under it, so it blends as on a dry road)
      else if (L.sea && tex.water && m.map === tex.water && m.color && !st.sea.includes(m)) st.sea.push(m);
    } });
    if (o.asphaltMat && o.asphaltMat.color && !maps.includes(o.asphaltMat.map)) patch(o.asphaltMat, pod);   // (a road with its own picture: Katu-Jaryk's gravel)
    hook(scene);
    return o;
  };
  const update = World.update;
  World.update = function (out, t, car, cam, rp, race) {
    update.apply(this, arguments);
    if (!S || out !== S.o) return;
    const r = race && !S.snow ? Math.max(0, Math.min(1, +race.rain || 0)) : 0, w = race && !S.snow ? Math.max(0, Math.min(1, race.water != null ? +race.water : r)) : 0;   // (in the snow: no rain's look)
    S.r = r; S.w = w; U.dzW.value = w * S.L.sheen;
    U.dzQ.value.set(MOKRO[0], MOKRO[1], MOKRO[2] * Math.min(1, r * 1.5), (+t || 0) % 600);   // (the rings only while it rains: a road still wet after the rain has none)
  };

  // for one picture: render.js's values kept (K), this place's rain on them, then K put back after the picture (a picture inside a picture,
  // e.g. a screen's own view drawn in its object's hook, only counted: the outer one sets and puts back)
  const K = { on: false, depth: 0, sun: 0, hemi: 0, near: 0, far: 0, fog: new THREE.Color(), hor: new THREE.Color(), clear: new THREE.Color(), alpha: 1, sea: [] };
  let sun = null, hemi = null, lightsOf = null;
  function before(st, scene, renderer) {
    if (lightsOf !== scene) { lightsOf = scene; sun = hemi = null;   // (render.js's own: the scene's first of each)
      for (const n of scene.children) { if (n.isDirectionalLight && !sun) sun = n; else if (n.isHemisphereLight && !hemi) hemi = n; } }
    const L = st.L, r = st.r, f = scene.fog, W = World.waterSky;
    if (K.depth++ > 0 || !(r > 0)) return;   // (dry: as render.js has it)
    K.on = true;
    if (sun) { K.sun = sun.intensity; sun.intensity *= 1 + (L.sun - 1) * r; }
    if (hemi) { K.hemi = hemi.intensity; hemi.intensity *= 1 + (L.hemi - 1) * r; }
    if (f) {
      K.fog.copy(f.color); f.color.lerp(_d.setHex(L.fog), L.fogK * r);
      if (f.isFog) { K.near = f.near; K.far = f.far; f.near *= 1 + (L.near - 1) * r; f.far *= 1 + (L.far - 1) * r; }
      if (W && W.hor) { K.hor.copy(W.hor.value); W.hor.value.copy(f.color); }   // (the horizon the water mirrors: the haze, as render.js sets it)
      if (!scene.background) { renderer.getClearColor(K.clear); K.alpha = renderer.getClearAlpha(); renderer.setClearColor(f.color, 1); }   // (the sky behind)
      U.dzSky.value.copy(f.color).multiplyScalar(1.06);   // (what the road mirrors: the low sky, a little brighter than the haze)
    }
    if (L.sea) st.sea.forEach((m, i) => { (K.sea[i] || (K.sea[i] = new THREE.Color())).copy(m.color); m.color.lerp(_c.setHex(L.sea[0]), L.sea[1] * r); });
  }
  function after(scene, renderer) {
    if (K.depth > 0) K.depth--;
    if (K.depth > 0 || !K.on) return;
    K.on = false;
    const f = scene.fog, W = World.waterSky;
    if (sun) sun.intensity = K.sun;
    if (hemi) hemi.intensity = K.hemi;
    if (f) {
      f.color.copy(K.fog);
      if (f.isFog) { f.near = K.near; f.far = K.far; }
      if (W && W.hor) W.hor.value.copy(K.hor);
      if (!scene.background) renderer.setClearColor(K.clear, K.alpha);
    }
    if (S && S.L.sea) S.sea.forEach((m, i) => { if (K.sea[i]) m.color.copy(K.sea[i]); });
  }

  World.dez = { LOOK, U, MOKRO, lisa, FS, FB, get S() { return S; }, get K() { return { depth: K.depth, on: K.on, cams: camD }; } };   // (for the tests and tools)
})();
