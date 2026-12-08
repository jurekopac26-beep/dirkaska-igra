# Zaprti PR z novejšimi commiti (8. 12. 2026, croatiadata)

Naloga s seznama #1621: sedem zaprtih PR dodelav, katerih veje imajo commite, ki niso na `main`. Za vsako vejo `git log origin/main..origin/<veja>`, nato primerjava z odprtimi PR iste proge (pravilo »ena proga, en račun«, tabla #382, 8. 12.).

| Proga | Zaprt PR, veja | Commiti, ki niso na `main` | Kje so zdaj | Odločitev |
|---|---|---|---|---|
| Bathurst, Avstralija | #1213, `dodelava/bathurst` | 39e8891 steza na vrhu (OSM), napovedovalec, raziskava; 6455072 golden; de57119 pravni popravek; a9692d0 zavetja redarjev, razgledna ploščad | nikjer; progo imata #1570 (komentator, biketraveler) in #1511 (tla, partyslo), Račun v `dodelava-prog.md`: biketraveler | ne prenesem (tuja proga); manjka steza na vrhu (`js/world-bathurst-steza.js`) in zavetja redarjev |
| Buriram, Tajska | #1239, `dodelava/buriram` | vsi | ista veja je odprt #1630 (croatiadata) | nič za prenos |
| Hiva, Uzbekistan | #1209, `dodelava/hiva` | b0dca14, 9a44605, 6b27254 | vsi trije v #1598 (biketraveler) | nič za prenos |
| Quezaltepeque, Salvador | #1206, `dodelava/quezaltepeque` | 481fbf5, dc8979c, 574767f, c2d374c, a21a990 | vsi v #1634 (jure.kopac26) | nič za prenos |
| Sakhir, Bahrajn | #1198, `dodelava/sakhir` | 2721a22 komentator, raziskava; 6f1c963 pravni popravek; 8cdc846 raziskava po OSM; 2f1c688 kartica | ne; progo imata #1579 (komentator, biketraveler) in #1439 (optimizacija, partyslo) | ne prenesem (komentator se podvaja z #1579); raziskava kraja v `docs/proge/sakhir.md` manjka |
| Santo Antão, Zelenortski otoki | #1244, `dodelava/santoantao` | vsi | ista veja je odprt #1637 (croatiadata), zadnji commit #1244 (4dc0133) je v njem | nič ne manjka; ločeno ostane #1472 (optimizacija, partyslo) |
| Tatev, Armenija | #1262, `dodelava/tatev` | 4 commiti Tateva + d9bdb8d `en.escTo »To Tatev«` (O-2-19) + spoji zbirne veje | 4 commiti v #1371 (partyslo, isti naslovi) | ne prenesem (tuja proga); #1371 manjka samo `escTo: 'To Tatev'` v `en` |

Zamrznjenih prog ni med njimi; kode na tej veji ni.
