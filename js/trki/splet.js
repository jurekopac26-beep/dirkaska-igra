/* Trki C (#1627, načrt 23. 12. 2026): trk dveh telefonov na spletu.
   Jedro (seja c10): kdo o dotiku odloča, zapora do ločitve, prijateljev avto za izračun premaknjen na »zdaj«, vrsti udarcev (oddani, prejeti).
   Spletnega sporočila tu ni: oddane udarce iz vrste pošlje in prejete vanjo vstavi seja c11 (js/game.js: netFrame, onNet 'hit').
   Naložena je pred js/core.js (index.html), zato jo vidi jedro v brskalniku in v testih (tests/lib/core.js naloži vse skripte strani do jedra).
   Velja samo v načinu trkov »Realistična« (Core krOn) in za stikalom KR_NET v jedru; drugje je trk s prijateljevim avtom natanko tak kot prej.

   Prej (docs/trki-realizem.md, odstopanje 8): vsak telefon je računal svoj trk, prijateljev avto se ni premaknil, njegov delež sunka se je
   zavrgel, lastni avto pa je vzel ves razmik in svoj delež vsak korak znova (od zadaj 100 v 80 km/h: -19,5 / 0 namesto -11,7 / +11,7).
   Zdaj: o dotiku para odloča en telefon, tisti, čigar avto ima nižjo startno številko (grid: enaka na vseh telefonih, v dirki enkratna).
   Ta izračuna sunek enkrat na dotik, svoj delež vzame takoj, delež drugega da v vrsto »ven«; drugi telefon ob dotiku naredi samo razmik,
   svoj delež pa vzame iz prejetega udarca (vrsta »noter«, na začetku koraka dirke). Oba vzameta razmik po svojem deležu mase.
   Avto ne dodaja novih polj (zlati odtisi berejo vsa navadna polja avta in dirke): stanje je v WeakMap. */
var TRKI_SPLET = (function () {
  'use strict';
  // ZAPORA_S: zapora po udarcu traja do ločitve škatel, največ toliko sekund (ocena: nad običajnim zamikom odgovora drugega telefona,
  // 0,1 do 0,3 s; avta, ki se ne ločita, na primer ob ograji, dobita nov udarec z novo hitrostjo približevanja).
  // LOCI_S: škatli sta ločeni, ko se ne dotikata zamik prijateljevega avta in še toliko sekund (ocena: pot udarca tja in stanja nazaj).
  // Dokler prijateljev avto udarca še ne kaže (vozi s staro hitrostjo), je vsak nov dotik z njim isti dotik: brez tega roka ju razmik
  // loči vsak drugi korak in odločevalec udari znova in znova (od zadaj 100 v 80: -19,5 / +19,5 namesto -11,9 / +11,9).
  // NAPREJ_S: največji premik prijateljevega avta naprej za izračun (kot js/game.js netPlace: 0,25 s).
  // VRSTA_N: največ udarcev v eni vrsti (starejši odpadejo; ocena).
  // CAKA_M, CAKA_S: telefon, ki ne odloča, pusti škatli ob približevanju toliko metrov drugo v drugo, največ toliko sekund od prvega dotika
  // oziroma do prejetega udarca (oboje ocena). Brez tega se s samim razmikom drži tik pred dotikom, kot ga vidi drugi telefon (pogleda se
  // razlikujeta za napako zamika krat hitrost, pri 100 km/h in 20 ms dobrega pol metra), in udarca ni nikoli.
  const ZAPORA_S = 0.5, LOCI_S = 0.1, NAPREJ_S = 0.25, VRSTA_N = 32, CAKA_M = 0.6, CAKA_S = 0.3;
  const zamiki = new WeakMap();   // prijateljev avto -> koliko sekund v preteklosti je postavljen (netPlace: 0,1 s, veliko polje 0,2 s)
  const zapore = new WeakMap();   // prijateljev avto -> WeakMap(lastni avto -> { z: zapora, t: ura ob udarcu, c: ura ob začetku čakanja, d: ura zadnjega dotika })
  const dirke = new WeakMap();    // dirka -> { ura, k, ven, noter, zadnji }
  const prosto = { ura: 0, k: 0, ven: [], noter: [], zadnji: new Map() };   // (trk brez dirke: orodja, ki kličejo carCollide sama)
  let zdajS = prosto;   // (stanje dirke, ki je zadnja stopila: korak)
  const _p = { x: 0, z: 0, h: 0 }, _s = { dec: false, cak: 0, tch: 0, hit: null };

  function stanje(dirka) { if (!dirka) return prosto; let s = dirke.get(dirka); if (!s) { s = { ura: 0, k: 0, ven: [], noter: [], zadnji: new Map() }; dirke.set(dirka, s); } return s; }
  // začetek koraka dirke: ura zapor teče, trki tega koraka gredo v vrsto te dirke; vrne prejete udarce (jedro jih vzame in izprazni)
  function korak(dirka, dt) { const s = stanje(dirka); s.ura += dt; zdajS = s; return s.noter; }
  // koliko v preteklosti je postavljen prijateljev avto (s); nastavi, kdor ga postavlja (c11: netPlace)
  function zamik(avto, s) { if (s === undefined) return zamiki.get(avto) || 0; zamiki.set(avto, Number.isFinite(s) && s > 0 ? Math.min(s, NAPREJ_S) : 0); return avto; }
  // odloča telefon, čigar avto ima nižjo startno številko
  function odloca(lastni, tuji) { return (lastni.grid || 0) < (tuji.grid || 0); }
  function par(lastni, tuji) { let m = zapore.get(tuji); if (!m) { m = new WeakMap(); zapore.set(tuji, m); } let p = m.get(lastni); if (!p) { p = { z: 0, t: 0, c: 0, d: 0 }; m.set(lastni, p); } return p; }
  // pred izračunom: prijateljev avto na »zdaj« (po svoji hitrosti in vrtenju za svoj zamik; samo za izračun, riše se, kjer ga postavi netPlace),
  // in ali ta telefon ta korak odloča (nižja številka in brez zapore) oziroma čaka na udarec drugega (cak: globina, ki jo pusti).
  // Vrne zapis za kCollide (dec, cak; kCollide vpiše tch: 1 dotik, 2 dotik s čakanjem, in hit)
  function pred(lastni, tuji) {
    const t = zamiki.get(tuji) || 0, p = par(lastni, tuji);
    _p.x = tuji.x; _p.z = tuji.z; _p.h = tuji.h;
    if (t > 0) { tuji.x += tuji.vx * t; tuji.z += tuji.vz * t; tuji.h += (tuji.w || 0) * t; }
    if (p.z && zdajS.ura - p.t >= ZAPORA_S) p.z = 0;
    const odl = odloca(lastni, tuji);
    _s.dec = odl && !p.z; _s.cak = !odl && !p.z && (!p.c || zdajS.ura - p.c < CAKA_S) ? CAKA_M : 0; _s.tch = 0; _s.hit = null;
    return _s;
  }
  // po izračunu: prijateljev avto nazaj, kjer je bil; škatli ločeni (LOCI_S): zapora in čakanje mineta; udarec: zapora in delež drugega v vrsto »ven«
  function po(lastni, tuji, S) {
    tuji.x = _p.x; tuji.z = _p.z; tuji.h = _p.h;
    const p = par(lastni, tuji);
    if (!S.tch) { if (!p.d || zdajS.ura - p.d >= (zamiki.get(tuji) || 0) + LOCI_S) { p.z = 0; p.c = 0; p.d = 0; } return; }
    p.d = zdajS.ura || 1e-9;
    if (S.tch === 2 && !p.c) p.c = zdajS.ura || 1e-9;
    if (!S.hit) return;
    p.z = 1; p.t = zdajS.ura;
    const u = S.hit; u.k = ++zdajS.k; u.od = lastni.grid || 0; u.za = tuji.grid || 0; u.id = tuji.netOf ? tuji.netOf.id : null;
    zdajS.ven.push(u); if (zdajS.ven.length > VRSTA_N) zdajS.ven.shift();
  }
  // udarec za drugi avto (kCollide, telefon, ki odloča): sunek P (N s, v svetu) v točki r od njegove sredine »zdaj«, hitrost približevanja vn
  // (m/s), kMin (varovalo energije, kTurnR: najmanjši delež zasuka v vrtenje; 0 = brez)
  function udarec(S, Px, Pz, rx, rz, vn, kMin) { S.hit = { k: 0, od: 0, za: 0, id: null, Px, Pz, rx, rz, vn, kMin: kMin > 0 ? kMin : 0 }; }
  function velja(u) { return !!u && [u.k, u.od, u.za, u.Px, u.Pz, u.rx, u.rz, u.vn].every(Number.isFinite) && u.vn > 0 && u.k > 0; }
  // prejeti udarec (c11: iz sporočila) v vrsto »noter«; dvojnik ali starejši od zadnjega istega para se zavrže. Vrne, ali je sprejet
  function prejmi(dirka, u) {
    const s = stanje(dirka); if (!velja(u)) return false;
    const kl = u.od + ':' + u.za, z = s.zadnji.get(kl) || 0; if (u.k <= z) return false;
    s.zadnji.set(kl, u.k);
    s.noter.push({ k: u.k, od: u.od, za: u.za, id: u.id == null ? null : u.id, Px: u.Px, Pz: u.Pz, rx: u.rx, rz: u.rz, vn: u.vn, kMin: u.kMin > 0 ? +u.kMin : 0 });
    if (s.noter.length > VRSTA_N) s.noter.shift();
    return true;
  }
  // prejeti udarec je vzet (jedro, kNetTake): čakanja tega dotika je konec, do ločitve škatel oziroma ZAPORA_S
  function vzet(lastni, tuji) { const p = par(lastni, tuji); p.z = 1; p.t = zdajS.ura; }
  // oddani udarci dirke (c11 jih pošlje): vrne jih in vrsto izprazni
  function oddaj(dirka) { const s = stanje(dirka); return s.ven.splice(0, s.ven.length); }
  return { ZAPORA_S, LOCI_S, NAPREJ_S, VRSTA_N, CAKA_M, CAKA_S, korak, zamik, odloca, pred, po, udarec, vzet, prejmi, oddaj, velja };
})();
