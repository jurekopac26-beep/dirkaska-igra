/* Šola vožnje – maketa: elementi na vozišču, ki jih avto lahko zbije. Samo konceptna slika, koda igre ni spremenjena.
   Glavni element je oranžen upogljiv stebriček (1 m, tanek valj na majhnem podstavku, dva bela odsevna pasova),
   za popestritev še nekaj oranžno-belih sodov in nizkih plastičnih ločilnih blokov. Brez napisov, znakov in znamk.
   Vse je ena združena mreža z barvami oglišč (en klic risanja in en v senci), zato se število klicev skoraj ne spremeni.

   Stanje je določeno samo z napredkom avta po poti (odsek, metri) in z voženo črto, zato se slike in časovnica ujemajo:
   - stebriček je »ob črti«, če je od vožene črte oddaljen največ 1,3 m;
   - zbit je, če je od črte oddaljen manj kot 1,0 m (avto gre čezenj), od ostalih ob črti pa približno vsak četrti
     (izbira s stalnim semenom: voznik ga je oplazil);
   - pred avtom stoji pokonci; od trenutka, ko ga doseže odbijač, 4,8 m vožnje leti (nagnjen, rahlo dvignjen, ob avtu);
     potem leži na asfaltu nekaj metrov naprej in vstran od vožene črte.
   Zbit stebriček avta ne ustavi in ne upočasni. */
(function () {
  'use strict';
  const V3 = THREE.Vector3, PI = Math.PI;
  const NEAR = 1.3, HIT = 1.0, D0 = -2.3, FLY = 4.8;   // ob črti, zanesljivo zbit, odbijač pred sredino avta, dolžina leta (m vožnje)
  const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const OR = col(0xff6a13), WH = col(0xf6f5f0), DK = col(0x3a3d42), RD = col(0xf0502a);

  /* ---- oblike v lastnih koordinatah: os y je os stebrička, izhodišče je sredina dna ---- */
  function tube(o, r0, y0, r1, y1, n, c, ph) {
    for (let i = 0; i < n; i++) {
      const a0 = (i + (ph || 0)) / n * 2 * PI, a1 = (i + 1 + (ph || 0)) / n * 2 * PI, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const A = [r0 * c0, y0, r0 * s0, c0, s0], B = [r0 * c1, y0, r0 * s1, c1, s1], C = [r1 * c1, y1, r1 * s1, c1, s1], D = [r1 * c0, y1, r1 * s0, c0, s0];
      for (const v of [A, D, C, A, C, B]) { o.p.push(v[0], v[1], v[2]); o.n.push(v[3], 0, v[4]); o.c.push(c[0], c[1], c[2]); }
    }
  }
  function cap(o, r, y, n, c, up, ph) {
    for (let i = 0; i < n; i++) {
      const a0 = (i + (ph || 0)) / n * 2 * PI, a1 = (i + 1 + (ph || 0)) / n * 2 * PI, P0 = [r * Math.cos(a0), y, r * Math.sin(a0)], P1 = [r * Math.cos(a1), y, r * Math.sin(a1)];
      for (const v of up ? [[0, y, 0], P1, P0] : [[0, y, 0], P0, P1]) { o.p.push(v[0], v[1], v[2]); o.n.push(0, up ? 1 : -1, 0); o.c.push(c[0], c[1], c[2]); }
    }
  }
  function quad(o, A, B, C, D, c) {   // ravna ploskev, normala obrnjena stran od osi y skozi izhodišče (oz. navzgor)
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const mx = (A[0] + C[0]) / 2, mz = (A[2] + C[2]) / 2, out = nx * mx + nz * mz + ny * 0.2 >= 0;
    const T = out ? [A, B, C, A, C, D] : [A, C, B, A, D, C]; if (!out) { nx = -nx; ny = -ny; nz = -nz; }
    for (const v of T) { o.p.push(v[0], v[1], v[2]); o.n.push(nx, ny, nz); o.c.push(c[0], c[1], c[2]); }
  }
  const SHAPE = [null, null, null, null];
  function shapes() {
    // 0: stebriček – temen podstavek, oranžen valj, dva bela odsevna pasova
    let o = { p: [], n: [], c: [] };
    tube(o, 0.19, 0, 0.17, 0.06, 8, DK); cap(o, 0.17, 0.06, 8, DK, true); cap(o, 0.19, 0, 8, DK, false);
    for (const b of [[0.06, 0.50, OR], [0.50, 0.62, WH], [0.62, 0.72, OR], [0.72, 0.84, WH], [0.84, 1.0, OR]]) tube(o, 0.085, b[0], 0.085, b[1], 6, b[2]);
    cap(o, 0.085, 1.0, 6, OR, true); SHAPE[0] = o;
    // 1: sod – oranžno-beli pasovi, temen obroč na dnu
    o = { p: [], n: [], c: [] };
    tube(o, 0.34, 0, 0.32, 0.08, 10, DK); cap(o, 0.34, 0, 10, DK, false);
    for (const b of [[0.08, 0.26, OR], [0.26, 0.42, WH], [0.42, 0.60, OR], [0.60, 0.76, WH], [0.76, 0.96, OR]]) tube(o, 0.29, b[0], 0.29 - (b[1] > 0.9 ? 0.02 : 0), b[1], 10, b[2]);
    cap(o, 0.27, 0.96, 10, OR, true); SHAPE[1] = o;
    // 2 in 3: nizek ločilni blok (oranžno-rdeč, bel), daljša os je x
    for (let k = 0; k < 2; k++) {
      o = { p: [], n: [], c: [] }; const c = k ? WH : RD, a = 0.5, b = 0.21, h = 0.36, a2 = 0.46, b2 = 0.12;
      const P = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a2, h, -b2], [a2, h, -b2], [a2, h, b2], [-a2, h, b2]];
      quad(o, P[0], P[1], P[5], P[4], c); quad(o, P[1], P[2], P[6], P[5], c); quad(o, P[2], P[3], P[7], P[6], c); quad(o, P[3], P[0], P[4], P[7], c); quad(o, P[4], P[5], P[6], P[7], c);
      SHAPE[2 + k] = o;
    }
  }
  const LIE = [[95.7 * PI / 180, 0.19], [92.4 * PI / 180, 0.34], [0, 0], [0, 0]];   // kot in višina izhodišča, ko element leži

  /* ---- razpored: [odsek, metri po odseku, prečni odmik, vrsta]; odsek 0 parkirišče, 1 steza, 2 mesto ---- */
  function plan(lat, S) {
    const L = [];   // naključne vrednosti so odvisne samo od mesta elementa (lastno seme, skupni generator scene ostane nedotaknjen)
    const add = (st, x, s, kind, yaw) => { const rnd = S.mulberry((51907 + st * 73856093 ^ Math.round(x * 10) * 19349663 ^ Math.round((s + 20) * 100) * 83492791) >>> 0); rnd(); L.push({ st, x, s, kind: kind || 0, yaw: yaw || 0, r1: rnd(), r2: rnd(), r3: rnd(), r4: rnd() }); };
    const lot = (k, s, kind, yaw) => add(0, k / 2, s, kind, yaw);                 // k = indeks točke poti šole (0,5 m)
    const trk = (u, ds, kind, yaw) => add(1, u, lat(1, u) + ds, kind, yaw);       // odmik od vožene črte
    const tra = (u, s, kind, yaw) => add(1, u, s, kind, yaw);                     // odmik od sredine steze
    const cty = (d, t, kind, yaw) => add(2, d, t, kind, yaw);
    const Q = PI / 2;

    /* parkirišče: vse znotraj koridorja stožcev (±5 m), krogi lokacij so prosti vsaj 6 m */
    lot(34, -1.28); lot(48, 1.28); lot(62, -0.9); lot(76, 1.28);                                   // slalom na prvi ravnini
    for (const k of [118, 123, 128, 133]) lot(k, -3.2); lot(126, -0.9);                         // S-ovinek: notranji rob
    for (const k of [140, 145, 150]) lot(k, 3.2);
    lot(182, -2.7, 1); lot(182, 2.7, 1);                                                        // vrata iz sodov
    lot(192, 1.28); lot(202, -1.28); lot(212, 1.28); lot(222, -1.28);                               // slalom
    for (const k of [232, 242, 252, 262]) lot(k, -3.2); lot(257, -0.88);                        // levi ovinek: notranji rob
    lot(277, -4.4, 2, Q); lot(277, -3.3, 3, Q); lot(277, -2.2, 2, Q);                           // črta čez del pasu
    for (const k of [292, 304, 316, 328, 340]) lot(k, 3.2); lot(351, 0.88);                     // desni ovinek
    lot(397, -2.7, 1); lot(397, 2.7, 1);
    for (const k of [405, 420, 435, 450, 465, 480]) lot(k, -3.3); lot(428, -0.85);              // dolg levi ovinek okrog krožnega otoka
    for (const k of [508, 520, 532, 544]) lot(k, 3.2); lot(547, 0.88);                          // desni ovinek pred ravnino do vrat
    lot(588, -1.28); lot(598, 1.28);

    /* steza: štartna črta (u = 0), štartna mesta (u 245–302) in cilj (od u 775) so prosti */
    trk(13, -2.7, 1); trk(13, 2.7, 1);
    for (const u of [38, 47, 56, 65, 74, 83, 92, 101, 110]) trk(u, u === 56 ? -0.86 : -1.25);  // nagnjeni krožni ovinek: vrsta ob notranji strani vožene črte
    tra(150, -5.2, 2, Q); tra(150, -4.1, 3, Q); tra(150, -3.0, 2, Q);
    trk(165, 0.88); trk(172, -1.28); trk(179, 1.28); trk(186, -1.28); trk(193, 1.28);               // slalom v šikani
    trk(204, -2.7, 1); trk(204, 2.7, 1);
    for (const u of [210, 216, 222, 228, 234, 240]) tra(u, -4.9);
    for (const u of [312, 319, 326, 333, 340, 347]) trk(u, -1.25);                              // dirka: ločnica med pasovoma
    for (const u of [376, 383, 390, 397, 404]) trk(u, u === 397 ? 0.93 : u === 404 ? 0.9 : 1.2); // desni ovinek: teme
    for (const u of [443, 453, 463, 473, 483, 493, 503]) trk(u, u === 473 || u === 503 ? -0.86 : -1.25); // lasnica: ločnica
    for (const u of [445, 460, 475, 490, 505]) tra(u, 4.9);                                     // lasnica: zunanji rob
    trk(550, -2.5, 1); trk(550, 2.5, 1);
    for (const u of [600, 607, 614, 621, 628]) trk(u, u === 621 ? 0.9 : 1.2);
    trk(700, -2.5, 1); trk(700, 2.5, 1);
    for (const u of [720, 727, 734, 741, 748, 755]) trk(u, -1.25);

    /* mesto: samo med križišči (d 20–492), štartna in ciljna črta ter križišča so prosti */
    for (const d of [24, 164, 272, 416]) { cty(d, -6.5, 1); cty(d, 0, 1); cty(d, 6.5, 1); }     // vrata iz sodov na začetku ulice
    for (const d of [42, 56, 70, 84, 141, 147, 178, 192, 206, 286, 344, 358, 430, 444, 458]) cty(d, 0);   // sredinska ločnica
    cty(96, -2.85); cty(96, -0.75);                                                             // vrata pred križiščem
    cty(232, 0.75); cty(232, 2.85);
    cty(300, 2.85); cty(310, 0.45); cty(320, 2.85); cty(330, 0.45);                             // slalom
    cty(372, 0.75); cty(372, 2.85);
    cty(478, 0.75); cty(478, 2.85);
    for (const d of [50, 56, 62, 186, 192, 198, 440, 446, 452]) cty(d, 6.1);                    // rob ob parkiranih avtih
    cty(98, 6.3, 2, 0.5); cty(99, 7.2, 3, 0.5); cty(100, 8.1, 2, 0.5);                          // zapora parkirnega pasu pred križiščem
    cty(228, -6.3, 2, -0.5); cty(229, -7.2, 3, -0.5); cty(230, -8.1, 2, -0.5);
    cty(373, -6.3, 2, -0.5); cty(374, -7.2, 3, -0.5); cty(375, -8.1, 2, -0.5);
    return L;
  }

  function build(o) {
    const ST = window.Steza, MS = window.Mesto, S = window.Scena, LINE = ST.LINE, LOCI = ST.LOCI;
    if (!SHAPE[0]) shapes();
    const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
    const pst = o.prog[0], px = o.prog[1];
    // vožena črta; pri sliki z ročno postavljenim avtom se v bližini avta prilagodi njegovemu odmiku
    const d0 = o.shotLat != null ? o.shotLat - o.lat(pst, px) : 0;
    const drv = (st, x) => o.lat(st, x) + (d0 && st === pst ? d0 * (1 - sm((Math.abs(x - px) - 6) / 14)) : 0);
    function at(st, x, s) {
      if (st === 0) {
        const k = Math.max(0, Math.min(LOCI[5] - 1.001, x * 2)), i = Math.floor(k), t = k - i, a = LINE[i], b = LINE[i + 1], p0 = LINE[Math.max(0, i - 2)], p1 = LINE[Math.min(LINE.length - 1, i + 3)], h = Math.atan2(p1.z - p0.z, p1.x - p0.x);
        const f = new V3(Math.cos(h), 0, Math.sin(h)), r = new V3(-Math.sin(h), 0, Math.cos(h));
        return { x: a.x + (b.x - a.x) * t + r.x * s, y: 0, z: a.z + (b.z - a.z) * t + r.z * s, f, up: new V3(0, 1, 0), r };
      }
      return st === 1 ? ST.pose(x, s, 1) : MS.at(x, s);
    }
    const P = plan(o.lat, S), pos = [], nor = [], colr = [], list = [], warn = [], n = { parkirisce: 0, steza: 0, mesto: 0, stebricki: 0, sodi: 0, bloki: 0 };
    let count = 0, total = 0;
    const cars = (o.cars || []).filter(c => c && c.f), pl = o.player;
    const inCar = (c, x, z, hl, hw) => { const dx = x - c.x, dz = z - c.z, lo = dx * c.f.x + dz * c.f.z, la = -dx * c.f.z + dz * c.f.x; return Math.abs(lo) < hl && Math.abs(la) < hw ? la : null; };
    for (const it of P) {
      n[['parkirisce', 'steza', 'mesto'][it.st]]++; n[it.kind === 0 ? 'stebricki' : it.kind === 1 ? 'sodi' : 'bloki']++;
      const dl = it.s - drv(it.st, it.x), clip = Math.abs(dl) < HIT || Math.abs(dl) <= NEAR && it.r1 < 0.25;
      const dlt = it.s - o.lat(it.st, it.x); if (Math.abs(dlt) < HIT || Math.abs(dlt) <= NEAR && it.r1 < 0.25) total++;
      if (it.kind && Math.abs(dlt) <= NEAR) warn.push('ob črti: vrsta ' + it.kind + ' odsek ' + it.st + ' x ' + it.x);
      const D = it.st < pst ? 1e6 : it.st > pst ? -1e6 : px - it.x;
      let p, X, Y, state = 0, h = 0.012;
      if (!clip || D < D0) { p = at(it.st, it.x, it.s); Y = p.up.clone(); X = p.f.clone().multiplyScalar(Math.cos(it.yaw)).addScaledVector(p.r, Math.sin(it.yaw)); }
      else {
        count++;
        const tau = Math.min(1, (D - D0) / FLY), e = 1 - (1 - tau) * (1 - tau), sg = Math.abs(dl) < 0.2 ? (it.r3 < 0.5 ? -1 : 1) : Math.sign(dl), Ff = 3.6 + 2.4 * it.r2;
        const sF = drv(it.st, it.x + Ff) + sg * (1.6 + 0.9 * it.r3), L = LIE[it.kind];
        p = at(it.st, it.x + Ff * e, it.s + (sF - it.s) * e);
        const phi = sg * (15 + 60 * it.r4) * PI / 180, th = L[0] * e, hd = p.f.clone().multiplyScalar(Math.cos(phi)).addScaledVector(p.r, Math.sin(phi));
        h = 0.012 + L[1] * tau + (it.kind > 1 ? 0.12 : 0.46) * Math.sin(PI * tau);
        if (it.kind > 1) { Y = p.up.clone(); X = hd; }
        else { Y = p.up.clone().multiplyScalar(Math.cos(th)).addScaledVector(hd, Math.sin(th)); X = hd.clone().multiplyScalar(Math.cos(th)).addScaledVector(p.up, -Math.sin(th)); }
        state = tau < 1 ? 1 : 2;
        // zbit element ne sme ležati v igralčevem avtu: odmakne se vstran
        if (pl && pl.f) { const la = inCar(pl, p.x, p.z, 2.35, 1.12); if (la != null) { const m = ((la < 0 ? -1 : 1) * 1.12 - la); p.x += -pl.f.z * m; p.z += pl.f.x * m; } }
      }
      const ox = p.x + p.up.x * h, oy = p.y + p.up.y * h, oz = p.z + p.up.z * h;
      list.push({ st: it.st, x: it.x, s: it.s, kind: it.kind, dl: +dl.toFixed(2), state, wx: +ox.toFixed(1), wz: +oz.toFixed(1), D: Math.abs(D) > 1e5 ? null : +D.toFixed(1) });
      if (cars.some(c => inCar(c, ox, oz, 2.75, 1.2) != null)) continue;                                     // pod drugim avtom se ne riše
      if (it.st === 2 && it.kind > 1 && MS.PARKED.some(b => Math.hypot(b.x - ox, b.z - oz) < 3.4)) continue;   // blok ne stoji v parkiranem avtu
      const Z = new V3().crossVectors(X, Y), sh = SHAPE[it.kind === 2 ? 2 + (list.length & 1) : it.kind], sp = sh.p, sn = sh.n;
      for (let i = 0; i < sp.length; i += 3) {
        pos.push(ox + X.x * sp[i] + Y.x * sp[i + 1] + Z.x * sp[i + 2], oy + X.y * sp[i] + Y.y * sp[i + 1] + Z.y * sp[i + 2], oz + X.z * sp[i] + Y.z * sp[i + 1] + Z.z * sp[i + 2]);
        nor.push(X.x * sn[i] + Y.x * sn[i + 1] + Z.x * sn[i + 2], X.y * sn[i] + Y.y * sn[i + 1] + Z.y * sn[i + 2], X.z * sn[i] + Y.z * sn[i + 1] + Z.z * sn[i + 2]);
      }
      for (let i = 0; i < sh.c.length; i++) colr.push(sh.c[i]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    n.vsi = P.length; n.zbiti = count; n.zbitiSkupaj = total; n.trikotniki = pos.length / 9;
    return { mesh, count, total, n, list, warn };
  }
  window.Stebricki = { build };
})();
