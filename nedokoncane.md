# Nedokončane seje računa partyslo

Stanje 1. 1. 2027. Pregledanih 349 nedokončanih sej (od 9. 12. dalje, brez sej kroga 0101). Primerjano z `main` (1c3d6b2ad, krog 15), `zbirna/krog16`, `docs/vrsta.md`, tablo in PR. Samo branje.

»Na main« po vrsticah = delež dodanih vrstic kode iz neprevzetih commitov, ki jih najdemo v isti datoteki na `main` ali `krog16`; predelane vrstice štejejo kot manjkajoče. Seje brez commitov so ocenjene po naslovu in stanju PR.

| odločitev | sej |
|---|---|
| 4 — še potrebno in nihče ne dela | 10 |
| 3 — del naloge s seznama | 71 |
| 1 — že narejeno (ali vodi drug račun) | 152 |
| 2 — ni več potrebno | 116 |

## Za koordinacijo: točka 4, po pomembnosti

| # | naloga | izhodišče | velikost |
|---|---|---|---|
| 1 | Sveženj P2: optimizacije 16 prog, telefon, mehki prehodi makadama (hitrost in trzanje) | PR #2063 `zbirna/svezenj-p2-skupna-koda`, star (146 commitov nad main): prenos po delih na `zbirna/krog16` | velika (več sej) |
| 2 | Telefon: polne sence in zapomnjena nižja raven sveta | PR #1877 `telefon/sence-svet`; najprej preveriti, kaj od tega je že v #2063 in na main (`js/telefon-spoj.js` je) | srednja |
| 3 | Gozd/raba tal: notranji in nezaprti obroči OSM v orodju | PR #2114 `popravek/raba-tal-krogi` (2 commita, `tools/` in test) | majhna |
| 4 | Izletna cona: redčenje gozda na progah, ki manjkajo | `claude/izletna-gozd-11-12` 8647d26c1 (samo prenesti seznam) | zelo majhna |
| 5 | Ostanki grafike za avtom | PR #1585 `zbirna/grafika-chase-ostanki` (71 commitov): najprej slike in »ok« | srednja |
| 6 | Hot lap (nov način) | PR #1191 `hot-lap`; ni na seznamu nalog, zato najprej vprašati uporabnika | srednja |

## Za koordinacijo: točka 3, po nalogah

| naloga | kaj prenesti |
|---|---|
| P2 | `slike/slicice-zastave-2612`: 161424604 in 18c20df20 (celo vozilo na gumbih prejšnje/naslednje) |
| P2h | `garaza/stirje-deli-b-2512` 1fe82140d, `garaza/stirje-deli-2512` a7332af3a |
| P2j | `garaza/spojlerji-2612` ec0989199 |
| P3c | `zbirna/noc-4-c-2512` 1702679fb (vsaj 2 kroga na pokalih z boksi, gorivo na Spaju) |
| P5 / P18 portomoniz | `popravek/portomoniz-p307-2412` 50bb7e94f, `proge/portomoniz-faza-3-2412` c10ce4d |
| P7 | PR #1365 `test/tapini` (nastavitve cisterne: `def.vehicle`, `aiVmax`, `dropCare`, `wideLine`) |
| P10 | PR #1275 `zamrznjene-ven` 832fca5 |
| P18 | ella `proge/ella-videz2-2512`, santoantao `proge/santoantao-videz2-2512`, ghoufi `proge/ghoufi-videz-2512`, envalira `proge/envalira-videz-2512`, llogara `proge/llogara-faza-3-2412`, rastro `dodelava/rastro-faza-3`, nring `popravek/zivali-gorske-2312`, zandvoort `claude/zandvoort-sencilniki-11-12` |

Opomba za #685 (drug račun): `avti/velika-vozila-b-2612` ima 5 commitov, ki jih `avti/velika-vozila-2512` nima (06a464ddf, bc49a254e, 78186eeae, 83c3b4931, d9969fb94).


## 4 — še potrebno in nihče ne dela

| seja (datum) | veja | naloga s seznama | zadnji commit | odl. | dokaz |
|---|---|---|---|---|---|
| 11.12: izletna cona redčenje gozda (11. 12.) | `claude/izletna-gozd-11-12` | — | 8647d26c1 (11.12) | 4 | redčenje gozda v izletni coni (8647d26c1): chamarel, tianmen, kanaba, rastro, katu niso v THIN_FAR |
| PR #1660 zbirka telefon: konflikti (21. 12.) | `telefon/sence-svet` | #1877 | 9ef48af49 (21.12) | 4 | isto kot zgoraj (konflikti #1660) |
| PR #1585 zbirna grafika chase: preverjanje in slike (21. 12.) | `zbirna/grafika-chase-ostanki` | — | 14282d036 (21.12) | 4 | ostanki grafike za avtom (PR #1585, pregled »ok za golden« 23. 12.) niso na main; potrebuje »ok« za slike |
| Hot lap v 1.0, PR #1191 (partyslo) (21. 12.) | `hot-lap` | — | 8b2409d39 (21.12) | 4 | js/zabava/hot.js ni na main; PR #1191 (nov način, vprašati uporabnika) |
| Telefon #1660: združitev in sence/svet (partyslo) (21. 12.) | `telefon/sence-svet` | #1877 | 3515c31d3 (22.12) | 4 | #1660 → #2063/#1877; sence in svet na telefonu niso v celoti na main |
| Makadam: mehki prehodi in sled na asfaltu (#1077 p3) (22. 12.) | `grafika/makadam-prehodi-sled` | #2063 | 863c8537b (22.12) | 4 | js/makadam-prehodi.js ni na main (0/142 vrstic); del #2063 |
| #1647 zbirna optimizacije (22. 12.) | `zbirna/optimizacije` | #2063 | 250101f90 (22.12) | 4 | #1647 → #2063 (16 prog), ni na main |
| #1647: izloči #1563 (22. 12.) | `zbirna/optimizacije` | #2063 | 088b1af0e (22.12) | 4 | del svežnja optimizacij: #1647 → #2063, ni na main |
| gozdni krogi v orodju (23. 12.) | `popravek/raba-tal-krogi` | — | af8a51732 (23.12) | 4 | notranji/nezaprti obroči OSM v tools/proga-podatki.py: 1/120 vrstic na main; PR #2114 (pregled DA) |
| #1877 telefon si zapomni nižjo raven (23. 12.) | `telefon/sence-svet` | — | 7be5df185 (23.12) | 4 | tdgp-raven (telefon si zapomni nižjo raven sveta) ni na main; PR #1877 osnutek |

## 3 — del naloge s seznama

| seja (datum) | veja | naloga s seznama | zadnji commit | odl. | dokaz |
|---|---|---|---|---|---|
| 11.12: #1077 p3+p6 (11. 12.) | `avti-kolibri/trideset` | P2e / #2063 | ff53d3251 (11.12) | 3 | #1077 točki 3 in 6; točka 3 je v #2063 |
| 11.12: Zandvoort senčilniki (11. 12.) | `claude/zandvoort-sencilniki-11-12` | P18 zandvoort | 5cafea1ef (11.12) | 3 | senčilnik peska in sipin (5cafea1ef, 1/47 vrstic) ni na main |
| PR #1365 Tapini testi: konflikti (21. 12.) | `test/tapini` | P7 | f55e3063f (21.12) | 3 | PR #1365 odprt; nastavitve cisterne niso na main |
| PR #1275 zamrznjene ven iz testov (21. 12.) | — | P10 | — | 3 | isto: PR #1275 |
| PR #1077 30 avtov: brskalniški testi (partyslo) (21. 12.) | `avti-kolibri/trideset` | P2e / M0 | 9ff4dfb88 (21.12) | 3 | 30 avtov na raven KOLIBRI (#1077): del je na main po posameznih avtih |
| Tapini: izjema v testu lestvice, PR #1365 (partyslo) (21. 12.) | `test/tapini` | P7 / P18 tapini | a74bac325 (21.12) | 3 | PR #1365 (Tapini testi, cisterna) odprt; dropCare ni na main |
| #1275 testi zamrznjene ven (22. 12.) | — | P10 | — | 3 | zamrznjene proge ven iz testov še niso na main; PR #1275 |
| popis: Tuzla (22. 12.) | — | P18 tuzla | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis: Štajerska (rbring) (22. 12.) | — | P18 rbring | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis: Ujarrás (22. 12.) | — | P18 ujarras | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis: Sakhir (22. 12.) | — | P18 sakhir | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis: Spa (22. 12.) | — | P18 spa | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popravek: #1275 vrnitev testov prog, ki ostanejo (23. 12.) | `zamrznjene-ven` | P10 | 832fca553 (23.12) | 3 | izločitev testov zamrznjenih prog iz testnega kroga ni na main; PR #1275 |
| popis 200 m: Llogara (23. 12.) | — | P18 llogara | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Isalo (23. 12.) | — | P18 isalo | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Silkeborg (23. 12.) | — | P18 silkeborg | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Medeu (23. 12.) | — | P18 medeu | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Mapileng (23. 12.) | — | P18 mapileng | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Rastro (23. 12.) | — | P18 rastro | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Zandvoort (23. 12.) | — | P18 zandvoort | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Medeu – slike za odločitve (23. 12.) | — | P18 medeu | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Seoul – slike za odločitve (23. 12.) | — | P18 seoul | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Batangas – slike za odločitve (23. 12.) | — | P18 batangas | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Nring – slike za odločitve (23. 12.) | — | P18 nring | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Tuzla – slike za odločitve (23. 12.) | — | P18 tuzla | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Llogara – slike za odločitve (23. 12.) | — | P18 llogara | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Livorno – slike za odločitve (23. 12.) | — | P18 livorno | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Koli (23. 12.) | — | P18 koli | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| popis 200 m: Tapini (23. 12.) | — | P18 tapini | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Zandvoort – slike za odločitve (23. 12.) | — | P18 zandvoort | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Tapini – slike za odločitve (23. 12.) | — | P18 tapini | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Envalira – slike za odločitve (23. 12.) | — | P18 envalira | — | 3 | popis za videz; odprte odločitve naj prevzame P18 te proge |
| grafika: Nürburg, druga faza (23. 12.) | `popravek/zivali-gorske-2312` | P18 nring | 51b8d929f (23.12) | 3 | 45 % vrstic (živali ob gorskih progah) še ni na main |
| Livorno: druga faza (23. 12.) | `slike/livorno-faza-2` | P18 livorno | 55a745e42 (23.12) | 3 | samo slike; odprte odločitve gredo v P18 |
| Zandvoort faza 3 (odgovori s kartic) (23. 12.) | — | P18 zandvoort | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Kildare faza 3 (odgovori s kartic) (23. 12.) | — | P18 kildare | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Mombasa faza 3 (odgovori s kartic) (23. 12.) | — | P18 mombasa | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Seoul faza 3 (odgovori s kartic) (23. 12.) | — | P18 seoul | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Kotor faza 3 (odgovori s kartic) (23. 12.) | — | P18 kotor | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Llogara faza 3 (odgovori s kartic) (23. 12.) | — | P18 llogara | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Montréal faza 3 (odgovori s kartic) (23. 12.) | — | P18 montreal | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Opažanja s telefona: Sepang, Spa, Lusail (meritev in slike) (23. 12.) | — | P18 sepang, spa, lusail | — | 3 | brez commitov; meritve s telefona za tri proge |
| Portobelo faza 3 (odgovori s kartic) (23. 12.) | — | P18 portobelo | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Tapini faza 3 (odgovori s kartic) (23. 12.) | — | P18 tapini | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Envalira faza 3 (odgovori s kartic) (23. 12.) | — | P18 envalira | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Isalo faza 3 (odgovori s kartic) (23. 12.) | — | P18 isalo | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Tuzla faza 3 (odgovori s kartic) (23. 12.) | — | P18 tuzla | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Livorno faza 3 (odgovori s kartic) (23. 12.) | — | P18 livorno | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Silkeborg faza 3 (odgovori s kartic) (23. 12.) | — | P18 silkeborg | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Nürburg faza 3 (odgovori s kartic) (23. 12.) | — | P18 nring | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Koli faza 3 (odgovori s kartic) (23. 12.) | — | P18 koli | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Kågeröd faza 3 (odgovori s kartic) (23. 12.) | — | P18 kagerod | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Lombok faza 3 (odgovori s kartic) (23. 12.) | — | P18 lombok | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Batangas faza 3 (odgovori s kartic) (23. 12.) | — | P18 batangas | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Krásna Hôrka faza 3 (odgovori s kartic) (23. 12.) | — | P18 krasnahorka | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Porto Moniz faza 3 (odgovori s kartic) (23. 12.) | — | P18 portomoniz | — | 3 | brez commitov; tretja faza je bila nato narejena ali pa progo zdaj pokriva P18 |
| Rastro faza 3 (23. 12.) | `dodelava/rastro-faza-3` | P18 rastro | b8156e64f (23.12) | 3 | 42 % vrstic še ni na main |
| Llogara faza 3 (24. 12.) (23. 12.) | `proge/llogara-faza-3-2412` | P18 llogara | cd6ed37e2 (24.12) | 3 | 0 od nekaj vrstic (senca smrek, lažje krošnje od 75 m) na main; cd6ed37e2 |
| Porto Moniz faza 3 (24. 12.) (23. 12.) | `proge/portomoniz-faza-3-2412` | P18 portomoniz / P5 | c10ce4d51 (24.12) | 3 | 9 vrstic (c10ce4d) ni na main |
| Envalira faza 3 (24. 12.) (23. 12.) | `proge/envalira-videz-2512` | P18 envalira | deff53802 (25.12) | 3 | 24 % vrstic še ni na main |
| portomoniz popravki P307 b (24. 12.) | `popravek/portomoniz-p307-2412` | P5 / P18 portomoniz | 50bb7e94f (24.12) | 3 | 19 vrstic js/world-portomoniz-obcestje.js (50bb7e94f) ni na main |
| P326 noč-4 c: meja kariere in Vaoala 9 m (25. 12.) | `zbirna/noc-4-c-2512` | P3c | 1702679fb (25.12) | 3 | KROG_REZERVOAR in »pit(id) ? 2 : 1« (vsaj 2 kroga na pokalih z boksi, gorivo na Spaju; Šipka namesto Katu-Jaryk v evropskem pokalu) ni na main ne krog16; commit 1702679fb |
| lesk gume (koraki) (25. 12.) | — | P2b / M0 | — | 3 | brez commitov |
| garaža, štirje deli za vsak element (25. 12.) | `garaza/stirje-deli-2512` | P2h | a7332af3a (25.12) | 3 | garaza/stirje-deli-2512: vrstice niso na main |
| štirje deli b, večje razlike in vidni deli za TITA (25. 12.) | `garaza/stirje-deli-b-2512` | P2h | 1fe82140d (26.12) | 3 | js/deli/spredaj.js, zadaj.js, skriti.js in tests/deli-stirje.test.js: vrstice niso na main |
| Zürich 7, še več podrobnosti (25. 12.) | `slike/zurich-demo-7-2512` | P18 zurich | 1d58fb896 (26.12) | 3 | samo slike; odprte točke videza gredo v P18 |
| Ghoufi, videz kot v resnici (25. 12.) | `proge/ghoufi-videz-2512` | P18 ghoufi | 7a167dd6c (26.12) | 3 | 30 % vrstic še ni na main; Ghoufi je v P18 (novejše veje ghoufi-videz…-2712) |
| Santo Antão 2: še bolj podrobno (26. 12.) | `proge/santoantao-videz2-2512` | P18 santoantao | ed6879fc0 (26.12) | 3 | 40 % vrstic še ni na main/krog16 |
| sličice vozil in zastave (26. 12.) | `slike/slicice-zastave-2612` | P2 | 25ce093ac (26.12) | 3 | zastave so na main (160/160 in 24/24 vrstic); »celo vozilo na gumbih prejšnje/naslednje« (161424604, 0/57) ni |
| spojlerji: štirje na vseh vozilih (26. 12.) | `garaza/spojlerji-2612` | P2j | ec0989199 (26.12) | 3 | js/deli/spojlerji.js in test nista na main/krog16 |
| Ella 2. krog (26. 12.) | `proge/ella-videz2-2512` | P18 ella | e05a39de9 (26.12) | 3 | 25 % vrstic še ni na main/krog16; Ella je v P18 |

## 1 — že narejeno (ali vodi drug račun)

| seja (datum) | veja | naloga s seznama | zadnji commit | odl. | dokaz |
|---|---|---|---|---|---|
| 11.12: Sakhir nočna svetloba (11. 12.) | `claude/sakhir-svetloba-11-12` | — | 626ead903 (11.12) | 1 | nočna luč v Sakhirju je na main v drugi izvedbi (floodLook) |
| Združevanje priprava: spori z main (12. 12. pop.) (12. 12.) | — | — | d0a4d36c3 (12.12) | 1 | vsi commiti so na main ali krog16 |
| zelen main – golden in trki (#608, #1595, #1596) (18. 12.) | `ai/super-tezka-3-3012` | — | 9db638478 (18.12) | 1 | isto: na main s #2461 |
| #1330 pregled vožnje AI (18. 12.) | `pregled-voznje/1` | — | 292e0fb6c (18.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1330 odprt |
| Združevanje (18. 12.) | `ai/super-tezka-3-3012` | — | 72afa32c2 (25.12) | 1 | težavnost in zelen main sta na main s #2461 |
| Šola vožnje T1 – ogrodje (20. 12.) | `sola/ogrodje` | — | 7f3970462 (20.12) | 1 | šola vožnje je na main (js/sola.js) |
| PR #1081 boksi na krožnih progah: konflikti in testi (21. 12.) | `boksi/krozne-proge` | — | e23f9f9f0 (21.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1081 odprt |
| PR #1433 optimizacija Kildare: testi (21. 12.) | — | — | ab859b2f1 (21.12) | 1 | vsi commiti so na main ali krog16 PR: #1433 zaprt |
| PR #1356 proge-15 A: konflikti in testi (21. 12.) | `popravek/1356-hise-potok-2512` | — | 8aebc0d09 (21.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1356 odprt |
| PR #1596 Trki M3 okvare (21. 12.) | — | — | 0110808ba (21.12) | 1 | vsi commiti so na main ali krog16 PR: #1596 zaprt |
| PR #1791 Šola vožnje: konflikti in testi (21. 12.) | `ceste/stavrovouni-9m-2512` | — | d91499739 (21.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #1791 zaprt |
| PR #783 Realizem E 539: konflikti (21. 12.) | `realizem/e-proge-539` | — | 21cbeaa03 (21.12) | 1 | PR #783 vodi drug račun |
| PR #1594 upokojitev treh avtov: preverjanje (21. 12.) | — | — | — | 1 | brez commitov; #1594 združen |
| Pregled pred združitvijo: PR #1081 (21. 12.) | `boksi/krozne-proge` | — | d4c22ee2f (21.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #1081 odprt |
| Pikesg »dan dirke« na svež main (partyslo) (21. 12.) | — | — | 7bd0daacd (21.12) | 1 | vsi commiti so na main ali krog16 |
| Pregled #1838 Tatev realizem (partyslo) (21. 12.) | — | — | — | 1 | brez commitov; #1838 združen |
| Šipka #1095: odmrzni, osveži (partyslo) (21. 12.) | — | — | db9e1a319 (21.12) | 1 | vsi commiti so na main ali krog16 PR: #1095 zaprt |
| PR #1684 Portobelo: dokončaj (partyslo) (21. 12.) | — | — | 1426b2cb6 (22.12) | 1 | vsi commiti so na main ali krog16 PR: #1684 zaprt |
| #1131 preleti prog (22. 12.) | — | — | — | 1 | preleti so na main (#2455, #2465, #2486) |
| notranjost vidra (22. 12.) | `avti/velika-vozila-2512` | — | 5856938ca (22.12) | 1 | 97 % dodanih vrstic kode je na main/krog16 |
| notranjost superkombi (22. 12.) | `masina/superkombi` | — | d16cec57e (22.12) | 1 | SUPERKOMBI notranjost je na main s svežnjem #2065 |
| notranjost modras (22. 12.) | `avti/velika-vozila-2512` | — | bf1ea6beb (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| trki promet – modeli 4 (22. 12.) | `popravek/1934-testi` | — | c76e8bf6f (22.12) | 1 | prometni modeli so na main (#1934) |
| trki promet – modeli 2 (22. 12.) | `popravek/1934-testi` | — | 10f260c9d (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| trki promet – modeli 1 (22. 12.) | `popravek/1934-testi` | — | 0d66fe750 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| trki promet – jedro (22. 12.) | — | — | 644bf589f (22.12) | 1 | vsi commiti so na main ali krog16 |
| masina/vidra (22. 12.) | `masina/vidra` | — | f35956486 (22.12) | 1 | VIDRA motor/podvozje na main s svežnjem #2246 (#1974 zaprt) |
| masina/zmaj (22. 12.) | `masina/zmaj` | — | a76a6e2fb (22.12) | 1 | ZMAJ je na main s #2001 (novejša izvedba) |
| masina/tur (22. 12.) | `masina/tur` | — | 1b0259c2b (22.12) | 1 | TUR je na main s svežnjem #2065 |
| masina/superkombi (22. 12.) | `masina/superkombi` | — | e164b0a93 (22.12) | 1 | SUPERKOMBI je na main s svežnjem #2065 |
| notranjost modras (nadaljevanje) (22. 12.) | `avti/velika-vozila-2512` | — | 6f7d2aae3 (22.12) | 1 | MODRAS je na main s svežnjem #2246; veja je tudi osnova #685 |
| podvozje/modras (22. 12.) | `avti/velika-vozila-2512` | — | cc6e63bec (22.12) | 1 | PR #2043 zaprt: vsebina na main s svežnjem #2246 |
| podvozje/vidra (22. 12.) | `avti/velika-vozila-2512` | — | 078186839 (22.12) | 1 | PR #2038 zaprt: vsebina na main s svežnjem #2246 |
| podvozje/skobec (22. 12.) | `avti/velika-vozila-2512` | — | 8dd45cb72 (22.12) | 1 | 97 % dodanih vrstic kode je na main/krog16 |
| podvozje/sokol (22. 12.) | `avti/velika-vozila-2512` | — | b811160db (22.12) | 1 | PR #2033 zaprt: vsebina na main s svežnjem #2246 |
| trki promet – odprtine modeli 4 (22. 12.) | `popravek/1934-testi` | — | cafe2f3c6 (22.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 |
| podvozje notranji blok: tur (22. 12.) | `podvozje/tur` | — | c3d1ec6fb (22.12) | 1 | 94 % dodanih vrstic kode je na main/krog16 |
| podvozje meje: miska (22. 12.) | `avti/velika-vozila-2512` | — | 5cf3117cc (22.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 |
| popravek #1895 notranjost sokol (22. 12.) | `notranjost/sokol` | — | 1408ac443 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1895 zaprt |
| popravek #1585 zbirna grafika chase (22. 12.) | `zbirna/grafika-chase-ostanki` | — | 8a6aeed5c (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1585 odprt |
| popravek #1786 Sepang tribune (22. 12.) | — | — | — | 1 | brez commitov; #1786 združen |
| popravek #1790 trki videz uničenja (22. 12.) | `claude/trki-videz-unicenja` | — | 3c3a4d36b (22.12) | 1 | videz uničenja je na main (#1934) |
| #1330 pregled vožnje: padle preverbe (22. 12.) | `pregled-voznje/1` | — | 451334545 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1330 odprt |
| #1923 MODRAS: spor z main (22. 12.) | `avti/velika-vozila-2512` | — | 963e142bf (22.12) | 1 | MODRAS je na main s svežnjem #2246 |
| #1701 rdeč hitri krog (22. 12.) | `zbirna/proga-elcastano` | — | d3ec53459 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1701 odprt |
| integracija TIGER (22. 12.) | `podvozje/tiger` | — | dc99d5400 (22.12) | 1 | 88 % dodanih vrstic kode je na main/krog16 |
| integracija MEDVED (22. 12.) | `podvozje/medved` | — | 3eaa157ed (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| #1663 Livorno: rdeč Hitri krog (22. 12.) | `dodelava/livorno-svetloba` | — | bffa27c06 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1663 odprt |
| #1786 Sepang tribuna B (22. 12.) | — | — | — | 1 | brez commitov; #1786 združen |
| trki promet – spor z #666 (#1932) (22. 12.) | — | — | d3efea120 (22.12) | 1 | vsi commiti so na main ali krog16 PR: #666 združen; #1932 združen |
| pregled svežnja G (#2057) (22. 12.) | — | — | — | 1 | brez commitov; #2057 združen |
| zbirna grafika 28. 11. (#1190) (22. 12.) | — | — | — | 1 | brez commitov; #1190 združen |
| ograje in drevoredi iz OSM (#1125) (22. 12.) | `grafika/aaa-e0-v4` | — | 3aa5da6b4 (22.12) | 1 | PR #1125 vodi drug račun |
| obcestje D (#1529) (22. 12.) | `grafika/obcestje-b-3` | — | edcd3172c (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1529 odprt |
| Sepang tribune (#1786) (22. 12.) | — | — | — | 1 | brez commitov; #1786 združen |
| LEV KABRIO kabina in dno (#2023) (22. 12.) | — | — | — | 1 | brez commitov; #2023 združen |
| sveženj ceste (#1537 + #1125 + #1529) (22. 12.) | `grafika/obcestje-b2` | — | 5a4f9895b (22.12) | 1 | obcestje/ceste (#1537, #1125) vodi drug račun; #1529 je v delu tam |
| Zandvoort: bliže resničnosti (22. 12.) | — | — | 855bef579 (22.12) | 1 | vsi commiti so na main ali krog16 |
| Tianmen: bliže resničnosti (22. 12.) | — | — | 0cd57214e (22.12) | 1 | vsi commiti so na main ali krog16 |
| Krásna Hôrka: bliže resničnosti (22. 12.) | — | — | c86af0c44 (22.12) | 1 | vsi commiti so na main ali krog16 |
| Porto Moniz: pregled (#1254) (22. 12.) | `dodelava/portomoniz` | — | 82b087170 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #1254 odprt |
| SOKOL: notranjost, motor, podvozje (#2033) (22. 12.) | `avti/velika-vozila-2512` | — | d911a1921 (22.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #2033 zaprt |
| VIDRA: notranjost, motor, podvozje (#2038) (22. 12.) | `avti/velika-vozila-2512` | — | 260560792 (22.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2038 zaprt |
| MODRAS: notranjost, motor, podvozje (#2043 + #1923) (22. 12.) | `podvozje/modras` | — | 2abe29d1d (22.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #2043 zaprt; #1923 zaprt |
| popravek: #2092 Krásna Hôrka (22. 12.) | — | — | 8b144a1ad (22.12) | 1 | vsi commiti so na main ali krog16 PR: #2092 zaprt |
| Krásna Hôrka: višine po popravljenem orodju (#2092) (22. 12.) | — | — | 49936adf4 (23.12) | 1 | vsi commiti so na main ali krog16 PR: #2092 zaprt |
| popravek: #1422 start dirke na telefonu (23. 12.) | — | — | e9367f00c (23.12) | 1 | vsi commiti so na main ali krog16 PR: #1422 zaprt |
| grafika: Montreal – koda (23. 12.) | — | — | 4474a5cb6 (23.12) | 1 | vsi commiti so na main ali krog16 |
| koda: Zandvoort – oprijem trave in zidovi gum (#209 (23. 12.) | — | — | cae5765cc (23.12) | 1 | vsi commiti so na main ali krog16 PR: #209 združen |
| koda: #1932 dnevnik udrtin (pregled, točka 1) (23. 12.) | — | — | 5852efcb9 (23.12) | 1 | vsi commiti so na main ali krog16 PR: #1932 združen |
| koda: Batangas #2089 popravki po pregledu (23. 12.) | `dodelava/batangas-resnica` | — | bcce8d6f6 (23.12) | 1 | vsi commiti so na main ali krog16 PR: #2089 zaprt |
| grafika: Silkeborg ostanek popisa in PR (23. 12.) | — | — | 922d63955 (23.12) | 1 | vsi commiti so na main ali krog16 |
| dokumenti: #2125, #2091, #1845 besedila po pregledu (23. 12.) | — | — | c0982c2b4 (23.12) | 1 | vsi commiti so na main ali krog16 PR: #2125 zaprt; #2091 zaprt; #1845 zaprt |
| trki C1: snov ograj, podatki (23. 12.) | `docs/sipe-tabela-2412` | — | 3fc0cbd99 (23.12) | 1 | trki so končani in gredo v krog 16 |
| grafika: Silkeborg #2137 ostanki + slike za odločit (23. 12.) | `slike/silkeborg-2312` | — | d67150db4 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2137 zaprt |
| recId za podaljšane proge (Seul, Isalo, Koli) (23. 12.) | `podaljsava/isalo` | — | eb6c772a1 (23.12) | 1 | Isalo podaljšek (#1682) vodi drug račun |
| Tianmen, rastje čez podporni zid (3140–3160 m) (23. 12.) | `popravek/tianmen-rastje-zid` | — | c13e0e483 (23.12) | 1 | vsi commiti so na main ali krog16 |
| trki: C4 drsenje ob ograji (23. 12.) | `docs/sipe-tabela-2412` | — | 1946e8ca3 (23.12) | 1 | 89 % dodanih vrstic kode je na main/krog16 |
| trki: #2157 C6 PIT ob vogalu po pregledu (23. 12.) | `docs/sipe-tabela-2412` | — | c2ed9ec05 (23.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #2157 zaprt |
| grafika: Tuzla, druga faza in table (23. 12.) | — | — | 0671caf02 (23.12) | 1 | vsi commiti so na main ali krog16 |
| grafika: Isalo, druga faza (23. 12.) | — | — | b9e29a6bc (23.12) | 1 | vsi commiti so na main ali krog16 |
| grafika: Montréal, druga faza (23. 12.) | `dodelava/montreal-faza-2` | — | 073c3a337 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| rdeč rbring.test.js v #2143 (23. 12.) | `dodelava/rbring-odgovori` | — | 23579f6c1 (23.12) | 1 | vsi commiti so na main ali krog16 PR: #2143 zaprt |
| #2105 spori in 12 delov testov (23. 12.) | — | — | — | 1 | brez commitov; #2105 združen |
| grafika: Lombok, druga faza (23. 12.) | `slike/lombok-faza-2` | — | 55de4d49b (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| grafika: Porto Moniz, druga faza (23. 12.) | `slike/portomoniz-faza-2` | — | d5e10a1b6 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| grafika: Mombasa, druga faza (23. 12.) | `dodelava/mombasa-faza-2` | — | 4a5caf905 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| grafika: Seul, druga faza (23. 12.) | `slike/seoul-faza-2` | — | ee0fe1831 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Rastro: druga faza (23. 12.) | `slike/rastro-faza-2` | — | 1f4eef912 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Svetlobni krogi tribun ponoči (23. 12.) | `popravek/svetlobni-krogi` | — | 74f172644 (23.12) | 1 | 88 % dodanih vrstic kode je na main/krog16 |
| Zandvoort teren čez cesto 795 m #2214 (23. 12.) | `dodelava/zandvoort-faza-2` | — | 051884aaa (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2214 zaprt |
| Rastro f2 popravek #2237 (23. 12.) | `dodelava/rastro-faza-2` | — | 461003b38 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2237 zaprt |
| #2164 brežina pred ograjo, popravek po pregledu (23. 12.) | `slike/brezina-popravek-2312` | — | 86bf994fd (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2164 zaprt |
| Trki C6 nadaljevanje (#2157) (23. 12.) | `trki/c6-beg` | — | 7dfe36d91 (23.12) | 1 | vsebina #2157 je na main s #2268 |
| Trki C3 zagozdenje ob poševnem začetku ograje (23. 12.) | `trki/c3-zagozdenje` | — | c49f7fdd9 (23.12) | 1 | 92 % dodanih vrstic kode je na main/krog16 |
| Trki C11 popravek 5 (počasne sličice) (23. 12.) | `trki/c11-splet-sporocilo` | — | 076eb4acb (23.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 |
| #1932 osvežitev na main e93551bb3 (23. 12.) | — | — | — | 1 | brez commitov; #1932 združen |
| #2164: skala na Rastru stran od ograje (23. 12.) | `slike/brezina-2312` | — | 7b4f75805 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2164 zaprt |
| Trki: spori C0/C1/C10 na novi #1932 (23. 12.) | — | — | — | 1 | brez commitov; #1932 združen |
| Lombok, tretja faza (23. 12.) | `slike/lombok-faza-3` | — | fff94b173 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Batangas, tretja faza (23. 12.) | `slike/batangas-faza-3` | — | 333ff183f (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Krásna Hôrka, tretja faza (23. 12.) | `slike/krasnahorka-faza-3` | — | 7e9897dc8 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Silkeborg, tretja faza (23. 12.) | `slike/silkeborg-faza-3` | — | 9588a5c51 (23.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Trki M3 #1596: okvare na novem main, eno pravilo (23. 12.) | `trki/m3-okvare` | — | 41f319841 (23.12) | 1 | vsi commiti so na main ali krog16 PR: #1596 zaprt |
| Trki: modeli prometa + #1790 na novem main (23. 12.) | `slike/promet-modeli-2312` | — | 32b02e4fa (23.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #1790 zaprt |
| Trki C2 #2166: osvežitev po #1932 (23. 12.) | `trki/c2-snov-odziv` | — | a41a893f3 (23.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 PR: #2166 zaprt; #1932 združen |
| #1934 rdeči testi in spor (23. 12.) | — | — | — | 1 | brez commitov; #1934 združen |
| trki: potiskanje, manj vrtenja (2) (23. 12.) | `trki/potiskanje-manj-2412` | — | 0a958ef78 (24.12) | 1 | 93 % dodanih vrstic kode je na main/krog16 |
| test:related + deli-pregled (24. 12.) | `zbirna/garaza-c-2412` | — | 8052e4665 (24.12) | 1 | 28/34 vrstic na main; tests/run.js se je od takrat spremenil (#2073) |
| PREDSEDNIK: turbo lebdi (24. 12.) | `zbirna/garaza-c-2412` | — | 5813ea7b0 (24.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 |
| boksi: zasedenost skupnega boksa (24. 12.) | `slike/boks-zasedenost-2412` | — | 0b1f3a5c3 (24.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 |
| Dokument: viri prog partyslo (24. 12.) | `docs/zasluge-partyslo-2412` | — | 995748c28 (24.12) | 1 | vrstice virov so v README na main |
| Rastro: nočne cestne luči (24. 12.) | `slike/rastro-luci-2412` | — | ec20a3a59 (24.12) | 1 | nočne cestne luči Rastro: 77 % na main, ostalo predelano |
| #1596 popravek dveh testov (24. 12.) | `osvezi/m3-okvare-2412` | — | e4ac19b58 (24.12) | 1 | vsi commiti so na main ali krog16 PR: #1596 zaprt |
| P307 d: pregled prog (tapini–portobelo) (24. 12.) | `slike/p307-d-2412` | — | fd080383c (24.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| P307 b: pregled prog (nring–envalira) (24. 12.) | `slike/p307-b-2412` | — | 8781227b3 (24.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| P307 a: pregled prog (montreal–livorno) (24. 12.) | `slike/p307-a-2412` | — | 2986381df (24.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| P312 llogara popravki (24. 12.) | `slike/p312-2412` | — | 6bb9db7ee (24.12) | 1 | slike za popravke llogare; novejše delo na progi je na main (chase-bt) |
| P315 rbring popravki (24. 12.) | `slike/p315-rbring-2412` | — | 85350b628 (24.12) | 1 | 90 % dodanih vrstic kode je na main/krog16 |
| #2318 ceste 9 m: popravki po pregledu (25. 12.) | `slike/ceste-9m-popravki-2512` | — | 97cf7157c (25.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode PR: #2318 združen |
| Lusail, obraba asfalta (popravek po pregledu) (25. 12.) | `popravek/lusail-obraba-2512` | — | e2dd34f67 (25.12) | 1 | vsi commiti so na main ali krog16 |
| Nova fizika: združitev z main in primerjava zdaj/po (25. 12.) | `fizika/nova-pesek-2712` | — | c2fd1da15 (25.12) | 1 | fizika: zavarovano, čaka uporabnika; ne dotikati |
| #2318 ceste 9 m: Harju, Hiva, Tapini (25. 12.) | — | — | — | 1 | brez commitov; #2318 združen |
| izbrani avto iz garaže v meni in dirko (25. 12.) | — | — | — | 1 | meni na main kaže izbrani avto in odpre garažo z njim |
| trki M4: dokončanje (VZAMEM) (25. 12.) | `trki/m4-realizem-b-2512` | — | 2a7e0695f (25.12) | 1 | vsi commiti so na main ali krog16 |
| osvežitev M3 (#1596) z main (25. 12.) | `osvezi/m4-realizem-c-2612` | — | 6f27a9cd6 (25.12) | 1 | vsi commiti so na main ali krog16 PR: #1596 zaprt |
| garaža brez dvigala (25. 12.) | `slike/garaza-brez-dvigala-2512` | — | e45b72659 (25.12) | 1 | garaža brez dvigala je na main (#2369) |
| Poškodbe vozila ob trkih (25. 12.) | `poskus/pikes-skale-2712` | — | f46227519 (26.12) | 1 | 100 % dodanih vrstic kode je na main/krog16 |
| trki, nadgradnja po M3 in M4 (25. 12.) | `slike/trki-nadgradnja-2512` | — | 6280585df (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| skupna grafika, voda in nebo (25. 12.) | `slike/voda-nebo-2512` | — | e1d67e69c (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| skupna grafika, rastje (25. 12.) | `grafika/rastje-2512` | — | 28bd90c23 (26.12) | 1 | vsi commiti so na main ali krog16 |
| skupna grafika, svetloba in sence (25. 12.) | `grafika/svetloba-2512` | — | e445cbc57 (26.12) | 1 | js/render-senca.js in js/render-svetloba.js sta na krog16 (predelano) |
| Bathurst, videz kot v resnici (25. 12.) | `slike/bathurst-videz-2512` | — | 718689244 (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Hiva, videz kot v resnici (25. 12.) | `proge/hiva-videz-2512` | — | 7b1a8b0ac (26.12) | 1 | vsi commiti so na main ali krog16 |
| Hakone, videz kot v resnici (25. 12.) | `slike/hakone-videz-2512` | — | 7cb2359ac (26.12) | 1 | 89 % dodanih vrstic kode je na main/krog16 |
| Katu-Jaryk, videz kot v resnici (25. 12.) | `slike/katu-videz-2512` | — | d3191814a (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Monaco 7, še več podrobnosti (25. 12.) | `proge/monaco-demo-7-2512` | — | 1618e37b0 (26.12) | 1 | 88 % dodanih vrstic kode je na main/krog16 |
| Tapini, videz kot v resnici (25. 12.) | `proge/tapini-videz-2512` | — | 3b20be0a4 (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Ujarrás, videz kot v resnici (25. 12.) | `slike/ujarras-videz-2512` | — | b1fd5d299 (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| El Jem, videz kot v resnici (25. 12.) | `proge/eljem-videz-2512` | — | a8d93f4d0 (26.12) | 1 | 85 % dodanih vrstic kode je na main/krog16 |
| Kildare 2, še bolj podrobno in ograja (25. 12.) | `slike/kildare-videz2-2512` | — | 980049d88 (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Porto Moniz 2, še bolj podrobno (25. 12.) | `slike/portomoniz-videz2-2512` | — | 5571466dc (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Chapman 8, še bolj v detajle (25. 12.) | `proge/chapman-demo-8-2512` | — | 94f80c89f (26.12) | 1 | vsi commiti so na main ali krog16 |
| cestna površina 2, močneje (25. 12.) | `grafika/cesta-b-2512` | — | 99062d80b (26.12) | 1 | prehod ceste v tla je prevzet prek veje zmogljivost/nizka-2812; commiti te veje neposredno niso na main (ni preverjeno po vrsticah) |
| Amortizerji na travi in pesku (partyslo) (26. 12.) | `grafika/amortizerji-2612` | — | 8ded6cec3 (26.12) | 1 | vsi commiti so na main ali krog16 |
| oblaki in sneg v višinah (skupni del) (26. 12.) | `grafika/visinsko-vreme-2612` | — | b4f1537ee (26.12) | 1 | »Oblaki v višinah« in js/world-visina.js sta na krog16 |
| Preleti kamera 1 in 2, ista višina (26. 12.) | `meni/preleti-enaki-2612` | — | 4f5f2e253 (26.12) | 1 | na main je novejši »Meni, kamera 2: 26 prog z iste višine, preleti vsaj 15 s« (#2486); orodje za pregled preletov (docs/preleti-menija.md) ostane samo na veji |
| velika vozila #685 (5 novih) (26. 12.) | `slike/velika-vozila-b-2612` | #685 | d305a8d00 (26.12) | 1 | slike za #685; veja nosi še 5 lastnih commitov, ki jih ni v avti/velika-vozila-2512 (drug račun) |
| table CP, štart in cilj bolj realistični (26. 12.) | `slike/table-start-2612` | — | f6dc53593 (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| sled odstranjene ograje (26. 12.) | `slike/sled-ograje-2612` | — | 49d05b708 (26.12) | 1 | neprevzeti so samo slike ali dokumenti, brez kode |
| Kanaba, videz kot v resnici (26. 12.) | `proge/kanaba-videz-2512` | — | 4c66caeab (26.12) | 1 | vsi commiti so na main ali krog16 |
| Šipka, videz kot v resnici (26. 12.) | `proge/sipka-videz-2512` | — | c046a1458 (26.12) | 1 | vsi commiti so na main ali krog16 |

## 2 — ni več potrebno

| seja (datum) | veja | naloga s seznama | zadnji commit | odl. | dokaz |
|---|---|---|---|---|---|
| dan dirke Bâlea raziskava (9. 12.) | — | — | — | 2 | raziskava za »dan dirke«; dogodkov čim manj |
| dan dirke Tatev raziskava (9. 12.) | — | — | — | 2 | raziskava za »dan dirke«; dogodkov čim manj |
| Koordinacija partyslo 9. 12. (predaja 19.40) (9. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Koordinacija partyslo dirkaska-igra (10. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| P41 pregled PR 1374–1407 (10. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| P17 Killarney dan dirke (10. 12.) | `claude/killar-dan-dirke` | P27 | b3efc40f0 (10.12) | 2 | »dan dirke« izklopljen do odločitve; gledalcev čim manj. Morebitna vsebina za P27 ob »ok« |
| 11.12: Livorno dan dirke testi (11. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| 11.12: Kanaba dodelava (11. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti |
| 11.12: #783 Realizem E spori (11. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #783 odprt |
| 11.12: Združevanje okno 2 (proge) (11. 12.) | `zdruzevanje/val-2` | — | c7d28fe0f (11.12) | 2 | staro okno združevanja |
| koordinacija 11.12 večer (predaja) (11. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Kariera Atlas zemljevid (12. 12.) | `ccr-28754ffe-43x6s0` | — | ed09588b9 (13.12) | 2 | prototipne skripte »ne združuj«; zemljevid kariere je na main |
| koordinacija 18.12 (predaja 3.40) (18. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Pošta (stalna) (19. 12.) | — | — | — | 2 | stalna seja za pošto |
| Popravi PR 1 (#1769 #1635 #743 #1582) (19. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #1769 zaprt; #1635 zaprt; #743 združen; #1582 odprt |
| Koordinacija partyslo 19. 12. (predaja 21.55) (19. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| PR #1661 Stavrovouni: konflikti in testi (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1661 zaprt |
| PR #1610 Trebević: konflikti in testi (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1610 zaprt |
| PR #1459 optimizacija Porto Moniz: testi (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1459 zaprt |
| PR #1330 pregled vožnje 1: testi (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1330 odprt |
| PR #1296 proga Gaub: konflikti in testi (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1296 zaprt |
| PR #788 Proge 3: konflikti in testi (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #788 odprt |
| PR #1769 vreme nad 10 km: konflikti (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1769 zaprt |
| PR #1701 El Castaño: slog ob robu (slike) (21. 12.) | `zbirna/proga-elcastano` | — | 25704455d (21.12) | 2 | El Castaño: nova proga, takih ne začenjamo |
| Pregled pred združitvijo: PR #1330 (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1330 odprt |
| PR #1622: kaj še manjka na main (21. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #1622 zaprt |
| PR #1511 Bathurst: spori z main (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1511 odprt |
| #1250 Killar na svež main (21. 12.) | — | — | — | 2 | Killar dan dirke: #1250 |
| zapiranje zastarelih PR (h-03/04/09) (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| spori lihi PR, skupina B (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Pregled #1842 Rio do Rastro realizem (partyslo) (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1842 zaprt |
| Gneča-spa na #1802: klici risanja (partyslo) (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1802 zaprt |
| PR #1529 Obcestje D: dokončaj (partyslo) (21. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1529 odprt |
| PR #1702 Pikes dan dirke: dokončaj (partyslo) (21. 12.) | — | P27 | — | 2 | »dan dirke«: gledalcev čim manj; #1702 |
| pregled #1863 Trebević (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1863 zaprt |
| podvozje/zmaj (22. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti |
| popravek #1791 šola vožnje (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1791 zaprt |
| popravek #1837 Chamarel realizem (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1837 zaprt |
| popravek #1843 Sakhir realizem (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1843 zaprt |
| popravek #1845 Envalira (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1845 zaprt |
| popravek #1898 notranjost tiger (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1898 zaprt |
| popravek #1899 notranjost superkombi (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1899 zaprt |
| popravek #1900 notranjost skorpijon (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1900 zaprt |
| popravek #1901 notranjost zmaj (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1901 zaprt |
| popravek #1902 notranjost tornado (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1902 zaprt |
| popravek #1904 notranjost zrcalni (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1904 zaprt |
| popravek #1906 notranjost skobec (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1906 zaprt |
| popravek #1910 notranjost tur (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1910 zaprt |
| popravek #1912 notranjost vran (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1912 zaprt |
| popravek #1913 notranjost vidra (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1913 zaprt |
| popravek #1610 Trebević (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1610 zaprt |
| popravek #1661 Stavrovouni (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1661 zaprt |
| popravek #1663 Livorno svetloba (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1663 odprt |
| popravek #1701 El Castaño (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1701 odprt |
| integracija ZMAJ (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| integracija TORNADO (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| integracija ŠKORPIJON (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| promet #1314 in #1315 (22. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #1314 odprt; #1315 zaprt |
| #1877 telefon: sence in svet, spor z main (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1877 odprt |
| #1661 Stavrovouni: spor z main (menu-data) (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1661 zaprt |
| CI trebevic #1610 (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1610 zaprt |
| spor proge-3 #788 (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #788 odprt |
| #1662 orodje delo-seznam (22. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #1662 zaprt |
| #1843 Sakhir pregled (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1843 zaprt |
| Sveženj P3 avti (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Sveženj P2 skupna koda (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| spor z main: #1663 in #1594 (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1663 odprt; #1594 združen |
| obcestje B3 (#1540) (22. 12.) | `grafika/obcestje-b-3` | — | d23f90aff (22.12) | 2 | #1540 zaprt po odločitvi uporabnika (odveč) |
| PR #1627 seznam nalog drug račun (22. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #1627 odprt |
| Naloge na tabli #382 (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Envalira: pregled do pripravljeno (#1845) (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1845 zaprt |
| Partyslo koordinacija (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| #1582 Quezaltepeque rastje: spor z main (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1582 odprt |
| paket avtov: MIŠKA, SOKOL, SKOBEC, LISICA, MODRAS, (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| pregled: #1537 obcestje B (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1537 odprt |
| pregled #1330 pregled voženj (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1330 odprt |
| pregled #2096 sveženj avtov (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2096 zaprt |
| pregled #1595 trki M2 (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1595 zaprt |
| pregled #2063 sveženj P2 skupna koda (22. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2063 odprt |
| pregled #1754 Vršič širina (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1754 odprt |
| popravek: #1081 Kildare, ploščad boksov (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1081 odprt |
| grafika: Llogara – koda (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti |
| koda: #1356 svež main (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #1356 odprt |
| pregled: #2062 šola vožnje (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2062 odprt |
| pregled Livorno #2127 + Isalo #2126 (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2127 zaprt; #2126 združen |
| koda: #1356 popravki po pregledu B254 (23. 12.) | `popravek/1356-hise-potok-2512` | — | b15a7bffd (23.12) | 2 | popravki za #1356; proge so izbrisane |
| pregled: Kotor a8e2c0a + #1356 b15a7bf (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #1356 odprt |
| Osvežitev #2184 Isalo faza 2 (spor z main) (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2184 zaprt |
| Dokumenti #2229 Koli in opis #2239 (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #2229 zaprt; #2239 zaprt |
| Pregled #2245 svetlobni krogi ponoči (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2245 zaprt |
| Ponovni pregled #2242 Štajerska (1a6e97c) (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2242 zaprt |
| Trki C3 hitrejše izvlečenje (#2252) (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #2252 zaprt |
| majhni spori #2245 #2248 #1422 #1191 (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2245 zaprt; #2248 zaprt; #1422 zaprt; #1191 odprt |
| #2164: premik skale na Rastru 1920 m (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #2164 zaprt |
| Trki: spori #2148, #2153, #2155 na novi glavi #1932 (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2148 zaprt; #2153 zaprt; #2155 zaprt; #1932 združen |
| #1356: spoj svežega main (23. 12.) | `zbirna/proge-15-a` | — | e23a3852f (23.12) | 2 | #1356 so nove proge, te so izbrisane |
| Pregled faza 3: Koli (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Pregled trki: C5 #2151 + C7 #2162 (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov. PR: #2151 zaprt; #2162 zaprt |
| rdeč main: lod.test.js Spa (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| zbirna veja trkov C (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti |
| Pregled: Rastro, table CURVA (23. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| trki: potiskanje, manj vrtenja (23. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti |
| pregled: llogara faza 3 (24. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| pregled: K126 pokrov FORMULE (24. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| Trki: potiskanje manj po svežem main (24. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti |
| P320 Pikes Peak demo 3 (24. 12.) | `slike/pikes-demo-3-2412` | — | c282535ba (25.12) | 2 | demo presežen z novejšimi Pikes |
| P325 nove proge #1369 (24. 12.) | `popravek/matebeng-lestvica-2512` | — | a2ee2ecab (25.12) | 2 | nove proge #1369 so izbrisane (#2473) |
| P320: Monaco spoj za main (24. 12.) | `proge/monaco-demo-4-2412` | — | aec2ad2b1 (24.12) | 2 | presežena z novejšim Monakom |
| Spoj #788 + majhni-10 (25. 12.) | — | — | — | 2 | brez commitov, ni česa prevzeti. PR: #788 odprt |
| garaža: delavec za slike (malenkosti) (25. 12.) | — | — | — | 2 | pomožno delo ob slikah |
| Pikes Peak 5, velika posodobitev videza (25. 12.) | `proge/pikes-demo-5-2512` | P18 pikes | e01330ae2 (25.12) | 2 | presežena z novejšimi vejami Pikes; progo dela P18 |
| Monaco 6, velika posodobitev videza (25. 12.) | `proge/monaco-demo-6-2512` | P18 monaco | 7c502f8f7 (25.12) | 2 | presežena z Monaco 7 in P18/P26 |
| Pikes Peak 6, meja v hribu in osvežitev za igro (25. 12.) | `poskus/pikes-skale-2712` | P18 pikes | 94b8a958f (25.12) | 2 | 75 % na main; manjka samo vrstica preskusa, progo dela P18 pikes |
| pregled: garaža brez dvigala (25. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| neodvisen pregled B (Medeu, Tapini, Bathurst, Ella (26. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
| pregled C: trki nadgradnja (26. 12.) | — | — | — | 2 | enkratna seja (pregled, spor, osvežitev ali koordinacija), brez commitov |
