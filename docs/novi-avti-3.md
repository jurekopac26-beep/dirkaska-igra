# Novi avti 3: JAZBEC R, VOLK RS, KONDOR GT

Trije novi avti, vsak v svoji seji in svojem PR na `main`; videz in slike je uporabnik potrdil na veji `ccr-4a43bd4f-w19v3u` (orodje za slike `tools/novi-avti-3/slike.mjs` je prišlo z JAZBEC R in VOLK RS, ki sta na koncu v enem PR, #1293; #1278 je zaprt). Pravila kot pri `docs/novi-avti-2.md`: izmišljena imena, brez znamk, svoja datoteka `js/cars/<id>.js`, meritve v ovojnici kategorije (`tests/fleet.test.js`, ENVELOPE), barva ni temna.

Skupni seznami (`index.html`, `garaza.html`, `ROSTER` v `tests/fleet.test.js`, `js/lang.js`, `docs/igra.md`, `README.md`, `tests/README.md`, `docs/vrsta.md`, ta datoteka) so ob drugem in tretjem združevanju v konfliktu: obdrži vrstice vseh treh in števce (število vozil) preštej znova.

## KONDOR GT (`js/cars/kondor.js`)

| Kategorija | Pogon | Zvok | Mere (d × š × v, medosje) | Moč / masa | 0–100 / končna / bočno / zaviranje 100–0 | Drift Jezero / Spa / Bathurst |
|---|---|---|---|---|---|---|
| super (`ord` 4) | FR, V12 spredaj | `v12` | 4,78 × 1,98 × 1,30 m, 2,85 m | 530 kW / 1720 kg (308 W/kg, zato `spinK` 0,3) | 3,38 s / 274 km/h / 2,43 g / 24,0 m | 1830 / 318 / 724 |

Dolg turni avto: dolg pokrov z dvema vrstama rež, kabina daleč zadaj, fastback s kratkim repom, štirje izpuhi. Značaj FR z motorjem spredaj (kot JELEN GT): stabilen in hiter v dolgih ovinkih (bočno 2,43 g, končna 274 km/h), rep stopi ven s plinom (`csp.pwr` 0,12, `tv` 1,15); drift nad mediano voznega parka (1175 / 140 / 445), pod avti za drift (MERJASEC V8 2208 / 502 / 840). Meritev: `node tools/novi-avti-2/drift.js --mer kondor`; cilji `expect` okoli izmerjenih vrednosti.

Barva: slike na veji `ccr-4a43bd4f-w19v3u` so iz 3. 12. 2026 (KONDOR GT oranžen, `PLAYER_COLORS` 6, privzeto v `tools/novi-avti-3/slike.mjs`). Ta zapis je nadomestila odločitev 4. 12. ob 10.31 (`barve-kondor-jazbec-volk`, možnost 1, #1500): KONDOR GT je rubinasto rdeč, v definiciji `paint: 0xc8281e` (`js/cars/kondor.js`; `js/core.js` preveri, da barva ni črna ali temna: najsvetlejši kanal ≥ 0x80). Barvi JAZBEC R in VOLK RS: spodaj. V igri barvo izbere igralec.

Id-ja `jazbecr` in `volkrs` (ne `jazbec` in `volk`): `jazbec` in `volk` sta že prometni vozili (`js/promet/jazbec.js`, `js/promet/volk.js`), id avta in prometnega vozila pa se ne smeta ujemati (`js/core.js`, `prometBad`; `tests/promet.test.js`). Imeni v igri ostaneta JAZBEC R in VOLK RS.

## JAZBEC R (`js/cars/jazbecr.js`)

Lahek športni kupe s pogonom zadaj (FR), kategorija `sportni` (`ord` 12): dolg pokrov, kabina daleč zadaj, črn pas čez pokrov, streho in pokrov prtljažnika, račji rep, po dve okrogli luči na vsaki strani spredaj in zadaj, šest kraka platišča. Mere 4,05 × 1,78 × 1,26 m, medosje 2,35 m.

| Moč / masa | 0–100 / končna / bočno / zaviranje 100–0 | `expect` | Drift Jezero / Spa / Bathurst | Cena |
|---|---|---|---|---|
| 210 kW / 1120 kg (188 W/kg) | 3,60 s / 227 km/h / 2,35 g / 24,0 m | t100 3,31–3,89, vmax 220–234, latG 2,30–2,40, d100 22,8–25,2 | 1939 / 326 / 612 | 48.000 |

Fizika je znotraj ovojnice športnih (`tests/fleet.test.js`, ENVELOPE) in značilna za FR (živahen rep ob odvzemu plina in s plinom: `csp.liftP` 0,16, `pwr` 0,14, `tv` 1,25; drift na Jezeru nad SOKOL R 1374 in LISICA 924). V meniju je drugi najcenejši športni avto (za LISICA).

Barva (odločitev uporabnika 4. 12. 2026 ob 10.31, `barve-kondor-jazbec-volk`, možnost 1; nadomesti rdečo iz 3. 12.): oranžna, `paint: 0xff7a1a` v `js/cars/jazbecr.js` (`PLAYER_COLORS` 6, privzeto na slikah v `tools/novi-avti-3/slike.mjs`).

## VOLK RS (`js/cars/volkrs.js`)

| Kategorija | Pogon | Zvok | Moč / masa | 0–100 / končna / bočno / zaviranje 100–0 | Drift Jezero / Spa / Bathurst |
|---|---|---|---|---|---|
| sportni (`ord` 13) | AWD | `i6`, turbo | 360 kW / 1590 kg (226 W/kg) | 2,87 s / 230 km/h / 2,33 g / 23,9 m | 1598 / 220 / 595 |

Štirivratna športna limuzina s turbo šestvaljnikom: visoko krilo na dveh nosilcih, zajemalka na pokrovu, široki blatniki, bronasta platišča; 4,78 × 1,92 × 1,42 m, medosje 2,85 m. Značaj: plast AWD hitrih avtov 4x4 (OSA R, RIS G) v večji limuzini, zanesljiv iz vsakega ovinka (`csp.out` 1,15, `tv` 1,1), ob zavijanju malo težak (`arc.amax` 1,78, da je bočni oprijem 2,33 g pod RIS G in VORTEX); ni avto za drift (manj točk kot RIS G in MERJASEC V8, nad mediano voznega parka). Cena 78.000 kovančkov.

Barva (ista odločitev 4. 12. 2026 ob 10.31, možnost 1): svetlo modra, `paint: 0x2f7fe0` v `js/cars/volkrs.js`.

Polje `paint` `js/core.js` le preveri (ni črno ali temno: najsvetlejši kanal ≥ 0x80); v igri barvo izbere igralec (privzete barve novih avtov je prinašal nezdruženi #1500). Tekmeci: obe vozili imata svoje polje (`field: ['jazbecr']`, `['volkrs']`), kot drugi športni; cena v karieri je `price`. Možen stik s #1756 (upokojitve KAZE RS, VORTEX 4WD, OSA R): trak Športnih v `tests/browser/cars-ui.test.mjs` je po `main` brez #1756; kdor združi drugega, ga uskladi.
