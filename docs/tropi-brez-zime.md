# Tropi brez zime (Dež in sneg, odločitev V3)

Odločitev V3 »tropi« (#1343): kjer snega v resnici ni, zime ni v meniju; namesto nje dobi vsaka država svoje ekstremno vreme.

## Mehanizem

- **`noWinter: true`** v opredelitvi proge (`js/tracks/<id>.js`): meni pri tej progi ne pokaže ikone Sneg in letnega časa Zima (`js/menu.js`: `nwT`, `wxList`).
- Zima, izbrana na drugi progi: ob nalaganju proge z zastavico igra letni čas prestavi na poletje in zimo vrne pri naslednji progi brez zastavice (`js/game.js`: `seasonGuard`, okoli vsakega nalaganja proge: pred njim in še enkrat pred dirko; `ensureTrack` sam je nespremenjen, da se veja ne tepe s »Privzeto zimo na severu«, #1343); izziv iz zime se odpelje poleti. Vreme (dež, nevihta) ostane, kot je izbrano.
- **`extreme: { name }`** v opredelitvi proge: prazno mesto za ekstremno vreme države (burja, vihar …). Meni pokaže ikono za Nevihto, izbrati se je ne da; vremena za njo še ni.
- Fizika vožnje in svetovi prog so nespremenjeni. Svetovna lastnost `noSnow` (Chapman's Peak: zima je zelena in deževna) ostane.

## Katere proge

Zastavico dobi samo proga, za katero je odsotnost snega potrjena z javnim virom podnebnih podatkov (vir z licenco v `README.md`, »Zasluge«; raziskava po državah: `docs/vreme-ekstremno/`, veja `vreme/ekstremno-raziskava`, #1370). Odločitev 4. 12. 2026: 30 prog je brez zime (`docs/vreme-ekstremno/pregled.md`).

**Imajo jo (21, od 29. 12. 2026)**: Sepang, Buriram, Lombok, Ella, Sakhir, Lusail, El Jem, Mombasa, Chapman's Peak, Luanda, Isalo, Chamarel, Ujarrás, Portobelo, Quezaltepeque, Aguascalientes, Canaries, Tapini, Savusavu, Koror, Vaoala.

**Čakajo (9, zima je še na voljo)**: številka z oznako »preveri« na izvirni strani ni potrjena, ker je stran v omrežju sej zaprta ali o snegu ne pove nič: Batangas (PAGASA), Livorno (LaMMA), Pembrey (Met Office), Sa Calobra (AEMET), Santo Antão (INMG), Porto Moniz (IPMA), Termas de Río Hondo (SMN), Kanaba, Ngorongoro.

**Zimo obdržijo** (sneg na cesti je redek, a resničen): Kildare, Bathurst, Rio do Rastro, Cusco, Ghoufi, Mã Pí Lèng.

Potrjene številke (Wikipedija v angleščini, podnebne tabele in članki krajev, CC BY-SA 4.0, prebrano 29. 12. 2026): najnižja izmerjena temperatura Badulla (Ella) 8,0 °C, Mombasa 13,6 °C, Luanda 11,0 °C, Ranohira (Isalo) 3,4 °C, Mavricij (Chamarel) 10 °C, Koror 21 °C, Apia (Vaoala) 14,9 °C; povprečna najnižja Mataram (Lombok) 19,4–23,0 °C, Savusavu 21,4–23,9 °C; na Papui Novi Gvineji (Tapini) sneži samo na najvišjih vrhovih.

## Zimski rekordi in posnetki

- Zimskega časa in medalje na progi z zastavico igra ne pokaže nikjer v meniju (`winRec`), novih ni mogoče doseči. Ob zagonu jih igra izbriše tudi iz shrambe (`Shramba.brezZime`, `js/shramba.js`): samo zimske dirke na čas teh prog z njihovimi duhovi; suhi in deževni zapisi, druge proge, denar, stopnje, dosežki, števci medalj in avti ostanejo. **Izbris je nepovraten**; stara kopija ali uvožen profil se počisti ob naslednjem zagonu, proga, ki zastavico dobi pozneje, ob prvem zagonu po tem.
- Star posnetek zimske dirke na taki progi se predvaja poleti (`rrpOpen`).
- Stara shranjena izbira »Zima« ostane shranjena za druge proge (`S.seaOwn`), na progi z zastavico velja poletje (`seaOf`, `seaHere`).

## Testi

`tests/browser/menu.test.mjs`: meni proge z zastavico (brez Snega in Zime, mesto `extreme`) in varovalo v dirki (zima → poletje na označeni progi, zima nazaj na naslednji); zastavica je nastavljena med testom; Sepang ima svojo (skrit zimski zapis, zima na stari strani nastavitev). `tests/brez-zime.test.js`: točen seznam prog z zastavico, čakajočih in tistih z zimo; zimske misije niso na nobeni od njih. `tests/brez-zime-izbris.test.js`: izbris (pred in po, stara in pokvarjena shramba, drugi zagon, kopija, lestvici).
