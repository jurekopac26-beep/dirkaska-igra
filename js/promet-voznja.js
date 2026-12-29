/* Promet vozi kot v resnici (naročilo uporabnika 29. 12.: »Naredi da vozila v prometu vozijo bolj podobno kot v resnici. Ponekod naj vec
   avtov vozi za enem pocasnejsem avtom.«). Naložena je pred js/core.js (index.html); stran brez te datoteke ima promet kot prej (jedro:
   PV, varovalka typeof). Dirka brez prometa ne kliče ničesar; kolesarji, pešci, policija in trki so v jedru in ostanejo, kot so bili.

   Kolone: ob začetku je DELEZ vozil vsake smeri v kolonah (počasnejše vozilo, za njim 2 do 6 vozil), druga vozijo sama, vmes je prosta
   cesta. Vozil je toliko kot prej, samo drugače so razporejena. Nove kolone nastanejo same, ko hitrejši dohiti počasnejšega.
   Nihče ne začne med kolesarji (umakni) in avtobus s postaje spelje, ko za njim ni nikogar blizu (prost). V neskončni vožnji po odprti
   cesti gredo nova vozila včasih na konec kolone (okno); na krogu s tremi pasovi so samo navade.
   Vozniki: vsak ima svoje navade (voznik): razmik, pospeševanje, zaviranje, hitrost v ovinku, odziv, speljevanje, lega na pasu.
   Vožnja (pospesek): model pametnega voznika (IDM), manjša od proste in sledilne vrednosti, zato v koloni ostane razmik s0 + T * v;
   sprednjega vozi z zamudo tr, noga ima omejen sunek (NOGA), zato gre val zaviranja z zavornimi lučmi skozi kolono. Kdor je stal, spelje
   šele sp s za tem, ko se prostor pred njim odpre. Težka vozila v klanec ne dajo več od svoje moči. Pred ovinkom upočasni vnaprej
   (pogled). Med seboj na navadni cesti ne prehitevajo (docs/promet-po-pravilih.md: zakaj ne).
   Naključja so iz svojega niza (tf.RV) in samo ob nastanku (v neskončni vožnji še eno ob vsakem novem vozilu): isto seme je isti promet,
   drugi nizi (vrste, barve, ljudje, kolesarji) pa ostanejo enaki. Vrednosti z virom so v docs/promet-po-pravilih.md, druge so OCENA. */
var PROMET_VOZNJA = (function () {
  var DELEZ = 0.6;                         // delež vozil vsake smeri, ki so ob začetku v kolonah
  var ZA = [0.30, 0.58, 0.78, 0.92, 1];    // za prvim 2, 3, 4, 5 ali 6 vozil (seštete verjetnosti)
  var POCASEN = 0.8;                       // avto ali kombi na čelu kolone: počasen voznik, delež svoje hitrosti
  var TG = 1;                              // s: tako daleč naprej gleda ovinke in v tem času ujame njihovo hitrost
  var N = 12;                              // pogled na cesto vsak 12. korak (10-krat na sekundo)
  var REP = 6, DALEC = 5;                  // za prvim v koloni jih je največ REP; naslednji ostane DALEC s zadaj (luknja, v katero gre lahko dirkač)
  var KOT = 0.007;                         // kotalni upor težkih vozil (delež teže)
  var MOC = { 2: 13, 5: 7.5, 6: 12 };      // W/kg na kolesih: avtobus, vlačilec (120 kg/kW brez izgub), manjši tovornjak
  var NOGA = { zavre: 2.5, nujno: 4, popusti: 5, pospesi: 2.2 };   // m/s^3: kako hitro se spreminja pospešek (nujno: več na vsak m/s^2 potrebnega zaviranja)
  var PI2 = 2 * Math.PI;

  // navade voznika vozila v (K: številke njegove vrste, jedro TFK)
  function voznik(tf, v, K) {
    var R = tf.RV, tez = v.kind === 2, tri = (R() + R()) / 2;
    v.vo = {
      T: 0.8 + 1.4 * tri + (tez ? 0.2 : 0),          // s: razmik v vožnji (največ jih je okrog 1,5 s)
      s0: tez ? 3 + R() : 2 + 1.5 * R(),             // m: razmik na mestu
      kA: 0.8 + 0.4 * R(),                           // delež pospeška svoje vrste
      b: K.dec * (0.65 + 0.3 * R()),                 // m/s^2: prijetno zaviranje
      kV: 0.98 + 0.2 * R(),                          // hitrost v ovinku glede na hitrost ceste
      tr: 0.5 + 0.5 * R(),                           // s: zamuda, s katero vidi hitrost sprednjega
      sp: 0.2 + 0.5 * R(),                           // s: odziv pri speljevanju
      d0: (R() - 0.5) * 0.3,                         // m: njegova lega na pasu
      f1: PI2 * R(), f2: PI2 * R(), f3: PI2 * R(),   // nihanje: hitrost in razmik (16-32 s), lega (7-13 s in 3,5-6 s)
      q1: PI2 / (16 + 16 * R()), q2: PI2 / (7 + 6 * R()), q3: PI2 / (3.5 + 2.5 * R()),
      kW: MOC[v.p] || 0,
      n: 0, vp: 0, wv: 1, Tn: 0, od: 0, gr: 0,       // zadnji pogled: hitrost ceste, nihanje, razmik zdaj, odmik na pasu, klanec
      za: null, vl: 0, cs: 0, mk: 0                  // za kom vozi, njegova hitrost z zamudo, čas do speljevanja, mesto v koloni (0: sam ali prvi)
    };
    v.vo.Tn = v.vo.T; lega(tf, v, v.vo);
  }
  // lega v pasu: voznikova stalna lega in rahlo nihanje (m od sredine pasu); na ozki cesti niha manj
  function lega(tf, a, o) {
    o.od = Math.max(0.25, Math.min(1, (tf.T.wS(a.s) - 2.75) / 1.5)) * (o.d0 + 0.07 * Math.sin(tf.t * o.q2 + o.f2) + 0.05 * Math.sin(tf.t * o.q3 + o.f3));
  }
  // pogled na cesto: hitrost ceste od zadka do TG s naprej, klanec, nihanje, mesto v koloni
  function pogled(tf, a, o) {
    var T = tf.T, h = a.len / 2, i, i0, i1, n, w;
    o.vp = Math.min(tf.vM, o.kV * Math.min(tf._vpAt(a, a.s - a.dir * h), tf._vpAt(a, a.s), tf._vpAt(a, a.s + a.dir * (h + a.v * TG))));
    if (o.kW) { n = Math.max(1, Math.round(12 / T.ds)); i = T.idx(a.s); i0 = Math.max(0, i - n); i1 = Math.min(T.N - 1, i + n);
      o.gr = 9.81 * ((T.hy[i1] - T.hy[i0]) / ((i1 - i0) * T.ds) * a.dir + KOT); }
    n = o.za ? o.za.vo.mk : -1; o.mk = n < 0 || n >= REP || a.gap > 3 * Math.max(a.v, 2) ? 0 : n + 1;
    w = Math.sin(tf.t * o.q1 + o.f1); o.wv = 1 + 0.03 * w;
    o.Tn += Math.max(-0.02, Math.min(n >= REP ? 0.03 : 0.01, (n >= REP ? DALEC : o.T * (1 - 0.12 * w)) - o.Tn));   // (razmik spremeni počasi, brez zaviranja)
    lega(tf, a, o);
  }
  // pospešek vozila a (m/s^2) v tem koraku: gap, lv, lead, still, onc iz jedra (_drive: razmik in hitrost tistega spredaj, kdo je, ali
  // stoji, ali prihaja naproti), vM: najvišja hitrost na ozkem mestu
  function pospesek(tf, a, K, dt, gap, lv, lead, still, onc, vM) {
    var o = a.vo, v = a.v, p = a.acc, A = K.acc * o.kA, lim = K.dec, nuj = 0, z = 0, vz, r, acc, x, lp, dv, s0;
    if (--o.n <= 0) { o.n = o.n < 0 ? 1 + a.id % N : N; pogled(tf, a, o); }   // (prvi pogled takoj, potem vsako vozilo ob svojem koraku)
    vz = Math.max(0.5, Math.min(a.v0 * o.wv, o.vp, vM)); r = v / vz;
    if (r <= 1) { r *= r; acc = A * (1 - r * r); } else acc = Math.max(-o.b, (vz - v) / TG);
    if (o.kW) { x = o.kW / Math.max(3, v) - o.gr; if (x < acc) acc = x; }
    if (gap < 1e8 && gap > -50) {   // (pod -50: sprednji je šel ta hip na začetek ceste)
      lp = lv;
      if (lead && lead.vo && !still) { if (o.za !== lead) { o.za = lead; o.vl = lv; } else o.vl += (lv - o.vl) * Math.min(1, dt / o.tr); lp = Math.min(o.vl, lv + 1); } else o.za = null;   // (močno zaviranje spredaj opazi prej)
      s0 = still || (lead && lead.stopT > 0) ? 6 : lead && (lead.vo || lead.m) ? o.s0 : 2.5;   // (za stoječim ~6 m: prostor, da ga obvozi)
      dv = v - lp; z = (s0 + Math.max(0, v * (still ? 1 : o.Tn) + v * dv / (2 * Math.sqrt(A * o.b)))) / Math.max(0.3, gap);
      x = A * (1 - z * z); if (x < acc) acc = x;
      dv = v - lv; if (dv > 0 && !onc && !(gap < 3 && lead && lead.kind === 4 && Math.abs(lead.d - a.d) > (lead.wid + a.wid) / 2)) { nuj = dv * dv / (2 * Math.max(0.3, gap - 1)); lim = Math.max(lim, Math.min(9, 1.2 * nuj)); }
    } else o.za = null;
    acc = Math.max(-lim, Math.min(A, acc));
    if (acc < p) acc = Math.max(acc, p - (NOGA.zavre + NOGA.nujno * nuj) * dt);
    else { if (v < 0.1 && p < 0) p = 0; acc = Math.min(acc, p + (p < 0 ? NOGA.popusti : NOGA.pospesi) * dt); }
    // stoji: spelje šele sp s za tem, ko spelje sprednji ali se prostor odpre (v koloni eden za drugim)
    if (a.pass) o.cs = 0; else if (v < 0.1) { if (z > 0.9 && lv < 0.3) o.cs = o.sp; else if (o.cs > 0) o.cs -= dt; if (o.cs > 0 && acc > 0) acc = 0; } else if (v > 1) o.cs = 0;
    return acc;
  }

  // vozila smeri dir (v tf.veh od n0 naprej, na cesti od a do a + L) razporedi v kolone in posamezna vozila
  function kolone(tf, dir, n0, a, L) {
    var R = tf.RV, po = tf.veh.slice(n0), n = po.length, enote = [], B, f, i, j, k, u, x, V, U, w, W, S, prej;
    if (n < 4) return;
    po.sort(function (x, y) { return x.v0 - y.v0 || x.id - y.id; });   // (od najpočasnejšega)
    for (B = Math.max(3, Math.round(n * DELEZ)); B >= 3; B -= f + 1) {
      u = R(); for (f = 2; u >= ZA[f - 2]; f++); f = Math.min(f, B - 1);
      // na čelu najpočasnejše (tovornjak, avtobus), včasih počasen avto ali kombi; nikoli motor
      u = R() < 0.3; for (i = 0; i < po.length && (po[i].kind === 3 || (u && po[i].kind === 2)); i++);
      if (i === po.length) for (i = 0; i < po.length - 1 && po[i].kind === 3; i++);
      V = po.splice(i, 1)[0]; if (V.kind !== 2) V.v0 *= POCASEN; V.vo.kV *= 0.92;
      U = [V]; for (k = 0; k < f; k++) { for (i = 0; i < po.length && po[i].v0 < V.v0 * 1.04; i++); if (i < po.length) U.push(po.splice(i + Math.floor(R() * (po.length - i)), 1)[0]); }   // (za njim samo hitrejši)
      if (U.length > 2) for (k = 0; k < U.length; k++) { U[k].kol = V; U[k].ln = V.ln; }
      else { for (k = 1; k < U.length; k++) po.push(U[k]); U.length = 1; po.sort(function (x, y) { return x.v0 - y.v0 || x.id - y.id; }); }
      enote.push(U);
    }
    for (i = 0; i < po.length; i++) enote.push([po[i]]);
    for (i = enote.length - 1; i > 0; i--) { j = Math.floor(R() * (i + 1)); U = enote[i]; enote[i] = enote[j]; enote[j] = U; }
    if (dir > 0) { for (i = 0; i < enote.length && !enote[i][0].kol; i++); if (i > 1 && i < enote.length) { j = R() < 0.5 ? 0 : 1; U = enote[i]; enote[i] = enote[j]; enote[j] = U; } }   // (v smeri dirke je kolona med prvima dvema: da jo dohiti tudi na kratki progi)
    // razmiki v koloni (vsak po svoji navadi), prosta cesta med enotami: naključni deleži
    S = 0; W = 0; w = [];
    for (i = 0; i <= enote.length; i++) { W += w[i] = i && i < enote.length ? 0.5 + 1.3 * R() : 0.1 + 0.5 * R(); if (i === enote.length) break;
      U = enote[i]; U.L = 0; U.g = [0]; U.t = [0]; for (k = 1; k < U.length; k++) { x = U[k].vo; U.g[k] = (U[k - 1].len + U[k].len) / 2 + x.s0; U.t[k] = x.T * (0.9 + 0.3 * R()); U.L += U.g[k] + U.t[k] * U[0].v0; } S += U.L; }
    tf.veh.length = n0; u = Math.max(0, L - S) / W; x = a;
    for (i = 0; i < enote.length; i++) { U = enote[i]; x += u * w[i]; prej = dir > 0 ? x + U.L : x;
      for (k = 0; k < U.length; k++) { V = U[k]; V.s = prej -= dir * (U.g[k] + (k && U.t[k] * Math.min(U[0].v0, U[k - 1].v))); V.d = V.dT = tf._lane(V); V.v = Math.min(k ? U[k - 1].v + 1 : V.v0 * 0.97, tf._vpAt(V)); tf._pose(V, 0); tf.veh.push(V); }   // (v tf.veh prvi pred drugimi: v tem vrstnem redu tudi znova pridejo na cesto)
      x += U.L; }
  }
  // kolesarji pridejo na cesto za vozili: vozilo, ki bi stalo med njimi ali tik za njimi, gre nazaj za skupino (s prostorom, da mirno zavre), tista za njim po svojem razmiku
  function umakni(tf, dir, n0) {
    var M = tf.veh.slice(n0).sort(function (x, y) { return (y.s - x.s) * dir || x.id - y.id; }), p = null, i, j, V, K, s, x;
    for (i = 0; i < M.length; i++) { V = M[i]; if (V.kind === 4) continue; s = V.s;
      if (p && (p.s - s) * dir < (x = (p.len + V.len) / 2 + V.vo.s0 + V.vo.T * V.v)) s = p.s - dir * x;
      for (j = 0; j < M.length; j++) { K = M[j]; if (K.kind !== 4) continue; x = (V.len + K.len) / 2; if ((K.s - s) * dir < x + 5 + Math.pow(Math.max(0, V.v - K.v), 2) / 2 && (s - K.s) * dir < x + 5) s = K.s - dir * (x + 5 + Math.pow(Math.max(0, V.v - K.v), 2) / 2); }
      p = V; if (s !== V.s) { V.s = s; V.d = V.dT = tf._lane(V); V.v = Math.min(V.v, tf._vpAt(V)); tf._pose(V, 0); } }
  }
  // avtobus (a = L[k]) spelje s postaje, ko za njim ni vozila, ki bi zaradi njega moralo zavreti
  function prost(a, L, k) {
    for (var j = k - 1, b, g; j >= 0; j--) { b = L[j]; g = (a.s - b.s) * a.dir - (a.len + b.len) / 2; if (g > 130) break; if (b.v > 2 && g < 6 + 1.5 * b.v + b.v * b.v / 4) return false; }
    return true;
  }
  // najmanjša razdalja (m, od sredine do sredine), s katero pride v na začetek ceste za vozilom o: iste kolone po svojem razmiku, drugače 45 m
  function vstop(v, o) { return v.kol && v.kol === o.kol ? (v.len + o.len) / 2 + v.vo.s0 + v.vo.T * o.v + 1 : 45; }
  // neskončna vožnja po odprti cesti: novo vozilo v, ki bi prišlo v okno na mesto s, pride včasih kot zadnje v koloni za počasnejšim (Z: zasedena
  // mesta, od a0 do b0 in daleč od igralca kot vsako novo vozilo); vrne njegovo mesto
  function okno(tf, v, s, Z, a0, b0, far) {
    var M, d = v.dir, i, k, m = 0, x, V, H = null, C = null; v.kol = null;
    if (tf.RV() >= DELEZ) return s;
    M = tf.veh.filter(function (V) { return !V.off && V.dir === d && V.st === 0; }).sort(function (x, y) { return (y.s - x.s) * d || x.id - y.id; });
    for (i = 0; i < M.length; i++) { V = M[i];
      if (H && (M[i - 1].s - V.s) * d - (M[i - 1].len + V.len) / 2 < 3 * Math.max(V.v, 5)) m++; else { H = V; m = 0; }   // (H: prvi v svoji koloni, m: koliko jih je za njim)
      if (m >= REP - 1 || H.v0 * 1.04 > v.v0 || (C && C.v0 <= H.v0)) continue;
      x = V.s - d * ((V.len + v.len) / 2 + v.vo.s0 + v.vo.T * V.v + 1); if (x < a0 || x > b0 || !far(x)) continue;
      for (k = 0; k < Z.length && !((V.s - Z[k]) * d > 0 && (x - Z[k]) * d < 45); k++);
      if (k === Z.length) { C = H; s = x; } }
    v.kol = C; return s;
  }
  // vozilo je postavljeno drugam (nazaj na začetek ceste, v okno neskončne vožnje); tik za drugim ne pride hitreje od njega
  function znova(tf, v) {
    var o = v.vo, i, b, g; if (!o) return; o.n = 0; o.za = null; o.cs = 0; o.mk = 0; o.Tn = o.T; v.acc = 0;
    for (i = 0; i < tf.veh.length; i++) { b = tf.veh[i]; g = (b.s - v.s) * v.dir;
      if (b !== v && !b.off && b.dir === v.dir && g > 0 && g < 3 * v.v + (b.len + v.len) / 2 && Math.abs(b.d - v.d) < 2.5) v.v = Math.min(v.v, b.v + 1); }
  }

  return { DELEZ: DELEZ, ZA: ZA, TG: TG, MOC: MOC, NOGA: NOGA, voznik: voznik, pogled: pogled, pospesek: pospesek, kolone: kolone, umakni: umakni, prost: prost, vstop: vstop, okno: okno, znova: znova };
})();
