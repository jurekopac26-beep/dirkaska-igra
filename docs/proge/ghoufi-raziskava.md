# Ghoufi, Alžirija: raziskava kraja (dodelava, 28. 11. 2026)

[← Ghoufi](ghoufi.md) · proga `ghoufi` · dodelava po `docs/dodelava-prog.md` (ocena vrzeli 4). Obcestje (skalni rob, police, grmi, zidovi, steza do razgledišča) je v odprtem PR #1078 (partyslo, `js/world-ghoufi-obcestje.js`), zato ga ta dodelava ne spreminja.

## Lega in višina
- Gorovje Aurès, pokrajina Batna, Alžirija; kanjon reke Oued Labiod (OSM pot 335697911: `name:fr` Ighzer Amellal, `alt_name` Oued Labiod), dolg 3–4 km [1][2].
- Proga po cesti `Route Touristique` (OSM pot 308263161, `highway=unclassified`), ki se navezuje na državno cesto RN 31 (OSM pot 1130842164) [3].
- Višina proge 724–741 m (Copernicus DEM GLO-30); kanjon v igri 70–80 m globok (DEM ga zgladi; javni opisi navajajo do ~200 m od roba do dna [5]).

## Podnebje, rastje, tla
- Polsuho; najbolj vodnato spomladi (marec–maj), ko reko polnita dež in taljenje snega [4][6].
- Dno kanjona: ozek pas dateljnovih palm in vrtov (OSM poti 520836757 in 520836760, `landuse=orchard`, `trees=date_palms`) [3][5]; nad njim gola okrasta skala z redkim grmičevjem (ESA WorldCover).
- Kamnina: plastovite, skoraj navpične stene apnenca in mehkega peščenjaka, ki se ga da klesati [2][4].

## Gradnja
- Stara berberska vas na steni kanjona, stara okoli 400 let, naseljena do 70. let 20. stoletja; hiše iz lokalnega kamna in zemlje, deloma izkoriščajo naravne votline; višje na steni pod robom preidejo v vklesana (trogloditska) bivališča [1][2][5][7].
- Razgledišče `Balcon de ghoufi` (OSM vozlišče 3135560243, `tourism=viewpoint`) [3]. Območje je na UNESCO-vem poskusnem seznamu (»Les systèmes oasiens des gorges du Rhoufi et d'Oued Labiod«) [8].

## Zanimivosti do 60 m (metri od starta, `names[]`)
Samo predmeti, ki jih OSM označi do 60 m od proge (5).
| m | Ime | Vir | Odmik |
|---|---|---|---|
| 15 | Route Touristique | OSM 308263161 | cesta |
| 105 | Palmov gaj oaze | OSM 520836757 | 58 m |
| 150 | Oued Labiod | OSM 335697911 | 22 m (najbližje) |
| 260 | Balcon de Ghoufi | OSM 3135560243 | 20 m |
| 470 | Rob kanjona | OSM 1130863921 (`natural=cliff`) | 41 m |

Za startom je suha struga `Chaabat Adras N'Teslitn` (OSM 1130916934), 58 m od ceste, a pred startno črto; ni med zanimivostmi.

## Kaj je dodano
- `js/tracks/ghoufi.js`: 5 zanimivosti z vrsticami komentatorja, `fly` (prelet).
- `js/world-ghoufi.js`: vklesana bivališča pod robom (temna odprtina, kamnit preklad, ponekod zidano čelo) na 260–385 m. Po virih [1][2][5][7] je samo to, da vas in vklesana bivališča na steni so; **privzeto** (brez vira): velikost, število in lega vsakega, zato niso med zanimivostmi.
- Ne dodano (ni virov): živali (`zivali`) — javni viri o paši ob tej cesti niso najdeni; komentator za uvod ostaja splošen.

## Pregled videza (30. 11. 2026)
- Po virih [1][4][5] je rob gola oker skala z redkim grmičevjem: listnata drevesa ob cesti odstranjena (`trees` 0), palme ostanejo na dnu.
- Plasti apnenca in peščenjaka [1]: skalne police na steni pod cesto (`strata`; višine in število so domneva).
- Polsuha reka [4][6]: voda barve mulja; čistejši zrak (`fogK` 2,6), da se z roba vidi dno kanjona; gledalcev manj (`fans` 0,1).

## Dodelava 8. 12. 2026 (croatiadata)
- **Zanimivosti**: ponoven pregled OSM (API, 8. 12., isti bbox): do 60 m od proge je le 5 označenih predmetov (cesta, sadovnjak dateljnovih palm, reka, razgledišče, skalni rob); drugi sadovnjak (OSM 520836760) je 179 m, zaselek (OSM 10538957272) 215 m stran. To je 5 zanimivosti v `names[]`; 15 kot na Pikes Peaku (20 km) na 0,57 km ni mogoče brez izmišljanja.
- **Vasi na steni**: javni opisi [1][9] naštevajo šest ohranjenih vasi na steni (med njimi Hitesla, Idharene, Ath Mimoune), a ne njihove lege ob cesti, zato vas ni med zanimivostmi (o njej govorijo samo vrstice komentatorja).
- **Podnebje** [10]: hladno polsuho (Köppen BSk); Arris (15 km više po dolini, ~1050 m) ima 440–570 mm padavin in ~100 dni z vsaj 1 mm, največ aprila, maja in septembra; Ghoufi je niže in bližje robu Sahare, zato bolj suh: `rainP` 0,18 (dež na ~1 dirki od 5), `cloudTh` 0,16 (redki, svetli oblaki).
- **Komentator**: vrstice za uvod in štart po kraju (rob kanjona, Aurès, stara vas, oaza, turistična cesta v prometu).
- **Še odprto**: živali (`zivali`): javni viri o paši ob tej cesti niso najdeni (študija [11] navaja koze in ovce v vaseh doline, a strani ni bilo mogoče odpreti); `turnNos` ima samo Pikes Peak (uradne številke ovinkov), Ghoufi jih nima.

## Viri
1. Wikipedia, »Ghoufi« (CC BY-SA 4.0): https://en.wikipedia.org/wiki/Ghoufi
2. Wikipedia, »Abiod Valley« (CC BY-SA 4.0): https://en.wikipedia.org/wiki/Abiod_Valley
3. © OpenStreetMap contributors, ODbL 1.0 (API, 28. 11. 2026, bbox 6.158,35.049,6.170,35.058).
4. traveldojo.com, »Ghoufi«: https://www.traveldojo.com/ghoufi
5. takeyourbackpack.com, »Visit Ghoufi balconies«: https://www.takeyourbackpack.com/backpacking-in-algeria/visit-ghoufi-balconies/
6. algeria.com, »The Aurès Mountains of Algeria«: https://www.algeria.com/blog/the-aures-mountains-of-algeria
7. TSA Algérie, »Les balcons de Ghoufi«: https://www.tsa-algerie.com/les-balcons-de-ghoufi-un-ancien-village-berbere-taille-dans-une-falaise-en-peril/
8. UNESCO, poskusni seznam 6833: https://whc.unesco.org/en/tentativelists/6833/

9. aroundus.com, »Ghoufi«: https://aroundus.com/p/11231210-ghoufi
10. nomadseason.com, »Monthly climate in Arris« (Copernicus ERA5, 2017–2022): https://nomadseason.com/climate/algeria/batna/arris.html; climate-data.org, »Arris«.
11. Cahiers Agricultures 2025, cagri250038, preglednica 2 (samo povzetek iskalnika).

Višine: Copernicus DEM GLO-30 (© DLR/ESA); raba tal ESA WorldCover 2021 (CC BY 4.0). Spletne strani so bile prebrane prek iskalnika (neposreden dostop do Wikipedije in UNESCO iz seje ni bil mogoč); podrobnosti je dobro še enkrat preveriti.

## Popravek po pregledu (9. 12. 2026, croatiadata)
- Pregled #1197 (partyslo, 8. 12.): 3 od 8 zanimivosti (Stara vas, Hiše v skali, Zadnje ruševine) so imele lego iz `js/world-ghoufi.js`, ne iz virov, odmiki »22–62 m« pa niso bili izmerjeni na OSM. Odstranjene iz `names[]` in `fly`; ostane 5 zanimivosti OSM.
- Vklesana bivališča in skalne plasti v `js/world-ghoufi.js` ostanejo kot privzeti videz: viri [1][2][4][5] opisujejo, da so, mere, število in lega so domneva. Spletni viri 4–11 so bili prebrani samo kot izvlečki iskalnika (Wikipedija iz seje 9. 12. spet ni bila dosegljiva).

## Popravek realizma (21. 12. 2026)
OSM (glavni API, prenos 21. 12. 2026), do 60 m od ceste; razdalja je do osi ceste, metri od začetka poti 308263161 (start igre je na 235 m).

| Pot OSM | Kaj | Razdalja | Metri |
|---|---|---|---|
| 335697911 | reka, `width=60` | 22 m | 735 |
| 1130863921 | pečina (`natural=cliff`) | 36 m | 790–1433 |
| 1130863922 | pečina | 12 m | 1525–1613 |
| 1130863923 | oporni zid (`barrier=retaining_wall`) | 6 m | 1433–1469 |
| 1130863924 | parkirišče | 3 m | 1432–1469 |
| 1130863920 | parkirišče | 4 m | 2179–2224 |

Nobena od teh poti nima višine ali podlage. Nižja stran pečine in opornega zidu je po pravilu OSM desno od smeri črte. Pečina 520857122 je 65 m od ceste, zato ni narisana.
