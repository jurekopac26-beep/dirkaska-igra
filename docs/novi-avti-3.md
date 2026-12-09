# Novi avti 3

Trije novi avti, vsak v svoji seji in svojem PR na `main`: VOLK RS (`js/cars/volk.js`), JAZBEC R in KONDOR GT. Videz in slike je uporabnik potrdil na veji `ccr-4a43bd4f-w19v3u` (orodje za slike `tools/novi-avti-3/slike.mjs` pride s PR za JAZBEC R). Postopek kot v `docs/novi-avti-2.md`; meritve z `node tools/novi-avti-2/drift.js --mer <id>`. Skupni seznami (`ROSTER`, script oznake, `js/lang.js`, števci testov, docs) so ob drugem in tretjem združevanju v sporu: obdrži vrstice vseh in števce kategorij preštej znova.

## VOLK RS

| id | Kategorija | Pogon | Zvok | Moč / masa | 0–100 / končna / bočno / zaviranje 100–0 | Drift Jezero / Spa / Bathurst |
|---|---|---|---|---|---|---|
| `volk` | sportni (`ord` 13) | AWD | `i6`, turbo | 360 kW / 1590 kg (226 W/kg) | 2,87 s / 230 km/h / 2,33 g / 23,9 m | 1598 / 220 / 595 |

Štirivratna športna limuzina s turbo šestvaljnikom: visoko krilo na dveh nosilcih, zajemalka na pokrovu, široki blatniki, bronasta platišča; 4,78 × 1,92 × 1,42 m, medosje 2,85 m. Značaj: plast AWD hitrih avtov 4x4 (OSA R, RIS G) v večji limuzini, zanesljiv iz vsakega ovinka (`csp.out` 1,15, `tv` 1,1), ob zavijanju malo težak (`arc.amax` 1,78, z 1,84 na 1,78, da je bočni oprijem 2,33 g pod RIS G in VORTEX); ni avto za drift (manj točk kot RIS G in MERJASEC V8, nad mediano voznega parka). Cena 78.000 kovančkov, v Športnih 4. po ceni.

Barva (odločitev uporabnika 4. 12. 2026 ob 10.31, stran Odločitve `barve-kondor-jazbec-volk`, možnost 1; nadomesti zapis ob 3.01): VOLK RS svetlo modra `0x2f7fe0` (polje `paint` v `js/cars/volk.js`; `js/core.js` zavrne črno in zelo temno barvo). Igra polja `paint` še ne bere: barve igralca in privzete barve novih avtov je prinašal #1500 (zaprt brez združitve); v igri barvo izbere igralec.
