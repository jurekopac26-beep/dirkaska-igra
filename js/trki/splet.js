/* Trki C (#1627, načrt 23. 12. 2026): trk dveh telefonov na spletu.
   Jedro (seja c10): kdo o dotiku odloča, zapora do ločitve, prijateljev avto za izračun premaknjen na »zdaj«, vrsti udarcev (oddani, prejeti).
   Sporočilo (seja c11): zapis udarca za splet, preverjanje in omejitev prejetih vrednosti, ponovitve do potrditve (poslji, sprejmi, potrjen,
   kopija). Pošilja in prejema js/game.js (netFrame, onNet 'hit' in 'hok'); tu ni ne omrežja ne ure: čas (ms skupne ure) poda klicatelj.
   Po pregledu c11 (PR #2167): staro stanje prijateljevega avta (netPlace ga ustavi) računa z zadnjo znano hitrostjo, zapora drži do
   potrditve udarca, hitrost približevanja iz sporočila je omejena z znano hitrostjo med avtoma.
   Po ponovnem pregledu c11: omejena je tudi vsota sunkov para v oknu ZAPORA_S (prej samo posamezen udarec: več udarcev z različnimi
   številkami naenkrat se je seštelo), hitrost prijateljevega avta iz njegovega stanja pa šteje največ do največje hitrosti tega avta.
   Po tretjem pregledu c11: meja prejetega udarca izhaja iz hitrosti približevanja v smeri njegovega sunka (prej iz velikosti razlike hitrosti,
   ki približevanja ne loči od oddaljevanja: prejeti udarci so mejo naslednjih dvigovali). Vzet udarec lastni avto pospeši v smeri sunka, zato
   mejo v tej smeri samo zniža. Skupna meja sunkov vseh nasprotnikov na avto v oknu; lega prijateljevega avta, ki ni število, udarec zavrne.
   Po četrtem pregledu c11: hitrost in vrtenje prijateljevega avta za mejo udarca prideta iz spremembe njegove lege in smeri med koraki dirke
   (prej iz poslanega stanja: stanje z lažno hitrostjo je mejo dvignilo do 452 km/h na udarec, znova in znova), največ do največje hitrosti
   njegovega avta. Meja ne raste več iz sunkov drugega nasprotnika (prej samo istega: dva v zmenku, eden naprej, drugi nazaj). Vsota sprememb
   hitrosti v oknu ZAPORA_S in v KNJIGA_S ima absolutno zgornjo mejo, izpeljano iz izmerjenih poštenih trkov pri 200 km/h (DV_K, V_CELNI).
   Po petem pregledu c11: prijateljev avto se premakne enkrat na sličico (netFrame), dirka pa naredi več korakov; dovoljeni premik lege zato
   raste s časom od zadnje spremembe lege (največ SKOK_S). Prej je bil pri 15 do 24 sličicah/s premik ene sličice »skok«, zgodovina lege se
   je vsako sličico začela znova in pošten hiter trk je bil potrjen, a ne vzet.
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
  // Sporočilo o udarcu (c11), vse ocene:
  // STAR_MS: udarec, starejši od toliko ms skupne ure (ali toliko iz prihodnosti: ura telefona narobe), se ne vzame več: avta sta že drugje.
  // PONOVI_MS: nepotrjen udarec se pošlje znova po toliko ms (nad potjo tja in nazaj pri zakasnitvi 150 ms), dokler ni star STAR_MS.
  // VN_MAX: največja hitrost približevanja (m/s; dva avta nasproti, vsak 360 km/h). P_NA_MV: sunek največ toliko krat masa lastnega avta
  // krat hitrost približevanja (trk dveh teles da največ (1 + e) m vn po normali, s trenjem do korena iz 2 več; nad tem je napaka ali goljufija).
  // ROB_M: točka udarca največ toliko metrov zunaj polovice diagonale lastnega avta (pogleda telefonov se razlikujeta za zamik krat hitrost).
  // DOSEG_M, DOSEG_S: prijateljev avto je ob prejemu največ toliko metrov več od dosega škatel in še toliko sekund vožnje obeh avtov stran.
  // K_MAX: največja zaporedna številka udarca (nad njo je sporočilo pokvarjeno; ena dirka jih da nekaj sto).
  // VN_REZ_K, VN_REZ: hitrost približevanja iz sporočila je največ toliko krat znana hitrost približevanja avtov v smeri sunka (največja v
  // zadnjih VN_OKNO_S sekundah, z vrtenjem obeh; priblizevanje) in še toliko m/s (rezerva: stanje prijateljevega avta je zaokroženo in za zamik
  // staro, avta medtem zavirata ali pospešujeta, do približno 10 m/s2 krat 0,2 s). Avta, ki se v smeri sunka oddaljujeta, rezervo porabita
  // (brez VN_REZ_K); ko je porabljena, udarca ni. VN_OKNO_S: nad STAR_MS, da okno zajame hitrost ob odločitvi tudi pri ponovljeni pošiljki.
  // VN_PREDAL_S: znana hitrost med avtoma se hrani po predalih te dolžine (vektor z največjo velikostjo v predalu in ura vzorca).
  const STAR_MS = 1000, PONOVI_MS = 300, VN_MAX = 200, P_NA_MV = 3, ROB_M = 1.5, DOSEG_M = 10, DOSEG_S = 0.5, K_MAX = 1e6, GRID_MAX = 99, VIDENI_N = 8;
  const VN_REZ_K = 1.25, VN_REZ = 2, VN_OKNO_S = 1.5, VN_PREDAL_S = 0.05, VN_PREDALOV = Math.round(VN_OKNO_S / VN_PREDAL_S);
  // Vsota udarcev in stanje pošiljatelja (ponovni pregled c11), vse ocene:
  // V_NAJ, V_NAJ_K: hitrost prijateljevega avta iz njegovega stanja šteje največ do največje hitrosti njegovega avta (omejevalnik vrtljajev v
  // najvišji prestavi) krat V_NAJ_K (klanec navzdol, zavetrje), nikoli nad V_NAJ (m/s; polovica VN_MAX). W_NAJ: njegovo vrtenje največ toliko rad/s.
  // SUNKI_N: največ toliko prejetih udarcev enega para v oknu ZAPORA_S (pošten odločevalec zaradi zapore pošlje enega, redko dva).
  // P_VSOTA: en udarec sme največ A = toliko krat skupna masa trka krat dovoljena hitrost (pošteni udarci: do 1,33 krat skupna masa krat
  // hitrost približevanja iz sporočila; z VN_REZ_K ostane pod 2, kolikor da popolnoma prožen trk); vsota sunkov para v oknu ZAPORA_S največ
  // dve taki meri (v dolgem stiku pošten odločevalec udari na 0,33 do 0,5 s, dva udarca padeta v isto okno). SKUPNO_K: vsota sunkov vseh
  // nasprotnikov na en avto v oknu ZAPORA_S je največ toliko krat največja A tega okna (izmerjeno pri poštenih: do 1,07).
  // KNJIGA_S: prejeti udarci avta se hranijo toliko sekund (hitrost in vrtenje, ki so ju dali, se pri meji naslednjih ne štejeta še toliko časa).
  const V_NAJ = VN_MAX / 2, V_NAJ_K = 1.15, W_NAJ = 10, SUNKI_N = 4, P_VSOTA = 1.5, SKUPNO_K = 1.5, KNJIGA_S = 6;
  // Hitrost iz lege in absolutna meja (četrti pregled c11), vse OCENA:
  // OSNOVE: hitrost prijateljevega avta je sprememba njegove lege na teh osnovah (s) nazaj od zadnjega koraka; za mejo šteje tista od treh, ki
  // da v smeri sunka najmanj (lega, ki skače sem in tja, na vseh treh hkrati ne kaže približevanja), vsaka največ vNaj. Osnova, ki je zvezna
  // zgodovina ne doseže (začetek, prekinitev, skok lege), ne šteje; če ne doseže nobene (manj kot 0,1 s zvezne lege), približevanja ni (avto za
  // mejo vozi kot lastni ali stoji, kar da manj): do takrat velja samo rezerva VN_REZ. Sicer bi lega, ki skoči pred lastni avto, ali udarec pred
  // prvim korakom štela kot nalet lastnega avta v stoječega. Posledica: pošten trk v prvih 0,1 s po skoku lege je okrnjen na rezervo (varna stran).
  // Vrtenje enako iz spremembe smeri (najmanjše od doseženih, do W_NAJ).
  // LEGE_N: toliko zadnjih korakov lege se hrani (0,4 s pri 120 korakih na sekundo je 48). SKOK_M: premik za toliko metrov čez
  // največjo hitrost je skok (netPlace po izpadu, ponarejena lega): zgodovina se začne znova. SKOK_S: največja hitrost šteje za čas od zadnje
  // spremembe lege (lega se spremeni enkrat na sličico, ne na korak dirke), največ toliko sekund (10 sličic/s; kaze: do 10,9 m): daljša
  // tišina ne odpre večjega skoka. OCENA; pri počasnejših sličicah se hiter trk spet okrni na rezervo (varna stran).
  // DV_K, V_CELNI: vsota sprememb hitrosti lastnega avta iz prejetih udarcev v oknu ZAPORA_S je največ DV_K krat delež mase nasprotnika
  // (njegova masa deljeno s skupno) krat hitrost približevanja, ta pa največ V_CELNI (m/s; čelni trk 200 proti 200 km/h) in največ vsota največjih
  // hitrosti obeh avtov. Izmerjeno pri poštenih trkih (tests/splet-sporocilo.test.js, čelno 200 proti 200 km/h in nalet 200 km/h v stoječega,
  // 11 parov avtov od 165 do 7000 kg, zakasnitev 0 do 150 ms): sprememba hitrosti prejemnika je 0,98 do 1,03 krat delež mase krat hitrost
  // približevanja (enaka avta 202 km/h, 7000 proti 165 kg 391 km/h, 7000 proti 1240 kg 341 km/h), poševni udarci v prejšnjih pregledih do 1,33.
  // DV_K 1,5 je nad tem z rezervo; trk z več kot 400 km/h približevanja je okrnjen na to mejo.
  // KNJIGA_K: v KNJIGA_S največ toliko takih meja (dva največja poštena trka v šestih sekundah).
  const OSNOVE = [0.1, 0.2, 0.4], LEGE_N = 128, SKOK_M = 2, SKOK_S = 0.1, DV_K = 1.5, V_CELNI = 2 * 200 / 3.6, KNJIGA_K = 2;
  const zamiki = new WeakMap();   // prijateljev avto -> koliko sekund v preteklosti je postavljen (netPlace: 0,1 s, veliko polje 0,2 s)
  const znane = new WeakMap();    // prijateljev avto -> { vx, vz, w, s }: zadnja znana hitrost in starost stanja (s), ko ga netPlace zaradi starega stanja ustavi (samo za izračun odločevalca v pred; za mejo prejetega udarca ne šteje)
  // prijateljev avto -> { t, x, z, h: zadnjih LEGE_N korakov (ura dirke, lega, odvita smer), n: število vpisanih, od: ura, od katere je zgodovina zvezna, tp: ura zadnje spremembe lege, kot: zadnja smer }
  const lege = new WeakMap();
  // prijateljev avto -> WeakMap(lastni avto -> { z: zapora, t: ura ob udarcu, c: ura ob začetku čakanja, d: ura zadnjega dotika,
  //   u: udarec, ki čaka na potrditev (poslji), o: ura potrditve ali izteka čakanja (0: ni je),
  //   h: znani hitrosti avtov po predalih [{ i: predal, t: ura vzorca, lx, lz: hitrost lastnega avta, tx, tz: hitrost prijateljevega iz lege na treh osnovah, r: dodatek vrtenja, v: velikost }] })
  const zapore = new WeakMap();
  // lastni avto -> prejeti udarci vseh nasprotnikov zadnjih KNJIGA_S [{ t: ura dirke ob sprejemu, p: zapis para, P: sunek, A: dovoljena vsota
  //   para ob sprejemu, C: absolutna meja okna za ta par (sunek), dx, dz: sprememba hitrosti lastnega avta, dw: največja sprememba njegovega vrtenja }]
  const knjige = new WeakMap();
  const pari = new WeakMap();     // oddani udarec -> zapis para (zapora čaka na njegovo potrditev)
  const dirke = new WeakMap();    // dirka -> { ura, k, ven, noter, zadnji }
  const prosto = { ura: 0, k: 0, ven: [], noter: [], zadnji: new Map(), caka: [] };   // (trk brez dirke: orodja, ki kličejo carCollide sama)
  let zdajS = prosto;   // (stanje dirke, ki je zadnja stopila: korak)
  const _p = { x: 0, z: 0, h: 0, vx: 0, vz: 0, w: 0, zn: false }, _s = { dec: false, cak: 0, tch: 0, hit: null }, _m = { lx: 0, lz: 0, tx: new Float64Array(3), tz: new Float64Array(3), n: 0, w: 0, r: 0, v: 0 };
  let _vM = 0;   // (meja hitrosti zadnjega udarca, ki ga je prebral beri; za sprejmi)

  function stanje(dirka) { if (!dirka) return prosto; let s = dirke.get(dirka); if (!s) { s = { ura: 0, k: 0, ven: [], noter: [], zadnji: new Map(), caka: [] }; dirke.set(dirka, s); } return s; }
  // začetek koraka dirke: ura zapor teče, trki tega koraka gredo v vrsto te dirke; vrne prejete udarce (jedro jih vzame in izprazni)
  function korak(dirka, dt) { const s = stanje(dirka); s.ura += dt; zdajS = s; return s.noter; }
  // koliko v preteklosti je postavljen prijateljev avto (s); nastavi, kdor ga postavlja (c11: netPlace). staro, starMs: zadnje prejeto stanje
  // (vx, vz, w) in njegova starost v ms, kadar je netPlace avto zaradi starega stanja ustavil (hitrost 0); sicer brez (znana je hitrost avta)
  function zamik(avto, s, staro, starMs) {
    if (s === undefined) return zamiki.get(avto) || 0;
    zamiki.set(avto, Number.isFinite(s) && s > 0 ? Math.min(s, NAPREJ_S) : 0);
    if (staro && [staro.vx, staro.vz, staro.w, starMs].every(Number.isFinite)) znane.set(avto, { vx: staro.vx, vz: staro.vz, w: staro.w, s: starMs / 1000 }); else znane.delete(avto);
    return avto;
  }
  // zadnja znana hitrost prijateljevega avta, če ga je netPlace ustavil in stanje ni starejše od STAR_MS (potem stoji tudi za trk); sicer null
  function znana(tuji) { const z = znane.get(tuji); return z && z.s * 1000 <= STAR_MS ? z : null; }
  // največja hitrost avta (m/s): omejevalnik vrtljajev v najvišji prestavi z rezervo V_NAJ_K, največ V_NAJ (tudi kadar se iz modela ne da izračunati)
  function vNaj(c) {
    const m = c && c.m, g = m && m.gears, v = g && g.length ? m.redline * Math.PI / 30 / (g[g.length - 1] * m.final) * m.rw * V_NAJ_K : NaN;
    return v > 0 && v < V_NAJ ? v : V_NAJ;
  }
  // lega prijateljevega avta ta korak dirke v zgodovino (pred: enkrat na korak, preden je avto premaknjen na »zdaj«). Lega, ki ni število,
  // prekinitev korakov ali skok (premik čez največjo hitrost krat čas od zadnje spremembe lege, ta največ SKOK_S, in SKOK_M): zgodovina se začne znova
  function vzorec(tuji, ura) {
    let L = lege.get(tuji); if (!L) lege.set(tuji, L = { t: new Float64Array(LEGE_N), x: new Float64Array(LEGE_N), z: new Float64Array(LEGE_N), h: new Float64Array(LEGE_N), n: 0, od: ura, tp: ura, kot: 0 });
    if (!Number.isFinite(tuji.x + tuji.z + tuji.h)) { L.n = 0; return; }
    let hc = 0;
    if (L.n) { const j = (L.n - 1) % LEGE_N, dt = ura - L.t[j];
      if (dt === 0) return;
      if (!(dt > 0)) { L.n = 0; L.od = ura; }
      else { const d = Math.hypot(tuji.x - L.x[j], tuji.z - L.z[j]);
        if (!(dt <= OSNOVE[0]) || !(d <= vNaj(tuji) * Math.min(ura - L.tp, SKOK_S) + SKOK_M)) L.od = ura;
        if (d > 0) L.tp = ura;
        let dh = (tuji.h - L.kot) % (2 * Math.PI); if (dh > Math.PI) dh -= 2 * Math.PI; else if (dh < -Math.PI) dh += 2 * Math.PI; hc = L.h[j] + dh; } }
    else L.od = ura;
    if (!L.n) L.tp = ura;
    const i = L.n % LEGE_N; L.t[i] = ura; L.x[i] = tuji.x; L.z[i] = tuji.z; L.h[i] = hc; L.kot = tuji.h; L.n++;
  }
  // hitrost (o.tx, o.tz: m/s na OSNOVAH; o.n: koliko osnov zvezna zgodovina doseže) in vrtenje (o.w: rad/s, najmanjše od doseženih)
  // prijateljevega avta iz zgodovine njegove lege; nobena osnova dosežena ali zadnji vzorec prestar: o.n 0 (približevanja ni). Vsaka hitrost največ vNaj, vrtenje največ W_NAJ
  function izLege(tuji, ura, o) {
    const L = lege.get(tuji); o.tx[0] = o.tx[1] = o.tx[2] = o.tz[0] = o.tz[1] = o.tz[2] = 0; o.n = 0; o.w = 0;
    if (!L || !L.n) return o;
    const z = (L.n - 1) % LEGE_N, t1 = L.t[z], m = Math.min(L.n, LEGE_N), vm = vNaj(tuji);
    if (!(ura - t1 >= 0 && ura - t1 <= OSNOVE[0])) return o;
    let j = 0, w = W_NAJ;
    for (let k = 1; k < m && j < 3; k++) { const i = (L.n - 1 - k) % LEGE_N, T = t1 - L.t[i];
      if (L.t[i] < L.od) break;
      if (T >= OSNOVE[j] - 1e-6) { let x = (L.x[z] - L.x[i]) / T, y = (L.z[z] - L.z[i]) / T; const v = Math.hypot(x, y), wj = Math.abs(L.h[z] - L.h[i]) / T;
        if (v > vm) { x *= vm / v; y *= vm / v; }
        o.tx[j] = x; o.tz[j] = y; if (wj < w) w = wj; j++; k--; } }   // (k--: isti vzorec lahko doseže tudi naslednjo osnovo, kadar so koraki dolgi)
    o.n = j; o.w = j ? w : 0;
    return o;
  }
  // znani hitrosti avtov zdaj, v o: lx, lz (m/s): hitrost lastnega avta; tx, tz: hitrost prijateljevega na treh osnovah (izLege); r (m/s): dodatek
  // vrtenja obeh na polovici diagonale (točka dotika je največ tam); v: največja velikost razlike hitrosti z dodatkom (za izbiro vzorca predala).
  // Hitrost in vrtenje prijateljevega avta prideta iz spremembe njegove lege in smeri med koraki dirke, ne iz hitrosti, ki jo pošilja njegov
  // telefon: stanje z nemogočo hitrostjo meje udarca ne dvigne, šteje samo, kolikor se avto v resnici premakne, in največ do vNaj in W_NAJ.
  // Vrtenje lastnega avta šteje brez tistega, kar so mu ga dali prejeti udarci zadnjih KNJIGA_S (odmaknjen sunek avto zavrti; to ni vrtenje,
  // s katerim bi se avta srečala)
  function medStanje(lastni, tuji, ura, o) {
    const rl = lastni.m ? Math.hypot(lastni.m.len, lastni.m.wid) * 0.5 : 0, rt = tuji.m ? Math.hypot(tuji.m.len, tuji.m.wid) * 0.5 : 0;
    let wl = Math.abs(lastni.w || 0); const k = knjige.get(lastni); if (k) for (const e of k) if (e.t < ura && ura - e.t < KNJIGA_S) wl -= e.dw;   // (e.t < ura: že vzeti)
    izLege(tuji, ura, o);
    o.lx = lastni.vx || 0; o.lz = lastni.vz || 0; o.r = (wl > 0 ? wl : 0) * rl + o.w * rt;
    o.v = 0; for (let j = 0; j < o.n; j++) o.v = Math.max(o.v, Math.hypot(o.lx - o.tx[j], o.lz - o.tz[j]));   // (brez dosežene osnove: razlike hitrosti ni)
    o.v += o.r;
    return o;
  }
  // znana hitrost približevanja avtov v smeri sunka na lastni avto (px, pz: enotska smer; m/s, pod 0: oddaljujeta se): največja prek stanja zdaj
  // in vzorcev zadnjih VN_OKNO_S (pred); v vsakem šteje tista dosežena osnova hitrosti prijateljevega avta, ki da najmanj (nobena: približevanja ni). Prejeti udarci (knjiga) je ne
  // smejo dvigniti, zato se vsakemu vzorcu odšteje, kar so mu prinesli:
  // a) udarci vseh nasprotnikov, ki jih vzorec še ne vsebuje (sprejeti ob uri vzorca ali pozneje: udarec se vzame na začetku naslednjega koraka
  //    dirke, vzorec nastane za tem), kolikor so v smeri sunka: vzet udarec lastni avto pospeši v smeri sunka, približevanje v tej smeri je manjše;
  // b) udarci vseh nasprotnikov, ki jih vzorec že vsebuje, kolikor so smeri sunka nasprotni: hitrost, ki jo je avtu dal prejšnji udarec, ni
  //    hitrost, s katero bi se avta srečala (izmenični udarci naprej in nazaj, tudi dveh nasprotnikov v zmenku, bi sicer drug drugemu dvigovali
  //    mejo; prej samo udarci istega nasprotnika). To odštevanje približevanja ne spravi pod 0: pošten drugi dotik po odboju ostane pri rezervi
  //    VN_REZ in dodatku vrtenja. Posledica: v verižnem trku treh avtov je udarec tretjega okrnjen za sunek drugega (varna stran)
  function priblizevanje(lastni, tuji, p, ura, px, pz) {
    const k = knjige.get(lastni), en = (s, t) => { let a = 0, b = 0;
      if (k) for (const e of k) if (e.t <= ura) { const q = e.dx * px + e.dz * pz; if (e.t >= t) { if (q > 0) a += q; } else if (q < 0) b -= q; }
      const lp = s.lx * px + s.lz * pz; let y = Math.min(0, lp);   // (nobena osnova dosežena: prijateljev avto vozi kot lastni ali stoji, kar da manj)
      if (s.n) { y = s.tx[0] * px + s.tz[0] * pz; for (let j = 1; j < s.n; j++) y = Math.min(y, s.tx[j] * px + s.tz[j] * pz); }   // (osnova, ki je zgodovina ne doseže, ne šteje)
      const l = y - lp - a;
      return (l > 0 ? Math.max(0, l - b) : l) + s.r; };
    medStanje(lastni, tuji, ura, _m);
    let c = en(_m, ura); if (!Number.isFinite(c)) c = -Infinity;
    if (p.h) for (const s of p.h) if (s && ura >= s.t && ura - s.t < VN_OKNO_S) { const cs = en(s, s.t); if (cs > c) c = cs; }
    return c > -Infinity ? c : 0;
  }
  // odloča telefon, čigar avto ima nižjo startno številko
  function odloca(lastni, tuji) { return (lastni.grid || 0) < (tuji.grid || 0); }
  function par(lastni, tuji) { let m = zapore.get(tuji); if (!m) { m = new WeakMap(); zapore.set(tuji, m); } let p = m.get(lastni); if (!p) { p = { z: 0, t: 0, c: 0, d: 0, u: null, o: 0, h: null }; m.set(lastni, p); } return p; }
  // zapora drži, dokler udarec čaka na potrditev drugega telefona (največ STAR_MS, poslji) in po potrditvi še zamik prijateljevega avta in
  // LOCI_S (toliko traja, da njegovo stanje z novo hitrostjo pride in se pokaže). Prej je zapora potekla po ZAPORA_S, pri zakasnitvi 300 ms
  // pred odgovorom, in odločevalec je s staro hitrostjo prijateljevega avta udaril znova (pregled c11). Udarec, ki ga nihče ne pošlje
  // (oddaj: testi jedra, orodja), ne čaka: velja ZAPORA_S kot prej
  function drzi(p, tuji, ura) { return !!p.u || (p.o > 0 && ura - p.o < (zamiki.get(tuji) || 0) + LOCI_S); }
  function potrdi(s, u) { const p = pari.get(u); if (p && p.u === u) { p.u = null; p.o = s.ura || 1e-9; } }
  // pred izračunom: prijateljev avto na »zdaj« (po svoji hitrosti in vrtenju za svoj zamik; samo za izračun, riše se, kjer ga postavi netPlace),
  // in ali ta telefon ta korak odloča (nižja številka in brez zapore) oziroma čaka na udarec drugega (cak: globina, ki jo pusti).
  // Vrne zapis za kCollide (dec, cak; kCollide vpiše tch: 1 dotik, 2 dotik s čakanjem, in hit)
  function pred(lastni, tuji) {
    const t = zamiki.get(tuji) || 0, p = par(lastni, tuji), zn = znana(tuji), ura = zdajS.ura;
    vzorec(tuji, ura);
    _p.x = tuji.x; _p.z = tuji.z; _p.h = tuji.h; _p.zn = !!zn;
    if (zn) { _p.vx = tuji.vx; _p.vz = tuji.vz; _p.w = tuji.w; tuji.vx = zn.vx; tuji.vz = zn.vz; tuji.w = zn.w; }   // (staro stanje: za izračun vozi z zadnjo znano hitrostjo, ne stoji; po: nazaj)
    if (t > 0) { tuji.x += tuji.vx * t; tuji.z += tuji.vz * t; tuji.h += (tuji.w || 0) * t; }
    { const i = Math.floor(ura / VN_PREDAL_S), o = medStanje(lastni, tuji, ura, _m), v = o.v;   // (znani hitrosti avtov za mejo v beri: vzorec na predal časa)
      if (Number.isFinite(v)) { if (!p.h) p.h = new Array(VN_PREDALOV).fill(null);
        let b = p.h[i % VN_PREDALOV]; if (!b) b = p.h[i % VN_PREDALOV] = { i: -1, t: 0, lx: 0, lz: 0, tx: new Float64Array(3), tz: new Float64Array(3), n: 0, r: 0, v: 0 };
        if (b.i !== i || v > b.v) { b.i = i; b.t = ura; b.lx = o.lx; b.lz = o.lz; b.tx.set(o.tx); b.tz.set(o.tz); b.n = o.n; b.r = o.r; b.v = v; } } }
    if (p.z && ura - p.t >= ZAPORA_S && !drzi(p, tuji, ura)) p.z = 0;
    const odl = odloca(lastni, tuji);
    _s.dec = odl && !p.z; _s.cak = !odl && !p.z && (!p.c || zdajS.ura - p.c < CAKA_S) ? CAKA_M : 0; _s.tch = 0; _s.hit = null;
    return _s;
  }
  // po izračunu: prijateljev avto nazaj, kjer je bil; škatli ločeni (LOCI_S): zapora in čakanje mineta; udarec: zapora in delež drugega v vrsto »ven«
  function po(lastni, tuji, S) {
    tuji.x = _p.x; tuji.z = _p.z; tuji.h = _p.h;
    if (_p.zn) { tuji.vx = _p.vx; tuji.vz = _p.vz; tuji.w = _p.w; _p.zn = false; }
    const p = par(lastni, tuji);
    if (!S.tch) { if (!p.d || zdajS.ura - p.d >= (zamiki.get(tuji) || 0) + LOCI_S) { if (!drzi(p, tuji, zdajS.ura)) p.z = 0; p.c = 0; p.d = 0; } return; }
    p.d = zdajS.ura || 1e-9;
    if (S.tch === 2 && !p.c) p.c = zdajS.ura || 1e-9;
    if (!S.hit) return;
    p.z = 1; p.t = zdajS.ura; p.u = null; p.o = 0;
    const u = S.hit; u.k = ++zdajS.k; u.od = lastni.grid || 0; u.za = tuji.grid || 0; u.id = tuji.netOf ? tuji.netOf.id : null; pari.set(u, p);
    zdajS.ven.push(u); if (zdajS.ven.length > VRSTA_N) zdajS.ven.shift();
  }
  // udarec za drugi avto (kCollide, telefon, ki odloča): sunek P (N s, v svetu) v točki r od njegove sredine »zdaj«, hitrost približevanja vn
  // (m/s), kMin (varovalo energije, kTurnR: najmanjši delež zasuka v vrtenje; 0 = brez)
  function udarec(S, Px, Pz, rx, rz, vn, kMin) { S.hit = { k: 0, od: 0, za: 0, id: null, Px, Pz, rx, rz, vn, kMin: kMin > 0 ? kMin : 0 }; }
  function velja(u) { return !!u && [u.k, u.od, u.za, u.Px, u.Pz, u.rx, u.rz, u.vn].every(Number.isFinite) && u.vn > 0 && u.k > 0; }
  // prejeti udarec (c11: iz sporočila) v vrsto »noter«; dvojnik se zavrže: par si zapomni zadnjih VIDENI_N številk udarcev (ponovljena pošiljka
  // starejšega udarca lahko pride za novejšim in se še vzame, enkrat), starejši od vseh zapomnjenih se zavrže. Vrne, ali je sprejet
  function prejmi(dirka, u) {
    const s = stanje(dirka); if (!velja(u)) return false;
    const kl = u.od + ':' + u.za; let z = s.zadnji.get(kl); if (!z) s.zadnji.set(kl, z = []);
    if (z.includes(u.k) || (z.length >= VIDENI_N && u.k < Math.min(...z))) return false;
    z.push(u.k); if (z.length > VIDENI_N) z.splice(z.indexOf(Math.min(...z)), 1);
    s.noter.push({ k: u.k, od: u.od, za: u.za, id: u.id == null ? null : u.id, Px: u.Px, Pz: u.Pz, rx: u.rx, rz: u.rz, vn: u.vn, kMin: u.kMin > 0 ? +u.kMin : 0 });
    if (s.noter.length > VRSTA_N) s.noter.shift();
    return true;
  }
  // prejeti udarec je vzet (jedro, kNetTake): čakanja tega dotika je konec, do ločitve škatel oziroma ZAPORA_S
  function vzet(lastni, tuji) { const p = par(lastni, tuji); p.z = 1; p.t = zdajS.ura; }
  // oddani udarci dirke (c11 jih pošlje): vrne jih in vrsto izprazni
  function oddaj(dirka) { const s = stanje(dirka); return s.ven.splice(0, s.ven.length); }

  // ---- sporočilo o udarcu (c11) ----
  const cel = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  // udarec kot spletno sporočilo: komu (to: igralec, čigar avto ga vzame), ključ (k, od, za), sunek, točka, hitrost, varovalo, čas odločitve
  function zapis(u, at) { return { t: 'hit', to: u.id, k: u.k, od: u.od, za: u.za, px: u.Px, pz: u.Pz, rx: u.rx, rz: u.rz, vn: u.vn, km: u.kMin > 0 ? u.kMin : 0, at: Math.round(at) }; }
  // oddani udarci dirke kot sporočila za ta trenutek (zdaj: ms skupne ure): novi iz vrste »ven« in nepotrjeni, ki jim je potekel PONOVI_MS;
  // udarec čaka na potrditev (potrjen) največ STAR_MS, potem odpade (prejemnik ga tako star ne bi več vzel)
  function poslji(dirka, zdaj) {
    const s = stanje(dirka), out = [];
    for (const u of s.ven.splice(0, s.ven.length)) if (u.id != null) { s.caka.push({ u, at: zdaj, t: -Infinity }); const p = pari.get(u); if (p && p.z && !p.u && !p.o) p.u = u; }   // (zapora para čaka na potrditev: drzi)
    if (!s.caka.length) return out;
    const prej = s.caka;
    s.caka = prej.filter(c => zdaj - c.at <= STAR_MS && zdaj >= c.at); if (s.caka.length > VRSTA_N) s.caka.splice(0, s.caka.length - VRSTA_N);
    if (s.caka.length < prej.length) for (const c of prej) if (!s.caka.includes(c)) potrdi(s, c.u);   // (čakanja je konec brez potrditve: zapora mine kot po potrditvi)
    for (const c of s.caka) if (zdaj - c.t >= PONOVI_MS) { c.t = zdaj; out.push(zapis(c.u, c.at)); }
    return out;
  }
  // potrditev (sporočilo 'hok' igralca id): udarec s tem ključem ne čaka več. Vrne, ali je kaj čakalo
  function potrjen(dirka, m, id) {
    const s = stanje(dirka), n = s.caka.length; if (!m || !n) return false;
    const je = (c) => c.u.k === m.k && c.u.od === m.od && c.u.za === m.za && (id == null || c.u.id === id);
    for (const c of s.caka) if (je(c)) potrdi(s, c.u);
    s.caka = s.caka.filter(c => !je(c));
    return s.caka.length < n;
  }
  // prejeto sporočilo 'hit' ali 'hok', kot ga gostitelj poda naprej: samo znana polja, samo števila; pokvarjeno: null
  function kopija(m) {
    if (!m || (m.t !== 'hit' && m.t !== 'hok') || !cel(m.k, K_MAX) || m.k < 1 || !cel(m.od, GRID_MAX) || !cel(m.za, GRID_MAX) || !(m.od < m.za)) return null;   // (odloča nižja številka: od < za)
    if (m.t === 'hok') return { t: 'hok', k: m.k, od: m.od, za: m.za };
    if (![m.px, m.pz, m.rx, m.rz, m.vn, m.at].every(Number.isFinite) || !(m.vn > 0)) return null;
    return { t: 'hit', k: m.k, od: m.od, za: m.za, px: m.px, pz: m.pz, rx: m.rx, rz: m.rz, vn: m.vn, km: Number.isFinite(m.km) ? m.km : 0, at: m.at };
  }
  // prejeto sporočilo 'hit' -> udarec za vrsto »noter«, vrednosti preverjene in omejene; lastni: avto tega telefona, tuji: avto pošiljatelja
  // (kdo je pošiljatelj, ve povezava, ne sporočilo). Vrne null, če se sporočilo ne da brati ali ni za ta par; { star: true }, če je prestaro,
  // če prijateljev avto ni v dosegu (tudi lega, ki ni število) ali če se avta v smeri sunka oddaljujeta hitreje od rezerve.
  // Hitrost približevanja vn iz sporočila je omejena z znano hitrostjo približevanja v smeri sunka (priblizevanje; VN_REZ_K, VN_REZ), z njo pa
  // tudi sunek tega udarca (P_NA_MV). To je meja enega udarca; vsoto udarcev omeji sprejmi. Znana hitrost je tako dobra kot stanje, ki ga
  // pošilja drugi telefon: lažno stanje jo dvigne največ do največje hitrosti njegovega avta (medStanje), do tja pa se od resnične vožnje
  // ne loči (pregled c11). ura: ura dirke (brez: dirka, ki je zadnja stopila)
  function beri(m, zdaj, lastni, tuji, ura) {
    if (ura === undefined) ura = zdajS.ura;
    const c = kopija(m); if (!c || c.t !== 'hit' || !lastni || !tuji || !lastni.m || !tuji.m) return null;
    if (c.od !== (tuji.grid || 0) || c.za !== (lastni.grid || 0) || !(c.od < c.za)) return null;   // (odloča nižja številka: udarec pride samo od nje)
    const st = zdaj - c.at; if (!(Math.abs(st) <= STAR_MS)) return { star: true };
    const zn = znana(tuji) || tuji, v = (a) => Math.hypot(a.vx || 0, a.vz || 0), doseg = (Math.hypot(lastni.m.len, lastni.m.wid) + Math.hypot(tuji.m.len, tuji.m.wid)) * 0.5;
    if (!(Math.hypot(tuji.x - lastni.x, tuji.z - lastni.z) <= doseg + DOSEG_M + (v(lastni) + Math.min(v(zn), vNaj(tuji))) * (Math.max(0, st) / 1000 + (zamiki.get(tuji) || 0) + DOSEG_S))) return { star: true };   // (tudi lega NaN)
    const P = Math.hypot(c.px, c.pz), r = Math.hypot(c.rx, c.rz); if (![P, r].every(Number.isFinite)) return null;   // (števila tako velika, da se ne dajo meriti)
    if (!(P > 0)) return { star: true };   // (sunek brez smeri: nič ne premakne)
    const cp = priblizevanje(lastni, tuji, par(lastni, tuji), ura, c.px / P, c.pz / P), vM = Math.min(VN_MAX, (cp > 0 ? VN_REZ_K * cp : cp) + VN_REZ);
    if (!(vM > 0)) return { star: true };
    const vn = Math.min(c.vn, vM), masa = lastni.m.mass + (lastni.fuelKg || 0), pMax = P_NA_MV * masa * vn, rMax = Math.hypot(lastni.m.len, lastni.m.wid) * 0.5 + ROB_M;
    const fp = P > pMax ? pMax / P : 1, fr = r > rMax ? rMax / r : 1;
    if (![fp, fr].every(Number.isFinite)) return null;
    _vM = vM;
    return { k: c.k, od: c.od, za: c.za, id: null, Px: c.px * fp, Pz: c.pz * fp, rx: c.rx * fr, rz: c.rz * fr, vn, kMin: c.km > 0 ? Math.min(1, c.km) : 0 };
  }
  // prejeto sporočilo 'hit' v vrsto »noter«. Vrne 0: ni za brati (brez potrditve), 1: sprejeto, 2: dvojnik, prestaro, v smeri oddaljevanja
  // ali nad mejo okna (potrdi se, da ga pošiljatelj ne ponavlja, vzame se ne).
  // En udarec sme največ A = P_VSOTA krat skupna masa trka (ml mt / (ml + mt): več dva avta drug drugemu ne moreta dati) krat hitrost, ki jo
  // dovoli znana hitrost približevanja v smeri tega sunka (beri). Vsota sunkov para v oknu ZAPORA_S (ure dirke) je največ A in največja A
  // prejšnjih udarcev para v oknu (dva udarca dolgega stika). Vsota sunkov vseh nasprotnikov na avto v istem oknu je največ SKUPNO_K krat
  // največja A tega okna. Udarec čez mejo se zmanjša na ostanek; ko ostanka ni ali je udarcev para v
  // oknu že SUNKI_N, se ne vzame. Vsak sprejeti udarec gre v knjigo avta: približevanje v smeri sunka je po njem manjše (priblizevanje),
  // zato niz udarcev meje ne dviguje, kakor koli dolg je in kar koli pravi stanje pošiljatelja (tretji pregled c11). Pošten odločevalec
  // udari enkrat na dotik (zapora), zato ga meje ne dosežejo
  function sprejmi(dirka, m, zdaj, lastni, tuji) {
    const s = stanje(dirka), ura = s.ura, u = beri(m, zdaj, lastni, tuji, ura); if (!u) return 0;
    if (u.star) return 2;
    const p = par(lastni, tuji), P = Math.hypot(u.Px, u.Pz), masa = lastni.m.mass + (lastni.fuelKg || 0), mt = tuji.m.mass + (tuji.fuelKg || 0), A = P_VSOTA * masa * mt / (masa + mt) * _vM;
    const C = DV_K * masa * mt / (masa + mt) * Math.min(V_CELNI, vNaj(lastni) + vNaj(tuji));   // (absolutna meja okna za ta par, kot sunek)
    let k = knjige.get(lastni); if (!k) knjige.set(lastni, k = []);
    for (let i = k.length - 1; i >= 0; i--) if (!(ura >= k[i].t && ura - k[i].t < KNJIGA_S)) k.splice(i, 1);
    let vp = 0, n = 0, vs = 0, An = A, Ap = 0, Cn = C, v6 = 0, C6 = C;
    for (const e of k) { v6 += e.P; if (e.C > C6) C6 = e.C; if (ura - e.t < ZAPORA_S) { vs += e.P; if (e.A > An) An = e.A; if (e.C > Cn) Cn = e.C; if (e.p === p) { vp += e.P; n++; if (e.A > Ap) Ap = e.A; } } }
    const ost = Math.min(A + Ap - vp, SKUPNO_K * An - vs, Cn - vs, KNJIGA_K * C6 - v6);
    if (!(ost > 0) || n >= SUNKI_N) return 2;
    const f = P > ost ? ost / P : 1; u.Px *= f; u.Pz *= f;
    if (!prejmi(dirka, u)) return 2;
    const I = lastni.I * masa / lastni.m.mass, dw = Math.abs(u.rx * u.Pz - u.rz * u.Px) / I;   // (kot jedro, kNetTake in kTake: največ toliko se avto zavrti)
    k.push({ t: ura, p, P: P * f, A, C, dx: u.Px / masa, dz: u.Pz / masa, dw: Number.isFinite(dw) ? dw : Infinity });
    return 1;
  }
  return { ZAPORA_S, LOCI_S, NAPREJ_S, VRSTA_N, CAKA_M, CAKA_S, STAR_MS, PONOVI_MS, VN_MAX, VN_REZ_K, VN_REZ, P_NA_MV, ROB_M, DOSEG_M, V_NAJ, V_NAJ_K, W_NAJ, SUNKI_N, P_VSOTA, SKUPNO_K, KNJIGA_S, KNJIGA_K, DV_K, V_CELNI, OSNOVE, SKOK_M, SKOK_S, vNaj, korak, zamik, odloca, pred, po, udarec, vzet, prejmi, oddaj, velja,
    zapis, poslji, potrjen, kopija, beri, sprejmi };
})();
