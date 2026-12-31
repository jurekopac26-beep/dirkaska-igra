/* Trki C (#1627, načrt 23. 12. 2026), korak c3: čelni trk v začetek zidu ali ograje. Naložena je pred js/core.js (index.html), zato jo jedro
   vidi v brskalniku in v Node testih (tests/lib/core.js prebere vse skripte strani do vključno js/core.js); maketa-delov/index.html je ne
   nalaga, zato jo jedro kliče za varovalko typeof. Velja samo v načinu trkov »Realistična« (Core krOn: klic v zanki vogalov wallCollide);
   drugi načini in vožnja brez dotika se ne spreminjajo (tests/brez-dotika.test.js, tools/trki/brez-dotika.mjs --proti <ref>).
   Trkalni rob prog (Track.bl, Track.br, pitAt) ostane, kjer je: spremeni se samo smer in globina odriva tam, kjer se zid začne.

   Jedro je doslej poznalo samo PREČNI odriv: vogal čez črto ograje je šel nazaj pravokotno na cesto. Kjer se zid začne, to ni res:
   A) nos zidu boksov (Track.pitJ ga, gb: tam se odprtina med stezo in boksi konča in je črta ograje spet na robu steze). Avto, ki je pripeljal
      po odprtini naravnost v konec zidu, je v enem koraku skočil meter vstran brez udarca (docs/trki-realizem.md, odstopanje 16). Zdaj: dokler
      je sredina avta še pred nosom, zid stoji pred avtom in ne ob njem; točka nosa v obrisu avta je čelni dotik (normala vzdolž ceste, globina
      pot do roba obrisa, dotik tam, kjer je nos, da je ročica sunka resnična). Vogal, ki je mimo nosa že na drugi strani zidu, je prost.
   B) strm začetek zidu ali ograje iz robov proge (def.walls, zožitve): črta ograje je lomljenka med vzorci (Track.ds). Kjer se cesti bliža
      strmo, je njena prava normala obrnjena nazaj; s prečno normalo je avto ob njej zdrsnil vstran brez udarca, ker hitrost vzdolž ceste ni
      štela. Zdaj: nad naklonom K.s0 se normala zvezno zasuka v pravo normalo lomljenke (cela pri K.s1); pod K.s0 natanko kot doslej.
      Prava normala velja za UDAREC (vogal gre v črto hitreje od K.v1). Avto, ki na strmi črti sloni (pod K.v0), dobi prečni odriv kot
      doslej in se ob njej s plinom počasi izvleče (Bathurst, desno v obratni smeri: s pravo normalo je z mesta obtičal pri 0,2 do 2 km/h);
      ko ob črti pospeši, mu normala spet jemlje hitrost, zato ob strmem delu ostane pri nekaj km/h.

   Številke: odziv (odboj, drgnjenje, zmečkanje) je jedrov (KC.wall, wallR), tu ni nobene nove. K.s0 in K.s1 sta OCENA: 0,05 in 0,15 je nagib
   3 in 8,5 stopinje glede na cesto. Do K1862 sta bili 0,35 in 0,7 (19 in 35 stopinj): ob položni razširitvi na začetku ograje (Zandvoort 1556 m,
   Monaco 1116 m, Bathurst 2988 m) je avto v vsakem koraku skočil 5 do 22 cm vstran brez udarca. Nižje ne gresta: pri 0,03 in 0,1 poligonska
   črta ograje v ovinku R 60 m že daje sunke namesto drsenja (dotik 14,7 → 10,9 s, tests/drsenje.test.js).
   K.st0, K.st1: naklon, od katerega je to začetek zidu in ne ograja ob cesti (stari meji); do njega ob strmem udarcu ostane blaženje odboja
   (K1589, wallR v jedru, out[16]). K.vrh: vrh lomljenke, glej funkcijo vrh.
   K.glob: B velja samo za ZAČETEK dotika. Poševni odriv pride do črte le znotraj enega odseka lomljenke (Track.ds); vogal, ki je že
   več kot K.glob globoko (avto postavljen v ograjo, nezveznost poizvedbe na notranji strani ostrega ovinka), bi vzdolž proge odrinilo v
   sosednji odsek, kjer črta teče drugje (Kildare, desno 496 do 500 m v obratni smeri: skok 3,3 m je zrasel na 5,3 m). Tak vogal ostane pri
   prečnem odrivu kot doslej. Meja je K.glob metrov POTI vzdolž ceste, ne prečne globine: globina pen je prečna in je ob strmi črti po enem
   koraku enaka poti krat naklon (pri 200 km/h 0,46 m poti, ob naklonu 3,17 do 1,47 m prečno), zato je prečna meja K.glob krat naklon, pod
   naklonom 1 pa K.glob (tam ostane vse kot prej). Pot v enem koraku je 0,37 m pri 160 km/h in 0,81 m pri 350 km/h, torej pod K.glob.
   (Pregled #2169: toga prečna meja 1 m je pri 200 km/h in več zavrnila del prvih dotikov, Montreal levo 2778 in 2724 m.) */
var TRKI_CELO = (function () {
  'use strict';
  var K = { s0: 0.05, s1: 0.15, st0: 0.35, st1: 0.7, doseg: 9, glob: 1, v0: 1.0, v1: 1.5, vrh: 1 };   // (s0, s1: naklon črte ograje v m/m, OCENA; st0, st1: naklon, od katerega je to začetek zidu; vrh: do koliko m pred vrhom lomljenke ostane prečni odriv; doseg: do koliko m za nosom se še vpraša, daljši od avta; glob: do koliko m poti vzdolž ceste za črto je dotik še začetek dotika;
  // v0, v1: hitrost vogala v strmo črto v m/s, pod v0 avto na njej sloni (prečni odriv kot doslej), nad v1 je udarec (prava normala črte), v1 kot wall.v0 jedra; v0 odločitev uporabnika 23. 12. 2026, kartica 350: 1,0 namesto 0,5, hitrejši izvlek, na nekaj mestih skok vstran do okrog 40 cm)
  var NOS = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function sstep(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  // nosova zidu boksov: razdalji od startne črte (kot Track.pitAt d), natančno tam, kjer se odprtina konča (pitJ ju da na pol metra)
  function nosova(trk) {
    var v = NOS && NOS.get(trk); if (v !== undefined && v !== null) return v || null;
    var J = trk.pitJ ? trk.pitJ() : null, S0 = trk.startS, r = 0;
    if (J && J.ga < J.gb) {
      var gap = function (d) { var p = trk.pitAt(S0 + d); return !p || p.gap; };
      var rez = function (lo, hi) { for (var n = 0; n < 24; n++) { var m = (lo + hi) / 2; if (gap(m)) lo = m; else hi = m; } return hi; };   // (lo v odprtini, hi za nosom)
      r = [rez(J.ga - 0.5, J.ga), rez(J.gb + 0.5, J.gb)];
    }
    if (NOS) NOS.set(trk, r);
    return r || null;
  }

  // od točke (lx, lz) v obrisu avta [x0, x1] x [z0, z1] v smeri (ux, uz) do roba obrisa
  function doRoba(lx, lz, ux, uz, x0, x1, z0, z1) {
    var a = ux > 1e-12 ? (x1 - lx) / ux : ux < -1e-12 ? (x0 - lx) / ux : Infinity, b = uz > 1e-12 ? (z1 - lz) / uz : uz < -1e-12 ? (z0 - lz) / uz : Infinity;
    return a < b ? a : b;
  }

  // A) nos zidu boksov. → 0 ni nosu (ostane prečni odriv), 1 out je izpolnjen (out[2] 0: vogal je prost)
  function nos(c, trk, k, q, sd, wx, wz, pen, out) {
    if (!trk.def || !trk.def.pit || !(c.isPlayer || c.pitWant || c.inPit || c.pitG) || !c.corners || c.corners.length !== 4) return 0;
    var pz = trk.pitAt(q.s); if (!pz || pz.gap) return 0;
    var G = nosova(trk); if (!G) return 0;
    var dir = pz.d - G[0] < K.doseg ? 1 : G[1] - pz.d < K.doseg ? -1 : 0; if (!dir) return 0;   // (dir: kam od nosu teče zid, 1 naprej po progi (nos na vhodu), -1 nazaj (nos na izhodu))
    var dn = dir > 0 ? G[0] : G[1], qd = q.d * sd, brT = sd > 0 ? q.br : q.bl;
    var w = c.inPit ? -1 : 1, nl = c.inPit ? pz.inner : brT;   // (w: na kateri strani dovoljenega pasu je zid, 1 proti boksom (avto na stezi), -1 proti stezi (avto v boksih); nl: njegov rob)
    if (!(w * (qd - nl) > 0) || Math.abs(w * (qd - nl) - pen) > 1e-6) return 0;   // (odriv tega vogala ni odriv od zidu boksov)
    var lx_ = q.nx * sd, lz_ = q.nz * sd, a = pz.d - dn;   // (prečna smer proti boksom; a: koliko je vogal za ravnino nosu, vzdolž proge)
    var Nx = c.x + wx - q.d * q.nx - q.tx * a + lx_ * nl, Nz = c.z + wz - q.d * q.nz - q.tz * a + lz_ * nl;   // (točka nosa: rob zidu na strani avta)
    var ux = q.tx * dir, uz = q.tz * dir, dx = Nx - c.x, dz = Nz - c.z;
    if (dx * ux + dz * uz <= 0) return 0;   // (sredina avta je že mimo nosa: zid je ob avtu, prečni odriv kot doslej)
    var P = c.corners, x0 = Math.min(P[0][0], P[1][0], P[2][0], P[3][0]), x1 = Math.max(P[0][0], P[1][0], P[2][0], P[3][0]), z0 = Math.min(P[0][1], P[1][1], P[2][1], P[3][1]), z1 = Math.max(P[0][1], P[1][1], P[2][1], P[3][1]);
    var ch = Math.cos(c.h), sh = Math.sin(c.h), lx = dx * ch + dz * sh, lz = -dx * sh + dz * ch;
    out[0] = 0; out[1] = 0; out[2] = 0; out[3] = wx; out[4] = wz; out[5] = k; out[6] = 0; out[16] = 1;
    if (!(lx > x0 && lx < x1 && lz > z0 && lz < z1)) return 1;   // (nos ni v obrisu avta: vogal je mimo njega na prosti strani zidu)
    var pa = doRoba(lx, lz, ux * ch + uz * sh, -ux * sh + uz * ch, x0, x1, z0, z1), pn = doRoba(lx, lz, w * (lx_ * ch + lz_ * sh), w * (-lx_ * sh + lz_ * ch), x0, x1, z0, z1);
    var vx = c.vx - c.w * dz, vz = c.vz + c.w * dx, vu = vx * ux + vz * uz, vn = w * (vx * lx_ + vz * lz_);   // (hitrost avta v točki nosa: v zid vzdolž proge, v zid prečno)
    var ta = vu > 1e-6 ? pa / vu : Infinity, tn = vn > 1e-6 ? pn / vn : Infinity;
    if (!(ta === Infinity && tn === Infinity ? pa <= pn : ta <= tn)) return 0;   // (nos je v obris prišel z boka: prečni odriv kot doslej)
    if (!(pa > 1e-9)) return 1;
    out[0] = -ux; out[1] = -uz; out[2] = pa; out[3] = dx + ux * pa; out[4] = dz + uz * pa;   // (dotik: točka obrisa, ki po odrivu stoji na nosu)
    var cx = lx + (ux * ch + uz * sh) * pa, cz = lz + (-ux * sh + uz * ch) * pa;
    out[5] = (cx >= 0 ? 0 : 2) + (cz >= 0 ? 1 : 0); out[6] = 1;   // (najbližji vogal za škodo; dotik ni vogal: nosi tam, kjer se dotika, wallR k < 0)
    return 1;
  }

  // vrh lomljenke tik pred vogalom: črta se od ceste odmika in se takoj za vzorcem spet vrne. Poševni odriv bi vogal prestavil čez vrh, v odsek, ki se
  // vrača (na notranji strani ostrega ovinka je pot vzdolž ceste nekajkrat daljša od odriva): ostal bi globlje kot prej, zato tam velja prečni odriv
  function vrh(trk, B, q, a, b, kk) {
    var n = kk > 0 ? 1 : 0, o = n ? (b + 1) % trk.N : (a + trk.N - 1) % trk.N;
    return Math.abs(q.s - (a + n) * trk.ds) < K.vrh && B[o] < B[n ? b : a] - K.s0 * trk.ds;
  }

  // B) strm začetek zidu iz robov proge. → 0 črta ni strma ali odriv ni od nje, 1 out je izpolnjen
  function strmina(c, trk, k, q, wx, wz, pen, nx, nz, out) {
    var rt = q.d > 0; if (Math.abs((rt ? q.d - q.br : -q.bl - q.d) - pen) > 1e-9) return 0;   // (meja tega vogala je črta ograje sama, ne boksi ali kaj drugega)
    var sg = rt ? -1 : 1; if (nx !== sg * q.nx || nz !== sg * q.nz) return 0;
    var B = rt ? trk.br : trk.bl, a = q.a, b = (a + 1) % trk.N; if (!B || trk.open && b === 0) return 0;
    var kk = (B[b] - B[a]) / trk.ds, ke = kk * sstep(K.s0, K.s1, Math.abs(kk)); if (!ke) return 0;
    // (avto, ki na strmi črti sloni (vogal gre vanjo počasneje od v0), se ob njej izvleče kot ob vsaki ograji: s pravo normalo ga je ob plinu
    // zagozdilo pri 0,3 do 2 km/h, ker gume bočno držijo, normala pa mu jemlje pot naprej; med v0 in v1 se normala zvezno zasuka v pravo)
    var l0 = Math.sqrt(1 + ke * ke), u = -((c.vx - c.w * wz) * (sg * q.nx + ke * q.tx) + (c.vz + c.w * wx) * (sg * q.nz + ke * q.tz)) / l0;
    ke *= sstep(K.v0, K.v1, u); if (!ke) return 0;
    if (pen > K.glob * Math.max(1, Math.abs(kk))) return 0;   // (avto je že globoko v ograji: to ni začetek dotika, poševni odriv tam ne velja; ob strmi črti meja raste z naklonom)
    if (Math.abs(kk) < K.st0 && vrh(trk, B, q, a, b, kk)) return 0;
    var l = Math.sqrt(1 + ke * ke);
    out[0] = (sg * q.nx + ke * q.tx) / l; out[1] = (sg * q.nz + ke * q.tz) / l; out[2] = pen * l / (1 + kk * ke);   // (po tej normali natanko do črte)
    out[3] = wx; out[4] = wz; out[5] = k; out[6] = 0; out[16] = sstep(K.st0, K.st1, Math.abs(kk));
    return 1;
  }

  // klic iz wallCollide (Realistična, vogal k avta c globoko pen v ograji z normalo (nx, nz); q poizvedba vogala, sd stran boksov, (wx, wz) odmik
  // vogala od sredine avta). → 0 nič novega; 1: out = [nx, nz, globina (0: brez dotika), odmik dotika x, z, vogal za škodo, 1 dotik ni vogal]; out[16] delež začetka zidu, 0 do 1 (jedro _celT: toliko ne velja blaženje strmega udarca K1589)
  function celo(c, trk, k, q, sd, wx, wz, pen, nx, nz, out, mem) {
    return nos(c, trk, k, q, sd, wx, wz, pen, out) || (mem ? crta : strmina)(c, trk, k, q, wx, wz, pen, nx, nz, out);
  }

  // crta (Trki M5): vogal, ki je v ograji že od prej, ker se njegova pločevina mečka ali je zmečkana (js/core.js, touch). Globina se mu meri po pravi normali
  // črte: out[7..9] normala in globina po njej; out[0..2] odriv, kot velja pri tej hitrosti vogala (kot strmina). Tik za izbočenim robom strme črte (začetek
  // ograje) dobi na izbiro še to črto, out[10..12] in out[13..15] enako; out[15] 0: ni je
  function rob(c, q, sg, wx, wz, kk, pen, out, i, j) {
    var kf = kk * sstep(K.s0, K.s1, Math.abs(kk)), l = Math.sqrt(1 + kf * kf), x = (sg * q.nx + kf * q.tx) / l, z = (sg * q.nz + kf * q.tz) / l;
    out[j] = x; out[j + 1] = z; out[j + 2] = pen * l / (1 + kk * kf);
    var ke = kf * sstep(K.v0, K.v1, -((c.vx - c.w * wz) * x + (c.vz + c.w * wx) * z)); l = Math.sqrt(1 + ke * ke);
    out[i] = (sg * q.nx + ke * q.tx) / l; out[i + 1] = (sg * q.nz + ke * q.tz) / l; out[i + 2] = pen * l / (1 + kk * ke);
  }
  function crta(c, trk, k, q, wx, wz, pen, nx, nz, out) {
    var rt = q.d > 0, sg = rt ? -1 : 1, N = trk.N, B = rt ? trk.br : trk.bl, a = q.a, b = (a + 1) % N, n, i, e, d, kk, kn;
    if (Math.abs((rt ? q.d - q.br : -q.bl - q.d) - pen) > 1e-9 || nx !== sg * q.nx || nz !== sg * q.nz || !B || trk.open && b === 0) return 0;
    kk = (B[b] - B[a]) / trk.ds; rob(c, q, sg, wx, wz, kk, pen, out, 0, 7); out[3] = wx; out[4] = wz; out[5] = k; out[6] = 0; out[15] = 0; out[16] = 1;
    for (n = 0; n < 2; n++) {   // (rob na začetku odseka, rob na koncu)
      d = q.s - (a + n) * trk.ds; i = n ? b : (a + N - 1) % N; e = (i + 1) % N; if (Math.abs(d) > 1.5 || trk.open && e === 0) continue;
      kn = (B[e] - B[i]) / trk.ds; if (Math.abs(kn) > K.s0 && (kk - kn) * d > 0) rob(c, q, sg, wx, wz, kn, pen + (kk - kn) * d, out, 10, 13);
    }
    return 1;
  }
  return { K: K, celo: celo, nos: nos, strmina: strmina, crta: crta, nosova: nosova };
})();
