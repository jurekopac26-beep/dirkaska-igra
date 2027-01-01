/* Trki C4 (#1627, načrt 23. 12. 2026): trenje pri trajnem dotiku ograje (klicno mesto touch v wallCollide, veja naslona). Naložena je
   pred js/core.js (index.html), zato jo jedro vidi v brskalniku in v Node testih (tests/lib/core.js prebere vse skripte strani do
   vključno js/core.js); stran brez te datoteke dobi naslon kot prej (jedro: OGDRS, varovalka typeof). Velja samo v načinu trkov
   »Realistična« (Core krOn) in samo za naslon na ograjo (počasen dotik, pod KC.wall.v0 pravokotno nanjo); udarec (Core wallR,
   js/trki/snovi.js), drugi načini trkov in vožnja brez dotika ostanejo do zadnje števke enaki (tests/brez-dotika.test.js,
   tools/trki/brez-dotika.mjs --proti <ref>, tests/drsenje.test.js; meritve: tools/trki/drsenje.js).

   Kako: naslon je sunek J pravokotno na ograjo (kolikor avto v tem koraku pritiska nanjo) in sunek vzdolž nje, največ mu·J (Coulomb):
   zaviranje je torej mu × pritisk, brez pritiska ga ni. Jedro je imelo za vse ograje mu 0,25 (CSK.wallMu). Tu je mu po snovi in raste
   s trajanjem dotika: ob prvem dotiku je tak kot prej (mu0, brez skoka hitrosti), po T_POLNO sekundah neprekinjenega drsenja doseže
   vrednost snovi. Stanje (c.ogrT: sekunde dotika) je v konstruktorju avta 0 in teče samo ob naslonu v Realistični. Dotik, ki
   za korak ali dva popusti (avto ob ograji poskakuje, odstopanje 27), šteje kot isti: stanje se prazni s hitrostjo T_POLNO / T_PUSTI.
   Sunek vzdolž ograje hitrosti dotikališča nikoli ne obrne (jedro: Jt = −vtan / …, nato meja ±mu·J), zato se avto od ograje odlepi
   takoj, ko pritiska ni več. Čas teče v sekundah (dt koraka avta; oddaljenemu tekmecu v velikem polju čas, ki ga njegov korak pokrije),
   zato je pri 60 in 120 korakih na sekundo enako.

   Speljevanje (pregled #2171): avto, ki stoji z nosom pod kotom v ograji, pritiska nanjo s stransko silo gum; trenje snovi krat ta
   pritisk je bilo večje od pogona, zato je avto s polnim plinom skoraj obstal (20°, iz mirovanja, 10 s: brez modula 218 m, jeklo 90 m,
   beton 11 m, gume 3 m). Zato trenje raste še s hitrostjo drsenja dotikališča vzdolž ograje: pod V_NIC m/s je tako kot v jedru (mu0),
   od V_POLNO m/s naprej polno po snovi, vmes gladka stopnica (zvezno, brez skoka). Avto iz mirovanja zato odpelje skoraj tako kot brez
   modula (isti primer: 217, 216 in 215 m), pri hitrosti pa ograja zavira kot prej (ravnina pri 60 in 150 km/h ter ovinki R 30–100 m
   so do prikazane decimalke enaki). Meji sta OCENA (izbrani z meritvijo: tools/trki/drsenje.js --del speljevanje; nižji par 2/6 m/s
   speljevanje še opazno zavre, višji 8/16 m/s že spremeni drsenje pri 60 km/h). Ostane: avto, ki s 15–60 km/h
   zapelje pod 30° v gume, se kljub polnemu plinu močno upočasni, v obeh fizikah, in nato spelje (pot po 4 s, C3 brez tega modula -> z
   njim: klasična 15 km/h 40,0 -> 1,9 m, nova 30 km/h 67,3 -> 2,7 m, nova 60 km/h 112,4 -> 21,9 m; po 10 s 121–210 km/h; pregled #2171).

   Poskakovanje (odstopanje 27): avto, ki že drsi ob ograji, se nanjo nasloni tudi pri do K_PRAG-krat hitrejšem pritisku (prag
   KC.wall.v0 × prag(c)); prej je vsak tak sunek veljal za nov udarec z odbojem, ki je avto od ograje odbil in trenje preskočil.
   Ob prvem dotiku je prag tak kot prej.

   Zasuk ob jeklu (Trki M4, odstopanje 4): vogal, ki se nasloni na ograjo, je avtu dal samo CSK.wallYaw (0,3) zasuka, ki mu ga da
   ročica. Avto, ki je v klasični fiziki s 15–30° pri 100 km/h udaril v jekleno ograjo, je zato ob njej ostal: gume so ustavile še to
   malo vrtenja. Trak in stebrički avto v resnici poravnajo in spustijo (izhodni kot 5–20°, dotik 0,3–0,6 s: OCENA), zato ob jeklu
   (in lesu) velja ves zasuk: v prvem dotiku in pri speljevanju (nos v ograji), v ustaljenem drsenju pri hitrosti pa spet delež jedra,
   da ograja drseči avto zavira tako kot prej. Beton, gume in bale: kot prej (ob betonu bi avto s 7° nato obstal ob njem, gume bi
   manj zavirale). V oknu po udarcu (spodaj) velja ves zasuk ob vsaki snovi in v obeh fizikah.

   Plazenje (K1862, 31. 12. 2026): avto, ki z nosom 20–30° v betonu ali gumah (v novi fiziki ob vsaki ograji) skoraj stoji, s polnim
   plinom in ravnim volanom ni speljal ali je speljal šele po 7 s: 0,3 zasuka nosu ni obrnilo, zato se je videl zataknjen v ograjo. Sila
   ograje nos od nje obrne, dokler kot ni strm (do okoli 50° pri trenju plazenja 0,25). Zato po T_POLNO s dotika, ko dotikališče drsi
   pod V_NIC m/s, velja ves zasuk (PL.zas) ob vsaki snovi in v obeh fizikah, do V_POLNO zvezno manj. Prvi dotik, udarec in drsenje pri
   hitrosti so do zadnje števke taki kot prej; pri 60–90° avto še vedno obstane, voznik zapelje vzvratno (samodejnega sproščanja ni).

   Odhod po udarcu (nadgradnja trkov 25. 12. 2026): avto, ki je brez volana s 5–30° zadel ograjo, je ob njej ostal (klasična fizika pri
   60 km/h ob vsaki snovi in kotu, nova skoraj vedno) ali jo je zapustil komaj 1–2° od nje (jeklo pri 100 km/h). Izpis po korakih:
   udarec nosu da avtu zasuk in hitrost od ograje, vožnja pa oboje v 60–150 ms izniči. Klasična: krmilni zakon zasuka ustavlja vrtenje
   s ~310 °/s2 ne glede na zdrs gum, zato se nos ustavi še pod kotom v ograji in udarca repa ni; bočno hitrost pobere trenje zdrsa. Nova:
   skok smeri ob udarcu šteje za ovinek, zato nos zaniha 5° nazaj v ograjo in jo zadene še enkrat, nato gume avto zavijejo vanjo.
   Zato prvi pravi udarec (ali naslon, hitrejši od vz) odpre okno T sekund, v katerem avto namesto krmilnih zakonov vozita dve osi gum
   (gume: bočna sila po zdrsu osi, nasičena pri A), prednja s kolesi, kot jih ima volan. Rep v oknu udari ob ograjo že pri počasnem
   dotiku (rep, prag), z ročico rk, ker je avto takrat skoraj vzporeden in sunek prevzame ves bok; nosu nikoli ne zasuka nazaj v ograjo.
   Ko je nos o0 do o1 stopinj stran od vzporednice, ko se vrti v ograjo (gume, volan vanjo) ali ko okno poteče, vozijo spet običajni
   zakoni (zvezen prehod). Okno se znova odpre šele, ko je avto G sekund prost ograje, zato je drsenje ob njej tako kot prej. Naključja
   ni, avto brez dotika ograje okna nima.
   Počasen dotik okna ne odpre: pod vp m/s velja vse tako kot brez njega, do vk njegova moč zvezno naraste (tek jo med oknom samo še
   manjša). Tam avto obrača geometrija koles, bočne sile je dovolj (izmerjeno v igri: poln volan da krog 4–6 m, bočni pospešek A doseže
   šele pri 6–9 m/s). Brez te meje se je avto, ki se je ograje dotaknil s 5–15 km/h, z volanom stran in plinom obračal pol počasneje.
   Zgled (docs/trki-realizem.md: beton 20–25° pri 100 km/h izhod 3–10°, jeklo 5–20°, pri 5–10° 0–3°; dva sunka, udarec repa 0,15–0,3 s za
   udarcem nosu). Vrednosti so OCENA, izbrane z meritvijo ob dveh snoveh, 5–90° in 60–200 km/h v obeh fizikah, po fizikalnem razlogu:
   s0 (dirkaška guma ~20 na radian), st (statična rezerva 5–10 % medosja), vm (gumi naraste bočna sila s potjo 0,5–0,8 m, ne takoj),
   eR in eTk (počasni sunki so bolj prožni od hitrih). Ostane: jeklo 30° pri 60 km/h, kjer nos ob mehkem traku ostane v ograji.

   Številke (docs/trki-realizem.md, odstopanja 13, 27 in 43: trenje avta ob betonu 0,15–0,4, karoserije ob jeklu 0,2–0,4; številke v
   dokumentu so navedene iz spomina, zato je vse spodaj OCENA; tako je potrdil uporabnik, kartica trki-c-drsenje, možnost 1:
   ograja občutno zavira, beton bolj kot jeklo):
   - jeklo 0,45: gladek trak, tik nad razponom dokumenta (OCENA)
   - beton ali kamen 0,60: hrapav, nad razponom dokumenta (OCENA: uglašeno na merilo odstopanja 13, po ograji skozi ovinek R 60 m
     ne hitreje kot po cesti; meritve: tools/trki/drsenje.js)
   - gume 0,80 (OCENA: guma ob lak in gumo; podatka o drsenju ob stenah iz gum v virih ni)
   - bale kot gume, les kot jeklo (OGRAJE_DATA.kot, kot js/trki/snovi.js): OCENA (virov ni); tako je potrdil uporabnik
     23. 12. 2026 (kartica trki-c-bale, #1627).
   Odprto (izmerjeno, tools/trki/drsenje.js): skozi R 30 m je vožnja po ograji še vedno hitrejša kot po cesti (jeklo 7 %, beton 10 %,
   gume 2 %), ker tam večino pritiska prevzamejo udarci (Core wallR, C2), ne naslon; skozi R 60 m je hitrejša samo še ob jeklu (4 %). */
var TRKI_DRSENJE = (function () {
  var KOT = [0, 1, 2, 2, 0];   // (kot katera snov drsi: bale kot gume, les kot jeklo; velja OGRAJE_DATA.kot, če je naložen)
  // VSE vrednosti trenja po snoveh so tu (vse OCENA, glej zgoraj)
  var TABELA = {
    0: { ime: 'jeklo', mu: 0.45, zas: 1 },   // (zas: delež zasuka ob prvem dotiku in pri speljevanju, glej »Zasuk ob jeklu«; brez njega delež jedra)
    1: { ime: 'beton', mu: 0.60 },
    2: { ime: 'gume', mu: 0.80 }
  };
  var T_POLNO = 0.25;   // s neprekinjenega dotika do polnega trenja snovi (OCENA)
  var T_PUSTI = 0.10;   // s brez dotika, po katerih je stanje spet prazno (OCENA: poskakovanje ob ograji traja nekaj korakov)
  var K_PRAG = 2;       // (OCENA) avto, ki že drsi ob ograji, se nanjo nasloni tudi pri do K_PRAG-krat hitrejšem pritisku (namesto novega udarca z odbojem)
  var DT0 = 1 / 120;    // (korak, kadar ga klicatelj ne poda: korak igre)
  // Speljevanje (pregled #2171): pod V_NIC m/s drsenja dotikališča vzdolž ograje je trenje tako kot v jedru (mu0), od V_POLNO naprej
  // polno po snovi, vmes zvezno (gladka stopnica, brez skoka). Vrednosti snovi v TABELI ostanejo edine; tu sta samo meji prehoda (OCENA).
  var V_NIC = 4, V_POLNO = 12;
  function vrsta(sn) {
    var K = typeof OGRAJE_DATA !== 'undefined' && OGRAJE_DATA && OGRAJE_DATA.kot ? OGRAJE_DATA.kot : KOT, k = K[sn];
    return k === 0 || k === 2 ? k : 1;   // (beton, kamen in vse neznano: beton)
  }
  // -> delež trajanja dotika, 0 (prvi dotik) do 1 (polno trenje snovi)
  function delez(c) { var t = c.ogrT; return t > 0 ? (t >= T_POLNO ? 1 : t / T_POLNO) : 0; }
  // -> največji delež sunka vzdolž ograje za ta dotik: mu0 (jedro, kot prej) ob prvem dotiku, do vrednosti snovi sn po T_POLNO s drsenja
  // v: hitrost dotikališča vzdolž ograje (m/s, predznak ni pomemben); brez nje (klic brez hitrosti): polno, kot pri veliki hitrosti
  function hitrost(v) { var a = v < 0 ? -v : v, u; if (!(a > V_NIC)) return 0; if (a >= V_POLNO) return 1; u = (a - V_NIC) / (V_POLNO - V_NIC); return u * u * (3 - 2 * u); }
  function mu(c, sn, mu0, v) { var u = delez(c); if (u > 0 && v != null) u *= hitrost(v); return u > 0 ? mu0 + (TABELA[vrsta(sn)].mu - mu0) * u : mu0; }
  // -> množitelj praga udarca (KC.wall.v0) za avto, ki že drsi ob ograji: 1 ob prvem dotiku, do K_PRAG pri polnem drsenju
  function prag(c) { return 1 + (K_PRAG - 1) * delez(c); }
  // -> delež zasuka iz ročice, ki ga naslonjeni vogal da avtu: w (jedro, CSK.wallYaw), ob jeklu zas, pri plazenju PL.zas; v ustaljenem drsenju pri
  // hitrosti spet w
  var PL = { zas: 1 };
  function zasuk(c, sn, v, w) {
    if (c.ogd && c.ogd.t > 0) return w + (OD.zas - w) * okno(c);
    var u = delez(c), z = c.phys === 'nova' ? 0 : TABELA[vrsta(sn)].zas;
    if (z > w) return z - (z - w) * u * hitrost(v);
    return PL.zas > w ? w + (PL.zas - w) * u * (1 - hitrost(v)) : w;
  }
  // en korak stanja: stik = avto se je v tem koraku naslonil na ograjo (jedro kliče samo, če se je, ali če stanje že obstaja)
  function korak(c, stik, dt) {
    var h = dt > 0 ? dt : DT0, t = c.ogrT > 0 ? c.ogrT : 0;
    t = stik ? Math.min(T_POLNO, t + h) : Math.max(0, t - h * T_POLNO / T_PUSTI);
    c.ogrT = t;
  }
  // ---- odhod po udarcu (vse OCENA, glej glavo) ----
  // T, T1: trajanje okna in njegov iztek (s); T2: toliko s traja okno vsaj še po prvem udarcu repa, da avto ograjo res zapusti;
  // G: s prostega teka do novega okna; vz: naslon, ki okno odpre (m/s pravokotno na ograjo);
  // A: največji bočni pospešek gum (m/s2); s0: zdrs (tan kota), pri katerem se začnejo nasičiti; vm: najmanjša hitrost za zdrs (m/s);
  // st: statična rezerva (zadnja os drži toliko več); vol: kot prednjih koles ob polnem volanu (rad); zas: delež zasuka naslonjenega vogala;
  // wp, h0, h1, n0, n1 (K1589): po prvem udarcu repa ostane pri hitrem avtu (h0–h1, m/s) ali po močnem udarcu nosu (n0–n1, m/s v ograjo)
  // največ wp rad/s vrtenja; pri hitrem avtu je rep tudi brez odboja. Avto zato zdrsne ob ograji, namesto da ga rep odrine nazaj na cesto
  // prag, rk, eR, eTk: prvi udarec repa (delež praga udarca KC.wall.v0, ročica, dodana prožnost, delež KC.wall.eT); rw, rx: vrtenje, ki
  // po njem ostane (delež, največ rad/s); o0, o1: nos stopinj stran od vzporednice, med katerima okno prepusti vožnjo običajnim zakonom;
  // wi: vrtenje nosu v ograjo (rad/s), od katerega vozijo običajni zakoni, dokler nos kaže vanjo (ob gumah se avto sicer zavrti);
  // vp, vk: hitrost avta (m/s), do katere okna ni in od katere ima vso moč
  // ps, pk: ko voznik sam obrne volan stran od ograje, se okno umakne običajnemu krmiljenju: do ps (m/s) povsem, od pk naprej nič
  var OD = { T: 0.9, T1: 0.2, T2: 0.4, G: 0.3, A: 9, s0: 0.05, prag: 0.2, vol: 0.12, st: 0.1, zas: 1, vz: 0.8, rk: 0.45, vm: 25, eR: 0.1, o0: 3, o1: 6, eTk: 0.2, rw: 0.25, rx: 0.1, wp: 0.35, h0: 24, h1: 34, n0: 12, n1: 18, wi: 0.3, vp: 5, vk: 8, ps: 10, pk: 17 };
  // udarec ali hitrejši naslon enega vogala (nx, nz: pravokotnica ograje proti cesti; zadaj: zadnji vogal): odpre okno, če je avto prost
  function udarec(c, nx, nz, zadaj) {
    var o = c.ogd; if (!o || c.ck) return;   // (avto brez tega stanja: goli avti v testih; beg pred policijo, c.ck: tam osi gum ne vozita, zato tudi okna ni)
    if (o.t > 0) { if (zadaj && o.n++ < 1 && o.t < OD.T2) o.t = OD.T2; } else { if (o.g > 0 || !((o.k = hitro(c)) > 0)) return; o.t = OD.T; o.n = zadaj ? 1 : 0; }
    o.x = nx; o.z = nz;
  }
  function stik(c) { if (c.ogd) c.ogd.g = OD.G; }
  // -> ali avto po udarcu nosu še čaka na prvi udarec repa
  function rep(c) { var o = c.ogd; return !!o && o.t > 0 && o.n < 1 && o.k > 0.5; }
  // en korak časa (jedro: Car.step, samo dokler kaj teče)
  function tek(c, dt) { var o = c.ogd; if (o.g > 0) o.g -= dt; if (o.t > 0) { o.t -= dt; o.k = Math.min(o.k, hitro(c)); if (!(o.t > 0 && o.k > 0)) o.t = 0; } }
  // -> moč okna po hitrosti avta: 0 do vp, 1 od vk (počasen avto ob ograji uboga volan kot sicer)
  function hitro(c) { return gladko(c, OD.vp, OD.vk); }
  function gladko(c, v0, v1) { var a = (Math.sqrt(c.vx * c.vx + c.vz * c.vz) - v0) / (v1 - v0); return a > 0 ? (a < 1 ? a * a * (3 - 2 * a) : 1) : 0; }
  // -> koliko je okno odprto, 0–1 (iztek zadnjih T1 s)
  function okno(c) { var o = c.ogd; return o.t > 0 ? (o.t >= OD.T1 ? 1 : o.t / OD.T1) * o.k : 0; }
  // -> delež vožnje, ki ga imata osi gum namesto krmilnih zakonov, 0–1
  function vozi(c) {
    var o = c.ogd, k = okno(c), h = c.h, u, a, i; if (!(k > 0)) return 0;
    u = Math.asin(Math.max(-1, Math.min(1, Math.cos(h) * o.x + Math.sin(h) * o.z))) * 180 / Math.PI;
    a = (Math.cos(h) * o.z - Math.sin(h) * o.x) * c.steer * 2; if (a > 0) k *= 1 - Math.min(1, a) * (1 - gladko(c, OD.ps, OD.pk));
    if (u < 0) { i = (Math.sin(h) * o.x - Math.cos(h) * o.z) * c.w; if (i > 0) k *= 1 - Math.min(1, u / -2) * Math.min(1, i / OD.wi); }
    a = (u - OD.o0) / (OD.o1 - OD.o0); a = a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a);
    return k * (1 - a);
  }
  function sat(x) { return x / Math.sqrt(1 + x * x); }
  // bočna sila (o.F, N) in sprememba zasuka v koraku (o.w, rad/s) dveh osi gum; vl, vt: hitrost naprej in vstran, s: volan −1..1, aL: oprijem (m/s2)
  function gume(c, vl, vt, s, aL, dt) {
    var M = c.m, a = M.a, b = M.b, L = a + b, vr = Math.max(OD.vm, Math.abs(vl)) * OD.s0, A = Math.min(aL, OD.A), o = c.ogd;
    var Ff = -M.mass * A * (1 - OD.st) * (b / L) * sat((vt + a * c.w - OD.vol * s * vl) / vr), Fr = -M.mass * A * (1 + OD.st) * (a / L) * sat((vt - b * c.w) / vr);
    o.F = Ff + Fr; o.w = (a * Ff - b * Fr) / c.I * dt;
  }
  return { odhod: OD, udarec: udarec, stik: stik, rep: rep, tek: tek, okno: okno, vozi: vozi, gume: gume, tabela: TABELA, plaz: PL, kot: KOT, T_POLNO: T_POLNO, T_PUSTI: T_PUSTI, K_PRAG: K_PRAG, V_NIC: V_NIC, V_POLNO: V_POLNO, vrsta: vrsta, delez: delez, hitrost: hitrost, mu: mu, prag: prag, zasuk: zasuk, korak: korak };
})();
