/* PREDLOG (garaza-brez-polic.html): soba. Današnja garaža zvečer, brez police pred avtom in za njim. Trije načini, kaj je namesto polic:
   1 prazna tla in stene · 2 orodje in police ob straneh · 3 delovna miza z lučjo daleč ob strani. Vsak ima tudi svojo kamero.
   (Dvigala ni: odločitev 25. 12., vprašanje 679.) */
(() => {
  'use strict';
  const B = window.BREZPOLIC, V = B.v, TOPLA = [1.0, 0.66, 0.34], HLADNA = [0.36, 0.5, 1.0];
  // kamera: smer (0 = naravnost na zadnjo steno, + proti nosu avta), višina, kot objektiva; del: kaj naredi, ko je del izbran (glej meni.js)
  B.POGLED = { 1: { yaw: 0.62, pitch: 0.1, fov: 30, rob: 0.04 }, 2: { yaw: 0.12, pitch: 0.2, fov: 52, rob: 0.08 }, 3: { yaw: 0.98, pitch: 0.32, fov: 34, rob: 0.05 }, 4: { yaw: 0.12, pitch: 0.2, fov: 52, rob: 0.08 } }[V];
  B.DEL = { 1: 'mirno', 2: 'okrog', 3: 'blizu', 4: 'okrog' }[V];

  /* ---------------- luč v sobi: večer ---------------- */
  // svetilke: p kje, c barva, m moč, s mehkoba, k stožec navzdol (kosinusa roba in sredine)
  const MIZA = { x: -4.35, z: -4.86, L: 2.5 }, LEVO = -3.35, DESNO = 4.15, Z0 = -4.75, Z1 = -1.35;
  const STENA = (m) => [-7.4, -4.2, 1.3, 4.6, 7.6].map(x => ({ p: [x, 3.3, -4.2], c: TOPLA, m, s: 0.3, k: [0.1, 0.85] }));
  const SVET = {
    1: STENA(11),
    2: [-4.2, -2.9, -1.7].flatMap(z => [{ p: [LEVO + 0.95, 2.75, z], c: TOPLA, m: 4.6, s: 0.4 }, { p: [DESNO - 0.95, 2.75, z], c: TOPLA, m: 4.6, s: 0.4 }]),
    3: [{ p: [MIZA.x + MIZA.L / 2, 2.35, MIZA.z + 0.75], c: TOPLA, m: 10, s: 0.35, k: [0.05, 0.7] }, { p: [-8.3, 1.9, -0.6], c: HLADNA, m: 7, s: 2.2 }, { p: [4.6, 3.3, -4.2], c: TOPLA, m: 4, s: 0.3, k: [0.1, 0.85] }] }[V];
  const OSNOVA = { 1: 0.12, 2: 0.1, 3: 0.12 }[V];
  let nova = null;
  B.svetloba = (src) => {
    if (nova) return nova; const i = src.indexOf('vec3 roomLight(vec3 c, vec3 alb){'); if (i < 0) throw new Error('brez polic: luč sobe'); const f = (n) => n.toFixed(4);
    const luc = (l) => '{ vec3 l = vec3(' + l.p.map(f) + ') - p; float d2 = dot(l, l), r = inversesqrt(d2); add += vec3(' + l.c.map(c => f(c * l.m)) + ') * (max(dot(n, l) * r, 0.0) * ' + (l.k ? 'smoothstep(' + f(l.k[0]) + ', ' + f(l.k[1]) + ', l.y * r)' : '1.0') + ' / (' + f(l.s) + ' + d2)); }';
    return nova = src.slice(0, i) + 'vec3 roomLight(vec3 c, vec3 alb){ vec3 p = vRp, n = normalize(vRn), add = vec3(0.0);\n' + SVET.map(luc).join('\n') +
      '\nvec2 q = (p.xz - vec2(0.41, 1.34)) / vec2(4.2, 3.4); float pool = 1.0 / (1.0 + dot(q, q)); float k = mix(' + f(OSNOVA) + ', 0.62, pool) * mix(1.0, 0.4, smoothstep(1.4, 4.4, p.y));\nreturn c * k * vec3(0.92, 0.96, 1.08) + alb * add; }\n';
  };

  /* ---------------- stene in kosi ---------------- */
  B.pohistvo = (K, W) => { const vrh = (x, y, z) => y > 3.38; for (const k of V === '1' ? ['back', 'left', 'right'] : ['back']) if (W[k]) W[k].keep = vrh; };   // (na zadnji steni ni napisa, zaslona in orodja; zgoraj ostanejo okna, svetilke in cevi)

  if (V === '4') B.svetloba = B.pohistvo = null;   // (4: današnja soba in njena luč, samo brez polic)

  /* ---------------- ko je garaža pripravljena ---------------- */
  const skrij = (o) => o && o.traverse(q => q.layers.set(31));   // (plasti 31 ne riše nobena kamera, tudi senca in zrcalo ne)
  B.soba = (P) => {
    const G = P.G, sc = G.scene, ch = sc.children.slice(), b = new THREE.Box3(), c = new THREE.Vector3(), N = B.n, kos = (o) => N.pieces.some(q => q.root === o);
    const okvir = (o) => { b.setFromObject(o); return b; };
    // omara pred avtom s predali, napisi, zasloni in ključavnico
    const a = ch.findIndex(o => o.isMesh && (() => { okvir(o); return b.min.y < -49 && Math.abs(b.max.x - 3.9) < 0.3; })()); if (a < 0) throw new Error('brez polic: omara pred avtom'); for (let i = a; i < a + 12; i++) skrij(ch[i]);
    // … in vse, kar je stalo na njej (garaža zaslona doda šele pozneje, zato se pogleda ob vsakem novem kosu)
    let koliko = 0; const pospravi = () => {
      if (sc.children.length === koliko) return; koliko = sc.children.length;
      for (const o of sc.children) { if (['svc', 'wash', 'videz-tla', 'videz-noga'].includes(o.name)) skrij(o); if (o.isGroup && !o.name && !kos(o) && o !== N.tt && o.layers.mask === 1) { okvir(o); if (!b.isEmpty()) { b.getCenter(c); if (c.z > 5 && c.x > 0 && c.x < 3) skrij(o); } } }
    };
    pospravi(); P.before.push(pospravi);
    if (V === '4') return { danes: true };   // vse drugo ostane, kot je v današnji garaži
    N.pieces.forEach((q, i) => { if (i > 3) skrij(q.root); });   // vse, kar stoji po sobi
    // svetla črta na steni (1 m od tal) bi tekla čez avto
    for (const o of N.WALLS.back.root.children) if (o.isMesh) { okvir(o); if (b.max.y < 1.2 && b.min.y > 0.8) skrij(o); }
    // večerno nebo, temna pokrajina in tla zunaj
    const nebo = ch.find(o => o.isMesh && o.material.isShaderMaterial && okvir(o).max.y > 400), i0 = ch.indexOf(nebo);
    if (nebo) nebo.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vD; void main(){ float e = asin(clamp(normalize(vD).y, -1.0, 1.0)); vec3 a = vec3(0.82, 0.38, 0.14), b = vec3(0.50, 0.25, 0.23), c = vec3(0.10, 0.17, 0.38), d = vec3(0.012, 0.035, 0.12); vec3 k = mix(a, b, smoothstep(0.0, 0.08, e)); k = mix(k, c, smoothstep(0.05, 0.22, e)); k = mix(k, d, smoothstep(0.2, 0.7, e)); gl_FragColor = vec4(k, 1.0); }' });
    for (const o of ch.slice(i0 + 1, i0 + 6)) if (o.isMesh) { const m = o.material = o.material.clone(); if (m.isMeshBasicMaterial) m.color.setRGB(0.05, 0.06, 0.1); else if (m.isShaderMaterial) { const j = m.fragmentShader.lastIndexOf('}'); m.fragmentShader = m.fragmentShader.slice(0, j) + ' gl_FragColor.rgb *= vec3(0.07, 0.085, 0.15); }'; } }
    // strop in tramovi v senci
    for (const [i, o] of ch.entries()) if (i < 16 && o.isMesh && o.material.isMeshBasicMaterial) { o.material = o.material.clone(); o.material.color.setRGB(0.3, 0.32, 0.38); }
    const K = B.K0S, M4 = K.M4, PI = Math.PI;
    if (V === '2') {
      // levo omara s predali in orodjem, desno regal s kolesi in zaboji; med njima in za avtom prosto do stene
      const L = Z1 - Z0; K.postavi(K.orodje(L), M4(LEVO, 0, Z1, 0, PI / 2)); K.postavi(K.regal(L), M4(DESNO, 0, Z0, 0, -PI / 2));
      for (const [x, s] of [[LEVO + 0.62, 1], [DESNO - 0.62, -1]]) { const o = new K.Kos().box(-0.09, 2.62, Z0, 0.09, 2.7, Z1, 0x14161a); K.postavi(o, M4(x, 0, 0)); K.svetlo(new K.Kos().box(-0.055, 2.605, Z0 + 0.05, 0.055, 2.622, Z1 - 0.05, 0xffffff), 0xffdca6, M4(x, 0, 0)); K.sij(x, 2.55, (Z0 + Z1) / 2, 2.6, 1.5, 0xffa553, 0.3); }
    }
    if (V === '3') {
      const x = MIZA.x, z = MIZA.z, L = MIZA.L, s = x + L / 2; K.postavi(K.miza(L), M4(x, 0, z));
      // viseča svetilka nad mizo
      K.postavi(new K.Kos().valj(s, 3.65, z + 0.55, 0.012, 2.2, 0x15171a, 'y', 6).valj(s, 2.5, z + 0.55, 0.34, 0.24, 0x2a3038, 'y', 22, 0.07).valj(s, 2.65, z + 0.55, 0.07, 0.1, 0x2a3038, 'y', 12), M4(0, 0, 0)); K.svetlo(new K.Kos().valj(s, 2.385, z + 0.55, 0.3, 0.012, 0xffffff, 'y', 22), 0xffe0b0, M4(0, 0, 0)); K.sij(s, 2.36, z + 0.6, 1.9, 1.5, 0xffa553, 0.6); K.stozec(s, 2.38, z + 0.55, 1.15, 1.5, 0xffb060, 0.2);
    }
    const y = B.POGLED.yaw, s = Math.sin, k = Math.cos;
    return { ozadje: 0x15161a, obris: [1.0, 0.66, 0.12], zatemni: 0.5, zatemniAvto: 0.14, debel: 3.0, notri: 0, soj: 1.5, sojR: 26, vinjeta: 0.42, svetlost: 1.06, sij: 0.5, blizu: V === '3',
      luci: { nebo: 0xdfe8ff, tla: 0x6b5140, amb: 0.56, kljuc: 0xfff6ea, kljucM: 0.95, kljucSmer: [s(y + 0.5) * 0.6, 1.5, k(y + 0.5) * 0.6], sencaR: 3, sencaMehko: 4, polnilo: 0xcfe0ff, polniloM: 0.72, polniloSmer: [s(y + 0.5) * 6, 1.6, k(y + 0.5) * 6], rob: 0xffa451, robM: 0.75, robSmer: [s(y + PI - 0.5) * 6, 2.2, k(y + PI - 0.5) * 6] } };
  };
})();
