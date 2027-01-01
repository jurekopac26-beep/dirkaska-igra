# Zaprti PR z novejšimi commiti (8. 12. 2026, croatiadata)

Naloga s seznama #1621: sedem zaprtih PR dodelav, katerih veje imajo commite, ki niso na `main`. Za vsako vejo `git log origin/main..origin/<veja>`, nato primerjava z odprtimi PR iste proge (pravilo »ena proga, en račun«, tabla #382, 8. 12.).

| Proga | Zaprt PR, veja | Commiti, ki niso na `main` | Kje so zdaj | Odločitev |
|---|---|---|---|---|
| Bathurst, Avstralija | #1213, `dodelava/bathurst` | 39e8891 steza na vrhu (OSM), napovedovalec, raziskava; 6455072 golden; de57119 pravni popravek; a9692d0 zavetja redarjev, razgledna ploščad | nikjer; #1570 (komentator, biketraveler) je zaprt od 8. 12. ob 19.36 (»čiščenje osnutkov«); odprt je #1511 (tla, kraji iz OSM, komentator; `v-delu:partyslo`, osnutek), ki ima komentatorja (`comm` v `js/tracks/bathurst.js`), nima pa steze na vrhu ne zavetij redarjev; Račun v `dodelava-prog.md`: biketraveler | počaka (Matej 12.20); prenos iz #1213 naredi seja #1511 (uporabnik 12.41), ne #1642; manjka steza na vrhu (`js/world-bathurst-steza.js`) in zavetja redarjev |
| Buriram, Tajska | #1239, `dodelava/buriram` | vsi | ista veja je odprt #1630 (croatiadata) | nič za prenos |
| Hiva, Uzbekistan | #1209, `dodelava/hiva` | b0dca14, 9a44605, 6b27254 | vsi trije v #1598 (`v-delu:partyslo`) | nič za prenos |
| Quezaltepeque, Salvador | #1206, `dodelava/quezaltepeque` | 481fbf5, dc8979c, 574767f, c2d374c, a21a990 | vsi v #1634 (`v-delu:partyslo`) | nič za prenos |
| Sakhir, Bahrajn | #1198, `dodelava/sakhir` | 2721a22 komentator, raziskava; 6f1c963 pravni popravek; 8cdc846 raziskava po OSM; 2f1c688 kartica | ne; #1579 (komentator) in #1439 (optimizacija) sta zaprta od 8. 12. ob 19.36 oziroma 19.37 (»čiščenje osnutkov«); odprt je #1669 (`dodelava/sakhir-2`, `v-delu:biketraveler`, osnutek), ki ima raziskavo kraja v `docs/proge/sakhir.md` in komentatorja (`comm`, `comm.introOne`), commitov 2721a22–2f1c688 pa ne vsebuje | ne prenesem (uporabnik 12.41, »sakhir-prenos = 1«): #1669 ima svojo raziskavo in komentatorja, #1198 ostane zaprt |
| Santo Antão, Zelenortski otoki | #1244, `dodelava/santoantao` | vsi | ista veja je odprt #1637 (croatiadata), zadnji commit #1244 (4dc0133) je v njem | nič ne manjka; ločena optimizacija #1472 je zaprta od 8. 12. ob 19.37 (»čiščenje osnutkov«) |
| Tatev, Armenija | #1262, `dodelava/tatev` | 4 commiti Tateva + d9bdb8d `en.escTo »To Tatev«` (O-2-19) + spoji zbirne veje | 4 commiti v #1371 (partyslo, isti naslovi) | preneseno v #1642 (Matej 12.20): `en.escTo: 'To Tatev'` (d9bdb8d); v #1371 je ostalo isto |

Zamrznjenih prog ni med njimi; kode na tej veji ni.
