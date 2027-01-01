# Velika vozila (#685) in sličice v garaži

Vsi gumbi skupaj, prej in potem: `vsi-gumbi-prej-potem.jpg` (LASTOVKA tam še s puščico čez avtobus, novejša spodaj)

Sličice (prej: `zbirna/krog16`):
- SLON: `gumb-slonmt-prej.jpg` / `gumb-slonmt-potem.jpg`, streha prej odrezana, zdaj cela
- NOSOROG: `gumb-nosorogmt-prej.jpg` / `gumb-nosorogmt-potem.jpg`, streha prej odrezana, zdaj cela
- MAMUT: `gumb-mamut-prej.jpg` / `gumb-mamut-potem.jpg`, streha prej odrezana, zdaj cela
- GOLJAT: `gumb-goljat-prej.jpg` / `gumb-goljat-potem.jpg`, streha prej odrezana, zdaj cela
- TITAN: `gumb-titan-prej.jpg` / `gumb-titan-potem.jpg`, streha prej odrezana, zdaj cela
- KAMEN PUŠČAVA: `gumb-kamen-prej.jpg` / `gumb-kamen-potem.jpg`, streha prej odrezana, zdaj cela
- TITAN CISTERNA: `gumb-cisterna-prej.jpg` / `gumb-cisterna-potem.jpg`, streha prej odrezana, zdaj cela
- ZRCALNI VLAK: `gumb-zrcalni-prej.jpg` / `gumb-zrcalni-potem.jpg`, streha prej odrezana, zdaj cela

Sličice novih vozil (prej: nova vozila brez popravka sličic):
- TITAN AVTOVOZ: `gumb-avtovoz-prej.jpg` / `gumb-avtovoz-potem.jpg`, zdaj celo vozilo
- KRILO VETRNICE: `gumb-vetrnica-prej.jpg` / `gumb-vetrnica-potem.jpg`, zdaj celo vozilo
- HRAST: `gumb-hrast-prej.jpg` / `gumb-hrast-potem.jpg`, zdaj celo vozilo
- LASTOVKA: `gumb-lastovka-prej.jpg` / `gumb-lastovka-potem.jpg`, zdaj celo vozilo; oba gumba in ozek telefon: `lastovka-gumba-prej-potem.jpg`, puščica in napis prosta
- GASILEC: `gumb-gasilec-prej.jpg` / `gumb-gasilec-potem.jpg`, zdaj celo vozilo

Nova vozila v dirki na Jezeru, kamera za avtom (slike »prej« ni, vozil še ni bilo):
- TITAN AVTOVOZ: `dirka-avtovoz-start.jpg` (start) / `dirka-avtovoz-voznja.jpg` (po 14 s)
- KRILO VETRNICE: `dirka-vetrnica-start.jpg` (start) / `dirka-vetrnica-voznja.jpg` (po 14 s)
- HRAST: `dirka-hrast-start.jpg` (start) / `dirka-hrast-voznja.jpg` (po 14 s)
- LASTOVKA: `dirka-lastovka-start.jpg` (start) / `dirka-lastovka-voznja.jpg` (po 14 s)
- GASILEC: `dirka-gasilec-start.jpg` (start) / `dirka-gasilec-voznja.jpg` (po 14 s)

Garaža po združitvi z novo postavitvijo gumbov (P2) in zaslonom (P2d): `garaza-zdruzena.jpg` (pet novih vozil in TITAN, pri HRASTU in GASILCU še izbira dela)
Motor pod pokrovom HRASTA (samodejen, odprto in zaprto): `hrast-motor.jpg`. TITAN AVTOVOZ, KRILO VETRNICE, LASTOVKA in GASILEC odprtine za motor nimajo.

Okno »Izberi avte« v karieri: sličice petih novih vozil `kariera-izbira-vozil.jpg` (`prej` ni slike, izpisano je bilo samo ime)

Dvojna zadnja kolesa tekmecev (LASTOVKA, GASILEC; zgoraj prej, spodaj potem): `kolesa-dvojna-prej-potem.jpg`. V dirki 204 trikotniki prej, 156 potem (meja 160). Razlika je samo na notranji strani kolesa, pod vozilom; barva pasu je zmes gume tistega tekmeca.

## Predaja za P28 (trki v šoli)

`tests/sola-telesa-svet.test.js` je na `avti/velika-vozila-685-0101` rdeč (1 od 23), test je nespremenjen. Napaka je stara: isti strel da 0,488 m tudi na `zbirna/krog16` (dcbe58f71), meja je 0,413 m. Nova vozila na parkirišču samo zamaknejo vrstni red strelov, zato ga test zdaj izbere.

Mesto: parkirani avto v mestu na x 520,57, z 182,90 (polovici 1,98 in 0,89 m). Strel s točke x 516,07, z 182,87, smer 6,29 rad, 100 m/s, v sredino avta. Pri 10, 30 in 60 m/s je globina 0. Na koncu strela avto ne ostane v telesu.

Ponovitev v korenu repozitorija (ne spremeni nobene datoteke):

```sh
node -e '
const fs = require("fs"), f = "tests/sola-telesa-svet.test.js", k = "  const beside = ALL.filter(";
const s = fs.readFileSync(f, "utf8").replace(k, () => "  { const b = ALL.find(q => Math.hypot(q.x - 520.57, q.z - 182.90) < 0.02), R = shot(at(b, [b.x, b.z], b.a + Math.PI, 100, 0, 0)); console.log(\"v telesu\", R.pen.toFixed(3), \"m, meja\", (TOL + SLIP * 100 * DT).toFixed(3)); process.exit(0); }\n" + k);
module.paths.unshift(process.cwd() + "/tests"); const M = new module.constructor(process.cwd() + "/" + f); M.filename = process.cwd() + "/" + f; M.paths = module.paths; M._compile(s, M.filename);'
```
