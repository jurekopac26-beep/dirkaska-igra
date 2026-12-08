# Promet: Severna Evropa (`traffic: 'sev'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.sev`): Denmark, Finland, Sweden, Norway.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet sev` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

| # | id | IME | vrsta | dolžina | barva | vir |
|---|---|---|---|---|---|---|
| 1 | los | LOS | srednji električni SUV, poševen zadek, zaprt nos | 4,75 m | svetlo siva, bela, ledeno modra | [1] [2] [5] |
| 2 | irvas | IRVAS | srednji karavan (najpogostejši v švedskem voznem parku) | 4,80 m | srebrna, bela, bež, svetlo sivo modra | [3] [4] |
| 3 | leming | LEMING | kompaktna kombilimuzina, 5 vrat | 4,30 m | rdeča, srebrna, svetlo modra, bela | [4] [6] |
| 4 | rosomah | ROSOMAH | kompaktni SUV, pokončen, dolg pokrov (hibrid) | 4,70 m | bela, peščena, svetlo siva, svetlo sivo modra | [3] [6] |
| 5 | bober | BOBER | majhen crossover | 4,30 m | bela, svetlo siva, ledeno modra, bakreno oranžna | [3] [6] [7] |
| 6 | mroz | MROŽ | srednji dostavnik (dizel) | 5,00 m | bela, svetlo siva, srebrna, svetlo sivo modra | [8] |
| 7 | tjulenj | TJULENJ | električna limuzina s poševnim zadkom | 4,70 m | bela, srebrna, svetlo sivo modra, rdeča | [2] [3] |
| 8 | hermelin | HERMELIN | majhna kombilimuzina | 4,05 m | bela, srebrna, peščena, modra | [6] |
| 9 | orka | ORKA | velik SUV, tri vrste sedežev, zaprt nos | 4,95 m | bela, srebrna, svetlo sivo modra, peščena | [1] [3] |
| 10 | rusevec | RUŠEVEC | pick-up z dvojno kabino (dizel) | 5,30 m | bela, srebrna, rdeča, svetlo modra | [8] |
| 11 | sinica | SINICA | mestni mali avto, 5 vrat, visok | 3,60 m | rumena, turkizna, bela, rdeča | [7] |
| 12 | belka | BELKA | majhen dostavnik na osnovi osebnega avta | 4,40 m | bela, srebrna, svetlo siva, svetlo modra | [8] |

Narejena prva 4 (risar iz vozil JA, raztegnjen na prave mere, osi v istem razmerju): LOS iz `vikunja.js`, IRVAS iz `nandu.js`
(streha podaljšana v karavan), LEMING iz `tukan.js`, ROSOMAH iz `tapir.js`; vsa z LED letvijo pred spodnjo odprtino (`relijske_luci`)
in soljo na pragovih.

Narejena 5–8 (isti način): BOBER iz `ocelot.js`, MROŽ iz `dromedar.js` (veja BV), TJULENJ iz `gazela.js` (veja BV;
streha podaljšana v poševni zadek, zaprt nos), HERMELIN iz `fenek.js` (veja BV); vsi z zimskim videzom.

Narejena 9–12 (isti način, `ord` 148–151): ORKA iz `wapiti.js` (veja `promet sam`; zaprt nos z LED letvijo), RUŠEVEC iz
`gvanako.js` (meja zunaj znižana s 1700 na 1400), SINICA iz `papiga.js`, BELKA iz `dihur.js` (veja `promet jev`; zaprt tovorni
prostor); vsi z zimskim videzom, vsi do 1400 trikotnikov zunaj in znotraj.

Preverjeno 3. 12. (P29): seznam ostaja (podatki 2025, viri spodaj). Meritev v Normalnem (zunaj/znotraj) je pokazala, da so bili
LOS (1498/1430), IRVAS (1782/1478), LEMING (1442/1496) in ROSOMAH (1636/1384) nad 1400; zdaj LOS 1398/1396, IRVAS 1300/1388,
LEMING 1216/1394, ROSOMAH 1388/1334, meje 1400. Črte na boku in okvirji oken so ploskve namesto nalepk (kot pri IMPALI, #1411);
v Normalnem preprostejši brisalci, spojler, merilniki, volan in stranski boki sedežev (ti samo v Visokem). Enako nato BOBER (1448/1428 → 1250/1316),
MROŽ (1642/1440 → 1362/1368), TJULENJ (1330/1500 → 1168/1388) in HERMELIN (1670/1498 → 1256/1386); vseh 12 vozil je zdaj pod 1400.

Zimski videz (sever: zima): zimske gume z ježki (Švedska: zimske gume 1. 12.–31. 3., ježki 1. 10.–15. 4. [9]); dodatne dolge luči
na odbijaču ali strehi, na Finskem pogoste LED letve (1–3 dovoljene [10]); umazanija in sneg na spodnjem delu karoserije.

Viri: [1] OFV, Bilåret 2025 (Norveška: 95,9 % električnih, največ srednjih električnih SUV), tek.no 2025; [2] FDM, Bilåret 2025
(Danska: 69 % električnih, največ srednjih električnih SUV), mobilsiden.dk; [3] volvocars.com/se, vibilagare.se 2025 (Švedska: največ
srednjih SUV, malih crossoverjev, električnih karavanov in limuzin); [4] vibilagare.se, avgust 2025 (švedski vozni park: največ
srednjih karavanov, nato kompaktnih kombilimuzin); [5] SSB, Bil og transport (vozni park Norveške); [6] moottori.fi 2025 (Finska: največ
kompaktnih kombilimuzin in karavanov, malih crossoverjev, kompaktnih SUV); [7] verkkouutiset.fi 2025, Traficom, vozni park;
[8] SSB, kdo še kupuje neelektrične avte (dostavniki večinoma dizel); [9] transportstyrelsen.se, Vinterdäck; [10] moottori.fi, dodatne
dolge luči; Traficom, zahteve za luči.
