# 15 novih prog (29. 11. 2026)

Odločitev uporabnika 29. 11. 2026 ob ~2.40 (račun biketraveler, v pogovoru): »zacni z izdelavo vseh 15 prog, vsaka proga v svoji seji in vsaka naj ima drugacnega graditelja proge naj bodo cimbolj podobne pravim«. Seznam je uporabnik izbral iz predlogov iste seje. Pred tem je izbral dirkališče v Iranu in odločil: dolžina 3–8 km, znamenitosti do 60 m od ceste, namesto 5. dirkališča proga na makadamu, 5 rally prog na makadamu, makadam na vsaki celini razen Severne Amerike in Avstralije.

## Proge
| # | Proga (delovno ime) | id | Vrsta | Začetek iz predloga |
|---|---|---|---|---|
| 1 | Iran, dirkališče JZ od Teherana | po kraju iz OSM | dirkališče | ~5 km |
| 2 | Arifjan, Kuvajt | `arifjan` | dirkališče | 5,61 km, 20 ovinkov |
| 3 | Maputo, Mozambik | `maputo` | dirkališče | 3,69 km, 12 ovinkov |
| 4 | Savdova Arabija, dirkališče 76 km Z od Rijada | po kraju iz OSM | dirkališče | 3,8 km, 12 ovinkov |
| 5 | Gako, Ruanda | `gako` | makadam (Bugesera, rdeča zemlja) | izsek iz ~8,4 km |
| 6 | Moldo-Ašuu, Kirgizistan | `moldoashuu` | ozka cesta ob prepadu (kot Killar) | |
| 7 | Matebeng, Lesoto | `matebeng` | ozka cesta ob prepadu | |
| 8 | Gaub, Namibija | `gaub` | ozka cesta ob prepadu | |
| 9 | Lahıc, Azerbajdžan | `lahic` | ozka cesta ob prepadu | |
| 10 | Hatubuilico, Vzhodni Timor | `hatubuilico` | ozka cesta ob prepadu (prepad v virih šibek) | |
| 11 | Dalbeattie, Škotska | `dalbeattie` | rally makadam, gozd | |
| 12 | Anykščiai, Litva (ali Elektrėnai) | `anyksciai` | rally makadam, gozd, pesek | |
| 13 | Encarnación, Paragvaj | `encarnacion` | rally makadam, rdeča zemlja | |
| 14 | Minas, Urugvaj | `minas` | rally makadam, griči | |
| 15 | Piggs Peak, Esvatini | `piggspeak` | gorski makadam, plantaže | |

## Pravila teh prog
- **Dolžina 3–8 km** (uporabnik 29. 11.; izjema od 1–5 km samo za teh 15). Ovinkasta, brez dolgih ravnin (Ouninpohja je odpadla kot preravna).
- **Ime »Kraj, Država«**, samo zemljepisno: brez imen dirkališč, reli dirk, prireditev, podjetij, oseb. Kraj in id za 1 in 4 določi seja iz OSM.
- **Znamenitosti do 60 m** od ceste, sredi proge (~25–75 % dolžine); seznam potrdi uporabnik.
- **Izletna cona**: izmeri iz OSM (ograja, zid, hiše, prepad, most, predor do ~3 m na več kot pol dolžine = ne začni). Proge 6–10 je uporabnik izbral kot proge kot Killar: kjer jih ustavi samo prepad, seja predlaga izjemo kot pri 4 progah s prepadom (ograja na strani prepada; padec čez rob samo Killar) in jo potrdi pri uporabniku skupaj z znamenitostmi. Drevesa niso ovira.
- **Vse kot v resnici**: samo OSM in javni višinski modeli (`tools/proga-podatki.py`), viri z licenco v `README.md`, »Zasluge«; nikoli Google Maps, Earth, Street View.
- **Vsaka proga svoj graditelj** (»vsaka naj ima drugačnega graditelja«): svoja datoteka `js/world-<id>.js` z lastnim značajem po svoji raziskavi (tla, kamen, rastje, stavbe, živali, obcestna oprema po pravilih države, obzorje). Skupne gradnike (`js/world-gore.js`, gradniki dirkališč) sme uporabiti, ne sme pa kopirati sveta druge proge ali druge od teh 15.
- Meje grafike: kamera za avtom, do ~300 klicev risanja, ~900 tisoč oglišč, druge proge nespremenjene; gledalcev čim manj. Fizika vožnje se ne spreminja.

## Organizacija
- Ena seja na progo, Opus, veja `nove-proge/<id>` iz te veje (`claude/gifted-rubin-slft7j`, ta dokument), osnutek PR ob začetku (»Nova proga: Kraj, Država«).
- Hkrati največ 10 sej s kodo na račun (`CLAUDE.md`, Seje): prvi val 1–8, drugi val 9–15, ko se mesta sprostijo. Zaganja jih seja »Predlogi dirk in programov« (`session_01UuPU9CzfDzsLL5Ugf78HGx`).
- Koraki seje: (1) raziskava in podatki iz OSM, izsek 3–8 km, ovinki, najdaljša ravnina, izletna cona, znamenitosti; (2) eno vprašanje na strani Odločitve (`docs/vprasanja.md`): izsek, znamenitosti, izletna cona, **s slikami** (uporabnik 29. 11. ob ~3.45: »Pri vseh vprasanjih dodaj se slike«: zemljevid izseka za vsako možnost, narisan iz OSM, z znamenitostmi in izletno cono, višinski profil, po želji fotografije z Wikimedia Commons s prosto licenco; `docs/vprasanja.md`, Slike); nato počakaj; (3) po »ok« gradnja po `README.md`, »Nova proga«, in `docs/nove-proge.md`, Seja A (recept, pasti); slike za meni; `node tools/stamp.js`, golden samo za svojo progo, `npm run test:related` enkrat; (4) predaja v opis PR, vrstica v `docs/vrsta.md`, konec. Združevanje vodi seja Združevanje.
