# Pari slik za odločitev: Atitlán (megla) in Musandam (obrežje)

B805. Osnova `zbirna/788-popravki-2412` @ b76a9201c. Tu so samo slike; koda igre ni spremenjena. Vse slike so za avtom, 1280 × 720, podnevi. Ime: `<proga>-<meter>m-<možnost>.webp`.

## 1. Atitlán, 200–900 m

Slike pri 300, 500 in 700 m (`zdaj`, `a`, `b`), v dežju pri 500 in 700 m (`dez-zdaj`, `dez-a`, `dez-b`).

| | Poskusni diff | Kaj se vidi | Klici risanja povpr. / največ | Oglišča največ |
|---|---|---|---|---|
| zdaj | – | bližnje pobočje bledo sivo, daljno za njim temno zeleno | 210 / 248 | 378 tisoč |
| **A** redkejša megla blizu | `js/tracks/atitlan.js:28` `fogK: 2.5` → `4.2` | bližnje pobočje in gozd zelena, pri 500 m ostane blag bled pas | 216 / 248 | **402 tisoč** |
| B več meglice v daljavi | `js/world-kratke.js:394` `farHz: [0.1, 0.42]` → `[0.55, 0.35]` | prehod mehkejši, a še viden; daljava zbledi | 210 / 248 | 378 tisoč |

**Priporočilo: A.** Vodniki za jezero opisujejo najbolj čist razgled v sušnem času (november–april) in zjutraj ([1](https://www.tripbase.com/destinations/lake-atitlan-guatemala/when-to-visit/), [2](https://www.traveldojo.com/lake-atitlan)); izmerjene vidljivosti nisem našel.

- A preseže referenco oglišč proge (387 tisoč, `tests/golden/perf.json`), zato test porabe zdaj pade in bi bilo treba referenco posodobiti. Do skupne meje 900 tisoč je daleč. Tudi `fogK: 3.4` jo preseže (399 tisoč).
- **V dežju A ne zadošča**: bledo pobočje pred temnim ostane pri vseh treh. B ga v dežju bolje omili, ne odpravi.

## 2. Musandam, okoli 720 m

Slike pri 680, 700 in 720 m ter na drugih mestih ob vodi pri 300 in 600 m (`zdaj` = B, `a-5cm`, `a-10cm`); `musandam-680m-a-25cm` kaže, zakaj višje ne gre.

Poskusni diff, `js/world-musandam.js:201`: v `quad` štirikrat `seaY` → `seaY + 0.05` (ali `0.1`). Pri 25 cm je dvignjena gladina veljala tudi za izbiro in barvo vodnih celic (vrstice 194–201).

| Dvig | Kaj se vidi |
|---|---|
| 0 (zdaj, B) | zareza pri 720, tanek jezik tal pri 600; cesta suha |
| +5 cm | zareza pri 720 ostane, jezik pri 600 se samo premakne; pri 680–700 voda bliže cesti |
| +10 cm | zareza ostane, pri 680 voda zalije bankino do roba asfalta, pri 600 naprej nove zobate konice |
| +25 cm | voda čez desno polovico ceste pri 680 in 700 |

Klici risanja so enaki (129 / 154) zdaj, pri +5 in pri +10 cm; pri +25 cm niso merjeni.

**Priporočilo: B, pustimo.** Noben preizkušeni dvig zareze ne odpravi. Najnižji asfalt je le 12 cm nad gladino. Plima v Hasabu niha približno 1,2–1,8 m na dan ([napoved](https://tidesatlas.com/en/oman/musandam-governorate/khasab/)), zato višja gladina sama ni napačna, zalita bankina ob cesti pa ni utemeljena z virom.

## Druge proge

Vse vrednosti so v podatkih ene same proge (Atitlán ali Musandam), zato se po branju kode druge ne spremenijo; s slikami drugih prog to ni preverjeno.

## Ni preverjeno

Primerjava s prostimi fotografijami (Wikimedia Commons iz te seje ni dosegljiv), noč, videz med vožnjo, Musandam v dežju in zunaj 100–1000 m, povezani testi (pognana sta samo test porabe in `stamp.js --check`).
