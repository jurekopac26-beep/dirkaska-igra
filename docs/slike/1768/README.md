# Zavorni disk: tanek žareč obroč (PR #1768)

Vse tri različice so posnete v istem trenutku iste dirke (proga `spa`, 58,8 s, močno zaviranje v ovinek), z istim avtom, isto svetlobo in isto kamero za avtom.

1. **Zdaj (`main`)**: oranžen sij s svetlo rumenim jedrom ob sprednjem kolesu, brez obroča.
2. **Predlog iz PR**: svetlo rumen obroč na disku; oranžni sij je šibkejši. Obroč se riše samo do 40 m od kamere.
3. **Umirjena**: isti obroč, tanjši, oranžen in pol manj močan; pokaže se šele pri močnejšem zaviranju. Riše se do 65 m, torej tudi pri privzeti razdalji kamere.

| Slika | Kaj kaže |
|---|---|
| `1-disk-od-blizu.webp` | Sprednje kolo, dan in noč. Kamera stoji na mestu kamere za avtom (nastavitev »Blizu«), samo zorni kot je zožen; v igri disk ni tako velik. |
| `2-voznja-blizu.webp` | Pogled med vožnjo, nastavitev »Blizu« (kolo je 31 m od kamere), dan in noč. |
| `3-voznja-obicajno.webp` | Pogled med vožnjo, privzeta nastavitev »Srednje« (kolo je 41,5 m od kamere); spodaj isti pogled z zoženim zornim kotom. |

## Kaj se vidi

- Od blizu je obroč v 2 zelo svetel, skoraj neonski; v 3 je bliže razbeljeni kovini.
- **Pri privzeti razdalji v tem trenutku obroča iz PR ni**, ker je kolo dlje od meje 40 m. Ostane samo šibkejši oranžni sij.
- Med vožnjo je obroč v vseh različicah zelo majhen. Najbolj opazna razlika do `main` je šibkejši sij, ne obroč.

## Cena risanja

`spa`, 22 avtov, nizke podrobnosti, dan, 25 posnetkov med 10. in 22. sekundo (vsi avti zavirajo hkrati); v vseh različicah enaka dirka.

| Različica | Dodatni klici risanja | Največ dodatnih oglišč na sliko |
|---|---|---|
| 2 – predlog iz PR | 0 | 680 |
| 3 – umirjena | 0 | 1364 |

Najvišja izmerjena skupna vrednost je 290 klicev; `main` je imel v posnetkih do 530 tisoč oglišč. Opis PR navaja največ 340 dodatnih oglišč; tu jih je bilo več. Ponoči cena ni merjena.

## Koda

Slike in meritev so narejene na `main` z dodano spremembo iz PR. Različica 3 je na tej veji ločen commit v `js/render.js` nad vejo PR.
Lokalno so zeleni 4 povezani testi brez brskalnika; 15 povezanih brskalniških testov za različico 3 ni pognanih.
