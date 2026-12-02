# Tropi brez zime (Dež in sneg, odločitev V3)

Odločitev V3 »tropi« (#1343): kjer snega v resnici ni, zime ni v meniju; namesto nje dobi vsaka država svoje ekstremno vreme.

## Mehanizem

- **`noWinter: true`** v opredelitvi proge (`js/tracks/<id>.js`): meni pri tej progi ne pokaže ikone Sneg in letnega časa Zima (`js/menu.js`: `nwT`, `wxList`).
- Zima, izbrana na drugi progi: ob nalaganju proge z zastavico igra letni čas prestavi na poletje in zimo vrne pri naslednji progi brez zastavice (`js/game.js`: `seasonGuard`); izziv iz zime se odpelje poleti. Vreme (dež, nevihta) ostane, kot je izbrano.
- **`extreme: { name }`** v opredelitvi proge: prazno mesto za ekstremno vreme države (burja, vihar …). Meni pokaže ikono za Nevihto, izbrati se je ne da; vremena za njo še ni.
- Fizika vožnje in svetovi prog so nespremenjeni. Svetovna lastnost `noSnow` (Chapman's Peak: zima je zelena in deževna) ostane.

## Katere proge

Zastavico dobi samo proga, za katero je odsotnost snega potrjena z javnim virom podnebnih podatkov (vir z licenco v `README.md`, »Zasluge«; raziskava po državah na veji `vreme/ekstremno-raziskava`). 2. 12. 2026 je nima še nobena.

Kandidatke po oceni iz popisa (`docs/dez-sneg.md`, stolpec »Sneg v resnici«, vrednost »ne«; ocena, ne vir): Chapman's Peak (zdaj `noSnow`), Santo Antão, Ngorongoro, Ella, Porto Moniz, Sepang, Lombok, Buriram, Sakhir, Lusail, Termas de Río Hondo, Luanda, Ujarrás, Mombasa, Isalo, Portobelo, El Jem, Batangas, Quezaltepeque, Aguascalientes, Kanaba, Tapini, Canaries, Savusavu, Koror, Vaoala, Chamarel.

Ob dodajanju zastavice: zimski rekordi in medalje te proge niso več dosegljivi (odločitev pred prvo zastavico).
