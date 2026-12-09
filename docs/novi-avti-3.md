# Novi avti 3: JAZBEC R, KONDOR GT, VOLK RS

Videz in slike je uporabnik potrdil na veji `ccr-4a43bd4f-w19v3u` (orodje za slike `node tools/novi-avti-3/slike.mjs [id …]`; v `tools/novi-avti-3/osnutki/` so osnutki POLH, SRNA, BOBER, ki ostanejo zunaj igre). Vsak avto gre na `main` v svojem PR; skupne sezname (`ROSTER`, script oznake v `index.html` / `garaza.html`, `js/lang.js`, števci testov, docs) Združevanje ob spoju razreši z ohranitvijo vrstic vseh treh. Postopek in merila kot v `docs/novi-avti-2.md` (meritve `node tools/novi-avti-2/drift.js --mer <id>`).

## JAZBEC R (`js/cars/jazbec.js`)

Lahek športni kupe s pogonom zadaj (FR), kategorija `sportni` (`ord` 12): dolg pokrov, kabina daleč zadaj, črn pas čez pokrov, streho in pokrov prtljažnika, račji rep, po dve okrogli luči na vsaki strani spredaj in zadaj, šest kraka platišča. Mere 4,05 × 1,78 × 1,26 m, medosje 2,35 m.

| Moč / masa | 0–100 / končna / bočno / zaviranje 100–0 | `expect` | Drift Jezero / Spa / Bathurst | Cena |
|---|---|---|---|---|
| 210 kW / 1120 kg (188 W/kg) | 3,60 s / 227 km/h / 2,35 g / 24,0 m | t100 3,31–3,89, vmax 220–234, latG 2,30–2,40, d100 22,8–25,2 | 1939 / 326 / 612 | 48.000 |

Okvirna fizika iz potrjene veje je že znotraj ovojnice športnih (`tests/fleet.test.js`, ENVELOPE) in značilna za FR (živahen rep ob odvzemu plina in s plinom: `csp.liftP` 0,16, `pwr` 0,14, `tv` 1,25; drift na Jezeru nad SOKOL R 1374 in LISICA 924), zato ostane nespremenjena. V meniju je drugi najcenejši športni avto (za LISICA).

Barva JAZBEC R: oranžna `0xff7a1a` (`PLAYER_COLORS` 6; odločitev uporabnika 4. 12. 2026 ob 10.31, možnost 1, nadomesti rdečo iz odločitve 3. 12.), privzeto na slikah v `tools/novi-avti-3/slike.mjs`. Avto nima lastnega polja `paint`: v igri barvo izbere igralec iz skupne palete (privzeta barva v garaži bi prišla s `COLOR0` v `js/garage.js`, kar je imel nezdruženi #1500). Barvi KONDOR GT in VOLK RS sta v njunih PR.
