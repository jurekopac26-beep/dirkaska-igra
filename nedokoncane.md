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

## Varno za arhiv

Samo seznam: nobena seja ni arhivirana, zbujena ali spremenjena.

- Naštete mirujoče seje (po 25. 12. 19.48 UTC), pregledani zadnji dogodki: 21, varnih 16, ne še 5.
- Starejše mirujoče seje: 1554; brez sledi nenaloženega dela 1434 (od tega 171 samo po povzetku seje), ni preverjeno 120.
- Pri starejših dogodki seje niso prebrani: preverjeni so commiti na originu (vrstica seje v commitu), veje in commiti iz povzetka seje, tabeli zgoraj in vrsta seje. Nenaloženih datotek v vsebniku tak pregled ne vidi; po arhiviranju se vsebnik sprosti, prepis seje ostane.
- Pri »ni preverjeno« pred arhiviranjem preberi zadnje dogodke seje.

### Naštete seje

»Nenaloženo« = koda, test ali dokument, ki je ostal samo v vsebniku seje (tudi v začasni kopiji). Manjkajoča poročila, slike in meritve se ne štejejo; navedeni so v zadnjem stolpcu.

| ID seje | naslov | veja | SHA na originu | nenaloženo | varno | kaj manjka / kam |
|---|---|---|---|---|---|---|
| session_01WbgGzuD5t7AufmMCRWy8in | pregled C: trki nadgradnja | — | — | ne | da | pregledi objavljeni na #2308 |
| session_01WbgGztQ1CQRrf9H7QQTEnJ | neodvisen pregled B (Medeu, Tapini, Bathurst, Ella 2) | — | — | ne | da | sodba pregleda ni bila objavljena; v repozitoriju je seja samo brala |
| session_01WbgGzsmZhqEL9yKL9ftr5Z | Šipka, videz kot v resnici | `proge/sipka-videz-2512` | c046a1458 | ne | da | koda na main/krog16; manjkajo le zadnja preverjanja in slike |
| session_01WbgGztiyCtiEEMcrj6vkna | Kanaba, videz kot v resnici | `proge/kanaba-videz-2512` | 4c66caeab | ne | da | koda na main/krog16; zadnji popravek se ni zapisal (napaka pred prvim zapisom); manjkajo slike in predaja |
| session_01WbgGzrmcewtuF9jPNXZAdJ | table CP, štart in cilj bolj realistični | `slike/table-start-2612` | f6dc53593 | ne | da | samo slike, na veji |
| session_01WbgGzu3m4HzLdwi4UMDuzL | spojlerji: štirje na vseh vozilih | `garaza/spojlerji-2612` | ec0989199 | ne | da | prenesti v P2j (garaza/spojlerji-P2j-0101 je na originu); manjkata preverjanje in novejše slike |
| session_01WbgGzsxjQzS5WeaLruMcQ7 | velika vozila #685 (5 novih) | `avti/velika-vozila-b-2612` | d9969fb94 | ne | da | vodi PR #685 (drug račun); manjka le poročilo o brskalniških testih |
| session_01WbgGzsVv7ApMQK2PVL5jGm | Santo Antão 2: še bolj podrobno | `proge/santoantao-videz2-2512` | ed6879fc0 | da | ne | samo v začasni kopiji: js/world-santoantao.js, jarek ob cesti le ob zidu, delež skale na obcestnem traku, pogoj najnižje stopnje; prenesti v P18 santoantao |
| session_01WbgGzrBiSuE4GiB71UDPZS | Amortizerji na travi in pesku (partyslo) | `zbirna/krog16` | 8ded6cec3 | ne | da | koda na krog16; premik vrstice v js/render.js in primerjalne slike niso bili narejeni |
| session_01WbgGzuMhoS5jNEqyswTDPM | Chapman 8, še bolj v detajle | `proge/chapman-demo-8-2512` | 94f80c89f | ne | da | koda na main/krog16; manjkajo slike, meritev hitrosti in poročilo |
| session_01WbgGzquLDGpeYP9xtwn85P | cestna površina 2, močneje | `zbirna/krog16` | 99062d80b | ne | da | koda na krog16; zastarela trditev v docs/realizem/cesta-povrsina.md ni urejena; slike/cesta-b-2512 10bb3a24b |
| session_01WbgGzuFJ6YBRxwXCppBtkj | Kildare 2, še bolj podrobno in ograja | `proge/kildare-videz2-2512` | 15c3fa2c1 | da | ne | samo v začasni kopiji: js/world-kildare.js »kdLit = 0;« pred kdBuildings (ista prižgana okna ob vsakem obisku), na main/krog16 manjka; številka v docs/proge/kildare.md; prenesti v P18 kildare |
| session_01WbgGztrrUNnYPkdXkCZnZ5 | Porto Moniz 2, še bolj podrobno | `proge/portomoniz-videz2-2512` | 19449fc20 | ne | da | koda na main/krog16; cenejša pot za nizko kakovost ni bila napisana |
| session_01WbgGzsFNFKsnUFE5mgvtfL | Ghoufi, videz kot v resnici | `proge/ghoufi-videz-2512` | 7a167dd6c | ne | da | prenesti v P18 ghoufi; v začasni mapi le poskusni senčilniki; slike caeea4b73 |
| session_01WbgGzveabJqBZSCLEyQ5ox | Ujarrás, videz kot v resnici | `proge/ujarras-videz-2512` | d8b57bee1 | ne | da | koda na main/krog16; manjka rezultat preskusa pomnilnika in poročilo |
| session_01WbgGzujah6PMx33Eg4HJsX | pregled: garaža brez dvigala | — | — | ne | da | dopolnitev pregleda (rastje) ni objavljena; v začasnih mapah le merilni poskusi |
| session_01WbgGzrX2ZZD6X4W4WZvkaA | štirje deli b, večje razlike in vidni deli za TITAN | `garaza/stirje-deli-b-2512` | 1fe82140d | ne | da | prenesti v P2h; manjka preverjanje prileganja delov in slike |
| session_01WbgGzr6tEwzBWpxRPmbH9T | Katu-Jaryk, videz kot v resnici | `proge/katu-videz-2512` | 2d2529d13 | da | ne | necommitano: js/world-katu.js (+8 −1), ktGrassLook: tla do okoli 110 m v barvi daljne doline, mehkejše grbine na kamnu; slike d3191814a |
| session_01WbgGzt7T38uR44igp3J9Bh | trki, nadgradnja po M3 in M4 | `zbirna/krog16` | 10c7c003f | da | ne | lokalni commit 5dcfe1747 (trki, drugi krog) ni na originu; necommitano js/core.js, js/render.js (dentBare), testi trkov, docs/sipe-tabela.md, tools/trki/stopnje.mjs in stopnje-udarci.json; za P11/P22 (zavarovano: trki) |
| session_01WbgGzsrFinVNanPDuUqZqV | skupna grafika, rastje | `zbirna/krog16` | 28bd90c23 | da | ne | necommitan nov test tests/browser/rastje-teksture.test.mjs (sproščanje skupnih tekstur rastja); na originu ga ni |
| session_01WbgGzryABYPkLe8ZkPpTRf | Poškodbe vozila ob trkih | `poskus/pikes-skale-2712` | c887ae3ed | ne | da | vrstice kode so na main/krog16 |

### Starejše: ni preverjeno

| ID seje | naslov | veja | SHA na originu | nenaloženo | osnova |
|---|---|---|---|---|---|
| session_01WbgGzrLcV1YZYkJPijfRp4 | Preverjanje spremenljivke okolja (kratko) (03.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzrSVD64dPMVMgKi7Wd | Neprekinjeni pogovor brez stop/play (05.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzqvH1hBKBYowNpJm6n | Dodelava Giza #1212 (partyslo, 9. 12.) (08.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzt9QraxYdanTW5KpDc | Izletna cona Montréal #1373 (08.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzs6wkSwju1ze3wbJnS | Promet: regije zbirna (#1402) (08.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzuZQWbnLgqwZJ6Utb9 | Tapini: cisterna #955 (08.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzro1F829fBmdAKBwiR | Združevanje — vrsta za main (8. 12.) (08.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzv1Z8t32cbHxHV3sTY | Hiva #1598 dodelava (09.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzrFhKcosqxcAVJQm6C | Dodelava Tatev #1371 (partyslo, UKAZ 2.00) (09.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzre6wzdsoEBkCy5qs8 | Vprašanja za račun (16.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzt9LeGemzptZCsEc1x | Partyslo do 22.00 (19.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzuKTcs7JB2SLFdYNv6 | grafika: Kotor – slike za odločitve (23.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzvUXc95GeFEsnJ3psv | grafika: Rbring – slike za odločitve (23.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzrHJ4amCumSciCugxk | grafika: Rastro – slike za odločitve (23.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzskesncKkopXHoAmx5 | grafika: Isalo – slike za odločitve (23.12.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzvKEWLcN8RKL3SKLse | #1052 Realizem S5: preostalih 25 testov (partyslo) (26.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzrXrfFidNEp9Jkrkhf | AAA V2: daljni impostorji (partyslo) (26.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzsH1UjcVdV4Zv4VvsH | Kartici: ena proga Anglija in Maroko (partyslo) (26.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzuA4KrNeDh4LWdPDpv | #1130 Zbirka AAA: celoten krog na 72aa6c9 (partyslo) (27.11.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzt7x3MRp8YpKXWicYF | Izris zemljevidov 2a: Sani, Irohazaka, Mulholland, Beartooth (29.10.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzu2k2wam9NwLNaoisF | Nove proge 1B: Bâlea, Romunija (31.10.) | — | — | ni preverjeno | brez sledi na originu |
| session_01WbgGzv28r8EgY2HgeeNwtf | P47 pregled PR 1690–1714 (10.12.) | — | — | ni preverjeno | seja ni mirujoča |
| session_01WbgGzqz3Egd2FVfHD1WSMP | popravek #1910 notranjost tur (22.12.) | `notranjost/tur` | a7c546d07 | ni preverjeno | seja ni mirujoča |
| session_01WbgGzr7BMrHzFyhuezM32F | Koordinacija partyslo 9. 12. (predaja 19.40) (09.12.) | — | — | ni preverjeno | seja se je ustavila z napako |
| session_01WbgGzrrXp62n6E1BR7gjdJ | Ljudje ob progi #785: šest dejavnosti v ozadju (partyslo) (18.11.) | — | — | ni preverjeno | seja se je ustavila z napako |
| session_01WbgGzt5aAYztoTzorTx548 | Ljudje ob progi #785: pet skupin (partyslo) (18.11.) | — | — | ni preverjeno | seja se je ustavila z napako |
| session_01WbgGzrK6D6tJ37HTVksoTJ | USTAVLJENA (omejitev porabe, predano model2.38): Pregled garaže (part… (26.11.) | — | — | ni preverjeno | seja se je ustavila z napako |
| session_01WbgGzrKXkgMVvyVndLCwqf | Fizika: nov način vožnje, stikalo (partyslo, fizika-nova-0512) (05.12.) | `fizika/nov-nacin` | a8e2ad486 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzuNcsGcV4jLC5Te3Wo | Ljudje ob progi: 5 skupin + 6 dejavnosti v ozadju (partyslo) (18.11.) | `ljudje/skupine-dejavnosti` | c8b52a554 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzr7CbG1Pyx92NCJQZ5 | Telefon #1660: združitev in sence/svet (partyslo) (22.12.) | `telefon/sence-svet` | 3515c31d3 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzsmUzNEcSkhAcM6Q53 | USTAVLJENA (predano model1.46): Grafika AAA Srednji 1 (partyslo) (26.11.) | `grafika/aaa-g0-v1` | 22f99cc32 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzvcdGqG8Yxavdz6UzZ | Garaža: barvanje po plošči an_barvanje (O-27-12) (27.11.) | `grafika/garaza-barvanje` | 5edc72448 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzsGGaCcWwcvjbRjVJR | #663 Najboljše vožnje: prevzem, svež main, testi (partyslo) (27.11.) | `zbirna/svezenj-8-12` | 802ad01d6 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGztjCbGSqbGZ5iQqa5Q | Trki #608 – preverjanje z agenti, slika fizika-5, končni krog (po pre… (29.11.) | `fizika/zavetrje-poln-plin-bt` | 5159397b8 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzuvcDzJ9U9irCSvSLJ | Stanje teka in guzve (29.11.) | `main` | 0e4290b87 | ni preverjeno | seja se je ustavila z napako, commiti so na originu |
| session_01WbgGzuXWAR8BtRhy5qkwAL | #1235 Dodelava Krásna Hôrka: spori, svež main (partyslo) (02.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztQvkSKCzZBxbCuxkY | #1240 Dodelava Kotor: rdeč krog (partyslo) (02.12.) | `zbirna/krog16` | 91a08c701 | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztiyhRUmFNnaTjhznD | #1259 Dodelava Gudauri: rdeč krog, svež main (partyslo) (02.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrmBMiLbkEuLYPDvRp | Zbiranje vprašanj (10.30 · 14.30 · 23.00) (03.11.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzugpzokFB7dshURN8n | #1369 Proge-15 B: priprava za spoj (partyslo) (04.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztxcFCNTkzGCEv42P3 | Dodelava Tatev #1371 (08.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrkSTeTqsBfvmM7asA | Dodelava #1517 (08.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzugj3x3Pm8e9Gzv5To | Dodelava #1250 (08.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrFDnpDhvDi9HVQxbh | Promet: manj klicev risanja #1419 (08.12.) | `zbirka/promet-30-11` | fd44e59aa | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzurj4ftZf2Zs58kuxJ | #1622 zbirna grafika ožji krog (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrKyJCJ2z53PT86ByB | #1649 promet zbirna (partyslo) (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzs56sPkXWW3dFp8WG4 | #1639 Rio do Rastro realizem (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzuRHrZDbx4L31X1sY6 | #1391 Trki M1 jedro (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztzy8KHmc9vAqPQwep | #1077 30 avtov na raven kolibrija (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzv3XSiYazuPeHQFFSk | #1665 Dodelava Meteora (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztsYeh7CBKP5xVLQEE | #1451 optimizacija world-gore (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrQgKLaVNvtD7wiU1H | Računske odločitve (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzuRDPZ2kFoEBRtCE8N | #1622 zbirna grafika 8. 12. (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztebHEhzg1eHY9c8q8 | #1419 promet risanje (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrQMEBEo8DtnHnRwqc | #1504 Bvumba (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzuDzCwgJzr5QsPNEGo | Furka #1252 rdeč CI (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztoyLXchLvMJZTUwMF | Montréal #1664 2. krog (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzr9i9dbCWanPFR8btj | Aguascalientes #1608 dodelava (09.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrG7NwNLwz5ijHrsZY | Gudauri #1259 rdeč CI (09.12.) | `zbirna/noc-0912-c` | c39c8a049 | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzuU9FfBuLy4xCdKaqY | Seznam 17 prog do 70 za potrditev (partyslo) (18.11.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzsVofnURPbNY5E6uvv | Partyslo session coordination (19.11.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzutL3nXJz8EYk8oBfL | #1275 testi zamrznjene ven (22.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrCgF7SYPabwFAYXNd | grafika: Envalira – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzuaXF1Lq7oQ8L6AahF | grafika: Nring – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzsV3XYWgmNDSBNjQPT | grafika: Tuzla – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzsaUTZV3UUWsGf6DkA | grafika: Llogara – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzvWzBsMxQLnj8vcCuK | grafika: Livorno – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzsPKEr6kn1CTH261aA | grafika: Medeu – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzun61aJYn7LXbVB83o | grafika: Seoul – slike za odločitve (23.12.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrS6Pi5HpHQR8P4AV9 | Okoljska konfiguracija (26.11.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGztWCGL37owwxEKoNKH | #1080 Zbirna realizem 15: svež main, testi (partyslo) (27.11.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzuNcsqpgbDDoGYagkV | Več agentov hkrati (29.10.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzrwkM77tDvE9JMNxia | Seja delovni čas 180h - 250h (29.10.) | — | — | ni preverjeno | seja čaka na odgovor |
| session_01WbgGzvKSuWQ1zwsriUeSkM | Pregled vožnje 2: cusco–hiva (partyslo, O-1-24) (01.12.) | `pregled-voznje/2` | c65cdc104 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuQFMVGLb3G3D8XLv1 | Dirkaska igra koordinacija (02.12.) | `optimizacija/krasnahorka` | d235a7d7c | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzs5M1FNeHoHufyHHuz | #1244 Dodelava Santo Antão: spori, svež main (partyslo) (02.12.) | `zbirna/krog16` | b32e8f5b6 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztjUxrAWMMXvzkQNyB | Trki prevzem od drug račun (04.12.) | `zbirna/krog16` | 277b9f13e | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvS1Z2W9hZG1dLihg6 | Fizika: nov način vožnje, stikalo – predaja 5. 12. 20.40 (partyslo, f… (05.12.) | `fizika/nov-nacin` | 4fed13e88 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuTjCYmDGCdio8PYn2 | Grafika: zbirna AAA V3′ (#1585) (08.12.) | `zbirna/grafika-chase-ostanki` | c9d0973d4 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztgWd4TB3Ru1Edaczy | Promet #1314, #1315, #1317, #1322: na svež main (partyslo, 8. 12.) (08.12.) | `promet-ja/osnova` | 36032afc8 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztJwLEQxqsE3sLo9ER | #1596 trki okvare (partyslo) (09.12.) | `zbirna/krog16` | bade210fa | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzv5CtsUeJfx8Si1uNz | #1587 Nürburg realizem (09.12.) | `claude/nring-gledalci-11-12` | 787c424a3 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsJwZpBU56k4vFrMKg | #1613 menijski test v treh delih (09.12.) | `zdruzevanje/val-1` | 120a8d1b2 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsBTrCe8LHeaneVmHj | Združevanje 9. 12. (UKAZ 10.50) (09.12.) | `main` | 277f6b87d | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztkdB7zYbpwDCcecBu | #1297 Arifjan (09.12.) | `zbirna/proge-15-b` | b4d41da66 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuZTzSuYwnBqXJ8iLL | #1083 + #1383 + #1386 testi in CI (09.12.) | `pravno/ci-diff` | 395a32ca6 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzqrMsUtie2qfuggRRX | #1519 garaža posebni 2 (09.12.) | `garaza/detajl-posebni-2` | 6d92677be | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzty9F3CDGRpYKmtSrY | Porto Moniz #1254 rdeč CI (09.12.) | `dodelava/portomoniz` | 0f55a962b | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvUEjT6eSWbZzBgAcW | Telefon #1397 #1415–#1427 (09.12.) | `telefon/zbirna` | 839e67630 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsnrLHe9oPSZNTmCVA | #432 Ljudje ob progi: človeška postava, dokončaj (partyslo, model ult… (10.11.) | `ljudje/izbira-17-11` | 165ae0f0d | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztqQABK1Lmk78FSEgK | Nova proga 1.0: Aguascalientes, Mehika (partyslo, linija A) (13.11.) | `main` | 3f48c4bcf | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvUPAt6UqEKBjZMmjt | Realizem: gozdne in jezerske prave proge (partyslo) (19.11.) | `realizem-gozd-jezera` | 39cc31551 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzriWrkbgcfS8tMKPxf | Realizem kamere za avtom: obalne in otoške proge brez paketov (partys… (19.11.) | `realizem-obalne-proge` | 514b0a0de | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztHtaaEVffc2ryMtRq | Grafika kamere za avtom: skupina 4 (Suzuka, Bâlea, Katu-Jaryk, Los Ca… (19.11.) | `main` | 095099670 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsEuDaeoqZXjY1J7cJ | Grafika kamere za avtom: druga skupina pravih prog (partyslo) (19.11.) | `main` | 91abf702a | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsW53axF1hwC3GHD5D | Podatki za nove proge (19.11.) | `main` | d967f24b6 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuBcLLrsBniCLQS1HN | PR #1585 zbirna grafika chase: preverjanje in slike (21.12.) | `zbirna/grafika-chase-ostanki` | 14282d036 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzt7bxBEW6XpbT1Tuj7 | PR #1275 zamrznjene ven iz testov (21.12.) | `zamrznjene-ven` | 73237cb8d | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzskiMqtfwNUB2cBJUm | PR #1660 zbirka telefon: konflikti (21.12.) | `telefon/zbirna` | 9ef48af49 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuiqYUEECqQDv3huzZ | PR #1365 Tapini testi: konflikti (21.12.) | `test/tapini` | f55e3063f | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzrTDN1cjdEEvieYkua | paket avtov: MIŠKA, SOKOL, SKOBEC, LISICA, MODRAS, VIDRA (22.12.) | `zbirna/avti-partyslo-2212` | a30a43f7b | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvGmfw9EykKtMSi2ru | #1647: izloči #1563 (22.12.) | `zbirna/optimizacije` | 088b1af0e | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvGW3xT6B4J3GJo1jD | Makadam: mehki prehodi in sled na asfaltu (#1077 p3) (22.12.) | `grafika/makadam-prehodi-sled` | 863c8537b | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsNStwTJ5S8jiRWdie | Tapini: izjema v testu lestvice, PR #1365 (partyslo) (22.12.) | `test/tapini` | a74bac325 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsMLBSBWcG34rcUccR | Hot lap v 1.0, PR #1191 (partyslo) (22.12.) | `hot-lap` | 8b2409d39 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzv88kmVh93xRuF8ghM | Rastro faza 3 (23.12.) | `dodelava/rastro-faza-3` | b8156e64f | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztpT7oYoGbpfwqbUVZ | grafika: Nürburg, druga faza (23.12.) | `zbirna/krog16` | 51b8d929f | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztCcazFhrejfJacSa1 | grafika: Silkeborg #2137 ostanki + slike za odločitve (23.12.) | `slike/silkeborg-2312` | d67150db4 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvD9dViUcsShT3mJnX | koda: Zandvoort – oprijem trave in zidovi gum (#2091) (23.12.) | `zbirna/krog16` | cae5765cc | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzrGiLLwT1w95VaM7nw | popravek: #1275 vrnitev testov prog, ki ostanejo (23.12.) | `zamrznjene-ven` | bf3ec5a1b | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzrNeX9UcgeEDAr8pCx | Nova fizika: združitev z main in primerjava zdaj/potem (25.12.) | `fizika/nova-pesek-2712` | b6534549f | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvUZq1D5379AFiuUeX | #1124 AAA SR4a: svež main, testi, slike (partyslo) (26.11.) | `grafika/aaa-sr4a` | 0849e42ed | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzv7Z3Y4LwnmtJC1YBj | #1099 Tuzla grafika: do main (partyslo) (26.11.) | `zbirna/krog16` | e947d6a87 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzvcmCVExpFBd381LGD | #1100 Lombok grafika: do main (partyslo) (26.11.) | `zbirna/krog16` | e76647bd8 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsaRynEE8ShSxi2YBa | AAA H1″: barvna korekcija za šibke telefone, kartica (partyslo) (26.11.) | `grafika/aaa-h1` | 96ea3d456 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGztoe1828oULBKuUZzC | #679 Samodejno zaviranje: prevzem, svež main, testi (partyslo) (27.11.) | `zdruzevanje/val-2` | 134f7f81d | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuMg4pXKZh9b95ckJL | #688 + #672 Svetovna lestvica: prevzem, svež main (partyslo) (27.11.) | `zdruzevanje/val-2` | d9613e76a | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzuucSLX2WP19SBmRYa | #1130 Zbirka grafika AAA: preostali testi, svež main (partyslo) (27.11.) | `zbirna/grafika-aaa-26-11` | c2e40f7a3 | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzv7LeQRZfsJiF1x8S5 | #1092 Stavrovouni: »Gradnja in objava«, svež main (partyslo) (27.11.) | `proga/stavrovouni` | 1fceb27ba | ni preverjeno | seja čaka na odgovor, commiti so na originu |
| session_01WbgGzsYGkT7gLTQDwdzavY | #1169 Kamera 1: svež main, spori, testi (partyslo) (28.11.) | `meni/kamera1` | adb1e0b09 | ni preverjeno | seja čaka na odgovor, commiti so na originu |

### Starejše: brez sledi nenaloženega dela

| ID seje | naslov | veja | SHA na originu | nenaloženo | osnova |
|---|---|---|---|---|---|
| session_01WbgGzqqsrYn2PjqwsSMcj6 | podvozje/vidra (22.12.) | `deli/mesta-vidra` | 078186839 | ne | že narejeno |
| session_01WbgGzqqv5fEWt4SDvc4suc | Crystal Palace: jezero čez cesto (popravek) (06.11.) | `vrsta/405` | 8cbd3ef01 | ne | commiti na originu; na main |
| session_01WbgGzqrCSnGdnZKDLDL53p | masina/tornado (22.12.) | `masina/tornado` | 5b9e22637 | ne | commiti na originu |
| session_01WbgGzqrFg6ep4MAvY8MBiE | PREGLED #1337 Seoul križišče (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqrUKftVT8ppdGBSrA | popis: Killarney (killar) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqrXJMaFxNh7Xdu39Q | Trki #608 – spoj main in fizika-6 (po predaji a176535) (28.11.) | `fizika/zavetrje-poln-plin-bt` | 26d2b1da0 | ne | commiti na originu |
| session_01WbgGzqrkwVfCRmz5dTdyL3 | Koordinacija partyslo (predaja 6. 12. 16.30) (06.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqrxqrVqEdEngniBaq | popis 200 m: Krásna Hôrka (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqs62M9mhvuokE2tqK | Programi na čakanju (03.11.) | `main` | e60d373e0 | ne | commiti na originu; na main |
| session_01WbgGzqs8W749sSXrpjPU2w | Pregled kode #355 #226 (06.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqsCEXoGJUZWnQz7cT | popis: Aguascalientes (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqsLAYyGSPqsmpMgCx | #1122 Meni uvod 8 prog: glasba, neodvisno od #754 (partyslo) (26.11.) | `nove-proge/meni-uvod` | b9d59bbf0 | ne | commiti na originu |
| session_01WbgGzqsMeRgfzYxoJ6c95i | #379 v test: spoj svežega main in povezani testi (07.11.) | `main` | a41cea385 | ne | commiti na originu; na main |
| session_01WbgGzqsPdbP8iqmC9xjUmf | grafika: Kildare, druga faza (23.12.) | `dodelava/kildare-faza-2` | a5e0f393a | ne | commiti na originu; na krog16 |
| session_01WbgGzqsS7E4PXrDBnefrTu | Portobelo podaljšava (#1684) (22.12.) | `zbirna/krog16` | 8a5c27cf7 | ne | commiti na originu; na krog16 |
| session_01WbgGzqt9mbGKXC2P4KSguS | popis: Koli (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqtaZoMQmn6mhmHYK2 | popis: Porto Moniz (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqu7aFejKMaUNaEyYo | #1048 Kronometer na vseh progah: do main (partyslo) (26.11.) | `kronometer/vse-proge` | 6c934da3f | ne | navedena veja ali commit na originu |
| session_01WbgGzquUQKVKH58hiizeJw | PR #1610 Trebević: konflikti in testi (21.12.) | `zbirna/krog16` | 5fae9e152 | ne | ni potrebno; na krog16 |
| session_01WbgGzquZ7DYQrypfYbc2GF | grafika: Envalira #1845 razširitev z envalira-2 (23.12.) | `zbirna/krog16` | 30c75b559 | ne | commiti na originu; na krog16 |
| session_01WbgGzquda4bFJLsBQEoZ6c | #1843 Sakhir pregled (22.12.) | `realizem-popravek/sakhir` | 86c400d21 | ne | ni potrebno |
| session_01WbgGzquiHBuVbKEXrKQiYG | #1081 Boksi na krožnih progah (osvežitev) (18.12.) | `boksi/krozne-proge` | 610f3b8e6 | ne | commiti na originu |
| session_01WbgGzqv19k6HJVvdJgYBPt | trki C3: čelo zidu (23.12.) | `trki/c3-celo-zidu` | e9c62bfbc | ne | commiti na originu |
| session_01WbgGzqvDJQkc2oaAGYJ9QA | PR #1647 zbirne optimizacije: konflikti (21.12.) | `zbirna/optimizacije` | 0101a6195 | ne | navedena veja ali commit na originu |
| session_01WbgGzqvHWqSqhKX1H9qhZa | #2164: skala na Rastru stran od ograje (23.12.) | `slike/brezina-2312` | 7b4f75805 | ne | že narejeno |
| session_01WbgGzqvLEejBBCAvAvE72X | rešeni tekmec ~10 m nazaj (Tianmen zastoj) (23.12.) | `popravek/zastoj-resevanje-2312` | 2388fe30e | ne | commiti na originu; na krog16 |
| session_01WbgGzqvPi4jmLjs5psVhvY | PR #1702 Pikes dan dirke: dokončaj (partyslo) (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzqvPxQ1iM5pxfdvGD9 | Čiščenje odprtih PR na ~60 (partyslo, O-1-29) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzqvWeyBKj4v5NfVSoi | grafika: Mombasa – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzqveb9BkpRorDz7RrE | P321 menijske proge (24.12.) | `zbirna/menijske-proge-c-2412` | d214f2e95 | ne | commiti na originu |
| session_01WbgGzqvha8sRzHJ1rgwAq9 | Nova proga 1.0: Sogeri, Papua Nova Gvineja (partyslo) (13.11.) | `nove-proge/sogeri` | dd299581b | ne | commiti na originu; na main |
| session_01WbgGzqwBqTSjMPHreUCbBL | #1067 Kratko prvenstvo: slike in testi (partyslo) (26.11.) | `kratko-prvenstvo` | 9dfda54ee | ne | commiti na originu |
| session_01WbgGzqwDKbBnJUhu5q2xey | Proge: priprava podatkov B (partyslo) (19.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzqwJn5UZbqQQ8C9aDV | Pregled #2001 ZMAJ 85 (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqwPyp3VErp7Jk7WfG | PREGLED #1608 Aguascalientes (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqwoYbpViKf2rLGXN8 | popis: Rio do Rastro (rastro) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqx2BpL7cii6tnDG7q | grafika: Ujarrás – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzqx5fghnv4esN9ng8a | P44 pregled PR 1572–1617 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqxt2Y5mH45XdhHRTg | #1867 pravila O-8: spor z main (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqxu2qRR36KG4Jeqga | Portobelo, tretja faza (23.12.) | `slike/portobelo-faza-3` | 2d1a672ae | ne | commiti na originu |
| session_01WbgGzqxuWzXZQZKtQu5MML | PR #1684 Portobelo: dokončaj (partyslo) (22.12.) | `zbirna/krog16` | 1426b2cb6 | ne | že narejeno; na krog16 |
| session_01WbgGzqy3hekg4o77G85tSk | #1319 gneča: padle preverbe (22.12.) | `gneca/oddaljeni-tekmeci` | f6d2d7998 | ne | commiti na originu |
| session_01WbgGzqy8RHtkfrsURrBu9a | PR #1701 proga El Castaño: konflikti (21.12.) | `zbirna/proga-elcastano` | ca8877952 | ne | commiti na originu |
| session_01WbgGzqyQXdWn92W7Z86sLR | trki M2/M3 (#1595, #1596) (22.12.) | `zbirna/krog16` | 3f4c8695d | ne | commiti na originu; na krog16 |
| session_01WbgGzqykcti44sLSXukty1 | Predaja: združitev #285 (testne proge zamrznjene) (03.11.) | `main` | be9555d59 | ne | commiti na originu; na main |
| session_01WbgGzqyoqdUbHA63wQEtZP | #1116 AAA H0: svež main, testi, slike (partyslo) (26.11.) | `grafika/aaa-h0` | e0d50b0d7 | ne | commiti na originu |
| session_01WbgGzqywH9sC8UUWn1evS4 | #1254 Dodelava Porto Moniz: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzqz5xj6idRAas6CG2R | AAA V3′ (3): natančnejši teren ob cesti, okolje z DEM (partyslo) (26.11.) | `grafika/aaa-g0-v3` | 670934619 | ne | commiti na originu |
| session_01WbgGzqzL6ZzfULe7rFwuLC | popravek #1906 notranjost skobec (22.12.) | `notranjost/skobec` | 0f94044aa | ne | ni potrebno |
| session_01WbgGzqzWmPbn6GjHNGkfnP | PREGLED #803 Perf gorske proge (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzqzhvPCUH6kP4HkxJb | Kariera Atlas zemljevid (12.12.) | `ccr-28754ffe-43x6s0` | ed09588b9 | ne | ni potrebno |
| session_01WbgGzqzxYsmjXztkqA9i6i | popis 200 m: Tatev (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr151CKx8wU4chprW4 | Popravi PR 2 (#1610 #1587 #1254 #1248 #1081) (19.12.) | `boksi/krozne-proge` | 4862fb97f | ne | commiti na originu |
| session_01WbgGzr1VoMELrpyeoE2rrA | trki promet – modeli 1 (22.12.) | `popravek/1934-testi` | 0d66fe750 | ne | že narejeno |
| session_01WbgGzr1otjvLex3AezVGNy | #1478 Hakone: drevesa v daljavi kot Kanaba (partyslo) (05.12.) | `slike/optimizacija-hakone` | a791d369b | ne | commiti na originu |
| session_01WbgGzr2TM7oDTCf7WbhMZj | spor proge-3 #788 (22.12.) | `zbirna/proge-3` | 4a2aa6413 | ne | ni potrebno |
| session_01WbgGzr2Z3paNZJRgb8AK4m | integracija ZMAJ (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzr2mvyqvu2NHhf2c8t | Pregled #2003 zrcalni (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr2sPZ3hkoStbCpyWj | popis: Los Caracoles (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr2yqoSUBkfTNwQhDN | v-delu:partyslo zbirna pravno (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr325Xq2c1vAKb4jwM | popis: Lombok (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr35JHQhp1GmihqUCV | #1665 Meteora: odstrani spremembe Meteore (partyslo, odločitev 4.06) (09.12.) | `dodelava/meteora` | 00a156fd3 | ne | commiti na originu |
| session_01WbgGzr3KRj8CnbDVJZ3g1F | podvozje/superkombi (22.12.) | `podvozje/superkombi` | a5afae6b8 | ne | commiti na originu |
| session_01WbgGzr3XqT9pooGp2zsn2J | #1169 Kamera 1 zemljevidi, skupina 2 (partyslo) (27.11.) | `meni/kamera1` | 2320f9b7b | ne | commiti na originu |
| session_01WbgGzr3YpgHeTLyHXh3yJb | #1435 Katu-Jaryk zastarel (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr3izeDq98vDJhb3gN | grafika: Aguascalientes – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr47Z6hXhmT1g8iATn | AAA H2′ #1120 Kildare: do main (partyslo) (26.11.) | `grafika/aaa-e0-h2` | 815da3865 | ne | commiti na originu |
| session_01WbgGzr4GjbawMYMgfeuhfc | Tatev #1371 2. krog (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr4PRTYE9SPfsty31k | #1123 AAA SR1+SR2: svež main, testi, slike (partyslo) (26.11.) | `grafika/aaa-e0-sr1` | d9cdb08f5 | ne | commiti na originu |
| session_01WbgGzr4YMSyGwfy6hG9YPD | Osvežitev sporov #1845 #1789 #1275 #2043 (22.12.) | `podvozje/modras` | 1977eeea4 | ne | commiti na originu |
| session_01WbgGzr4YrAcBkCxcVP257m | Kotor, tretja faza (23.12.) | `slike/kotor-faza-3` | a4e7fcfdf | ne | commiti na originu |
| session_01WbgGzr4fYhh1kK2MxGhVyT | Nova proga 1.0: Canaries, Sveta Lucija (partyslo) (13.11.) | `nove-proge/canaries` | e6b42aac8 | ne | commiti na originu; na main |
| session_01WbgGzr5EmYKkhLeQKqpHAD | PREGLED #1245 Ngorongoro (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr5GWJxX7V2PeHnEjo | Svež main: #1562, #1477, #1474 (partyslo) (08.12.) | `optimizacija/pikes` | 6f82de399 | ne | commiti na originu |
| session_01WbgGzr5QCWpdSiyebnMd3d | popis: Cusco (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr5d5s4bgVg7J9rqeB | Dnevni PR pravil 9. 12. (partyslo) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr5xBP25fx3paQkEtt | Sovoznik: britanski glas v #402 (06.11.) | `vrsta/glas-bm-george` | 4626a21bc | ne | commiti na originu; na main |
| session_01WbgGzr5zAhoqfi4PLrn5SV | Test proge: Nürburg, Nemčija (#1193, partyslo) (02.12.) | `test/nring` | 6a7f30bf6 | ne | commiti na originu |
| session_01WbgGzr69qFMo5TYXBpmzzr | NOVE PROGEE (31.10.) | `ccr-097527bb-9u5usy` | b827bacb9 | ne | commiti na originu |
| session_01WbgGzr6L1ftBFo8b3CfxQG | Sveženj P2 skupna koda (22.12.) | `zbirna/svezenj-p2-skupna-koda` | a69c89117 | ne | ni potrebno |
| session_01WbgGzr6QDnyS1VcvJ1SW2W | P325 nove proge #1356 (24.12.) | `zbirna/proge-15-a-b-2412` | 8f733bf60 | ne | commiti na originu |
| session_01WbgGzr6qXEcNaiKFnxTZ3s | #1248 Dodelava Izoard: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr7NGDXRRXPWGmifrk | Šola vožnje T4b – mesto, streha pred kamero (20.12.) | `sola/mesto-2` | e5fd9b37b | ne | commiti na originu |
| session_01WbgGzr7aAv5nLzbRowqHNW | Izris zemljevidov 4b: Mount Hotham, Townsville, Marrakesh, Trois-Rivi… (29.10.) | `claude/meni-zemljevidi-izris-4b` | 9480f28c6 | ne | commiti na originu |
| session_01WbgGzr7v1eRS3jYCBvdpT4 | popis: Hiva Oa (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr87uaXk36mZ8Tkz8c | Združevanje 2 (samo lastni PR) (22.12.) | `main` | 97eae4e45 | ne | commiti na originu; na main |
| session_01WbgGzr8APov6oMbpRpFRQo | Izletna cona: Ella, Šrilanka (#1193, partyslo) (02.12.) | `manjka/ella` | 97ab90bce | ne | commiti na originu |
| session_01WbgGzr8Addu8LWqsKbWUaH | Koordinacija partyslo (predaja 5. 12. 21.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr8JZkfy26QPbAsESD | #1118 Zbirna Proge 4: fleet.test WebGL, CI (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr8L4Yh9rwEF517tpa | #1169 Kamera 1: zemljevidi, skupina 3 (partyslo) (27.11.) | `meni/kamera1` | f432be5f4 | ne | commiti na originu |
| session_01WbgGzr8VEsFqREqrxkVegi | Pregled #1643 (partyslo, UKAZ 3.00) (09.12.) | `kronometer/vse-proge` | eef6754c8 | ne | navedena veja ali commit na originu |
| session_01WbgGzr8obC5gLRjPqLa9xe | Zvoki okolja: glasnost v nastavitvah igre (#414) (07.11.) | `zvoki-okolja/koda` | a7cf50650 | ne | commiti na originu; na main |
| session_01WbgGzr8tJ65nQUjJxBhQmw | pregled #2105 krajši hitri krog CI (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzr94x7TU1EFcVn9QFi | Pregled PR #1859 Tuzla (partyslo) (22.12.) | `zbirna/krog16` | 09db8e152 | ne | commiti na originu; na krog16 |
| session_01WbgGzr9ENyJ9FSChcXHnXM | #1199 Dodelava Isuna: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzr9GrcvhH4rjTy7cz7 | PR #1661 Stavrovouni: konflikti in testi (21.12.) | `dodelava/stavrovouni` | 4204d08b8 | ne | ni potrebno |
| session_01WbgGzr9H74kg9VnDbrscFV | test memory na main (po #1932) (23.12.) | `popravek/memory-1932` | 5b7f655d1 | ne | commiti na originu |
| session_01WbgGzr9dgtJvJhrg7AGSTJ | Vrsta partyslo: svež main v #755, #770, #778, #785 (19.11.) | `main` | 6edad7013 | ne | commiti na originu; na main |
| session_01WbgGzr9q6wT7FzcETKr5ST | Grafika AAA SR2 (zaplate, razpoke) (26.11.) | `grafika/aaa-e0-sr1` | badab7646 | ne | commiti na originu |
| session_01WbgGzrA6xy8jVqFBZXhWGj | P325 nove proge #1369 (24.12.) | `popravek/matebeng-lestvica-2512` | 414d3c6f7 | ne | ni potrebno |
| session_01WbgGzrACvPZekKoyRJf6Fx | Dodelava Sosnová (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrADfUV5R7dT4aDHpb | popis 200 m: Isalo (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 isalo |
| session_01WbgGzrAo9N8YRR73jeNoJU | Realizem E2: Spa, Montréal, Livorno, Chapman, Bâlea (partyslo) (16.11.) | `realizem/e2-spa` | b6ccfa9d6 | ne | commiti na originu; na main |
| session_01WbgGzrBJA7y4iha4VjxmpR | podvozje/skobec (22.12.) | `podvozje/skobec` | 8dd45cb72 | ne | že narejeno |
| session_01WbgGzrBZXYDpYysTkjtDdf | Svež main: #1457, #1456, #1435 (partyslo) (08.12.) | `optimizacija/katu` | 8d7e2d9dd | ne | commiti na originu |
| session_01WbgGzrCMA2NHLdVavTWhyA | #1369 Zbirka proge-15 B: na svež main ali razdelitev (partyslo, 8. 12… (08.12.) | `zbirna/proge-15-b` | 96efc7601 | ne | commiti na originu |
| session_01WbgGzrCmTra8BGVsE1uCzr | MISIJE /144h (1/7) (29.10.) | `misije/06` | beeaf0eb2 | ne | commiti na originu; na main |
| session_01WbgGzrCsAUSFCExYDXGHbW | grafika: Livorno – koda (23.12.) | `zbirna/krog16` | b943bb903 | ne | commiti na originu; na krog16 |
| session_01WbgGzrCwsmeFC2LH9YPCSD | Pregled #1840 Los Caracoles realizem (partyslo) (21.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrD2aV7j3W692tF8GN | Ljudje ob progi: 12 prizorov (prednostno) (02.11.) | `main` | 53fc07af4 | ne | commiti na originu; na main |
| session_01WbgGzrD5Z6zk2zE6Xofws3 | #1878 makadam: sled C (partyslo) (22.12.) | `grafika/makadam-prehodi-sled` | 0e0564c24 | ne | commiti na originu |
| session_01WbgGzrD7JPdetnWYyZtNc9 | #1078 Obcestje ostale: spor z main (partyslo) (26.11.) | `zbirna/obcestje-2311-ostale` | a35a90603 | ne | commiti na originu |
| session_01WbgGzrDLRzyxMqecKyfBVV | #1079 zbirna Realizem 15 (09.12.) | `zdruzevanje/val-2` | f846f8f7b | ne | commiti na originu |
| session_01WbgGzrDUccSCtHP6Y5qoqz | grafika: rbring #2143 trije popravki (23.12.) | `zbirna/krog16` | 180529577 | ne | commiti na originu; na krog16 |
| session_01WbgGzrDaaPdsLaWbxyS8Vq | koda: Tapini #2090 – ostanki pregleda (23.12.) | `zbirna/krog16` | de78a04ce | ne | commiti na originu; na krog16 |
| session_01WbgGzrDg2MkE1vDectGBoL | Isalo, tretja faza (23.12.) | `dodelava/isalo-faza-3` | 244649b82 | ne | commiti na originu; na krog16 |
| session_01WbgGzrDhWX5mSo7TEhB532 | Tovornjaki #1173: prevzem po predaji (O-27-11) (27.11.) | `garaza/tovornjaki-bt` | 1ca8f7faa | ne | commiti na originu |
| session_01WbgGzrDiFrMEj1fREayDup | Mestne dirke s zanimivostmi (02.11.) | `ccr-67c8ebdb-8sdz1o` | 3e9057723 | ne | commiti na originu |
| session_01WbgGzrDsS5Laa6CiTAyojm | #1117 Pravila: rdeč fleet.test.js (partyslo) (26.11.) | `pravila/2611` | fabb4d658 | ne | navedena veja ali commit na originu |
| session_01WbgGzrDwtsVo399DEY3Pos | Realizem brez paketov #804, nadaljevanje: Kotor (partyslo) (19.11.) | `main` | edc096500 | ne | commiti na originu; na main |
| session_01WbgGzrE37FTSkY9kN1iKG5 | #1296 Gaub, Namibija (dokončanje) (18.12.) | `nove-proge/gaub` | 02d4e4651 | ne | commiti na originu |
| session_01WbgGzrE5qNakFHfmNRaXrX | Gradnik world-rbring #1453 (partyslo, UKAZ 2.55) (09.12.) | `optimizacija/world-rbring` | 87d6e9efb | ne | commiti na originu |
| session_01WbgGzrEuwh8Ae5PceC7qRX | Kildare, tretja faza (23.12.) | `slike/kildare-faza-3` | 3038d612f | ne | commiti na originu |
| session_01WbgGzrFHGoZsAvLBgUwxbC | #1629 + #1635 meni kamere (09.12.) | `meni/kamere-2` | 2e3270a31 | ne | navedena veja ali commit na originu |
| session_01WbgGzrFKjzUs1StDsLb1o9 | Preleti za 6 prog brez preleta (partyslo) (26.11.) | `preleti/sest-prog` | f90ab7e8d | ne | commiti na originu |
| session_01WbgGzrFRwQMBA3fugWXvLA | pregled #2169 trki C3 čelo zidu (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrFzftuaUrkwFdASWR | Optimizacije zbirna (7 PR) (08.12.) | `zbirna/optimizacije` | 4aaa32452 | ne | navedena veja ali commit na originu |
| session_01WbgGzrGGJoU5gqXXYCYe3i | Pregled #1838 Tatev realizem (partyslo) (21.12.) | — | — | ne | že narejeno |
| session_01WbgGzrGc8qEqq1m8vUzqHG | #1248 Col d'Izoard (18.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrHBMsecSLuNicQYVz | obcestje B2 (#1537) (22.12.) | `grafika/obcestje-b-3` | 5bc432f07 | ne | commiti na originu |
| session_01WbgGzrHViugATVYBzvbcVc | #1612 fizika cisterna teža (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrHi7DMznPPaKx1RZN | #1917 cisterna (22.12.) | `cisterna/lazja-prikolica-dez` | c6d437f34 | ne | commiti na originu |
| session_01WbgGzrHqoXNbdchU3PugkC | #1596 Trki M3: --dovoli baldy (semena) (18.12.) | `zbirna/krog16` | 1e1fc07cf | ne | commiti na originu; na krog16 |
| session_01WbgGzrHsYU8zg3NAXtYCHP | Trki C3+C4+#2252: osvežitev, hitrejši izvlek (23.12.) | `trki/c4-drsenje` | 5da4e1173 | ne | commiti na originu |
| session_01WbgGzrHv2AHo4c1FVeEfoZ | podvozje notranji blok: modras (22.12.) | `podvozje/modras` | e6a0e128b | ne | commiti na originu |
| session_01WbgGzrJ99yxf7TPLtPkwCN | #1149 Anglija in Maroko (Crystal Palace, Dadès): spori, svež main (pa… (02.12.) | `proge/izbira-anglija-maroko` | 350c0ab5c | ne | commiti na originu |
| session_01WbgGzrJGMjRSFwcNW49omp | #1365 test Tapini: preverbe (22.12.) | `test/tapini` | e7d024cfe | ne | commiti na originu |
| session_01WbgGzrJGrKA4VuN1sADt6F | grafika: Montreal #2130 drugi del popisa (23.12.) | `zbirna/krog16` | 9e0ca537d | ne | commiti na originu; na krog16 |
| session_01WbgGzrJHqMiw7fB8hMbbGi | P11 rdeč Fizika, AI in dirke (10.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrJN463nhAjVwGYYfN | Proge na main: zbirka proge-15 A (7 prog, na #1320) (partyslo) (02.12.) | `zbirna/proge-15-a` | 4d9287224 | ne | commiti na originu |
| session_01WbgGzrK6xH433H7qWre1z3 | #1098 Harju: opis PR po zelenem menu.test, svež main (partyslo) (27.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrK9vXFp7RQV6TFuBk | detajl/lisica (22.12.) | `podvozje/lisica` | 4093295f8 | ne | commiti na originu |
| session_01WbgGzrKCATeZygLqG8DYFf | Koordinacija partyslo 19. 12. (predaja 21.55) (19.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrKDAKEiahmDYHrL7t | #1094 Meteora: do main (partyslo) (26.11.) | `zbirna/krog16` | f206d0d67 | ne | commiti na originu; na krog16 |
| session_01WbgGzrKDtqXzT6t9QeZzEy | PR #1433 optimizacija Kildare: testi (21.12.) | `zbirna/krog16` | ab859b2f1 | ne | že narejeno; na krog16 |
| session_01WbgGzrKmPkgdJk41HQAx7d | stavbe: zamenjava vira Google (priprava) (23.12.) | `realizem-popravek/stavbe-vir` | 9cda4d329 | ne | commiti na originu |
| session_01WbgGzrKn8m86nvknmwJ4Me | 12.12: popravek rdečega main (12.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrKodG5EqAtFLpspf7 | P41 pregled PR 1374–1407 (10.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrLmAbtLrXhsQAkZE4 | #1356 Proge-15 A (osvežitev) (18.12.) | `zbirna/proge-15-a` | 3d6f6001d | ne | commiti na originu |
| session_01WbgGzrLo9k7rxcpTfT48nk | P14 Chapman dan dirke (10.12.) | `claude/chapman-dan-dirke` | 5e4626a6c | ne | commiti na originu |
| session_01WbgGzrLt7gkY9CofxPYvdQ | popis 200 m: Batangas (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrMXZPNaHcn8fV3YEt | Kildare #2125 + Envalira #1845: majhne najdbe v sliki (23.12.) | `zbirna/krog16` | 8df8ab54f | ne | commiti na originu; na krog16 |
| session_01WbgGzrMek9K8YSYgJio1Xx | AVTI /75h -90h (28.10.) | `claude/sleepy-newton-dlus7o` | 1d53643a9 | ne | commiti na originu; na main |
| session_01WbgGzrMjTQQapPXxLCTtGz | Proge partyslo: zbirna veja (partyslo) (16.11.) | `nove-proge/partyslo-zbirna` | fe11308a2 | ne | commiti na originu; na main |
| session_01WbgGzrMkhJCerdULrqk5j6 | PR #1596 Trki M3 okvare (21.12.) | `zbirna/krog16` | 0110808ba | ne | že narejeno; na krog16 |
| session_01WbgGzrMvro9bDU4Na7W1Bw | realizem sveženj (#2058) (22.12.) | `zbirna/krog16` | b4a4863ed | ne | commiti na originu; na krog16 |
| session_01WbgGzrN1qGE9F5SYTxPVDB | PR #1594 upokojitev treh avtov: preverjanje (21.12.) | — | — | ne | že narejeno |
| session_01WbgGzrNRtKiJFbkV81MWF9 | #1098 Harju: menu.test oddelek 8, svež main (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrNoT1gNAY3bDgJzSS | Nova proga 1.0: Santo Antão, Zelenortski otoki (partyslo, linija A8) (08.11.) | `vrsta/santoantao-n4` | 32131dacb | ne | commiti na originu |
| session_01WbgGzrP2MKMMF2cK9uftQA | #1048 Kronometer na vseh progah: spori, svež main, testi (partyslo) (02.12.) | `kronometer/vse-proge` | 76891651c | ne | commiti na originu |
| session_01WbgGzrP3Ln9Ga5LhL9a2yh | Seoul, tretja faza (23.12.) | `slike/seoul-faza-3` | 3a841dd25 | ne | commiti na originu |
| session_01WbgGzrPeoXpZFnpE2kxDNC | pregled #1356: medalje Elektrėnai (23.12.) | `zbirna/proge-15-a` | 57027ea06 | ne | navedena veja ali commit na originu |
| session_01WbgGzrPmjnChErfhEUgXkS | Pregled #1631 (partyslo, UKAZ 3.00) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrQ3N6912hyGKnmi33 | popis: Mã Pí Lèng (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrQLycTpessiANQ6ho | Nova proga 1.0: Tuzla, Turčija (partyslo, linija A12) (09.11.) | `main` | a8a2aa0b1 | ne | commiti na originu; na main |
| session_01WbgGzrQSviEJt9FGdmcFWc | Pregled PR #1847 Aguascalientes (partyslo) (22.12.) | `zbirna/krog16` | c7bcd1576 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzrRHminLthZDRJqfSK | #1701 El Castaño: spor z main (menu-data) (22.12.) | `zbirna/proga-elcastano` | 6c480136c | ne | commiti na originu |
| session_01WbgGzrRVg1YkJULoC56zvG | Trki #608 – nadaljevanje po predaji ee9f4e8 (perf, fizika-6) (28.11.) | `fizika/zavetrje-poln-plin-bt` | a176535c3 | ne | commiti na originu |
| session_01WbgGzrRwE2Ftv6NZKSCgGq | Dokončanje prog: zemljevid, prelet, helikopter (29.10.) | `main` | cc354afa0 | ne | commiti na originu; na main |
| session_01WbgGzrSAcgJKvBdLCtMb8G | trki promet – modeli 3 (22.12.) | `trki/promet-modeli-3` | 793159b3c | ne | commiti na originu |
| session_01WbgGzrSF5U91KabuniQQyW | Dodelava Los Caracoles #1648 (partyslo, 9. 12.) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrSdPm2gczqp41zDSB | PREGLED #1582 Quezaltepeque G (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrSg7XLuaG1GTKY1nH | Testi prog #1614 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrSgcY2QarMMvzX9Rv | #1582 Quezaltepeque (18.12.) | `realizem/g-quezaltepeque` | 2a192b5a9 | ne | commiti na originu |
| session_01WbgGzrSgcusJnBekVKndfi | #1330 pregled vožnje: padle preverbe (22.12.) | `pregled-voznje/1` | 451334545 | ne | že narejeno |
| session_01WbgGzrT1hdbTv9bf2QNRxJ | #1077 avti KOLIBRI (18.12.) | `avti-kolibri/trideset` | e5130fe66 | ne | commiti na originu |
| session_01WbgGzrT1hfvWd796m8tP9k | Misije · veriga A · skupina 2 (ogenj) (29.10.) | `misije/zbirna-2-5-6-7` | be3017014 | ne | commiti na originu; na main |
| session_01WbgGzrT8u8xJ6u2bmnnJtg | #1587 Nürburgring (18.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrTn6Vr4YeZFvgtGgQ | Pregled pred združitvijo: PR #1422 (21.12.) | `zbirna/krog16` | f2c58d60a | ne | commiti na originu; na krog16 |
| session_01WbgGzrTqovZLdxckVFBGEY | Pošta (stalna) (19.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrTt3vaUTd7yG6mkWM | Nočni perf vseh prog (partyslo, O-1-33) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrUBQ7xyXoF8ufMdmj | popis: Sepang (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrUBufWxyz3n38cy52 | #1254 Porto Moniz: padle preverbe (22.12.) | `dodelava/portomoniz` | 73045ab1e | ne | commiti na originu |
| session_01WbgGzrUMKU4Bazg6YX7tq9 | trki: #1932 svež main in popravek hitrosti (23.12.) | `zbirna/krog16` | 26eae1441 | ne | commiti na originu; na krog16 |
| session_01WbgGzrUdwjmW55rpT7Dnga | PR #1582 Realizem G Quezaltepeque (21.12.) | `realizem/g-quezaltepeque` | 09a3a130e | ne | commiti na originu |
| session_01WbgGzrUup2EzJT68ftfjgP | popravek #1900 notranjost skorpijon (22.12.) | `notranjost/skorpijon` | 4fd54f90a | ne | ni potrebno |
| session_01WbgGzrVEQHnSiaQXxB8PwN | pregled #2096 sveženj avtov (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrVGe2rqquaMugizoT | Slike zdaj in potem (10.11.) | `ccr-e3a74a06-fcnkoz` | da5d91516 | ne | commiti na originu |
| session_01WbgGzrVJsnx8WLGLq4Xddt | integracija ŠKORPIJON (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrVy4VUFCECYsHCUzE | Avti na raven KOLIBRIJA (29.11.) | `avti-kolibri/starejsi` | 80df5f570 | ne | commiti na originu |
| session_01WbgGzrW4GDw9oKJopwjNcB | Zandvoort: bliže resničnosti (22.12.) | `zbirna/krog16` | 855bef579 | ne | že narejeno; na krog16 |
| session_01WbgGzrW5WCDgArWh38Zk3X | Spremenljivo vreme med dirko (načrt) (06.11.) | `main` | 31cb6ba2f | ne | commiti na originu; na main |
| session_01WbgGzrW6zdwE1PkVg5F1do | Pregled vožnje 4: kotor–mombasa (partyslo, O-1-24) (01.12.) | `popravek-voznje/mombasa` | 203fb09b9 | ne | commiti na originu |
| session_01WbgGzrW9UNBqGjNUUqnM5C | Grafika AAA G0b: popravek zgumirana-linija po H3 (partyslo) (26.11.) | `grafika/aaa-g0-h3h4` | 9a323d79b | ne | commiti na originu |
| session_01WbgGzrWDSi8juBqfCBqUEr | popis: Štajerska (rbring) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 rbring |
| session_01WbgGzrWEvfvdTmbZV2GNLW | #1433 Kildare: jsMs (partyslo, UKAZ 3.35) (09.12.) | `zbirna/krog16` | 7c7c58e17 | ne | commiti na originu; na krog16 |
| session_01WbgGzrWFvQFEowgGDRAND4 | koda: Batangas #2089 popravki po pregledu (23.12.) | `dodelava/batangas-resnica` | bcce8d6f6 | ne | že narejeno; na krog16 |
| session_01WbgGzrXLf6pUeEorpk3pX7 | trki: #2151 C5 popravek testov po pregledu (23.12.) | `trki/c5-prikolica` | a215ece95 | ne | commiti na originu |
| session_01WbgGzrXWLPbcWWsYgiuf87 | grafika: Seul – koda (23.12.) | `zbirna/krog16` | 0fb75fd5d | ne | commiti na originu; na krog16 |
| session_01WbgGzrXeGGdDdjZz8XiYTY | Testi Spa, Štajerska, Nürburg #1614 (partyslo, UKAZ 2.55) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrYKwtPehKqwvkLFYG | popis 200 m: Kildare (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrYRu2AADqUVDY7Avf | hot lap (#1191) (22.12.) | `hot-lap` | db0c374e5 | ne | commiti na originu |
| session_01WbgGzrYZ5SdkY9AdxnjLaM | Dodelava Bathurst #1511 (08.12.) | `grafika/okolica-bathurst` | 0b9178788 | ne | commiti na originu |
| session_01WbgGzrZ2rR216geixpBuEV | #1785 svež main (23.12.) | `main` | 4642261de | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzrZLxhd9Mm2fRTZuwx | grafika: Kildare #2125 drugi krog (23.12.) | `zbirna/krog16` | 527b8a4da | ne | commiti na originu; na krog16 |
| session_01WbgGzrZZrDPzBtB54VCGDG | popravek: #1422 start dirke na telefonu (23.12.) | `zbirna/krog16` | e9367f00c | ne | že narejeno; na krog16 |
| session_01WbgGzrZg4Ctrmryn4z25ry | Dodelava Isalo #1602 (08.12.) | `popravek/isalo-meni` | d500b062e | ne | commiti na originu |
| session_01WbgGzrZqE4Cvby3SyRduqy | #1119 Zatikanje testi: svež main po #1115 (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrZuwgRzqb6hw3tShe | #788 Proge 3: rdeča golden in lestvica (19.11.) | `zbirna/proge-partyslo-26-11` | da44ff902 | ne | commiti na originu |
| session_01WbgGzraj4DHr3kFaiQ53QQ | Nova proga 1.0: Ngorongoro, Tanzanija (partyslo, linija A9) (08.11.) | `vrsta/ngorongoro-17a` | 2d8e43e15 | ne | commiti na originu |
| session_01WbgGzrbBqgwvAcTD9yyQvv | grafika: Kotor – koda (23.12.) | `zbirna/krog16` | a3885ed28 | ne | commiti na originu; na krog16 |
| session_01WbgGzrbFofTbB7qfdqNKVi | Kildare, enakomerna nočna svetloba (25.12.) | `zbirna/faza-3-jure-d-2512` | 13acae9e9 | ne | commiti na originu; na krog16 |
| session_01WbgGzrbMm9pZbnyDiyu3pG | #1131 preleti prog (22.12.) | — | — | ne | že narejeno |
| session_01WbgGzrcN31T5CjM9cgDvz3 | Delo seznam in preveri-temo #1662 (partyslo, UKAZ 2.55) (09.12.) | `orodja/delo-seznam` | 3613b26ab | ne | commiti na originu |
| session_01WbgGzrcbAaJYgHZ9EPJXEN | popis: Bâlea (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrcj7Zp7H99AQUc13A | Pregled garaže I1–I5, J1–J4, #1101 (partyslo) (26.11.) | `garaza/animacije-2` | 152989953 | ne | commiti na originu |
| session_01WbgGzrcyjm6GyyfEu7Us2g | Nova proga 1.0: Kotor, Črna gora (partyslo) (08.11.) | `vrsta/kotor-n2` | 6dd2d554a | ne | commiti na originu; na main |
| session_01WbgGzrd2UQH9tCYDtEaaAr | Pregled pred združitvijo: PR #1365 (21.12.) | `test/tapini` | 2b7497686 | ne | commiti na originu |
| session_01WbgGzrd9f9tUWhbnhS24XG | #1254 #1459 Porto Moniz (18.12.) | `dodelava/portomoniz` | cd44d6065 | ne | commiti na originu |
| session_01WbgGzrdH6uRtvwhEf9XxTs | popis 200 m: Zandvoort (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 zandvoort |
| session_01WbgGzrdQ31jr65WmxwbbV2 | Nova proga 1.0: Sakhir, Bahrajn (partyslo, linija A16) (09.11.) | `main` | 0540bb8f8 | ne | commiti na originu; na main |
| session_01WbgGzrdQYJQqaTBR3bRujp | Koordinacija partyslo (predaja 6. 12. 17.40) (06.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrdmruhiivE6Vyr2tG | notranjost modras (nadaljevanje) (22.12.) | `masina/modras` | 6f7d2aae3 | ne | že narejeno |
| session_01WbgGzrdp6CtWpZbkK4bESj | Realizem G: Katu-Jaryk (partyslo) (16.11.) | `zbirna/krog16` | 20a94fbbd | ne | commiti na originu; na krog16 |
| session_01WbgGzrdpqwSJYDMf91pjD4 | Dodelava Koror #1260 (partyslo, 9. 12.) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzre7xNaoKiZjQAuJiL | Pravna varnost: imena oseb v docs/proge/rbring.md na main (partyslo) (02.12.) | `main` | 7a65d2ae1 | ne | commiti na originu; na main |
| session_01WbgGzreFeB98vq3gLqrWdP | grafika: Santo Antão – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzreVWwvMbzboNTeJrG | Realizem S: Nürburg in Spa, stavbe (partyslo) (17.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrepNeE446M3hxtLXU | Dodelava Seul #1603 (09.12.) | `zbirna/krog16` | 7975fd74c | ne | commiti na originu; na krog16 |
| session_01WbgGzrfakiYstcAdLy7ZSt | #2318 ceste 9 m: popravki po pregledu (25.12.) | `slike/ceste-9m-popravki-2512` | 97cf7157c | ne | že narejeno |
| session_01WbgGzrffxQNA9CDjxhvQxu | Združevanje partyslo 28. 11. (vrsta po predaji O-28-48) (28.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrfhCQmJDxzNf8z8Ea | #1275 zamrznjene ven iz testov: preverbe (22.12.) | `splet-ista-igra` | cdf143b25 | ne | commiti na originu |
| session_01WbgGzrg5mp99W6SCzCNb2K | notranjost skobec (22.12.) | `masina/skobec` | 170d48037 | ne | commiti na originu |
| session_01WbgGzrgCiAZwjxUNgThcdT | Pregled pred združitvijo: PR #1330 (21.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrgJfAYUoJLmQM28ej | Izletna cona: Livorno, Italija (#1193, partyslo) (02.12.) | `manjka/livorno` | 08b1fffe0 | ne | commiti na originu |
| session_01WbgGzrgiiHam7gaikixStR | Partyslo koordinacija seje s kodo (17.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrgjhifcA1MKEkYipv | Kasni je stanje? Kaj je nakozeno kaj se se caka. Kako delajo drugi ra… (04.11.) | `ccr-4333edcb-5np80z` | b3ce93c57 | ne | commiti na originu; na main |
| session_01WbgGzrhDEDSRRN9hHzbNq4 | Pregled #1632 (partyslo, UKAZ 3.00) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrhHCzob3jCnFt6tMf | Izris zemljevidov 3a: Riverside, Monterey, Longford, Newcastle (29.10.) | `claude/meni-zemljevidi-izris-3a` | 62b4e30a4 | ne | commiti na originu |
| session_01WbgGzrhPeRGtvfki1Egnu3 | grafika: Silkeborg – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrhVbmuhS4WzsVXG9Y | Zbirka proge partyslo 26. 11.: en PR za main (26.11.) | `zbirna/proge-partyslo-26-11` | c3dec0fab | ne | commiti na originu |
| session_01WbgGzrhXqBdrNB9L9fRhq3 | PREGLED #1648 Los Caracoles (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrhboTg7XKPpW4iFn5 | Trki #608 – nadaljevanje (fizika-2, 4, 5, 6) (27.11.) | `fizika/zavetrje-poln-plin-bt` | 10618f300 | ne | commiti na originu |
| session_01WbgGzrhxd9hQbLHGjGKmbr | Nova proga 1.0: Espinazo del Diablo, Mehika (partyslo, linija A11) (09.11.) | `main` | 2c016d716 | ne | commiti na originu; na main |
| session_01WbgGzrhysei8VTqCDDvGxJ | Perućac #1544 dokončanje (09.12.) | `raziskava/predlogi-prog-4-12` | bd5a522ba | ne | commiti na originu |
| session_01WbgGzriba6Ur3xEN6Gocfa | Nadaljevanje: Ghoufi, Alžirija #1197 (partyslo) (07.12.) | `zbirna/krog16` | 1062a21f2 | ne | commiti na originu; na krog16 |
| session_01WbgGzribpeEAizfHSxHJGa | Izletna cona Rastro #1372 (08.12.) | `claude/kanal-partyslo` | 35b5b3be7 | ne | commiti na originu |
| session_01WbgGzrieZFwPUAjUcurDyb | podvozje notranji blok: vran (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrifJDkBzQjYxQiRVQ | #1647 optimizacije zbirna (22.12.) | `zbirna/optimizacije` | 4aaa32452 | ne | commiti na originu |
| session_01WbgGzrj3cMHKYbd4XRanon | PR #1701 El Castaño: slog ob robu (slike) (21.12.) | `zbirna/proga-elcastano` | 25704455d | ne | ni potrebno |
| session_01WbgGzrjE2xYA6b87o2SYHz | Zvoki okolja: koda, seja 1 (koraki 1–3) (06.11.) | `vrsta/zvoki-okolja-414` | a2edd9fa2 | ne | commiti na originu |
| session_01WbgGzrjQSd85qW75T4BZ8E | #1837 Chamarel pregled (22.12.) | `realizem-popravek/chamarel` | c544b4fca | ne | commiti na originu |
| session_01WbgGzrjXsssQ7ZCefpqB5n | popis: Ella (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrjc6QFkMCymwAtG26 | Pregled #2318 ceste 9 m (25.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrjc6bSmurFR4D8985 | trki v prometu, skupina 1 (#1934) (22.12.) | `popravek/1934-testi` | 3955d12a2 | ne | commiti na originu |
| session_01WbgGzrjcbhsDZhv6aGKRvN | Spa: svetlejše garaže #1479 (08.12.) | `optimizacija/spa-slike` | 5f572f00f | ne | commiti na originu |
| session_01WbgGzrjfKYSfbE3tBu3vw6 | Rio de Janeiro v test (Brazilija: ostane samo Rio do Rastro) (05.11.) | `proge/rio-v-test` | c3c161394 | ne | commiti na originu; na main |
| session_01WbgGzrjozj4NyLHR4qjgMz | #788 Proge 3 (osvežitev) (18.12.) | `zbirna/proge-3` | a0d7002b3 | ne | commiti na originu |
| session_01WbgGzrjzRMiREgiWBzZRdV | Koordinacija partyslo (predaja 5. 12. 18.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrkJ1zwZjbuxdVx9Av | rdeč main: lod.test.js Spa (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzrkNjYU9MvzCxu2hWK | #1420 Telefon LOD: svež main in testi (partyslo) (04.12.) | `telefon/lod` | 065c78e19 | ne | commiti na originu |
| session_01WbgGzrkq1tEj4bg1sdBux1 | Tuzla: bliže resničnosti (22.12.) | `zbirna/krog16` | 2c350ba2f | ne | commiti na originu; na krog16 |
| session_01WbgGzrmJJcb1tZn3bAFYXV | Sveženj P1 proge (22.12.) | `dodelava/cusco-odgovori` | 2a78270b7 | ne | commiti na originu |
| session_01WbgGzrmKY2pcGphTJ94hjN | Pregled zbirke grafika AAA #1130 (partyslo) (26.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrmRFJEgy5njWnZ6uz | #1422 Telefon: start dirke (osvežitev) (18.12.) | `zbirna/krog16` | 667d84e56 | ne | commiti na originu; na krog16 |
| session_01WbgGzrmVDHFBkhiZkMnEuW | #754 Preleti: do main (partyslo) (26.11.) | `claude/preleti-nove-proge` | 5a1b8aa81 | ne | navedena veja ali commit na originu |
| session_01WbgGzrmXwXS9JvuMmWEyKi | PR #1595 Trki M2 sledi in steklo (21.12.) | `zbirna/krog16` | 78f7b80f9 | ne | commiti na originu; na krog16 |
| session_01WbgGzrmZAmbiz169iVybwR | Nova proga 1.0: Llogara, Albanija (partyslo, linija B9) (09.11.) | `main` | 8f4240952 | ne | commiti na originu; na main |
| session_01WbgGzrmafgcwKsvqdX22sA | Združevanje 3.30 (13. 12.) (13.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrmrHYTqLH8Q85ZqPr | Pravila 19. 11.: poraba 24 h / 144 v #769 (partyslo) (19.11.) | `main` | 35d8aeedc | ne | commiti na originu; na main |
| session_01WbgGzrn4wJHihZcUUC8WWu | PREGLED #1598 Hiva (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrnBseHUBT9iNvsLwD | #1119 Zatikanje: testi in meritve do konca (partyslo) (26.11.) | `zatikanje/start` | 709ef5625 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzrnGqZT4fsS98j11ba | Optimizacije zbirna 2 #1658 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrnSGETcTR8eaLSbye | Nova proga 1.0: Kanaba, Uganda (partyslo) (13.11.) | `main` | 6b035b1c1 | ne | commiti na originu; na main |
| session_01WbgGzrnTVWHCkw2HCG47pW | Deli · avti · Mali avti (29.10.) | `main` | f0c24853a | ne | commiti na originu; na main |
| session_01WbgGzrnZCdWZPeaq8qMD2z | notranjost skorpijon (22.12.) | `masina/skorpijon` | 2004f92d4 | ne | commiti na originu |
| session_01WbgGzrnbvYifH6k34H41Rw | popravek #1924 lisica zvočnika (22.12.) | `notranjost/lisica` | 407ba5427 | ne | commiti na originu |
| session_01WbgGzrnnqxZoE6QAvGoUCb | Dodelava Kågeröd (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrnoagraYGg15bgqCC | Nova proga 1.0: Biķernieki, Latvija (partyslo) (08.11.) | `vrsta/500-n3-zbirna` | 851b1ebe5 | ne | commiti na originu; na main |
| session_01WbgGzrny1eMpCMqvKfQcuE | Test proge: Štajerska, Avstrija (#1193, partyslo) (02.12.) | `test/rbring` | b9f3993fd | ne | commiti na originu |
| session_01WbgGzro2DxnoL3t84r7MaV | Neskončna vožnja v prometu (načrt) (05.11.) | `main` | 6b650d3e2 | ne | commiti na originu; na main |
| session_01WbgGzro4xj7xpdGejAb8aD | Izletna cona: Isalo, Madagaskar (#1193, partyslo) (02.12.) | `manjka/isalo` | ecb6fd277 | ne | commiti na originu |
| session_01WbgGzroW1K4fKPfbtBZeck | VSE SEJE 135h (30.10.) | `claude/friendly-bell-yg2fig` | 74b0e443e | ne | commiti na originu; na main |
| session_01WbgGzroaTg6ThQGT1XxW2u | Šola vožnje T5 – okolje in detajli (20.12.) | `sola/okolje` | 2f9545658 | ne | commiti na originu |
| session_01WbgGzrou4kwLrG3mqJ43uK | PR #1081 boksi na krožnih progah: konflikti in testi (21.12.) | `boksi/krozne-proge` | e23f9f9f0 | ne | že narejeno |
| session_01WbgGzrpNqoXtp6hsycQxdf | podvozje notranji blok: tiger (22.12.) | `podvozje/tiger` | 98538a5e3 | ne | commiti na originu |
| session_01WbgGzrpfhpBoe57MT2mT4R | Nova proga 1.0: Buriram, Tajska (partyslo, linija A15) (09.11.) | `main` | 097f086ef | ne | commiti na originu; na main |
| session_01WbgGzrq7VnqPHRMCxJnLiF | grafika: Porto Moniz, druga faza (23.12.) | `slike/portomoniz-faza-2` | d5e10a1b6 | ne | že narejeno |
| session_01WbgGzrqvrPEeLa91RhUFyf | Meni · uvod za 8 novih prog (26.11.) | `zbirna/proge-partyslo-26-11` | 871619f9b | ne | commiti na originu |
| session_01WbgGzrqyLVKLLRh2DRMCJx | popis 200 m: Tapini (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 tapini |
| session_01WbgGzrrMtiuuDdYh3CyZVo | Pregled #1640 (partyslo, UKAZ 3.00) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrrdmo5fAnq2ZEqNhj | Raziskava: grafika kot v AAA (partyslo) (26.11.) | `raziskava/grafika-aaa` | c606e0f5d | ne | commiti na originu |
| session_01WbgGzrrfzjm79UGDgH9AS8 | Nove proge za 1.0: seznam 11 prog in osnutek do 50 (partyslo) (07.11.) | `main` | 2887e6a8d | ne | commiti na originu; na main |
| session_01WbgGzrscZXcdGcAg1Xr55J | #1169 Kamera 1: zemljevidi, skupina 4 (partyslo) (27.11.) | `meni/kamera1` | 692588775 | ne | commiti na originu |
| session_01WbgGzrszNX5E1ZRoNsrBw4 | Koror #1260 dodelava (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrt1NsXeSpzgyZLwD6 | Trki M3 #1596: okvare na novem main, eno pravilo (23.12.) | `zbirna/krog16` | 41f319841 | ne | že narejeno; na krog16 |
| session_01WbgGzrt6pxrgj62zpAbjEv | Izris zemljevidov 4a: Great Alpine Road, Detroit, Palomar, Bang Saen (29.10.) | `claude/dokoncanje-prog` | 4758377f8 | ne | navedena veja ali commit na originu |
| session_01WbgGzrtV95wpEQwbAQB4TC | Isalo #1602 2. krog (09.12.) | `popravek/isalo-meni` | 088709114 | ne | navedena veja ali commit na originu |
| session_01WbgGzrteZfGNYnQ9wKvVBh | Dodelava #1587 (08.12.) | `claude/nring-gledalci-11-12` | 6dda83c51 | ne | commiti na originu |
| session_01WbgGzrthXzoQtwughCWvFR | pregled: Llogara #2123 in Kildare #2125 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrtmWrC3gcAyYNdXa2 | #1319 gneča risanje (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrtthySHQf4FGUZfwG | popravek #1783 stabilni testi (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrtuh9abFGbQb9jecV | trki C10: splet, jedro (23.12.) | `trki/c11-splet-sporocilo` | 3f81798d0 | ne | commiti na originu |
| session_01WbgGzrtyAPdFw1PjRrmANy | Račun porabe koordinacija (18.11.) | `testi-related-hitro` | 57b0f8fc2 | ne | commiti na originu |
| session_01WbgGzruJkheA2VWt63dFkm | Pregled zbirke prog partyslo 26. 11. (partyslo) (26.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzruQDaLC3bzsy1o5eV | #1250 Killar na svež main (21.12.) | `dodelava/killar` | 7d29a36ca | ne | ni potrebno |
| session_01WbgGzrueqaawdNg3wdi5un | koda: Mombasa – kotanja 270–510 m (23.12.) | `zbirna/krog16` | a0bd84f40 | ne | commiti na originu; na krog16 |
| session_01WbgGzrv3enFd63vfn2aVpD | popis: Silkeborg (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrvBbQc9TutNZnW9HD | #1097 Tatev (partyslo) (26.11.) | `zbirna/krog16` | b09959ec0 | ne | commiti na originu; na krog16 |
| session_01WbgGzrvF458x3cSs6HM6Mz | trki C4 popravek speljevanja (#2171) (23.12.) | `trki/c4-drsenje` | 42e377357 | ne | commiti na originu |
| session_01WbgGzrvK2Nia13SDcjgBWb | Popravki nezanesljivih testov: pits, smoke, fuel (partyslo) (06.11.) | `main` | 495baf3c5 | ne | commiti na originu; na main |
| session_01WbgGzrvNkaHbt16ePnPbpx | Izletna cona: Pikes Peak, ZDA (#1193, partyslo) (02.12.) | `manjka/pikes` | feb39f23a | ne | commiti na originu |
| session_01WbgGzrvQEUD9ehRD8xnm1K | grafika: Silkeborg ostanek popisa in PR (23.12.) | `zbirna/krog16` | 922d63955 | ne | že narejeno; na krog16 |
| session_01WbgGzrvQj4DsByGJ7ijnnc | #226 Bâlea na vrsti: spoj z main, testi, Ready, združitev (06.11.) | `main` | 15b5f2b83 | ne | commiti na originu; na main |
| session_01WbgGzrvXAxZvHgYfZpqk1v | popis 200 m: Tianmen (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrvXvjEBvJkoMT9Vz7 | PANTER podvozje + notranjost (#1963, #1937) (22.12.) | `podvozje/panter` | c1fbb1e1f | ne | commiti na originu |
| session_01WbgGzrvvzFfCNFBi1bkDnV | #1093 Kudowa: brskalnik 6/10 »hudcol« na CI (partyslo) (27.11.) | `main` | d9f902609 | ne | commiti na originu; na main |
| session_01WbgGzrw7thUMdByiFiubN3 | grafika: Nürburg ostanek popisa (23.12.) | `zbirna/krog16` | cb96130c8 | ne | commiti na originu; na krog16 |
| session_01WbgGzrwA7x3sWaxXhwMpVE | #1598 Hiva: Zasluge za nove oznake (partyslo) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzrwELs6KgoDyz8yurH | Nova proga 1.0: Batangas, Filipini (partyslo, linija A) (13.11.) | `nove-proge/batangas` | ee356e6ce | ne | commiti na originu; na main |
| session_01WbgGzrwoKp2XgDRL7G28nC | #1078 Obcestje: testi in slike (partyslo) (26.11.) | `zbirna/obcestje-2311-ostale` | f87ca4d85 | ne | commiti na originu |
| session_01WbgGzrwykEucNvXhSd6Rzu | Pregled vožnje 3: isalo–koror (partyslo, O-1-24) (01.12.) | `pregled-voznje/3` | f5baacc60 | ne | commiti na originu |
| session_01WbgGzrwzz8fJMRbtTDwbY5 | Šola vožnje T13 – meni, sličice, HUD zaključek (20.12.) | `sola/zakljucek` | bdbb096da | ne | commiti na originu |
| session_01WbgGzrxFN3zN5y6UPJJVGs | pregled: #2137 Silkeborg, #2161 Seul recId, #2125 Kildare (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzrxeAomPuBWHoLiM4t | KOLIBRI #480 (+#661, #662) do pripravljenosti – prevzem partyslo (17.11.) | `avti-kolibri/starejsi` | 6c47096e8 | ne | commiti na originu |
| session_01WbgGzrxm7jotwhuWuZsiyL | trki promet – jedro (22.12.) | `zbirna/krog16` | 644bf589f | ne | že narejeno; na krog16 |
| session_01WbgGzrxmsNySGp9zzEvSYm | popis: Katu-Jaryk (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzryCRAd2YyVBYiuubG | Ljudje ob progi: 6 skupin ljudi, 6 prizorov z živalmi (#289) (05.11.) | `claude/beautiful-gauss-v7ksgu-nove-skupine` | ee01ef900 | ne | commiti na originu; na main |
| session_01WbgGzrysav95awqCSPCs5o | Šola vožnje T4 – mesto (20.12.) | `sola/mesto` | 27de00478 | ne | commiti na originu |
| session_01WbgGzrzMcAsKpvag5yzV41 | #1113 Raziskava grafika AAA: svež main in stanje (partyslo) (26.11.) | `raziskava/grafika-aaa` | 7ee210158 | ne | commiti na originu |
| session_01WbgGzrzVnmKubmP8T1KkXf | P19 Montreal dan dirke (10.12.) | `claude/montreal-dan-dirke` | f58ece1c8 | ne | commiti na originu |
| session_01WbgGzrzYmXAQWVh6xZ12r1 | #1098 Harju zamrznitev: spori, svež main (partyslo) (02.12.) | `zamrznitev/harju` | 75ba2e37d | ne | commiti na originu |
| session_01WbgGzrzpe2CgNsALezpd6J | podvozje/tornado (22.12.) | `podvozje/tornado` | 3095ce4df | ne | commiti na originu |
| session_01WbgGzs22KjYWG2oXyzVrDV | Zgumirana linija – nadaljevanje (partyslo, grafika) (15.11.) | `main` | 30764ef80 | ne | commiti na originu; na main |
| session_01WbgGzs28HCHgsyWprJBpVr | popis: Ghoufi (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzs2Dyk13W1g1bkfemx | #1093 Kudowa: rdeč CI (Fizika, brskalnik 6/10) (partyslo) (26.11.) | `main` | bcf9bfea3 | ne | commiti na originu; na main |
| session_01WbgGzs2coJ4UF7HPgaDwYc | Grafika atmos-1: sij odpadlih delov sledi delu dneva (partyslo) (29.11.) | `main` | 123fe0521 | ne | commiti na originu; na main |
| session_01WbgGzs2pwio5Qi5K87FVLq | #1275 Testi: zamrznjene ven (osvežitev) (18.12.) | `zamrznjene-ven` | 048eeef12 | ne | commiti na originu |
| session_01WbgGzs3D1Wnw6PnhnTbfXH | Trki #608 – korak 3 (vrata-ježek, meja ev, F3 zavora) po predaji 26d2… (28.11.) | `fizika/zavetrje-poln-plin-bt` | 36a3af5eb | ne | commiti na originu |
| session_01WbgGzs3EVyG6a5NFr3rsXP | Deli · sklop 2 · zadaj (29.10.) | `main` | 6802dcf00 | ne | commiti na originu; na main |
| session_01WbgGzs3JUXhvx73oxqN89Q | Dodelava Sakhir (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzs4rV6a8nNGNrUqszS | masina/vidra (22.12.) | `masina/vidra` | f35956486 | ne | že narejeno |
| session_01WbgGzs5XAcbQvMnvY4hrU6 | podvozje/zmaj (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzs5ZPz9QSRGarfuwfw | Popravek: lokalni testi, ki padajo tudi na main (partyslo) (19.11.) | `main` | 2a9224dfb | ne | commiti na originu; na main |
| session_01WbgGzs5d7pjsNW2WMKsoAC | Gradnik world-gore #1451 (partyslo, UKAZ 2.55) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzs5zSsDvJA6go6WPex | Deli · sklop 2 · bok in kolesa (29.10.) | `deli/sklop2-bok` | 8c4a478fd | ne | commiti na originu; na main |
| session_01WbgGzs67PJHZDvvLvvLejX | Popravek main: sovoznik.test po #1115 (partyslo) (26.11.) | `main` | 84fced30c | ne | commiti na originu; na main |
| session_01WbgGzs6BcM1zJqfAN131KC | Lombok plimni zaliv (23.12.) | `zbirna/krog16` | a49ecf964 | ne | commiti na originu; na krog16 |
| session_01WbgGzs6QVW3Q7MUUMdJy7a | pregled #1866 Medeu (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzs6Txv3HXEitRiRpk3 | PR #1627 seznam nalog drug račun (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzs6aujFVLbEEowtwZ9 | notranjost superkombi (22.12.) | `notranjost/superkombi` | d16cec57e | ne | že narejeno |
| session_01WbgGzs6t23j7vnJZKURKDy | trki C5 popravek 2 (#2151) (23.12.) | `trki/c5-prikolica` | 51723d642 | ne | commiti na originu |
| session_01WbgGzs6xjp54MyAYocpUab | grafika: Portobelo – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzs75B3i249WsJ6FyTt | #1085 Realizem ostanki: svež main, testi (partyslo) (28.11.) | `main` | bc4bd9bcc | ne | commiti na originu; na main |
| session_01WbgGzs7RWjP6xA4pPT8j4b | #1664 Montréal: brv pri 9. zavoju po virih (partyslo) (09.12.) | `claude/montreal-dan-dirke` | 36ee4e628 | ne | commiti na originu |
| session_01WbgGzs7bvt8oi9mQTFYJG5 | popis: Luanda (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzs7cvpM5kuC4m8FSfj | Trki #608 – nadaljevanje 2 (iskre-vogal, fizika-4, 5, 6) (27.11.) | `fizika/zavetrje-poln-plin-bt` | 70636de51 | ne | commiti na originu |
| session_01WbgGzs7rK5MyzfDidmPQrH | AAA V4: ograje in žive meje iz OSM (partyslo) (26.11.) | `grafika/obcestje-b` | a06bf32b4 | ne | commiti na originu |
| session_01WbgGzs85DKmuVTxMfbvZp3 | #1608 Aguascalientes: Zasluge NASA POWER (partyslo) (09.12.) | `dodelava/aguascalientes` | 1143790c6 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzs8H7PLnkb2RADYiRD | pregled #2114 raba tal, luknje v krogih (23.12.) | `popravek/raba-tal-krogi` | af8a51732 | ne | navedena veja ali commit na originu |
| session_01WbgGzs8gQymZQYvXby4Yx6 | #1119 Zatikanje na startu: svež main, testi (partyslo) (28.11.) | `zatikanje/testi` | e91cc3135 | ne | commiti na originu; na main |
| session_01WbgGzs93kWysB3xSc9neqb | #2024 TIGER pregled (22.12.) | `podvozje/tiger` | e9313e92d | ne | commiti na originu |
| session_01WbgGzs94jjZzABgrby97Qf | notranjost tornado (22.12.) | `notranjost/tornado` | 3c84e3b84 | ne | commiti na originu |
| session_01WbgGzs9GtjbxFAD5Y7tsWa | spor miska #2042 (22.12.) | `podvozje/miska` | 042ffc7d4 | ne | commiti na originu |
| session_01WbgGzs9TJhRVLABD8XN7NY | Dodelava Nürburg #1587 (09.12.) | `claude/nring-gledalci-11-12` | e2dd62262 | ne | commiti na originu |
| session_01WbgGzs9iBVbwpjSAhwxoEi | Pregled #1857 animacije delov (partyslo) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsAAy1aPEu7ajDi6Sg | detajl/titan (22.12.) | `podvozje/titan` | 936982929 | ne | commiti na originu |
| session_01WbgGzsAkgwQ4aARhD6G4dy | Nova proga 1.0: Porto Moniz, Portugalska (partyslo, linija B10) (09.11.) | `nove-proge/musandam` | 3b3eaa962 | ne | commiti na originu |
| session_01WbgGzsAyKypH68HGoPrbVr | podvozje meje: superkombi (22.12.) | `podvozje/superkombi` | 4f111272b | ne | commiti na originu |
| session_01WbgGzsBCUqo6Cr9jEM7ak3 | Tianmen: optimizacija #1468 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsBMQcw3QgaDSE7aAo | Pregled PR #1855 Sosnová (partyslo) (22.12.) | `zbirna/krog16` | c082ec776 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzsBR8HJY6BF8x2spwX | #1356 Zbirka proge-15 A: na svež main ali razdelitev (partyslo, 8. 12… (08.12.) | `zbirna/proge-15-a` | e2e7ff07d | ne | commiti na originu |
| session_01WbgGzsBjEDUvwnnQk3GTz7 | P12 seznam zastarelih PR (10.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsCGUPMKFgRY6phR21 | popravek #1647 zbirna optimizacije (22.12.) | `zbirna/optimizacije` | 356cd0bcb | ne | commiti na originu |
| session_01WbgGzsCVMsCfTKUATLJc86 | Upokoji avte #1594 (partyslo, UKAZ 2.55) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsCf39oMqAE8TTbrvg | #1030 Gumirana linija na telefonu: svež main, testi (partyslo) (28.11.) | `zbirna/krog16` | 3501a05d6 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzsChXJaYiciChRESSg | popravek: #1786 Sepang, drobne najdbe (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsCtRTaUT9BECKMmWq | Dodelava #1562 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsCtRVCtzU9CcMnbmd | notranjost lisica (22.12.) | `masina/lisica` | baeecbc8c | ne | commiti na originu |
| session_01WbgGzsCuAyFoZGPrgqpcjq | grafika: Llogara – koda (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzsD1d5w9X1Z1ecoJ36 | #250 na vrsti: 7 novosti, spoj z main in združitev (06.11.) | `ccr-91b69a95-m0bov8` | a2d37c7ea | ne | commiti na originu; na main |
| session_01WbgGzsD75dZN91Dm4QjoQJ | Zbirka grafika AAA partyslo 26. 11.: en PR za main (26.11.) | `zbirna/grafika-aaa-26-11` | 44c56aa75 | ne | commiti na originu |
| session_01WbgGzsDUQUobMYNLEk2uVu | detajl/gad (22.12.) | `podvozje/gad` | 7d5ffa9b9 | ne | commiti na originu |
| session_01WbgGzsEBZoHyBk9qbtBk4Y | Izletna cona: Kanaba, Uganda (#1193, partyslo) (02.12.) | `manjka/kanaba` | 591678837 | ne | commiti na originu |
| session_01WbgGzsENijB7kpDnuBG2s4 | #1314 popravek police.test (partyslo) (09.12.) | `promet/brez-kolesarjev` | 72696aef3 | ne | commiti na originu |
| session_01WbgGzsEXebYQdrXtCc49it | #1048 Kronometer na vseh progah: preverjanje (partyslo) (27.11.) | `kronometer/vse-proge` | d503da833 | ne | commiti na originu |
| session_01WbgGzsEZtXTnZXfBUmxBs7 | popis 200 m: Montreal (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsEdbSi4bmNLBtqX2Y | 13.12: slike za kartice Odločitve (13.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsF1B6vYuLmg7XqwHR | podvozje notranji blok: medved (22.12.) | `podvozje/medved` | 1ccbf4643 | ne | commiti na originu |
| session_01WbgGzsFDpstgX2vxZqNS4h | Porto Moniz: pregled (#1254) (22.12.) | `dodelava/portomoniz` | 82b087170 | ne | že narejeno |
| session_01WbgGzsFFJgyZyxt64yE6fG | #1255 Dodelava Hakone: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsFi5sq4difovZrw6t | Portobelo #1684 ključ rekorda (23.12.) | `popravek/svezenj-ostankov-2312` | b43b920cd | ne | commiti na originu |
| session_01WbgGzsFyDYeVv6GzaMfCbb | #1330 pregled vožnje AI (18.12.) | `pregled-voznje/1` | 292e0fb6c | ne | že narejeno |
| session_01WbgGzsG3Bpd2nRFHrMHfFh | LISICA: končni pregled (#2031) (22.12.) | `podvozje/lisica` | fc7addf23 | ne | commiti na originu |
| session_01WbgGzsGXDFhPbnMycrf7Ep | Sveženj P3 avti (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzsGYCdsJGea7AzGksG | #1595 trki: sledi in steklo, spor z main (22.12.) | `zbirna/krog16` | 41f3c1f5d | ne | commiti na originu; na krog16 |
| session_01WbgGzsGdQ4V3XXJmBZesEX | grafika: Montreal #2130 ostanek popisa (23.12.) | `zbirna/krog16` | 13a328573 | ne | commiti na originu; na krog16 |
| session_01WbgGzsGops1x7TruYucG12 | Dodelava #1245 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsHLa8CYzxecfFW74v | masina/levk (22.12.) | `masina/levk` | bd5a13db3 | ne | commiti na originu |
| session_01WbgGzsHUkD1m7WBScNwyJY | pregled: #2093 Tuzla (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsHiteGHQY8hQGLQP6 | #608 Trki: prevzem, svež main, nadaljevanje (partyslo) (27.11.) | `fizika/zavetrje-poln-plin-bt` | 84d595038 | ne | commiti na originu |
| session_01WbgGzsJBuys43or441Y2TW | #392 Lestvica prijateljev na vrsti: spoj z main, testi, Ready, združi… (07.11.) | `main` | 664c17e88 | ne | commiti na originu; na main |
| session_01WbgGzsJWWbTHUyEees64q8 | Pregled #1638 (partyslo, UKAZ 3.00) (09.12.) | `zbirna/krog16` | 1cde3515c | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzsJX1UUHwgGe1dGbqf | masina/superkombi (22.12.) | `masina/superkombi` | e164b0a93 | ne | že narejeno |
| session_01WbgGzsJxJvHnJHf29J8kWJ | pregled: Livorno #2127 + trki C0 #2148 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsKHeqUmDFRrVaH9im | Seznam dela: docs/delo.md + preveri-temo --prevzemi (08.12.) | `orodja/delo-seznam` | 77a9e5d73 | ne | commiti na originu |
| session_01WbgGzsKLd6DUPvgRtYQ6ma | Pregled #2029 perun (22.12.) | `podvozje/perun` | ede7cf17b | ne | commiti na originu |
| session_01WbgGzsKT5HRfsasPWk5hx6 | popis: Kanaba (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsKihVcHYCBWDunNjo | Nadaljevanje: Tatev, Armenija #1371 (partyslo) (07.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsKq95Fm2ND3jisrX3 | #1330 pregled vožnje (09.12.) | `pregled-voznje/1` | c46e8a8a4 | ne | commiti na originu |
| session_01WbgGzsKrNpm76rHtzicPEJ | notranjost medved (nadaljevanje) (22.12.) | `masina/medved` | d8c936d96 | ne | commiti na originu |
| session_01WbgGzsKuMQKnLM4JtMGYxB | Šola vožnje T11 – ulična dirka in promet (20.12.) | `sola/ulicna` | 1e0b909c5 | ne | commiti na originu |
| session_01WbgGzsKy55CFTnc488TJJj | notranjost levk (22.12.) | `masina/levk` | e2132fcde | ne | commiti na originu |
| session_01WbgGzsKyp2NB8KFGayYdG1 | #1121 grafika nebo (09.12.) | `grafika/aaa-g0-h3h4` | 752b9e018 | ne | navedena veja ali commit na originu |
| session_01WbgGzsL52hTYRTStQQ5gLw | rdeč main memory3 (O-12-1) (21.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsLAECrE3H1wSHEtSc | Pregled PR #1858 Sa Calobra (partyslo) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsLRrXCH6MSWrjVtbi | PREGLED #1468 Optimizacija Tianmen (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsLZHzrr8ySJKR9UUD | Pregled pred združitvijo: PR #1433 (21.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsLkxNUZCumnbhBoXC | podvozje/sokol (22.12.) | `podvozje/sokol` | b811160db | ne | že narejeno |
| session_01WbgGzsLmCq9wQZpDe142C4 | Proge: priprava podatkov A (partyslo) (19.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsLmSUkYd2RnvyjWV8 | Zanesljivi testi doma in meja za vrhove obremenitve (29.10.) | `claude/zanesljivi-testi` | c6f98449f | ne | commiti na originu; na main |
| session_01WbgGzsLudqswkYHAvX4AzA | Nova proga 1.0: Hải Vân, Vietnam (partyslo, linija B) (13.11.) | `nove-proge/haivan` | e473f194a | ne | commiti na originu; na main |
| session_01WbgGzsLxc8jAqqMe3b2V1e | P45 pregled PR 1618–1649 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsM35BznbGqoVTso44 | PR #783 Realizem E 539: konflikti (21.12.) | `realizem/e-proge-539` | 21cbeaa03 | ne | že narejeno |
| session_01WbgGzsM9GqKQi25PXDjBXg | Pregled main po #319 (06.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsMT7uvDEsSEQbXqoe | Harju zamrznitev (partyslo) (25.11.) | `zamrznitev/harju` | bd5d74b4a | ne | commiti na originu |
| session_01WbgGzsMg29vesym26rrbcf | Bathurst kampa, PR #1511 (partyslo) (22.12.) | `grafika/okolica-bathurst` | e84e2a81d | ne | commiti na originu |
| session_01WbgGzsMizBYvZdVKLzPTWv | Prevzem zastarelih PR 3/4 (partyslo, 9. 12.) (09.12.) | `nove-proge/savdska` | a026d5bab | ne | commiti na originu |
| session_01WbgGzsMuQA89bcX5QkZ6A3 | #1098 Harju zamrznitev: spor z main (partyslo) (26.11.) | `zamrznitev/harju` | 9c0f4b1ed | ne | commiti na originu |
| session_01WbgGzsMwdmYrxzKJvxDm3g | pregled: #2091 Zandvoort cae5765 in spor z #2089 (23.12.) | `zbirna/krog16` | cae5765cc | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzsN26uM74cLBzHiAJ3 | grafika: Livorno #2127 ostanki (23.12.) | `dodelava/livorno-odgovori` | 7cf06798d | ne | commiti na originu; na krog16 |
| session_01WbgGzsN2c1DuUiHs3T7qjb | popravek: #2093 Tuzla (23.12.) | `dodelava/tuzla-resnica-2` | 4a8df1400 | ne | commiti na originu; na krog16 |
| session_01WbgGzsN84BnzZhLbkztfGL | Proge na main: Giza, Egipt #1212, svež main, preverba (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsNHy8caX9zvoVRpFC | #1595 trki M2: streha Goljata (crash.test) (18.12.) | `zbirna/krog16` | 376556b33 | ne | commiti na originu; na krog16 |
| session_01WbgGzsNJyDWzdazW7TFGSy | podvozje/miska (22.12.) | `podvozje/miska` | 85f2283e9 | ne | commiti na originu |
| session_01WbgGzsNT9YcXDQ2eqTBugy | VSE SEJE 3 (partyslo): koordinacija, tabla 4× na dan (13.11.) | `garaza/j4-dolgi` | de25a23c6 | ne | commiti na originu |
| session_01WbgGzsNeoaqjj71qYKjPTV | Koordinacija partyslo (predaja 5. 12. 20.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsNqiGHdixmRZkwTHa | popravek #1785 Atlas oglišča (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsPbMt3WR7pNtSFZ4Y | #1096 Trebević: do main (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsPbbtzFzKF9tLDkcn | Priprava #250 in #259 za main (05.11.) | `main` | 7d11a2f1c | ne | commiti na originu; na main |
| session_01WbgGzsPdaqUUj9eCvcbfTt | Pregled pred združitvijo: PR #1790 (21.12.) | `claude/trki-videz-unicenja` | b3046101d | ne | navedena veja ali commit na originu |
| session_01WbgGzsPh4Lfka7YJ9yHZat | v-delu:partyslo zbirna promet (08.12.) | `promet-ja/zbirna` | af8ea901a | ne | commiti na originu |
| session_01WbgGzsPqjyCQEsZYj2H3Bv | Združevanje partyslo 2. 12. (#1085 → #1320 → #1316 → dodelave) (02.12.) | `pravno/caracoles-hotel` | 1371c9169 | ne | commiti na originu |
| session_01WbgGzsQ5ddYC8mZLQGHu3g | Nadaljevanje: Silkeborg, Danska #1202 (partyslo) (07.12.) | `dodelava/silkeborg` | 69f339838 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzsQD55trJN69hVTYcN | #1372 Rio do Rastro: izletna cona (osvežitev) (18.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsQnYaA9pBG9Dhz1cP | pregled #2103 deli po avtih (23.12.) | `docs/deli-po-avtih` | 30a4fda73 | ne | navedena veja ali commit na originu |
| session_01WbgGzsQt194oMqWm5S1Yfq | podvozje/modras (22.12.) | `podvozje/modras` | cc6e63bec | ne | že narejeno |
| session_01WbgGzsQtVnoFjGXcuUJbSD | proga: Montréal #2130 popravek po pregledu (23.12.) | `zbirna/krog16` | 30856719c | ne | commiti na originu; na krog16 |
| session_01WbgGzsQwidRSuZPcswbdeY | pregled spoja Monako (P320) (24.12.) | `proge/monaco-demo-4-2412` | b07cd62dd | ne | navedena veja ali commit na originu |
| session_01WbgGzsRFaBMz23aqrEsyaa | notranjost lisica (nadaljevanje) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsRZAp7CPRk9zTJeys | popravek #1878 makadam sled (22.12.) | `grafika/makadam-prehodi-sled` | f06822a0f | ne | commiti na originu |
| session_01WbgGzsRn4o7rvHAcoBN7PR | #377 Pregon s prijatelji: dokončaj, spoj main (#372), v vrsto pred pr… (10.11.) | `main` | 8a1bed67f | ne | commiti na originu; na main |
| session_01WbgGzsRoZWftNi6BQp253g | masina/modras (22.12.) | `masina/modras` | 61878fd2c | ne | commiti na originu |
| session_01WbgGzsS1hxLP9WSjZParZE | Proga Tianmen: dodelava (partyslo) (22.12.) | `realizem-popravek/tianmen` | 0a3f08c9a | ne | navedena veja ali commit na originu |
| session_01WbgGzsS7uNS656nqymV2Yf | v-delu:partyslo zbirna manjka (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsSC85YsXS1CdjW5zW | pregled El Jem (#2045) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsSWyLFtzA6X3iMZWj | Test proge: Spa, Belgija (#1193, partyslo) (02.12.) | `test/spa` | 7fb669200 | ne | commiti na originu |
| session_01WbgGzsSbSVRGwxyDz3wPiy | Ikona igre #1183 (partyslo, UKAZ 2.55) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsSpap6dvSPx9jmREB | zbirna grafika chase (#1585) (22.12.) | `zbirna/grafika-chase-ostanki` | 6834b5a3a | ne | commiti na originu |
| session_01WbgGzsSvXHFpjL2H9tchwe | Perf golden #1271 (08.12.) | `zdruzevanje/val-2` | 46ed1ccd0 | ne | commiti na originu |
| session_01WbgGzsSykfNU8z127waz2B | trki promet – modeli 4 (nadaljevanje) (22.12.) | `trki/promet-modeli-4` | d5b79474a | ne | navedena veja ali commit na originu |
| session_01WbgGzsSzF9zPDM66tLhxGs | #791 Envalira: do main (partyslo) (26.11.) | `main` | ce2f80482 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzsT3U7Pz3x6UEN3M8U | Pregled #1963 panter (22.12.) | `podvozje/panter` | 23c97adce | ne | commiti na originu |
| session_01WbgGzsT5CqJ1Pry9qxXNji | P324 sveženj majhni-9 (24.12.) | `zbirna/majhni-9-2412` | 6c0e717ea | ne | commiti na originu |
| session_01WbgGzsT9BUyF5EoeJ2dRQJ | #605 Hitrejši tekmeci (partyslo) (26.11.) | `zbirna/krog16` | 1fcab0e3f | ne | commiti na originu; na krog16 |
| session_01WbgGzsTFshshj2sZ6dR89d | grafika: previsne skale Llogara in Sa Calobra – slike (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsTQJApAA81yptzrL8 | Zbirna faza 3: 16 prog partyslo (23.12.) | `zbirna/krog16` | 0c4b4d537 | ne | commiti na originu; na krog16 |
| session_01WbgGzsTbht7XtFemMx3KRi | rdeč CI na PR (13. 12.) (13.12.) | `garaza/dirka-skoda` | 35738e44e | ne | commiti na originu |
| session_01WbgGzsU6xqgq1FjtfQcWyg | grafika: Lombok, druga faza (23.12.) | `slike/lombok-faza-2` | 55de4d49b | ne | že narejeno |
| session_01WbgGzsU9D4vAgXm2c3CfNQ | Nove proge: seja 1B (Bâlea) (31.10.) | `nove-proge/balea` | c8c58a307 | ne | commiti na originu |
| session_01WbgGzsUBBcATKz4NUGHsds | Dodelava Meteora #1665 (09.12.) | `dodelava/meteora` | a4dede4dd | ne | commiti na originu |
| session_01WbgGzsUKrq9zHjfRWYDTuV | Nove proge 1A: Bâlea, Romunija (31.10.) | `nove-proge/balea` | ad26290b6 | ne | commiti na originu |
| session_01WbgGzsUMbkRJ8zoj1uMXoW | P06 Tatev dan dirke (10.12.) | `claude/tatev-dan-dirke` | cdfd83465 | ne | commiti na originu |
| session_01WbgGzsUQpbK3kXVg9csM79 | spletna dirka (#2072) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsURKdZKJFFSA5853f | rbring ostanek popisa #2143 (23.12.) | `zbirna/krog16` | a3d68c22a | ne | commiti na originu; na krog16 |
| session_01WbgGzsUeTzHgdRSDoYqtUS | podvozje/vran (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsUjR8iN6psqJqXrKs | #1091 Chamarel: svež main, testi, opis (partyslo) (27.11.) | `zbirna/krog16` | dc9e527c6 | ne | commiti na originu; na krog16 |
| session_01WbgGzsVDBrbZSq3YH7NitV | Shranjevanje zadnjih 10 posnetkov iger (01.11.) | `claude/awesome-archimedes-0u5x7e` | 883e6e5e9 | ne | commiti na originu; na main |
| session_01WbgGzsVKdqawaSvFbkx7RY | Izletna cona: Portobelo, Panama (#1193, partyslo) (02.12.) | `manjka/portobelo` | ce8a711d5 | ne | commiti na originu |
| session_01WbgGzsVpeh8zto1zhAyKUk | Pikesg »dan dirke« na svež main (partyslo) (21.12.) | `zbirna/krog16` | 7bd0daacd | ne | že narejeno; na krog16 |
| session_01WbgGzsVtP2fJPCWesMgxLa | popis: Sosnová (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsX16aB4yrvzeUsJF9 | trki v prometu, skupina 4 (#1933) (22.12.) | `trki/promet-modeli-4` | d5b79474a | ne | commiti na originu |
| session_01WbgGzsY8a1qJYqLYHFKCfU | Dokončanje KONDOR GT #1276 (partyslo, UKAZ 2.55) (09.12.) | `zdruzevanje/val-2` | 65f80e1d9 | ne | commiti na originu |
| session_01WbgGzsYDX4DNtaysxUKG5C | #1785 Atlas pregled (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsYFFh4x5rW3jud9Gn | LEV KABRIO kabina in dno (#2023) (22.12.) | — | — | ne | že narejeno |
| session_01WbgGzsYRRrvA5QqpHy5AWM | #1841 Cusco pregled (22.12.) | `realizem-popravek/cusco` | da7726983 | ne | commiti na originu; na krog16 |
| session_01WbgGzsYWPQv83xh9sBXabh | grafika: Krásna Hôrka, druga faza (23.12.) | `slike/krasnahorka-faza-2` | 81315a6c7 | ne | commiti na originu |
| session_01WbgGzsZ1dxa3zArWGsuLmK | Združevanje partyslo 1. 12. (vrsta: #1119 ven, #1314/#1169 vrstici, #… (01.12.) | `zbirna/realizem-ostanki` | 34d0344b1 | ne | commiti na originu; na main |
| session_01WbgGzsZ3dFiTPEVJWk89a4 | #1093 Kudowa-Zdrój: rdeč brskalniški test, svež main (partyslo) (28.11.) | `main` | 9deb1639f | ne | commiti na originu; na main |
| session_01WbgGzsZCZSgQUb5VMtL95g | Svež main: #1468, #1464, #1459, #1479 (partyslo) (08.12.) | `optimizacija/portomoniz` | 1e873afed | ne | commiti na originu |
| session_01WbgGzsZHWhCff5HJtWANUe | Montréal, tretja faza (23.12.) | `dodelava/montreal-faza-3` | bf629a64c | ne | commiti na originu; na krog16 |
| session_01WbgGzsZLFMXTKxyCTR86di | masina/lisica (22.12.) | `masina/lisica` | b482d2e22 | ne | commiti na originu |
| session_01WbgGzsZLk7Bmt1ucZRdaFv | #1085 Realizem ostanki: spor z main (partyslo) (26.11.) | `main` | fd976515e | ne | commiti na originu; na main |
| session_01WbgGzsZjoK3f1KX3mS2XQi | PR #1791 Šola vožnje: konflikti in testi (21.12.) | `koncept/sola-voznje` | d91499739 | ne | že narejeno |
| session_01WbgGzsa8cbLMARx1BhtoBf | Svež main: #1433, #1427, #1397 (partyslo) (08.12.) | `telefon/samodejna-kakovost` | 1b265346a | ne | commiti na originu |
| session_01WbgGzsaMm6rnohca13pPgb | iz #1275 mali PR (game.js, online test) (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsan4pBtSGaDBfnSTq | Naloge na tabli #382 (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzsanJiHKpLTZMc8DQQ | #1584 + #1585 izletna cona, chase ostanki (09.12.) | `zbirna/grafika-chase-ostanki` | 9fb38c995 | ne | commiti na originu |
| session_01WbgGzsaxyFu71S3DHCtdFZ | Proga Vaoala: dodelava (partyslo) (22.12.) | `realizem-popravek/vaoala` | 10328f44f | ne | navedena veja ali commit na originu |
| session_01WbgGzsbDbMnzKqoh7ZQBDd | Pregled vožnje 6: rbring–sosnova (partyslo, O-1-24) (01.12.) | `pregled-voznje/6` | 1847a5d13 | ne | commiti na originu |
| session_01WbgGzsbXTUqagQyscLv1jQ | #1275 Zbirka testi: na svež main ali razdelitev (partyslo, 8. 12.) (08.12.) | `zamrznjene-ven` | b5955ee7b | ne | commiti na originu |
| session_01WbgGzsbbfrgj9dLkeN3HYK | popis: Mombasa (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsc8RJpqEFrR62X8CZ | Pregled vožnje 1: aguascalientes–chapman (partyslo, O-1-24) (01.12.) | `pregled-voznje/1` | 5e8085c71 | ne | commiti na originu |
| session_01WbgGzscEcyq1VQdQ96RPfJ | Nadaljevanje: Sepang, Malezija #1201 + #1580 (partyslo) (07.12.) | `zbirna/noc-0912-a` | 6471003a6 | ne | commiti na originu |
| session_01WbgGzscWV3MogYSZnKV84d | Popravki nezanesljivih testov 4: boksi z avtopilotom (partyslo) (07.11.) | `main` | 1332db2c2 | ne | commiti na originu; na main |
| session_01WbgGzscevJopWUEcX9JK4J | PR #788 Proge 3: konflikti in testi (21.12.) | `zbirna/proge-3` | 5e2948b61 | ne | ni potrebno |
| session_01WbgGzsd8hLaCDNkUdaQaxD | Envalira: pregled do pripravljeno (#1845) (22.12.) | `zbirna/krog16` | e1c2ac535 | ne | ni potrebno; na krog16 |
| session_01WbgGzsdQZw2sdwDapVZroD | Referenčne datoteke na stanje main: #1610, #1433, #1330, #1081 (party… (22.12.) | `pregled-voznje/1` | 5a0e79d88 | ne | commiti na originu |
| session_01WbgGzsduKrntPREFSjtZrA | Nova proga 1.0: Gudauri, Gruzija (partyslo, linija B7) (08.11.) | `vrsta/gudauri-16d` | ee40ed6a5 | ne | commiti na originu |
| session_01WbgGzsdv5NEJcVVAxb9EsL | koda: #1877 raven po posodobitvi igre (23.12.) | `telefon/sence-svet` | 5b6d1934c | ne | commiti na originu |
| session_01WbgGzseAwnunJKG4hA4HqP | #1118 Zbirna Proge 4: svež main, rdeč CI (partyslo) (26.11.) | `zbirna/proge-4` | 236825fe5 | ne | commiti na originu |
| session_01WbgGzsePrLLnydtPBFpLvU | #1923 MODRAS: spor z main (22.12.) | `notranjost/modras` | 3e8793b57 | ne | že narejeno |
| session_01WbgGzseR5qWqtvzTSCYbGA | Deli · avti · Športni (29.10.) | `main` | f3e77585a | ne | commiti na originu; na main |
| session_01WbgGzseSZoAf9os3To2i3p | Tapini: bliže resničnosti (22.12.) | `zbirna/krog16` | 7c3bfbdf5 | ne | commiti na originu; na krog16 |
| session_01WbgGzsebjxf4JSm3atyBbb | spor z main: #1663 in #1594 (22.12.) | `zbirna/proge-3` | ff40dca12 | ne | ni potrebno |
| session_01WbgGzsekvDRfUqbbe7b2Ah | Veriga korak 9: meni za 8 novih prog v #1122 (partyslo) (26.11.) | `nove-proge/meni-uvod` | 98940b05a | ne | commiti na originu |
| session_01WbgGzses7eGJ3SNbu3WcLV | pregled #1595 trki M2 (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzsevboFHYdEs9Dfemx | Čiščenje zastarelih PR (h-03, h-04) (19.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsex5UdVZJ3dZ6VKmo | Trki C3 hitrejše izvlečenje (#2252) (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzsf4HFHanGDSMvtzcn | J4 Garaža dolgi avti (partyslo) (26.11.) | `garaza/j4-dolgi` | 827f08a17 | ne | commiti na originu |
| session_01WbgGzsfKQu8j2Haha3TU6N | #955 Cisterna def.vehicle: svež main, testi (partyslo) (28.11.) | `cisterna/def-vehicle` | 4cb1ca84e | ne | navedena veja ali commit na originu |
| session_01WbgGzsfMt44TyPETKWoZdF | spori lihi PR, skupina B (21.12.) | `hot-lap` | a006f1f69 | ne | ni potrebno |
| session_01WbgGzsfZHpx1gZmyXEDQRF | telefon, zbirka (#1422) (22.12.) | `zbirna/krog16` | 735befc23 | ne | commiti na originu; na krog16 |
| session_01WbgGzsfjTzN4qEJkozkBqD | Pikes Peak podrobnosti (#1828) (22.12.) | `dodelava/pikes-resnica` | 20b4d614b | ne | commiti na originu; na krog16 |
| session_01WbgGzsfsPvLGW7NXuv8ymx | menu.test razdelitev na 2–3 dele pod 900 s (partyslo) (27.11.) | `zbirna/noc-0912-b` | 74ba25036 | ne | commiti na originu |
| session_01WbgGzsftdYQT3nCiJWeiWL | oddaljeni tekmeci (#1319) (22.12.) | `gneca/oddaljeni-tekmeci` | a8562fae8 | ne | commiti na originu |
| session_01WbgGzsfvsXvkyqLuLDkpyw | Proge na main: #788 Proge 3 (17 prog), svež main, preverba (partyslo) (02.12.) | `zbirna/proge-3` | aa6042490 | ne | commiti na originu |
| session_01WbgGzsgYqDrfVf8jwJxGcv | Prevzem zastarelih PR 1/4 (partyslo, 9. 12.) (09.12.) | `zbirna/hitro-nalaganje` | c3786f6a6 | ne | commiti na originu |
| session_01WbgGzsgi15NgBDBVXEFzsZ | #460 Novi avti (zbirna) na vrsti: spoj z main, testi, Ready, združite… (08.11.) | `rezervna-kolesa/tur-vran` | 4a0c041fe | ne | commiti na originu |
| session_01WbgGzsgmURo8Lc4vaAevks | sveženj ceste (#1537 + #1125 + #1529) (22.12.) | `grafika/obcestje-b2` | 5a4f9895b | ne | že narejeno |
| session_01WbgGzsgweCu6WZvimSBjBb | popis: Isalo (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzshUdagjHiABV87kFg | PR #1537 Obcestje B2: dokončaj (partyslo) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzshWd1eZxfbCi13UoD | Envalira čim bolj kot v resnici (21.12.) | `zbirna/krog16` | f472e5604 | ne | commiti na originu; na krog16 |
| session_01WbgGzshZqmq2YRk6khdGrc | #955 cisterna (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzshabLgJhapkTvCyLe | pregled: Kildare #2125 + Envalira #1845 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzshmFk2vxCj7eSxUAA | #1924 LISICA: notranjost v notranji blok (22.12.) | `notranjost/lisica` | 286482e3f | ne | commiti na originu |
| session_01WbgGzshsCPNpM6XmCTALLy | #1126 AAA H1″: svež main, testi, slike (partyslo) (26.11.) | `grafika/aaa-h1` | 07f3b22a6 | ne | commiti na originu |
| session_01WbgGzshshazb7KJnYhqhQs | T9 Seznam za kandidata 1.0 (partyslo) (28.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzshy9QheQu1V1ZJ5kc | Sepang tribune (#1786) (22.12.) | — | — | ne | že narejeno |
| session_01WbgGzshzPPY1XLsiGvjbop | #1093 Kudowa: do main (partyslo) (26.11.) | `main` | db9fb397f | ne | commiti na originu; na main |
| session_01WbgGzsi7qeDrHiYjiWn59k | Združevanje partyslo (16.11.) | `main` | 6945f6001 | ne | commiti na originu; na main |
| session_01WbgGzsiFmMvxPVFhjzxNvk | popis: Savusavu (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsiFmZD84W9KSFe1K9 | zbirna grafika 8. 12. (#1622) (22.12.) | `zbirna/krog16` | 90d57dc1d | ne | commiti na originu; na krog16 |
| session_01WbgGzsiLEiUFtFF2qfyUQq | Šola vožnje T12 – HUD, zemljevid, izid (20.12.) | `sola/hud` | ff3872ad2 | ne | commiti na originu |
| session_01WbgGzsiXPx2xBPohTUckeY | popravek #1790 trki videz uničenja (22.12.) | `claude/trki-videz-unicenja` | 6370d072e | ne | že narejeno |
| session_01WbgGzsihJT3xcUuAQCdQrK | Lepši Rio de Janeiro za kamero za avtom (29.10.) | `claude/rio-grafika` | 0b0fe42f2 | ne | commiti na originu; na main |
| session_01WbgGzsin21m5JzfegKhYmC | Priprava #226 Bâlea in #279 za main (05.11.) | `main` | 9c7d8762e | ne | commiti na originu; na main |
| session_01WbgGzsiyRx26WFV2Ty6uKT | grafika: Koli #2144 najdbe pregleda in ostanki (23.12.) | `zbirna/krog16` | 0c5ab4da6 | ne | commiti na originu; na krog16 |
| session_01WbgGzsj6NZoDtDcKGggkMB | Nova proga: Silkeborg, Danska (partyslo, linija A1) (07.11.) | `vrsta/469-silkeborg` | 48f09e610 | ne | commiti na originu |
| session_01WbgGzsj7N2ME7Tnn84LTFv | #1610 Trebević (18.12.) | `zbirna/krog16` | 3a54eeed5 | ne | commiti na originu; na krog16 |
| session_01WbgGzsjDovW61hmq6TgK4Q | spori #1611 #1501 #1067 (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsjST1wxT4wU7NPANc | pregled: trki C1 #2153 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsjVBzNZpZxtCZyBFc | PR #1077 30 avtov na raven KOLIBRIJA: preverjanje (21.12.) | `avti-kolibri/trideset` | 8bf20e713 | ne | commiti na originu |
| session_01WbgGzsjdrgz3gugUqouECv | trki C1: snov ograj, podatki (23.12.) | `trki/priprava-c1-c10` | 3fc0cbd99 | ne | že narejeno |
| session_01WbgGzsjxTSJDQPTG2jTq3k | integracija MEDVED (22.12.) | `podvozje/medved` | 3eaa157ed | ne | že narejeno |
| session_01WbgGzsk8NojiVdz718ZHHR | pregled #1684 Portobelo (nov sha) (23.12.) | `zbirna/krog16` | 582a292ea | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzskH4k4N12zXhXCzXA | Realizem na pravih progah brez paketov (partyslo) (19.11.) | `main` | df4d389fe | ne | commiti na originu; na main |
| session_01WbgGzskQ1Ti5o2wRq17RUn | Sovoznik na cestah: načrt (05.11.) | `sovoznik/cesta` | 9ec07695b | ne | commiti na originu; na main |
| session_01WbgGzskZfuVQpjadPe69b2 | #1594 upokojitev avtov (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsmH6BjS5636sCzP1j | PR #1131 preleti: konflikti in testi (21.12.) | `preleti/sest-prog` | 866acf636 | ne | commiti na originu |
| session_01WbgGzsmRG7VsvWPsBiUa2S | TUR podvozje #2018: spor z main (22.12.) | `podvozje/tur` | da6bde487 | ne | commiti na originu |
| session_01WbgGzsmS1eKddbGH9UdeFF | notranjost tiger (nadaljevanje) (22.12.) | `notranjost/tiger` | 84fc67857 | ne | commiti na originu |
| session_01WbgGzsmSFvVRNBd1dE9AEU | Grafika kamere za avtom: realne proge (partyslo) (19.11.) | `main` | a65fd1419 | ne | commiti na originu; na main |
| session_01WbgGzsnFs9ZdqEUGC5DArC | podvozje levk (partyslo) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsnPKGY7wg77meA17B | PR #1254 Porto Moniz: 7 konfliktov z main (21.12.) | `dodelava/portomoniz` | a35227fff | ne | commiti na originu |
| session_01WbgGzsnVGRYxZNv4hCX5tE | spori lihi PR, skupina A (21.12.) | `ccr-98b63567-10buvr` | a389bdbc8 | ne | commiti na originu |
| session_01WbgGzsoLMUiQU1dYnY6Tic | v-delu:partyslo #1391 Trki M1–M3 (#1595, #1596) (08.12.) | `zbirna/krog16` | 12f588591 | ne | commiti na originu; na krog16 |
| session_01WbgGzsoNMC4HnUk6abE4RJ | Pregled #2033 sokol (22.12.) | `podvozje/sokol` | dbce0a005 | ne | commiti na originu |
| session_01WbgGzsoVHj7bgH8NMk8Qd5 | trki promet – pragi modeli 2 (22.12.) | `trki/promet-modeli-2` | 10b9bbf3c | ne | commiti na originu |
| session_01WbgGzsojRvhE3rcNoDa7WD | STRELICA podvozje (#2011) (22.12.) | `podvozje/strelica` | 93a724fba | ne | commiti na originu |
| session_01WbgGzsoqNnkbkrFePNVjE7 | #756: world.test.mjs časovna omejitev (partyslo) (18.11.) | `main` | 59e9f5bf6 | ne | commiti na originu; na main |
| session_01WbgGzsosr8oaFiEhq2qjoV | Envalira, tretja faza (23.12.) | `dodelava/envalira-faza-3` | 4e1050c03 | ne | commiti na originu; na krog16 |
| session_01WbgGzsp3XjEaH4ra8dLr6r | P01 Bâlea dan dirke (10.12.) | `claude/balea-dan-dirke` | 08360a5fb | ne | commiti na originu |
| session_01WbgGzsp4GbRETKfBbM16n4 | grafika: Štajerska – koda (23.12.) | `zbirna/krog16` | 88121fd88 | ne | commiti na originu; na krog16 |
| session_01WbgGzspS69YpRCeLMjRYce | #1095 Šipka: do main (partyslo) (26.11.) | `zbirna/krog16` | d90933fc9 | ne | commiti na originu; na krog16 |
| session_01WbgGzspUpppqALmF7b5sV9 | Realizem kamere za avtom: mestne proge brez paketov (partyslo) (19.11.) | `realizem-mestne-proge` | cdd5bf2a5 | ne | commiti na originu; na main |
| session_01WbgGzspx6txG2BszgpA8vJ | #1080 Quezaltepeque: spor z main (partyslo) (26.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsq2KJsa6Tntm5P1hg | trki C5: prikolica (23.12.) | `slike/trki-c7-2312` | ed717e7b2 | ne | commiti na originu |
| session_01WbgGzsq6HFsT2zxWr2ij84 | 11.12: Združevanje okno 2 (proge) (11.12.) | `zdruzevanje/val-2` | c7d28fe0f | ne | ni potrebno |
| session_01WbgGzsq9kGaKWeXWMUbaj2 | #1538 obcestje pregled (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsqBUvmYi4jjoP4326 | PREGLED #1314 Promet brez kolesarjev (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsqHwLkzr1x1e6W8FQ | PREGLED #1315 Promet Južne Amerike (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsqMeciXV2u6dcyZBc | Meritev zmogljivosti main (partyslo, 9. 12.) (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsqMtrmX5aop8rufka | Dirkaska-igra PR merging (11.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsqNe3EvekPHdCzK6s | #1422 zbirka telefon: spor in preverbe (22.12.) | `zbirna/krog16` | d5ca415c0 | ne | commiti na originu; na krog16 |
| session_01WbgGzsr5ZLZv2SzJC6xgZF | koda: #1422 svež main (23.12.) | `zbirna/krog16` | e22876b4d | ne | commiti na originu; na krog16 |
| session_01WbgGzsrVNbFhM2wHY6GmCZ | Realizem G: Chapman's Peak, Južna Afrika (partyslo) (14.11.) | `realizem/g-chapmans-peak` | 490e26a56 | ne | commiti na originu; na krog16 |
| session_01WbgGzsrmyoTp6cwKekdRVB | P28 dodelava-prog.md čiščenje (10.12.) | `claude/dodelava-prog-ciscenje` | d22d8f7cc | ne | commiti na originu |
| session_01WbgGzssepKMXY3SfY3as1Y | Združevanje 17.30 (12. 12.) (12.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzssxBJCQDPdPWqFHYo | popravek #1786 Sepang tribune (22.12.) | — | — | ne | že narejeno |
| session_01WbgGzst3dF3nroqoZhUntF | popis: Vaoala (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzstD3bvskAxgX2hGJi | grafika: Koli, druga faza (23.12.) | `dodelava/koli-faza-2` | c153cfdd8 | ne | commiti na originu; na krog16 |
| session_01WbgGzstHGQp7nd6a1YX7jY | Pregled pred združitvijo: PR #1081 (21.12.) | `boksi/krozne-proge` | d4c22ee2f | ne | že narejeno |
| session_01WbgGzstTgLQTiZsN3g3Vyk | popis 200 m: Llogara (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 llogara |
| session_01WbgGzstiZBbtYGyfoXQADs | lokalni pregled PR #1596 (21.12.) | `zbirna/krog16` | c2ee13c4f | ne | commiti na originu; na krog16 |
| session_01WbgGzsu68htKub7e8s4oHd | #1256 Dodelava Savusavu: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsuDLL4oQtrRnZJPEe | Realizem E – zbirna veja #779 (18.11.) | `zbirna/realizem-e` | a3319dfe0 | ne | commiti na originu; na main |
| session_01WbgGzsuiqnpwpxoK2hcwUM | koordinator odločitev 4. 12. status (04.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsvEqvk3j26ARXxjh4 | Meni: uvod #1122 (INTRO), svež main, testi (partyslo) (02.12.) | `nove-proge/meni-uvod` | 1e8c48397 | ne | navedena veja ali commit na originu |
| session_01WbgGzsvYT8NKKpq79BMDfR | popravek #1837 Chamarel realizem (22.12.) | `realizem-popravek/chamarel` | 2fd7ba41f | ne | ni potrebno |
| session_01WbgGzsvicVqyoBUSRNqdnn | Dodelava Tianmen #1561 (brez ograje) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsvjMvxQdUezypiGym | Dodelava Termas (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsvjc1brcTcjxjFaL2 | P20 Pikes Peak makadam dan dirke (10.12.) | `claude/pikesg-dan-dirke` | 44fc17670 | ne | commiti na originu |
| session_01WbgGzsvmLucm5djqUqV8WQ | Pregled pred združitvijo: PR #1254 (21.12.) | `dodelava/portomoniz` | 22a2fcbb0 | ne | commiti na originu |
| session_01WbgGzsw3DhEJRhCxoGr7YN | P21 Savusavu dan dirke (10.12.) | `claude/savusavu-dan-dirke` | ddd631186 | ne | commiti na originu |
| session_01WbgGzsw6wMWhLAy7KcPRxx | koordinator · koordinacija 29. 11. (29.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzswAuNhxzfQWwx3a32 | podvozje notranji blok: zrcalni (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzswLL3ogwnnC8zUk3b | PR #1422 telefon, start dirke: konflikti (21.12.) | `zbirna/krog16` | 0f588e26f | ne | commiti na originu; na krog16 |
| session_01WbgGzswaiGrvjTGgd5cUw9 | #423 Avti na raven KOLIBRIJA: prevzem partyslo, združitev na vrsti (07.11.) | `main` | e4949f260 | ne | commiti na originu; na main |
| session_01WbgGzswbCNtTXiRRUkpiRi | Svež main: #1453, #1452, #1451 gradniki (partyslo) (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzswy2WmDgwdHMKbtj4 | #1093 Kudowa: svež main, races.json, CI (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsx3jXt1RiZ7zAMVCP | CI kildare #1433 (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsxMq3nP8Z315fukiR | Koordinacija partyslo (predaja 5. 12. 5.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzsxSYQHeAyLB2JQVBd | #1594 upokojitev avtov: meja telefona (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsxk9vs2iUfWxmMZaA | #1543 docs cilj prog (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzsxw4Yc4Nf6NijpcXv | #1444 delež klicev po gradnikih (09.12.) | `optimizacija/delez-gradnikov` | 3d3fff6cb | ne | commiti na originu |
| session_01WbgGzsyBSz9jqdnD92J4nN | Realizem kamere za avtom: prava dirkališča brez paketov (partyslo) (19.11.) | `main` | 6d14b9e0c | ne | commiti na originu; na main |
| session_01WbgGzsykg7vDVS2XVGax8J | P320: Monaco spoj za main (24.12.) | `proge/monaco-demo-4-2412` | b07cd62dd | ne | ni potrebno |
| session_01WbgGzsyu7WX9e3jDLL7RFn | trki promet – modeli 4 (22.12.) | `trki/promet-modeli-4` | c76e8bf6f | ne | že narejeno |
| session_01WbgGzsyy5WPAoKH1A7bPTs | Pregled kode #378 #372 #377 (06.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzszQs9oF1H38UgmYmE | #713 Realizem S4 Štajerska: svež main, testi (partyslo) (28.11.) | `zbirna/krog16` | c3a63d9dd | ne | commiti na originu; na krog16 |
| session_01WbgGzt134YVmsQn3zpZcya | koda: Krásna Hôrka #2092 – znak STOP, svež main (23.12.) | `zbirna/krog16` | dbc0aa627 | ne | commiti na originu; na krog16 |
| session_01WbgGzt13ooENQjxc3FyugN | AAA V1: zbledevanje rastja (partyslo) (26.11.) | `grafika/aaa-g0-v1` | cb65a4951 | ne | commiti na originu |
| session_01WbgGzt13pEER9Hk3e46i6U | koda: #1356 popravki po pregledu B254 (23.12.) | `zbirna/proge-15-a` | b15a7bffd | ne | ni potrebno |
| session_01WbgGzt1GTLp3xzrJJnUnX6 | trki promet – pragi modeli 1 (22.12.) | `popravek/1934-testi` | df109c565 | ne | commiti na originu |
| session_01WbgGzt1VMwHYL74VZgpm74 | pregled: lod.test.js (rdeč main) (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt1rfxpZjC2so4DVxj | Dodelava Montréal #1377 (08.12.) | `claude/montreal-dan-dirke` | 6ae7182bc | ne | commiti na originu |
| session_01WbgGzt2JTyqc7V4hfCdozT | Pregled PR #1846 Silkeborg (partyslo) (22.12.) | `zbirna/krog16` | c7cb50d5d | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzt2QvYrKTmh2Wfewrk | Pregled #1854 KONDOR GT deli (partyslo) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt2h3CFbDfzHujAfT6 | 30 avtov na raven KOLIBRIJA: naslednji avti (partyslo) (19.11.) | `avti-kolibri/starejsi` | 4011d1496 | ne | navedena veja ali commit na originu |
| session_01WbgGzt2hXMaxCBnaVDkeKY | #1093 Kudowa-Zdrój (partyslo) (26.11.) | `main` | 7c1bae81a | ne | commiti na originu; na main |
| session_01WbgGzt2sT55A6MrkdFmWeo | #1932 spor z main po goldnu (23.12.) | `zbirna/krog16` | 34c2b6c5a | ne | commiti na originu; na krog16 |
| session_01WbgGzt3KzCVD1iUZNRXyei | Dodelava Porto Moniz #1254 (partyslo, 9. 12.) (09.12.) | `dodelava/portomoniz` | 603f71ee9 | ne | commiti na originu |
| session_01WbgGzt3sEHGCDK3ba8mU9f | trki promet – preverjanje pred main (22.12.) | `trki/promet-modeli-3` | aa7224d2a | ne | commiti na originu |
| session_01WbgGzt47NHubzVSSt5Uwqd | Deli · sklop 2 · spredaj (29.10.) | `main` | a78569275 | ne | commiti na originu; na main |
| session_01WbgGzt4Ba3eHM6TD65R5ci | #1435 Katu optimizacija (22.12.) | `optimizacija/katu` | f970210b6 | ne | commiti na originu |
| session_01WbgGzt4F3oRRww5RHfVjzq | popis 200 m: Envalira (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt4Hmd1Sv5F15bU3QG | Pregled #1639 (partyslo, UKAZ 3.00) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt4RU4hAbaGjVXunKQ | popis 200 m: Livorno (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt4YfL6jaV85gNX5Xv | PREGLED #1387 Test slik menija in jezikov (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt4Zu4bAFiVJr5wbzd | #372 neskončna vožnja: predelava na Bathurst (06.11.) | `main` | 67b0763a5 | ne | commiti na originu; na main |
| session_01WbgGzt4ccgnDzX8bpymUN9 | Optimizacije: LOD dreves gradniki (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzt4vEPhr9gmbWQHrk7 | Grafika zmogljivost-1: Lusail lažji prizor (ck: 1) za Trki #608 (part… (29.11.) | `main` | c90ee1b0d | ne | commiti na originu; na main |
| session_01WbgGzt579Zq2zdbRZWrzxR | pregled Silkeborg #2137 + Nürburg #2145 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt5MWyb3Gw21oAN7cq | Deli · sklop 3 · barve in skriti deli (29.10.) | `deli/sklop3-barve` | 7bfef24a2 | ne | commiti na originu; na main |
| session_01WbgGzt5Ty3Pbg9kDffEnEn | Preleti #246 na main (partyslo) (16.11.) | `main` | 978a0b335 | ne | commiti na originu; na main |
| session_01WbgGzt5afyFkTZdGKTBev9 | #322 TITAN (+#304) na vrsti: Ready, krog, združitev (prevzem partyslo) (08.11.) | `main` | 1cfa5e3c1 | ne | commiti na originu; na main |
| session_01WbgGzt5ceWjAXyxhQJBctC | Ljudje ob progi #785 na model (partyslo) (18.11.) | `ljudje/skupine-dejavnosti` | 067f3125c | ne | commiti na originu |
| session_01WbgGzt5mKhZSeVFbotjJtL | #2009 TORNADO pregled (22.12.) | `podvozje/tornado` | 189868588 | ne | commiti na originu |
| session_01WbgGzt69Q5w6mJYqc32q4H | #1537 obcestje B: spor z main (Livorno) (22.12.) | `grafika/obcestje-b2` | 259b23c81 | ne | commiti na originu |
| session_01WbgGzt6AtTFMe5FZJVdCCB | Bâlea #1562 dodelava (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzt6PHX64HBu2SGDrii | popis: Trebević (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt6Wit9em4KhZ16mea | P03 Hiva dan dirke (10.12.) | `claude/hiva-dan-dirke` | f960d2f30 | ne | commiti na originu |
| session_01WbgGzt6geCuyDsWvnZf1Ko | Združevanje partyslo 29. 11. večer (#1312 → #1303 → #1313) (29.11.) | `grafika/atmos-odpadli-deli` | f8a856124 | ne | commiti na originu; na main |
| session_01WbgGzt6rK9CQuzJ3NLG3wB | T5 Proračun risanja proti perf.json (partyslo) (28.11.) | `zdruzevanje/val-2` | 68cd90123 | ne | commiti na originu |
| session_01WbgGzt75T6iqhgUHXNTZJ4 | Perf blizu meje oglišč (Furka idr.) (partyslo) (19.11.) | `perf-blizu-meje` | baf2f51f9 | ne | commiti na originu |
| session_01WbgGzt7GMwSpnuNZX16Dvb | #1097 Tatev: do main (partyslo) (26.11.) | `zbirna/krog16` | c0b86cd1f | ne | commiti na originu; na krog16 |
| session_01WbgGzt7N5KRv9eidGUs8Gi | v-delu:partyslo pregled PR (zastareli, zbirne) 8. 12. (08.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt7cT8H1KLqV6hDjCw | notranjost miska (22.12.) | `masina/miska` | fe0c0b959 | ne | commiti na originu |
| session_01WbgGzt7dSkuaFzTZz4vgPm | #1877 telefon si zapomni nižjo raven (23.12.) | `telefon/sence-svet` | 7be5df185 | ne | commiti na originu |
| session_01WbgGzt83FWjeRMiUXqvpFv | Čiščenje odprtih PR pod 60 (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzt8TooiukhrP5ruXkA | El Castaño palme in praproti, PR #1701 (partyslo) (22.12.) | `claude/kanal-partyslo` | e79ad5398 | ne | commiti na originu |
| session_01WbgGzt8ZG2941igCxvXmaL | pregled #1330 (medvode, d388026) (23.12.) | `pregled-voznje/1` | d388026cf | ne | navedena veja ali commit na originu |
| session_01WbgGzt8gSeFdNcrTajPk5r | Bathurst daljni teren #1511 (08.12.) | `grafika/okolica-bathurst` | 4982a1ab3 | ne | commiti na originu |
| session_01WbgGzt8jfTW1ZQAYgG5Qxz | Izris zemljevidov 2b: Rio do Rastro, Moki Dugway, Mauna Kea, Mount Ba… (29.10.) | `claude/meni-zemljevidi-izris-2b` | 23c6941a2 | ne | commiti na originu |
| session_01WbgGzt8o94vA7JsW83Kpyb | Bâlea 15. zanimivost #1562 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzt8qssmetzEsojCqmg | Dodelava Sepang #1201 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzt8rcNkuFRPxzr1Txu | #1191 Hot lap: spori, svež main, testi (partyslo) (02.12.) | `hot-lap` | f4bd5abb6 | ne | commiti na originu |
| session_01WbgGzt8x5J28y74u3a3ymh | Gorske proge: koordinacija verige (01.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt9AiNdKqobMLxscfB | popis: Ngorongoro (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzt9NNmK3EmH4oEsBhP | #1194 Zbirna meni: spori, svež main, testi (partyslo) (02.12.) | `meni/kamere-cd-1` | 9c4a569f1 | ne | commiti na originu |
| session_01WbgGzt9NsaRUfn4p947aCA | Preleti: #753 v #246, zapiranje podvojenih (partyslo) (18.11.) | `main` | ae9066a5c | ne | commiti na originu; na main |
| session_01WbgGzt9QbzM318oncvweA5 | #1085 Realizem ostanki: 11 testov in perf (partyslo) (26.11.) | `main` | 46bc34b05 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzt9mBwzndiy6LuSKNV | #1701: svež main in spor (23.12.) | `zbirna/proga-elcastano` | db0c54a0f | ne | commiti na originu |
| session_01WbgGztA5XiHg7jqkU3mVNq | #1582 Quezaltepeque rastje: spor z main (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGztAHBspYUKA82xLtwK | #1317 promet J. Amerika rdeč CI (09.12.) | `promet-ja/zbirna` | beacb3fa1 | ne | navedena veja ali commit na originu |
| session_01WbgGztAemdiKHqfUwDTwCD | TITAN podvozje (#2004) (22.12.) | `podvozje/titan` | 1066e27fe | ne | commiti na originu |
| session_01WbgGztB54egPJQPqbjEZP2 | popravek #1895 notranjost sokol (22.12.) | `notranjost/sokol` | 689533b5c | ne | že narejeno |
| session_01WbgGztBJiABr7NJHGWnhd8 | popis: Isuna (22.12.) | `realizem-popravek/isuna` | 51b9848ca | ne | navedena veja ali commit na originu |
| session_01WbgGztBNvVV6i92FTtUJxH | Koordinacija partyslo dirkaska-igra (10.12.) | — | — | ne | ni potrebno |
| session_01WbgGztBPAviNu8p6vouuU3 | Pregled #1842 Rio do Rastro realizem (partyslo) (21.12.) | — | — | ne | ni potrebno |
| session_01WbgGztBnyU1P3rP367mViB | #788 Proge 3: Ready (partyslo) (26.11.) | `zbirna/proge-partyslo-26-11` | 096a3d6dc | ne | commiti na originu |
| session_01WbgGztBtfuRQVPA1oonEMK | CI zmaj #2001 (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztCGkhtgcvjgAzSZ6M | notranjost vran (22.12.) | `notranjost/vran` | b4804609e | ne | commiti na originu |
| session_01WbgGztCcLVraVBv7WbKcdd | Pregled pripravljenih PR 1/2 (partyslo, 9. 12.) (08.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztCcqD9W2CJRJynXPa | #2062 šola: svež main + »Nazaj« v okence SCHOOL (23.12.) | `dodelava/caracoles-odgovori` | 4d1363aa9 | ne | commiti na originu |
| session_01WbgGztCi3HX4NAhDw9NWN1 | P39 pregled PR 1081–1240 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztCjmqVLuG1rq2Emeg | grafika: Nürburg #2145 najdbe pregleda in ostanki (23.12.) | `zbirna/krog16` | 9702a2077 | ne | commiti na originu; na krog16 |
| session_01WbgGztD86JV4JjnmBRbnQ7 | Nove proge 1.0, del 2: načrt in podatki poti za 11 prog (partyslo) (08.11.) | `main` | 0f374030d | ne | commiti na originu; na main |
| session_01WbgGztDCZUsHw5mEvD2XyF | Pošta med računi (08.12.) | `posta/partyslo` | 5c077ec04 | ne | commiti na originu |
| session_01WbgGztDF3EKwfCC98tCVW4 | #1275 zbirka testi (09.12.) | `zamrznjene-ven` | 70820a17c | ne | commiti na originu |
| session_01WbgGztDJW8Dx6Ey2YbSN7X | LEVK: integracija v en PR (#2023 + #1978 + #1926) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztDShCGTJ4voWLfaBb | Dodelava Giza #1212 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztDccBcsoKsjUsF61J | grafika: zemljevid Portobela v meniju (#2181) (23.12.) | `popravek/svezenj-ostankov-2312` | 15c7b7e89 | ne | commiti na originu |
| session_01WbgGztDfbDHj54f82q5NDg | ŠAKAL D: odstrani omejevalnik (#361) (06.11.) | `novi-avti/vozila` | 62c03a1e7 | ne | commiti na originu; na main |
| session_01WbgGztDmXuoRUDX2QJCaTJ | Partyslo koordinacija 2. 12. (02.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztDqzsXoNnM2tM8H15 | Šola vožnje T7 – trdna telesa (trki) (20.12.) | `sola/telesa` | 809dbf27b | ne | commiti na originu |
| session_01WbgGztEB6ssgXnVLcStAvy | #1252 Furka: oglišča pod mejo (partyslo, UKAZ 3.35) (09.12.) | `zbirna/noc-0912-c` | 919f9fe8b | ne | commiti na originu |
| session_01WbgGztEZApaKFRzt3YREwh | GAD podvozje (#1984) (22.12.) | `podvozje/gad` | 95ac90125 | ne | commiti na originu |
| session_01WbgGztEf7UJMFA1yFAHMB5 | popis 200 m: Silkeborg (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 silkeborg |
| session_01WbgGztEiqpWmReuNDo5dp4 | grafika: Envalira – koda (23.12.) | `realizem-popravek/envalira-2` | 7bfa33fc7 | ne | commiti na originu; na krog16 |
| session_01WbgGztEsGbsPszQnhaTyRN | Koordinacija partyslo 9. 12. (predaja 15.27) (09.12.) | `koncept/sola-voznje` | fff559c4c | ne | commiti na originu |
| session_01WbgGztF2h684wptmos1dAZ | Predlogi za igro (01.11.) | `main` | be6d6c1f2 | ne | commiti na originu; na main |
| session_01WbgGztFCMignk1mhy74eKg | Dodelava #1586 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztFHKNaZncAUpCqQBy | #1849 Pikes Peak spor (22.12.) | `claude/pikesg-dan-dirke-2` | ff7588ae5 | ne | commiti na originu; na krog16 |
| session_01WbgGztFRGAi9Cwchjckvg9 | spoji: #1818, #758, #2062 na noc-3 (24.12.) | `spoji/1818-758-2062-2412` | 94fdf413c | ne | commiti na originu |
| session_01WbgGztG2iRykh3C9XYb7DD | Združevanje (19.12.) | `proge/tatev-videz-2512` | 3a81192b4 | ne | že narejeno |
| session_01WbgGztGSX6XKrSpvWVJ8na | Dodelava Proge 3 #788 (08.12.) | `zbirna/proge-3` | 4c227478a | ne | commiti na originu |
| session_01WbgGztGr625RS9J87TvcvL | popravek #1791 šola vožnje (22.12.) | `koncept/sola-voznje` | 7ee6d0875 | ne | ni potrebno |
| session_01WbgGztH6TXgNXP4QPa7BoD | Dodelava Meteora (08.12.) | `dodelava/meteora` | 7d60d4fcd | ne | commiti na originu |
| session_01WbgGztHJcT47ERHU3mXfN7 | Pregled #1841 Cusco realizem (partyslo) (21.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztHY1PLR7oaozy7uDs | Proge na main: zbirka proge-15 B (7 prog) (partyslo) (02.12.) | `zbirna/proge-15-b` | 6a019909d | ne | commiti na originu |
| session_01WbgGztHZk4q4qESvhMq72P | pregled svežnja G (#2057) (22.12.) | — | — | ne | že narejeno |
| session_01WbgGztHtLsEfEMgzhWXGq5 | Zemljevidi, preleti in posnetki v meniju (29.10.) | `claude/meni-zemljevidi` | 79f8311c8 | ne | commiti na originu |
| session_01WbgGztHuq6sjZKBNfTFhjw | Proge na main: #1241 El Castaño in Meteora, svež main (partyslo) (02.12.) | `zbirna/krog16` | ab8daea03 | ne | commiti na originu; na krog16 |
| session_01WbgGztHwp7DbppfNjU3RhK | #1169 Meni kamera 1: spori, svež main, testi (partyslo) (02.12.) | `meni/kamera1` | dc2c860d4 | ne | commiti na originu |
| session_01WbgGztJZWfLm6AMDh1CjT3 | Odločitev: Kanaba trak, varnostni avto, rešilec (A) (18.12.) | `main` | d8ea3c665 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGztJq91f3eWSMHxfog1 | pregled #2104 in #2108 pravila (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztJrPL5hpw6agtvujR | grafika: Batangas – koda (23.12.) | `zbirna/krog16` | 1bf0fdc81 | ne | commiti na originu; na krog16 |
| session_01WbgGztKLQCL3XWjkCfY1TJ | Realizem E n11 (#784) dokončaj in spoji v Proge 3 #788 (partyslo) (19.11.) | `zbirna/proge-partyslo-26-11` | ba628991d | ne | commiti na originu |
| session_01WbgGztKRMxdojTLtPbtQC1 | PR #1529 Obcestje D: dokončaj (partyslo) (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGztKwNDEZPgdG8EPtzi | Testi brskalnik: rdeči PR (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztLKSd7URcG8pNmvNB | Zbirka proge-15 B #1369 (08.12.) | `zbirna/proge-15-b` | c77ce3bbb | ne | commiti na originu |
| session_01WbgGztLboJ7sqMjh2KGZJj | trki promet – modeli 3 (nadaljevanje) (22.12.) | `trki/promet-modeli-3` | f914d5222 | ne | navedena veja ali commit na originu |
| session_01WbgGztLc3vvEDUwwM8CYdY | #1783 stabilni testi (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztLkELYbv1LJEt2jow | Nova proga 1.0: London, Združeno kraljestvo (partyslo) (08.11.) | `vrsta/492-london-n3` | 0fc31fb5f | ne | commiti na originu; na main |
| session_01WbgGztLmiuN9wzDLWcXooS | Dodelava Moldo-Ašuu #1298 (09.12.) | `nove-proge/moldoashuu` | 23ad58b93 | ne | commiti na originu |
| session_01WbgGztLsRJGu6De1YQQWqr | podvozje notranji blok: skorpijon (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztMbKvtqyHbTY2TE64 | Nova proga 1.0: Furka, Švica (partyslo, linija B6) (08.11.) | `main` | 53f161451 | ne | commiti na originu; na main |
| session_01WbgGztNNUAJDSiw41kwT7w | Partyslo status update (07.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztNRCGp32uyoLqFJYh | Nova proga 1.0: Aguascalientes, Mehika – nadaljevanje (partyslo, lini… (13.11.) | `nove-proge/aguascalientes` | bdc1a13e5 | ne | commiti na originu; na main |
| session_01WbgGztNjYmQ3exyLvyCeUk | Llogara, tretja faza (23.12.) | `dodelava/llogara-hisa-472` | 65d656ca1 | ne | commiti na originu |
| session_01WbgGztP5PJJ3WFSLvruucj | ograje in drevoredi iz OSM (#1125) (22.12.) | `grafika/aaa-e0-v4` | 3db1be03b | ne | že narejeno |
| session_01WbgGztP9qVdQFZXJp5Fy7c | notranjost zrcalni (22.12.) | `notranjost/zrcalni` | eda05a24b | ne | commiti na originu |
| session_01WbgGztPEoMKZ96W7Wjvd7u | podvozje/lisica (22.12.) | `podvozje/lisica` | 6ad4473f0 | ne | commiti na originu |
| session_01WbgGztPF3WBLpSj9Wg8PJ9 | grafika: Mombasa, druga faza (23.12.) | `zbirna/krog16` | 4a5caf905 | ne | že narejeno; na krog16 |
| session_01WbgGztPMkK3Ybzwb9YZzWF | #1132 AAA V3′: testi in slike (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztPb91ZHHTjryZzfCy | popravek #1841 Cusco realizem (22.12.) | `zbirna/krog16` | d0b63ee46 | ne | commiti na originu; na krog16 |
| session_01WbgGztPtz5SfYWsETrSrYQ | #1079 Realizem 15 ostali: priprava za main (partyslo) (26.11.) | `zdruzevanje/val-2` | 83af14eb3 | ne | navedena veja ali commit na originu |
| session_01WbgGztQCqZJBPa8ytsLWha | popis: Livorno (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztQRVm31jUh2a6juVp | Dolžine Kudowa, Meteora, Šipka iz OSM (partyslo) (26.11.) | `zbirna/krog16` | 33d721028 | ne | commiti na originu; na krog16 |
| session_01WbgGztQirKdRip15gs3CPA | P320: Chapman 6. krog (zmogljivost) (24.12.) | `popravek/chapman-stalen-svet-2512` | 32992d505 | ne | commiti na originu |
| session_01WbgGztQpK1aVmujamPDVfK | Trki #608 – spoj main (Envalira, #1119), povezani krog (po predaji 36… (28.11.) | `fizika/zavetrje-poln-plin-bt` | 30a63f623 | ne | commiti na originu |
| session_01WbgGztQr2xfn4NsyEpXH9s | FSR 1 (#1930) (22.12.) | `grafika/fsr1-povecevanje` | 952ca5838 | ne | commiti na originu |
| session_01WbgGztR1i8bi5yuD6Cvv1e | Cisterna v dežju: lažja prikolica (partyslo) (22.12.) | `cisterna/lazja-prikolica-dez` | 725595467 | ne | commiti na originu |
| session_01WbgGztR4grrcdM2CpEp6F7 | popis: canaries (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztR6B31KcrmwhcfiWe | detajl/skobec (22.12.) | `podvozje/skobec` | e29d4b6d5 | ne | commiti na originu |
| session_01WbgGztR6fq9r7iTPPnXNsS | Dodelava Trebević #1610 (09.12.) | `zbirna/krog16` | 77d278a29 | ne | commiti na originu; na krog16 |
| session_01WbgGztRYhw7A2wTn8tYF3Y | Tapini, tretja faza (23.12.) | `slike/tapini-faza-3` | 0bc994fa0 | ne | commiti na originu |
| session_01WbgGztRrorswTehNMdbg2S | Gneča #1319 (#1318 + #1192) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztRu39ZA5S63x2mFL7 | poskusni spoj paketa prog (#2089–#2094) (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztSMLMBZMvN5FiXZmZ | popis: Hakone (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztSXkKBLzxjGHsL851 | Batangas: bliže resničnosti (22.12.) | `zbirna/krog16` | dbf625bfb | ne | commiti na originu; na krog16 |
| session_01WbgGztSjPePxE14eZww2ic | Pikes sveženj (#1702, #1828, #1849) (22.12.) | `zbirna/krog16` | e6b48cb3f | ne | commiti na originu; na krog16 |
| session_01WbgGztT2WHEKGPxgNkYL7r | #1302 Tri formule: dokončanje, svež main, testi (partyslo) (01.12.) | `novi-avti-5-slike` | bf6910b79 | ne | commiti na originu |
| session_01WbgGztTDRNh8MZ2iXZrgbg | v-delu:partyslo zbirna optimizacija (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztTLMttPxb3nY9LZuD | Kolesarji in motoristi: izbris iz cele igre (partyslo) (29.11.) | `promet-ja/osnova` | 6e3ccb58c | ne | commiti na originu |
| session_01WbgGztU7zYfdikVM9pLMS3 | Ngorongoro #1245 (+#1474) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztUJeVx9VR68PBRGsh | Spori #788 Proge 3 z main (26.11.) | `zbirna/proge-3` | 3502ea72a | ne | commiti na originu |
| session_01WbgGztULsqygzPVbzr62iL | Proge 2 #756 – prevzem partyslo (17.11.) | `main` | 1c4597dd1 | ne | commiti na originu; na main |
| session_01WbgGztUPMyxGWkibi3Vkqa | Dodelava Giza #1212 (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztUmS99rsf4z284UbA | Nova proga 1.0: Izoard, Francija (partyslo) (07.11.) | `main` | 252f18cf3 | ne | commiti na originu; na main |
| session_01WbgGztUrPdkhYjbEN9mn1c | #1078 Obcestje ostale: svež main, zbit sneg 10– (partyslo) (28.11.) | `zbirna/obcestje-2311-ostale` | 672186aa0 | ne | commiti na originu |
| session_01WbgGztV7GjsLpg17enSugR | #1193 manjkajoče: Cusco — izletna cona, lang.js (partyslo) (02.12.) | `proga/cusco-izletna-lang` | 2d198c166 | ne | commiti na originu |
| session_01WbgGztVGgwbjCJgEkNYvWv | Odločitev: Atlas videz C in meja oglišč A (18.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztVYKJYJsyomo68EFs | Dodelava Kudowa-Zdrój (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztVeGEp7h32EcxnvQ9 | #788 zbirna proge 3: padle preverbe (22.12.) | `zbirna/proge-3` | f1eb512d9 | ne | commiti na originu |
| session_01WbgGztViywqKFc4XMzM4eg | Šola vožnje T1 – ogrodje (20.12.) | `sola/ogrodje` | 7f3970462 | ne | že narejeno |
| session_01WbgGztWVs5qFhz17jmEHtd | popis: Medeu (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztWc4eCsHqUnMkxcFk | Koordinacija partyslo (predaja 5. 12. 8.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztWcKQc2vBndR6TofT | Misije · veriga C · skupina 4 (sneg) (29.10.) | `misije/skupina-4` | 558b2b1b1 | ne | commiti na originu; na main |
| session_01WbgGztWoUK4NRECTrwWMu3 | Zvoki okolja ob progi: načrt (05.11.) | `zvoki-okolja/nacrt` | 7adbf0e3e | ne | commiti na originu; na main |
| session_01WbgGztWsgZ6oRBWNLNihPC | #1169 Kamera 1 zemljevidi, skupina 1 (partyslo) (27.11.) | `meni/kamera1` | 167029af6 | ne | commiti na originu |
| session_01WbgGztWxQ8rbYCGQgpXb7d | PREGLED #1599 Kanaba (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztWzt5dWv9mGfKygnL | Tianmen #1561 (08.12.) | `claude/kanal-partyslo` | 649232b13 | ne | commiti na originu |
| session_01WbgGztX2Mvd88r1sUdEoiU | popis: Sa Calobra (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztXLy2XFCNHJtMgXV1 | popravek #1904 notranjost zrcalni (22.12.) | `notranjost/zrcalni` | 83f6291d7 | ne | ni potrebno |
| session_01WbgGztXRBEZkzVD8VD1k6x | Deli · sklop 2 · streha (29.10.) | `main` | 5c7efcc59 | ne | commiti na originu; na main |
| session_01WbgGztXn1Kzcb8rKCRXSMM | Šola vožnje T3 – dirkališče (20.12.) | `sola/steza` | 856a5d583 | ne | commiti na originu |
| session_01WbgGztXpjZTfxCRbBNNotd | koordinacija 12.12 noč (12.12.) | `claude/zdruzevanje-jure-kopac26-vog7it` | 0c4e8558c | ne | commiti na originu |
| session_01WbgGztXyR6YHf8RP651Lni | Tablo #382 seje in nastavitve (18.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztY5NaAMKymmszvDPG | trki promet – modeli 2 (22.12.) | `trki/promet-modeli-2` | 10f260c9d | ne | že narejeno |
| session_01WbgGztY6MJ8moNyx6yGiPm | pregled: #2089 Batangas razlika do bcce8d6 (23.12.) | `dodelava/batangas-resnica` | bcce8d6f6 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGztYAa8g2kLXeS2nAcb | Združevanje 11.30 (12. 12.) (12.12.) | `dodelava/eljem` | 0acb3af5f | ne | commiti na originu |
| session_01WbgGztYMF96UjZUfmnLBY9 | Spa (dodelava) (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztYWRGaEt72rxfv3Yp | Tuzla, tretja faza (23.12.) | `slike/tuzla-faza-3` | 884fc3ec9 | ne | commiti na originu |
| session_01WbgGztYadEBZn7f8GPUgt6 | nestabilen test gneca-spa (perf) (21.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztYbsAAUXLBuKNzhX4 | optimizacija Kildare in Katu (#1433, #1435) (22.12.) | `optimizacija/kildare` | 3363e6ab6 | ne | commiti na originu; na krog16 |
| session_01WbgGztZB6PzTHdCjCvrxY2 | Optimizacije: dopolni zbirno #1647 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztZDKn1jS5UtdrGu43 | notranjost modras (22.12.) | `masina/modras` | bf1ea6beb | ne | že narejeno |
| session_01WbgGztZWgvRtXhfEaCuaMM | #1091 Chamarel: do main (partyslo) (26.11.) | `zbirna/krog16` | f33cdae39 | ne | commiti na originu; na krog16 |
| session_01WbgGzta1hcdvi4KbchAn3Q | Kanaba #1599 dodelava (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztaWiQE4yDcXbnNion | popravek #1663 Livorno svetloba (22.12.) | `dodelava/livorno-svetloba` | adabb70ab | ne | ni potrebno |
| session_01WbgGztahNaCnEBTta63kYZ | masina/zrcalni (22.12.) | `masina/zrcalni` | d9d9fde11 | ne | commiti na originu |
| session_01WbgGztb4DAme1YvGnwdrnB | Quezaltepeque #1634 (+#1582) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztbUGMbkHTdwyprDLf | Zandvoort #2091: odpadli deli na pokošeni travi (23.12.) | `zbirna/krog16` | 01b0397db | ne | commiti na originu; na krog16 |
| session_01WbgGztbdgqpBV4HCCKz2kp | grafika: Tuzla – koda (23.12.) | `zbirna/krog16` | 1e90afc24 | ne | commiti na originu; na krog16 |
| session_01WbgGztbrqCAGs8Uaifj4uh | #1252 Dodelava Furka: rdeč krog, svež main (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztbsKD5dpuYtHRRwKS | #246 Luč v meniju: sled v barvah strmine, stalna hitrost (partyslo) (11.11.) | `main` | d89733d75 | ne | commiti na originu; na main |
| session_01WbgGztc8hEWSAomKpN2cZD | popravek: #1877 telefon, sence (23.12.) | `telefon/sence-svet` | faa38f830 | ne | commiti na originu |
| session_01WbgGztcU3SyCCHzPk7591H | Šola vožnje T8 – stebrički in števec (trki) (20.12.) | `sola/stebricki` | 6c77fbdaa | ne | commiti na originu |
| session_01WbgGztcVHKomBETzPvckEe | Veriga nove proge N1–N6: svež main skozi verigo, ena zbirna veja za m… (09.11.) | `main` | 56bc7f02b | ne | commiti na originu; na main |
| session_01WbgGztcu63trQuTzy3aSGW | šola vožnje: »Nazaj« in telefon (#2062) (23.12.) | `dodelava/cusco-odgovori` | 6ed47f4c6 | ne | commiti na originu |
| session_01WbgGztdV45JnP8cueE1K1U | PREGLED #1607 Ujarrás (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztdW3XFFwK5uy1cnt2 | PREGLED #1384 Test telefona (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztdej47KpcWmJvXiJr | #1348 Nestabilni testi: pitstats, smoke2 Ghoufi, pitsound (partyslo) (02.12.) | `main` | dc5d5ceda | ne | commiti na originu; na main |
| session_01WbgGztdpPbbZRb1Fpxqamv | Koordinacija partyslo (predaja 5. 12. 19.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzteR7PSe2NUgQnMCBa | Pregled PR #1822 Luanda (partyslo) (22.12.) | `zbirna/krog16` | a69b93a64 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzteV5Nc1RkuMsRumQ1 | pregled #1838 (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztfDEjJo4XHaQhs7eu | Dodelava Stavrovouni (08.12.) | `dodelava/stavrovouni` | b68895119 | ne | commiti na originu |
| session_01WbgGztfRe39pP3fkSxG9a5 | Dodelava Batangas #1609 (partyslo, 9. 12.) (09.12.) | `claude/batangas-dan-dirke` | 399a6cbd7 | ne | commiti na originu |
| session_01WbgGztfZ5Y19CCUpHqdEU2 | Pregled #1683 podaljšava Koli (partyslo) (22.12.) | `zbirna/krog16` | 54f223ffe | ne | commiti na originu; na krog16 |
| session_01WbgGztfkVB3D8YiRhadiMh | Dodelava Seul #1603 (08.12.) | `zbirna/krog16` | 853728aa4 | ne | commiti na originu; na krog16 |
| session_01WbgGztgfHwFvW39zcKDbe7 | popravek pregleda: notranjost medved #1925 (22.12.) | `notranjost/medved` | 05548194e | ne | commiti na originu |
| session_01WbgGztgojXRLoT6vWecZxE | 10 novih prog za predstavitev (11.11.) | `slike/nove-proge-10` | 8ba828b23 | ne | commiti na originu |
| session_01WbgGzthJ1AkiYjP2FP79NR | Koli podaljšava (#1683) (22.12.) | `podaljsava/koli` | a068c47ac | ne | commiti na originu; na krog16 |
| session_01WbgGzthJFQ49EtJKMpLwjG | Šola vožnje T2 – parkirišče (20.12.) | `sola/parkirisce` | 2ee90132d | ne | commiti na originu |
| session_01WbgGzthLUpHFKuQuDV926z | dvojne table razdalj Batangas, Lombok, Štajerska in ostale krožne pro… (23.12.) | `zbirna/krog16` | e5579f1a4 | ne | commiti na originu; na krog16 |
| session_01WbgGzthXtKcekHkvq1Fxdk | PREGLED #1457 Optimizacija Furka (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzthdLgTYZebLyCXq7e | #1194 zbirna meni (09.12.) | `meni/kamere-2` | bff11cfb5 | ne | commiti na originu |
| session_01WbgGzthgomB4umQHfSJSbi | #668 Realizem S0 stavbe: rdeč brskalniški test, svež main (partyslo) (28.11.) | `zbirna/krog16` | 7d704c76d | ne | commiti na originu; na krog16 |
| session_01WbgGzthygTYW4gc4wwDFs1 | popis: Montréal (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzti5dAbBR24kzWjM22 | popravek #1660 zbirka telefon (22.12.) | `telefon/zbirna` | d96c95a9d | ne | commiti na originu |
| session_01WbgGztiHmzH137b83QBSfL | Pregled #2031 lisica (22.12.) | `podvozje/lisica` | caaa9a242 | ne | commiti na originu |
| session_01WbgGztiL1VCMG1NRL9DrxH | popis: Chamarel (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztiThkQY6WgFv8QoKm | podvozje/skorpijon (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztibtTt7aknM4CNX1h | Nova proga 1.0: Lombok, Indonezija (partyslo, linija A14) (09.11.) | `main` | 94549189c | ne | commiti na originu; na main |
| session_01WbgGztjBcWLVHukegkrYrE | Dokončanje prog · skupina 3 (Kanada, Avstralija) (29.10.) | `claude/dokoncanje-prog-g3` | 9dbace287 | ne | commiti na originu |
| session_01WbgGztjDqMwGfLYxuCtkzQ | trki C0: ogrodje (nad #1932) (23.12.) | `trki/priprava-c1-c10` | 2ad6e1cf9 | ne | commiti na originu |
| session_01WbgGztjMmYHhKnZfvgEU7M | popis: Buriram (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztjNGVQVwtf7dFWbnx | #755 Meni: menu.test tablet pokonci po svežem main (partyslo) (19.11.) | `main` | 01104182f | ne | navedena veja ali commit na originu; na main |
| session_01WbgGztjZgTWPK2RYRYugWV | Pregled PR #1809 Lusail (partyslo) (22.12.) | `zbirna/krog16` | 5ff8000de | ne | commiti na originu; na krog16 |
| session_01WbgGztjc9jBQUc52sGAXCV | #1662 orodje delo-seznam (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGztjsn147DaBjZc7YPC | kariera meni in krogi (#1776, #1775) (22.12.) | `popravek/zemljevid-kariere-oglisca` | b3c896ff7 | ne | commiti na originu |
| session_01WbgGztjyje9aUS9DVo7Xpe | popis: Ujarrás (22.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 ujarras |
| session_01WbgGztkWy1Erp6zsjhTPEn | PR #1435 optimizacija Katu-Jaryk: preverjanje (21.12.) | `optimizacija/katu` | ce1747e57 | ne | commiti na originu |
| session_01WbgGztksK3C3cLQ5izSAeB | Trki C3: manjkajoči testi in lažno čelo v Kildaru (23.12.) | `trki/c3-celo-zidu` | 4d12944b6 | ne | commiti na originu |
| session_01WbgGztm7gjbbqoSqieGFEp | popravek #1585 zbirna grafika chase (22.12.) | `zbirna/grafika-chase-ostanki` | 98632161c | ne | že narejeno |
| session_01WbgGztmMpQHP8S6kBsBi7S | podvozje/zrcalni (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztmZEAkZp85kPSDKrH | #1080 Quezaltepeque: vrstica #779 v vrsti, svež main (partyslo) (26.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztmvJnjSYAV5BFZfPy | popravek #1845 Envalira (22.12.) | `zbirna/krog16` | e48fd7bef | ne | ni potrebno; na krog16 |
| session_01WbgGztnsrWqsxJg1azLzHq | P322 sveženj faza-3-ostali (24.12.) | `zbirna/faza-3-ostali-b-2412` | 9d856e228 | ne | commiti na originu |
| session_01WbgGztnxKRoGF4ePTbmZKS | #1119 Zatikanje: svež main, testi (partyslo) (27.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztny4npY6jfKhaUqm2 | pregled #1863 Trebević (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGztoBDGStaF4VDQFJN3 | Snop žarometov ponoči (23.12.) | `slike/snop-zarometov` | 315eaf2fa | ne | commiti na originu |
| session_01WbgGztoKedAVBdGMGnm1ec | Pregled PR #1814 Porto Moniz (partyslo) (22.12.) | `dodelava/portomoniz-resnica` | 8b575d96c | ne | commiti na originu |
| session_01WbgGztoQrcauPFsUmZra2m | Združevanje · 9. 12. (partyslo) (08.12.) | `zbirna/svezenj-8-12` | 41a050d45 | ne | commiti na originu |
| session_01WbgGztoX3ktTWycEvuFi5C | popravek #2164 šotor Tianmen (23.12.) | `zbirna/krog16` | 85e8af989 | ne | commiti na originu; na krog16 |
| session_01WbgGztp4Yx7MNhXfHGFtaK | grafika: Envalira, druga faza (23.12.) | `zbirna/krog16` | 295232a41 | ne | commiti na originu; na krog16 |
| session_01WbgGztp6HZ52ppKoxQmAK7 | PREGLED #1609 Batangas (partyslo, UKAZ 3.45) (09.12.) | `zbirna/krog16` | 490ae4d0b | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGztpgkpfvV7VNnw6zao | Dodelava Pembrey (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztpjj7LAL98gpgF8UA | Gorske smučarske proge (31.10.) | `ccr-c1473a1f-vndd09` | 7b74f5d3d | ne | commiti na originu; na main |
| session_01WbgGztpqBA8uE6vNhLxZFb | Dokumenti: osem novih dirkališč izven Evrope v načrt (partyslo) (08.11.) | `main` | 63d9e06eb | ne | commiti na originu; na main |
| session_01WbgGztpv919FLrFJ1tPuh5 | Lestvica prijateljev: načrt (05.11.) | `lestvica-prijateljev/odlocitve` | 68df9e9bd | ne | commiti na originu |
| session_01WbgGztq266coXsD4TioNe1 | Nova proga 1.0: Sepang, Malezija (partyslo, linija A13) (09.11.) | `vrsta/sepang-19b` | 6ab01b554 | ne | commiti na originu |
| session_01WbgGztqLCL8czQbuZ4nDU5 | #1030 Telefon oglišča: svež main, testi in slike (partyslo) (26.11.) | `zbirna/krog16` | 891c9097d | ne | commiti na originu; na krog16 |
| session_01WbgGztqW7NeBpDN96Lsu8R | #1877 telefon: sence in svet, spor z main (22.12.) | `telefon/sence-svet` | 5dfd0198a | ne | ni potrebno |
| session_01WbgGztqvQkUzpsHTufdP5G | grafika: Kågeröd, druga faza (23.12.) | `zbirna/krog16` | b455e1b9b | ne | commiti na originu; na krog16 |
| session_01WbgGztr8pPSky65HYXD7U6 | Krásna Hôrka: bliže resničnosti (22.12.) | `zbirna/krog16` | c86af0c44 | ne | že narejeno; na krog16 |
| session_01WbgGztrBnYRqvKisYamNpX | koda: #1932 dnevnik udrtin (pregled, točka 1) (23.12.) | `zbirna/krog16` | 5852efcb9 | ne | že narejeno; na krog16 |
| session_01WbgGztrDH9QwvZqyebHQcK | Dodelava Šipka #1095 (09.12.) | `zbirna/krog16` | ecb7a1106 | ne | commiti na originu; na krog16 |
| session_01WbgGztrUeoZGxVB5f1cYjj | #259 na vrsti: spoj z #319 in združitev (05.11.) | `claude/rezerva-obremenitve` | 2713fdb43 | ne | commiti na originu; na main |
| session_01WbgGzts1Q5KiH7q6T7RRxD | #1845 Envalira: spor z main (22.12.) | `zbirna/krog16` | 7bcbe856f | ne | commiti na originu; na krog16 |
| session_01WbgGzts7bQ3HctTRvEAGr3 | grafika: Štajerska (rbring) tribune in PR (23.12.) | `zbirna/krog16` | 9fc61a935 | ne | commiti na originu; na krog16 |
| session_01WbgGztsDYgza7y6D8KBho2 | #1661 Stavrovouni pregled (22.12.) | `dodelava/stavrovouni` | 27e894367 | ne | commiti na originu |
| session_01WbgGztsQDJJVhWwQLDwYsr | grafika: Seul #2128 odseka 1600–2600, 2800–2980 m (23.12.) | `zbirna/krog16` | 372f9dc1b | ne | commiti na originu; na krog16 |
| session_01WbgGztsRCq3HQcErxHbEeP | Nova proga 1.0: Seul, Južna Koreja (partyslo, linija B11) (09.11.) | `main` | d4daacc1b | ne | commiti na originu; na main |
| session_01WbgGztsUvRySmPuFehinjH | promet #1314 in #1315 (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGztsjoo7GPtPGJdnYgX | Suzuka in Irohazaka v test (partyslo) (15.11.) | `proge/suzuka-iroha-v-test` | 577ad8acf | ne | commiti na originu |
| session_01WbgGztsnHRr9kxRp9k4URd | popis: Bathurst (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztstEha3KfRbxqr3yV | #1453 world-rbring (09.12.) | `optimizacija/world-rbring` | df2967698 | ne | commiti na originu |
| session_01WbgGztszC9DfdTwzJpMvZD | integracija ZRCALNI VLAK (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztt3f5Snn69geNUiSt | Pravila O-8-1 in O-8-2 na main (partyslo) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzttEZbsssagsve4RBs | popis: Izoard (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzttMFwDHcs16mCamHB | boksi in pregled vožnje (#1081, #1330) (22.12.) | `pregled-voznje/1` | 5b3cfc679 | ne | commiti na originu |
| session_01WbgGzttUTFhZvxft5BGQVq | popravek #1610 Trebević (22.12.) | `zbirna/krog16` | 7629a5ad6 | ne | ni potrebno; na krog16 |
| session_01WbgGzttk5oiN4HZ4kwzFiQ | masina/tiger (22.12.) | `masina/tiger` | 94cd8f167 | ne | commiti na originu |
| session_01WbgGztu7eUYfEqPAgpP7wP | Tatev oglišča #1371 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztuYSz4NiVByUpu6ZN | #1081 boksi (09.12.) | `boksi/krozne-proge` | f25f5c293 | ne | navedena veja ali commit na originu |
| session_01WbgGztuuH8LfuKjbw4dxZf | #1335 Pregled vožnje 7: dokončanje, svež main (partyslo) (02.12.) | `pregled-voznje/7` | 6e21a0be0 | ne | commiti na originu |
| session_01WbgGztv7vbtBjg6aNkvy7d | #1094 Meteora: svež main, popravki, testi (partyslo) (27.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztvPJm6q7Nn3H6xzE3 | Livorno, tretja faza (23.12.) | `slike/livorno-faza-3` | d2e22c47c | ne | commiti na originu |
| session_01WbgGztviteCmD7S2Mmabpd | #955 Cisterna def.vehicle (Tapini): spori, svež main (partyslo) (02.12.) | `cisterna/def-vehicle` | 1718416f9 | ne | commiti na originu |
| session_01WbgGztvpLYyip6Biyd1yiE | #1237 Dodelava Vaoala: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztw7i2qsPeNEPubSuL | Preleti za 12 pravih prog (partyslo, model ultracode) (10.11.) | `main` | 0dc404688 | ne | commiti na originu; na main |
| session_01WbgGztwCRCSGx4D69CioNn | popravek #1661 Stavrovouni (22.12.) | `dodelava/stavrovouni` | 5f85a0053 | ne | ni potrebno |
| session_01WbgGztwMqYR6JRoNJXQ63g | #2023 LEV KABRIO pregled (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztwR4793FeHAiuKan2 | CI hitrejši testi #1392 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztwZjaWzys5krrQce4 | P13 Batangas dan dirke (10.12.) | `claude/batangas-dan-dirke` | 11cd0d035 | ne | commiti na originu |
| session_01WbgGztwwKBQi8s9Md1NR83 | #1601 CI predogled (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztx1nWAfMFkBkA7uzs | integracija TIGER (22.12.) | `podvozje/tiger` | dc99d5400 | ne | že narejeno |
| session_01WbgGztxCCAJoF9zwqKnyxb | ponovni pregled #2101 stavbe, vir (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztxDS1xtceV3r945BV | #1048 Kronometer: svež main, slike zdaj in potem (partyslo) (26.11.) | `kronometer/vse-proge` | 2b2f2db47 | ne | navedena veja ali commit na originu |
| session_01WbgGztxKsjbCCi5YfNyosm | Partyslo koordinacija (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGztxqtUiMivuuEPPW3a | #1193 manjkajoče: Chapman's Peak — izletna cona, lang.js (partyslo) (02.12.) | `proge/chapman-izletna-cona` | 8b48411b9 | ne | commiti na originu |
| session_01WbgGztxt7aJenpJpK8pd8o | #1561 Tianmen: ograja na 2200 m po OSM (partyslo, odločitev 4.12 B) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGztxvML4tS6bTtqJwod | #788 Proge 3: na svež main ali razdelitev (partyslo, 8. 12.) (08.12.) | `zbirna/proge-3` | 03dee3ac6 | ne | commiti na originu |
| session_01WbgGzty9FJQSGtpDQ6dfqy | popravek #1901 notranjost zmaj (22.12.) | `notranjost/zmaj` | 9003d7e70 | ne | ni potrebno |
| session_01WbgGztya2ucgYb5o47ULLp | Realizem kamera skupina 1, nadaljevanje #798: Nürburg, Pikes Peak, gr… (19.11.) | `main` | 960eb0567 | ne | commiti na originu; na main |
| session_01WbgGztyeWSKBU5SSRjqntJ | Tianmen: bliže resničnosti (22.12.) | `zbirna/krog16` | 0cd57214e | ne | že narejeno; na krog16 |
| session_01WbgGztyteL5C7f1ZnT4GWf | popis: Portobelo (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGztz34fJDD629QWvqfA | #1542 + #1546 dokumenti 4. 12. (09.12.) | `main` | e038c4935 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGztz4oZHc51KUHsuG8e | Misije · veriga A · skupina 5 (tovor) (31.10.) | `misije/skupina-5` | 6c2c43fa4 | ne | commiti na originu; na main |
| session_01WbgGztzHTCE7UBPdndsMnQ | Prevzem zastarelih PR 4/4 (partyslo, 9. 12.) (09.12.) | `vrsta/pospravi-2026-11-27` | 6a5bdec90 | ne | commiti na originu |
| session_01WbgGztztAjvxNqTaAr5R5g | masina/sokol (22.12.) | `masina/sokol` | e9911d4f7 | ne | commiti na originu |
| session_01WbgGztzuA1FbvcQqSrbUUk | popis: El Jem (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzu1VNtVxaR6eBtjBMd | Tianmen #2094: rjavi pas na mostu + vir krošenj (23.12.) | `zbirna/krog16` | 7fa60462e | ne | commiti na originu; na krog16 |
| session_01WbgGzu1gJGsJrBNacH1nYQ | PR #1622: kaj še manjka na main (21.12.) | `zbirna/krog16` | 15523f480 | ne | ni potrebno; na krog16 |
| session_01WbgGzu1hHPLDT6Js5d2TcL | PREGLED #1459 Optimizacija Porto Moniz (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzu1mkKoXxsN7JVJX8Z | Pregled #1637 (partyslo, UKAZ 3.00) (09.12.) | `zbirna/noc-0912-a` | 728eff724 | ne | navedena veja ali commit na originu |
| session_01WbgGzu1vBUcCWHcRHBP6HA | PR #1682 Isalo: dokončaj (partyslo) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzu27qXZeMFDsYZEY9Q | Zbirna veja nove proge N2: Pembrey, Kildare, Sa Calobra, Kotor (party… (08.11.) | `vrsta/498-n2-zbirna` | 7b6bba750 | ne | commiti na originu; na main |
| session_01WbgGzu285aCZzTzwjebxgf | grafika: Mombasa #2141 stavbe na nasprotnem vozišču (23.12.) | `zbirna/krog16` | ebde8e6fa | ne | commiti na originu; na krog16 |
| session_01WbgGzu2bMPsq1WUaZyH9aU | #1131 Preleti: 6 prog (osvežitev) (18.12.) | `preleti/sest-prog` | e1159e9cf | ne | commiti na originu |
| session_01WbgGzu3FnhtReG8Y3yru9u | grafika: Portobelo – koda (23.12.) | `dodelava/portobelo-odgovori` | bc2acc5be | ne | commiti na originu; na krog16 |
| session_01WbgGzu3PUZiMN7YNxd9LiK | Trki M2 #1595: sledi in steklo na novem main (23.12.) | `slike/m2-sledi-steklo-2312` | ce4c8202e | ne | commiti na originu |
| session_01WbgGzu3TCUvjcxXuJANvEE | PREGLED #1260 Koror (partyslo, UKAZ 3.45) (09.12.) | `realizem/koror-o315` | 1e8033842 | ne | navedena veja ali commit na originu |
| session_01WbgGzu3dd8Zd6HKG5x1A6F | #1236 Dodelava Mã Pí Lèng: rdeč krog (partyslo) (02.12.) | `zbirna/krog16` | 37e72483c | ne | commiti na originu; na krog16 |
| session_01WbgGzu3haWFUPTfDEXSnwj | #1435 Katu-Jaryk: manj klicev risanja (osvežitev) (18.12.) | `optimizacija/katu` | 1248d046e | ne | commiti na originu |
| session_01WbgGzu3iaFHGooW8ZaKhdX | podvozje/medved (22.12.) | `podvozje/medved` | 380a86b6a | ne | commiti na originu |
| session_01WbgGzu3pXDGrBSwUiFVnuo | pregled Livorno #2127 + Isalo #2126 (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzu3qWufFrJUp6qZ7Gq | grafika: Montréal, druga faza (23.12.) | `dodelava/montreal-faza-2` | 073c3a337 | ne | že narejeno; na krog16 |
| session_01WbgGzu3skHeEX3BYzqoLsL | Vrsta 26. 11. (partyslo) (26.11.) | `vrsta/partyslo-26-11` | 64e437fc0 | ne | commiti na originu |
| session_01WbgGzu42BxvMwmgjSFxRx4 | Izris zemljevidov 1b: Big Sur, Uncompahgre (helikopter) (29.10.) | `claude/meni-zemljevidi-izris-1b` | c4d282582 | ne | commiti na originu |
| session_01WbgGzu43B5zePnByZ7BWPW | #788 Zbirna Proge 3: svež main, testi, slike (partyslo) (26.11.) | `zbirna/proge-3` | d8a9bc3e7 | ne | commiti na originu |
| session_01WbgGzu4B78fpfE6hWnPzS7 | Dodelava Livorno (08.12.) | `claude/livorno-dan-dirke` | eec41cb10 | ne | commiti na originu |
| session_01WbgGzu4PFq1aRaGAEnm8Ek | Bâlea #1562 (08.12.) | `proge/balea-podaljsanje` | 665f34414 | ne | navedena veja ali commit na originu |
| session_01WbgGzu4SUxyH2WuqG81bYM | Popravki iz pregleda: lihi PR (partyslo, 9. 12.) (09.12.) | `zbirna/proge-15-b` | a9a4a014a | ne | commiti na originu |
| session_01WbgGzu5G6n1GGBvt4c5x92 | Osvežitev #1596 nad #1595 (24.12.) | `zbirna/krog16` | 0792facdf | ne | commiti na originu; na krog16 |
| session_01WbgGzu5bBmFSGgPh8mt553 | podvozje notranji blok: tur (22.12.) | `podvozje/tur` | c3d1ec6fb | ne | že narejeno |
| session_01WbgGzu5zF8WmCrSQGhqCRn | T10 Zastareli PR: seznam za »ok« (partyslo) (28.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzu6D8zFxVJWCH8mDU5 | Grafika AAA E0: H2′ oznake cestišča (partyslo) (26.11.) | `grafika/aaa-e0-sr1` | d0e71637e | ne | commiti na originu |
| session_01WbgGzu6G7qr7L2dGLoJNcw | #1120 nepotrjene mere: viri ali odstranitev (partyslo) (26.11.) | `grafika/aaa-e0-h2` | b21b2e9f0 | ne | commiti na originu |
| session_01WbgGzu6NpPkwdP3YWMecSN | Dež s kamere za avtom #811, nadaljevanje: skupini 3 in 4 (partyslo) (19.11.) | `main` | e496e1d3d | ne | commiti na originu; na main |
| session_01WbgGzu6gfSdCqqDosb6vMg | Trebević #1610 2. krog (09.12.) | `zbirna/krog16` | ad1aa5b57 | ne | commiti na originu; na krog16 |
| session_01WbgGzu6hf2TV2q1VFxGKtF | Harju: testna proga (partyslo) (19.11.) | `proge/harju-testna` | 5c05a89c6 | ne | commiti na originu |
| session_01WbgGzu6w4VKxWYohE5pRZT | #1097 Tatev: svež main, popravki, testi (partyslo) (27.11.) | `zbirna/krog16` | 0da1eb072 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzu7RL5pbsBGL79Nxij | PR #1789 pravila: konflikti (21.12.) | `claude/pravila-19-12` | aa23e9e55 | ne | commiti na originu |
| session_01WbgGzu7T4MSuWkg2VkJrH5 | grafika: Tapini, druga faza (23.12.) | `slike/tapini-faza-2` | 9638437df | ne | commiti na originu |
| session_01WbgGzu87yzhj3NduqzeZYC | Kagerod raba tal (23.12.) | `realizem-popravek/kagerod` | b948a502f | ne | commiti na originu; na krog16 |
| session_01WbgGzu89UzJjW7GHUoNwWu | Pregled #2037 ŠKORPIJON (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzu8FRqmQLifHaLADLk | Dodelava Stavrovouni #1661 (09.12.) | `dodelava/stavrovouni` | 22b3de2d8 | ne | commiti na originu |
| session_01WbgGzu8GAvXGsr1nu2P2kH | #1084 Garaža: spor z main (partyslo) (26.11.) | `garaza/animacije-2` | b90123242 | ne | commiti na originu |
| session_01WbgGzu8dkGt28FikXmr73w | #1660 telefon zbirka (22.12.) | `telefon/zbirna` | 81b7c91f6 | ne | commiti na originu |
| session_01WbgGzu8pR5kxNttstJzVss | Telefon: zbirna #1415–#1427 (08.12.) | `telefon/zbirna` | a517aebb9 | ne | commiti na originu |
| session_01WbgGzu8vcBKk5xXbo4wCft | Pravila 17. 11. v #769 + krajši CLAUDE.md (partyslo) (17.11.) | `main` | 14945178a | ne | commiti na originu; na main |
| session_01WbgGzu991oHr9YThNzTeu3 | Grafika kamere za avtom: skupina 3 (Medvode, Montréal, Štajerska, Cha… (19.11.) | `main` | f43ca7605 | ne | commiti na originu; na main |
| session_01WbgGzu9KBbCKGSk5XksH2y | #788 Proge 3 / Cromwell: svež main, popravki, testi (partyslo) (27.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzu9MQHxha69vcVkpK2 | P15 Gudauri dan dirke (10.12.) | `claude/gudauri-dan-dirke` | 41e3f78a9 | ne | navedena veja ali commit na originu |
| session_01WbgGzu9NPtuEEU4tQsUdaD | pregled: Batangas #2089 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzu9a46xPKr77DECMnc | Nova proga 1.0: Pembrey, Wales (partyslo) (08.11.) | `main` | 47438e64c | ne | commiti na originu; na main |
| session_01WbgGzu9cHzMe8Drkra6Qi6 | podvozje meje: zmaj (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzu9jEFKkiBvKxh8J1L | lokalni pregled PR #1833 (Koror) (21.12.) | `zbirna/krog16` | a129c0df7 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzu9x8WqEk1srmqYbRA | PR #1769 vreme nad 10 km: konflikti (21.12.) | `vreme/nad-10km` | a852e1d18 | ne | ni potrebno |
| session_01WbgGzuAEjtoUe7Wu6nTMXC | Komentator: say za iroha, rastro, montreal, livorno (06.11.) | `popravek/komentator-say` | 9bc16b1ce | ne | commiti na originu; na main |
| session_01WbgGzuAFjdG7jR5gYVjwWr | Dodelava Šipka #1095 (partyslo, 9. 12.) (08.12.) | `zbirna/krog16` | 868a91e3d | ne | commiti na originu; na krog16 |
| session_01WbgGzuAc4iUktRepdUvcAW | grafika: Seul, druga faza (23.12.) | `slike/seoul-faza-2` | ee0fe1831 | ne | že narejeno |
| session_01WbgGzuAtBUuaTaPQxzWSWa | Združevanje partyslo: vrsta in Kudowa (26. 11.) (26.11.) | `zdruzevanje/vrsta-2611` | df93f5fe3 | ne | commiti na originu |
| session_01WbgGzuBFFwmoL5sThvdQxX | #1433 Kildare: manj klicev risanja (osvežitev) (18.12.) | `zbirna/krog16` | 425f75e1a | ne | commiti na originu; na krog16 |
| session_01WbgGzuBfZtSb94R9GVakqd | Realizem kamera skupina 1, nadaljevanje #798: Pikes Peak (partyslo) (19.11.) | `main` | 960eb0567 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzuBozfvgVgff616deh | Trki C5+C7 #2151 #2162: prikolica in boksi (23.12.) | `trki/c7-boksi` | fca18b465 | ne | commiti na originu |
| session_01WbgGzuByucioFh1MJUUzKi | ponovni pregled #1932 trki v prometu (23.12.) | `zbirna/krog16` | b636fbf93 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzuByueadkKipa3tgq4 | Proge 3: popravki pregleda (#788) (22.12.) | `zbirna/proge-3` | 7c738e752 | ne | commiti na originu |
| session_01WbgGzuCCp5rS36eSVTUVns | Videz avta povsod: V1, V3, V5 (partyslo) (17.11.) | `videz/povsod` | ea6a1b631 | ne | commiti na originu |
| session_01WbgGzuCFY9LYHtuTvAH9Xh | podvozje meje: lisica (22.12.) | `podvozje/lisica` | 6c9f0fb1f | ne | commiti na originu |
| session_01WbgGzuCJ1oDoDuQgeNbuiS | OPTIMIZACIJA PROG / 1h (29.10.) | `ccr-4891bfa5-l5k7rq` | d4a5c453c | ne | commiti na originu; na main |
| session_01WbgGzuCVAxzLT94iyNzzYi | Animacije: kamera in nadaljevanje poti (01.11.) | `main` | 1c460f15f | ne | commiti na originu; na main |
| session_01WbgGzuCdrZS1iibRCsu3kV | Koordinacija partyslo (predaja 4.25) (26.11.) | `claude/kanal-partyslo` | 364c1b469 | ne | commiti na originu |
| session_01WbgGzuCfqi2Gf9b9swEaXM | #1926 LEVK: notranjost v notranji blok (22.12.) | `notranjost/levk` | ab9581444 | ne | commiti na originu |
| session_01WbgGzuD8chqoEPwuaC2nSS | Šola vožnje T10 – tekmeci na stezi (20.12.) | `sola/tekmeci-steza` | b1da71353 | ne | commiti na originu |
| session_01WbgGzuD9MonCtCx3RJCqHB | #1190 zbirna grafika (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuDTU5XJJKqsWUNeSF | popis 200 m: Koli (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 koli |
| session_01WbgGzuDyUDMPb46kwhKgu7 | popis: Tuzla (22.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 tuzla |
| session_01WbgGzuEftBMD6MijBXG883 | #1196 Dodelava Luanda: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuEr3qLWYngdhVqgsb | Livorno #1663 2. krog (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuF7RaUFuwBJNwiFKF | #1093 Kudowa-Zdrój – popravek rdečega testa Vozila (27.11.) | `main` | f0bcf7d5a | ne | commiti na originu; na main |
| session_01WbgGzuFG7Sf1xFBmsxQ5We | #1193 manjkajoče: Bâlea — izletna cona (partyslo) (02.12.) | `proge/balea-izletna-cona` | 5137e5325 | ne | commiti na originu |
| session_01WbgGzuG2VP67EdW4nLQZsp | Trki: počasnejše vizualno uničenje, brez ognja med vožnjo (19.12.) | `claude/trki-videz-unicenja` | 5eef70ab2 | ne | commiti na originu |
| session_01WbgGzuGDAPfdmBccpnE9VV | Gneča-spa na #1802: klici risanja (partyslo) (22.12.) | — | — | ne | ni potrebno |
| session_01WbgGzuGXm4GmAybLuQbHdS | Trki M1–M4 (predaja 4. 12. ob 23.30, partyslo) (04.12.) | `zbirna/krog16` | ca569661a | ne | commiti na originu; na krog16 |
| session_01WbgGzuGeCZQwKUcCBXS9c3 | trki promet – odprtine modeli 2 (22.12.) | `trki/promet-modeli-2` | 254af0c14 | ne | commiti na originu |
| session_01WbgGzuGiv1cpRqcPUjmqjw | #1254 Porto Moniz: spor z main, medalja za zimo (22.12.) | `dodelava/portomoniz` | f34a58228 | ne | commiti na originu |
| session_01WbgGzuGoNpevyYZMzPxra9 | #1132 AAA V3′: testi in slike (partyslo) (26.11.) | `grafika/aaa-g0-v3` | b574cefab | ne | commiti na originu |
| session_01WbgGzuGt6F3yt3qpyUmW8s | skupna koda: pobočja ob cesti (23.12.) | `zbirna/krog16` | 4f5d61218 | ne | commiti na originu; na krog16 |
| session_01WbgGzuGtbRg9XKsNCopPLW | P02 Caracoles dan dirke (10.12.) | `claude/caracoles-dan-dirke` | eb77b967d | ne | commiti na originu |
| session_01WbgGzuHBTUQQ7HZFdz6T41 | popravek #1840 Caracoles realizem (22.12.) | `realizem-popravek/caracoles` | ebc9f7eda | ne | commiti na originu |
| session_01WbgGzuHV3zye39g23gKqMu | #1325 Android (Capacitor): spori, svež main, testi (partyslo) (02.12.) | `main` | dbde8f098 | ne | commiti na originu; na main |
| session_01WbgGzuHhT2JEMioVqArEqS | Zbirka proge-15 A #1356 (08.12.) | `zbirna/proge-15-a` | 43475ee16 | ne | commiti na originu |
| session_01WbgGzuHypnFLNrS9Ph4Rxi | spori: #1095 #1663 #1877 #1356 #1779 (22.12.) | `zbirna/krog16` | fe4075ef7 | ne | commiti na originu; na krog16 |
| session_01WbgGzuJ8FsnNCPAsBqvJd9 | Krásna Hôrka: višine po popravljenem orodju (#2092) (23.12.) | `zbirna/krog16` | 49936adf4 | ne | že narejeno; na krog16 |
| session_01WbgGzuJBEV9tvnmFahRQvy | Grafika AAA SR3′: plasti tal (partyslo) (26.11.) | `grafika/aaa-sr3` | 91bec7871 | ne | commiti na originu |
| session_01WbgGzuJBis4fwPyzxrAvMS | Pravila 18. 11.: do 10 sej ob zaostanku (partyslo) (18.11.) | `main` | 58ca1aa7a | ne | commiti na originu; na main |
| session_01WbgGzuJUpyTiR1cDwwxT8q | Nova proga 1.0: Sa Calobra, Španija (partyslo) (08.11.) | `vrsta/sacalobra-n2` | 523807adb | ne | commiti na originu |
| session_01WbgGzuKCjvgQCifHpNcUkd | Pregled #1843 Sakhir realizem (partyslo) (22.12.) | `realizem-popravek/sakhir` | f9dfdd7f3 | ne | commiti na originu |
| session_01WbgGzuKqgpysT1Hf7hL9DL | Dokumenti #2229 Koli in opis #2239 (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzuKzci2HuRCwGjcirC | Napaka posnetka po cilju (za #663): replayEnd in tekmeci (27.11.) | `zbirna/svezenj-8-12` | 7d7076ffb | ne | commiti na originu |
| session_01WbgGzuL6ZXHA7yHzC4j9qj | #1203 Dodelava Medeu: rdeč krog (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuLHjL16BQA6Czf8Dk | Šola vožnje T6 – vodenje (20.12.) | `sola/vodenje` | f3e6cf5c6 | ne | commiti na originu |
| session_01WbgGzuLHjUKvDtrmNmUEoE | grafika: Kildare – koda (23.12.) | `zbirna/krog16` | 0f03f7b37 | ne | commiti na originu; na krog16 |
| session_01WbgGzuLJU2EvJokH3R8xE5 | Pregled #788 Proge 3 pred vrsto (partyslo) (19.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuLjkyeVWSgxsnr7tM | #1095–#1097 nove proge: svež main, stamp, meni (partyslo) (26.11.) | `main` | de78a9be1 | ne | commiti na originu; na main |
| session_01WbgGzuLpEakHjGAErEmYkD | masina/medved (22.12.) | `masina/medved` | d4fb66c4d | ne | commiti na originu |
| session_01WbgGzuLwAp63oy5USHEatS | Grafika ljudi ob progi: predlogi v slikah, nato koda (06.11.) | `ljudje/grafika` | ce074ed11 | ne | commiti na originu |
| session_01WbgGzuLxQxYSoFRtgaBUCv | grafika: Mombasa – koda (23.12.) | `zbirna/krog16` | b71db7d95 | ne | commiti na originu; na krog16 |
| session_01WbgGzuM2sywK626DPuQur6 | PR #1356 proge-15 A: konflikti in testi (21.12.) | `zbirna/proge-15-a` | 8aebc0d09 | ne | že narejeno |
| session_01WbgGzuM6b6NcN6TGnYSqp2 | slike: Livorno možnosti za Odločitve (23.12.) | `slike/livorno-2312` | 8e08e1dcb | ne | commiti na originu |
| session_01WbgGzuMqVGS4c4CoT99i3p | Trki M1–M4 (predaja 4. 12., partyslo) (04.12.) | `trki/realizem` | 2be5fe870 | ne | commiti na originu |
| session_01WbgGzuMwSSWBJysrNL7d1p | masina/vran (22.12.) | `masina/vran` | 633114b23 | ne | commiti na originu |
| session_01WbgGzuMwgwQ9P5ccev98R7 | Združevanje partyslo 29. 11. (predaja 0.55, #1069 → #1093) (29.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuN3e93erro536ZMhi | Nova proga 1.0: Savusavu, Fidži (partyslo) (14.11.) | `nove-proge/savusavu` | 02c70ec3f | ne | commiti na originu; na main |
| session_01WbgGzuNE4Ro78NkQD6URiv | pregled #2109 snežni travniki (23.12.) | `popravek/sneg-travniki` | 7105f7398 | ne | navedena veja ali commit na originu |
| session_01WbgGzuNgb2asHsuauqaKvR | Dodelava Šipka #1095 (08.12.) | `zbirna/krog16` | 2ecf7786e | ne | commiti na originu; na krog16 |
| session_01WbgGzuNnJSGhpQjTUWSQ1o | PR #1786 Sepang tribune (21.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuNpXPXPUTw2GQmDPk | #1169 Kamera 1: zemljevidi 12 prog --write, menu.test, prej/potem (pa… (29.11.) | `meni/kamera1` | 0f8adcd1a | ne | commiti na originu |
| session_01WbgGzuNuydptV1EhHkmnGM | P18 Livorno dan dirke (10.12.) | `claude/livorno-dan-dirke` | f71121a61 | ne | commiti na originu |
| session_01WbgGzuNwUNkYrMTsxtyzCN | #1200 Dodelava Koli: rdeč krog, svež main (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuP9NWHrHUtSQLBbLD | grafika: Zandvoort, druga faza (23.12.) | `slike/zandvoort-faza-2` | 412dd5d99 | ne | commiti na originu |
| session_01WbgGzuPBN3rhDv4fuvfoA7 | Minas (#1817) (22.12.) | `dodelava/minas-cista` | 9e1805581 | ne | navedena veja ali commit na originu |
| session_01WbgGzuPHott6WSHFAwNF9D | grafika: Portobelo, druga faza (23.12.) | `slike/portobelo-faza-2` | 9ab3d30a4 | ne | commiti na originu |
| session_01WbgGzuPJnxHqbbPzWMAGVY | grafika: Zandvoort – koda (23.12.) | `zbirna/krog16` | 9870968f3 | ne | commiti na originu; na krog16 |
| session_01WbgGzuPUTsEkVFPtHdpwRA | Dodelava: Aguascalientes, Mehika (partyslo) (07.12.) | `dodelava/aguascalientes` | 1143790c6 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzuPfd22QuFvHEN2gdQ | Nova proga 1.0: Kildare, Irska + boksi Kågeröd v N1 (partyslo) (08.11.) | `main` | a964f6df0 | ne | commiti na originu; na main |
| session_01WbgGzuQ4CMuJMDNuMNkmyf | Zatikanje na startu: popravek (partyslo) (26.11.) | `main` | 722c517b0 | ne | commiti na originu; na main |
| session_01WbgGzuQ8Qx7sRWPN2hE25T | Zgumirana linija po uporabnikovi vožnji (partyslo, grafika) (15.11.) | `main` | 1e66a6714 | ne | commiti na originu; na main |
| session_01WbgGzuQD7iEsvFFAw3a4Lz | Rezerva pri progah blizu meje (29.10.) | `main` | d8958fa8a | ne | commiti na originu; na main |
| session_01WbgGzuQg9hUhZyhzXsNSRm | Garaža mobilne igre - urejanje slike (11.12.) | `ccr-9dead838-jjrc02` | 4631f3a7e | ne | commiti na originu |
| session_01WbgGzuRFNneghuryErc3ma | Šola vožnje T9 – naloge na parkirišču (20.12.) | `sola/naloge-parkirisce` | ea9388e1e | ne | commiti na originu |
| session_01WbgGzuRGcZKuiyFnBMymWN | P26 Krásna Hôrka širina ceste (10.12.) | `claude/krasnahorka-sirina` | 2076a878a | ne | commiti na originu |
| session_01WbgGzuRKMFGTFbXxnkHtnC | Kamera 1 v meniju: zemljevid od zgoraj, točka s sledjo, kockasta zast… (26.11.) | `meni/kamera1` | 1b2b69b7e | ne | commiti na originu |
| session_01WbgGzuRQ4fnCKnWFx5ntQi | koordinacija 18.12 (18.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuRRnqYqnD2bY2EpLU | PERUN podvozje + notranjost (#2029, #1939) (22.12.) | `podvozje/perun` | 833ccf784 | ne | commiti na originu |
| session_01WbgGzuRZUPZMbvpu8kHnpd | Zbirna veja proge in realizem (partyslo) (25.11.) | `main` | 8db2d9fd0 | ne | commiti na originu; na main |
| session_01WbgGzuRv518F4exBNW7oXv | popis 200 m: Medeu (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 medeu |
| session_01WbgGzuRvZBYLo39nEZ2EYy | popis: Chapman's Peak (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuSCvR3cYym78ksGYc | PR #1681 Mã Pí Lèng: dokončaj (partyslo) (22.12.) | `zbirna/krog16` | ad2da7927 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzuSMc8DrZr2DXxkvgD | #1112 Meni barve vrst: svež main (partyslo) (26.11.) | `meni-barve-vrst` | fc77ffa2c | ne | commiti na originu |
| session_01WbgGzuSQKyVwbDEPrcdCzz | #1412 promet Vzhodna Azija (09.12.) | `zdruzevanje/val-1` | afc78a35e | ne | commiti na originu |
| session_01WbgGzuSYWPUH5YdcTBM14m | popravek #1912 notranjost vran (22.12.) | `notranjost/vran` | 4bbe5d2d1 | ne | ni potrebno |
| session_01WbgGzuT7VLjiUJJvhtW4kQ | Koordinacija računa drug račun (07.12.) | `ccr-4fdd961f-kxxn2a` | f14b12e52 | ne | commiti na originu |
| session_01WbgGzuTcWriGczyscGCsFp | model seje preverjanje (29.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuTrtR6qubigndWrgJ | integracija TORNADO (22.12.) | `podvozje/tornado` | 1973814ed | ne | ni potrebno |
| session_01WbgGzuTwqzKY81Lr7FACvN | zapiranje zastarelih PR (h-03/04/09) (21.12.) | — | — | ne | ni potrebno |
| session_01WbgGzuU2KQcivQDrhafDL8 | osvežitev #1422, #2092, #2090 na svež main (23.12.) | `zbirna/krog16` | f0ee81e3c | ne | commiti na originu; na krog16 |
| session_01WbgGzuU53ETTkZgqXYopAW | #1330 pregled vožnje 1 – spori z main, CI zelen, Ready (18.12.) | `pregled-voznje/1` | cf76485c6 | ne | commiti na originu |
| session_01WbgGzuUJRyodcDtKYjRfbJ | popis 200 m: Tuzla (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuUtekJ2ing7JxWKeE | Vrsta partyslo: svež main v #480, #755, #770, #771, #785, #794 (19.11.) | `meni/preklop-nacina` | 7f4acda9a | ne | commiti na originu |
| session_01WbgGzuV2ag25omPfngsFjF | Nova mapa: zbirna veja (#325 + #331 + #348 + #298) (07.11.) | `main` | 2a7fcea0b | ne | commiti na originu; na main |
| session_01WbgGzuVBm4ZsqhNGToaau1 | trki promet – modeli 1 (nadaljevanje) (22.12.) | `popravek/1934-testi` | c56f496d8 | ne | commiti na originu |
| session_01WbgGzuVdZ8za6QAkN3rM2f | VIDRA: notranjost, motor, podvozje (#2038) (22.12.) | `deli/mesta-vidra` | 260560792 | ne | že narejeno |
| session_01WbgGzuVfnixKmZrZfuGd6u | popravek: #2102 ograje na šestih progah (23.12.) | `realizem-popravek/pobocja-skupno` | 72b6874ec | ne | commiti na originu; na krog16 |
| session_01WbgGzuVgHPKcpczSErnSph | Pregled #1636 (partyslo, UKAZ 3.00) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuW4MZ9YxXiY3DP3x3 | popis: Koror (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuW7pE4QoM9H829ZdB | Nova proga 1.0: Lusail, Katar (partyslo, linija A18) (09.11.) | `main` | de89d0080 | ne | commiti na originu; na main |
| session_01WbgGzuWHEnojhApaqHvSPQ | koda: #2063 svež main (23.12.) | `zbirna/svezenj-p2-skupna-koda` | 92bcab380 | ne | commiti na originu |
| session_01WbgGzuWLUDk9Vts6BSVBsk | Pregled odprtih PR partyslo (19.11.) | `main` | 9dd3b724f | ne | commiti na originu; na main |
| session_01WbgGzuWVPZgHr2a3jxjCRd | popravek #1898 notranjost tiger (22.12.) | `notranjost/tiger` | 8249911e5 | ne | ni potrebno |
| session_01WbgGzuWjXwrpJKkBujk3PL | popravek #1843 Sakhir realizem (22.12.) | `realizem-popravek/sakhir` | 25d6783ce | ne | ni potrebno |
| session_01WbgGzuWqEPWBVJmShnxEYP | grafika: Tuzla, druga faza in table (23.12.) | `zbirna/krog16` | 0671caf02 | ne | že narejeno; na krog16 |
| session_01WbgGzuWsDxdEtmrgR5KhFj | #1193 manjkajoče: Envalira — izletna cona, lang.js (partyslo) (02.12.) | `envalira/pregled-1193` | 98045561b | ne | commiti na originu |
| session_01WbgGzuWsU9d7tiqDh7ufAd | Batangas #1609 dodelava (09.12.) | `claude/batangas-dan-dirke` | 0243c4b29 | ne | commiti na originu |
| session_01WbgGzuWxvkp9dUWf9Gc2UV | podvozje/tiger (22.12.) | `podvozje/tiger` | b6c25bbe8 | ne | commiti na originu |
| session_01WbgGzuXEYPRub6DobiWrHd | Pregled PR #1812 Ngorongoro (partyslo) (22.12.) | `dodelava/ngorongoro-resnica` | ebe267dda | ne | navedena veja ali commit na originu |
| session_01WbgGzuXasz1eoYZwwLEfB6 | detajl/vidra (22.12.) | `deli/mesta-vidra` | 977edde6a | ne | commiti na originu |
| session_01WbgGzuXeLjLsR4Ckc36yfj | grafika: Tapini – koda (23.12.) | `zbirna/krog16` | 5aa7bd35f | ne | commiti na originu; na krog16 |
| session_01WbgGzuXf6DjkTg8fJqPXGt | #1786 Sepang tribuna B (22.12.) | — | — | ne | že narejeno |
| session_01WbgGzuXmY1Q68fzvMWsRna | Koordinacija partyslo (predaja 1.40) (19.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuXoXh7WLWV8TaN3CY | Promet: #1649 testi, #1314, #1315 na svež main (08.12.) | `promet-ja/osnova` | 15d953cd7 | ne | commiti na originu |
| session_01WbgGzuY7NZYWoHABUh2ZLP | pregled: #2092 Krásna Hôrka (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuY97eybZ6bxXBcJmE | Tianmen #1561 (+#1468) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuYWSY9D951LVEkrrw | notranjost medved (22.12.) | `masina/medved` | 2db92ccfd | ne | commiti na originu |
| session_01WbgGzuYg7mdAE6vTbMPEFb | #771 Videz povsod: spori z main (partyslo) (19.11.) | `videz/povsod` | cb1b7d3aa | ne | commiti na originu |
| session_01WbgGzuYtkaAhxngQ8Mv1zb | popis: Seul (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuZLngfBB3qHvC7mLh | koordinacija 11.12 večer (predaja) (11.12.) | — | — | ne | ni potrebno |
| session_01WbgGzuZNnX8Nxr8emVso2d | Trki #608 – nadaljevanje (fizika-4/5/6) (27.11.) | `fizika/zavetrje-poln-plin-bt` | ee9f4e881 | ne | commiti na originu |
| session_01WbgGzuZVURcfUvSmB8cpPf | Giza #1212 dokončanje (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuZagWsrGAAPxzDCxs | #1878 makadam sled (22.12.) | `grafika/makadam-prehodi-sled` | 75722cbdd | ne | commiti na originu |
| session_01WbgGzuZhcw2KXoELwKrJYN | Popravi PR 3 (#1194 #688, osnovi za #1635 #743) (19.12.) | `meni/kamere-2` | 64b45a99b | ne | commiti na originu |
| session_01WbgGzuZmbbTCJNRh1gaUgM | popravek #1839 rdeč main menu-3 in memory3 (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuZnqRSNjMCgRiVyJm | Seul #1603 dodelava (09.12.) | `zbirna/krog16` | 420576fa6 | ne | commiti na originu; na krog16 |
| session_01WbgGzuZvX3wQmoKhduN7Y4 | P38 pregled PR 605–1067 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzua6Sa6VHR7ce3n8jX | Pregled pred združitvijo: PR #1610 (21.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuaFNJGy5nwyi7WXC6 | Nestabilni testi 2: career, prvi, replay, rivals, share (05.11.) | `main` | 0a9116dc0 | ne | commiti na originu; na main |
| session_01WbgGzuaQHzFC9kZd1jBzmr | #1134 Popravek main: brskalnik 6/10 in 7/10 rdeča (partyslo) (26.11.) | `popravek/sovoznik-main` | 0074a0757 | ne | commiti na originu; na main |
| session_01WbgGzuaWFYJsBiq4bRmV2v | grafika: Krásna Hôrka – koda (23.12.) | `zbirna/krog16` | 349848b87 | ne | commiti na originu; na krog16 |
| session_01WbgGzuaeg3nJDYeo5uy9Pb | koda: #1537 robnik Livorno, svež main (23.12.) | `grafika/obcestje-b2` | 80a9918ac | ne | commiti na originu |
| session_01WbgGzuaffUrToAESENvLv2 | CI trebevic #1610 (22.12.) | `dodelava/trebevic` | 2b46618af | ne | ni potrebno; na krog16 |
| session_01WbgGzuafvKCdgSFzGiyw9Y | Dodelava Llogara #1253 (partyslo, 9. 12.) (09.12.) | `zbirna/noc-0912-c` | ab553a1e0 | ne | commiti na originu |
| session_01WbgGzuamcVmptxMaDrR5DB | notranjost tornado (nadaljevanje) (22.12.) | `notranjost/tornado` | cc7ebe692 | ne | commiti na originu |
| session_01WbgGzub9BqCdYjPbQMFeVb | podvozje notranji blok: tornado (22.12.) | `podvozje/tornado` | c245ee5ab | ne | commiti na originu |
| session_01WbgGzubAvuHNzacj8ZQ3fP | #1090 El Castaño: svež main, testi, opis (partyslo) (27.11.) | `zbirna/krog16` | 82aefb7c9 | ne | commiti na originu; na krog16 |
| session_01WbgGzubGdkbHGXVEUfUToZ | #1999 MEDVED pregled (22.12.) | `podvozje/medved` | 95f72f0a4 | ne | commiti na originu |
| session_01WbgGzubPKecpLsvQ8C4cUw | #1169 Kamera 1: zemljevidi, skupina 5 (partyslo) (27.11.) | `meni/kamera1` | 13d6a5d8c | ne | commiti na originu |
| session_01WbgGzubRJxmZxr2EyBdbGv | Izbira: Anglija Crystal Palace, Maroko Dadès (partyslo) (26.11.) | `proge/izbira-anglija-maroko` | 2268cbb65 | ne | commiti na originu |
| session_01WbgGzubWGvHCumN96ooxW3 | Pregled vožnje 5: montreal–rastro (partyslo, O-1-24) (01.12.) | `pregled-voznje/5` | c480380cb | ne | commiti na originu |
| session_01WbgGzubZEo5roMeBPpfeZS | Popravi PR 1 (#1769 #1635 #743 #1582) (19.12.) | `meni/kamere-2` | 6eddb65fb | ne | ni potrebno |
| session_01WbgGzubaVUoa7DhMu1VbZx | PR #1330 pregled vožnje 1: testi (21.12.) | `pregled-voznje/1` | 22945a0d1 | ne | ni potrebno |
| session_01WbgGzubkewKVxPaBU7Pw84 | popis 200 m: Mapileng (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 mapileng |
| session_01WbgGzucGu58CiJ2nEuTFUp | v-delu:partyslo zbirna zbirka testov (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzucL85SxYraSUA9evj | #1095 Šipka (partyslo) (26.11.) | `zbirna/krog16` | aa6a54ecb | ne | commiti na originu; na krog16 |
| session_01WbgGzuca1misxmNiDYfzBK | obcestje D (#1529) (22.12.) | `grafika/obcestje-d` | 37f5dc99c | ne | že narejeno |
| session_01WbgGzucghmuBU3zEfZkwRA | trki v prometu, skupina 2 (#1935) (22.12.) | `trki/promet-modeli-2` | e7494bf58 | ne | commiti na originu |
| session_01WbgGzucjSD5FQRiJsSsLjC | popis: Spa (22.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 spa |
| session_01WbgGzucnuN5VMPFQLCeTsV | Realizem E · ustavljena (predaja drug račun #657) (26.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzudJvR1bX3QWHxhEbs | koncept – šola vožnje, misija 7 + 8 (mestna dirka) (19.12.) | `koncept/sola-voznje` | 645a5d7c6 | ne | commiti na originu |
| session_01WbgGzudN8hrxn3UtuvHt6q | #1130 Zbirka AAA: svež main, golden, celoten krog (partyslo) (26.11.) | `zbirna/grafika-aaa-26-11` | 8524baea2 | ne | commiti na originu |
| session_01WbgGzudNdpKgtDaTqE2hKj | Popravki iz pregleda: sodi PR (partyslo, 9. 12.) (09.12.) | `zbirna/krog16` | 2fbbd9437 | ne | commiti na originu; na krog16 |
| session_01WbgGzudaHe429CHjW1kAEc | Pregled #1633 (partyslo, UKAZ 3.00) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzudrAdGfVU3ud9o655 | UKAZ 2.00 — štiri računi (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzudz6qggrs4AWviz6j | notranjost miska (nadaljevanje) (22.12.) | `masina/miska` | a3a732d15 | ne | commiti na originu |
| session_01WbgGzueKh6jSPrj5S9bVKY | #1096 Trebević: svež main, popravki, testi (partyslo) (27.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzueXLXvF3ENmC8RKZL | Trki C6+C8 #2157 #2208: beg in zasuk v Novi (23.12.) | `trki/c8-nova-zasuk` | 1ac47cdbd | ne | commiti na originu |
| session_01WbgGzuemifMyAx68xyoj2m | #788 Proge 3: perf, meni in dirke za 17 prog (partyslo) (19.11.) | `zbirna/proge-partyslo-26-11` | 0c35e0444 | ne | commiti na originu |
| session_01WbgGzueqwTneSQJ8SJBwUG | #1422 telefon zbirka (09.12.) | `zbirna/krog16` | 8cc0fd0c0 | ne | commiti na originu; na krog16 |
| session_01WbgGzuf8JeYJFvcSdgtBdu | Nova proga 1.0: Medeu, Kazahstan (partyslo, linija B8) (08.11.) | `main` | 6bda28334 | ne | commiti na originu; na main |
| session_01WbgGzufBnLUbBZMsrLxMcf | Dodelava Quezaltepeque #1634 (partyslo, 9. 12.) (09.12.) | `realizem/g-quezaltepeque` | 691d349fa | ne | commiti na originu |
| session_01WbgGzufJxgGhUzuuVBaKkP | Nova proga 1.0: Zandvoort, Nizozemska (partyslo) (08.11.) | `vrsta/487-zandvoort-n3` | 4b72f1c29 | ne | commiti na originu; na main |
| session_01WbgGzufLTmAfRQHjeu69Tg | Misije · veriga B · skupina 6 (živali in mirna vožnja) (31.10.) | `misije/skupina-6` | ae4265202 | ne | commiti na originu; na main |
| session_01WbgGzufLwqw4SK8eqKb8Xp | #1701 rdeč hitri krog (22.12.) | `zbirna/proga-elcastano` | d3ec53459 | ne | že narejeno |
| session_01WbgGzufaM2y8iWd9pVXLZ4 | Ujarrás #1607 (+#1393) dodelava (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzufg3J2ooU4A5TS4NE | masina/skorpijon (22.12.) | `masina/skorpijon` | 0d0c431a9 | ne | commiti na originu |
| session_01WbgGzufjmLKdwFgCDPG3hR | #1067 Kratko prvenstvo: spor z main (partyslo) (26.11.) | `kratko-prvenstvo` | 5033df838 | ne | commiti na originu |
| session_01WbgGzufpUQ36JSt3nN1Pat | PR #1511 Bathurst: spori z main (21.12.) | `grafika/okolica-bathurst` | 72c3db6d8 | ne | ni potrebno |
| session_01WbgGzufz97ZueuT9a1sjuf | Realizem E za preostale proge v #788 (partyslo) (19.11.) | `zbirna/proge-partyslo-26-11` | 3623581cc | ne | commiti na originu |
| session_01WbgGzug66ia7tQorJ7bPRe | #246 Nov prelet Spa: stalna hitrost in zanka (partyslo, model) (10.11.) | `main` | 33d359b48 | ne | commiti na originu; na main |
| session_01WbgGzugEXKkw9i2Z8NiKLw | Grafika AAA Srednji 1 : H0, H6, H7 (partyslo) (26.11.) | `grafika/aaa-h0` | 463b136bd | ne | commiti na originu |
| session_01WbgGzugKEt8ztARBkEXAn3 | Dodelava Livorno #1663 (brez ograje) (09.12.) | `claude/livorno-dan-dirke` | a362fa084 | ne | commiti na originu |
| session_01WbgGzugfaNqiDvJz4UxEgP | #1260 Dodelava Koror: rdeč krog, svež main (partyslo) (02.12.) | `realizem/koror-o315` | e93a4f3ca | ne | commiti na originu |
| session_01WbgGzughoth2vmr27jmKBn | #1791 šola vožnje (22.12.) | `koncept/sola-voznje` | 6e3f77c3c | ne | commiti na originu |
| session_01WbgGzugp1d7s3SmUxQ8ncg | #1194 zbirna meni spoj main (09.12.) | `meni/kamere-2` | cb0937c18 | ne | commiti na originu |
| session_01WbgGzugwhZAtgjJZERZgsu | PR #1663 Livorno: spori z main (21.12.) | `dodelava/livorno-svetloba` | 3516957c2 | ne | commiti na originu |
| session_01WbgGzugyS4Gy5zSD4doecs | podvozje notranji blok: levk (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuh3u7MZBZoGnHUTyD | #657 Realizem E: prevzem, svež main, testi (partyslo) (27.11.) | `zbirna/krog16` | 63214b0ae | ne | commiti na originu; na krog16 |
| session_01WbgGzuhGHXPgjSWKLZSrJm | poskusni spoj trkov (#1932 in naslednji) (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuhLktkscomhj5BJud | Dodelava Montréal #1664 (09.12.) | `claude/montreal-dan-dirke` | 3a817afd4 | ne | commiti na originu |
| session_01WbgGzuhVRyr48Dh9dFvJUd | #1048 Kronometer: vrstica A (partyslo) (26.11.) | `kronometer/vse-proge` | 99153cba4 | ne | commiti na originu |
| session_01WbgGzuhdcnewmfrKSSHJoj | Koordinacija partyslo (predaja 5. 12. 4.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuiHoNTuMUk5fmtdak | #1129 AAA V1: svež main, testi (partyslo) (26.11.) | `grafika/aaa-g0-v1` | c2da068b7 | ne | commiti na originu |
| session_01WbgGzuiN2PzBRMTmyZLDvJ | Koordinacija partyslo (predaja 28. 11. 16.30) (28.11.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuiWhHeNvigbrdNfhf | gozdni krogi v orodju (23.12.) | `popravek/raba-tal-krogi` | af8a51732 | ne | commiti na originu |
| session_01WbgGzuip4Q4Rdigg74AWz9 | Dodelava Savusavu #1256 (partyslo, 9. 12.) (09.12.) | `zbirna/krog16` | e2d17de33 | ne | commiti na originu; na krog16 |
| session_01WbgGzuitmi3VRMuSPwW3K4 | Zastareli PR · seznam (partyslo, 9. 12.) (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzujNYREoS6fdfDs6Nv | Trki #1595: spoj z main (3) (24.12.) | `zbirna/krog16` | 8fece14a4 | ne | commiti na originu; na krog16 |
| session_01WbgGzujZCW8CeSBRmKSLUA | Zbirna veja nove proge N4: Dadès, Furka, Santo Antão, Gudauri + pendi… (09.11.) | `vrsta/n4-zbirna-550` | 2af5904ae | ne | commiti na originu |
| session_01WbgGzujcgX8XCpmgecSSnF | grafika: Koror – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzujitCsYjd7t7hxE6q | Dodelava Ngorongoro #1245 + #1474 (partyslo, UKAZ 2.00) (09.12.) | `optimizacija/ngorongoro` | 19545c11e | ne | commiti na originu |
| session_01WbgGzujwGnMS7BStqSrYk9 | Nova proga 1.0: Kågeröd, Švedska (partyslo) (08.11.) | `main` | e3d4cf99e | ne | commiti na originu; na main |
| session_01WbgGzujxGNifAzXtf7vrAJ | #1033 Barve avtov svetle: spori, svež main, testi (partyslo) (28.11.) | `zbirna/krog16` | 3ede90e5c | ne | commiti na originu; na krog16 |
| session_01WbgGzujz1cCLxXgTdoECX8 | Nürburg #1587 (08.12.) | `claude/nring-gledalci-11-12` | 286babe8f | ne | commiti na originu |
| session_01WbgGzukSHKb1TJ7FRGCwrE | Prevzem zastarelih PR 2/4 (partyslo, 9. 12.) (09.12.) | `zbirna/golden-po-progah` | 486295c21 | ne | commiti na originu |
| session_01WbgGzukSJ2zZGnhyqKrhpH | notranjost zmaj (22.12.) | `notranjost/zmaj` | 3e435d0b3 | ne | commiti na originu |
| session_01WbgGzukvJbXE5NvyKBNEq5 | notranjost vidra (22.12.) | `notranjost/vidra` | 5856938ca | ne | že narejeno |
| session_01WbgGzukwZ6TWuq3TxxEoFT | #1052 Hiše brez podstavka: svež main, testi (partyslo) (28.11.) | `realizem/stavbe-2411` | a8c2c320c | ne | commiti na originu |
| session_01WbgGzum31c5qST3V6XFwye | trki: C4 drsenje ob ograji (23.12.) | `trki/c4-drsenje` | 1946e8ca3 | ne | že narejeno |
| session_01WbgGzum8DaPyXBgqcw8Vjz | integracija SUPERKOMBI (22.12.) | `podvozje/superkombi` | e1cc894c4 | ne | commiti na originu |
| session_01WbgGzum9TWeUyjdeHQg1mj | Zbirna optimizacije 2 (#1474, #1457, #1464) (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzumBvrSgxE5SEtrtUG | pregled Koli #2144 + Seul #2128 (23.12.) | `zbirna/krog16` | f8b1cd278 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzumRL5w8C1yjhSjWKp | grafika: Kotor, druga faza (23.12.) | `dodelava/kotor-faza-2` | 93f6831d5 | ne | commiti na originu; na krog16 |
| session_01WbgGzumnAHYstAHh71gjeK | grafika: Koli – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzunKeNtUCmMHGc1FUH | PR #1662 seznam nalog: konflikti (21.12.) | `orodja/delo-seznam` | ea0a81875 | ne | navedena veja ali commit na originu |
| session_01WbgGzunRMFrHwc54XgM4pp | šola vožnje: vhod na zemljevidu kariere (#2062) (23.12.) | `dodelava/cusco-odgovori` | 214609885 | ne | commiti na originu |
| session_01WbgGzunSLcTzo6FM2ubcPP | #2041 SUPERKOMBI pregled (22.12.) | `podvozje/superkombi` | 423a5eb49 | ne | commiti na originu |
| session_01WbgGzunSbTYz2jjzxPhZdg | grafika: Tuzla #2131 zaplate in tla pred tribunama (23.12.) | `zbirna/krog16` | 78ad1473d | ne | commiti na originu; na krog16 |
| session_01WbgGzunmC2qSnDq9XzUpJB | popravek: #1314 promet brez kolesarjev, spor z main (23.12.) | `promet/brez-kolesarjev` | 22ab9ade9 | ne | commiti na originu |
| session_01WbgGzuo7XHpSzQfYFnnHJj | 13.12: kamera pred štartom (od daleč do zelene) (13.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuo82A3mGJATabJCAY | Pregled #2038 vidra (22.12.) | `deli/mesta-vidra` | 7eaf89102 | ne | commiti na originu |
| session_01WbgGzuoNA2eVQXrajp1AJJ | popis: Kotor (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuoPthzBmkqU1S3UPA | Pregled pripravljenih PR 2/2 (partyslo, 9. 12.) (08.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuoULxck1czdSpnD45 | #666 Neskončna vožnja: prevzem, svež main, testi (partyslo) (27.11.) | `zbirna/svezenj-8-12` | 4f032b472 | ne | commiti na originu |
| session_01WbgGzuoWLm67MiUKpeaJKE | Krásna Hôrka, tretja faza (23.12.) | `slike/krasnahorka-faza-3` | 7e9897dc8 | ne | že narejeno |
| session_01WbgGzuonT99uVtbSJcMQy7 | PR #1077 30 avtov: brskalniški testi (partyslo) (21.12.) | `avti-kolibri/trideset` | 8841e40cc | ne | commiti na originu; prenesti v P2e / M0 |
| session_01WbgGzuotABxuZZzVdy7GEN | PR #1459 optimizacija Porto Moniz: testi (21.12.) | `optimizacija/portomoniz` | c11064a78 | ne | ni potrebno |
| session_01WbgGzuoz79VAAiNbRswgdq | zbirna grafika 28. 11. (#1190) (22.12.) | — | — | ne | že narejeno |
| session_01WbgGzup2qauvsKd5ZCsijU | Nova proga 1.0: Dadès, Maroko (partyslo, linija A7) (08.11.) | `main` | 67a8a0b1c | ne | commiti na originu; na main |
| session_01WbgGzupS9cfv2NwD8KQVCc | P43 pregled PR 1531–1569 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzupStek4c9X33NXuYc | #1337 Seoul popravek vožnje: svež main, preverba (partyslo) (02.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzupa67R6C94zSiiC46 | Gorske proge 1/10: Mount Norquay, Kanada (+ gradniki, uvoznik) (01.11.) | `main` | 2dcf14c93 | ne | commiti na originu; na main |
| session_01WbgGzupapTyXoDsh1Ai2Gn | pregled #1684 Portobelo (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuppifPcCa2yn3aJiJ | Dnevna vprašanja za seje (03.11.) | `ccr-1cf809dc-hdsxac` | 0f13224fb | ne | commiti na originu |
| session_01WbgGzuppxNApuzxGyTGvT9 | trki promet – Livorno in priprava (#1932) (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzupqCeG1aLNs8Wsmt5 | Savusavu #1256 dodelava (09.12.) | `podaljsava/savusavu` | d39130910 | ne | commiti na originu; na krog16 |
| session_01WbgGzuq7ZsixvNBmnU8Tc8 | Realizem G: Tianmen (#733) – prevzem partyslo (16.11.) | `realizem/g-tianmen` | 63608b09c | ne | commiti na originu; na krog16 |
| session_01WbgGzuqEG9ght1Za9v8x1o | Novi avti 2: 5 drift avtov (06.11.) | `vrsta/novi-avti-2-vran-2` | 7d1efa539 | ne | commiti na originu |
| session_01WbgGzuqsDiKhBNgdF9vgg7 | #1330 Vodenje tekmecev (pregled vožnje 1), fizika ostane (partyslo) (02.12.) | `pregled-voznje/1` | 114caaecf | ne | commiti na originu |
| session_01WbgGzuqzunPBkDtZmaQcDf | #1840 Caracoles pregled (22.12.) | `realizem-popravek/caracoles` | 1ad1b823d | ne | commiti na originu |
| session_01WbgGzurAafYuK2WpbGm1pT | Dodelava Kanaba #1599 (partyslo, 9. 12.) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzurtEoNuCjqR2JQgd2 | Nürburg #1587 2. krog (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzurygvzoPVFh46EpBK | Deli iz garaže: združitev 6 PR-jev v enem koraku (31.10.) | `main` | 465da1896 | ne | commiti na originu; na main |
| session_01WbgGzurzRugWg1KGsYwGhB | Ostanek #781 in #782 v #788, nato zapri (partyslo) (19.11.) | `zbirna/proge-partyslo-26-11` | a0f293c73 | ne | commiti na originu |
| session_01WbgGzurzwEriuVCZWcjdYu | popis: Kågeröd (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzusLX3cJ8HubYKbHXw | drug račun PR consolidation (17.11.) | `main` | f8992f95d | ne | commiti na originu; na main |
| session_01WbgGzusPjwDyeZRZTpNNwq | P322 sveženj faza-3-drug račun (24.12.) | `zbirna/faza-3-jure-b-2412` | c880bd608 | ne | commiti na originu; na krog16 |
| session_01WbgGzusSDou8XLvyaijH3i | MODRAS: notranjost, motor, podvozje (#2043 + #1923) (22.12.) | `podvozje/modras` | 2abe29d1d | ne | že narejeno |
| session_01WbgGzusUD24AgMQ3kAAbis | Predlogi za prihranek tokenov (03.11.) | `main` | a5be9e507 | ne | commiti na originu; na main |
| session_01WbgGzusf7mM8swD1b1Vk6C | popis: Quezaltepeque (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzusrXuTK8D92Fv4qci | popis: Nürburg (nring) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzut2BxpfAtwbK2aBzB | Mi das ahk prosim link da proba misije (29.10.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzut8Pn8xfdkzQgWYp9 | Nova proga 1.0: Quezaltepeque, Salvador (partyslo, linija A) (13.11.) | `nove-proge/quezaltepeque` | b7dbde25b | ne | commiti na originu; na main |
| session_01WbgGzutF6YDSW1nhWRsxyk | #1322 zbirka promet (09.12.) | `zbirka/promet-30-11` | fd44e59aa | ne | commiti na originu |
| session_01WbgGzutdQyuwK7nNnq8uDv | #2107: prevzem popravka predogleda (23.12.) | `popravek/predogled-cakanje` | 7219ac92c | ne | commiti na originu |
| session_01WbgGzuuMJvafxDQrZEFCnU | pregled svežnja F (#2059) (22.12.) | `zbirna/krog16` | 56471077a | ne | commiti na originu; na krog16 |
| session_01WbgGzuuTmJQZt1YvLj4mVY | #1356: spoj svežega main (23.12.) | `zbirna/proge-15-a` | e23a3852f | ne | ni potrebno |
| session_01WbgGzuuZiPTox84hctTXb3 | #1661 Stavrovouni: spor z main (menu-data) (22.12.) | `dodelava/stavrovouni` | 821f2e9a7 | ne | ni potrebno |
| session_01WbgGzuudgSjbV4HfuQGxQW | Programi in podobnost elementov (29.11.) | `claude/festive-curie-4cp3ar` | 5f874810a | ne | commiti na originu |
| session_01WbgGzuv3VGF38aoNm6tsMz | Predlogi za igro (01.11.) | `ccr-c2fbcc96-m38lcu` | 3b281cb02 | ne | commiti na originu; na main |
| session_01WbgGzuvCAwoQwRSu3ny514 | v-delu:partyslo #1374 Pravno Harju (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuvXFs5MTLrLEYV2o6 | grafika: Isalo – koda (23.12.) | `zbirna/krog16` | e0795a6ab | ne | commiti na originu; na krog16 |
| session_01WbgGzuvXkkQ8WcAgbAAStc | ŠIPKA #1095 spoj in rdeči testi (22.12.) | `zbirna/krog16` | 258fb806f | ne | commiti na originu; na krog16 |
| session_01WbgGzuvXkprSfvDEcLj8bx | trki promet – odprtine modeli 4 (22.12.) | `trki/promet-modeli-4` | cafe2f3c6 | ne | že narejeno |
| session_01WbgGzuwAxjKBMAJPAKWih5 | zemljevidi menija, Portobelo in naše proge (23.12.) | `popravek/svezenj-ostankov-2312` | d01e71cb7 | ne | commiti na originu |
| session_01WbgGzuwCCFu8bkJJu8Et23 | Nova proga 1.0: Termas de Río Hondo, Argentina (partyslo, linija A19) (09.11.) | `main` | f5755a8ba | ne | commiti na originu; na main |
| session_01WbgGzuwSLHQ5nqTtJCb4fp | popis: Kildare (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuwYmyJkGHfGvhtDqf | Združitev #246 Preleti (kratko, model) (05.11.) | `main` | 3e665a855 | ne | commiti na originu; na main |
| session_01WbgGzuwjwNEq3UQm9Rs5nu | Dodelava Hiva #1598 (partyslo, 9. 12.) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzuwyLG9rCfyn9NHqTv | popravek: #1330 policija in avtopilot (23.12.) | `pregled-voznje/1` | d388026cf | ne | commiti na originu |
| session_01WbgGzuxN8uqH9Wkax1YunL | P27 CI Stran github-pages (10.12.) | `claude/ci-stran-pages` | a1dbe24c3 | ne | commiti na originu |
| session_01WbgGzuxQsUwN9ZpavgXDzx | Sovoznik: posnet angleški glas (06.11.) | `vrsta/sovoznik-glas` | a50c0994d | ne | commiti na originu; na main |
| session_01WbgGzuxWa4QnDZxxqT22VD | Lepši Crystal Palace za kamero za avtom (29.10.) | `claude/cpalace-grafika-2` | 4bac72564 | ne | commiti na originu; na main |
| session_01WbgGzuxYKAmqeL3tCSX25d | Gradnik world-prelaz #1452 (partyslo, UKAZ 2.55) (09.12.) | `optimizacija/world-prelaz` | c6428f85b | ne | commiti na originu |
| session_01WbgGzuxZ3X74km8QEBUkSt | #1100 Lombok: svež main, povezani testi (partyslo) (26.11.) | `grafika/lombok-pikes` | 8c617e07b | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzuxt9gGXFsmHazs53f | detajl/strelica (22.12.) | `podvozje/strelica` | af43cf9fb | ne | commiti na originu |
| session_01WbgGzuyAWA35NawxnZXrq4 | P17 Killarney dan dirke (10.12.) | `claude/killar-dan-dirke` | b3efc40f0 | ne | ni potrebno |
| session_01WbgGzuyNurHKqEpBtDJVF9 | pregled: Mombasa #2141 (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuyPeb1A2BhgJQv7mx | Grafika AAA SR4a: pečeno senčenje terena (partyslo) (26.11.) | `grafika/aaa-sr4a` | 56bbeea3d | ne | commiti na originu |
| session_01WbgGzuykEYQteGgAcdKMLM | #1365 Tapini: test proge (osvežitev) (18.12.) | `test/tapini` | fd156519a | ne | commiti na originu |
| session_01WbgGzuzCGyNZwb6T4y3kFw | Pregled vožnje 1 #1330 (partyslo, UKAZ 2.55) (09.12.) | `pregled-voznje/1` | 6dab3b464 | ne | commiti na originu |
| session_01WbgGzuzLT8CP7HsEUfvKsk | ponovni pregled #1275 testi zamrznjenih prog (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuzSAEjksqmnk8LJ4g | Koordinacija partyslo (predaja 7.50) (18.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzuzZc4hzCSt1ZqhqPA | Proge 3: pripravljene proge partyslo v en PR (19.11.) | `zbirna/proge-partyslo-26-11` | e8ad197a1 | ne | commiti na originu |
| session_01WbgGzuzin2pKnBic1UsR7N | #1095 Šipka: svež main, popravki, testi (partyslo) (27.11.) | `proga/sipka` | 1b8057c0c | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzuzthR51b8uL5WFbG5 | Dokončanje JAZBEC R #1278 (partyslo, UKAZ 2.55) (09.12.) | `avto-jazbec` | 998528789 | ne | commiti na originu |
| session_01WbgGzuzwugSiwHGS6x7MkC | #1585 Grafika chase ostanki (osvežitev) (18.12.) | `zbirna/grafika-chase-ostanki` | 10cf2d828 | ne | commiti na originu |
| session_01WbgGzv12dApDoteoWHzQXa | PREGLED #1121 Nebo in svetloba (partyslo) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv1TBLprLUZctvvKvS | P16 Katu dan dirke (10.12.) | `claude/katu-dan-dirke` | 4b7a5d2ea | ne | commiti na originu |
| session_01WbgGzv1bN4ubLgkgpdomb7 | Nova proga 1.0: Ella, Šrilanka (partyslo, linija A10) (09.11.) | `vrsta/ella-n5` | e779c3d15 | ne | commiti na originu |
| session_01WbgGzv1bbryw1y854Qyj7Q | #1080 Quezaltepeque (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv1iZ6DGxq7fDTnYuK | Pregled #1790 videz uničenja (22.12.) | `claude/trki-videz-unicenja` | a9c4054f6 | ne | commiti na originu |
| session_01WbgGzv2f7Bw2fw8ag2ZSit | Dodelava Aguascalientes #1608 (partyslo, 9. 12.) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv2g6UG8nTewfLet4F | Deli · ostale kategorije avtov (po vrsti) (01.11.) | `main` | d115efc16 | ne | commiti na originu; na main |
| session_01WbgGzv2mogd5b7fQJVQeAH | pregled #1422 telefon start (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv3CquGdPy8GcCGfta | trki promet – modeli 2 (nadaljevanje) (22.12.) | `trki/promet-modeli-2` | d79ac8155 | ne | commiti na originu |
| session_01WbgGzv3SUv339swDwWykRy | Nova proga 1.0: Sosnová, Češka (partyslo) (08.11.) | `main` | 1df6b4412 | ne | commiti na originu; na main |
| session_01WbgGzv3irZYWy7nMKJBVd3 | Spoji main v #788 (partyslo) (19.11.) | `zbirna/proge-3` | 5d30133aa | ne | navedena veja ali commit na originu |
| session_01WbgGzv4A9qDWJoQeBkZRiz | podvozje meje: miska (22.12.) | `podvozje/miska` | 5cf3117cc | ne | že narejeno |
| session_01WbgGzv4B8icvdJwf6nkzi9 | Pregled vožnje 7: spa–zandvoort (partyslo, O-1-24) (01.12.) | `pregled-voznje/7` | aba218807 | ne | commiti na originu |
| session_01WbgGzv4DNb8SPjyy8CYrM9 | 11.12: Združevanje okno 3 (promet in ostalo) (11.12.) | `boksi/krozne-proge` | 48089639b | ne | commiti na originu |
| session_01WbgGzv4K4xash3j14tHkkA | #755 rdeč na GitHubu: menu.test timeout v shardu 3/6 (partyslo) (19.11.) | `meni/preklop-nacina` | c7a9f3e30 | ne | commiti na originu |
| session_01WbgGzv4RH6ULsSWZiMXpGq | #1433 Optimizacija Kildare (partyslo O-3-16) (03.12.) | `zbirna/krog16` | 825a1b987 | ne | commiti na originu; na krog16 |
| session_01WbgGzv4TzuAXEWDMgtBJpF | VSE SEJE 2 (koordinacija, model) (03.11.) | `docs/s1-brez-suzuke` | 87830d46c | ne | commiti na originu |
| session_01WbgGzv4bgPXwr3paAPmR6p | Združevanje · ostalo (partyslo, 5. 12.) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv4zkcQQmnatb66xJY | PR #1296 proga Gaub: konflikti in testi (21.12.) | `nove-proge/gaub` | 71f321c57 | ne | ni potrebno |
| session_01WbgGzv5GNM3Kr2qtm91zwE | #1433 Kildare optimizacija: preverbe (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv5sqEiHTHd95gWLsR | Zatikanje: testi in slike (partyslo) (26.11.) | `main` | 58ad2c872 | ne | commiti na originu; na main |
| session_01WbgGzv68D91WYTnTYLRRin | notranjost tiger (22.12.) | `masina/tiger` | 4cbfc6958 | ne | commiti na originu |
| session_01WbgGzv6JNg84nKuhLFh79f | Dodelava Gudauri #1259 (partyslo, 9. 12.) (09.12.) | `zbirna/noc-0912-c` | b48eb2b57 | ne | commiti na originu |
| session_01WbgGzv6bjihpHwLdZuBoQV | #1372 Rio do Rastro: spor in preverbe (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv6gSq4wJgshmi2R13 | masina/miska (22.12.) | `masina/miska` | 4c3a5c6be | ne | commiti na originu |
| session_01WbgGzv6hgpEK4zuBomPTU5 | Izris zemljevidov 3b: Toronto, Medvode, Montréal (29.10.) | `claude/meni-zemljevidi-izris-3b` | 75d7cb5fe | ne | commiti na originu |
| session_01WbgGzv6kBGaMPTbZo2Uu7Z | PREGLED #1474 Optimizacija Ngorongoro (partyslo) (09.12.) | `optimizacija/ngorongoro` | d66b83bdd | ne | navedena veja ali commit na originu |
| session_01WbgGzv6tMQ64aMriF1H21y | Stavrovouni v meni, PR #1661 (partyslo) (22.12.) | `dodelava/stavrovouni` | 4d83844fd | ne | commiti na originu |
| session_01WbgGzv6tbeq3PECaLQvg3B | #763 Realizem G · svež spoj (partyslo, 5. 12.) (05.12.) | `zbirna/krog16` | 47ac89bbd | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzv7GRBs9VpaPk8a8AC | Dodelava Isalo #1602 (09.12.) | `popravek/isalo-meni` | 088709114 | ne | commiti na originu |
| session_01WbgGzv7HAdsyeUx1FqJUQE | #2018 TUR pregled (22.12.) | `podvozje/tur` | 8f4057fc8 | ne | commiti na originu |
| session_01WbgGzv7Jue5nvciLzgpFu2 | Pregled #1837 Chamarel realizem (partyslo) (21.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv7QrwaAebwmayg9N2 | PR #1790 Trki videz uničenja (21.12.) | `claude/trki-videz-unicenja` | fa70a3aa0 | ne | commiti na originu |
| session_01WbgGzv7VpNEBTXf3yS2AsM | Avti za dirko: #1594, #1547 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv7ZnMPTeKSnhjfJop | #1098 Harju: test:related po skupinah (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv7b2JZqzgCXxzFfuL | #1092 Stavrovouni: do main (partyslo) (26.11.) | `proga/stavrovouni` | c7b49bccb | ne | commiti na originu |
| session_01WbgGzv7dW5kvNHZvQwVR3h | popravek #1899 notranjost superkombi (22.12.) | `notranjost/superkombi` | ef27ce12b | ne | ni potrebno |
| session_01WbgGzv7gEep38sY93GCvLM | v-delu:partyslo #1067 Kratko prvenstvo (08.12.) | `kratko-prvenstvo` | 45abaf2c7 | ne | commiti na originu |
| session_01WbgGzv7ixhWJwTZU8zoVh7 | Združevanje partyslo 27. 11. (vrsta na main) (27.11.) | `proga/chamarel` | b0a1cdde7 | ne | commiti na originu |
| session_01WbgGzv7wcQJLPp9BkFGBp7 | popis: Llogara (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv815cgKKr69V5thDD | Los Caracoles #1648 dodelava (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv84nfBR4d1eCfUaGM | #1079 Realizem Hakone, Hiva: preverjanje (partyslo) (27.11.) | `zdruzevanje/val-2` | e04fe1ec0 | ne | commiti na originu |
| session_01WbgGzv853smBhtQwxtYjVz | Koordinacija partyslo (predaja 5. 12. 2.40) (05.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv8XpZE2X6JcmB4adA | #1594 upokoji 3 avte (18.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzv8fGZNnASGDxi1bNi | Pregled #1850 Gudauri (partyslo) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzv96Z5bKF68EbaoMVt | #1701 El Castaño – odločitve V1–V3 (18.12.) | `zbirna/proga-elcastano` | 399a46591 | ne | navedena veja ali commit na originu |
| session_01WbgGzv9AmeVnfowhnJKRRN | Barve in nalepke, beg pred policijo (načrt) (05.11.) | `novosti-e/beg-prijatelji` | edc439e9b | ne | commiti na originu |
| session_01WbgGzv9DzcyUPAqD9nTToW | #1081 boksi: padle preverbe (22.12.) | `boksi/krozne-proge` | e42c27ff6 | ne | commiti na originu |
| session_01WbgGzv9HUEzTDrYsjUWkrf | #1117 Pravila 26. 11.: svež main (partyslo) (26.11.) | `pravila/2611` | 2ba9aa4d6 | ne | commiti na originu |
| session_01WbgGzv9aKm1GVcs6gati11 | Trki #1932 razbito vozilo (hitrost) (23.12.) | `popravek/promet-razbit-hitrost` | 38c977635 | ne | commiti na originu; na krog16 |
| session_01WbgGzv9aLXipvzVeLdLMuJ | PREGLED #1664 Montréal (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvACmzaoxyH9LkkdHf | popis: Pikes Peak (pikes) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvAKigkjsE6C4ndDva | #1647 zbirna optimizacije (22.12.) | `zbirna/optimizacije` | 250101f90 | ne | commiti na originu |
| session_01WbgGzvAPhTiFUjSExvA4KU | Realizem 6 nadaljevanje: dirkališča #805 (partyslo) (19.11.) | `realizem-dirkalisca` | ca7be7b23 | ne | commiti na originu; na main |
| session_01WbgGzvAnW7m5WjG9324N4g | 11.12: Združevanje okno 1 (CI, telefon) (11.12.) | `promet/regije` | 22618817b | ne | commiti na originu |
| session_01WbgGzvAwRuXDAxyqwoYBun | PR #1540 Obcestje B3: dokončaj (partyslo) (22.12.) | `grafika/obcestje-b-3` | 9b2c934f6 | ne | commiti na originu |
| session_01WbgGzvBALMyTCfc4NjxRun | ponovni pregled #1422 start na telefonu (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvBJGZ3vTwD8KLdmEL | P07 Pembrey dodelava (10.12.) | `claude/pembrey-dodelava` | 1dabc0eee | ne | commiti na originu |
| session_01WbgGzvBPibG1eU6QXpzgDf | PREGLED #1587 Nürburg (partyslo, UKAZ 3.45) (09.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvBUBLKkGzr32bznAM | Odločitev: Sepang tribune (izvedba B) (18.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvBWQewJBrvdTd9dNx | Table razdalj: popravek v #2154 in osvežitev vej (23.12.) | `popravek/silkeborg-table` | ff1cfb47f | ne | commiti na originu; na krog16 |
| session_01WbgGzvBbcnnFoVbBe4miKd | trki v prometu, skupina 3 (#1931) (22.12.) | `trki/promet-modeli-3` | f914d5222 | ne | commiti na originu |
| session_01WbgGzvBqkPXz9LuinZM99Y | Združitev PR #208, #205, #212 (nova mapa, garaža, helikopter) (31.10.) | `nova-mapa/motokros-berma` | 76d174210 | ne | commiti na originu; na main |
| session_01WbgGzvBtjJV5iRCF9x4dQr | popis 200 m: Gudauri (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvCAcDCT6V7jkPQDD8 | #1121 AAA G0 H3/H4: svež main, testi, slike (partyslo) (26.11.) | `grafika/aaa-g0-h3h4` | f70831857 | ne | commiti na originu |
| session_01WbgGzvCDaAvqwiEjsYTWux | Gneča #1176 – korak 3 (priprava risanja) (27.11.) | `fizika/gneca-risanje` | d7a9358ba | ne | commiti na originu; na main |
| session_01WbgGzvCgbm9rvf8mrfbDaP | popis: Pembrey (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvDAPR8nxdPGQwkEVi | grafika: Tianmen – koda (23.12.) | `zbirna/krog16` | 33792718e | ne | commiti na originu; na krog16 |
| session_01WbgGzvDBsSdPy5jN5UFoBZ | masina/skobec (22.12.) | `masina/skobec` | 7c944a7e1 | ne | commiti na originu |
| session_01WbgGzvDCrgN1F1hRTxCG7S | P321 podaljšana Bâlea (24.12.) | `proge/balea-podaljsek-b-2412` | aabd65059 | ne | commiti na originu; na krog16 |
| session_01WbgGzvDXiC96QLdtEQCtYg | notranjost levk (nadaljevanje) (22.12.) | `masina/levk` | f30442540 | ne | commiti na originu |
| session_01WbgGzvDbgNbAbtCcvB8sor | PR #666 neskončna vožnja: konflikti (21.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvDcv9HzwT4VYxbFTS | grafika: Mapileng – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvDduHmcEoYrJZSaZT | SOKOL: notranjost, motor, podvozje (#2033) (22.12.) | `podvozje/sokol` | d911a1921 | ne | že narejeno |
| session_01WbgGzvDvGSnyShtKfDvUX8 | popis 200 m: Rastro (23.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 rastro |
| session_01WbgGzvDyWB489C2LCoh1vZ | podvozje notranji blok: sokol (22.12.) | `podvozje/sokol` | 8c09e1e9f | ne | commiti na originu |
| session_01WbgGzvE2xnrGB6v3RKG4vC | pregled: rešeni tekmec ~10 m nazaj (23.12.) | `popravek/zastoj-resevanje-2312` | 2388fe30e | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzvESH4Hpgpab57h5UT | pregled #1932 trki promet (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvEVkhu8hjNRThuxrD | Dodelava Furka #1252 (partyslo, 9. 12.) (09.12.) | `zbirna/noc-0912-c` | 1ec00198a | ne | commiti na originu |
| session_01WbgGzvEfg7DgqJvFPEaV1J | #1090 El Castaño: do main (partyslo) (26.11.) | `zbirna/krog16` | f5b5f690d | ne | commiti na originu; na krog16 |
| session_01WbgGzvEpqvGSTYdrBgvRZz | #1089 Orodje prekrivanje: svež main, testi (partyslo) (26.11.) | `orodje/prekrivanje` | fd87f4668 | ne | commiti na originu |
| session_01WbgGzvF8x6sqV9S5hnCPTm | Gneča #1176: zastoj z LOD (k2, test), prevzem po predaji (partyslo) (27.11.) | `fizika/gneca-oddaljeni` | a09b3c3f8 | ne | commiti na originu; na main |
| session_01WbgGzvFCRHuaWRF2breFDk | P04 Llogara dan dirke (10.12.) | `claude/llogara-dan-dirke` | 0ccedb1a3 | ne | commiti na originu |
| session_01WbgGzvFPpUi2Eq3VjXykJc | popravek: #1537 obcestje, najdbe pregleda (23.12.) | `grafika/obcestje-b2` | 80a9918ac | ne | navedena veja ali commit na originu |
| session_01WbgGzvFeSzU8KPeA7MM6Dc | P46 pregled PR 1650–1689 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvFt6C9FrsU65Gum58 | podvozje/tur (22.12.) | `podvozje/tur` | dd4651a57 | ne | commiti na originu |
| session_01WbgGzvFtancbPDiQH3B5bm | popravek: #1081 Kildare, ploščad boksov (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzvFzHWD2PYSbx6NFib | Dodelava Ngorongoro #1245 (08.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvG6jfgguVuKfkN4Fm | PREGLED #1256 Savusavu (partyslo, UKAZ 3.45) (09.12.) | `zbirna/krog16` | ce56ee2af | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzvGUZuR2rGXa4NqcNy | Test proge: Tapini, Papua Nova Gvineja (#1193, partyslo) (02.12.) | `test/tapini` | 38e105ab1 | ne | commiti na originu |
| session_01WbgGzvHJfNfvpKWsV77xkm | Mount Buller v test (05.11.) | `proge/mountbuller-v-test` | 5cea504c2 | ne | commiti na originu |
| session_01WbgGzvHKAGVh6ZpdYdWKm3 | notranjost tur (22.12.) | `notranjost/tur` | 5396a0501 | ne | commiti na originu |
| session_01WbgGzvHxNGc5xcEb8kwDLk | Trki: modeli prometa + #1790 na novem main (23.12.) | `popravek/1934-testi` | 405938425 | ne | že narejeno |
| session_01WbgGzvHxcZVwJnTya3LM5G | #1094 Meteora (partyslo) (26.11.) | `zbirna/proge-4` | 4af42b91a | ne | commiti na originu |
| session_01WbgGzvJ4orirpf197vkXKF | P323 izbris 36 prog (24.12.) | `zbirna/izbris-prog-b-2412` | f5e02b613 | ne | commiti na originu |
| session_01WbgGzvJ8minJxtuPWdZQ5h | #1339 Mombasa popravek vožnje: svež main, preverba (partyslo) (02.12.) | `popravek-voznje/mombasa` | 07dd2a07e | ne | commiti na originu |
| session_01WbgGzvJboGM32HGocV65ug | #1191 Hot lap: spor z main (22.12.) | `hot-lap` | d127a0298 | ne | commiti na originu |
| session_01WbgGzvKsCfGbUiGhoL9XPD | grafika: Isalo, druga faza (23.12.) | `zbirna/krog16` | b9e29a6bc | ne | že narejeno; na krog16 |
| session_01WbgGzvKtCQmkzH45jLEjjy | P40 pregled PR 1246–1365 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvKtwSPUCcEisoMsvm | #1099 Tuzla: rdeč CI, svež main (partyslo) (26.11.) | `zbirna/krog16` | eca4c00f4 | ne | commiti na originu; na krog16 |
| session_01WbgGzvKyuZtMXzWzxa9FHP | Šipka #1095 dokončanje (09.12.) | `zbirna/krog16` | 7e4ccf70d | ne | commiti na originu; na krog16 |
| session_01WbgGzvKzuAyevG8wK59CJv | #1052 Realizem S5: spor z main (partyslo) (26.11.) | `realizem/stavbe-2411` | 6a738a049 | ne | commiti na originu |
| session_01WbgGzvL3Nsqms92nUCjKiP | trki promet – spor z #666 (#1932) (22.12.) | `zbirna/krog16` | d3efea120 | ne | že narejeno; na krog16 |
| session_01WbgGzvLFH9V8MsFjC4TKCB | #377 beg: koraki B3–B6 (06.11.) | `novosti-e/beg-prijatelji` | c43bd7dfa | ne | commiti na originu |
| session_01WbgGzvLWQSjBDRbx4F35mg | AAA V3′: natančnejši teren ob cesti (partyslo) (26.11.) | `grafika/aaa-g0-v1` | da1b619ca | ne | navedena veja ali commit na originu |
| session_01WbgGzvLe6LmmLw83dwBdmd | #1356: serpentina Hatubuilico, pregradi Piggs Peak in Lahic (23.12.) | `slike/proge-15-a-2312` | 2426d90cf | ne | commiti na originu |
| session_01WbgGzvLjHuypXSeGxvoBLQ | P05 Lusail dan dirke (10.12.) | `claude/lusail-dan-dirke` | d5bb7c17c | ne | commiti na originu |
| session_01WbgGzvLpztDuCysNpe7MR9 | obcestje B3 (#1540) (22.12.) | `grafika/obcestje-b-3` | d23f90aff | ne | ni potrebno |
| session_01WbgGzvMQUqv7XQPVZsQiU3 | grafika: Llogara, druga faza (23.12.) | `zbirna/krog16` | 8de83b852 | ne | commiti na originu; na krog16 |
| session_01WbgGzvMXvNNYLKsifjbe3S | Dodelava Bâlea #1562 (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvMkJwhZWFFHZ5UeXK | Proge partyslo: #762 v #756 (en PR prog) (partyslo) (18.11.) | `main` | aa33b26e9 | ne | commiti na originu; na main |
| session_01WbgGzvMmJj8Ez9SKNrVyDi | notranjost sokol (22.12.) | `notranjost/sokol` | ec555c9e6 | ne | commiti na originu |
| session_01WbgGzvMuUxVmiSZktS2Zyn | popis: Pikes Peak makadam (pikesg) (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvMuk34L6drgKSNE4t | garaža animacije podvozja (možnosti) (09.12.) | `garaza/animacije-podvozje` | b3732c964 | ne | navedena veja ali commit na originu |
| session_01WbgGzvNArpXZZ7vm9B98Gd | popis 200 m: nring (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvNELfRaASGhupYvJ8 | Dodelava Trebević #1610 (08.12.) | `zbirna/krog16` | ce5c28b0d | ne | commiti na originu; na krog16 |
| session_01WbgGzvNSVYPk7vXDrKJKGY | Misije · veriga B · skupina 3 (voda) (29.10.) | `misije/skupina-3` | 2f37611a9 | ne | commiti na originu; na main |
| session_01WbgGzvNVDjBiLescKo98S7 | #1783 stabilni testi (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvNcu7wSYiyMgB62zp | PR #1372 Rio do Rastro pregled: konflikti (21.12.) | `main` | a71352586 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzvNdPrTNqxX3gQ6Pvt | Zvoki okolja: koda, seja 2 (koraki 4–6) (06.11.) | `main` | c5931ec70 | ne | commiti na originu; na main |
| session_01WbgGzvP4w9nMRc27h2QCDj | Združevanje · proge (partyslo, 5. 12.) (05.12.) | `dodelava/tapini` | 031313a63 | ne | commiti na originu |
| session_01WbgGzvPwGxgqmypSTZhRvM | pregled #1319 oddaljeni tekmeci (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvQ3EXWrn9Fcizmc3p | popravek pregleda: notranjost levk #1926 (22.12.) | `notranjost/levk` | 98540dae3 | ne | commiti na originu |
| session_01WbgGzvQ7h7KBP5hQzy2Sx9 | popravek pregleda: notranjost miska #1927 (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvQFP6aUo5inzAaAxh | Matebeng: meja na lestvici (#1369) (25.12.) | `zbirna/proge-15-b-b-2412` | cbb3b8622 | ne | commiti na originu |
| session_01WbgGzvQQYtQDmGmNqz28kU | Šola vožnje T7b – trki, zadnji krog proti pravim telesom (20.12.) | `sola/telesa-2` | 3ff1b07e3 | ne | commiti na originu |
| session_01WbgGzvRQaNDBhMqmssyRST | Promet: zbirka 30. 11. #1322 (08.12.) | `promet/regije` | 78bee2f48 | ne | navedena veja ali commit na originu |
| session_01WbgGzvRo9ndYJEJZeytE3m | MIŠKA podvozje #2042: spor in slike (22.12.) | `podvozje/miska` | c0d8837d0 | ne | commiti na originu |
| session_01WbgGzvS6WbHkJrghRNPRWU | pregled: #1537 obcestje B (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzvS7Vb5vw3DxRsWQuE | pregled P305 sveženj šip (24.12.) | `zbirna/sipe-b-2412` | f1238eb85 | ne | navedena veja ali commit na originu |
| session_01WbgGzvSTb8syrvvznLdSbZ | Grafika dežja s kamere za avtom: prave proge (partyslo) (19.11.) | `main` | b5cca9536 | ne | commiti na originu; na main |
| session_01WbgGzvSYnmZe2ikemDa7nK | popravek #1913 notranjost vidra (22.12.) | `notranjost/vidra` | 845951778 | ne | ni potrebno |
| session_01WbgGzvSdknfJtTKs8QBmsT | P42 pregled PR 1408–1529 (10.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvSgieEQ4LEFceFHdi | Nova proga 1.0: Kanaba, Uganda – nadaljevanje (partyslo) (13.11.) | `nove-proge/kanaba` | 679f0461e | ne | commiti na originu; na main |
| session_01WbgGzvShizGdwoknhFdqkK | pregled #1931 in #1933 modeli prometa (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvSiiEb3xY9Np9gWRw | #1663 Livorno: rdeč Hitri krog (22.12.) | `dodelava/livorno-svetloba` | bffa27c06 | ne | že narejeno |
| session_01WbgGzvTAkLU6z99BkggSGt | Grafika 02: zastavice ob progi (05.11.) | `grafika/02-zastavice` | 2e0d64f65 | ne | commiti na originu; na main |
| session_01WbgGzvTNQZ9UBFwK2mA9mf | Stavrovouni #1661 2. krog (09.12.) | `dodelava/stavrovouni` | 88645640c | ne | commiti na originu |
| session_01WbgGzvTY556QjXJZJ55oa9 | #1917 cisterna: lažja prikolica, spor z main (22.12.) | `cisterna/lazja-prikolica-dez` | 2a4e06d8e | ne | commiti na originu |
| session_01WbgGzvTb45ZrsJEfjaNY7S | #1078 Zbirna obcestje: celoten krog na f87ca4d (partyslo) (27.11.) | `zbirna/obcestje-2311-ostale` | 185f71b57 | ne | commiti na originu |
| session_01WbgGzvTqgHUutG9wdFgDLX | Grafika AAA G0: H3 sonce + H4 megla (partyslo) (26.11.) | `grafika/aaa-sr4a` | 09d9864ca | ne | commiti na originu |
| session_01WbgGzvU8Hq9gB66C4vSKiZ | PREGLED #1634 Quezaltepeque 2 (partyslo, UKAZ 3.45) (09.12.) | `zbirna/krog16` | 574767fb0 | ne | navedena veja ali commit na originu; na krog16 |
| session_01WbgGzvUd4EBXhqUmqgnWco | Ljudje ob progi: 10 novih predlogov v slikah (brez kode) (06.11.) | `ljudje/predlogi-v-slikah` | 8e367398c | ne | commiti na originu; na main |
| session_01WbgGzvUugJr4UcBpaR6U14 | Vrsta v skupine: docs/vrsta.md in zbirne veje partyslo (Dokumenti, No… (07.11.) | `main` | a11a293a3 | ne | commiti na originu; na main |
| session_01WbgGzvVsE2WdXvNvGAbSBE | #1134 Popravek main: brskalnik 6/10, 7/10 lokalno na 0074a07 (partysl… (27.11.) | `popravek/sovoznik-main` | 0074a0757 | ne | navedena veja ali commit na originu; na main |
| session_01WbgGzvW2dzNN9EZXnJTUtx | T6 Menijske slike za proge na main (partyslo) (28.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvW9Lpmr89ysiUiQiP | popis 200 m: rbring (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvW9bFv1PPhf8S7hUZ | #1125 AAA V4: svež main, testi, slike (partyslo) (26.11.) | `odlocitve-slike` | 3f604b006 | ne | commiti na originu |
| session_01WbgGzvWHX5SMqFZ6pqvQFt | #1061 Velika vozila, seja 2 uglasitev (partyslo) (26.11.) | `fizika/velika-vozila-bt` | c47738f0b | ne | commiti na originu |
| session_01WbgGzvWNj51Ywphx62oixk | trki promet – odprtine modeli 1 (22.12.) | `popravek/1934-testi` | 9ea530486 | ne | commiti na originu |
| session_01WbgGzvWQxDGuLDagyZkNSf | Nova proga 1.0: Koror, Palau (partyslo) (14.11.) | `nove-proge/koror` | f4a16ab95 | ne | commiti na originu; na main |
| session_01WbgGzvWRhbd5NzPzmt4qRT | grafika: Montreal – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvWcs76PDcTsMNKuws | masina/tur (22.12.) | `masina/tur` | 1b0259c2b | ne | že narejeno |
| session_01WbgGzvWxTBMFUhmH5RFLpw | koda: #2110 Porto Moniz, parkirišče (23.12.) | `popravek/portomoniz-parkirisce` | 618823d43 | ne | navedena veja ali commit na originu |
| session_01WbgGzvWzvvAyFqBfjGXzoa | trki C6: beg pred policijo (23.12.) | `trki/c8-nova-zasuk` | 882b94e67 | ne | commiti na originu |
| session_01WbgGzvXCLN7EeypqZjxvRy | Realizem brez paketov #804, nadaljevanje: Ghoufi, Santo Antão, Ujarrá… (19.11.) | `main` | 67f7a189a | ne | commiti na originu; na main |
| session_01WbgGzvXKXico8CK6vgw4Wq | Popravki nezanesljivih testov 3: weather, newver (partyslo) (06.11.) | `popravek/nezanesljiva-testa-weather-newver` | 6201c0ea0 | ne | commiti na originu |
| session_01WbgGzvXMmDonNnjYnPLmPN | Nestabilni testi #1083 (partyslo, O-1-33) (02.12.) | `main` | 4eed4f38f | ne | commiti na originu; na main |
| session_01WbgGzvY4vZB1xfU1UzAiCY | dvojne table razdalj Silkeborg, Kågeröd, Kildare (23.12.) | `zbirna/krog16` | c92c79d73 | ne | commiti na originu; na krog16 |
| session_01WbgGzvY5Aivatf8NwUton2 | #1246 Dodelava Pikes Peak makadam: rdeč krog (partyslo) (02.12.) | `dodelava/pikesg-nad` | f158ab9d1 | ne | commiti na originu |
| session_01WbgGzvY7eUZaSkiSEmVF9F | grafika: Kildare – slike za odločitve (23.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvYDMqQqpGN1uARfq5 | Lestvica prijateljev – koda (06.11.) | `lestvica-prijateljev/koda` | 028589eed | ne | commiti na originu |
| session_01WbgGzvYP2EwknN6pXmnpsv | pregled #1330 pregled voženj (23.12.) | — | — | ne | ni potrebno |
| session_01WbgGzvZCPvBqNpay7M6xtc | popravek #1902 notranjost tornado (22.12.) | `notranjost/tornado` | 2bc485ac2 | ne | ni potrebno |
| session_01WbgGzvZLaCWLeBAn5RZgje | Dodelava Ujarrás #1607 (partyslo, 9. 12.) (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvZMKnfdmH5AgEw7w1 | grafika: Batangas, druga faza (23.12.) | `dodelava/batangas-faza-2` | 6ebee5f7a | ne | commiti na originu; na krog16 |
| session_01WbgGzvZPZ9N9FGDzLvknVi | popis: Lusail (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvZm7mkr4JinmbBEwZ | Svetlobni krogi tribun ponoči (23.12.) | `popravek/svetlobni-krogi` | 74f172644 | ne | že narejeno |
| session_01WbgGzvZqqCt6WNA4qkQNMx | Isalo dio2 #1602 (08.12.) | `popravek/isalo-meni` | 8cd89407d | ne | commiti na originu |
| session_01WbgGzvZtK45bEKsoUQpTUa | masina/zmaj (22.12.) | `masina/zmaj` | a76a6e2fb | ne | že narejeno |
| session_01WbgGzva8SdXL4kS54VPWYY | T7 Pravni pregled main (partyslo) (28.11.) | `pravno/caracoles-hotel` | dbd318b73 | ne | commiti na originu |
| session_01WbgGzvajAozGA3xPYpA6p1 | popis 200 m: Rio Hondo (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvantEXxBLEKia5boG | Optimizacije: Kildare #1433 (08.12.) | `optimizacija/tianmen` | 74dcc17ff | ne | commiti na originu |
| session_01WbgGzvapct4nquxyUD7zK3 | Razdelitev skupnih datotek prog po progah (05.11.) | `main` | 153253a82 | ne | commiti na originu; na main |
| session_01WbgGzvauaoSDMYBJ2C4Ubw | PR #1785 atlas, meja oglišč (21.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvayJkg11Ccz12LP1C | Tapini: višine po popravljenem orodju (#2090) (23.12.) | `zbirna/krog16` | 63c88fd9b | ne | commiti na originu; na krog16 |
| session_01WbgGzvb1XZbAt2HA15nvA5 | Izletna cona: Katu-Jaryk, Rusija (#1193, partyslo) (02.12.) | `manjka/katu` | 02e4c4949 | ne | commiti na originu |
| session_01WbgGzvb41bamdnkKyjjnDx | popravek #1701 El Castaño (22.12.) | `zbirna/proga-elcastano` | 75fa85f9a | ne | ni potrebno |
| session_01WbgGzvb51A8TvebYPBhpZM | #1095 Šipka: spor z main (menu-data) (22.12.) | `zbirna/krog16` | fa29df259 | ne | commiti na originu; na krog16 |
| session_01WbgGzvbPMNhhQMLCnKXTLM | VRAN podvozje #2002: spor z main (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvbWYKrjHiCTszqzP2 | Perf na drugih pravih progah: gorske in odprte ceste (partyslo) (19.11.) | `preizkus/grafika-skupaj` | 317eae42a | ne | commiti na originu |
| session_01WbgGzvbiwJjWFmNZfEu8TU | Šipka #1095: odmrzni, osveži (partyslo) (22.12.) | `zbirna/krog16` | db9e1a319 | ne | že narejeno; na krog16 |
| session_01WbgGzvc62e2kQo3B7hYmzY | #2101: stavbe ostanejo, vir se navede (23.12.) | `realizem-popravek/stavbe-vir` | acc97cf54 | ne | navedena veja ali commit na originu |
| session_01WbgGzvciUAB85oZppXnYPS | #714 Realizem S3 Caracoles: svež main, testi (partyslo) (28.11.) | `zbirna/krog16` | 9949551f0 | ne | commiti na originu; na krog16 |
| session_01WbgGzvdB1ZUaySdzJ8Yqw4 | Grafika 05: večerne dirke (05.11.) | `grafika/05-vecer` | 4992d67de | ne | commiti na originu; na main |
| session_01WbgGzvdLvo7KEUnGSKGbrk | PR #1595 Trki M2: poln perf in svet (partyslo) (21.12.) | `zbirna/krog16` | 218cd4f20 | ne | commiti na originu; na krog16 |
| session_01WbgGzvdSP4qWExPKfzLn3Y | #461 Zvok in sovoznik (zbirna) na vrsti: spoj z main, testi, Ready, z… (09.11.) | `main` | d05d1736b | ne | commiti na originu; na main |
| session_01WbgGzvdiFe1biU3RKK6GKx | Lepši Bathurst za kamero za avtom (29.10.) | `main` | 4da73d753 | ne | commiti na originu; na main |
| session_01WbgGzvdqwUW4pvb2vDQmbk | sveženj P3 brez LEV KABRIO (#2065) (22.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvduewRDgsZU3corGP | #791 Envalira: svež main, testi, slike (partyslo) (26.11.) | `main` | b62c3d1b9 | ne | commiti na originu; na main |
| session_01WbgGzve1rmPxDx8bwQP2dt | #1623 zbirna pravno rdeč CI (09.12.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzveSR6F1GTMM2fkhud | #1245 Dodelava Ngorongoro: spori, svež main (partyslo) (02.12.) | `zbirna/krog16` | f79d6f384 | ne | commiti na originu; na krog16 |
| session_01WbgGzveb6FJTaiYmVbjMc8 | pregled #1868 garaža (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvegYrvSTZBQmtmWND | #788 proge 3 rdeč CI (09.12.) | `zbirna/proge-3` | cfe6eaa03 | ne | commiti na originu |
| session_01WbgGzvevfxGprbp5nmXwBP | #1375 pravno ime fizike – spori z main, CI zelen (18.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvf29692BTr3u5f5DG | pregled #2160 Spa in #2143 Štajerska (23.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvf2P1LgdBkPU871R8 | #1052 Realizem S5: svež main, preostali testi (partyslo) (26.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvfHzkQ89tr2S42UTX | Pregled pred združitvijo: PR #1769 (21.12.) | `vreme/nad-10km` | 9f4d514c5 | ne | commiti na originu |
| session_01WbgGzvfKVVLfFAYtiPS1FS | popis: Sakhir (22.12.) | — | — | ne | pregled ali koordinacija, brez kode; prenesti v P18 sakhir |
| session_01WbgGzvfUumS8bhh2joJwpR | #1132 AAA V3′: svež main, preostali testi, opis (partyslo) (27.11.) | — | — | ne | po povzetku seje naloženo |
| session_01WbgGzvfpkDKyhAuAaRM5rP | popis: Santo Antão (22.12.) | — | — | ne | pregled ali koordinacija, brez kode |
| session_01WbgGzvfqzaUde74m2mkBb7 | Nova proga: Koli, Finska (13.11.) | `nove-proge/koli` | aaebe596e | ne | commiti na originu; na main |
| session_01WbgGzvfuy25DST4MA2fPGC | #1331 Pregled vožnje 2: 1. krog ostane, dokončanje (partyslo) (02.12.) | `pregled-voznje/2` | 61f5ec53d | ne | commiti na originu |
