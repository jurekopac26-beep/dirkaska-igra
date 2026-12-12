/* Garaža: podrobni model avta formula (pogodba: docs/garaza-detajl.md, vzorec kolibri.js).
   Enosed z odprtimi kolesi: motor za voznikom, en sedež z varovalnim lokom nad glavo, dvojna trikotna vzmetenja s potisnimi drogovi, ogljikovi diski, krilci s stranicami, dež luč zadaj.
   Koordinate avta: x naprej, y gor, levo je −z. Lege koles izmerjene v garaži (kit wfx/wrx, polmer, kolotek). Brez logotipov in napisov; nič črnega. */
(function () {
  'use strict';
  /* skupna orodja (enaka v vseh podrobnih modelih te skupine, zato je vsaka datoteka samostojna) */
  function orodja(THREE, ctx, barve) {
    const B = GarazaOsnova.gradnik(THREE), fino = ctx.kakovost !== 'nizka', seg = fino ? 20 : 10, Y = new THREE.Vector3(0, 1, 0);
    const M = {
      jeklo: B.mat('jeklo', 0x9aa0a8, { sijaj: 70 }), lito: B.mat('lito', 0x6d7278, { sijaj: 25 }), alu: B.mat('alu', 0xc3c8cf, { sijaj: 90 }),
      plast: B.mat('plast', 0x45494f, { sijaj: 12 }), reza: B.mat('reza', 0x4a4e55), guma: B.mat('guma', 0x3b3e43),
      tkanina: B.mat('tkanina', barve.tkanina || 0x4b5058), poudarek: B.mat('poudarek', barve.poudarek, { sijaj: 30 }), cel: B.mat('celjust', barve.celjust, { sijaj: 50 }),
      pas: B.mat('pas', barve.pas || barve.poudarek, { sijaj: 10 }), krom: B.mat('krom', 0xd9dde2, { sijaj: 120 }), baker: B.mat('baker', 0xb07a45, { sijaj: 50 }),
      ogljik: B.mat('ogljik', 0x555a62, { sijaj: 60 }), rdece: B.mat('rdece', 0xb5332b, { sijaj: 40 }),
      oranzno: B.mat('oranzno', 0xe08a1e, { sijaj: 60, sveti: 0x3a1c00 }), odsevnik: B.mat('odsevnik', 0xc8362c, { sijaj: 80, sveti: 0x300400 }),
      svetilka: B.mat('svetilka', 0xf2efe2, { sijaj: 110, sveti: 0x3a362a }), zaslon: B.mat('zaslon', 0x4d6b8a, { sijaj: 90, sveti: 0x0c1a28 })
    };
    // nizka kakovost: manj materialov (manj klicev risanja), podobne barve
    if (!fino) { M.krom = M.alu; M.jeklo = M.alu; M.baker = M.lito; M.ogljik = M.plast; M.pas = M.poudarek; M.rdece = M.cel; M.guma = M.plast; M.reza = M.plast; M.zaslon = M.plast; }
    // palica med točkama a in b (cev, roka vzmetenja, pas)
    function palica(mat, c, d, a, b, r, n) { const A = new THREE.Vector3(a[0], a[1], a[2]), E = new THREE.Vector3(b[0], b[1], b[2]), D = E.clone().sub(A), L = D.length();
      const g = new THREE.CylinderGeometry(r, r, L, n || 6); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, D.normalize()))); A.add(E).multiplyScalar(0.5); g.translate(A.x, A.y, A.z); return B.kos(mat, c, d, g); }
    // zavora kolesa k (del 'kolo-k' se skrije z odtrganim kolesom); z je ravnina diska, s stran (−1 levo), R polmer diska
    function zavora(k, x, y, z, s, R, tip) { const d = 'kolo-' + k;
      if (tip === 'boben') {
        B.valj(M.lito, null, d, x, y, z - s * 0.01, R * 0.8, 0.05, 'z', seg);
        if (fino) for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; B.kvader(M.lito, null, d, x + Math.cos(t) * R * 0.81, y + Math.sin(t) * R * 0.81, z - s * 0.01, 0.006, 0.012, 0.044, [0, 0, t + Math.PI / 2]); }
      } else { const pl = tip === 'ogljik' ? M.ogljik : M.jeklo;
        B.valj(pl, null, d, x, y, z, R, 0.009, 'z', seg); B.valj(pl, null, d, x, y, z - s * 0.016, R, 0.009, 'z', seg);   // dve plošči zračenega diska
        B.valj(M.lito, null, d, x, y, z - s * 0.008, R * 0.9, 0.008, 'z', seg);   // rebra med njima
        if (fino) for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2 + 0.3, q = i % 2 ? 0.66 : 0.8; B.valj(M.lito, null, d, x + Math.cos(t) * R * q, y + Math.sin(t) * R * q, z + s * 0.005, 0.007, 0.002, 'z', 6); }   // luknje
        B.valj(M.lito, null, d, x, y, z + s * 0.012, R * 0.5, 0.03, 'z', seg);   // klobuk diska
        const a = 2.4, cx = x + Math.cos(a) * R * 0.86, cy = y + Math.sin(a) * R * 0.86;   // čeljust zadaj zgoraj, čez rob diska
        B.kvader(M.cel, null, d, cx, cy, z - s * 0.008, 0.055, R * 0.95, 0.07, [0, 0, a]);
        if (fino) { B.kvader(M.cel, null, d, cx + Math.cos(a) * 0.01, cy + Math.sin(a) * 0.01, z + s * 0.024, 0.04, R * 0.75, 0.02, [0, 0, a]); B.kvader(M.krom, null, d, cx, cy, z + s * 0.036, 0.008, R * 0.3, 0.004, [0, 0, a]); }
      }
      if (fino) for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2 + 0.4; B.valj(M.krom, null, d, x + Math.cos(t) * R * 0.36, y + Math.sin(t) * R * 0.36, z + s * 0.034, 0.0075, 0.014, 'z', 6); }   // matice
    }
    // vzmetna noga: blažilnik in vijačna vzmet od y0 navzgor
    function vzmet(c, x, y0, z, h, r, mat, nag) { const n = nag || 0, dx = Math.sin(n) * h;
      palica(M.jeklo, c, null, [x, y0, z], [x + dx, y0 + h, z], r * 0.3, 8);
      const st = fino ? Math.max(5, Math.round(h / 0.045)) : 0;
      if (st) for (let i = 0; i < st; i++) { const t = 0.12 + i * 0.7 / (st - 1); B.kos(mat || M.cel, c, null, new THREE.TorusGeometry(r, r * 0.14, 5, 12).rotateX(Math.PI / 2), [x + dx * t, y0 + h * t, z], [0, 0, -n]); }
      else palica(mat || M.cel, c, null, [x + dx * 0.12, y0 + h * 0.12, z], [x + dx * 0.82, y0 + h * 0.82, z], r, 8);
    }
    // sedež: 'skoljka' (dirkalni, z večtočkovnim pasom) ali 'navaden' (s trotočkovnim pasom)
    function sedez(c, x, yf, z, s, tip, nag, vis) { nag = nag == null ? 0.16 : nag; vis = vis || 1;
      if (tip === 'skoljka') {
        B.kvader(M.tkanina, c, null, x, yf + 0.1, z, 0.44, 0.08, 0.36); B.kvader(M.tkanina, c, null, x - 0.25, yf + 0.44 * vis, z, 0.07, 0.66 * vis, 0.36, [0, 0, nag]);
        for (const b of [-1, 1]) { B.kvader(M.poudarek, c, null, x, yf + 0.16, z + b * 0.2, 0.44, 0.15, 0.05); B.kvader(M.poudarek, c, null, x - 0.22, yf + 0.44 * vis, z + b * 0.2, 0.13, 0.66 * vis, 0.05, [0, 0, nag]);
          B.kvader(M.poudarek, c, null, x - 0.27 - Math.sin(nag) * 0.25, yf + 0.66 * vis, z + b * 0.15, 0.12, 0.16, 0.04, [0, 0, nag]); }   // opori za glavo
        const ry = yf + 0.72 * vis, rx = x - 0.24 - Math.sin(nag) * 0.3;
        for (const b of [-1, 1]) { palica(M.pas, c, null, [rx, ry, z + b * 0.08], [x + 0.02, yf + 0.18, z + b * 0.1], 0.012, 4); palica(M.pas, c, null, [x + 0.06, yf + 0.13, z + b * 0.16], [x - 0.02, yf + 0.2, z + b * 0.04], 0.011, 4); }
        palica(M.pas, c, null, [x + 0.2, yf + 0.12, z], [x + 0.02, yf + 0.2, z], 0.011, 4); B.valj(M.alu, c, null, x + 0.02, yf + 0.2, z, 0.03, 0.012, 'x', 12);   // med nogama in zaponka
      } else {
        B.kvader(M.tkanina, c, null, x, yf + 0.14, z, 0.46, 0.1, 0.44); B.kvader(M.tkanina, c, null, x - 0.26, yf + 0.42 * vis, z, 0.1, 0.52 * vis, 0.42, [0, 0, nag]);
        for (const b of [-1, 1]) { B.kvader(M.poudarek, c, null, x, yf + 0.18, z + b * 0.2, 0.42, 0.1, 0.05); B.kvader(M.poudarek, c, null, x - 0.235, yf + 0.4 * vis, z + b * 0.2, 0.09, 0.42 * vis, 0.05, [0, 0, nag]); }
        B.kvader(M.tkanina, c, null, x - 0.33 - Math.sin(nag) * 0.3, yf + 0.74 * vis, z, 0.08, 0.14, 0.22, [0, 0, nag]);   // vzglavnik
        B.kos(M.pas, c, null, new THREE.BoxGeometry(0.004, 0.62 * vis, 0.045), [x - 0.19, yf + 0.43 * vis, z + s * 0.1], [0.62 * s, 0, nag]);   // trotočkovni pas
        B.kvader(M.alu, c, null, x, yf + 0.2, z - s * 0.24, 0.04, 0.03, 0.02);   // zaponka
      }
    }
    // armatura s podom: o = {x čelo armature, y, yf pod, x0 konec poda, hw pol širine, zv volan, r volan, nag, prestava, zaslon, rocna, zadaj (x zadnje klopi)}
    function armatura(o) { const c = 'streha', zv = o.zv;
      B.kvader(M.plast, c, null, (o.x + o.x0) / 2, o.yf, 0, o.x - o.x0 + 0.3, 0.02, o.hw * 2);   // pod
      B.kvader(M.plast, c, null, o.x + 0.11, o.y, 0, 0.22, 0.16, o.hw * 2);   // armaturna plošča
      if (o.zv != null) { B.kvader(M.reza, c, null, o.x - 0.03, o.y + 0.07, zv, 0.07, 0.07, 0.28);   // ohišje merilnikov
        if (o.zaslon) B.kvader(M.zaslon, c, null, o.x - 0.067, o.y + 0.07, zv, 0.004, 0.055, 0.24);
        else for (let i = 0; i < 3; i++) B.valj(M.alu, c, null, o.x - 0.066, o.y + 0.07, zv - 0.08 + i * 0.08, 0.026, 0.006, 'x', 14); }
      if (o.zaslon) B.kvader(M.zaslon, c, null, o.x - 0.03, o.y + 0.04, 0, 0.012, 0.16, 0.26, [0, 0, 0.12]);   // osrednji zaslon
      else { for (let i = 0; i < 4; i++) B.kvader(M.alu, c, null, o.x - 0.005, o.y - 0.01, -0.09 + i * 0.06, 0.012, 0.018, 0.03); for (let i = 0; i < 3; i++) B.valj(M.alu, c, null, o.x, o.y - 0.06, -0.06 + i * 0.06, 0.016, 0.014, 'x', 10); }
      for (const s of [-1, 1]) B.kvader(M.reza, c, null, o.x + 0.003, o.y + 0.03, s * (o.hw - 0.12), 0.02, 0.05, 0.08);   // zračnika
      B.kvader(M.plast, c, null, o.x - 0.38, o.yf + 0.08, 0, 0.66, 0.14, 0.16);   // sredinska konzola
      if (o.prestava === 'rocna') { B.valj(M.krom, c, null, o.x - 0.35, o.yf + 0.21, 0, 0.008, 0.14, 'y', 6); B.valj(M.reza, c, null, o.x - 0.35, o.yf + 0.29, 0, 0.022, 0.035, 'y', 8); }
      else if (o.prestava === 'sekvencna') { palica(M.alu, c, null, [o.x - 0.3, o.yf + 0.15, zv * 0.45], [o.x - 0.36, o.yf + 0.5, zv * 0.45], 0.01, 6); B.valj(M.reza, c, null, o.x - 0.36, o.yf + 0.52, zv * 0.45, 0.022, 0.06, 'y', 8); }
      else if (o.prestava === 'avtomat') B.kvader(M.alu, c, null, o.x - 0.32, o.yf + 0.17, 0, 0.08, 0.04, 0.05);
      if (o.rocna) palica(M.poudarek, c, null, [o.x - 0.5, o.yf + 0.15, zv * 0.38], [o.x - 0.62, o.yf + 0.48, zv * 0.38], 0.012, 6);   // hidravlična ročna zavora
      else B.kvader(M.reza, c, null, o.x - 0.55, o.yf + 0.17, 0, 0.16, 0.03, 0.04, [0, 0, 0.25]);
      if (o.zv != null) { const vx = o.x - 0.12, vy = o.y + 0.02, r = o.r || 0.17, n = o.nag == null ? 0.38 : o.nag;
        B.kos(M.reza, c, null, new THREE.TorusGeometry(r, 0.014, 6, seg).rotateY(Math.PI / 2), [vx, vy, zv], [0, 0, -n]);   // volan
        B.kvader(M.reza, c, null, vx + 0.005, vy, zv, 0.02, 0.05, r * 1.8, [0, 0, -n]); B.valj(M.alu, c, null, vx + 0.012, vy, zv, r * 0.24, 0.03, 'x', 12);
        palica(M.reza, c, null, [vx + 0.02, vy, zv], [o.x + 0.05, vy - 0.06, zv], 0.02, 8);   // drog
        for (let i = 0; i < 3; i++) B.kvader(M.alu, c, null, o.x + 0.02, o.yf + 0.08, zv - 0.1 + i * 0.1, 0.05, 0.012, 0.05, [0, 0, 0.5]); }   // stopalke
    }
    // reže vrat (sprednji, zadnji in spodnji rob) in kljuka z oznako dela vrat; z je zunanja ploskev boka
    function vrata(s, z, xa, xb, yb, yt, kx, ky, tip) { const c = s < 0 ? 'levo' : 'desno', v = 'vrata-' + c, h = yt - yb;
      B.kvader(M.reza, c, null, xa, yb + h / 2, z, 0.008, h, 0.004); B.kvader(M.reza, c, null, xb, yb + h / 2, z, 0.008, h, 0.004); B.kvader(M.reza, c, null, (xa + xb) / 2, yb, z, xa - xb, 0.008, 0.004);
      if (tip === 'gumb') B.valj(M.krom, c, v, kx, ky, z + s * 0.004, 0.018, 0.008, 'z', 10);
      else if (tip === 'ploska') B.kvader(M.alu, c, v, kx, ky, z + s * 0.003, 0.12, 0.018, 0.006);
      else { B.kvader(M.krom, c, v, kx, ky, z + s * 0.006, 0.1, 0.022, 0.012); B.kvader(M.reza, c, null, kx, ky - 0.003, z + s * 0.002, 0.06, 0.012, 0.004); }
    }
    // izpušna cev vzdolž osi x z zaključkom na x (gleda nazaj)
    function izpuh(x, y, z, r, L) { B.valj(M.jeklo, 'zadaj', null, x + L / 2, y, z, r * 0.75, L, 'x', 10); B.valj(M.krom, 'zadaj', null, x + 0.03, y, z, r, 0.07, 'x', 14); B.valj(M.reza, 'zadaj', null, x - 0.005, y, z, r * 0.78, 0.004, 'x', 14); }
    // brisalec: os na (x, y, z), metlica leži ob vznožju stekla in kaže proti smer (±1 po z); nag = naklon stekla
    function brisalec(x, y, z, L, smer, nag) { B.valj(M.reza, 'spredaj', null, x, y, z, 0.014, 0.03, 'y', 8);
      B.kvader(M.reza, 'spredaj', null, x + 0.01, y + 0.02, z + smer * L * 0.45, 0.014, 0.01, L * 0.9, [0, smer * 0.1, nag || 0]);
      B.kvader(M.plast, 'spredaj', null, x + 0.025, y + 0.03, z + smer * L * 0.5, 0.008, 0.016, L, [0, smer * 0.1, nag || 0]); }
    // ploščati hladilnik z rebri
    function hladilnik(c, x, y, z, h, w, rebra, mat) { B.notr(true); hladilnik0(c, x, y, z, h, w, rebra, mat); B.notr(false); }   // notranjost (osnova.js B.notr)
    function hladilnik0(c, x, y, z, h, w, rebra, mat) { B.kvader(mat || M.alu, c, null, x, y, z, 0.03, h, w); if (fino) for (let i = 0; i < rebra; i++) B.kvader(M.reza, c, null, x + 0.017, y, z - w / 2 + (i + 0.5) * w / rebra, 0.002, h * 0.92, 0.006); }
    // rezervno kolo leže (pnevmatika in platišče)
    function rezervno(c, x, y, z, r, sir) { B.kos(M.guma, c, null, new THREE.TorusGeometry(r - sir * 0.5, sir * 0.5, 8, seg + 4).rotateX(Math.PI / 2), [x, y, z]); B.valj(M.alu, c, null, x, y, z, r - sir * 0.9, sir * 0.7, 'y', seg); }
    // zadnja odsevnika v odbijaču
    function odsevnika(x, y, z) { for (const s of [-1, 1]) B.kvader(M.odsevnik, 'zadaj', 'odbijac-zadaj', x, y, s * z, 0.006, 0.03, 0.12); }
    // štiri zavore in vzmetne noge za kolesa K = [[x, y, z] × 4]
    function kolesa(K, R, tipi, vz) { for (let k = 0; k < 4; k++) { const [x, y, z] = K[k], s = z < 0 ? -1 : 1; zavora(k, x, y, z - s * 0.045, s, R, tipi[k]);
        if (vz) { const c = s < 0 ? 'levo' : 'desno'; vzmet(c, x + (vz.dx || 0), y - 0.06, z - s * vz.dz, vz.h, vz.r);
          B.notr(true); B.kvader(M.lito, c, null, x, y - 0.05, z - s * (vz.dz + 0.12), 0.06, 0.03, 0.34); B.notr(false); } } }   // spodnja roka (notranjost)
    // motor: o = {x, y (spodaj bloka), z, n valjev, os 'x' vzdolžno | 'z' prečno, v (V-motor), turbo, c cona, L dolžina, menjalnik}
    function motor(o) { B.notr(true); motor0(o); B.notr(false); }   // notranjost (osnova.js B.notr)
    function motor0(o) { const c = o.c || 'spredaj', n = o.n || 4, L = o.L || n * 0.11, vzd = o.os !== 'z', h = 0.24;
      const P = (u, y, w) => vzd ? [o.x + u, y, o.z + w] : [o.x + w, y, o.z + u];   // u vzdolž ročične gredi, w prečno
      const kv = (m, u, y, w, su, sy, sw, r) => { const p = P(u, y, w); vzd ? B.kvader(m, c, null, p[0], p[1], p[2], su, sy, sw, r) : B.kvader(m, c, null, p[0], p[1], p[2], sw, sy, su, r); };
      const vl = (m, u, y, w, r0, d, osv, sg) => { const p = P(u, y, w); B.valj(m, c, null, p[0], p[1], p[2], r0, d, osv, sg || 10); };
      const osu = vzd ? 'x' : 'z', osw = vzd ? 'z' : 'x';
      kv(M.lito, 0, o.y + h / 2, 0, L, h, o.v ? 0.36 : 0.26);   // blok
      kv(M.lito, 0, o.y - 0.03, 0, L * 0.9, 0.06, 0.24);   // korito olja
      const glave = o.v ? [-1, 1] : [0];
      for (const g of glave) { const w = g * 0.15, ny = o.v ? 0.08 : 0, rk = o.v ? g * 0.5 : 0;
        kv(M.alu, 0, o.y + h + 0.04 - ny * 0.5, w, L * 0.96, 0.08, 0.2, vzd ? [rk, 0, 0] : [0, 0, -rk]);   // glava
        kv(o.v ? M.poudarek : M.rdece, 0, o.y + h + 0.1 - ny * 0.5, w * 1.05, L * 0.9, 0.04, 0.16, vzd ? [rk, 0, 0] : [0, 0, -rk]);   // pokrov ventilov
        const nv = o.v ? n / 2 : n;
        for (let i = 0; i < nv; i++) { const u = -L / 2 + (i + 0.5) * L / nv; vl(M.plast, u, o.y + h + 0.15 - ny * 0.4, w * 1.1, 0.018, 0.06, 'y', 8);   // vžigalne tuljave
          if (fino) { const iz = (o.v ? g : 1) * 0.2; const a = P(u, o.y + h * 0.7, iz), b = P(u * 0.7 + (o.v ? 0 : L * 0.1), o.y + h * 0.15, iz * 1.4);
            palica(o.turbo ? M.baker : M.jeklo, c, null, a, b, 0.022, 6); } }   // izpušni kolektor
      }
      if (!o.v) { kv(M.alu, 0, o.y + h + 0.03, -0.2, L * 0.85, 0.04, 0.05);   // sesalni zbiralnik
        if (fino) for (let i = 0; i < n; i++) { const u = -L / 2 + (i + 0.5) * L / n; vl(M.alu, u, o.y + h - 0.02, -0.16, 0.02, 0.08, osw, 8); } }
      else { kv(M.alu, 0, o.y + h + 0.16, 0, L * 0.7, 0.06, 0.18); }   // sesalnik med glavama
      vl(M.lito, L / 2 + 0.03, o.y + 0.12, 0, 0.1, 0.03, osu, seg);   // jermenica
      if (fino) { vl(M.alu, L / 2 + 0.05, o.y + 0.26, 0.12, 0.05, 0.05, osu, 12); vl(M.alu, L / 2 + 0.05, o.y + 0.07, -0.13, 0.045, 0.05, osu, 12); }   // alternator, črpalka
      if (o.turbo) { const t = P(o.turboU || L * 0.15, o.y + h * 0.5, 0.3 * (o.turboW || 1)); B.kos(M.jeklo, c, null, new THREE.TorusGeometry(0.06, 0.035, 8, 14).rotateX(vzd ? 0 : Math.PI / 2), t);
        B.valj(M.alu, c, null, t[0], t[1], t[2], 0.05, 0.08, osw, 12); }
      if (o.menjalnik !== false) { const u = -L / 2 - 0.18, p = P(u, o.y + 0.12, 0); B.valj(M.alu, c, null, p[0], p[1], p[2], 0.15, 0.36, osu, seg, 0.1); }   // menjalnik
    }
    // skupni del: kolesa, armatura, sedeži, vrata, izpuh, odsevniki, brisalci (o glej posamezen avto)
    function tipicno(o) { kolesa(o.K, o.R, o.zavore, o.vz);
      if (o.arm) armatura(o.arm);
      for (const q of o.sedezi || []) { const [x, yf, z, t, n, v] = q, c = !fino || Math.abs(z) < 0.05 ? 'streha' : z < 0 ? 'levo' : 'desno'; sedez(c, x, yf, z, z < 0 ? -1 : 1, t, n, v); }
      for (const v of o.vrata || []) vrata(v.s, v.z, v.xa, v.xb, v.yb, v.yt, v.kx, v.ky, v.tip);
      for (const e of o.izpuh || []) izpuh(e[0], e[1], e[2], e[3], e[4]);
      if (o.odsev) odsevnika(o.odsev[0], o.odsev[1], o.odsev[2]);
      for (const w of o.brisalci || []) brisalec(w[0], w[1], w[2], w[3], w[4], w[5]);
    }
    // varnostna kletka: lok za sedeži, A-stebra, diagonala in vzdolžni cevi (x0 zadnji lok, x1 sprednji, y0 pod, y1 strop, w pol širine)
    function kletka(x0, x1, y0, y1, w) { const m = M.poudarek, c = 'streha', r = 0.02;
      for (const s of [-1, 1]) { palica(m, c, null, [x0, y0, s * w], [x0, y1, s * w * 0.9], r); palica(m, c, null, [x1, y0 + 0.2, s * w], [x1 - 0.25, y1, s * w * 0.85], r);
        palica(m, c, null, [x0, y1, s * w * 0.9], [x1 - 0.25, y1, s * w * 0.85], r); palica(m, c, null, [x0, y1, s * w * 0.9], [x0 - 0.5, y0 + 0.05, s * w * 0.8], r);
        palica(m, c, null, [x0 + 0.05, y0 + 0.3, s * w], [x1 - 0.1, y0 + 0.35, s * w], r * 0.9); }   // stranski cevi ob vratih
      palica(m, c, null, [x0, y1, -w * 0.9], [x0, y1, w * 0.9], r); palica(m, c, null, [x0, y1, -w * 0.9], [x0, y0 + 0.1, w], r);   // zgornji lok in diagonala
      palica(m, c, null, [x1 - 0.25, y1, -w * 0.85], [x1 - 0.25, y1, w * 0.85], r); }
    return { tipicno, kletka, motor, B, M, fino, seg, palica, zavora, vzmet, sedez, armatura, vrata, izpuh, brisalec, hladilnik, rezervno, odsevnika, kolesa };
  }

  window.GarazaDetajl = window.GarazaDetajl || {};
  window.GarazaDetajl.formula = function (THREE, ctx) {
    const T = orodja(THREE, ctx, {poudarek: 0x6a7a99, celjust: 0xb5332b, tkanina: 0x50555d}), B = T.B, M = T.M, seg = T.seg, c0 = s => s < 0 ? 'levo' : 'desno';
    const K = [[1.8, 0.35, -0.83], [1.8, 0.35, 0.83], [-1.7, 0.36, -0.78], [-1.7, 0.36, 0.78]];
    T.kolesa(K, 0.17, ['ogljik', 'ogljik', 'ogljik', 'ogljik']);
    for (const k of K) { const s = k[2] < 0 ? -1 : 1, c = s < 0 ? 'levo' : 'desno', zx = k[0] > 0 ? 0.18 : 0.3, zt = k[2] - s * 0.13;   // vzmetenje do ohišja kolesa
      for (const [dy, dx] of [[0.12, 0.15], [-0.1, 0.18]]) { T.palica(M.ogljik, c, null, [k[0] + dx, k[1] + dy * 0.6, s * zx], [k[0], k[1] + dy, zt], 0.014, 6); T.palica(M.ogljik, c, null, [k[0] - dx, k[1] + dy * 0.6, s * zx], [k[0], k[1] + dy, zt], 0.014, 6); }
      T.palica(M.alu, c, null, [k[0], k[1] - 0.08, zt], [k[0] + 0.05, k[1] + 0.2, s * zx * 0.7], 0.012, 6);   // potisni drog
      B.kvader(M.alu, c, null, k[0], k[1], zt, 0.1, 0.24, 0.04); }   // pesto
    for (const s of [-1, 1]) T.vzmet('streha', 1.6, 0.48, s * 0.06, 0.18, 0.03, M.cel, 1.3);   // ležeči vzmeti v nosu
    T.motor({ x: -0.9, y: 0.12, z: 0, n: 6, os: 'x', v: true, c: 'zadaj', L: 0.5, turbo: true, turboW: 0 });
    B.valj(M.alu, 'zadaj', null, -1.5, 0.3, 0, 0.12, 0.4, 'x', seg, 0.09);   // menjalnik
    for (const s of [-1, 1]) T.hladilnik(s < 0 ? 'levo' : 'desno', 0.05, 0.42, s * 0.62, 0.28, 0.12, 8, M.lito);   // hladilnika v stranskih koritih
    // kokpit: sedež, volan, armatura
    B.kvader(M.ogljik, 'streha', null, -0.05, 0.22, 0, 1.2, 0.03, 0.42);
    T.sedez('streha', -0.12, 0.2, 0, 1, 'skoljka', 0.9, 0.6);
    B.kvader(M.ogljik, 'streha', null, 0.55, 0.6, 0, 0.12, 0.08, 0.34); B.kvader(M.zaslon, 'streha', null, 0.5, 0.62, 0, 0.01, 0.05, 0.12);
    B.kvader(M.reza, 'streha', null, 0.42, 0.6, 0, 0.04, 0.1, 0.26); for (const s of [-1, 1]) B.kvader(M.alu, 'streha', null, 0.41, 0.6, s * 0.1, 0.03, 0.04, 0.03);   // volan z ročkama
    if (T.fino) for (let i = 0; i < 5; i++) B.valj(M.poudarek, 'streha', null, 0.395, 0.58, -0.08 + i * 0.04, 0.008, 0.01, 'x', 6);   // gumbi
    // varovalni lok nad glavo
    T.palica(M.ogljik, 'streha', null, [-0.36, 0.72, 0], [0.55, 0.62, 0], 0.025, 8);
    for (const s of [-1, 1]) { T.palica(M.ogljik, 'streha', null, [-0.36, 0.72, 0], [-0.4, 0.6, s * 0.24], 0.022, 8); T.palica(M.ogljik, 'streha', null, [-0.36, 0.72, s * 0.0], [-0.2, 0.72, s * 0.15], 0.02, 6); }
    // sprednje krilce s stranicami, zadnje z odprto loputo
    for (const s of [-1, 1]) { B.kvader(M.ogljik, 'spredaj', 'odbijac-spredaj', 2.5, 0.16, s * 0.86, 0.36, 0.16, 0.012);
      for (let i = 0; i < 3; i++) B.kvader(M.poudarek, 'spredaj', 'odbijac-spredaj', 2.48 - i * 0.07, 0.17 + i * 0.03, s * 0.55, 0.06, 0.006, 0.55, [0, 0, 0.25]);
      B.kvader(M.ogljik, 'zadaj', 'spojler', -2.47, 0.82, s * 0.5, 0.42, 0.4, 0.014); B.kvader(M.ogljik, c0(s), 'ogledalo-' + c0(s), 0.5, 0.68, s * 0.42, 0.06, 0.04, 0.12); }
    B.kvader(M.poudarek, 'zadaj', 'spojler', -2.38, 0.98, 0, 0.12, 0.012, 0.98, [0, 0, 0.5]);   // odprta loputa
    T.palica(M.ogljik, 'zadaj', 'spojler', [-2.2, 0.45, 0], [-2.4, 0.93, 0], 0.02, 6);   // nosilec krila
    B.kvader(M.odsevnik, 'zadaj', 'spojler', -2.6, 0.42, 0, 0.012, 0.06, 0.06);   // dež luč
    B.kvader(M.ogljik, 'zadaj', null, -2.2, 0.15, 0, 0.6, 0.03, 0.9); if (T.fino) for (let i = 0; i < 5; i++) B.kvader(M.ogljik, 'zadaj', null, -2.3, 0.2, -0.36 + i * 0.18, 0.4, 0.1, 0.008);   // difuzor
    T.izpuh(-2.0, 0.17, 0, 0.05, 0.5);
    return B.konec();
  };
})();
