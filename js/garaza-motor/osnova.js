/* Garaža: osnova za motorje pod haubo (samo garaza.html). Pogodba za seje vozil: docs/motorji.md.
   Motor vozila je v js/garaza-motor/<id>.js: window.GarazaMotorji['<id>'] = function (M) { ... }. Prazna datoteka (null) = samodejni motor vrste vozila.
   Tu je:
   - izmerjena odprtina pod haubo: mreža stolpcev po 2 cm pod zaprto haubo, v vsakem dno (najvišja ploskev pod haubo) in strop (spodnja stran haube),
   - gradniki delov (motor vseh vrst, hladilnik, turbo, filter, akumulator, čip, vzmeti, posode, cevi …),
   - motorni prostor: stene po robu odprtine in dno, nič nad robom blatnikov in maske (korito),
   - postavljanje: del se spusti na dno ali na dele pod njim, po potrebi pomanjša, in nikoli ne pride skozi haubo,
   - nalagalnik, obrobe delov na enem mestu (OBROBA) in pregled za test (pregled).
   Mere so v metrih v osnovni legi karoserije: x naprej, y gor, z levo (−) in desno (+). */
(function () {
  'use strict';
  const W = typeof window !== 'undefined' ? window : this;
  W.GarazaMotorji = W.GarazaMotorji || {};
  /* ---------- barve obrob delov pod haubo, po oznaki dela (P2k) ----------
     (širina črte in prsta: BAY_OBR v js/garage3d.js) */
  const OBROBA = { barve: { hauba: 0xff3b30, filter_zraka: 0xffd60a, cip: 0xbf5af2, turbo: 0x5ac8fa, akumulator: 0x30d158, vzmeti: 0xff6eb4 } };
  const CELICA = 0.02, RAZMIK = 0.012, ROB = 1, NAJMANJ = 0.5, OVOJ = 0.15;   // (celica mreže, razmik do haube in dna, rob odprtine v celicah, najmanjša pomanjšava dela, hauba čez boke: sredina toliko nad robom)
  const BARVE = { alu: 0xb4bcc6, alu2: 0x8b939d, siva: 0x5a606a, temna: 0x3a3e46, temna2: 0x2c2f36, guma: 0x26282e, jeklo: 0xc3c8cf, rja: 0xa8886c, modra: 0x2f74ff, rumena: 0xf2c61f, rdeca: 0xd8342a, bela: 0xdfe4e8, oranzna: 0xff7a1a, zelena: 0x2fae62, stena: 0x5a606b, stena2: 0x3c4048 };

  /* ---------- odprtina ---------- */
  // vzorci trikotnika (A, B, C) na ≤ korak: klic f(x, y, z)
  function vzorci(a, ia, ib, ic, korak, f) {
    const ax = a[ia], ay = a[ia + 1], az = a[ia + 2], ux = a[ib] - ax, uy = a[ib + 1] - ay, uz = a[ib + 2] - az, vx = a[ic] - ax, vy = a[ic + 1] - ay, vz = a[ic + 2] - az;
    const n = Math.max(1, Math.ceil(Math.max(Math.hypot(ux, uz), Math.hypot(vx, vz), Math.hypot(ux - vx, uz - vz), 0.35 * Math.max(Math.abs(uy), Math.abs(vy), Math.abs(uy - vy))) / korak));
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const s = i / n, t = j / n; f(ax + ux * s + vx * t, ay + uy * s + vy * t, az + uz * s + vz * t); }
  }
  // povezani kosi notranjega bloka (oglišča na istem mestu so skupaj): [{ r: [začetki trikotnikov], lo, hi, obloga }]
  function kosi(p, od, n, twin) {
    const id = new Map(), par = [], f = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }, v = new Int32Array(n);
    for (let i = 0; i < n; i++) { const q = (od + i) * 3, k = Math.round(p[q] * 2000) + '|' + Math.round(p[q + 1] * 2000) + '|' + Math.round(p[q + 2] * 2000); let j = id.get(k); if (j === undefined) { j = par.length; id.set(k, j); par.push(j); } v[i] = j; }
    for (let i = 0; i + 2 < n; i += 3) { const r = f(v[i]); par[f(v[i + 1])] = r; par[f(v[i + 2])] = r; }
    const M = new Map();
    for (let i = 0; i + 2 < n; i += 3) { const r = f(v[i]); let K = M.get(r); if (!K) M.set(r, K = { r: [], lo: [9, 9, 9], hi: [-9, -9, -9], obloga: false }); K.r.push(od + i);
      for (let j = 0; j < 3; j++) { if (twin && twin[i + j] >= 0) K.obloga = true; for (let d = 0; d < 3; d++) { const c = p[(od + i + j) * 3 + d]; if (c < K.lo[d]) K.lo[d] = c; if (c > K.hi[d]) K.hi[d] = c; } } }
    return Array.from(M.values());
  }
  /* odprtina(o): o = { p: položaji oglišč zaprte karoserije, outerN, engN, N, twin, hauba: [[od, do], …] (oglišča haube) }
     vrne { x0, x1, hw, dno(x, z), strop(x, z), sir(x), dn, st: dno in strop vsake celice, celica(i, j), vsebina: kosi preprostega motorja iz modela } */
  function odprtina(o) {
    const p = o.p, H = o.hauba, oznaka = new Uint8Array(o.N); for (const r of H) oznaka.fill(1, r[0], r[1]);
    let hz = 0, hx0 = 9, hx1 = -9; for (const r of H) for (let i = r[0] * 3; i < r[1] * 3; i += 3) { const x = p[i], z = Math.abs(p[i + 2]); if (z > hz) hz = z; if (x < hx0) hx0 = x; if (x > hx1) hx1 = x; }
    // mreža nad haubo: celica (i, j) = x, z / CELICA; I0, J0 začetek, sj širina vrste
    const I0 = Math.round(hx0 / CELICA) - 2, J0 = Math.round(-hz / CELICA) - 2, si = Math.round(hx1 / CELICA) + 3 - I0, sj = Math.round(hz / CELICA) + 3 - J0, T = new Float32Array(si * sj).fill(9), F = new Float32Array(si * sj).fill(-9), q1 = 1 / CELICA;
    // (zunanja stran pokrova, H[0], je lahko zaprta škatla: njeno dno, obrnjeno navzdol, ni strop; brez notranje plošče je dno prostora)
    const lupina = H.length === 1, navzdol = (q) => { const ux = p[q + 3] - p[q], uy = p[q + 4] - p[q + 1], uz = p[q + 5] - p[q + 2], wx = p[q + 6] - p[q], wy = p[q + 7] - p[q + 1], wz = p[q + 8] - p[q + 2], ny = uz * wx - ux * wz; return ny < -0.1 * Math.hypot(uy * wz - uz * wy, ny, ux * wy - uy * wx); };
    for (const r of H) for (let i = r[0]; i + 2 < r[1]; i += 3) if (r !== H[0] || !navzdol(i * 3)) vzorci(p, i * 3, i * 3 + 3, i * 3 + 6, CELICA * 0.5, (x, y, z) => { const k = (Math.round(x * q1) - I0) * sj + Math.round(z * q1) - J0; if (y < T[k]) T[k] = y; });
    // zajemnik na haubi, ki ni del nje: njegovo dno malo pod haubo je strop, ne dno prostora
    const T0 = T.slice(); for (let i = 0; i + 2 < o.outerN; i += 3) { if (oznaka[i]) continue; const q = i * 3; if (p[q] < hx0 || p[q] > hx1 || Math.abs(p[q + 2]) > hz || !navzdol(q)) continue;
      vzorci(p, q, q + 3, q + 6, CELICA * 0.5, (x, y, z) => { const a = Math.round(x * q1) - I0, b = Math.round(z * q1) - J0; if (a < 0 || b < 0 || a >= si || b >= sj) return; const k = a * sj + b; if (T0[k] < 9 && y < T[k] && y > T0[k] - 0.1) T[k] = y; }); }
    // kosi modela pod haubo: obloga (notranja stran pločevine, stene čez skoraj vso širino) ostane, drugo je vsebina (preprost motor, kolo, zaboj)
    const K = kosi(p, o.outerN, o.engN || 0, o.twin).filter(k => !k.r.some(i => oznaka[i])), vsebina = K.filter(k => !k.obloga && k.hi[2] - k.lo[2] < 1.2 * hz);
    if (!o.ohrani) for (const k of vsebina) for (const i of k.r) oznaka[i] = 2;
    const X0 = (I0 + 1) * CELICA, X1 = (I0 + si - 2) * CELICA, Z0 = (J0 + 1) * CELICA, Z1 = -Z0, pod = (x, y, z) => { if (x < X0 || x > X1 || z < Z0 || z > Z1) return; const k = (Math.round(x * q1) - I0) * sj + Math.round(z * q1) - J0; if (y < T[k] && y > F[k] && T[k] < 9) F[k] = y; };
    for (let i = 0; i + 2 < o.N; i += 3) { if (oznaka[i]) continue; const q = i * 3;
      const ax = p[q], bx = p[q + 3], cx = p[q + 6]; if ((ax < X0 && bx < X0 && cx < X0) || (ax > X1 && bx > X1 && cx > X1)) continue;
      const az = p[q + 2], bz = p[q + 5], cz = p[q + 8]; if ((az < Z0 && bz < Z0 && cz < Z0) || (az > Z1 && bz > Z1 && cz > Z1)) continue;
      vzorci(p, q, q + 3, q + 6, CELICA * 0.7, pod); }
    if (lupina) for (let i = H[0][0]; i + 2 < H[0][1]; i += 3) if (navzdol(i * 3)) vzorci(p, i * 3, i * 3 + 3, i * 3 + 6, CELICA * 0.7, pod);
    // odprto do tal (šasija velikih terencev): stolpec, ki ima v vseh štirih smereh dno, dobi najnižje od teh
    const F0 = F.slice(), blizu = (k, d, n) => { for (let a = 1; a <= n; a++) { const f = F0[k + a * d]; if (f > -9) return f; } return 9; };
    for (let i = 1; i < si - 1; i++) for (let j = 1; j < sj - 1; j++) { const k = i * sj + j; if (T[k] === 9 || F0[k] > -9) continue; const s = [blizu(k, 1, sj - 1 - j), blizu(k, -1, j), blizu(k, sj, si - 1 - i), blizu(k, -sj, i)]; if (Math.max(...s) < 9) F[k] = Math.min(...s); }
    // stolpci z dovolj višine; rob haube (ROB celic) odpade; ostane največji povezani kos
    const S = new Uint8Array(si * sj); for (let i = ROB; i < si - ROB; i++) for (let j = ROB; j < sj - ROB; j++) { const k = i * sj + j; if (T[k] === 9 || F[k] === -9 || T[k] - F[k] <= 0.07) continue; let g = 1; for (let a = -ROB; g && a <= ROB; a++) for (let b = -ROB; g && b <= ROB; b++) if (T[k + a * sj + b] === 9) g = 0; S[k] = g; }
    let best = []; for (let k = 0; k < S.length; k++) { if (S[k] !== 1) continue; const L = [k]; S[k] = 2; for (let i = 0; i < L.length; i++) for (const d of [sj, -sj, 1, -1]) { const q = L[i] + d; if (S[q] === 1) { S[q] = 2; L.push(q); } } if (L.length > best.length) best = L; }
    // rob karoserije: kjer se zaprta hauba dotika blatnikov (v vsaki vrsti) in maske; nad njim ni nobenega dela (OVOJ: hauba, ki sega čez boke: tam je meja samo ona)
    const V = new Float32Array(si * sj).fill(-9), rob = new Float32Array(si).fill(9), naprej = hx0 + hx1 > 0; let maska = 9, sred = -9;
    for (let i = H[0][0]; i + 2 < H[0][1]; i += 3) if (!navzdol(i * 3)) vzorci(p, i * 3, i * 3 + 3, i * 3 + 6, CELICA * 0.5, (x, y, z) => { const k = (Math.round(x * q1) - I0) * sj + Math.round(z * q1) - J0; if (y > V[k]) V[k] = y; });
    for (let i = 0; i < si; i++) { let a = 0, b = sj - 1; while (a < sj && V[i * sj + a] === -9) a++; while (b > a && V[i * sj + b] === -9) b--; if (a < b) { rob[i] = Math.min(V[i * sj + a], V[i * sj + b]); } }
    let ov = 0, vr = 0; for (let i = 2; i < si - 2; i++) { const m = V[i * sj - J0]; if (rob[i] === 9 || m === -9) continue; vr++; if (m - rob[i] > OVOJ) ov++; } const ovoj = ov > 0.4 * vr;
    for (let n = 0; n < si && sred === -9; n++) { sred = V[(naprej ? si - 1 - n : n) * sj - J0]; if (sred > -9) maska = sred; }
    if (!ovoj) for (let i = 0; i < si; i++) { const d = naprej ? hx1 - (i + I0) * CELICA : (i + I0) * CELICA - hx0, m = Math.min(rob[i], maska + Math.max(0, d - 0.14) * 0.5) - 0.005; for (let j = 0; j < sj; j++) { const k = i * sj + j; if (T[k] < 9 && T[k] > m) T[k] = m; } }
    const dn = new Float32Array(si * sj).fill(NaN), prazno = [], lo = new Float32Array(si).fill(9), hi = new Float32Array(si).fill(-9); let x0 = 9, x1 = -9, hw = 0, vis = 0;
    for (const k of best) { const i = Math.floor(k / sj), x = (i + I0) * CELICA, z = (k - i * sj + J0) * CELICA; dn[k] = F[k]; if (F0[k] === -9) prazno.push(k); if (x < x0) x0 = x; if (x > x1) x1 = x; if (Math.abs(z) > hw) hw = Math.abs(z); if (z < lo[i]) lo[i] = z; if (z > hi[i]) hi[i] = z; if (T[k] - F[k] > vis) vis = T[k] - F[k]; }
    // (celica(i, j): mesto v mreži ali −1 zunaj odprtine; dn: dno, NaN zunaj; st: strop)
    const celica = (i, j) => { i -= I0; j -= J0; if (i < 0 || j < 0 || i >= si || j >= sj) return -1; const k = i * sj + j; return dn[k] === dn[k] ? k : -1; }, naj = (x, z) => celica(Math.round(x * q1), Math.round(z * q1));
    return { x0, x1, hw, vis, ovoj, maska, rob: (x) => { const i = Math.round(x * q1) - I0; return i < 0 || i >= si || rob[i] === 9 ? null : rob[i]; }, celic: best.length, vsebina, dn, st: T, I0, J0, sj, prazno, celica, ce: (x, z) => { const k = naj(x, z || 0); return k < 0 ? null : [dn[k], T[k]]; },
      dno: (x, z) => { const k = naj(x, z || 0); return k < 0 ? null : dn[k]; }, strop: (x, z) => { const k = naj(x, z || 0); return k < 0 ? null : T[k]; },
      sir: (x) => { const i = Math.round(x * q1) - I0; return i < 0 || i >= si || hi[i] < lo[i] ? 0 : Math.max(0, Math.min(-lo[i], hi[i])); } };
  }

  /* vhod(U, M, p, PT, dead): podatki karoserije za sestavi (v garaži in v testu isti). U: geometry.userData, M: model igre, p: položaji oglišč
     ZAPRTE karoserije, PT: Core.partsOf(M), dead: odpadli deli. null: vozilo nima pokrova z motornim prostorom iz modela */
  const POKROV = { blisk: 1, bizon: 1 }, VES = { bizon: 1 };   // (kot LID_COVER in LID_INNER v js/garage3d.js)
  function vhod(U, M, p, PT, dead) {
    const R = U && U.ranges; if (!U || !U.kit || !R || !U.engN) return null; const nm = !R.hood && (U.ownBay || POKROV[M.id]) ? 'cover' : 'hood', H = R[nm]; if (!H || !(H.o[1] > H.o[0])) return null;
    const hauba = [H.o, H.i]; for (const n in R) if (PT && PT[n] && PT[n].on === nm && !(dead && dead[n])) hauba.push(R[n].o, R[n].i);
    return { id: M.id, M, p, pokrov: nm, outerN: U.outerN, engN: VES[M.id] ? U.N - U.outerN : U.engN, N: U.N, twin: U.twin, hauba: hauba.filter(r => r && r[1] > r[0]).map(r => [r[0], r[1]]) };
  }

  /* ---------- risalnik: kosi ene mreže z barvami na ogliščih (en klic risanja) ---------- */
  function risalnik(THREE) {
    const P = [], N = [], C = [], col = new THREE.Color(), m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), e1 = new THREE.Vector3(1, 1, 1), gor = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), nn = new THREE.Vector3();
    const barva = (c) => typeof c === 'string' ? BARVE[c] : c;
    const R = {
      P, N, C,
      oblika(c, g, x, y, z, rx, ry, rz) { m4.compose(v.set(x || 0, y || 0, z || 0), q.setFromEuler(e.set(rx || 0, ry || 0, rz || 0)), e1); return R.dodaj(c, g, m4); },
      dodaj(c, g, m) { const h = g.index ? g.toNonIndexed() : g, a = h.attributes.position.array, b = h.attributes.normal.array, nm = new THREE.Matrix3().getNormalMatrix(m); col.setHex(barva(c));
        for (let i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(m); nn.set(b[i], b[i + 1], b[i + 2]).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(nn.x, nn.y, nn.z); C.push(col.r, col.g, col.b); }
        if (h !== g) h.dispose(); g.dispose(); return R; },
      // kvader s sredino (x, y, z), mere (dx, dy, dz)
      kvader: (c, x, y, z, dx, dy, dz, rx, ry, rz) => R.oblika(c, new THREE.BoxGeometry(dx, dy, dz), x, y, z, rx, ry, rz),
      // valj: os 'x' | 'y' | 'z', polmer r (r2: drugi konec), dolžina d
      valj(c, x, y, z, r, d, os, seg, r2) { const g = new THREE.CylinderGeometry(r2 == null ? r : r2, r, d, seg || 14); if (os === 'x') g.rotateZ(-Math.PI / 2); else if (os === 'z') g.rotateX(Math.PI / 2); return R.oblika(c, g, x, y, z); },
      obroc(c, x, y, z, r, cev, os, seg) { const g = new THREE.TorusGeometry(r, cev, 6, seg || 18); if (os === 'x') g.rotateY(Math.PI / 2); else if (os !== 'z') g.rotateX(Math.PI / 2); return R.oblika(c, g, x, y, z); },
      // štirikotnik a, b, c, d z normalo (nx, ny, nz); viden samo s strani normale
      ploskev(c, a, b, d, f, nx, ny, nz) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2], s = (uy * wz - uz * wy) * nx + (uz * wx - ux * wz) * ny + (ux * wy - uy * wx) * nz; col.setHex(barva(c));
        for (const t of s > 0 ? [a, b, d, a, d, f] : [a, d, b, a, f, d]) { P.push(t[0], t[1], t[2]); N.push(nx, ny, nz); C.push(col.r, col.g, col.b); } return R; },
      vijak: (x, y, z, r) => R.valj('jeklo', x, y, z, r || 0.009, 0.008, 'y', 6),
      // cev skozi točke [[x, y, z], …] (gladka krivulja), polmer r
      cev(c, T, r, seg) { const t = T.map(a => new THREE.Vector3(a[0], a[1], a[2])); if (t.length === 2) t.splice(1, 0, t[0].clone().add(t[1]).multiplyScalar(0.5)); const k = new THREE.CatmullRomCurve3(t); return R.oblika(c, new THREE.TubeGeometry(k, Math.max(4, T.length * 4), r, seg || 7, false)); },
      // vsa dosedanja oglišča od mesta i0 naprej zavrti / premakni (za nagnjene sklope)
      obrni(i0, m) { const nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = i0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m); nn.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); P[i] = v.x; P[i + 1] = v.y; P[i + 2] = v.z; N[i] = nn.x; N[i + 1] = nn.y; N[i + 2] = nn.z; } return R; },
      geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeBoundingSphere(); return g; }
    };
    return R;
  }

  /* ---------- motorji: izhodišče na sredini, motorna gred vzdolž x; mere pri s = 1 v metrih ---------- */
  // vrsta → [valji, postavitev]; imena kot v podatkih igre (M.sndP.kind, js/core.js) in krajša
  const VRSTE = { kart2t: [1, 'vrsta'], i2: [2, 'vrsta'], i3: [3, 'vrsta'], i4: [4, 'vrsta'], i5: [5, 'vrsta'], i6: [6, 'vrsta'], i8: [8, 'vrsta'], i8s: [8, 'vrsta'], diesel: [6, 'vrsta'], v6: [6, 'v'], v8: [8, 'v'], v8s: [8, 'v'], v8hi: [8, 'v'], v8fp: [8, 'v'], hybrid: [8, 'v'], v10: [10, 'v'], v12: [12, 'v'], flat4: [4, 'bokser'], flat6: [6, 'bokser'], rotary: [2, 'rotor'], ev: [0, 'ev'] };
  // o: { barva (pokrova ventilov), sesalni (barva), kompresor: true (V: puhalo na vrhu) }
  function motor(THREE, R, vrsta, o) {
    const [n, post] = VRSTE[vrsta] || VRSTE.i4, bp = o.barva != null ? o.barva : 'rdeca', bs = o.sesalni != null ? o.sesalni : 'alu', rot = (i0, a) => R.obrni(i0, new THREE.Matrix4().makeRotationX(a));
    const jermen = (x, y, w) => { R.valj('temna', x, y - 0.1, 0, 0.07, 0.03, 'x', 18).valj('alu2', x + 0.005, y - 0.1, 0, 0.035, 0.032, 'x', 12); R.valj('temna', x, y + 0.08, w, 0.045, 0.03, 'x', 14).valj('alu', x - 0.05, y + 0.08, w, 0.055, 0.08, 'x', 14); R.valj('temna', x, y + 0.06, -w, 0.04, 0.03, 'x', 14);
      for (const [a, b] of [[[y - 0.1, 0.07], [y + 0.08, w + 0.045]], [[y - 0.1, -0.07], [y + 0.06, -w - 0.04]], [[y + 0.125, w], [y + 0.1, -w]]]) R.cev('guma', [[x + 0.004, a[0], a[1]], [x + 0.004, b[0], b[1]]], 0.007, 5); };
    if (post === 'ev') {   // pogonski sklop: motor prečno, razsmernik na vrhu, oranžni kabli
      R.valj('alu', 0, -0.06, 0, 0.14, 0.34, 'z', 22).valj('alu2', 0, -0.06, 0.19, 0.145, 0.05, 'z', 22).valj('alu2', 0, -0.06, -0.19, 0.125, 0.05, 'z', 22); for (let i = 0; i < 7; i++) R.obroc('alu2', 0, -0.06, -0.14 + i * 0.045, 0.14, 0.005, 'z', 22);
      R.kvader('siva', 0.16, -0.08, 0.1, 0.16, 0.18, 0.16); R.kvader('alu', 0, 0.12, 0, 0.34, 0.09, 0.44).kvader(bp === 'rdeca' ? 'modra' : bp, 0, 0.168, 0, 0.26, 0.008, 0.34); for (let i = 0; i < 6; i++) R.kvader('alu2', 0, 0.175, -0.13 + i * 0.052, 0.22, 0.008, 0.012);
      for (const z of [-0.1, 0, 0.1]) { R.cev('oranzna', [[-0.17, 0.12, z], [-0.25, 0.1, z], [-0.22, -0.04, z], [-0.13, -0.05, z]], 0.014); R.valj('oranzna', -0.18, 0.12, z, 0.02, 0.03, 'x', 10); }
      for (const x of [-0.14, 0.14]) for (const z of [-0.19, 0.19]) R.vijak(x, 0.169, z); return; }
    if (post === 'rotor') {   // rotacijski: ploščati ohišji in plošče med njima
      const xs = [-0.2, -0.13, -0.05, 0.03, 0.1]; xs.forEach((x, i) => { const sr = i % 2; R.kvader(sr ? 'alu' : 'siva', x, 0, 0, sr ? 0.08 : 0.055, 0.32, 0.22).valj(sr ? 'alu' : 'siva', x, 0.1, 0, 0.12, sr ? 0.08 : 0.055, 'x', 20).valj(sr ? 'alu' : 'siva', x, -0.1, 0, 0.12, sr ? 0.08 : 0.055, 'x', 20); });
      R.kvader('temna2', -0.05, -0.23, 0, 0.36, 0.05, 0.2); R.kvader(bs, -0.05, 0.14, -0.2, 0.3, 0.09, 0.11); for (const x of [-0.13, 0.03]) { R.cev(bs, [[x, 0.12, -0.18], [x, 0.06, -0.14], [x, 0.02, -0.1]], 0.024); R.cev('rja', [[x, -0.04, 0.1], [x, -0.05, 0.19], [x - 0.05, -0.1, 0.22]], 0.026); for (const y of [0.03, -0.05]) R.valj('guma', x, y, 0.13, 0.012, 0.06, 'z', 8); }
      R.kvader(bp, -0.05, 0.225, 0, 0.26, 0.012, 0.12); R.valj('rumena', 0.06, 0.24, 0, 0.022, 0.025, 'y', 12); jermen(0.16, 0.02, 0.13); return; }
    const vrst = post === 'vrsta', k = vrst ? n : n / 2, kor = vrsta === 'kart2t' ? 0.16 : k > 5 ? 0.095 : 0.105, L = kor * k + 0.06, x0 = -L / 2 + 0.03 + kor / 2;
    if (vrst) {
      R.kvader('siva', 0, -0.06, 0, L, 0.22, 0.2).kvader('temna', 0, -0.2, 0, L * 0.94, 0.09, 0.17).kvader('alu', 0, 0.09, 0, L, 0.09, 0.19);   // (blok, korito, glava)
      if (vrsta === 'kart2t') { for (let i = 0; i < 5; i++) R.kvader('alu2', 0, 0.0 + i * 0.035, 0, L * 1.25, 0.01, 0.26); R.valj(bp, 0, 0.17, 0, 0.06, 0.05, 'y', 16).valj('guma', 0, 0.21, 0, 0.018, 0.05, 'y', 8); }
      else { R.kvader(bp, 0, 0.16, 0, L * 0.96, 0.055, 0.15).kvader(bp, 0, 0.193, 0, L * 0.9, 0.014, 0.09); for (let i = 0; i < 4; i++) R.kvader('alu', 0, 0.202, -0.03 + i * 0.02, L * 0.7, 0.004, 0.006);
        R.valj('rumena', L * 0.38, 0.212, 0.045, 0.024, 0.03, 'y', 12); for (const s of [1, -1]) for (let i = 0; i < 4; i++) R.vijak(-L * 0.42 + i * L * 0.28, 0.19, s * 0.062); }
      for (let i = 0; i < k; i++) { const x = x0 + i * kor; if (vrsta !== 'kart2t') R.valj('guma', x, 0.215, -0.0, 0.014, 0.03, 'y', 8);
        R.cev(bs, [[x, 0.09, -0.09], [x, 0.12, -0.16], [x, 0.07, -0.22]], 0.02); R.cev('rja', [[x, 0.08, 0.09], [x, 0.06, 0.15], [x * 0.8, -0.03, 0.18], [x * 0.35, -0.13, 0.18]], 0.018); }
      if (k > 1) R.valj(bs, 0, 0.06, -0.235, 0.045, L * 0.92, 'x', 14).valj('temna', L * 0.46 + 0.03, 0.06, -0.235, 0.034, 0.06, 'x', 14); R.valj('rja', 0, -0.14, 0.18, 0.03, L * 0.5, 'x', 10); R.valj('bela', -L * 0.2, -0.13, -0.13, 0.038, 0.09, 'z', 14);
      if (k > 1) jermen(L / 2 + 0.02, -0.02, 0.1); R.kvader('alu2', -L / 2 - 0.05, -0.06, 0, 0.1, 0.26, 0.24);
      return; }
    if (post === 'v') {
      const kot = k > 5 ? 0.56 : 0.72;
      R.kvader('siva', 0, -0.1, 0, L, 0.16, 0.24).kvader('temna', 0, -0.2, 0, L * 0.9, 0.07, 0.2);
      for (const s of [1, -1]) { const i0 = R.P.length;   // (vsaka vrsta valjev pokonci, potem nagnjena navzven)
        R.kvader('siva', 0, 0.03, 0, L, 0.16, 0.14).kvader('alu', 0, 0.145, 0, L, 0.08, 0.17).kvader(bp, 0, 0.205, 0, L * 0.96, 0.05, 0.14).kvader(bp, 0, 0.234, 0, L * 0.88, 0.014, 0.08); for (let i = 0; i < 3; i++) R.kvader('alu', 0, 0.243, -0.02 + i * 0.02, L * 0.6, 0.004, 0.006);
        for (let i = 0; i < 4; i++) for (const q of [1, -1]) R.vijak(-L * 0.42 + i * L * 0.28, 0.232, q * 0.058);
        for (let i = 0; i < k; i++) { const x = x0 + i * kor; R.valj('guma', x, 0.235, s * 0.052, 0.012, 0.035, 'y', 8); R.cev('rja', [[x, 0.14, s * 0.08], [x, 0.11, s * 0.135], [x * 0.85, 0.0, s * 0.15], [x * 0.5, -0.08, s * 0.11]], 0.017); }
        if (s > 0) R.valj('rumena', L * 0.36, 0.25, 0.0, 0.022, 0.028, 'y', 12);
        rot(i0, s * kot); }
      if (o.kompresor) { R.kvader('alu', 0, 0.2, 0, L * 0.8, 0.13, 0.17); for (let i = 0; i < 8; i++) R.kvader('alu2', -L * 0.35 + i * L * 0.1, 0.27, 0, 0.014, 0.014, 0.16); R.valj('temna', L * 0.5, 0.2, 0, 0.06, 0.04, 'x', 16); }
      else { R.kvader(bs, 0, 0.2, 0, L * 0.86, 0.055, 0.15).kvader(bs, 0, 0.232, 0, L * 0.78, 0.014, 0.1); for (let i = 0; i < k; i++) for (const s of [1, -1]) { const x = x0 + i * kor; R.cev(bs, [[x, 0.19, s * 0.05], [x, 0.2, s * 0.085], [x, 0.14, s * 0.1]], 0.019); }
        for (let i = 0; i < 5; i++) R.kvader('alu2', 0, 0.241, -0.032 + i * 0.016, L * 0.7, 0.004, 0.005); R.valj('temna', L * 0.43 + 0.03, 0.2, 0, 0.036, 0.06, 'x', 14); }
      if (vrsta === 'hybrid') { R.kvader('oranzna', -L / 2 - 0.03, 0.02, 0, 0.05, 0.16, 0.2); R.cev('oranzna', [[-L / 2, 0.08, 0.08], [-L * 0.3, 0.2, 0.1], [0, 0.25, 0.06]], 0.012); }
      jermen(L / 2 + 0.02, -0.06, 0.13); R.kvader('alu2', -L / 2 - 0.045, -0.08, 0, 0.09, 0.22, 0.26); R.valj('bela', L * 0.2, -0.19, 0.16, 0.036, 0.08, 'z', 14);
      return; }
    // bokser: nizek in širok, glavi ob straneh, ventilator in sesalni zbiralnik na vrhu
    R.kvader('siva', 0, -0.03, 0, L + 0.06, 0.2, 0.26).kvader('temna', 0, -0.15, 0, L, 0.05, 0.22);
    for (const s of [1, -1]) { R.kvader('alu2', 0, -0.03, s * 0.2, L, 0.15, 0.16); for (let i = 0; i < 6; i++) R.kvader('alu', 0, -0.03, s * (0.135 + i * 0.024), L * 1.02, 0.165, 0.007); R.kvader('alu', 0, -0.03, s * 0.3, L, 0.16, 0.05).kvader(bp, 0, -0.03, s * 0.34, L * 0.94, 0.14, 0.04);
      for (let i = 0; i < k; i++) { const x = x0 + i * kor; R.cev(bs, [[x, 0.13, s * 0.06], [x, 0.14, s * 0.16], [x, 0.05, s * 0.24]], 0.019); R.cev('rja', [[x, -0.1, s * 0.24], [x * 0.8, -0.16, s * 0.22], [x * 0.4, -0.17, s * 0.15]], 0.017); R.valj('guma', x, 0.02, s * 0.355, 0.012, 0.03, 'z', 8); } }
    R.kvader(bs, 0, 0.13, 0, L * 0.9, 0.07, 0.14); R.valj('alu', -L / 2 - 0.02, 0.1, 0, 0.1, 0.05, 'x', 22).valj('temna2', -L / 2 - 0.046, 0.1, 0, 0.085, 0.008, 'x', 22); for (let i = 0; i < 4; i++) R.kvader('alu2', -L / 2 - 0.052, 0.1, 0, 0.006, 0.16, 0.016, i * Math.PI / 4); R.valj('rumena', L * 0.36, 0.175, 0.05, 0.022, 0.03, 'y', 12);
  }

  /* ---------- deli s klikom: oblika kot doslej (js/garage3d.js bayObj, springObj), izhodišče na sredini ---------- */
  // mat: { rdeca, crna, krom, karbon, barve }; vrne THREE.Group
  const KLIK = {
    filter_zraka(T, a) { a(new T.BoxGeometry(0.17, 0.02, 0.17), 'crna', 0, -0.045, 0); a(new T.CylinderGeometry(0.085, 0.085, 0.06, 24), 'rdeca', 0, -0.005, 0); a(new T.CylinderGeometry(0.06, 0.06, 0.012, 20), 'krom', 0, 0.031, 0); a(new T.CylinderGeometry(0.03, 0.03, 0.05, 12).rotateZ(Math.PI / 2), 'crna', 0.1, -0.005, 0); },
    cip(T, a) { a(new T.BoxGeometry(0.16, 0.035, 0.11), 'krom', 0, 0, 0); a(new T.BoxGeometry(0.03, 0.022, 0.06), 'crna', 0.09, 0, 0); a(new T.BoxGeometry(0.17, 0.008, 0.12), 'crna', 0, -0.021, 0); for (let i = 0; i < 5; i++) a(new T.BoxGeometry(0.12, 0.006, 0.006), 'crna', -0.01, 0.02, -0.036 + i * 0.018); },
    akumulator(T, a) { a(new T.BoxGeometry(0.2, 0.14, 0.13), 'crna', 0, -0.01, 0); a(new T.BoxGeometry(0.21, 0.012, 0.14), 'karbon', 0, 0.064, 0); a(new T.CylinderGeometry(0.014, 0.014, 0.022, 10), 'rdeca', 0.065, 0.08, 0.04); a(new T.CylinderGeometry(0.014, 0.014, 0.022, 10), 'krom', -0.065, 0.08, 0.04); },
    turbo(T, a) { const Z = (g) => g.rotateX(Math.PI / 2); a(Z(new T.CylinderGeometry(0.07, 0.07, 0.1, 20)), 'krom', 0, 0.01, 0); a(Z(new T.TorusGeometry(0.068, 0.03, 8, 22).rotateX(Math.PI / 2)), 'krom', 0, 0.01, -0.02); a(Z(new T.CylinderGeometry(0.042, 0.048, 0.05, 16)), 'crna', 0, 0.01, 0.07);
      a(new T.CylinderGeometry(0.026, 0.026, 0.09, 12).rotateZ(Math.PI / 2), 'krom', 0.05, 0.075, -0.02); a(new T.BoxGeometry(0.17, 0.02, 0.15), 'crna', 0, -0.085, 0); },
    vzmeti(T, a) { for (let i = 0; i < 5; i++) a(new T.TorusGeometry(0.058, 0.012, 6, 18).rotateX(Math.PI / 2), 'rdeca', 0, -0.07 + i * 0.03, 0); a(new T.CylinderGeometry(0.07, 0.07, 0.016, 18), 'crna', 0, 0.075, 0); a(new T.CylinderGeometry(0.014, 0.014, 0.17, 8), 'krom', 0, 0, 0); }
  };
  /* korito motornega prostora: stene po robu odprtine od dna do roba karoserije in dno tam, kjer ga karoserija nima (pogled od strani in spredaj nima reže) */
  function korito(R, odp) {
    const { dn, st, I0, J0, sj } = odp, n = dn.length / sj, C = CELICA, e = 0.45, q = (c, a, b, d, f, nx, ny, nz) => R.ploskev(c, a, b, d, f, nx, ny, nz);
    const vrh = (k, i) => Math.min(st[k], odp.ovoj ? (odp.rob((i + I0) * C) || 9) : 9) - 0.004, je = (i, j) => i >= 0 && j >= 0 && i < n && j < sj && dn[i * sj + j] === dn[i * sj + j];
    // obris odprtine: robovi celic po vrsti (notranjost vedno na isti strani), nato poenostavljen v ravne ploskve (stopnice mreže se ne vidijo)
    const S = 4096, IZ = new Map(), dod = (i, j, k, l) => { const a = i * S + j; if (!IZ.has(a)) IZ.set(a, []); IZ.get(a).push(k * S + l); };
    for (let i = 0; i < n; i++) for (let j = 0; j < sj; j++) if (je(i, j)) { if (!je(i, j - 1)) dod(i, j, i + 1, j); if (!je(i + 1, j)) dod(i + 1, j, i + 1, j + 1); if (!je(i, j + 1)) dod(i + 1, j + 1, i, j + 1); if (!je(i - 1, j)) dod(i, j + 1, i, j); }
    const tocka = (a) => { const i = Math.floor(a / S), j = a % S; let lo = 9, hi = 9, mi = 0, mj = 0, m = 0, d0 = 0; for (const [u, w] of [[i - 1, j - 1], [i - 1, j], [i, j - 1], [i, j]]) if (je(u, w)) { const k = u * sj + w; lo = Math.min(lo, dn[k]); hi = Math.min(hi, vrh(k, u)); mi += u; mj += w; m++; d0 += (u < i ? 1 : -1) * (w < j ? 1 : -1); }
      if (m === 2 && d0 === 2) { mi = (i - 1) * 2; mj = (j - 1) * 2; } else if (m === 2 && d0 === -2) { mi = (i - 1) * 2; mj = j * 2; } lo = Math.min(lo, hi);   // (celici samo čez vogal: vogal ene od njiju)
      const q0 = (v, c) => v - 0.5 + (Math.sign(c / m - v + 0.5) || 0) * (0.5 - e); return [(q0(i, mi) + I0) * C, lo, hi, (q0(j, mj) + J0) * C]; };
    const odmik = (p, a, b) => { const ux = b[0] - a[0], uz = b[3] - a[3], l = ux * ux + uz * uz, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[3] - a[3]) * uz) / l)) : 0; return Math.max(Math.hypot(p[0] - a[0] - t * ux, p[3] - a[3] - t * uz), Math.abs(p[2] - a[2] - t * (b[2] - a[2])), Math.abs(p[1] - a[1] - t * (b[1] - a[1])) * 0.4); };
    const krajsaj = (T, a, b, V) => { let m = 0.021, k = -1; for (let i = a + 1; i < b; i++) { const d = odmik(T[i], T[a], T[b]); if (d > m) { m = d; k = i; } } if (k < 0) V.push(T[b]); else { krajsaj(T, a, k, V); krajsaj(T, k, b, V); } };
    for (const z of Array.from(IZ.keys())) while (IZ.get(z).length) { const T = [tocka(z)]; let a = z; for (;;) { const d = IZ.get(a); if (!d || !d.length) break; a = d.pop(); T.push(tocka(a)); if (a === z) break; }
      let f = 0, m = 0; T.forEach((p, i) => { const d = Math.hypot(p[0] - T[0][0], p[3] - T[0][3]); if (d > m) { m = d; f = i; } }); if (!f) continue; const V = [T[0]]; krajsaj(T, 0, f, V); krajsaj(T, f, T.length - 1, V);
      for (let i = 0; i + 1 < V.length; i++) { const p = V[i], r = V[i + 1], dx = r[0] - p[0], dz = r[3] - p[3], l = Math.hypot(dx, dz); if (l < 0.005 || Math.max(p[2] - p[1], r[2] - r[1]) < 0.02) continue;
        q('stena', [p[0], p[1], p[3]], [r[0], r[1], r[3]], [r[0], Math.max(r[1], r[2]), r[3]], [p[0], Math.max(p[1], p[2]), p[3]], -dz / l, 0, dx / l); } }
    const V = new Set(odp.prazno); for (const k of odp.prazno) { if (!V.has(k)) continue; let b = k; while (V.has(b) && Math.floor(b / sj) === Math.floor(k / sj) && Math.abs(dn[b] - dn[k]) < 0.01) { V.delete(b); b++; }
      const i = Math.floor(k / sj), x0 = (i + I0 - e) * C, x1 = (i + I0 + e) * C, z0 = (k - i * sj + J0 - e) * C, z1 = (b - 1 - i * sj + J0 + e) * C, y = dn[k] + 0.002; q('stena2', [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], 0, 1, 0); }
  }
  const IMENA = { filter: 'filter_zraka' }, IMENA2 = KLIK;

  /* ---------- postavljanje ---------- */
  // vzorci površine dela v merah dela (x, y, z zapored), enkrat; mreza: celice [di, dj, spodaj, zgoraj] okrog izhodišča pri velikosti s
  function tocke(THREE, obj) {
    const V = [], v = new THREE.Vector3(), t = new Float32Array(9), f = (x, y, z) => { V.push(x, y, z); }; obj.updateMatrixWorld(true);
    obj.traverse(q => { if (!q.isMesh || q.userData.hull) return; const A = q.geometry.attributes.position.array, X = q.geometry.index, n = X ? X.count : A.length / 3, e = q.matrixWorld.elements;
      for (let i = 0; i + 2 < n; i += 3) { for (let j = 0; j < 3; j++) { const k = (X ? X.array[i + j] : i + j) * 3, x = A[k], y = A[k + 1], z = A[k + 2]; t[j * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; t[j * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; t[j * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
        vzorci(t, 0, 3, 6, CELICA * 0.8, f); } });
    return V;
  }
  function mreza(V, s) {
    const M = new Map(), q = s / CELICA; for (let n = 0; n < V.length; n += 3) { const k = (Math.round(V[n] * q) + 512) * 1024 + Math.round(V[n + 2] * q) + 512, y = V[n + 1] * s, c = M.get(k); if (c === undefined) M.set(k, [0, 0, y, y]); else if (y < c[2]) c[2] = y; else if (y > c[3]) c[3] = y; }
    for (const [k, c] of M) { c[0] = (k >> 10) - 512; c[1] = (k & 1023) - 512; } return Array.from(M.values());
  }

  /* sestavi(THREE, o): o = { id, p, outerN, engN, N, twin, hauba, M (model igre), a (x sprednje osi), b (x zadnje osi), mat, nacrt (funkcija vozila) }
     (nacrt null: samodejni motor)
     vrne { g: THREE.Group (deli s klikom z userData.bayEl, vse drugo z userData.bayDec), skrij: [začetki trikotnikov modela], odp, deli, opozorila } ali null (vozilo nima svojega motorja) */
  function sestavi(THREE, o) {
    const nacrt = typeof o.nacrt === 'function' ? o.nacrt : PRIVZETO(o.id);
    let odp = o.odp || odprtina(o), ohrani = false; const g = new THREE.Group(), R = risalnik(THREE), deli = [], opozorila = [], vrsta = (o.M && o.M.sndP && o.M.sndP.kind) || (o.M && o.M.snd && o.M.snd.kind) || null;
    let zas = odp.dn.slice();   // (dno z že postavljenimi deli)
    const cel = (x) => Math.round(x / CELICA);
    const obj = (meshes) => { const q = new THREE.Group(); for (const m of meshes) q.add(m); return q; };
    // najboljše mesto za mrežo dela K okrog (x, z): vrne [i, j, y najnižji, y najvišji] ali null
    function mesto(K, x, z, rad) {
      const i0 = cel(x), j0 = cel(z), n = Math.round(rad / CELICA); let best = null, bd = 1e9;
      for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const d = a * a + b * b; if (d > n * n || d >= bd) continue; const i = i0 + a, j = j0 + b; let lo = -9, hi = 9, ok = true;
        for (const c of K) { const k = odp.celica(i + c[0], j + c[1]); if (k < 0) { ok = false; break; } const f = zas[k], s = odp.st[k]; if (f - c[2] > lo) lo = f - c[2]; if (s - c[3] < hi) hi = s - c[3]; if (lo + 2 * RAZMIK > hi) { ok = false; break; } }
        if (ok) { bd = d; best = [i, j, lo + RAZMIK, hi - RAZMIK]; } }
      return best;
    }
    /* postavi(ime, del, c): del = THREE.Object3D z izhodiščem na sredini; c = { x, z, y (0 na dnu … 1 pod haubo), vrti (stopinje okrog navpičnice), s (velikost), najmanj, okolica (m: koliko se sme premakniti), nosilec; stalni kosi še raztegni: [dolžina, višina, širina] } */
    function postavi(ime, del, c) {
      c = c || {}; const s0 = c.s || 1, naj = (c.najmanj || NAJMANJ) * s0, w = new THREE.Group(); w.add(del); del.rotation.y = (c.vrti || 0) * Math.PI / 180; let m = null, s = s0, K = null; const V = tocke(THREE, w);
      for (; s >= naj - 1e-6; s -= 0.05 * s0) { K = mreza(V, s); m = mesto(K, c.x || 0, c.z || 0, c.okolica == null ? 0.12 : c.okolica); if (m) break; }
      w.remove(del); del.scale.setScalar(s);
      if (!m) { opozorila.push(ime + ': ni prostora pri x ' + (+c.x || 0).toFixed(2) + ', z ' + (+c.z || 0).toFixed(2)); return null; }
      const y = m[2] + (m[3] - m[2]) * Math.max(0, Math.min(1, c.y || 0)), x = m[0] * CELICA, z = m[1] * CELICA;
      // del nad dnom ne lebdi: pod njim je podstavek do dna
      if (c.nosilec !== false && y - m[2] > 0.015) nosilec(K, m[0], m[1], y);
      const C = K.map(q => odp.celica(m[0] + q[0], m[1] + q[1]));
      // (nad delom s klikom ne stoji nič: ostane viden in dosegljiv)
      K.forEach((q, i) => { const k = C[i]; zas[k] = IMENA2[ime] ? odp.st[k] : Math.max(zas[k], y + q[3]); });
      const q = { ime, x, y, z, s: +(s / s0).toFixed(2), celice: C, vrh: y + Math.max(...K.map(e => e[3])) }; deli.push(q);
      del.position.set(x, y, z); return q;
    }
    // nosilec: poln podstavek od dna do dela (del ne lebdi in ne stoji na tankih nogah)
    function nosilec(K, i, j, y) {
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, lo = 9; for (const q of K) { a0 = Math.min(a0, q[0]); a1 = Math.max(a1, q[0]); b0 = Math.min(b0, q[1]); b1 = Math.max(b1, q[1]); lo = Math.min(lo, q[2]); }
      const c0 = Math.round(a0 * 0.62 + a1 * 0.38), c1 = Math.round(a0 * 0.38 + a1 * 0.62), d0 = Math.round(b0 * 0.7 + b1 * 0.3), d1 = Math.round(b0 * 0.3 + b1 * 0.7); let f = 9; for (let a = c0; a <= c1; a++) for (let b = d0; b <= d1; b++) { const k = odp.celica(i + a, j + b); if (k >= 0 && zas[k] < f) f = zas[k]; }
      const xs = (i + (a0 + a1) / 2) * CELICA, zs = (j + (b0 + b1) / 2) * CELICA, dx = (a1 - a0) * CELICA, dz = (b1 - b0) * CELICA, vrh = y + lo; if (f === 9 || vrh - f < 0.01) return;
      R.kvader('siva', xs, vrh - 0.006, zs, dx * 0.84, 0.012, dz * 0.84).kvader('temna', xs, (vrh - 0.012 + f) / 2, zs, dx * 0.5, vrh - 0.012 - f, dz * 0.6);
    }
    const mreze = (R0) => { const q = new THREE.Mesh(R0.geo(), o.mat.barve); return q; };
    // stalni kos iz risalnika (motor, hladilnik …): narisan sam zase, postavljen in prepisan v skupno mrežo
    function stalni(ime, f, c) { const R0 = risalnik(THREE); f(R0); if (c.raztegni) R0.obrni(0, new THREE.Matrix4().makeScale(c.raztegni[0], c.raztegni[1], c.raztegni[2])); const q = mreze(R0), h = new THREE.Group(); h.add(q); const r = postavi(ime, h, c); if (r) { h.updateMatrix(); q.updateMatrix(); const m = new THREE.Matrix4().multiplyMatrices(h.matrix, q.matrix); const i0 = R.P.length; for (let i = 0; i < R0.P.length; i++) { R.P.push(R0.P[i]); R.N.push(R0.N[i]); R.C.push(R0.C[i]); } R.obrni(i0, m); r.stalni = true; } q.geometry.dispose(); return r; }
    function klik(ime, c) { const el = IMENA[ime] || ime, ms = []; KLIK[el](THREE, (ge, mt, x, y, z) => { const q = new THREE.Mesh(ge, o.mat[mt]); q.position.set(x, y, z); q.castShadow = true; ms.push(q); });
      const d = obj(ms); d.userData.bayEl = el; const hs = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3()).multiplyScalar(0.5), r = postavi(el, d, c); if (r) { r.el = el; r.obj = d; r.hs = hs; g.add(d); } return r; }

    const u = (t) => odp.x0 + (odp.x1 - odp.x0) * t, sirMin = (x, d) => { let s = 9; for (let q = x - d; q <= x + d + 1e-6; q += CELICA) s = Math.min(s, odp.sir(q)); return s === 9 ? 0 : s; };
    const os = o.a != null && o.a > odp.x0 && o.a < odp.x1 ? o.a : o.b != null && o.b > odp.x0 && o.b < odp.x1 ? o.b : null;
    const M = {
      id: o.id, vrsta, THREE, risi: R, BARVE, x0: odp.x0, x1: odp.x1, hw: odp.hw, os, spredaj: odp.x0 + odp.x1 > 0, x: u,
      dno: (x, z) => odp.dno(x, z), strop: (x, z) => odp.strop(x, z), sir: (x) => odp.sir(x), visina: (x, z) => { const c = odp.ce(x, z || 0); return c ? c[1] - c[0] : 0; },
      // preprost motor iz modela ostane (vozila, ki imajo v modelu že podrobnega): deli s klikom se postavijo nanj in okrog njega. Kliči prvo.
      ohrani() { ohrani = true; odp = odprtina(Object.assign({}, o, { ohrani: true })); M.x0 = odp.x0; M.x1 = odp.x1; M.hw = odp.hw; zas = odp.dn.slice(); return M; },
      // motor(vrsta, c): c še { barva, sesalni, kompresor, precno: true (gred prečno) }
      motor(v, c) { c = Object.assign({ x: u(0.45), z: 0, okolica: 0.25, najmanj: 0.45 }, c); return stalni('motor', (r) => motor(THREE, r, v || vrsta || 'i4', c), Object.assign({}, c, { vrti: (c.vrti || 0) + (c.precno ? 90 : 0) })); },
      // hladilnik(c): c { x, z, sir (širina), vis (višina), nagib (stopinje nazaj), ventilatorja: 0 | 1 | 2 }
      hladilnik(c) { c = Object.assign({ x: M.spredaj ? odp.x1 - 0.08 : odp.x0 + 0.08, z: 0, okolica: 0.5, najmanj: 0.5, nagib: 0, ventilatorja: 2 }, c); const w = c.sir || 1.5 * sirMin(c.x, 0.03) || 0.6, h = c.vis || 0.34, e = M.spredaj ? -1 : 1;
        return stalni('hladilnik', (r) => { r.kvader('alu2', 0, 0, 0, 0.035, h * 0.9, w * 0.88); const n = Math.round(w / 0.035); for (let i = 1; i < n; i++) r.kvader('temna', e * 0.018, 0, -w * 0.44 + i * w * 0.88 / n, 0.004, h * 0.86, 0.008);
          for (const s of [1, -1]) r.kvader('temna', 0, 0, s * w * 0.47, 0.05, h * 0.96, w * 0.06); r.kvader('temna', 0, h * 0.47, 0, 0.05, h * 0.07, w).kvader('temna', 0, -h * 0.47, 0, 0.05, h * 0.07, w); r.valj('rumena', 0, h * 0.5 + 0.012, w * 0.36, 0.022, 0.02, 'y', 12);
          const rv = Math.min(h * 0.4, w * 0.44 / Math.max(1, c.ventilatorja)); for (let i = 0; i < c.ventilatorja; i++) { const z = c.ventilatorja === 1 ? 0 : (i ? 1 : -1) * w * 0.22; r.obroc('temna2', e * 0.035, 0, z, rv, 0.012, 'x', 22); r.valj('alu', e * 0.04, 0, z, rv * 0.25, 0.03, 'x', 12); for (let j = 0; j < 5; j++) r.kvader('siva', e * 0.036, Math.cos(j * 1.2566) * rv * 0.55, z + Math.sin(j * 1.2566) * rv * 0.55, 0.006, rv * 0.8, rv * 0.3, j * 1.2566); }
          if (c.nagib) r.obrni(0, new THREE.Matrix4().makeRotationZ(e * -c.nagib * Math.PI / 180)); }, c); },
      // hladilnik polnilnega zraka (ležeč)
      hladilnikZraka(c) { c = Object.assign({ x: u(0.15), z: 0, okolica: 0.3, sir: 0.5 }, c); const w = c.sir; return stalni('hladilnik zraka', (r) => { r.kvader('alu', 0, 0, 0, 0.16, 0.05, w * 0.8); const n = Math.round(w * 0.8 / 0.03); for (let i = 1; i < n; i++) r.kvader('temna', 0, 0.026, -w * 0.4 + i * w * 0.8 / n, 0.14, 0.004, 0.008); for (const s of [1, -1]) r.kvader('alu2', 0, 0, s * w * 0.45, 0.17, 0.06, w * 0.1).valj('alu2', 0.05 * s, 0, s * w * 0.5, 0.026, 0.05, 'z', 12); }, c); },
      // posoda(c): c { barva, pokrov, vis }
      posoda(c) { c = Object.assign({ x: u(0.8), z: 0.8 * odp.hw, okolica: 0.35, vis: 0.16, barva: 'bela', pokrov: 'modra' }, c); return stalni('posoda', (r) => { r.kvader(c.barva, 0, 0, 0, 0.11, c.vis, 0.1).kvader(c.barva, 0, c.vis / 2, 0, 0.08, 0.02, 0.07).valj(c.pokrov, 0, c.vis / 2 + 0.02, 0, 0.024, 0.02, 'y', 12); }, c); },
      varovalke(c) { c = Object.assign({ x: u(0.1), z: -0.7 * odp.hw, okolica: 0.35, y: 0.8 }, c); return stalni('varovalke', (r) => { r.kvader('temna', 0, 0, 0, 0.17, 0.07, 0.12).kvader('siva', 0, 0.038, 0, 0.15, 0.008, 0.1).kvader('rdeca', 0.05, 0.045, 0, 0.03, 0.006, 0.05); }, c); },
      // zavorni ojačevalnik s posodico
      zavora(c) { c = Object.assign({ x: u(0.08), z: -0.45 * odp.hw, okolica: 0.35, y: 0.6 }, c); return stalni('zavora', (r) => { r.valj('temna', -0.03, 0, 0, 0.1, 0.07, 'x', 20).valj('siva', 0.01, 0, 0, 0.075, 0.03, 'x', 20).valj('alu', 0.08, 0, 0, 0.022, 0.12, 'x', 12).kvader('bela', 0.08, 0.05, 0, 0.1, 0.05, 0.05).valj('rumena', 0.08, 0.085, 0, 0.02, 0.018, 'y', 12); }, c); },
      // deli s klikom; levo / desno ali večkrat po potrebi
      filter: (c) => klik('filter', Object.assign({ x: u(0.55), z: 0, y: 0.7, okolica: 0.3 }, c)),
      cip: (c) => klik('cip', Object.assign({ x: u(0.12), z: 0.6 * odp.hw, y: 0.9, okolica: 0.35 }, c)),
      turbo: (c) => klik('turbo', Object.assign({ x: u(0.5), z: 0.6 * odp.hw, y: 0.5, okolica: 0.35 }, c)),
      akumulator: (c) => klik('akumulator', Object.assign({ x: u(0.15), z: -0.6 * odp.hw, y: 0.6, okolica: 0.35 }, c)),
      // obe vzmeti na blatnikih (na osi, če je v odprtini)
      vzmeti(c) { c = Object.assign({ x: os != null ? os : u(0.5), y: 0, okolica: 0.25, nosilec: false }, c); const z = c.z != null ? Math.abs(c.z) : sirMin(c.x, 0.06) - 0.08; return [-1, 1].map(s => klik('vzmeti', Object.assign({}, c, { z: s * z }))); },
      // cev ali kabel skozi točke [x, y, z]; y je omejen pod haubo, točke zunaj odprtine se premaknejo vanjo
      cev(barva, T, r, c) { r = r || 0.018; const L = T.map(t => notri(t[0], t[1], t[2], r)); if (L.length === 2) { const a = L[0], b = L[1]; L.splice(1, 0, notri((a[0] + b[0]) / 2, Math.max(a[1], b[1]), (a[2] + b[2]) / 2, r)); } const R0 = risalnik(THREE); R0.cev(barva, L, r);
        for (let i = 0; i < R0.P.length; i += 3) { const s = odp.strop(R0.P[i], R0.P[i + 2]); if (s === null) { if (!(c && c.silno)) opozorila.push('cev ' + barva + ': zunaj odprtine, izpuščena'); return false; } if (R0.P[i + 1] > s - RAZMIK * 0.5) R0.P[i + 1] = s - RAZMIK * 0.5; }
        for (let i = 0; i < R0.P.length; i++) { R.P.push(R0.P[i]); R.N.push(R0.N[i]); R.C.push(R0.C[i]); } return true; },
      // opornik(c): prečna palica med vrhoma vzmeti
      opornik(c) { const V = deli.filter(d => d.el === 'vzmeti'); if (V.length < 2) return false; c = Object.assign({ barva: 'alu', r: 0.014, lok: 0.0 }, c); const a = V[0], b = V[1], x = (a.x + b.x) / 2 + c.lok; return M.cev(c.barva, [[a.x, a.vrh + 0.01, a.z], [x, 9, a.z * 0.55], [x, 9, 0], [x, 9, b.z * 0.55], [b.x, b.vrh + 0.01, b.z]], c.r); },
      // svoj stalni kos: M.kos('ime', (r) => { r.kvader(…); r.valj(…); }, { x, z, y, s, vrti })
      kos: (ime, f, c) => stalni(ime, f, c || {}),
      samodejno: (c) => samodejno(M, c || {}, deli)
    };
    function notri(x, y, z, r) { let c = odp.ce(x, z); if (!c || odp.sir(x) < Math.abs(z) + r) { x = Math.max(odp.x0 + r + 0.02, Math.min(odp.x1 - r - 0.02, x)); const s = Math.max(0, sirMin(x, r + 0.01) - r - 0.02); z = Math.max(-s, Math.min(s, z)); c = odp.ce(x, z); } if (!c) return [x, y, z]; return [x, Math.max(c[0] + r, Math.min(c[1] - r - RAZMIK, y)), z]; }
    try { nacrt(M); } catch (e) { opozorila.push('napaka v datoteki vozila: ' + (e && e.message)); if (W.console) W.console.warn('garaza-motor ' + o.id + ': ' + (e && e.message)); }
    if (!g.children.length && !R.P.length) return null;
    korito(R, odp);
    if (R.P.length) { const q = mreze(R); q.userData.bayDec = true; q.receiveShadow = true; q.raycast = () => { }; g.add(q); }
    const skrij = []; if (!ohrani) for (const k of odp.vsebina) for (const i of k.r) skrij.push(i);
    return { g, skrij, odp, deli, opozorila };
  }

  /* ---------- vozilo brez svojega načrta (null): samodejni motor njegove vrste v izmerjeni odprtini ----------
     RAZTEG: [dolžina, višina, širina] motorja tam, kjer je odprtina kratka, nizka ali ozka */
  const RAZTEG = { modras: [0.5, 0.9, 1], zmaj: [0.5, 0.9, 1], bizon: [0.5, 0.9, 1], blisk: [0.85, 0.6, 0.8], kamen: [0.85, 0.6, 0.8], srsen: [1, 0.5, 0.6], pescenjak: [1, 0.5, 0.6], strelica: [0.7, 0.7, 0.7] };
  const PRIVZETO = (id) => (M) => { M.samodejno(RAZTEG[id] ? { motor: { raztegni: RAZTEG[id] } } : {}); };

  /* ---------- samodejna postavitev: dober začetek za vsako vozilo; vsak del se lahko prepiše ali izpusti (null) ----------
     c = { motor: { vrsta, barva, precno, s, x, z … }, hladilnik, filter, turbo (ali polje več turbin), akumulator, cip, vzmeti, zavora, varovalke, posoda, cevi: false } */
  function samodejno(M, c, deli) {
    const d = (k, o) => c[k] === null ? null : Object.assign(o, c[k]), D = M.x1 - M.x0, ev = ((c.motor || {}).vrsta || M.vrsta) === 'ev', f = M.spredaj ? 1 : -1, xk = (t) => M.spredaj ? M.x0 + D * t : M.x1 - D * t;   // (xk: 0 pri kabini, 1 pri nosu oziroma repu)
    const vz = c.vzmeti === null ? [] : M.vzmeti(c.vzmeti);
    // hladilnik: najbolj naprej, kjer je dovolj višine
    let hl = null; if (c.hladilnik !== null) { let xb = xk(0.93), vb = 0; for (let t = 0.97; t > 0.7; t -= 0.02) { const x = xk(t), s = M.sir(x) * 0.7; const v = Math.min(M.visina(x, 0), M.visina(x, s), M.visina(x, -s)); if (v > vb + 0.02) { vb = v; xb = x; } if (v > 0.27) break; }
      hl = M.hladilnik(Object.assign({ x: xb, vis: Math.max(0.14, Math.min(0.42, vb - 0.05)), sir: Math.max(0.3, 1.5 * M.sir(xb)), ventilatorja: M.sir(xb) > 0.35 ? 2 : 1 }, c.hladilnik)); }
    const mo = c.motor === null ? null : Object.assign({ x: hl ? (xk(0) + hl.x) / 2 - f * 0.02 : xk(0.45), z: 0 }, c.motor), m = mo && M.motor(mo.vrsta || M.vrsta || 'i4', mo), mx = m ? m.x : xk(0.45);
    if (!ev) { const T = c.turbo === null ? [] : Array.isArray(c.turbo) ? c.turbo : [Object.assign({}, c.turbo)]; T.forEach((t, i) => M.turbo(Object.assign({ x: mx + f * 0.1, z: (i ? -1 : 1) * 0.55 * M.hw, y: 0.5 }, t)));
      if (c.filter !== null) M.filter(Object.assign({ x: xk(0.72), z: -0.55 * M.hw, y: 0.65 }, c.filter)); }
    if (c.akumulator !== null) for (const q of Array.isArray(c.akumulator) ? c.akumulator : [c.akumulator]) M.akumulator(Object.assign({ x: xk(0.14), z: -0.6 * M.hw, y: 0.45 }, q));
    if (c.cip !== null) M.cip(Object.assign({ x: xk(0.14), z: 0.6 * M.hw, y: 0.6 }, c.cip));
    if (c.zavora !== null && c.zavora !== undefined) M.zavora(Object.assign({ x: xk(0.06), z: -0.3 * M.hw }, c.zavora));
    if (c.posoda !== null && M.hw > 0.55) M.posoda(Object.assign({ x: xk(0.8), z: 0.75 * M.hw, y: 0.6 }, c.posoda));
    if (c.varovalke !== null && M.hw > 0.65) M.varovalke(Object.assign({ x: xk(0.35), z: 0.8 * M.hw, y: 0.6 }, c.varovalke));
    if (c.cevi !== false) cevi(M, deli, f);
    return { motor: m, hladilnik: hl, vzmeti: vz };
  }
  // cevi in kabli med postavljenimi deli
  function cevi(M, deli, f) {
    const n = (i) => deli.find(q => q.ime === i), m = n('motor'), h = n('hladilnik'), t = n('turbo'), fi = n('filter_zraka'), a = n('akumulator'), c = n('cip'), ev = M.vrsta === 'ev';
    if (m && h) for (const s of [1, -1]) M.cev('guma', [[h.x - f * 0.05, h.vrh - 0.07, s * 0.14], [(h.x + m.x) / 2, Math.min(h.vrh, m.vrh) - 0.03, s * 0.17], [m.x + f * 0.1, m.vrh - 0.1, s * 0.12]], 0.018, { silno: true });
    if (t && fi) M.cev('temna', [[fi.x, fi.y, fi.z + Math.sign(t.z - fi.z) * 0.07], [(fi.x + t.x) / 2 + f * 0.05, Math.max(fi.y, t.y), (fi.z + t.z) / 2], [t.x, t.y, t.z - Math.sign(t.z - fi.z) * 0.06]], 0.022, { silno: true });
    if (a && m) { M.cev('rdeca', [[a.x + f * 0.06, a.vrh - 0.02, a.z * 0.9], [(a.x + m.x) / 2, Math.max(a.vrh, m.vrh) - 0.02, a.z * 0.6], [m.x, m.vrh - 0.05, a.z * 0.3]], 0.008, { silno: true }); }
    if (c && m) M.cev(ev ? 'oranzna' : 'modra', [[c.x + f * 0.08, c.y, c.z * 0.9], [(c.x + m.x) / 2, Math.max(c.y, m.vrh) - 0.01, c.z * 0.6], [m.x, m.vrh - 0.03, c.z * 0.25]], 0.008, { silno: true });
  }

  /* ---------- pregled (test in orodje): kaj sega iz odprtine, kaj manjka, kaj se ne vidi od zgoraj ---------- */
  function pregled(THREE, r, el) {
    const nap = [], v = new THREE.Vector3(); let ven = 0, n = 0, naj = 0; r.g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(r.g.matrixWorld).invert();
    r.g.traverse(q => { if (!q.isMesh || q.userData.hull) return; const A = q.geometry.attributes.position; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(q.matrixWorld).applyMatrix4(inv); n++; const c = r.odp.ce(v.x, v.z), m = !c ? 0.05 : Math.max(v.y - c[1], 0); if (m > 0.0005 || !c) { ven++; naj = Math.max(naj, m); } } });
    if (ven) nap.push(ven + ' od ' + n + ' oglišč zunaj odprtine (do ' + (naj * 100).toFixed(1) + ' cm)');
    for (const e of el) if (!r.deli.some(d => d.el === e)) nap.push('manjka del ' + e);
    const vrh = new Map(); for (const d of r.deli) for (const k of d.celice) { const t = vrh.get(k); if (!t || d.vrh >= t.vrh) vrh.set(k, d); }
    for (const d of r.deli) if (d.el) { const a = d.celice.filter(k => vrh.get(k) === d).length / d.celice.length; d.viden = +a.toFixed(2); if (a < 0.6) nap.push(d.el + ' je pod drugimi deli (' + Math.round(a * 100) + ' % viden)'); }
    for (const d of r.deli) if (d.el && d.s < 0.6) nap.push(d.el + ' je premajhen (' + d.s + ')');
    return { napake: nap, oglisc: n };
  }

  /* ---------- nalagalnik (kot js/garaza-detajl) ---------- */
  const cakajo = {}, ima = (id) => (W.GarazaMotorSeznam || []).indexOf(id) >= 0;
  function nalozi(id, cb) {
    if (!ima(id)) { cb(null); return; } if (id in W.GarazaMotorji) { cb(W.GarazaMotorji[id]); return; } if (cakajo[id]) { cakajo[id].push(cb); return; } cakajo[id] = [cb];
    const s = document.createElement('script'); s.src = 'js/garaza-motor/' + id + '.js'; s.onload = s.onerror = () => { const q = cakajo[id]; delete cakajo[id]; for (const f of q) f(W.GarazaMotorji[id] || null); }; document.head.appendChild(s);
  }
  W.GarazaMotor = { OBROBA, vhod, BARVE, VRSTE, CELICA, odprtina, risalnik, sestavi, pregled, ima, nalozi, vklop: true };
})();
