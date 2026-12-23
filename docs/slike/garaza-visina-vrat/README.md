# Garaža: visoko krilo in vrata (B440)

Odločitev za uporabnika. Osnova: `zbirna/deli-novi-avti-2312` (`bd8a5e3`). Koda igre ni spremenjena; možnosti B in C sta bili za slike popravljeni samo v brskalniku.
Avto na slikah: `nosorogmt` s krilom 16, najvišji (vrh 3,87 m); običajni avto: `levs`. Slike 1–4 so v pokončnem okviru telefona (412 × 915), brez gumbov in s svojo kamero; slika 5 je običajni pogled z gumbi.

## Kaj se v resnici dotika

- **Vrata: da.** Odprtina je že zdaj visoka 3,90 m (`js/garage3d.js:418`), a zvita zavesa ostane spuščena do 3,47 m. Krilo gre pri vožnji skozi njo.
- **Luči: ne.** Stropne luči so na 4,44 m (vrstica 881), podolgovate na 4,30 m. Oznaka »3,46 m« (vrstica 3128) je okvir steklene komore za pranje: viden je samo med delom in stoji okrog avta, najbližje 0,95 m. Dviga luči zato ne predlagam.
- Višina po avtih: `nosorogmt` 3,47–3,87 m, `goljat` 3,41–3,76 m, `mamut` 3,40–3,75 m (odvisno od krila); `slonmt` 2,97 m, vedno prost.

## Možnosti

| | Kaj se vidi | Kaj bi se spremenilo |
|---|---|---|
| **A** kot zdaj | krilo gre skozi zaveso vrat | nič |
| **B** zavesa vrat do 3,90 m | krilo gre pod zaveso, prostora je ~3 cm; z običajnim avtom je skozi vrata videti malo več neba in dreves | samo `js/garage3d.js`, 4 vrstice: 718, 720, 746, 750 |
| **C** krilo v garaži nižje (3,42 m) | krilo gre pod zaveso, a je sploščeno na ~30 % višine | samo `js/garage3d.js`: nova funkcija ob `bodyCut` (~6488), klic v `swap` (6228–6330), račun poti (~6069–6130) |

Vrstice pri B:
- 718 zunanja obroba: `doorH - 0.03, doorH` → `doorH, doorH + 0.03`
- 720 spodnja letev zavese: 3,50–3,56 → 3,93–3,99
- 746 gumijasto tesnilo: 3,47–3,50 → 3,90–3,93
- 750 zadnje lamele: začetek 3,56 → 3,99

Pri B izgine tudi opozorilo v konzoli »is taller than the lamps and the doors' curtains« (preverjeno z `nosorogmt`).

C je izvedljiva brez spremembe fizike in videza na dirki. Slabosti: krilo je v garaži drugačno kot na dirki ali pa se ob vožnji skozi vrata splošči, česar pravo krilo ne počne; potrebna je kopija geometrije pri vsaki menjavi avta. Slika kaže stalno nižje krilo; gib ob vratih ni narejen. Nižje krilo v `js/deli.js` ne pride v poštev, ker bi se spremenilo tudi na dirki.

## Slike (vedno A, B, C)

1. `1-pod-lucjo.webp`: visoko krilo pod stropnimi lučmi
2. `2-steklena-komora.webp`: isti avto v stekleni komori
3. `3-v-vratih.webp`: krilo točno v vratih, med pravo vožnjo ven
4. `4-cela-garaza.webp`: cela garaža z običajnim avtom
5. `5-telefon-pokoncno.webp`: običajni pogled na pokončnem telefonu; razlike ni

## Priporočilo

**B, samo vrata.** Napaka izgine, spremenijo se štiri vrstice v eni datoteki, videz garaže ostane skoraj enak. Testi igre za B še niso bili pognani, ker koda ni spremenjena.
