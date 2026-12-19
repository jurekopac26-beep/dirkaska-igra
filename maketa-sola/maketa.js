/* Maketa »Šola vožnje«: avti, oznake lokacij, puščice, kamera za avtom in 17 slik (?slika=1…17). */
(function () {
  'use strict';
  const S = window.Scena, ST = window.Steza, V3 = THREE.Vector3, PI = Math.PI;
  const LINE = ST.LINE, LOCI = ST.LOCI, RACE = ST.RACE, GRID = ST.GRID, FIN = ST.FIN;
  const MS = window.Mesto, LN = MS.LANE, ROUTE = MS.ROUTE, GR = MS.GRID;
  const q = new URLSearchParams(location.search);
  const MINT = 0x3dffd0, AMBER = 0xffb020, W = 1600, H = 900;
  const PLAYER = { id: 'kaze', col: 0xe8261c }, RIVAL = { id: 'strega', col: 0x1c7bff };
  // parkirana vozila: vsak model iz igre vsaj enkrat; osebni 80 %, ostali (tovorni, terenski, dirkalni, posebni) 20 %
  const PASS = ['kaze', 'vortex', 'sokol', 'panter', 'jelen', 'lisica', 'sakal', 'merjasec', 'ris', 'pico', 'p206', 'miska', 'kolibri', 'raketa', 'levs', 'levk', 'osa', 'kuna',
    'strega', 'perun', 'skorpijon', 'modras', 'kondor', 'rally', 'lev', 'zmaj', 'gams', 'muscle', 'jastreb', 'gad', 'blisk', 'ev', 'jezek', 'vidra'];
  const LONG = ['titan', 'kamen', 'tur', 'predsednik', 'goljat', 'cisterna'], TANKER = 'zrcalni', SHORT = ['pico', 'p206', 'miska', 'kolibri', 'osa', 'kuna'];
  // svetle, žive barve (nobene črne ali zelo temne)
  const PARK_COLS = [0xe53a2f, 0xff7a1a, 0xffc61a, 0xf2e23a, 0x9bd62f, 0x3cc45a, 0x1fc7a8, 0x2ec4f0, 0x2f8bf2, 0x6a6cf5, 0xa55cf0, 0xf05ab4, 0xff8fa8, 0xf5f5f0, 0xcdd5dc, 0x8fd8ff, 0xffa24a, 0x58e0c0];

  /* 17 slik. Na parkirišču: at = [x, z] ob poti šole (smer iz poti). Na stezi: u = razdalja od štartne črte, s = odmik od sredine.
     V mestu: d = [razdalja po osi dirke od štartne črte (cilj pri 500), prečni odmik (desno pozitivno)];
     others = [model, barva, razdalja ali 'trak:razdalja', prečni odmik, 1 = vozi nasproti, oznaka]. */
  // tekmovalci ulične dirke in promet: svetle barve, nobene črne ali zelo temne
  const C1 = ['vortex', 0xffc61a], C2 = ['muscle', 0x3cc45a], C3 = ['jastreb', 0xff7a1a], C4 = ['zmaj', 0xa55cf0];
  const car = (c, d, t, tag) => [c[0], c[1], d, t, 0, tag];
  const grid = tags => [C1, C2, C3, C4].map((c, i) => car(c, GR[i][0], GR[i][1], tags && tags[i]));
  const SHOTS = {
    1: { at: [-56, 33], kmh: 0, t: 1, st: 'active', hud: { m: 1, txt: 'Zapelji do svetlečega kroga.', ico: 'S' } },
    2: { at: [-5, 33], kmh: 24, t: 2, st: 'new', air: 'N', hud: { m: 2, txt: 'Odlično! Zavij levo in zapelji do naslednjega kroga.', ico: 'L', toast: 'Lokacija 1 dosežena' } },
    3: { at: [0, 23.5], kmh: 18, t: 2, st: 'active', air: 'E', hud: { m: 2, txt: 'Zavij desno v širok koridor med stožci.', ico: 'R' } },
    4: { at: [27, 16.5], kmh: 32, t: 3, st: 'new', hud: { m: 3, txt: 'Vozi po sredini med stožci do naslednjega kroga.', ico: 'S', toast: 'Lokacija 2 dosežena' } },
    5: { at: [62.9, 1.6], kmh: 28, t: 3, st: 'active', hud: { m: 3, txt: 'Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.', ico: 'R' } },
    6: { at: [120.2, 19.9], kmh: 30, t: 4, st: 'new', hud: { m: 4, txt: 'Še en krog: zapelji okoli njega do izhoda.', ico: 'L', toast: 'Lokacija 3 dosežena' } },
    7: { at: [84, -28], kmh: 22, t: 5, st: 'new', hud: { m: 5, txt: 'Med kupoma slame do vrat dirkališča.', ico: 'S', toast: 'Lokacija 4 dosežena' } },
    8: { at: [84, -41.5], kmh: 35, t: 5, st: 'active', hud: { m: 5, txt: 'Skozi vrata na štartno črto dirkališča.', ico: 'F' } },
    9: { u: 62, s: 0.8, dir: 1, kmh: 74, t: 6, st: 'active', hud: { m: 6, txt: 'Steza je zavita in nagnjena. Na koncu te čaka sotekmovalec.', ico: 'L', strip: GRID - 62, toast: 'Lokacija 5 dosežena' } },
    10: { u: GRID, s: 2.6, dir: 1, kmh: 0, rival: [GRID, -2.6], rivalTag: 'SOTEKMOVALEC', lights: 3, race: true, hud: { m: 7, txt: 'Dirka naprej: 500 m po nadaljevanju steze. Premagaj sotekmovalca!', ico: 'F', count: 3, race: { me: 0, him: [0], t: '0,00' } } },
    11: { u: GRID + 181, s: 2.3, dir: 1, kmh: 92, rival: [GRID + 178.5, -2.3], rivalTag: 'SOTEKMOVALEC', race: true, hud: { m: 7, txt: 'Dolg levi ovinek nazaj proti parkirišču. Do cilja še 319 m.', ico: 'L', race: { me: 181, him: [178], t: '8,06', gap: '+0,09 s' } } },
    12: { u: FIN + 21, s: 1.6, dir: 1, kmh: 38, rival: [FIN + 14, -2.4], join: true, hud: { m: 8, txt: 'Konec dirkališča. Ustavi pri črti STOP in zavij levo v mesto.', ico: 'L', toast: 'Misija 7 opravljena  ·  zmaga +0,31 s', maplab: 'Izvoz v mesto' },
      others: [['sakal', 0xf2e23a, -40, LN[3], 1], ['osa', 0x58e0c0, -22, LN[0]], ['levk', 0xff8fa8, 's0:9', LN[2], 1]] },
    13: { d: [-58, 1.5], kmh: 19, rivalD: [-43.5, LN[1]], rivalTag: 'SOTEKMOVALEC', join: true, hud: { m: 8, txt: 'Zavij levo na ulico. Pri štartni črti čakajo 4 tekmovalci.', ico: 'L', maplab: 'Do štarta <b>58 m</b>' },
      others: grid().concat([['sokol', 0xf5f5f0, -30, LN[3], 1], ['pico', 0x2ec4f0, 26, LN[2], 1], ['superkombi', 0xf2e23a, 64, LN[3], 1], ['kuna', 0x9bd62f, 'w0:9', LN[2], 1]]) },
    14: { d: GR[4], kmh: 0, lights: 3, lightsCity: true, arw: 7, hud: { m: 8, txt: 'Ulična dirka: 500 m po zavitih ulicah, v križiščih zavij za puščicami. Pazi na avte, ki vozijo nasproti!', ico: 'F', count: 3, maplab: 'Ulična dirka <b>500 m</b>', race: { title: 'ULIČNA DIRKA · 500 m', me: 0, him: [0, 0, 0, 0], t: '0,00', pos: '5/5' } },
      others: grid(['1', '2', '3', '4']).concat([['strega', 0x1c7bff, -33, 7.62], ['lisica', 0xf05ab4, 24, LN[2], 1], ['jelen', 0xf5f5f0, -9, LN[3], 1], ['p206', 0x58e0c0, 62, LN[2], 1], ['merjasec', 0xffa24a, 88, LN[3], 1], ['kuna', 0x9bd62f, 72, LN[1]]]) },
    15: { d: [118.5, 2.1], kmh: 58, arw: 126, hud: { m: 8, txt: 'Križišče: dirka zavije desno. Zaviraj pred ovinkom in pospeši iz njega.', ico: 'R', maplab: 'Ulična dirka <b>500 m</b>', race: { title: 'ULIČNA DIRKA · 500 m', me: 118, him: [143, 131, 108, 95], t: '5,62', pos: '3/5' } },
      others: [car(C1, 143, LN[0], '1'), car(C2, 131, 5.1, '2'), car(C3, 108, 4.6, '4'), car(C4, 95, LN[0], '5'),
        ['superkombi', 0xf5f5f0, 176, LN[1]], ['ris', 0xff8fa8, 137.4, LN[2], 1], ['kolibri', 0xf2e23a, 137.8, LN[3], 1], ['gams', 0x7fd6ff, 146, LN[2], 1], ['sakal', 0x8fd8ff, 186, LN[3], 1],
        ['levk', 0xffa24a, 'n1:8.4', LN[2], 1], ['panter', 0xcdd5dc, 'n:8.3', LN[2], 1], ['osa', 0x2ec4f0, 'n:16', LN[3], 1], ['pico', 0x58e0c0, 'n:30', LN[0]]] },
    16: { d: [318, LN[2]], kmh: 104, hud: { m: 8, txt: 'Na nasprotnem pasu si! Prehiti in se vrni desno, preden pride avto nasproti.', ico: 'R', maplab: 'Ulična dirka <b>500 m</b>', race: { title: 'ULIČNA DIRKA · 500 m', me: 318, him: [331, 312, 290, 268], t: '11,48', pos: '2/5', gap: '−0,26 s' } },
      others: [car(C1, 331, LN[0], '1'), car(C2, 312, LN[1], '3'), car(C3, 290, LN[0], '4'), car(C4, 268, LN[1], '5'),
        ['miska', 0xff8fa8, 322, LN[1]], ['levs', 0xf5f5f0, 372, LN[1]],
        ['jelen', 0xffc61a, 356, LN[2], 1], ['pico', 0x58e0c0, 341, LN[3], 1], ['sokol', 0x2f8bf2, 392, LN[3], 1], ['merjasec', 0xf5f5f0, 's3:8.4', LN[2], 1], ['kuna', 0xff8a3c, 326, LN[3], 1]] },
    17: { d: [509, LN[0]], kmh: 96, hud: { m: 8, done: true, maplab: 'Cilj', doneTxt: 'Zmaga v ulični dirki na 500 m po zavitih ulicah s tremi križišči. Kariera je odklenjena.', race: { me: 500, him: [495, 478, 461, 440], t: '17,92', gap: '+0,10 s' } },
      others: [car(C1, 506.4, LN[1]), car(C2, 487, LN[0]), car(C3, 470, LN[1]), car(C4, 449, LN[0]),
        ['lisica', 0x1fc7a8, 'n4:8.4', LN[2], 1], ['p206', 0xffa24a, 'e4:8.4', LN[2], 1], ['ris', 0xf5f5f0, 'e4:15', LN[3], 1], ['osa', 0xf05ab4, 478, LN[2], 1]] }
  };
  const NS = 17;

  const fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('800 44px ApexMenu'), document.fonts.load('900 120px ApexMenu')]).catch(() => 0) : Promise.resolve();
  fontsReady.then(start);

  const vec = u => u ? new V3(u.x, u.y, u.z) : new V3(0, 1, 0);
  function flatPose(x, z, a) { return { x, y: 0, z, a, f: new V3(Math.cos(a), 0, Math.sin(a)), up: new V3(0, 1, 0), r: new V3(-Math.sin(a), 0, Math.cos(a)) }; }
  function routePose(at, da) {   // najbližja točka poti šole; smer iz poti
    let bi = 0, bd = 1e9; for (let i = 0; i <= LOCI[5]; i++) { const d = Math.hypot(LINE[i].x - at[0], LINE[i].z - at[1]); if (d < bd) { bd = d; bi = i; } }
    const p0 = LINE[Math.max(0, bi - 2)], p1 = LINE[Math.min(LINE.length - 1, bi + 5)], p = flatPose(at[0], at[1], Math.atan2(p1.z - p0.z, p1.x - p0.x) + (da || 0)); p.idx = bi; return p;
  }

  function start() {
    const n = Math.max(1, Math.min(NS, parseInt(q.get('slika') || '1', 10))), shot = SHOTS[n], top = q.get('top');
    const canvas = document.getElementById('c'), renderer = Render.init(canvas);
    renderer.setPixelRatio(window.devicePixelRatio || 1); renderer.setSize(W, H, false); renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const sc = S.build(renderer), scene = sc.scene, rnd = S.mulberry(4711);
    const onCity = !!shot.d, nearCity = onCity || shot.join;
    const P = shot.at ? routePose(shot.at, shot.da) : shot.d ? MS.at(shot.d[0], shot.d[1]) : ST.pose(shot.u, shot.s, shot.dir);
    if (shot.u != null) P.idx = shot.race ? Math.max(0, Math.round((shot.u - GRID) / 0.5)) : LOCI[5] + Math.round(shot.u / 0.5);
    // lega v mestu: razdalja po osi dirke ali po traku ('trak:razdalja'), prečni odmik, po potrebi obrnjena (promet nasproti)
    function cityPose(d, t, rev) { let p; if (typeof d === 'string') { const k = d.split(':'), o = MS.S[k[0]].at(+k[1], t); p = flatPose(o.x, o.z, o.a); } else p = MS.at(d, t); return rev ? flatPose(p.x, p.z, p.a + PI) : p; }
    const px = P.x, pz = P.z;

    /* --- vozila iz igre --- */
    const MOD = id => Core.MODELS.find(x => x.id === id);
    function brightCab(v, hex) {   // vlačilec cestnega vlaka je v igri vedno črn; v maketi dobi svetlo barvo (pravilo: brez črnih avtov)
      const c = new THREE.Color(hex);
      v.bodyG.traverse(o => { const g = o.isMesh && o.geometry, a = g && g.attributes.color, p = g && g.attributes.position; if (!a || !p) return;
        const ng = g.clone(), na = ng.attributes.color; let n = 0;
        for (let i = 0; i < na.count; i++) { const r = na.getX(i), gg = na.getY(i), b = na.getZ(i), mx = Math.max(r, gg, b);
          if (mx < 0.085 && p.getY(i) > 0.8) { const k = 0.72 + 3.2 * mx; na.setXYZ(i, c.r * k, c.g * k, c.b * k); n++; } }
        if (n) { na.needsUpdate = true; o.geometry = ng; } });
    }
    function makeCar(id, col) {
      const m = MOD(id) || Core.MODELS[0], v = Render.garageCar(m, col, 0, false);
      if (v.dec) { v.dec.visible = false; v.bodyG.traverse(o => { if (o.isMesh && o.material === v.dec.material) o.visible = false; }); }
      v.rig = Render.garageTrailer ? Render.garageTrailer(v, m) : null;
      v.grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = true; } });
      if (v.blob) { v.blob.castShadow = false; }
      return v;
    }
    const M4 = new THREE.Matrix4();
    function put(grp, p) { grp.position.set(p.x, p.y || 0, p.z); grp.quaternion.setFromRotationMatrix(M4.makeBasis(p.f, p.up, p.r)); scene.add(grp); }
    function place(grp, x, z, a) { grp.position.set(x, 0, z); grp.rotation.y = -a; scene.add(grp); }
    const player = makeCar(PLAYER.id, PLAYER.col); put(player.grp, P);
    let rival = null, RP = null; if (shot.rival) { rival = makeCar(RIVAL.id, RIVAL.col); RP = ST.pose(shot.rival[0], shot.rival[1], shot.dir); put(rival.grp, RP); }
    if (shot.rivalD) { rival = makeCar(RIVAL.id, RIVAL.col); RP = cityPose(shot.rivalD[0], shot.rivalD[1]); put(rival.grp, RP); }

    // zasedenost in izbira modelov: enaka na vseh slikah (neodvisna od položaja igralca)
    const pass = PASS.filter(MOD), long = LONG.filter(MOD), other = Core.MODELS.map(m => m.id).filter(id => !pass.includes(id) && !long.includes(id) && id !== TANKER);
    for (let i = pass.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = pass[i]; pass[i] = pass[j]; pass[j] = t; }
    const occ = []; let nFree = 0;
    for (const b of sc.bays) {
      const r = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd();
      const fillP = b.kind === 'truck' ? 0.72 : b.kind === 'ev' ? 0.6 : b.kind === 'chair' ? 0.3 : b.kind === 'leaf' ? 0.72 : 0.74;
      if (r > fillP) continue;
      // prosti pas ob poti šole: mesto, na katerem bi avto segal v koridor, ostane prazno
      const ca = Math.cos(b.a), sa = Math.sin(b.a); let clear = true;
      for (const l of [-2.8, -1.4, 0, 1.4, 2.8]) for (const w of [-1.25, 0, 1.25]) if (ST.gap(b.x + ca * l - sa * w, b.z + sa * l + ca * w) < ST.CLR) clear = false;
      if (clear) occ.push({ b, r, r2, r3, r4, id: null }); else nFree++;
    }
    const trucks = occ.filter(o => o.b.kind === 'truck'), plain = occ.filter(o => o.b.kind === ''), total = occ.length + 1;
    trucks.forEach((o, k) => { o.id = long[k % long.length]; });
    const nOther = Math.max(other.length, Math.round(0.2 * total) - trucks.length - 1);
    for (let k = 0; k < nOther; k++) plain[Math.min(plain.length - 1, Math.floor((k + 0.5) * plain.length / nOther))].id = other[k % other.length];
    const evs = ['ev', 'jezek', 'vidra'].filter(MOD); let pk = 0, sk = 0, ek = 0;
    for (const o of occ) { if (o.id) continue;
      if (o.b.kind === 'ev') { o.id = evs[ek++ % evs.length]; continue; }
      o.id = pass[pk++ % pass.length];
      if (o.b.kind === 'leaf' && (MOD(o.id).len || 4.4) > 4.9) o.id = SHORT[sk++ % SHORT.length];
    }
    const used = new Set(occ.map(o => o.id)); used.add(TANKER);
    const nPass = occ.filter(o => pass.includes(o.id)).length;
    const tpl = {}, RAD = top ? 1e4 : 135; let nCars = 0;
    for (const o of occ) { const b = o.b;
      if (Math.hypot(b.x - px, b.z - pz) > RAD) continue;
      const ci = Math.floor(o.r3 * PARK_COLS.length) % PARK_COLS.length, key = o.id + '_' + ci;
      let g, rig; if (!tpl[key]) { const v = makeCar(o.id, PARK_COLS[ci]); tpl[key] = v; g = v.grp; rig = v.rig; } else { g = tpl[key].grp.clone(); rig = tpl[key].rig; }
      if (b.kind === 'truck') { const m = MOD(o.id); place(g, b.nose + (rig ? rig.x1 : m.len / 2) + o.r4 * 0.5, b.z + (o.r2 - 0.5) * 0.2, b.a + (o.r - 0.37) * 0.02); nCars++; continue; }
      const flip = b.kind === 'leaf' ? 0 : (o.r4 < 0.3 ? PI : 0), dx = Math.cos(b.a), dz = Math.sin(b.a), off = (b.kind === 'leaf' ? 0 : -0.15) + (o.r4 - 0.5) * 0.3;
      place(g, b.x - dx * off + (o.r3 - 0.5) * 0.16, b.z - dz * off, b.a + flip + (o.r - 0.37) * 0.06); nCars++;
    }
    // mesto: tekmovalci in promet na ulicah, parkirani avti ob pločniku (svetle barve)
    const extra = [];
    for (const o of (shot.others || [])) { const key = o[0] + '_' + o[1]; let g; if (!tpl[key]) { tpl[key] = makeCar(o[0], o[1]); g = tpl[key].grp; } else g = tpl[key].grp.clone();
      const cp = cityPose(o[2], o[3], o[4]); put(g, cp); nCars++; extra.push({ x: cp.x, z: cp.z, tag: o[5], comp: o[0] === C1[0] || o[0] === C2[0] || o[0] === C3[0] || o[0] === C4[0] }); }
    if (nearCity || top) { const cp = PASS.filter(id => MOD(id) && (MOD(id).len || 4.4) < 4.75), RC = top ? 1e4 : 215;
      MS.PARKED.forEach((b, k) => { if (Math.hypot(b.x - px, b.z - pz) > RC) return;
        if (extra.some(o => Math.hypot(o.x - b.x, o.z - b.z) < 5.6) || Math.hypot(px - b.x, pz - b.z) < 5.6) return;
        const id = cp[Math.floor(b.r * cp.length) % cp.length], ci = Math.floor(b.r2 * PARK_COLS.length) % PARK_COLS.length, key = id + '_' + ci;
        let g; if (!tpl[key]) { tpl[key] = makeCar(id, PARK_COLS[ci]); g = tpl[key].grp; } else g = tpl[key].grp.clone();
        place(g, b.x, b.z, b.a + (b.r2 - 0.5) * 0.03); nCars++; used.add(id); }); }
    // velika cisterna z dvema cisternama: vedno na istem mestu (ob tovornih mestih, zunaj koridorja šole)
    { const v = makeCar(TANKER, 0xffc61a), T = ST.TANK; brightCab(v, 0xffc61a); const x1 = v.rig ? v.rig.x1 : 3; place(v.grp, T.x - Math.cos(T.a) * x1, T.z - Math.sin(T.a) * x1, T.a); nCars++; window.__rig = v.rig; }

    /* --- oznake lokacij: svetleč valj in krog na tleh (lastna oblika in barva) --- */
    const gradTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,255,255,.62)'); g.addColorStop(0.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); return new THREE.CanvasTexture(c); })();
    const add = THREE.AdditiveBlending;
    function ringMesh(r0, r1, col, op, y, blend) { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 72).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: blend || THREE.NormalBlending })); m.position.y = y; m.renderOrder = 5; return m; }
    const labels = [];
    function marker(i, state, dist) {
      const LP = ST.LOC[i], x = LP.x, z = LP.z, y0 = LP.y || 0, g = new THREE.Group(), R = 3.3, col = MINT, dim = 1;
      g.position.set(x, y0, z);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sc.TX.glow, color: col, transparent: true, opacity: 0.5 * dim, depthWrite: false, blending: add })); glow.scale.set(R * 3.6, 1, R * 3.6); glow.position.y = 0.05; glow.renderOrder = 4; g.add(glow);
      g.add(ringMesh(R - 0.42, R, col, 0.96 * dim, 0.07)); g.add(ringMesh(R - 0.95, R - 0.75, 0xffffff, 0.75 * dim, 0.07)); g.add(ringMesh(0, R - 0.95, col, 0.16 * dim, 0.06));
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, t = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 * dim, depthWrite: false })); t.position.set(Math.cos(a) * (R + 0.75), 0.07, Math.sin(a) * (R + 0.75)); t.rotation.y = -a; t.renderOrder = 5; g.add(t); }
      if (state !== 'passed') {
        const h = state === 'reached' ? 2.6 : 4.4;
        const wall = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: gradTex, color: col, transparent: true, opacity: state === 'reached' ? 0.85 : 0.6, depthWrite: false, side: THREE.DoubleSide, blending: add })); wall.position.y = h / 2; wall.renderOrder = 6; g.add(wall);
        if (state !== 'reached') { const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 30, 12, 1, true), new THREE.MeshBasicMaterial({ map: gradTex, color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, blending: add })); beam.position.y = 15; beam.renderOrder = 6; g.add(beam);
          const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.texBadge(i, '#3dffd0'), transparent: true, depthWrite: false, depthTest: false })); badge.scale.set(3.0, 3.0, 1); badge.position.y = dist > 60 ? 4.2 : 5.2; badge.renderOrder = 20; g.add(badge);
          labels.push({ kind: 'dist', pos: new V3(x, y0 + (dist > 60 ? 6.0 : 7.1), z), txt: Math.round(dist) + ' m' }); }
      }
      if (state === 'reached' || state === 'new') { const rr = state === 'reached' ? [[R + 1.7, 0.5], [R + 3.4, 0.28], [R + 5.2, 0.13]] : [[R + 1.9, 0.42], [R + 3.8, 0.2]]; for (const [r, o] of rr) g.add(ringMesh(r - 0.16, r, col, o, 0.06, add)); }
      scene.add(g);
    }
    if (shot.t) marker(shot.t, shot.st, Math.max(0, (LOCI[shot.t] - P.idx) * 0.5));

    /* --- puščice: na tleh vzdolž poti in lebdeče nad cesto --- */
    const chev = new THREE.Shape(); chev.moveTo(-0.95, -1.15); chev.lineTo(0.15, -1.15); chev.lineTo(1.15, 0); chev.lineTo(0.15, 1.15); chev.lineTo(-0.95, 1.15); chev.lineTo(0.05, 0); chev.closePath();
    const chevFlat = new THREE.ShapeGeometry(chev).rotateX(-PI / 2), chevSolid = new THREE.ExtrudeGeometry(chev, { depth: 0.28, bevelEnabled: false });
    // puščice na tleh: vedno od avta do naslednje točke (po poti šole oziroma po stezi nazaj)
    function groundArrows(pts, i0, i1, step, s, max) {
      let cnt = 0;
      for (let k = i0; k <= i1 && cnt < max; k += step, cnt++) {
        const p = pts[k], a = pts[Math.max(0, k - 2)], b = pts[Math.min(pts.length - 1, k + 2)], up = vec(p.up), t = new V3(b.x - a.x, (b.y || 0) - (a.y || 0), b.z - a.z).normalize(), r = new V3().crossVectors(t, up).normalize();
        const o = 0.95 - 0.4 * (cnt / max), y = (p.y || 0);
        const m = new THREE.Mesh(chevFlat, new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: o, depthWrite: false }));
        m.position.set(p.x + up.x * 0.09, y + up.y * 0.09, p.z + up.z * 0.09); m.quaternion.setFromRotationMatrix(M4.makeBasis(t, up, r)); m.scale.set(s, 1, s); m.renderOrder = 5; scene.add(m);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sc.TX.glow, color: AMBER, transparent: true, opacity: 0.3, depthWrite: false, blending: add }));
        gl.position.set(p.x + up.x * 0.06, y + up.y * 0.06, p.z + up.z * 0.06); gl.quaternion.copy(m.quaternion); gl.scale.set(5.2 * s, 1, 5.2 * s); gl.renderOrder = 4; scene.add(gl);
      }
    }
    function airArrow(x, y, z, dirA, s, tilt) {   // pokončna puščica, ki kaže v smer dirA; nagnjena nazaj, da jo kamera za avtom vidi s ploskve
      const g = new THREE.Group(), m = new THREE.Mesh(chevSolid, [new THREE.MeshBasicMaterial({ color: 0xffc23a }), new THREE.MeshBasicMaterial({ color: 0xc97c00 })]); m.position.z = -0.14; g.add(m);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: sc.TX.glow, color: AMBER, transparent: true, opacity: 0.5, depthWrite: false, blending: add })); gl.scale.set(5, 5, 1); g.add(gl);
      g.scale.setScalar(s); g.position.set(x, y, z); g.rotation.set(0, -dirA, 0, 'YXZ'); g.rotateX(tilt); scene.add(g);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sc.TX.glow, color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); sh.position.set(x, 0.04, z); sh.scale.set(3.2 * s, 1, 3.2 * s); sh.renderOrder = 3; scene.add(sh);
    }
    // malo puščic: največ 4 na tleh, 9–11 m narazen, samo pred avtom (v mestu skozi naslednji ovinek); v zraku ena
    if (!top) {
      if (shot.race) groundArrows(RACE, P.idx + 24, Math.round((FIN - GRID) / 0.5) - 14, 22, 1.15, 4);
      else if (nearCity) { if (!shot.hud.done) {
        let d0 = shot.d ? shot.d[0] : 0; if (!shot.d) { let bd = 1e9; for (const p of ROUTE) { const d = Math.hypot(p.x - px, p.z - pz); if (d < bd) { bd = d; d0 = p.d; } } }
        const ln = [], dA = shot.arw != null ? shot.arw : d0 + 9, tl = d => d < -69 ? 1.6 : Math.min(3.3, 1.6 + (d + 69) * 0.08);
        for (let d = dA; d < Math.min(497, dA + 34); d += 0.5) ln.push(MS.at(d, tl(d)));
        groundArrows(ln, 0, ln.length - 1, 22, 1.15, 4); } }
      else if (shot.t) groundArrows(LINE, P.idx + 16, LOCI[shot.t] - 9, shot.at ? 18 : 22, shot.at ? 0.9 : 1.15, 4);
      if (shot.air === 'N') airArrow(7.4, 3.3, 32.5, -PI / 2, 1.2, 0.62);   // za ovinkom, zunaj koridorja: zavij levo
      if (shot.air === 'E') airArrow(-0.7, 3.3, 11.2, 0, 1.2, -0.62);       // za ovinkom, zunaj koridorja: zavij desno
    }

    /* --- luči na štartnem loku dirke --- */
    scene.updateMatrixWorld(true);
    const l0 = shot.lightsCity ? MS.LIGHT0 : 0;
    if (shot.lights != null) sc.lights.forEach((m, k) => { const on = k >= l0 && k < l0 + shot.lights; m.material.color.setHex(on ? 0xff2a1e : 0x4a1512); if (on) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sc.TX.glow, color: 0xff3a2a, transparent: true, opacity: 0.9, depthWrite: false, blending: add })); s.scale.set(2.6, 2.6, 1); m.getWorldPosition(s.position); scene.add(s); } });

    /* --- kamera za avtom: iste številke kot v igri (30 m, naklon 0,63 rad, zorni kot 46°, pogled 8,5 m pred avto) --- */
    const cam = new THREE.PerspectiveCamera(46, W / H, 1, top ? 2500 : 900), fl = Math.hypot(P.f.x, P.f.z) || 1, fx = P.f.x / fl, fz = P.f.z / fl, D = 30, PT = 0.63, AH = 8.5, py = P.y || 0;
    const tx = px + fx * AH, tz = pz + fz * AH;
    if (top) { scene.fog.near = 1e5; scene.fog.far = 2e5; const hh = parseFloat(top) || 150, cx = parseFloat(q.get('x') || px), cz = parseFloat(q.get('z') || pz); cam.position.set(cx, hh, cz + 0.01); cam.lookAt(cx, 0, cz); }
    else { cam.position.set(tx - fx * D * Math.cos(PT), py + D * Math.sin(PT), tz - fz * D * Math.cos(PT)); cam.lookAt(tx, py, tz); }
    cam.updateMatrixWorld(); sc.aimSun(px + fx * 22, pz + fz * 22);

    if (shot.rivalTag && rival) labels.push({ kind: 'tag', pos: new V3(RP.x, RP.y + 3.2, RP.z), txt: shot.rivalTag });
    if ((rival && shot.rivalTag || shot.hud.race) && !shot.hud.done) labels.push({ kind: 'me', pos: new V3(px, py + 3.0, pz), txt: 'TI' });
    for (const e of extra) if (e.tag && !shot.hud.done) labels.push({ kind: 'pos', pos: new V3(e.x, 2.7, e.z), txt: e.tag });
    renderer.render(scene, cam);
    const proj = labels.map(l => { const v = l.pos.clone().project(cam); return { kind: l.kind, txt: l.txt, x: (v.x * 0.5 + 0.5) * W, y: 0, y0: (-v.y * 0.5 + 0.5) * H, on: v.z < 1 && Math.abs(v.x) < 0.97 && v.y > -1 && v.y < 1.25 }; });
    const tg = shot.t ? ST.LOC[shot.t] : shot.join ? MS.at(GR[4][0], GR[4][1]) : onCity ? MS.SF : shot.race ? ST.pose(FIN, 0, 1) : ST.LOC[5];
    for (const l of proj) { if (l.kind === 'dist' && l.y0 < 64) { l.x += 86; l.y = Math.max(44, l.y0 + 48); } else l.y = Math.max(64, l.y0); }
    if (!top && !q.get('nohud')) window.Hud.draw({ n, shot, labels: proj, player: [px, pz, P.a], rival: RP ? [RP.x, RP.z] : null, comps: extra.filter(e => e.comp).map(e => [e.x, e.z]), city: !!nearCity, target: shot.hud.done ? null : [tg.x, tg.z], kmh: shot.kmh });
    renderer.render(scene, cam);
    const miss = Core.MODELS.map(m => m.id).filter(id => !used.has(id));
    window.__info = { slika: n, stozci: sc.steza && sc.steza.cones, prazna: nFree, cars: nCars, mix: nPass + '/' + total + ' osebnih (' + Math.round(100 * nPass / total) + ' %)', manjka: miss.join(','), ostali: other.length + '+' + long.length + '+1', calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
    window.__ready = true;
  }
})();
