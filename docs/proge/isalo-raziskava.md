# Isalo, Madagaskar: raziskava kraja za dodelavo

[← Opis proge](isalo.md) · proga `isalo` · dodelava do ravni Pikes Peaka (Matejeve odločitve O-28-6, O-28-7, O-28-17; merilo `docs/dodelava-prog.md`)

## Lega
- Cesta RN7 na jugu Madagaskarja (regija Ihorombe), jugozahodno od vasi Ranohira, ob zahodnem in južnem vznožju masiva Isalo. Dirka teče od severovzhoda proti jugozahodu (OSM, `tools/isalo/config.json`, okvir −22,65…−22,605 J, 45,315…45,375 V).
- Višina ceste 819–852 m (Copernicus DEM GLO-30, `def.alt`). Masiv se dviga **severno in severozahodno**: do ~1010 m v 2 km od ceste, do ~1120 m v 4 km proti severu, na zahodu 1050–1120 m v 6–10 km. Proti jugu in jugovzhodu je ravnina 830–890 m (analiza `tools/isalo/far.png`, ta seja).

## Podnebje
- Vroče in suho, dve dobi: hladnejša suha (maj–oktober) in toplejša deževna (november–april); padavin ~850 mm na leto, januarja ~200 mm (javni opisi parka). V igri ostane suha doba (zlata trava), kot jo ima `look`.

## Kamnina in tla
- Peščenjak iz triasa do zgodnje jure (skupina Isalo, rečni nanosi pletenih rek, ~200 milijonov let), grob, plastovit; erozija je izdolbla kanjone, kupole, stolpe in ravne vrhove (»ruiniformni« relief). Barve: okra, rožnata, rdeča, s sivo in temnejšo skorjo na izpostavljenih stenah.
- Tla na ravnini: rdeča peščena prst s travo; ob cesti rdeč prah.

## Rastje (ESA WorldCover 2021 v 500 m od ceste)
- **Trava 89 %**, grmičevje 9 %, drevesa ~1 %, golo 0,1 %. Krošnje (Meta / WRI) redko nad 6 m, največ 12 m.
- Travna savana, ki jo vsako suho dobo požgejo za pašo (javni viri o požigih na RN7 med Andringitro in Isalom): ob cesti so **požgane lise** (temno siva trava) in sveže zeleni poganjki na pogoriščih.
- Pahljačasta palma *Bismarckia nobilis* posamič na ravnini in v zavetnih legah; tapija (*Uapaca bojeri*) v svetlem gozdu na masivu; na skalah *Pachypodium rosulatum* (»slonja noga«, debelo deblo, rumeni cvetovi) in aloje.

## Živali
- Govedo zebu se pase na planotah ob RN7 (javni foto arhivi RN7). Zvoncev na zebujih ti viri ne kažejo in ne omenjajo (preverjeno 9. 12.), zato se v zvoku okolja čreda oglaša le z mukanjem. Kata (obročkasti lemur) živi v kanjonih masiva, ne ob cesti, zato ga ob progi ni. Čaplje (`egret`) že so.

## Gradnja ob cesti
- OSM nima stavb v 60 m od ceste na dirkalnem delu (`tools/isalo/isalo.json`: `bld` 0); ena stranska kolovozna pot (#1078, #862). Nove gradnje ne dodajam.

## Zanimivosti do 60 m (samo zemljepisna in opisna imena)
- Kraljica Isala (skala, OSM `natural=rock`), že model.
- Skalni stolpi in kupole peščenjaka ob vznožju (opisno).
- Pogorišča in pašniki zebujev (opisno).
- Osamljene palme na ravnini (opisno).

## Kaj odprti PR že spreminjajo (tega ne spreminjam)
- #1078 (partyslo, obcestje): stranska pot, robne črte, `tools/isalo/build.py`.
- #862 (zbirna Realizem): stranske ceste, robovi, nasip, količki, `colFn`.
- Tla ob cesti za kamero za avtom: `World.ext.goreRob` (`js/world-chase-bt14.js`).

## Viri
- © OpenStreetMap contributors (ODbL 1.0); Copernicus DEM GLO-30; ESA WorldCover 2021 (CC BY 4.0); Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0) — že v `README.md`, »Zasluge«.
- Javni opisi parka (geologija, podnebje, rastje): https://wildmadagascar.org/conservation/parks/Isalo.html, https://national-parks.org/madagascar/isalo-national-park/, https://beta.grida.no/?p=2875 (UNEP GRID-Arendal), https://en.wikivoyage.org/wiki/Isalo_National_Park.
- Požigi in paša na RN7: https://photos.wildmadagascar.org/topics/rn7-andringitra%20to%20isalo1.shtml; o požiganju pašnikov: https://serval.unil.ch/resource/serval:BIB_1749FB1B97D9.P001/REF.

## Dopolnitev 7. 12. 2026 (OSM API `map`, višinski model proge)

- **Do 60 m od dirkalnega dela** (en OSM odsek RN7, 121726804): kolovoz levo pri s ≈ 700 m (543187071, proti JV); meja narodnega parka (relacija 1155249) desno, najbližje pri s ≈ 1711 m (18 m), med ~1500 in ~1900 m do 45 m; skala Kraljica Isala (726552822, `natural=rock`) pri s ≈ 1894 m, 30 m levo. Stavb, kilometrskih kamnov in prepustov ni; vodotok cesto ne prečka (najbližji most 1,9 km SV pred začetkom poti, proti Ranohiri).
- **Ponovno preverjeno 21. 12. 2026 (OSM API `map`):** RN7 (121726804) ima samo `highway=primary`, `ref`, `surface=asphalt`, brez širine, pasov in ograj; 543187071 je `highway=track` brez podlage, zato zemljat videz (barva in kolesnici sta približek). Najbližje stavbe (12) so 154–198 m levo od ceste, zunaj 60 m, in jih ne rišemo. Novih zanimivosti do 60 m ni.
- **Daljava (višine iz `js/data/isalo.js`, od sredine dirke):** glavna peščenjaška fronta SSZ, vrh 1013 m ~1 km (9° nad obzorjem); 1118 m 4,7 km SSV; greben 950–995 m 2–2,5 km V (za startom); 911–953 m ~3,5 km Z (za ciljem); na JV le nizke vzpetine, ravnina pade na 740–780 m. OSM ima pečine in golo skalo le v majhni skupini 2,2–2,8 km JZ.
- **Raba tal do 500 m (ESA WorldCover):** levo 85,5 % trave, 10,9 % grmičevja, 3,1 % drevja; desno 80,7 % trave, 18,8 % grmičevja.
- Vira: © OpenStreetMap contributors (ODbL 1.0), ESA WorldCover (CC BY 4.0); oba že v `README.md`, »Zasluge«.

## Dopolnitev 8. 12. 2026 (imena do 15, oblaki)

- Do 60 m ima OSM le tri stvari (kolovoz, meja parka, Kraljica Isala); vse so zdaj imena: **Kolovoz** pri 700 m (543187071, levo).
- Črta OSM: do ~840 m ravno, levi lok 840–1520 m, desni lok mimo skale 1560–2200 m. Zato je **Pod skalami** zdaj pri 860 m (začetek levega loka), novo **Zadnji zavoji** pri 2060 m.
- **Griči na zahodu** pri 2420 m: Copernicus DEM, 911–953 m ~3,5 km zahodno, pred ciljem desno spredaj.
- `cloudTh` 0,15: suha doba, malo oblakov, sence svetlejše od privzetih 0,2 (»Podnebje« zgoraj).
- Številk ovinkov (`turnNos`) RN7 nima; snega ni (južni Madagaskar), zato ostane le različica za dež.

## Dan dirke (9. 12. 2026, UKAZ 15.55, `js/world-isalo-dan.js`)

- Fotografije ali posnetka dirke ali zapore na RN7 pri Isalu in Ranohiri nismo našli; madagaskarski reliji vozijo v višavju in pri Mahajangi, tek v Ranohiri teče po parku, ne po cesti.
- Po poročilih z madagaskarskih reli (lexpress.mg, 2026): na startu, cilju in mestnih hitrostnih preizkušnjah najeti šotori, odri in kovinske ograje; za zaporo je potrebno dovoljenje; gledalci se zgrinjajo na cesto (preizkušnja 2016 prekinjena, nesreča z motorjem pri Mahitsyju).
- Negotovo (ni slike): na odprti cesti rdeče-bel trak na lesenih kolih, žandarji v modrosivem, redarji v odsevnih jopičih, stožci na zaporah, beli pick-upi in belo reševalno vozilo z rdečim pasom; gledalci v majhnih gručah (planota je skoraj prazna), dežniki, stojnice z mizo, motorji za gnečo.
- Možnosti A (po virih), B (bolj urejeno; izbrana 9. 12. 2026, privzeto), C (skromno): kartica `isalo-dan-dirke` na strani Odločitve; slike v `docs/slike/isalo-dan-dirke/`. Brez licenčnih slik (»Zasluge« ni treba dopolniti).
