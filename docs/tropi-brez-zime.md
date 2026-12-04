# Tropi brez zime (Dež in sneg, odločitev V3)

Odločitev V3 »tropi« (#1343): kjer snega v resnici ni, zime ni v meniju; namesto nje dobi vsaka država svoje ekstremno vreme.

## Mehanizem

- **`noWinter: true`** v opredelitvi proge (`js/tracks/<id>.js`): meni pri tej progi ne pokaže ikone Sneg in letnega časa Zima (`js/menu.js`: `nwT`, `wxList`).
- Zima, izbrana na drugi progi: ob nalaganju proge z zastavico igra letni čas prestavi na poletje in zimo vrne pri naslednji progi brez zastavice (`js/game.js`: `seasonGuard`, okoli vsakega nalaganja proge: pred njim in še enkrat pred dirko; `ensureTrack` sam je nespremenjen, da se veja ne tepe s »Privzeto zimo na severu«, #1343); izziv iz zime se odpelje poleti. Vreme (dež, nevihta) ostane, kot je izbrano.
- **Na mestu Snega siva ikona** za ekstremno vreme države (burja, vihar …) na vsaki progi z zastavico (odločitev `tropi-brez-zime`, možnost 2, 4. 12. 2026). Izbrati se je ne da; vremena za njo še ni. Ime iz **`extreme: { name }`** v opredelitvi proge, sicer splošno »Extreme«.
- Fizika vožnje in svetovi prog so nespremenjeni. Svetovna lastnost `noSnow` (Chapman's Peak: zima je zelena in deževna) ostane.

## Katere proge

Zastavico dobi samo proga, za katero je odsotnost snega potrjena z javnim virom podnebnih podatkov (vir z licenco v `README.md`, »Zasluge«; raziskava po državah: `docs/vreme-ekstremno/`, veja `vreme/ekstremno-raziskava`, #1370). 3. 12. 2026 je nima še nobena: čaka na združitev raziskave (videz v meniju je odločen: možnost 2, 4. 12.).

Kandidatke po oceni iz popisa (`docs/dez-sneg.md`, stolpec »Sneg v resnici«, vrednost »ne«; ocena, ne vir): Chapman's Peak (zdaj `noSnow`), Santo Antão, Ngorongoro, Ella, Porto Moniz, Sepang, Lombok, Buriram, Sakhir, Lusail, Termas de Río Hondo, Luanda, Ujarrás, Mombasa, Isalo, Portobelo, El Jem, Batangas, Quezaltepeque, Aguascalientes, Kanaba, Tapini, Canaries, Savusavu, Koror, Vaoala, Chamarel.

Ob dodajanju zastavice: zimski rekordi in medalje te proge niso več dosegljivi (odločitev pred prvo zastavico).

## Testi

`tests/browser/menu.test.mjs`: meni proge z zastavico (brez Snega in Zime, siva ikona `extreme` na mestu Snega) in varovalo v dirki (zima → poletje na označeni progi, zima nazaj na naslednji); zastavica je nastavljena med testom.
