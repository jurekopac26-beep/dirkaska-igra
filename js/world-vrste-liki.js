/* ================= VRSTE RASTJA, 1. del: listje in liki =================
   Drevesa niso več »mehke krogle«: vsaka vrsta ima deblo, veje in listne ploskve z narisanim listjem (naročilo 25. 12. 2026).
   Tu sta samo dve stvari, brez sveta in brez kamere:
     World.vrsteLiki.atlas(n)       slika listja (4 × 4 celice po n točk), narisana iz programa: nobene fotografije, nobenega vira;
     World.vrsteLiki.lik(vrsta, m)  geometrija ene vrste po meri starega lika (višina, doseg, začetek krošnje, barva lista in lubja).
   Vse naključje je lastno (sejano): Math.random se ne dotakne, zato dirke s semenom tečejo kot prej. */
(() => {
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const rng = (s) => { let a = Math.imul(s + 1, 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* ---------------- 1. slika listja ---------------- */
  // obrisi po dolžini (0 pri peclju, 1 pri konici): list, iglica, suličast list, vejica
  const OBL = [t => Math.pow(Math.sin(PI * Math.pow(t, 0.75)), 0.75), t => t < 0.1 ? t / 0.1 : t > 0.6 ? (1 - t) / 0.4 : 1, t => Math.sin(PI * Math.pow(t, 0.6)), t => 1 - 0.75 * t, t => t < 0.35 ? 0.72 + 0.8 * t : Math.pow((1 - t) / 0.65, 0.8)]
    .map(f => Float32Array.from({ length: 65 }, (_, i) => Math.max(0, f(i / 64) || 0)));
  const LIST = 0, IGLA = 1, SUL = 2, VEJA = 3, AGAVA = 4;
  class Platno {   // ena celica: barva (množi barvo vrste) in prekrivnost
    constructor(n) { this.n = n; this.d = new Float32Array(n * n * 4); }
    poln(s, del) { const D = this.d, K = Math.round(this.n * (del || 1)) * this.n * 4; for (let k = 0; k < K; k += 4) { D[k] = D[k + 1] = D[k + 2] = s; D[k + 3] = 1; } }
    // list ali vejica od (x, y) v smeri ang; sh svetlost, tr/tg/tb odtenek
    l(x, y, ang, len, w, sh, tr, tg, tb, o) {
      const n = this.n, D = this.d, ca = Math.cos(ang), sa = Math.sin(ang), L = len * n, hw = Math.max(w * n * 0.5, 0.75), X = x * n, Y = y * n, T = OBL[o], ex = X + ca * L, ey = Y + sa * L;
      const x0 = Math.max(0, Math.floor(Math.min(X, ex) - hw - 1)), x1 = Math.min(n - 1, Math.ceil(Math.max(X, ex) + hw + 1)), y0 = Math.max(0, Math.floor(Math.min(Y, ey) - hw - 1)), y1 = Math.min(n - 1, Math.ceil(Math.max(Y, ey) + hw + 1));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const dx = i + 0.5 - X, dy = j + 0.5 - Y, a = dx * ca + dy * sa; if (a < -0.5 || a > L + 0.5) continue;
        const s = dy * ca - dx * sa, t = a / L, h = T[t <= 0 ? 0 : t >= 1 ? 64 : (t * 64) | 0] * hw, c = Math.min(1, h - Math.abs(s) + 0.5, a + 0.6, L - a + 0.6); if (c <= 0) continue;
        const k = (j * n + i) * 4, q = sh * (o === VEJA ? 1 : s > 0 ? 1.07 : 0.93), a0 = D[k + 3] * (1 - c), a1 = c + a0;
        D[k] = (q * tr * c + D[k] * a0) / a1; D[k + 1] = (q * tg * c + D[k + 1] * a0) / a1; D[k + 2] = (q * tb * c + D[k + 2] * a0) / a1; D[k + 3] = a1;
      }
    }
    ton(r, g, b) { const D = this.d; for (let k = 0; k < D.length; k += 4) { D[k] *= r; D[k + 1] *= g; D[k + 2] *= b; } }   // odtenek cele celice
    list(x, y, a, len, w, sh, r, o) { const q = (r() - 0.5) * 0.16; this.l(x, y, a, len, w, sh, 1 + q, 1, 1 - q * 0.8, o); }
    vejica(x, y, a, len, w, sh) { this.l(x, y, a, len, w, sh, 1.25, 0.78, 0.95, VEJA); }
  }
  const kup = (P, r, n, B, len, sir, o, s0, s1) => {   // listje v gručah B = [[x, y, polmer], …]: spodaj temno, zgoraj svetlo
    for (let k = 0; k < n; k++) { const b = B[(r() * B.length) | 0], a = r() * TAU, d = Math.sqrt(r()) * b[2], l = len * (0.75 + 0.5 * r()); const x = b[0] + Math.cos(a) * d, y = b[1] + Math.sin(a) * d, u = a + (r() - 0.5) * 2.4;
      P.list(x - Math.cos(u) * l * 0.5, y - Math.sin(u) * l * 0.5, u, l, l * sir, (s0 + (s1 - s0) * k / n) * (0.88 + 0.24 * r()), r, o); }
  };
  const CELICE = {
    smreka(P, r) {   // veja smreke: os po u, na vsako stran ločene vejice z iglicami in zrak med njimi, konice svetlejše
      const vej = (x, y, a, L, l, sv) => { const n = Math.max(4, Math.round(L / 0.014)), C = Math.cos(a), S = Math.sin(a); P.vejica(x, y, a, L * 0.9, 0.009, 0.42);
        for (let q = 0; q <= n; q++) { const t = q / n, b = sv * (0.66 + 0.46 * t); for (const z of [1, -1]) P.list(x + C * L * t, y + S * L * t, a + z * (0.95 - 0.55 * t + 0.3 * (r() - 0.5)), l * (1 - 0.3 * t) * (0.8 + 0.4 * r()), 0.015, b * (0.86 + 0.28 * r()), r, IGLA); } };
      P.vejica(0, 0.5, 0, 0.93, 0.022, 0.5);
      for (let k = 0; k < 9; k++) for (const s of [1, -1]) {
        const t = 0.015 + 0.102 * k + (s > 0 ? 0 : 0.048), L = 0.5 * Math.pow(1 - t, 0.62) * (0.66 + 0.34 * Math.min(1, t / 0.16)) * (0.84 + 0.24 * r()), a = s * (1.02 - 0.34 * t + 0.14 * (r() - 0.5)), C = Math.cos(a), S = Math.sin(a);
        if (L > 0.16) for (const q of [0.34, 0.6]) for (const z of [1, -1]) vej(t + C * L * q, 0.5 + S * L * q, a + z * 0.66, L * 0.42 * (1.12 - q), 0.032, 0.78);
        vej(t, 0.5, a, L, 0.038, 0.86);
      }
      vej(0.02, 0.5, 0, 0.93, 0.05, 0.9);
    },
    bor(P, r) {   // šopi iglic na kratkih vejicah: vejice spodaj, šopi po vrsti od temnih k svetlim, vmes zrak
      const N = 118, T = []; for (let k = 0; k < N; k++) { const d = 0.425 * Math.sqrt((k + 0.4) / N) * (0.88 + 0.24 * r()), a = k * 2.4 + 0.3 * r(); T.push([0.5 + d * Math.cos(a), 0.5 + d * Math.sin(a), 0.034 + 0.024 * r(), ((k * 47) % N) / (N - 1)]); }
      for (const t of T) P.vejica(0.5, 0.46, Math.atan2(t[1] - 0.46, t[0] - 0.5), Math.hypot(t[0] - 0.5, t[1] - 0.46), 0.012, 0.34);
      T.sort((p, q) => p[3] - q[3]); for (const [x, y, l, q] of T) for (let m = 0; m < 22; m++) { const b = r() * TAU, g = m < 11 ? 0.8 : 1; P.list(x, y, b, l * (m < 11 ? 1 : 0.7) * (0.6 + 0.7 * r()), 0.0088, (0.54 + 0.38 * q) * g * (0.92 + 0.2 * Math.sin(b)), r, IGLA); }
    },
    list(P, r) {   // gruča listov listavca
      const B = [[0.5, 0.5, 0.26], [0.3, 0.36, 0.17], [0.7, 0.34, 0.17], [0.25, 0.62, 0.17], [0.75, 0.62, 0.17], [0.5, 0.76, 0.17], [0.5, 0.24, 0.16]];
      for (const b of B) P.vejica(0.5, 0.3, Math.atan2(b[1] - 0.3, b[0] - 0.5), Math.hypot(b[0] - 0.5, b[1] - 0.3) + 0.08, 0.014, 0.4);
      kup(P, r, 760, B, 0.055, 0.66, LIST, 0.46, 1.04);
    },
    breza(P, r) {   // viseče tanke vejice z drobnim listjem
      for (let k = 0; k < 34; k++) { const x = 0.5 + (r() - 0.5) * 0.62, y = 0.55 + 0.4 * r(), a = -PI / 2 + (x - 0.5) * 1.1 + (r() - 0.5) * 0.5, L = Math.min(y - 0.05, 0.3 + 0.35 * r()), q = 0.55 + 0.45 * k / 34; P.vejica(x, y, a, L, 0.007, 0.5);
        for (let t = 0; t < 1; t += 0.075) { const u = a + (r() < 0.5 ? 1 : -1) * (0.5 + 0.5 * r()); P.list(x + Math.cos(a) * L * t, y + Math.sin(a) * L * t, u, 0.05 + 0.018 * r(), 0.036, q * (0.85 + 0.25 * r()), r, LIST); } }
    },
    palma(P, r) {   // pernati list palme: rebro po u, lističi na obe strani
      for (let pas = 0; pas < 2; pas++) for (let t = 0.06; t < 0.985; t += 0.0165) for (const s of [1, -1]) {
        const L = 0.5 * Math.pow(Math.sin(PI * Math.min(1, 0.16 + 0.82 * t)), 0.55) * (0.86 + 0.16 * r()), a = s * (1.12 - 0.5 * t + 0.1 * (r() - 0.5)) ; if (pas && r() < 0.35) continue;
        P.list(t, 0.5, a, Math.min(L, 0.485 / Math.max(0.35, Math.sin(Math.abs(a))), (1 - t) / Math.cos(a) * 0.97 + 0.012), 0.0145, (pas ? 0.92 : 0.6) * (0.86 + 0.26 * r()), r, IGLA); }
      P.l(0, 0.5, 0, 0.97, 0.03, 0.95, 1.25, 1.02, 0.9, VEJA);
    },
    pahljaca(P, r) {   // pahljačast list
      for (let k = 0; k < 34; k++) { const a = -0.42 + (PI + 0.84) * k / 33, L = 0.44 + 0.1 * Math.sin(a) + 0.05 * r(); P.list(0.5, 0.4, a, L, 0.062, (k % 2 ? 0.95 : 0.7) * (0.9 + 0.2 * r()), r, SUL); }
      P.vejica(0.5, 0, PI / 2, 0.44, 0.03, 0.8);
    },
    cipresa(P, r) {   // pokončni plamenasti poganjki
      for (let k = 0; k < 210; k++) { const q = k / 210, y = 0.8 * (1 - q) + 0.02, x = 0.5 + (r() - 0.5) * 0.8 * (1 - 0.35 * y), a = PI / 2 + (x - 0.5) * 0.7 + (r() - 0.5) * 0.5, L = 0.13 + 0.12 * r(), s = 0.5 + 0.5 * r();
        P.list(x, y, a, L, 0.036, s * (0.75 + 0.25 * q), r, SUL); for (const z of [1, -1]) P.list(x + Math.cos(a) * L * 0.3, y + Math.sin(a) * L * 0.3, a + z * 0.6, L * 0.45, 0.024, s * 0.95, r, IGLA); }
    },
    grm(P, r) {   // vejnat grm: veje od spodaj navzgor
      for (let k = 0; k < 26; k++) { const a = PI / 2 + (((k * 11) % 26) / 25 - 0.5) * 2.5, L = (0.55 + 0.35 * r()) * (1 - 0.32 * Math.abs(Math.cos(a))), q = 0.5 + 0.5 * k / 26, x0 = 0.5 + 0.1 * (r() - 0.5); P.vejica(x0, 0.02, a, L, 0.013, 0.45);
        for (let t = 0.16; t < 1.02; t += 0.052) for (const z of [1, -1]) P.list(x0 + Math.cos(a) * L * t, 0.02 + Math.sin(a) * L * t, a + z * (0.6 + 0.6 * r()), 0.062 + 0.026 * r(), 0.036, q * (0.62 + 0.45 * t) * (0.86 + 0.26 * r()), r, LIST); }
    },
    trava(P, r) {   // šop trave: bilke v treh lomljenih kosih
      for (let k = 0; k < 62; k++) { let x = 0.5 + (r() - 0.5) * 0.42, y = 0.005, a = PI / 2 + (x - 0.5) * 1.2 + (r() - 0.5) * 0.35; const L = (0.55 + 0.42 * r()) / 3, w = 0.022 + 0.012 * r(), q = 0.45 + 0.5 * k / 62, up = a < PI / 2 ? -1 : 1;
        for (let m = 0; m < 3; m++) { P.l(x, y, a, L * 1.04, w * (1 - 0.28 * m), q * (0.62 + 0.24 * m), 1 + 0.06 * m, 1, 0.95, m === 2 ? SUL : VEJA); x += Math.cos(a) * L; y += Math.sin(a) * L; a += up * (0.1 + 0.32 * r()) * (1 + m); } }
    },
    praprot(P, r) {   // praprotni list: trikotno pernat
      for (let t = 0.05; t < 0.97; t += 0.033) for (const s of [1, -1]) { const L = 0.46 * Math.pow(1 - t, 0.8) * Math.min(1, 0.5 + t * 4), a = s * (1.2 - 0.35 * t), ca = Math.cos(a), sa = Math.sin(a), q = 0.7 + 0.3 * r(); P.list(t, 0.5, a, L, 0.012, q * 0.8, r, IGLA);
        for (let z = 0.08; z < 0.96; z += 0.09) for (const m of [1, -1]) P.list(t + ca * L * z, 0.5 + sa * L * z, a + m * 1.1, 0.03 * (1.15 - z) + 0.008, 0.014, q * (0.85 + 0.3 * r()), r, LIST); }
      P.vejica(0, 0.5, 0, 0.96, 0.016, 0.7);
    },
    skorja(P, r) { P.poln(0.62);   // lubje: navpične razpoke
      for (let k = 0; k < 230; k++) { const q = r() < 0.45 ? 0.3 + 0.2 * r() : 0.7 + 0.34 * r(); P.l(r(), r() * 1.1 - 0.1, PI / 2 + (r() - 0.5) * 0.22, 0.08 + 0.26 * r(), 0.014 + 0.026 * r(), q, 1, 0.99, 0.97, SUL); } },
    agava(P, r) {   // mesnat list s svetlim robom in trnom
      P.l(0, 0.5, 0, 0.99, 0.94, 1.12, 1.12, 1.06, 0.9, AGAVA); P.l(0, 0.5, 0, 0.965, 0.82, 0.86, 0.94, 1, 1, AGAVA); P.l(0, 0.5, 0, 0.9, 0.5, 0.72, 0.96, 1, 1.02, AGAVA);
      for (let k = 0; k < 16; k++) P.l(0.02, 0.5 + (r() - 0.5) * 0.42, 0, 0.5 + 0.35 * r(), 0.016, 0.66 + 0.4 * r(), 1, 1, 1, IGLA); P.l(0.93, 0.5, 0, 0.068, 0.03, 0.35, 1.4, 0.8, 0.8, SUL);
    },
    bambus(P, r) {   // ozki viseči listi v pahljačah
      for (let k = 0; k < 44; k++) { const x = 0.5 + (r() - 0.5) * 0.7, y = 0.3 + 0.62 * r(), a = (x < 0.5 ? PI : 0) + (x < 0.5 ? 1 : -1) * (0.3 + 0.5 * r()), q = 0.55 + 0.48 * k / 44; P.vejica(0.5, y + 0.05, Math.atan2(-0.05, x - 0.5), Math.abs(x - 0.5) + 0.02, 0.007, 0.8);
        for (let m = 0; m < 6; m++) P.list(x, y, a + (m - 2.5) * 0.34 + (r() - 0.5) * 0.2, 0.15 + 0.06 * r(), 0.026, q * (0.82 + 0.3 * r()), r, SUL); }
    },
    evkalipt(P, r) {   // srpasti viseči listi v redkih šopih
      for (let k = 0; k < 30; k++) { const a0 = r() * TAU, d = Math.sqrt(r()) * 0.34, x = 0.5 + Math.cos(a0) * d, y = 0.58 + Math.sin(a0) * d * 0.9, q = 0.55 + 0.47 * k / 30; P.vejica(0.5, 0.5, Math.atan2(y - 0.5, x - 0.5), Math.hypot(x - 0.5, y - 0.5), 0.01, 0.7);
        for (let m = 0; m < 9; m++) P.list(x + (r() - 0.5) * 0.06, y + (r() - 0.5) * 0.05, -PI / 2 + (r() - 0.5) * 1.7, 0.12 + 0.06 * r(), 0.024, q * (0.82 + 0.3 * r()), r, SUL); }
    },
    akacija(P, r) {   // plast drobnega pernatega listja (sivozelena, od zgoraj brez leska), vejice od sredine
      for (let k = 0; k < 34; k++) { const a = k * 2.4 + r() * 0.5, L = 0.47 * (0.62 + 0.38 * r()), q = 0.5 + 0.5 * k / 34; P.vejica(0.5, 0.5, a, L, 0.008, 0.38);
        for (let t = 0.16; t < 1; t += 0.05 + 0.06 * r()) for (const z of [1, -1]) { if (r() < 0.12) continue; const u = a + z * (0.5 + 0.9 * r()), x = 0.5 + Math.cos(a) * L * t, y = 0.5 + Math.sin(a) * L * t, e = 0.015 + 0.01 * r(), n = 3 + (r() * 3 | 0), s = q * (0.72 + 0.5 * r());
          for (let m = 0; m < n; m++) for (const w of [1, -1]) P.list(x + Math.cos(u) * e * m, y + Math.sin(u) * e * m, u + w * (0.8 + 0.5 * r()), 0.024, 0.013, s * (0.9 + 0.2 * r()), r, LIST); } }
      P.ton(0.88, 0.85, 0.92);
    },
    plasc(P, r) {   // plašč iglavca: prek celice povešene veje, zgoraj (pri deblu) polno in temno, spodaj ločene konice; zgornji del je hkrati neprosojna notranjost vseh krošenj (»gosto«)
      P.poln(0.36, 0.47); const vej = (x, y, a, L, l, sv) => { const n = Math.max(3, Math.round(L / 0.013)), C = Math.cos(a), S = Math.sin(a);
        for (let q = 0; q <= n; q++) { const t = q / n; for (const z of [1, -1]) P.list(x + C * L * t, y + S * L * t, a + z * (0.9 - 0.5 * t + 0.3 * (r() - 0.5)), l * (1 - 0.3 * t) * (0.8 + 0.4 * r()), 0.014, sv * (0.7 + 0.42 * t) * (0.86 + 0.28 * r()), r, IGLA); } };
      for (let k = 0; k < 300; k++) P.list(r(), 0.45 * r(), PI / 2 + (r() - 0.5) * 2, 0.07, 0.02, 0.3 + 0.24 * r(), r, IGLA);
      const V = []; for (let k = 0; k < 9; k++) V.push([(k + 0.5 + 0.5 * (r() - 0.5)) / 9, k % 2, r()]); V.sort((p, q) => p[1] - q[1]);
      for (const [x, z, w] of V) { const L = (z ? 0.86 : 0.74) + 0.13 * w, sv = z ? 0.98 : 0.66, na = (w - 0.5) * 0.12;
        for (let y = 0.1; y < L - 0.04; y += 0.06) { const t = y / L, l = 0.14 * Math.pow(1 - t, 0.55) + 0.02; for (const s of [1, -1]) vej(x + na * y, y, PI / 2 - s * (0.92 - 0.4 * t + 0.2 * (r() - 0.5)), l * (0.8 + 0.4 * r()), 0.024, sv * (0.55 + 0.5 * t)); }
        P.vejica(x, 0, PI / 2 - na, L * 0.9, 0.01, 0.4); vej(x, 0.05, PI / 2 - na, L - 0.05, 0.026, sv * 0.95); }
    },
  };
  const IMENA = Object.keys(CELICE), AT = 0.4;   // (AT: prag prekrivnosti v senčilniku)
  const SV = 200;   // (polna svetlost 1 = 200 od 255: listi so lahko do 1,27 svetlejši od barve vrste)
  const ATLASI = {};
  // stopnje slike (kvadrat N × N, cx × cy celic): povprečje 2 × 2, prekrivnost vsake celice ohranjena (sicer se listje v daljavi stanjša v nič)
  function stopnje(S, N, cx, cy, pok, sred, sv) {
    const mip = [];
    for (let w = N, l = 0; ; w >>= 1, l++) {
      const U = new Uint8Array(w * w * 4), cw = (w / cx) | 0, ch = (w / cy) | 0;
      if (!cw || !ch) for (let k = 0; k < U.length; k++) U[k] = k % 4 === 3 ? 160 : 150;
      else for (let c = 0; c < cx * cy; c++) {
        const ox = (c % cx) * cw, oy = ((c / cx) | 0) * ch, m = sred[c]; let g = 1;
        if (l > 0 && cw >= 4 && pok[c] < 0.995) { let lo = 0.6, hi = 5; for (let z = 0; z < 9; z++) { g = (lo + hi) / 2; let q = 0; for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) if (S[((oy + j) * w + ox + i) * 4 + 3] * g > AT) q++; if (q / (cw * ch) < pok[c]) lo = g; else hi = g; } }
        for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const k = ((oy + j) * w + ox + i) * 4, a = S[k + 3];
          for (let e = 0; e < 3; e++) U[k + e] = Math.min(255, Math.round((a > 0.004 ? S[k + e] / a : m[e]) * sv)); U[k + 3] = Math.min(255, Math.round(a * g * 255)); }
      }
      mip.push({ data: U, width: w, height: w }); if (w === 1) return mip;
      const h = w >> 1, M = new Float32Array(h * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < h; i++) for (let e = 0; e < 4; e++) M[(j * h + i) * 4 + e] = (S[(j * 2 * w + i * 2) * 4 + e] + S[(j * 2 * w + i * 2 + 1) * 4 + e] + S[((j * 2 + 1) * w + i * 2) * 4 + e] + S[((j * 2 + 1) * w + i * 2 + 1) * 4 + e]) / 4;
      S = M;
    }
  }
  // zima: iste celice, le listje je odpadlo. Vejice se cepijo, na nekaterih leži sneg; barve so prave (barva vrste na ogliščih je pozimi svetlo siva), debla in druge celice ostanejo
  const vejevje = (P, r, x, y, a, L, w, n) => {
    const q = 0.8 + 0.4 * r(), C = Math.cos(a), S = Math.sin(a); P.l(x, y, a, L, w, q, 0.48, 0.435, 0.4, VEJA); if (Math.abs(C) > 0.35 && r() < 0.6) P.l(x + C * L * 0.08, y + S * L * 0.08 + w * 0.4, a, L * (0.5 + 0.4 * r()), w * 0.62, 1.12, 0.98, 1, 1.03, VEJA);
    if (n) for (let k = 0, m = 4 + n; k < m; k++) { const t = 0.22 + 0.74 * (k + 0.6 * r()) / m; vejevje(P, r, x + C * L * t, y + S * L * t, a + (k % 2 ? 1 : -1) * (0.4 + 0.45 * r()), L * (0.52 - 0.22 * t) * (0.8 + 0.4 * r()), Math.max(0.0075, w * 0.62), n - 1); }
  };
  const GOLE = {
    list(P, r) { for (let k = 0; k < 5; k++) { const a = r() * 0.8 + k / 5 * TAU; vejevje(P, r, 0.5, 0.5, a, 0.34 + 0.15 * r(), 0.022, 1); } },
    breza(P, r) { for (let k = 0; k < 9; k++) { const x = 0.12 + 0.76 * (k + r()) / 9, y = 0.6 + 0.36 * r(); vejevje(P, r, x, y, -PI / 2 + (x - 0.5) * 1.1 + (r() - 0.5) * 0.5, Math.min(y - 0.05, 0.3 + 0.36 * r()), 0.014, 1); } },
    grm(P, r) { for (let k = 0; k < 11; k++) { const a = PI / 2 + ((k + 0.5) / 11 - 0.5) * 2.4 + (r() - 0.5) * 0.15; vejevje(P, r, 0.5 + 0.1 * (r() - 0.5), 0.02, a, (0.56 + 0.32 * r()) * (1 - 0.3 * Math.abs(Math.cos(a))), 0.016, 2); } },
    smreka(P, r) { P.l(0, 0.5, 0, 0.96, 0.02, 1, 0.48, 0.435, 0.4, VEJA); for (let k = 0; k < 18; k++) { const t = 0.04 + 0.9 * k / 18; vejevje(P, r, t, 0.5, (k % 2 ? 1 : -1) * (0.85 + 0.3 * r()), 0.4 * Math.pow(1 - t, 0.6) + 0.04, 0.011, 1); } },
    plasc(P, r) { for (let k = 0; k < 9; k++) { const x = (k + 0.5 + 0.5 * (r() - 0.5)) / 9; vejevje(P, r, x, 0, PI / 2 + (r() - 0.5) * 0.2, 0.7 + 0.28 * r(), 0.021, 1); } },
  }; GOLE.bor = GOLE.list;
  const GOLI = {};
  function goli(n) { return GOLI[n] || (GOLI[n] = narisi(n, GOLE)); }
  function atlas(n) { return ATLASI[n] || (ATLASI[n] = narisi(n, {})); }
  function narisi(n, DR) {
    const N = n * 4, F = new Float32Array(N * N * 4), pok = [], sred = [];   // (F: barva pomnožena s prekrivnostjo)
    IMENA.forEach((ime, c) => {
      const P = new Platno(n); (DR[ime] || CELICE[ime])(P, rng(101 + c * 17)); const D = P.d, ox = (c % 4) * n, oy = ((c / 4) | 0) * n; let q = 0, R = 0, G = 0, B = 0, A = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4, m = ((oy + j) * N + ox + i) * 4, a = D[k + 3]; F[m] = D[k] * a; F[m + 1] = D[k + 1] * a; F[m + 2] = D[k + 2] * a; F[m + 3] = a; if (a > AT) q++; R += F[m]; G += F[m + 1]; B += F[m + 2]; A += a; }
      pok.push(q / (n * n)); sred.push([R / A, G / A, B / A]);
    });
    const mip = stopnje(F, N, 4, 4, pok, sred, SV);
    return { n, N, mip, sred };
  }
  const SIVI = {};
  function siv(n) {   // ista slika brez odtenka, za zasnežena drevesa (rjave vejice bi bile na snegu rožnate)
    if (SIVI[n]) return SIVI[n]; const A = atlas(n), L = (q, k) => 0.3 * q[k] + 0.59 * q[k + 1] + 0.11 * q[k + 2];
    return (SIVI[n] = { n, N: A.N, sred: A.sred.map(q => { const l = L(q, 0); return [l, l, l]; }), mip: A.mip.map(q => { const U = q.data.slice(); for (let k = 0; k < U.length; k += 4) U[k] = U[k + 1] = U[k + 2] = Math.round(L(U, k)); return { data: U, width: q.width, height: q.height }; }) });
  }

  /* ---------------- 2. geometrija ---------------- */
  const CI = {}; IMENA.forEach((k, i) => { CI[k] = i; }); CI.gosto = CI.plasc;
  const nor = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  class Lik {
    constructor(m) { this.m = m; this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.o = []; this.dvo = false; }   // dvo: listi se vidijo tudi od zadaj (deblo, jedro in šopi proti kameri se ne)
    v(x, y, z, nr, c, u, v, s, b) { if (c === 'gosto') v *= 0.42; const r = CI[c], P = 0.012, B = b || this.m.list; this.p.push(x, y, z); this.n.push(nr[0], nr[1], nr[2]); this.u.push(((r % 4) + P + (1 - 2 * P) * u) / 4, (((r / 4) | 0) + P + (1 - 2 * P) * v) / 4); this.c.push(B[0] * s, B[1] * s, B[2] * s); this.o.push(0, 0, 0); return this.p.length / 3 - 1; }
    q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    // listna ploskev: središče, pol-vektorja (a po u, b po v), smer osvetlitve n, svetlost spodaj/zgoraj
    pl(c, x, y, z, a, b, n, s0, s1, B) { this.dvo = true;
      const k = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].map(([i, j, u, v]) => { const dx = a[0] * i + b[0] * j, dy = a[1] * i + b[1] * j, dz = a[2] * i + b[2] * j, l = Math.hypot(dx, dy, dz) || 1; return this.v(x + dx, y + dy, z + dz, nor(n[0] + dx / l * 0.45, n[1] + dy / l * 0.45, n[2] + dz / l * 0.45), c, u, v, j < 0 ? s0 : s1, B); });
      this.q(k[0], k[1], k[2], k[3]);
    }
    // šop, obrnjen h kameri (v pogonu in na sliki enako): središče, pol stranice g, zasuk slike q, nagib iz ravnine zaslona nx in ny, smer osvetlitve n
    kar(c, x, y, z, g, q, nx, ny, n, s0, s1) {
      const C = Math.cos(q) * g, S = Math.sin(q) * g, k = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].map(([i, j, u, v]) => {
        const a = C * i - S * j, b = S * i + C * j, e = this.v(x, y, z, n, c, u, v, s0 + (s1 - s0) * (0.5 + b / g * 0.36)); this.o[e * 3] = a; this.o[e * 3 + 1] = b; this.o[e * 3 + 2] = a * nx + b * ny; return e; });
      this.q(k[0], k[1], k[2], k[3]);
    }
    // veja ali list v prerezih: točke osi T, širine S, robova nižje za zv × širina; vsak prerez ima levi rob, os in desni rob
    trak(c, T, S, zv, s0, s1, gor) { this.dvo = true;
      const K = T.length; let pr = null;
      for (let k = 0; k < K; k++) { const A = T[Math.max(0, k - 1)], B = T[Math.min(K - 1, k + 1)], dx = B[0] - A[0], dz = B[2] - A[2], h = Math.hypot(dx, dz) || 1, sx = -dz / h, sz = dx / h, w = S[k] / 2, u = k / (K - 1), s = s0 + (s1 - s0) * u, t = T[k], g = gor == null ? 0.62 : gor, ox = dx / h * 0.5, oz = dz / h * 0.5;
        const v = [this.v(t[0] - sx * w, t[1] - zv * w, t[2] - sz * w, nor(ox - sx * 0.55, g, oz - sz * 0.55), c, u, 0, s * 0.96), this.v(t[0], t[1], t[2], nor(ox, g + 0.1, oz), c, u, 0.5, s * 0.88), this.v(t[0] + sx * w, t[1] - zv * w, t[2] + sz * w, nor(ox + sx * 0.55, g, oz + sz * 0.55), c, u, 1, s * 0.96)];
        if (pr) { this.q(pr[0], v[0], v[1], pr[1]); this.q(pr[1], v[1], v[2], pr[2]); } pr = v; }
    }
    // deblo ali veja: točke osi T, polmeri R, k strani
    cev(T, R, k, b, s0, s1, cel) {
      const B = b || this.m.lub; let pr = null; T.forEach((t, j) => { const v = []; for (let q = 0; q <= k; q++) { const a = q / k * TAU; v.push(this.v(t[0] + Math.cos(a) * R[j], t[1], t[2] + Math.sin(a) * R[j], nor(Math.cos(a), 0.12, Math.sin(a)), cel || 'skorja', q / k, (j / (T.length - 1)), (s0 == null ? 1 : s0) + ((s1 == null ? 1 : s1) - (s0 == null ? 1 : s0)) * j / (T.length - 1), B)); }
        if (pr) for (let q = 0; q < k; q++) this.q(pr[q], v[q], v[q + 1], pr[q + 1]); pr = v; });
    }
    // temna notranjost krošnje (dvojna piramida s k stranmi): skoznjo se ne vidi
    jedro(x, y, z, r, h, k, s) {
      const o = (a, e) => { const c = Math.cos(e), n = nor(Math.cos(a) * c, Math.sin(e) * 0.8, Math.sin(a) * c); return [x + Math.cos(a) * c * r, y + Math.sin(e) * h, z + Math.sin(a) * c * r, n]; }, V = [];
      const T = o(0, PI / 2), D = o(0, -PI / 2); for (let q = 0; q <= k; q++) { const a = q / k * TAU, e = q % k % 2 ? 0.3 : -0.3, t = o(a, e); V.push(this.v(t[0], t[1], t[2], t[3], 'gosto', q / k, 0.5 + e, s)); }
      for (let q = 0; q < k; q++) { const a = (q + 0.5) / k; this.i.push(V[q], this.v(T[0], T[1], T[2], [0, 0.75, 0.1], 'gosto', a, 1, s * 1.15), V[q + 1], V[q], V[q + 1], this.v(D[0], D[1], D[2], [0, -0.7, 0.1], 'gosto', a, 0, s * 0.6)); }
    }
  }


  /* ---------------- 3. vrste ---------------- */
  // Vse v prostoru, kjer je merilo v vse smeri enako. m: H višina, R doseg krošnje, foot začetek krošnje, list in lub barvi, seme.
  const ZK = PI * (3 - Math.sqrt(5)), mes = (a, b, t) => a + (b - a) * t;
  // grozd listja: n šopov po elipsoidu (R vodoravno, h navpično) od vrha do dno × h pod sredino; vel = pol šopa : R, nag = nagib iz ravnine zaslona, vis = listje visi
  function grozd(L, r, cel, x, y, z, R, h, n, vel, s0, s1, nag, dno, vis) {
    const f = r() * TAU, d0 = dno === undefined ? 0.35 : dno; if (L.m.redko) { n = Math.max(4, Math.round(n * 0.66)); vel *= 1.13; }   // (redko: raven NIZKA, manj in malo večji šopi)
    for (let k = 0; k < n; k++) {
      const Y = 1 - (k + 0.5) / n * (1 + d0), c = Math.sqrt(Math.max(0, 1 - Y * Y)), a = f + k * ZK, dx = Math.cos(a) * c, dz = Math.sin(a) * c, s = mes(s0, s1, (Y + d0) / (1 + d0));
      L.kar(cel, x + dx * R * 0.66, y + Y * h * 0.66, z + dz * R * 0.66, vel * R * (0.85 + r() * 0.3), vis ? (r() - 0.5) * 0.5 : r() * TAU, (r() - 0.5) * nag * 1.5, (r() - 0.5) * nag * 1.5, nor(dx, Y * 0.7 + 0.15, dz), s * 0.88, s * 1.04);
    }
  }
  // veje v vencih okoli debla (iglavci, breza): P.K vencev, P.b vej v spodnjem, P.obl(t) doseg, P.dvig in P.povesi v dolžinah veje, P.sir pol širine
  // plašči gostega iglavca: P.K plaščev povešenih vej drug čez drugega, vsak iz sodega števila polj (celica plasc, izmenoma zrcaljena, da se veje stikajo), rob neenak
  function plasci(L, r, m, P) { L.dvo = true;
    const { H, R } = m, f = P.f === undefined ? m.foot : P.f, Y = k => mes(f, H * P.vrh, Math.pow(k / (P.K - 1), 0.92));
    for (let k = 0; k < P.K; k++) {
      const t = k / (P.K - 1), y = Y(k), h = (Y(k + 1) - y) * P.cez, n = 2 * Math.max(2, Math.round((P.b - t * P.manj) / 2)), f0 = k * 1.9 + r(), ro = R * P.obl(t) + 0.03 * H * (1 - 0.4 * t), V = [], s = P.s + 0.12 * t;
      for (let j = 0; j < n; j++) {
        const a = f0 + (j + (r() - 0.5) * 0.3) / n * TAU, C = Math.cos(a), S = Math.sin(a), q = ro * (0.86 + 0.26 * r()), u = j % 2, d = (r() - 0.5) * 0.016 * H;
        V.push([L.v(C * q * 0.1, y + h, S * q * 0.1, nor(C * 0.7, 0.7, S * 0.7), 'plasc', u, 0.04, s * 0.7), L.v(C * q * 0.6, y + h * P.pas + d, S * q * 0.6, nor(C * 0.72, 0.68, S * 0.72), 'plasc', u, 0.54, s * 0.86), L.v(C * q, y - P.povesi * q + d, S * q, nor(C * 0.8, 0.58, S * 0.8), 'plasc', u, 1, s)]);
      }
      for (let j = 0; j < n; j++) { const A = V[j], B = V[(j + 1) % n]; L.q(A[0], A[1], B[1], B[0]); L.q(A[1], A[2], B[2], B[1]); }
    }
  }
  function venci(L, r, m, P) {
    const { H, R } = m, f = P.f === undefined ? m.foot : P.f;
    for (let k = 0; k < P.K; k++) {
      const t = k / (P.K - 1), y = mes(f, H * P.vrh, Math.pow(t, 0.94)), n = Math.max(3, Math.round(P.b - t * P.manj)), f0 = k * 1.9 + r() * 0.5;
      for (let j = 0; j < n; j++) {
        const a = f0 + (j + (r() - 0.5) * 0.35) / n * TAU, l = (R * P.obl(t) + 0.03 * H) * (0.86 + 0.26 * r()), C = Math.cos(a), S = Math.sin(a), y0 = y + (r() - 0.5) * 0.02 * H, pv = P.povesi * (1 - 0.45 * t);
        const T = [[0, y0 + P.dvig * l * 0.4, 0], [C * l * 0.5, y0 + P.dvig * l, S * l * 0.5], [C * l, y0 - pv * l, S * l]], w = P.sir * l + 0.012 * H, s = P.s + 0.12 * t;
        if (t > (P.pregib === undefined ? 0.72 : P.pregib)) T.splice(1, 1);
        L.trak(P.cel, T, T.map(() => w), P.zv, s * 0.52, s, 0.62);
      }
    }
  }
  const deblo = (L, m, d, vrh, k, r, nag) => {   // deblo do višine vrh, d = polmer spodaj : H, nag = nagib (vrne točko na višini y)
    const H = m.H, x = (r() - 0.5) * (nag || 0) * H, z = (r() - 0.5) * (nag || 0) * H, T = [0, 0.12, 0.55, 1].map(t => [x * t * t, vrh * t, z * t * t]);
    L.cev(T, [d * 1.35 * H, d * 0.95 * H, d * 0.68 * H, d * 0.3 * H], k, null, 0.72, 1, 'skorja'); return y => { const t = Math.min(1, y / vrh); return [x * t * t, y, z * t * t]; };
  };
  const veja = (L, a, b, d0, d1, s) => L.cev([a, b], [d0, d1], 3, null, s || 0.62, s || 0.7, 'skorja');

  // iglavec v vencih: smreka in jelka, macesen, vitka cedra, zasnežena smreka
  const iglavec = (L, r, m, P) => {
    const { H, R, foot } = m; if (m.redko && P.cez) P = Object.assign({}, P, { K: Math.max(5, Math.round(P.K * 0.72)), b: Math.max(4, P.b - 2) }); if (P.barva) m.list = m.list.map((x, i) => x * P.barva[i]); deblo(L, m, P.d || 0.014, H * 0.97, 5, r, 0);
    if (P.jedro) L.cev([[0, foot + 0.02 * H, 0], [0, mes(foot, H, 0.5), 0], [0, H * 0.92, 0]], [R * P.jedro, R * P.jedro * 0.62, R * 0.03], 6, m.list, 0.46, 0.72, 'gosto');
    (P.cez ? plasci : venci)(L, r, m, P); const w = 0.035 * H; for (const a of [0.4, 0.4 + PI / 2]) L.pl(P.cel, 0, H * 0.945, 0, [0, H * 0.055, 0], [Math.cos(a) * w, 0, Math.sin(a) * w], [0.2, 0.7, 0.2], 1.05, 1.05);
  };
  // bor: golo deblo, neenakomerna krošnja iz grozdov iglic na vejah
  const borovec = (L, r, m, P) => {
    const { H, R } = m, f = Math.max(m.foot, P.f * H), d = deblo(L, m, P.d, H * 0.92, 6, r, 0.1), n = P.n;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, a = k * ZK + r() * 0.6, y = mes(f, H * P.vrh, Math.pow(t, P.y || 0.85)), g = R * P.g * (1 - 0.3 * t) * (0.85 + 0.3 * r()), q = Math.max(0, (R * P.obl(t) - g * 0.75) * (0.8 + 0.3 * r())), o = d(y), x = o[0] + Math.cos(a) * q, z = o[2] + Math.sin(a) * q;
      if (q > 0.1 * R) veja(L, d(Math.max(f * 0.8, y - q * 0.55)), [x, y - g * 0.1, z], 0.0075 * H, 0.003 * H);
      grozd(L, r, P.cel || 'bor', x, y, z, g, g * P.h, P.p, 0.92, (P.s0 || 0.5) + 0.12 * t, 0.9 + 0.14 * t, 0.9, P.dno === undefined ? 0.1 : P.dno);
    }
    if (P.jedro) L.jedro(0, mes(f, H, 0.5), 0, R * P.jedro, (H - f) * 0.34, 5, 0.72);
  };
  // sneg na drevesu: leži na osvetljenih delih vej (svetlost ploskve od od do do), v vrzelih med njimi ostanejo temne iglice; lubje ostane
  const zasnezi = (L, r, m, od, dod, meh) => {
    const I = [0.2, 0.29, 0.21], W = [0.94, 0.97, 1];
    for (let i = 0; i < L.c.length; i += 3) {
      if (L.c[i + 1] <= L.c[i]) continue; const s = L.c[i + 1] / m.list[1], b = Math.min(1, Math.max(0, (s - od) / (dod - od))) * (1 - 0.45 * r() * r());
      for (let f = 0; f < 3; f++) L.c[i + f] = mes(I[f], W[f], b) * mes(s, 1, meh + b * (0.8 - meh));
    }
  };
  // listavec: deblo, nekaj debelih vej, krošnja iz režnjev; P.f začetek krošnje, P.rez režnjev v spodnjem in zgornjem vencu, P.p ploskev na reženj
  const listavec = (L, r, m, P) => {
    const { H, R } = m, f = Math.max(m.foot, P.f * H), h = H - f, d = deblo(L, m, P.d, f + h * 0.62, 6, r, 0.06), g = R * P.g, cel = P.cel || 'list', W = [];
    P.rez.forEach((n, v) => { const t = P.rez.length > 1 ? v / (P.rez.length - 1) : 0.5, f0 = r() * TAU; for (let k = 0; k < n; k++) W.push([f0 + (k + (r() - 0.5) * 0.4) / n * TAU, mes(P.y0, P.y1, t) + (r() - 0.5) * 0.08, mes(1, P.oz, t) * (0.9 + 0.2 * r()), mes(1, 0.9, t)]); });
    W.push([r() * TAU, 1, 0.12, 0.92]);
    W.forEach(([a, ty, q, u], k) => {
      const e = g * u * (0.9 + 0.22 * r()), eh = Math.min(e * P.h, h * 0.48), b = Math.max(0, R - e * 0.95) * q, y = Math.min(H - eh * 0.86, f + eh * 0.7 + (h - eh * 1.5) * ty), x = Math.cos(a) * b, z = Math.sin(a) * b;
      if (k % 2 === 0 && k < 8 && b > 0.1 * R) veja(L, d(f * 0.82), [x * 0.85, y - eh * 0.15, z * 0.85], P.d * 0.52 * H, 0.005 * H);
      grozd(L, r, cel, x, y, z, e, eh, P.p, P.vel || 0.62, (P.s0 || 0.56) + 0.1 * ty, (P.s1 || 0.88) + 0.16 * ty, 0.75, 0.3);
    });
    L.jedro(0, f + h * 0.5, 0, R * (P.jedro || 0.6), h * 0.4, 6, P.js || 0.78);
  };
  // palma: listi iz enega vrha; P.n listov, P.gor/P.dol najvišji in najnižji naklon, P.lok povešenost, P.sir pol širine : dolžina
  const listi = (L, r, m, P, o) => {
    for (let k = 0; k < P.n; k++) {
      const t = (k + 0.5) / P.n, a = k * ZK + r() * 0.3, l = P.l * (0.88 + 0.22 * r()) * (P.kr ? mes(P.kr, 1, Math.min(1, t * 1.6)) : 1), T = [o.slice()], S = P.sek || 3; let e = mes(P.gor, P.dol, Math.pow(t, P.pot || 0.8)) + (r() - 0.5) * 0.16;
      for (let q = 0; q < S; q++) { const p = T[q], c = Math.cos(e) * l / S; T.push([p[0] + Math.cos(a) * c, p[1] + Math.sin(e) * l / S, p[2] + Math.sin(a) * c]); e -= P.lok * (1 + q * 0.35) / S; }
      const s = mes(1.08, P.st || 0.72, t); L.trak(P.cel, T, T.map((_, q) => P.sir * l * (q === 0 && P.ozko ? P.ozko : 1)), P.zv, s * (P.s0 || 0.62), s, 0.7);
    }
  };
  const zvon = (a, b) => t => Math.sin(PI * (a + (b - a) * t));
  // breza: belo lubje s temnimi vodoravnimi zarezami in razbrazdanim temnim dnom (ploskvice tik nad deblom, po dva trikotnika)
  const zareze = (L, m, P, f, d) => {
    const H = m.H, r = rng(77), T = [0.09, 0.07, 0.06], vrh = Math.min(f * 1.5, H * 0.5); for (let j = 0; j < 18; j++) L.c[j] = T[j % 3] * 1.6;   // (prvi obroč debla)
    for (let k = 0; k < P.zareze; k++) {
      const y = 0.03 * H + (vrh - 0.03 * H) * (k + 0.2 + 0.6 * r()) / P.zareze, a = k * ZK, C = Math.cos(a), S = Math.sin(a), o = d(y), t = y / (0.94 * H), q = P.d * H * 1.06 * (t < 0.12 ? mes(1.35, 0.95, t / 0.12) : mes(0.95, 0.68, (t - 0.12) / 0.43)), w = q * mes(0.65, 0.95, r()), h = q * mes(0.3, 0.75, r());
      L.pl('skorja', o[0] + C * q, y, o[2] + S * q, [0, h, 0], [-S * w, 0, C * w], [C, 0.12, S], 1, 1, T);
    }
  };
  const visece = (L, r, m, P) => {   // breza, evkalipt: svetlo deblo, listje visi v zavesah z vej
    const { H, R } = m, f = Math.max(m.foot, P.f * H), d = deblo(L, m, P.d, H * 0.94, 5, r, P.nag);
    if (P.zareze) zareze(L, m, P, f, d);
    for (let k = 0; k < P.n; k++) {
      const t = (k + 0.5) / P.n, a = k * ZK + r() * 0.5, y = mes(f + (H - f) * 0.1, H * 0.9, t), g = R * P.g * (1 - 0.25 * t), q = Math.max(0, R * P.obl(t) - g * 0.7) * (0.65 + 0.45 * r()), o = d(y), x = o[0] + Math.cos(a) * q, z = o[2] + Math.sin(a) * q;
      if (k % 2 === 0) veja(L, d(Math.max(f * 0.8, y - q * 0.7)), [x, y + g * 0.2, z], P.d * 0.35 * H, 0.0025 * H, 0.9);
      grozd(L, r, P.cel, x, y - g * 0.12, z, g, g * P.h, P.p, 0.95, 0.6 + 0.12 * t, 0.92 + 0.12 * t, 0.7, 0.4, 1);
      if (k % 2) grozd(L, r, 'list', x, y + g * 0.1, z, g * 0.8, g * 0.5, 2, 0.8, 0.9, 1.04, 0.6, -0.3);
    }
  };
  const VRSTE = {
    smreka: (L, r, m) => iglavec(L, r, m, { K: 11, b: 10, manj: 5, vrh: 0.9, cez: 2, pas: 0.42, obl: t => Math.pow(1 - t, 0.9), povesi: 0.2, cel: 'smreka', s: 1, jedro: 0.34, barva: [1.32, 1.02, 0.74] }),
    jelka: (L, r, m) => iglavec(L, r, m, { K: 11, b: 10, manj: 3, vrh: 0.92, cez: 1.7, pas: 0.3, obl: t => Math.pow(1 - t, 0.62), povesi: 0.05, cel: 'smreka', s: 0.96, jedro: 0.4, barva: [1.2, 1.02, 0.8] }),
    macesen: (L, r, m) => iglavec(L, r, m, { K: 12, b: 9, manj: 4.4, vrh: 0.92, cez: 1.45, pas: 0.36, obl: t => Math.pow(1 - t, 0.8), povesi: 0.14, cel: 'smreka', s: 0.98, jedro: 0, barva: [0.8, 0.92, 0.98] }),   // (svetel in zračen: med venci se vidi deblo)
    cedra: (L, r, m) => {   // japonska cedra: ravno deblo, ozka stožčasta krošnja iz zaobljenih šopov, zloženih drug čez drugega
      const { H, R } = m, f = Math.min(m.foot, 0.34 * H), n = 58, g0 = R * 0.46 + (H - f) * 0.062; deblo(L, m, 0.014, H * 0.95, 5, r, 0);
      L.cev([[0, f + 0.05 * H, 0], [0, mes(f, H, 0.4), 0], [0, H * 0.9, 0]], [R * 0.5, R * 0.42, R * 0.05], 6, m.list, 0.7, 0.9, 'gosto');
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, a = k * ZK + r() * 0.5, C = Math.cos(a), S = Math.sin(a), g = g0 * (1 - 0.55 * t) * (0.85 + 0.3 * r()), q = Math.max(0, R * Math.pow(1 - t * t, 0.62) - g * 0.45) * (0.86 + 0.24 * r());
        L.kar('cipresa', C * q, mes(f, H * 0.965, Math.pow(t, 0.88)), S * q, g, (r() - 0.5) * 0.9, (r() - 0.5) * 0.5, (r() - 0.5) * 0.4, nor(C * 0.85, 0.55, S * 0.85), 0.58 + 0.14 * t, 1.02 + 0.06 * t);
      }
    },
    bor: (L, r, m) => borovec(L, r, m, { f: 0.44, vrh: 0.92, n: 10, g: 0.44, h: 0.62, p: 4, obl: zvon(0.26, 0.9), d: 0.017 }),
    cemprin: (L, r, m) => borovec(L, r, m, { f: 0.16, vrh: 0.93, n: 14, g: 0.44, h: 0.8, p: 4, obl: zvon(0.3, 0.95), d: 0.02, jedro: 0.5, s0: 0.46 }),
    alepski: (L, r, m) => borovec(L, r, m, { f: 0.34, vrh: 0.9, n: 11, g: 0.48, h: 0.66, p: 4, obl: zvon(0.34, 0.86), d: 0.02, jedro: 0.42 }),
    pinija: (L, r, m) => {
      const { H, R } = m, f = Math.max(m.foot, 0.62 * H), h = H - f, d = deblo(L, m, 0.021, f + h * 0.4, 6, r, 0.08), n = 14, g = R * 0.36;
      for (let k = 0; k < n; k++) { const q = Math.sqrt((k + 0.3) / n) * (R - g * 0.82), a = k * ZK, x = Math.cos(a) * q, z = Math.sin(a) * q, y = H - h * (0.36 + 0.34 * (q / R) * (q / R)) - (k % 3) * h * 0.05;
        if (k > 2 && k % 2) veja(L, d(f * 0.84), [x * 0.86, y - h * 0.2, z * 0.86], 0.0095 * H, 0.004 * H); grozd(L, r, 'bor', x, y, z, g, h * 0.42, 4, 1, 0.62, 1.02, 0.5, 0); }
      L.jedro(0, H - h * 0.56, 0, R * 0.74, h * 0.24, 8, 0.66);
    },
    listavec: (L, r, m) => listavec(L, r, m, { f: 0.2, rez: [5, 4], y0: 0.06, y1: 0.6, oz: 0.8, g: 0.5, h: 1, p: 8, d: 0.02 }),
    bukev: (L, r, m) => listavec(L, r, m, { f: 0.24, rez: [4, 4, 3], y0: 0.04, y1: 0.76, oz: 0.62, g: 0.5, h: 1.05, p: 8, d: 0.017 }),
    hrast: (L, r, m) => listavec(L, r, m, { f: 0.16, rez: [6, 4], y0: 0.08, y1: 0.62, oz: 0.66, g: 0.45, h: 0.9, p: 8, d: 0.026, s0: 0.46, s1: 0.86 }),
    oljka: (L, r, m) => listavec(L, r, m, { f: 0.26, rez: [5, 3], y0: 0.12, y1: 0.62, oz: 0.6, g: 0.46, h: 0.8, p: 7, vel: 0.7, d: 0.036, jedro: 0.45 }),
    tropsko: (L, r, m) => listavec(L, r, m, { f: 0.36, rez: [6, 3], y0: 0.1, y1: 0.66, oz: 0.56, g: 0.5, h: 0.8, p: 8, vel: 0.72, d: 0.02, s0: 0.44, s1: 0.86 }),
    velikan: (L, r, m) => listavec(L, r, m, { f: 0.56, rez: [7, 3], y0: 0.1, y1: 0.7, oz: 0.55, g: 0.42, h: 0.8, p: 7, vel: 0.72, d: 0.026, s0: 0.46, jedro: 0.62 }),
    topol: (L, r, m) => listavec(L, r, m, { f: 0.1, rez: [2, 3, 2, 2, 2], y0: 0, y1: 0.9, oz: 0.5, g: 0.8, h: 1.35, p: 6, vel: 0.8, d: 0.016, jedro: 0.5 }),
    breza: (L, r, m) => { const b = Math.max(...m.lub) * 1.4; m.lub = [b, b * 0.985, b * 0.94]; visece(L, r, m, { f: 0.26, n: 14, g: 0.46, h: 1.05, p: 3, obl: zvon(0.3, 0.92), d: 0.011, nag: 0.05, cel: 'breza', zareze: 13 }); },
    evkalipt: (L, r, m) => visece(L, r, m, { f: 0.42, n: 11, g: 0.5, h: 0.72, p: 4, obl: zvon(0.34, 0.8), d: 0.018, nag: 0.14, cel: 'evkalipt' }),
    cipresa: (L, r, m) => {
      const { H, R } = m, f = Math.min(m.foot, 0.07 * H), P = t => (t < 0.3 ? mes(0.66, 1, t / 0.3) : Math.pow(Math.max(0, 1 - (t - 0.3) / 0.7), 0.6)), y = t => mes(f, H, t);
      L.cev([[0, 0, 0], [0, f + 0.06 * H, 0]], [0.018 * H, 0.016 * H], 4, null, 0.8, 0.8, 'skorja');
      const K = [0, 0.3, 0.62, 0.95]; L.cev(K.map(t => [0, y(t), 0]), K.map(t => R * 0.7 * P(t)), 6, m.list, 0.4, 0.62, 'gosto');
      [[0, 0.44], [0.26, 0.74], [0.54, 1.03]].forEach(([a, b], v) => { for (let k = 0; k < 6; k++) {
        const q = (k + v * 0.5 + r() * 0.2) / 6 * TAU, C = Math.cos(q), S = Math.sin(q), r0 = R * P(a + 0.06) * 0.8, r1 = R * P(Math.min(1, b - 0.05)) * 0.7, w = R * Math.max(P(a + 0.1), P((a + b) / 2)) * 0.62, hh = (y(b) - y(a)) / 2;
        L.pl('cipresa', C * (r0 + r1) / 2, (y(a) + y(b)) / 2, S * (r0 + r1) / 2, [-S * w, 0, C * w], [C * (r1 - r0) / 2, hh, S * (r1 - r0) / 2], [C, 0.25, S], 0.72 + 0.12 * v, 0.96 + 0.06 * v); } });
    },
    palma: (L, r, m) => { const { H, R } = m, l = Math.min(R * 1.14, H * 0.6), v = H - l * 0.44, x = 0.09 * H, T = [0, 0.3, 0.65, 1].map(t => [x * (t * t - t * 0.4), v * t, 0]);
      L.cev(T, [0.021 * H, 0.0135 * H, 0.012 * H, 0.0125 * H], 6, null, 0.78, 1, 'skorja'); listi(L, r, m, { n: 18, l, gor: 1.2, dol: -0.42, lok: 1.25, sir: 0.2, cel: 'palma', zv: 0.5, sek: 4, kr: 0.72 }, T[3]); },
    banana: (L, r, m) => { const { H, R } = m; m.lub = m.list.slice();   // (trije zeleni steblaji, kot v naravi, široki povešeni listi)
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + r() * 0.6, q = R * 0.26, h = H * (0.58 - 0.1 * k), x = Math.cos(a) * q, z = Math.sin(a) * q;
        L.cev([[x * 0.7, 0, z * 0.7], [x, h, z]], [0.036 * H, 0.02 * H], 5, m.list, 0.86, 1.1, 'skorja');
        listi(L, r, m, { n: 6, l: Math.min(R * 0.86, H * 0.6), gor: 1.3, dol: 0.1, lok: 1.05, sir: 0.46, cel: 'agava', zv: -0.25, sek: 3, kr: 0.8, s0: 0.66, st: 1 }, [x, h * 0.97, z]); } },
    baobab: (L, r, m) => { const { H, R } = m, v = H * 0.5;   // (debelo kratko deblo, malo debelih vej, redka široka krošnja)
      L.cev([[0, 0, 0], [0, v * 0.35, 0], [0, v * 0.8, 0], [0, v * 1.02, 0]], [0.105 * H, 0.088 * H, 0.07 * H, 0.03 * H], 8, null, 0.86, 1.06, 'skorja');
      for (let k = 0; k < 7; k++) { const a = (k + r() * 0.5) / 7 * TAU, C = Math.cos(a), S = Math.sin(a), q = R * (0.52 + 0.2 * r()), y = H * (0.8 + 0.09 * r());
        L.cev([[C * 0.03 * H, v * (0.84 + 0.1 * r()), S * 0.03 * H], [C * q * 0.55, H * 0.67, S * q * 0.55], [C * q, y, S * q]], [0.03 * H, 0.017 * H, 0.006 * H], 4, null, 0.74, 0.92, 'skorja');
        grozd(L, r, 'list', C * q, y, S * q, R * 0.34, H * 0.08, 5, 0.62, 0.62, 1, 0.4, 0.3); }
      grozd(L, r, 'list', 0, H * 0.9, 0, R * 0.42, H * 0.08, 6, 0.6, 0.66, 1.04, 0.4, 0.3); },
    datlja: (L, r, m) => { const { H, R } = m, l = Math.min(R * 1.1, H * 0.5), v = H - l * 0.62, T = [0, 0.5, 1].map(t => [0, v * t, 0]);
      L.cev(T, [0.026 * H, 0.021 * H, 0.024 * H], 6, null, 0.8, 0.95, 'skorja'); listi(L, r, m, { n: 26, l, gor: 1.36, dol: -0.75, lok: 0.85, sir: 0.13, cel: 'palma', zv: 0.55, sek: 3, kr: 0.8, st: 0.62 }, T[2]); },
    pahljaca: (L, r, m) => { const { H, R } = m, l = Math.min(R * 1.02, H * 0.42), v = H - l * 0.82; L.cev([[0, 0, 0], [0, v * 0.5, 0], [0, v, 0]], [0.024 * H, 0.016 * H, 0.015 * H], 6, null, 0.8, 1, 'skorja');
      L.cev([[0, v - l * 0.75, 0], [0, v, 0]], [l * 0.3, 0.02 * H], 6, null, 0.7, 0.95, 'skorja');
      for (let k = 0; k < 20; k++) { const t = (k + 0.5) / 20, a = k * ZK, e = mes(1.35, -0.7, t), C = Math.cos(a) * Math.cos(e), S = Math.sin(a) * Math.cos(e), Y = Math.sin(e), h = l * (0.9 + 0.2 * r()) / 2, w = h * 0.92;
        L.pl('pahljaca', C * h, v + Y * h, S * h, [-Math.sin(a) * w, 0, Math.cos(a) * w], [C * h, Y * h, S * h], [C * 0.7, 0.65, S * 0.7], mes(0.8, 0.5, t), mes(1.08, 0.74, t)); } },
    akacija: (L, r, m) => { const { H, R } = m, d = deblo(L, m, 0.03, H * 0.52, 5, r, 0.12);
      for (let k = 0; k < 5; k++) { const a = (k + r() * 0.4) / 5 * TAU; veja(L, d(H * (0.36 + 0.03 * k)), [Math.cos(a) * R * 0.62, H * 0.86, Math.sin(a) * R * 0.62], 0.016 * H, 0.006 * H, 0.55); }
      for (let k = 0; k < 17; k++) { const g = k > 10, n = g ? 6 : 11, j = g ? k - 11 : k, q = Math.sqrt((j + 0.35) / n) * R * 0.66, a = k * ZK + 1, x = Math.cos(a) * q, z = Math.sin(a) * q, v = R * (0.4 + 0.08 * r()), y = H * ((g ? 0.86 : 0.955) - 0.085 * (q / R) * (q / R)) - (j % 3) * 0.018 * H, b = r() * TAU, c = Math.cos(b) * v, s = Math.sin(b) * v, k1 = -x / R * 0.22, k2 = -z / R * 0.22, w = g ? 0.6 : 1;
        L.pl('akacija', x, y, z, [c, c * k1 + s * k2, s], [-s, -s * k1 + c * k2, c], [x / R * 0.7, 0.75, z / R * 0.7], w, w); } },
    bambus: (L, r, m) => { const { H, R } = m, sv = (m.list[0] + m.list[1] + m.list[2]) / 3; m.list = m.list.map((x, i) => mes(x, sv, 0.16) * [0.62, 0.7, 0.74][i]); m.lub = m.list.map((x, i) => mes(x, sv, 0.2) * [1.12, 1.08, 1][i]);   // stebla zelena, listje umirjeno
      for (let k = 0; k < 12; k++) { const a = k * ZK, q = R * 0.24 * Math.sqrt((k + 0.3) / 12), C = Math.cos(a), S = Math.sin(a), h = H * (0.78 + 0.2 * r()), o = R * (0.35 + 0.3 * r()), T = [[C * q, 0, S * q], [C * (q + o * 0.3), h * 0.6, S * (q + o * 0.3)], [C * (q + o), h, S * (q + o)]];
        L.cev(T, [0.0085 * H, 0.007 * H, 0.002 * H], 3, null, 0.8, 1.1);
        for (let j = 0; j < 3; j++) { const t = 0.42 + 0.25 * j, e = [C * mes(q, q + o, t * t) + (r() - 0.5) * R * 0.25, h * (t + 0.04), S * mes(q, q + o, t * t) + (r() - 0.5) * R * 0.25], w = R * (0.5 - 0.05 * j), n = 0.4 + 0.3 * r();
          L.kar('bambus', e[0], e[1], e[2], w * (0.95 + 0.3 * r()), (r() - 0.5) * 0.7, (r() - 0.5) * 0.6, n - 0.55, nor(C * 0.8, 0.55, S * 0.8), 0.62 + 0.12 * j, 0.86 + 0.1 * j); } } },
    grm: (L, r, m) => { const { H, R } = m; for (let k = 0; k < 4; k++) { const a = (k + r() * 0.3) / 4 * PI, C = Math.cos(a), S = Math.sin(a), q = (k % 2 ? 1 : -1) * R * 0.16; L.pl('grm', -S * q, H * 0.47, C * q, [C * R * 0.98, 0, S * R * 0.98], [-S * q * 0.6, H * 0.5, C * q * 0.6], [-S * q * 2 / R, 0.7, C * q * 2 / R], 0.6, 1.02); }
      grozd(L, r, 'list', 0, H * 0.36, 0, R * 0.95, H * 0.62, 7, 0.5, 0.56, 1.02, 0.6, 0.15); L.jedro(0, H * 0.34, 0, R * 0.62, H * 0.42, 5, 0.8); },
    makija: (L, r, m) => { const { H, R } = m; grozd(L, r, 'list', 0, H * 0.36, 0, R, H * 0.72, 15, 0.42, 0.5, 1.02, 0.7, 0.35); L.jedro(0, H * 0.36, 0, R * 0.72, H * 0.44, 6, 0.74); },
    rusevje: (L, r, m) => { const { H, R } = m; grozd(L, r, 'bor', 0, H * 0.3, 0, R * 1.02, H * 0.72, 17, 0.36, 0.56, 1.04, 0.95, 0.2); L.jedro(0, H * 0.22, 0, R * 0.78, H * 0.42, 7, 0.7); },
    agava: (L, r, m) => { const { H, R } = m, l = R * 1.06; listi(L, r, m, { n: 19, l, gor: 1.42, dol: 0.1, lok: 0.3, sir: 0.15, cel: 'agava', zv: -0.4, sek: 2, kr: Math.min(1.1, H / l), pot: 0.75, s0: 0.62, st: 0.8 }, [0, 0.03 * H, 0]); },
    aloja: (L, r, m) => { const { H, R } = m, l = R * 1.05, v = Math.max(0.1 * H, H - l * 0.9); L.cev([[0, 0, 0], [0, v, 0]], [0.09 * R + 0.02 * H, 0.08 * R + 0.015 * H], 6, null, 0.6, 0.85, 'skorja'); listi(L, r, m, { n: 17, l, gor: 1.35, dol: -0.35, lok: -0.35, sir: 0.13, cel: 'agava', zv: -0.4, sek: 2, kr: 0.85, st: 0.66 }, [0, v, 0]); },
    praprot: (L, r, m) => { const { H, R } = m, l = R * 1.12, v = Math.max(0.12 * H, H - l * 0.42); L.cev([[0, 0, 0], [0.02 * H, v * 0.5, 0], [0, v, 0]], [0.03 * H, 0.022 * H, 0.026 * H], 5, null, 0.6, 0.8, 'skorja'); listi(L, r, m, { n: 15, l, gor: 0.95, dol: -0.1, lok: 1.05, sir: 0.24, cel: 'praprot', zv: 0.35, sek: 3, kr: 0.8 }, [0, v, 0]); },
    araukarija: (L, r, m) => { const { H, R } = m, d = deblo(L, m, 0.017, H * 0.93, 6, r, 0); for (let v = 0; v < 3; v++) for (let k = 0; k < 7 - v; k++) { const a = (k + v * 0.5) / (7 - v) * TAU, q = R * (0.8 - 0.22 * v), y = H * (0.8 + 0.075 * v), C = Math.cos(a), S = Math.sin(a);
      L.cev([d(y - H * 0.05), [C * q * 0.7, y - H * 0.055, S * q * 0.7], [C * q, y + H * 0.02, S * q]], [0.007 * H, 0.005 * H, 0.004 * H], 3, null, 0.7, 0.8, 'skorja'); grozd(L, r, 'bor', C * q, y + H * 0.035, S * q, R * 0.24, H * 0.045, 3, 1.05, 0.72, 1.02, 0.5, 0); }
      grozd(L, r, 'bor', 0, H * 0.96, 0, R * 0.34, H * 0.05, 3, 1, 0.9, 1.05, 0.5, 0); },
    kandelaber: (L, r, m) => { const { H, R } = m; L.cev([[0, 0, 0], [0, H * 0.4, 0]], [0.028 * H, 0.022 * H], 6, null, 0.7, 0.9, 'skorja'); for (let k = 0; k < 17; k++) { const q = R * Math.sqrt((k + 0.3) / 17) * 0.9, a = k * ZK, C = Math.cos(a), S = Math.sin(a), h = H * (0.98 - 0.12 * (q / R) - 0.06 * r());
      L.cev([[C * q * 0.3, H * 0.34, S * q * 0.3], [C * q * 0.86, H * 0.5, S * q * 0.86], [C * q, h, S * q]], [0.013 * H, 0.017 * H, 0.012 * H], 4, m.list, 0.6, 1.05); } },
    trst: (L, r, m) => { const { H, R } = m; for (let k = 0; k < 8; k++) { const a = k * ZK, C = Math.cos(a), S = Math.sin(a), q = R * 0.42 * Math.sqrt((k + 0.2) / 8); L.pl('trava', C * q, H * 0.49, S * q, [-S * R * 0.62, 0, C * R * 0.62], [C * R * 0.16, H * 0.52, S * R * 0.16], [C * 0.6, 0.7, S * 0.6], 0.6, 1.05); } },
    // nizek grm ob cesti (js/world-podrast.js), v enotah: polmer 1, višina 1
    blazina: (L, r) => { grozd(L, r, 'list', 0, 0.25, 0, 1, 0.82, 8, 0.52, 0.56, 1.06, 0.4, 0.1); },
    // travni šop: ploskve iz slike trave okoli sredine, notranji dve pokonci, druge nagnjene navzven (od zgoraj rozeta)
    sop: (L, r) => { for (let k = 0; k < 6; k++) { const a = k * ZK + (r() - 0.5) * 0.6, C = Math.cos(a), S = Math.sin(a), n = k < 2, q = n ? 0.04 : 0.2 + 0.26 * r(), h = n ? 1 - 0.14 * k : 0.46 + 0.36 * r(), d = n ? 0.1 : 0.28 + 0.26 * r(), w = 0.4 + 0.16 * r(), o = q + d / 2; L.pl('trava', C * o, h / 2, S * o, [-S * w, 0, C * w], [C * d / 2, h / 2, S * d / 2], [0, 1, 0], 0.72, 1.06); } },
    // praprot iz tal (js/world-podrast.js): rozeta pernatih listov
    praprotka: (L, r, m) => listi(L, r, m, { n: 8, l: 1.2, gor: 1.15, dol: 0.45, lok: 1.3, sir: 0.17, cel: 'palma', zv: 0.5, sek: 3, kr: 0.8 }, [0, 0, 0]),
    // mlada smreka ob cesti (Koli): malo vencev, sneg pobarva js/world-podrast.js
    // drevesa pod snegom (Koli): smreka s povešenimi vejami, bor in »tykky«, stolp iz snega in ivja, pod katerim se drevo komaj vidi
    zasnezena: (L, r, m) => { iglavec(L, r, m, { K: 11, b: 10, manj: 5, vrh: 0.9, cez: 1.9, pas: 0.42, obl: t => Math.pow(1 - t, 0.85), povesi: 0.34, cel: 'smreka', s: 1, jedro: 0.34 }); zasnezi(L, r, m, 0.76, 1.02, 0.1); },
    zasnezenbor: (L, r, m) => { borovec(L, r, m, { f: 0.44, vrh: 0.92, n: 10, g: 0.44, h: 0.62, p: 4, obl: zvon(0.26, 0.9), d: 0.017 }); zasnezi(L, r, m, 0.5, 0.86, 0.4); },
    tykky: (L, r, m) => { iglavec(L, r, m, { K: 8, b: 6, manj: 2, vrh: 0.93, cez: 2.2, pas: 0.5, obl: t => Math.pow(1 - t, 0.5) * (0.82 + 0.18 * Math.cos(t * 19)), povesi: 0.5, cel: 'smreka', s: 1, jedro: 0.62 }); zasnezi(L, r, m, 0.34, 0.8, 0.3); },
    smrecica: (L, r, m) => iglavec(L, r, m, { K: 9, b: 6, manj: 2, vrh: 0.94, obl: t => Math.pow(1 - t, 0.8), povesi: 0.62, dvig: 0.04, pregib: -1, sir: 0.8, zv: 0.36, cel: 'smreka', s: 1, d: 0.006, jedro: 0.05, barva: [1, 1, 1] }),
  };

  // lik vrste v merah starega lika (enota je pri inštancah raztegnjena za sxz vodoravno in sy navpično; asp = sxz / sy)
  function lik(vrsta, m) {
    const M = Object.assign({ foot: 0.2 * m.H, seme: 1, asp: 1 }, m), L = new Lik(M), r = rng(M.seme * 131 + vrsta.length * 7), A = M.asp;
    (VRSTE[vrsta] || VRSTE.grm)(L, r, M);
    for (let k = 0; k < L.n.length; k += 3) {
      // ploskev navzgor bi letni časi (js/render.js) imeli za tla: sneg in slama prideta samo na vodoravno, ne na listje
      let x = L.n[k], y = L.n[k + 1], z = L.n[k + 2]; if (y > 0.77) { const h = Math.hypot(x, z), q = Math.sqrt(1 - 0.77 * 0.77); if (h > 1e-4) { x *= q / h; z *= q / h; } else x = q; y = 0.77; }
      const n = nor(x * A, y, z * A); L.n[k] = n[0]; L.n[k + 1] = n[1]; L.n[k + 2] = n[2]; L.p[k] /= A; L.p[k + 2] /= A;
      for (let e = 0; e < 3; e++) L.c[k + e] = Math.min(1, L.c[k + e]);
    }
    return { p: new Float32Array(L.p), n: new Float32Array(L.n), c: new Float32Array(L.c), u: new Float32Array(L.u), o: new Float32Array(L.o), i: new Uint16Array(L.i), dvo: L.dvo, m: M };
  }

  /* ---------------- 4. slike za daljavo ---------------- */
  // Lik, narisan iz štirih višin kamere (stolpci) in z dveh strani (vrstici) v sliko 4 × 2 celic po n × 2n točk. Riše program sam (globina, prag prekrivnosti, vzorec listja v
  // pravi stopnji), zato je slika na vsaki napravi enaka in je v igri samo ena ploskev na drevo. Barva je razmerje do barve lista; list da ploskev sama.
  const EL = [0.05, 0.34, 0.68, 1.15], AZ = [0.35, 0.35 + PI * 0.62], SVD = 110;   // (SVD: barva lista = 110 od 255, da je svetlo deblo lahko do 2,3-krat svetlejše)
  function slike(g, n, at) {
    const A = (g.goli ? goli : g.siv ? siv : atlas)(at || 128), N = n * 4, F = new Float32Array(N * N * 4), pok = [], sred = [], m = g.m, a0 = m.asp, V = g.p.length / 3, X = new Float32Array(V), Y = new Float32Array(V), Z = new Float32Array(V), S = new Float32Array(V), GR = 1 / (SV * SREDNJA);
    const rob = new Float32Array(n * 2), sen = []; let R = 0, H0 = 0, H1 = 0; for (let k = 0; k < V; k++) { const o = Math.hypot(g.o[k * 3], g.o[k * 3 + 1]) * 0.8; R = Math.max(R, Math.hypot(g.p[k * 3], g.p[k * 3 + 2]) * a0 + o); H1 = Math.max(H1, g.p[k * 3 + 1] + o); } R *= 1.01; H1 *= 1.005;
    for (let c = 0; c < 8; c++) {
      const e = EL[c % 4], az = AZ[(c / 4) | 0], ce = Math.cos(e), se = Math.sin(e), hx = Math.sin(az), hz = Math.cos(az), W = n, H = n * 2, v0 = -R * se, v1 = H1 * ce + R * se, D = new Float32Array(W * H).fill(-1e9), C = new Float32Array(W * H * 3), ox = (c % 4) * W, oy = ((c / 4) | 0) * H;
      for (let k = 0; k < V; k++) { const x = g.p[k * 3] * a0, y = g.p[k * 3 + 1], z = g.p[k * 3 + 2] * a0, h = x * hx + z * hz, u = g.o[k * 3], v = g.o[k * 3 + 1], q = g.o[k * 3 + 2]; X[k] = ((x * hz - z * hx + u) / (2 * R) + 0.5) * W; Y[k] = (y * ce - h * se + v - v0) / (v1 - v0) * H; Z[k] = h * ce + y * se + q; S[k] = 0.86 + 0.18 * (g.n[k * 3 + 1] + 0.45 * (v * ce + q * se) / Math.max(1e-5, Math.hypot(u, v, q))); }
      for (let t = 0; t < g.i.length; t += 3) {
        const a = g.i[t], b = g.i[t + 1], q = g.i[t + 2], ar = (X[b] - X[a]) * (Y[q] - Y[a]) - (X[q] - X[a]) * (Y[b] - Y[a]); if (Math.abs(ar) < 1e-6) continue;
        const ua = g.u[a * 2], va = g.u[a * 2 + 1], ub = g.u[b * 2], vb = g.u[b * 2 + 1], uq = g.u[q * 2], vq = g.u[q * 2 + 1], ut = Math.abs((ub - ua) * (vq - va) - (uq - ua) * (vb - va)) * A.N * A.N;
        const T = A.mip[Math.max(0, Math.min(A.mip.length - 4, Math.round(0.5 * Math.log2(Math.max(1, ut / Math.abs(ar))))))], w = T.width, P = T.data;
        const x0 = Math.max(0, Math.floor(Math.min(X[a], X[b], X[q]))), x1 = Math.min(W - 1, Math.ceil(Math.max(X[a], X[b], X[q]))), y0 = Math.max(0, Math.floor(Math.min(Y[a], Y[b], Y[q]))), y1 = Math.min(H - 1, Math.ceil(Math.max(Y[a], Y[b], Y[q])));
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
          const px = i + 0.5, py = j + 0.5, wb = ((px - X[a]) * (Y[q] - Y[a]) - (X[q] - X[a]) * (py - Y[a])) / ar, wq = ((X[b] - X[a]) * (py - Y[a]) - (px - X[a]) * (Y[b] - Y[a])) / ar, wa = 1 - wb - wq; if (wa < 0 || wb < 0 || wq < 0) continue;
          const z = wa * Z[a] + wb * Z[b] + wq * Z[q], o = j * W + i; if (z <= D[o]) continue;
          const k = (Math.min(w - 1, ((va * wa + vb * wb + vq * wq) * w) | 0) * w + Math.min(w - 1, ((ua * wa + ub * wb + uq * wq) * w) | 0)) * 4; if (P[k + 3] < AT * 255) continue;
          D[o] = z; const s = (wa * S[a] + wb * S[b] + wq * S[q]) * GR; for (let f = 0; f < 3; f++) C[o * 3 + f] = P[k + f] * s * (wa * g.c[a * 3 + f] + wb * g.c[b * 3 + f] + wq * g.c[q * 3 + f]) / Math.max(0.02, m.list[f]);
        }
      }
      let p = 0; const M = [0, 0, 0]; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = j * W + i, k = ((oy + j) * N + ox + i) * 4; if (D[o] < -1e8) continue; p++; rob[j] = Math.max(rob[j], Math.abs(i + 0.5 - W / 2) + 0.5); F[k + 3] = 1; for (let f = 0; f < 3; f++) { F[k + f] = Math.min(2.3, C[o * 3 + f]); M[f] += F[k + f]; } }
      if (c < 4) sen.push(silhueta(D, W, H, visin(m)));
      pok.push(p / (W * H)); sred.push(M.map(x => x / Math.max(1, p)));
    }
    return { N, mip: stopnje(F, N, 4, 2, pok, sred, SVD), R, H: H1, el: EL, az: AZ, sred, pok, sen, obris: obris(rob, n / 2) };
  }
  // silhueta ene slike za senco na tleh: K višin (najprej tam, kjer se rob najbolj lomi), na vsaki levi in desni rob; vse od 0 do 1. Senca je tako poln lik brez slike: zaobljena, a poceni
  const visin = (m) => m.redko ? 7 : 11;
  function silhueta(D, W, H, K) {
    let A = [], j0 = -1, j1 = 0, s = W / 2;
    for (let j = 0; j < H; j++) { let n = 0; for (let i = 0; i < W; i++) if (D[j * W + i] > -1e8) n++; let a = s, b = s; if (n) { const t = n * 0.03; let k = 0; a = -1; for (let i = 0; i < W; i++) if (D[j * W + i] > -1e8) { if (++k > t && a < 0) a = i; if (k <= n - t) b = i + 1; } if (b <= a) b = a + 1; s = (a + b) / 2; if (j0 < 0) j0 = j; j1 = j; } A.push([a, b]); }
    if (j1 <= j0) return { x: new Array(K * 2).fill(0.5), y: new Array(K).fill(0) };
    A = A.map((q, j) => j <= j0 || j >= j1 ? q : [0, 1].map(e => (A[j - 1][e] + 2 * q[e] + A[j + 1][e]) / 4));
    const V = [j0, j1]; while (V.length < K) { let naj = -1, kam = 0, kje = 0; for (let v = 0; v + 1 < V.length; v++) for (let j = V[v] + 1; j < V[v + 1]; j++) { const t = (j - V[v]) / (V[v + 1] - V[v]), P = A[V[v]], Q = A[V[v + 1]], e = Math.abs(A[j][0] - P[0] - (Q[0] - P[0]) * t) + Math.abs(A[j][1] - P[1] - (Q[1] - P[1]) * t); if (e > naj) { naj = e; kam = v + 1; kje = j; } } V.splice(kam || V.length, 0, kam ? kje : j1); }
    return { x: V.flatMap(j => [A[j][0] / W, A[j][1] / W]), y: V.map((j, i) => (i ? j + 1 : j) / H) };
  }
  // obris vseh osmih slik skupaj (zrcalno enak, ker se slika tudi zrcali): NIV višin od 0 do 1 in pol širine tam; ploskev v igri ne riše praznih vogalov
  const NIV = 4;
  function obris(rob, pol) {
    const n = rob.length, w = Array.from(rob, (q, j) => { let m = q; for (let d = -2; d <= 2; d++) m = Math.max(m, rob[j + d] || 0); return m ? Math.min(1, (m + 2) / pol) : 0; }), j0 = w.findIndex(q => q > 0), j1 = n - w.slice().reverse().findIndex(q => q > 0), h = j1 - j0; let naj = null;
    for (let a = 1; a < 12; a++) for (let b = a + 1; b < 12; b++) {
      const L = [j0, Math.round(j0 + h * a / 12), Math.round(j0 + h * b / 12), j1], P = [1, 1, 1, 1]; if (L[1] <= L[0] || L[2] <= L[1] || L[3] <= L[2]) continue;
      for (let g = 0; g < 3; g++) for (const i of [0, 3, 1, 2]) { let m = 0.02;
        for (const e of [i - 1, i]) if (e >= 0 && e < NIV - 1) { const x = e === i ? i + 1 : i - 1, D = L[x] - L[i]; for (let j = L[e]; j <= L[e + 1]; j++) { const t = (j - L[i]) / D, q = Math.max(w[j] || 0, w[j - 1] || 0); if (t < 0.999) m = Math.max(m, (q - P[x] * t) / (1 - t)); else if (P[x] < q) m = Math.max(m, 1); } }
        P[i] = Math.min(1, m); }
      let S = 0; for (let i = 0; i < NIV - 1; i++) S += (P[i] + P[i + 1]) / 2 * (L[i + 1] - L[i]) / n; if (!naj || S < naj.S) naj = { S, y: L.map(q => q / n), x: P };
    }
    return naj || { S: 1, y: [0, 0.33, 0.67, 1], x: [1, 1, 1, 1] };
  }
  const SREDNJA = 0.84;   // (povprečna svetlost listja v sliki; skupaj s SV da ojačenje 255 / 200 / 0,84 v snovi)

  World.vrsteLiki = { atlas, siv, goli, lik, slike, visin, VRSTE, AT, EL, AZ, OJACENJE: 255 / SV / SREDNJA, OJACENJE_DALEC: 255 / SVD };
})();
