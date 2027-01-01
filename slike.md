# Garaža: nov zaslon v ozadju (P2d), izveden predlog A

Koda: veja `garaza/zaslon-P2d-0101`, `76d116b3`. Zaslon je 25 cm višje kot prej (spodnji rob 1,0 m namesto 0,75 m), da ga visoka vozila manj zakrijejo; velikost in manjši napisi so ostali. Na vsaki sliki: levo prej, desno potem, isto mesto kamere (obrnjena proti steni z zaslonom).

- `par-racunalnik-burja.png`: računalnik, pogon na vsa štiri; cesta, makadam, drift.
- `par-racunalnik-medved.png`: računalnik, visoko vozilo; makadam. Nad streho so vidni napisi, zakrita sta spodnja polovica podvozja in konec besede »ŠTIRI«.
- `par-racunalnik-vihar-en.png`: računalnik, angleško, zadnji pogon; cesta, drift.
- `par-telefon-lezece-burja.png`, `par-telefon-lezece-medved.png`, `par-telefon-lezece-vihar-en.png`: ista vozila na ležečem telefonu.
- `par-telefon-pokonci-burja.png`: pokončni telefon.

Okvir »Najprej kupi ali najemi avto« zgoraj levo je na slikah prej in potem skrit: z novimi gumbi (P2, predlog A) ga ne bo več, njihova veja pa še ni objavljena. Dokler je okvir v igri, lahko prekriva del zaslona.

Omejitev: višje ne gre, ker bi bila na širokem zaslonu (1920×1080) prva vrstica že odrezana. Zato MEDVED pri pogledu naravnost še zakrije del podvozja in konec besede »ŠTIRI«, na širokem zaslonu približno polovico vsebine; velikani (GOLJAT, MAMUT) večino. Z zasukom pogleda se vidi vse. Na računalniku z nizkim ali širokim oknom del podvozja prekriva tudi začasna vrstica MOCKUP (zapre se s ×).

# Prejšnji korak: 3 predlogi

- `pregled-A.png`: temen zaslon, avto velik na sredini, pogon levo, primernost desno.
- `pregled-B.png`: tehnični načrt, avto levo, velik napis pogona in okvirji primernosti desno.
- `pregled-C.png`: svetel in višji zaslon, pogon čez vso širino, največje črke (na telefonu najbolj berljiv).

Vse slike so iz igre (osnutek kode), s sedanjimi gumbi: novi gumbi iz P2 še niso objavljeni. Kamera je obrnjena proti steni z zaslonom; v začetnem pogledu garaže je ta stena za kamero.

## Merilo za primernost (iz podatkov igre)

- **Pogon**: podatek vozila o pogonu (motor spredaj, v sredini ali zadaj z gnano zadnjo osjo = zadnji pogon).
- **CESTA**: vozilo nima terenskih gum (oprijem na mehki podlagi pod 1,15-kratnikom običajnega).
- **MAKADAM**: gume imajo na mehki podlagi več oprijema od običajnih ali pa je vozilo v skupini reli.
- **DRIFT**: ocena drifta v igri vsaj 8 od 10 in zadnji pogon; pri pogonu na vsa štiri še nastavitev za drift ali izrazit prenos moči nazaj. Sprednji pogon nikoli.

| Pogon | Primeren za | Število | Vozila |
|---|---|---|---|
| pogon na vsa štiri | cesta | 4 | STRELA EV, ŠKORPIJON H, MODRAS V10, OSA R |
| pogon na vsa štiri | cesta, drift | 2 | RIS G, VIDRA E |
| pogon na vsa štiri | cesta, makadam | 6 | LEV R, ZMAJ 85, GAMS RH, ZLATICA 90, MRMOT 02, SKOBEC 98 |
| pogon na vsa štiri | cesta, makadam, drift | 2 | BURJA R7, MROŽ E |
| pogon na vsa štiri | makadam | 8 | SAMUM 4x4, MEDVED 4x4, KAMEN PUŠČAVA, GOLJAT, ZRCALNI VLAK, MAMUT, NOSOROG MT, SLON MT |
| pogon na vsa štiri | makadam, drift | 3 | TUR 6x6, VRAN 01, LOS 4x4 |
| sprednji pogon | cesta | 19 | KOLIBRI, RAKETA 16V, JEŽEK E, KOZOROG TC, LEV S, LEV KABRIO, KUNA S, MESTNI, OBLI, KOMPAKT X, ENOPROSTOREC, KARAVAN, MALI X, OSTRI, KUPE X, TERENEC, OKROGLI, ELEKTRICNI, LIMUZINA |
| zadnji pogon | cesta | 16 | FORMULA ORKAN, TAIFUN LM, PERUN V12, BIZON 70, SUPERKOMBI, OREL GT3, HUDOURNIK 26, SRŠEN 3, MIŠKA, PANTER 6, MRAVLJA, JELEN GT, LISICA, TIGER GT, TORNADO V8, KONDOR GT |
| zadnji pogon | cesta, drift | 13 | KAZE RS, VIHAR V8, SOKOL R, JASTREB 6, GAD 7L, BLISK 30, TITAN, PREDSEDNIK, ŠAKAL D, MERJASEC V8, TITAN CISTERNA, SOVA 55, STRELICA 61 |
| zadnji pogon | makadam, drift | 3 | PEŠČENJAK, SKAKAČ 1600, GOZDAR |
