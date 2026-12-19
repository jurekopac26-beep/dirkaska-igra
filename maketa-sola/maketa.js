/* Maketa »Šola vožnje«: avti, oznake lokacij, puščice, kamera za avtom in 12 slik (?slika=1…12). */
(function () {
  'use strict';
  const S = window.Scena, ST = window.Steza, V3 = THREE.Vector3, PI = Math.PI;
  const LINE = ST.LINE, LOCI = ST.LOCI, RACE = ST.RACE, GRID = ST.GRID;
  const q = new URLSearchParams(location.search);
  const MINT = 0x3dffd0, AMBER = 0xffb020, W = 1600, H = 900;
  const PLAYER = { id: 'kaze', col: 0xe8261c }, RIVAL = { id: 'strega', col: 0x1c7bff };
  // parkirana vozila: vsak model iz igre vsaj enkrat; osebni 80 %, ostali (tovorni, terenski, dirkalni, posebni) 20 %
  const PASS = ['kaze', 'vortex', 'sokol', 'panter', 'jelen', 'lisica', 'sakal', 'merjasec', 'ris', 'pico', 'p206', 'miska', 'kolibri', 'raketa', 'levs', 'levk', 'osa', 'kuna',
    'strega', 'perun', 'skorpijon', 'modras', 'kondor', 'rally', 'lev', 'zmaj', 'gams', 'muscle', 'jastreb', 'gad', 'blisk', 'ev', 'jezek', 'vidra'];
  const LONG = ['titan', 'kamen', 'tur', 'predsednik', 'goljat', 'cisterna'], TANKER = 'zrcalni', SHORT = ['pico', 'p206', 'miska', 'kolibri', 'osa', 'kuna'];
  // svetle, žive barve (nobene črne ali zelo temne)
  const PARK_COLS = [0xe53a2f, 0xff7a1a, 0xffc61a, 0xf2e23a, 0x9bd62f, 0x3cc45a, 0x1fc7a8, 0x2ec4f0, 0x2f8bf2, 0x6a6cf5, 0xa55cf0, 0xf05ab4, 0xff8fa8, 0xf5f5f0, 0xcdd5dc, 0x8fd8ff, 0xffa24a, 0x58e0c0];

  /* 12 slik. Na parkirišču: at = [x, z] ob poti šole (smer iz poti). Na stezi: u = razdalja od štartne črte, s = odmik od sredine, dir = -1 pri dirki nazaj. */
  const SHOTS = {
    1: { at: [-56, 33], kmh: 0, t: 1, st: 'active', hud: { m: 1, txt: 'Zapelji do svetlečega kroga.', ico: 'S' } },
    2: { at: [-2.2, 33], kmh: 24, t: 2, st: 'new', air: 'N', hud: { m: 2, txt: 'Odlično! Zavij levo in zapelji do naslednjega kroga.', ico: 'L', toast: 'Lokacija 1 dosežena' } },
    3: { at: [2.2, 23], kmh: 18, t: 2, st: 'active', air: 'E', hud: { m: 2, txt: 'Zavij desno med parkirane avtomobile.', ico: 'R' } },
    4: { at: [27, 16.5], kmh: 32, t: 3, st: 'new', hud: { m: 3, txt: 'Počasi med parkiranimi avtomobili. Ne dotakni se jih!', ico: 'S', toast: 'Lokacija 2 dosežena' } },
    5: { at: [63, 3.7], kmh: 28, t: 3, st: 'active', hud: { m: 3, txt: 'Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.', ico: 'R' } },
    6: { at: [119.2, 20], kmh: 30, t: 4, st: 'new', hud: { m: 4, txt: 'Še en krog: zapelji okoli njega do izhoda.', ico: 'L', toast: 'Lokacija 3 dosežena' } },
    7: { at: [85.8, -27.5], kmh: 22, t: 5, st: 'new', hud: { m: 5, txt: 'Med kupoma slame do vrat dirkališča.', ico: 'S', toast: 'Lokacija 4 dosežena' } },
    8: { at: [83.2, -41.5], kmh: 35, t: 5, st: 'active', hud: { m: 5, txt: 'Skozi vrata na štartno črto dirkališča.', ico: 'F' } },
    9: { u: 62, s: 0.8, dir: 1, kmh: 74, t: 6, st: 'active', hud: { m: 6, txt: 'Steza je zavita in nagnjena. Na koncu te čaka sotekmovalec.', ico: 'L', strip: GRID - 62, toast: 'Lokacija 5 dosežena' } },
    10: { u: GRID, s: 2.6, dir: -1, kmh: 0, rival: [GRID, -2.6], rivalTag: 'SOTEKMOVALEC', lights: 3, race: true, hud: { m: 7, txt: 'Dirka nazaj: 300 m do cilja. Premagaj sotekmovalca!', ico: 'F', count: 3, race: { me: 0, him: 0, t: '0,00' } } },
    11: { u: 84, s: 2.4, dir: -1, kmh: 97, rival: [84.4, -2.4], rivalTag: 'SOTEKMOVALEC', race: true, hud: { m: 7, txt: 'Zadnji, nagnjen ovinek! Do cilja še 86 m.', ico: 'R', race: { me: 214, him: 213, t: '8,41', gap: '+0,05 s' } } },
    12: { u: -10, s: 2.6, dir: -1, kmh: 112, rival: [-1.5, -2.6], race: true, hud: { m: 7, done: true, race: { me: 300, him: 291, t: '12,36', gap: '+0,27 s' } } }
  };
  const NS = 12;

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
    const P = shot.at ? routePose(shot.at, shot.da) : ST.pose(shot.u, shot.s, shot.dir);
    if (!shot.at) P.idx = shot.dir > 0 ? LOCI[5] + Math.round(shot.u / 0.5) : Math.max(0, Math.round((GRID - shot.u) / 0.5));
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
    let rival = null, RP = null; if (shot.rival) { rival = makeCar(RIVAL.id, RIVAL.col); RP = ST.pose(shot.rival[0], shot.rival[1], -1); put(rival.grp, RP); }

    // zasedenost in izbira modelov: enaka na vseh slikah (neodvisna od položaja igralca)
    const pass = PASS.filter(MOD), long = LONG.filter(MOD), other = Core.MODELS.map(m => m.id).filter(id => !pass.includes(id) && !long.includes(id) && id !== TANKER);
    for (let i = pass.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = pass[i]; pass[i] = pass[j]; pass[j] = t; }
    const occ = [];
    for (const b of sc.bays) {
      const r = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd();
      const fillP = b.kind === 'truck' ? 0.72 : b.kind === 'ev' ? 0.6 : b.kind === 'chair' ? 0.3 : b.kind === 'leaf' ? 0.72 : 0.74;
      if (r <= fillP) occ.push({ b, r, r2, r3, r4, id: null });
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
    // velika cisterna z dvema cisternama: vedno na istem mestu (zahodni krak križišča)
    { const v = makeCar(TANKER, 0xffc61a), T = ST.TANK; brightCab(v, 0xffc61a); place(v.grp, T.x - (v.rig ? v.rig.x1 : 3), T.z, T.a); nCars++; }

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
    if (!top) {
      if (shot.race) { if (!shot.hud.done) groundArrows(RACE, P.idx + 12, RACE.length - 26, 8, 1.15, 26); }
      else if (shot.t) groundArrows(LINE, P.idx + 11, LOCI[shot.t] - 9, 7, shot.at ? 0.9 : 1.15, 28);
      if (shot.air === 'N') for (let k = 0; k < 3; k++) airArrow(7.4, 3.3, 35.4 - k * 2.9, -PI / 2, 1.2, 0.62);   // nad zaporo iz stožcev: zavij levo
      if (shot.air === 'E') for (let k = 0; k < 3; k++) airArrow(-3.6 + k * 2.9, 3.3, 11.2, 0, 1.2, -0.62);      // nad zaporo iz stožcev: zavij desno
    }

    /* --- luči na štartnem loku dirke --- */
    scene.updateMatrixWorld(true);
    if (shot.lights != null) sc.lights.forEach((m, k) => { const on = k < shot.lights; m.material.color.setHex(on ? 0xff2a1e : 0x4a1512); if (on) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sc.TX.glow, color: 0xff3a2a, transparent: true, opacity: 0.9, depthWrite: false, blending: add })); s.scale.set(2.6, 2.6, 1); m.getWorldPosition(s.position); scene.add(s); } });

    /* --- kamera za avtom: iste številke kot v igri (30 m, naklon 0,63 rad, zorni kot 46°, pogled 8,5 m pred avto) --- */
    const cam = new THREE.PerspectiveCamera(46, W / H, 1, 900), fl = Math.hypot(P.f.x, P.f.z) || 1, fx = P.f.x / fl, fz = P.f.z / fl, D = 30, PT = 0.63, AH = 8.5, py = P.y || 0;
    const tx = px + fx * AH, tz = pz + fz * AH;
    if (top) { const hh = parseFloat(top) || 150, cx = parseFloat(q.get('x') || px), cz = parseFloat(q.get('z') || pz); cam.position.set(cx, hh, cz + 0.01); cam.lookAt(cx, 0, cz); }
    else { cam.position.set(tx - fx * D * Math.cos(PT), py + D * Math.sin(PT), tz - fz * D * Math.cos(PT)); cam.lookAt(tx, py, tz); }
    cam.updateMatrixWorld(); sc.aimSun(px + fx * 22, pz + fz * 22);

    if (shot.rivalTag && rival) labels.push({ kind: 'tag', pos: new V3(RP.x, RP.y + 3.2, RP.z), txt: shot.rivalTag });
    if (rival && !shot.hud.done) labels.push({ kind: 'me', pos: new V3(px, py + 3.0, pz), txt: 'TI' });
    renderer.render(scene, cam);
    const proj = labels.map(l => { const v = l.pos.clone().project(cam); return { kind: l.kind, txt: l.txt, x: (v.x * 0.5 + 0.5) * W, y: 0, y0: (-v.y * 0.5 + 0.5) * H, on: v.z < 1 && Math.abs(v.x) < 0.97 && v.y > -1 && v.y < 1.25 }; });
    const tg = shot.t ? ST.LOC[shot.t] : ST.LOC[5];
    for (const l of proj) { if (l.kind === 'dist' && l.y0 < 64) { l.x += 86; l.y = Math.max(44, l.y0 + 48); } else l.y = Math.max(64, l.y0); }
    if (!top && !q.get('nohud')) window.Hud.draw({ n, shot, labels: proj, player: [px, pz, P.a], rival: RP ? [RP.x, RP.z] : null, target: shot.hud.done ? null : [tg.x, tg.z], kmh: shot.kmh });
    renderer.render(scene, cam);
    const miss = Core.MODELS.map(m => m.id).filter(id => !used.has(id));
    window.__info = { slika: n, cars: nCars, mix: nPass + '/' + total + ' osebnih (' + Math.round(100 * nPass / total) + ' %)', manjka: miss.join(','), ostali: other.length + '+' + long.length + '+1', calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
    window.__ready = true;
  }
})();
