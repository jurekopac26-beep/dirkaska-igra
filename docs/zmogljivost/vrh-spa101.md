# Vrh klicev risanja v gneči spa101 (diagnostika, 18. 12. 2026)

Veja `physics-test-v1`, commita 6125cbf in 66a1d26 (razlika samo `js/core.js`, nova fizika). Gneča spa101: 101 avtov, 34 s, 844x390, SwiftShader, trki crV 0. Samo meritev, brez popravkov; `perf.json` in pragovi nespremenjeni (odločitev »Zdaj nič«).

## Rezultati (max / povprečje klicev, sekunda vrha, avtov v pogledu na vrhu)

| Seme | 6125cbf nova | 6125cbf klasična | 66a1d26 nova | 66a1d26 klasična |
|---|---|---|---|---|
| 4242 | 359 / 243,9 · 30. s · 36 | 279 / 232,7 · 7. s · 14 | 311 / 239,6 · 29. s · 36 | 279 / 232,7 · 7. s · 14 |
| 12345 | 292 / 237,1 · 29. s · 30 | **364** / 249,3 · 30. s · 45 | **366** / 250,7 · 30. s · 35 | **364** / 249,3 · 30. s · 45 |
| 777 | 329 / 240,2 · 30. s · 40 | 283 / 233,2 · 23. s · 39 | 338 / 244,1 · 29. s · 38 | 283 / 233,6 · 23. s · 39 |
| 2026 | 307 / 238,8 · 29. s · 36 | 338 / 237,7 · 28. s · 39 | 292 / 234,6 · 29. s · 39 | 338 / 237,7 · 28. s · 39 |
| 31337 | 300 / 243,1 · 30. s · 32 | 318 / 235,1 · 27. s · 31 | 332 / 243,2 · 29. s · 36 | 318 / 235,1 · 27. s · 31 |
| **razpon max** | 292–359 (sred. 317) | 279–364 (sred. 316) | 292–366 (sred. 328) | 279–364 (sred. 316) |
| povprečje | 240,6 | 237,6 | 242,4 | 237,7 |

Klasična je na obeh commitih enaka (sprememba je samo v novi fiziki). Nad 320: nova 2/5 (6125cbf) oz. 3/5 (66a1d26), klasična 2/5.

## Ugotovitev
- Na `physics-test-v1` (6125cbf, 66a1d26) nova fizika **ni sistematično nad klasično**: razpona max se prekrivata, najvišji vrh 364 ima tudi klasična (seme 12345). Seme 4242 je bilo za klasično ugodno (vrh že na štartu, 7. s).
- Povprečje je pri novi ~3–5 klicev višje (+1–2 %), ker je v povprečju v pogledu ~1 avto več (15,4–15,7 proti 14,4): kolona po La Source ostane bolj strnjena.
- Na `main` (6d0c2e09, trki crV 0; meritve iz pregleda B232) ta sklep **ne velja**: nova ima višji vrh in povprečje pri vseh 5 semenih (vrh 315–339 proti 278–324, povprečje 242,8 proti 233,9). Privzeta igra (klasična, crV 5) 279–326; nastavitev testa (crV 4) 286 / 229 kot v `perf.json`, zato popravek kode in golden nista potrebna.

## Vzrok in dokaz
- Vrh nastane pri 27.–30. s na izhodu iz La Source, ko kamera gleda vzdolž ravnine s kolono: v pogledu 31–45 avtov namesto ~15. Kateri vrh dobimo, je odvisno od poteka dirke (semena), ne od fizike.
- Cena avta je v obeh fizikah enaka (prejšnja seja: igralec 28 klicev, tekmec 4–8; razbitine 8, delci 3); korelacija »avtov v pogledu ↔ max« čez vseh 20 meritev 0,58.

## Metoda
- Kot `crowd()` v `tests/browser/perf.test.mjs`: Spa, `rivals: 100`, igralec 50. (`playerGrid: 50, flying: 0`), `quality normal`, `detail low`, sence, `chase`, zoom 1,2, tresenje kamere vklopljeno, `crV: 0`, `phys` `nova` oz. `cs`; seme v `run()` zamenjano (Lehmer, `Math.random`).
- Vsako sekundo: `g.sim(1, true)`, `Render.resetCam()`, 10 sličic za umiritev kamere, nato ena štetje klicev (ovoj `drawElements`/`drawArrays`/…Instanced).
- **Po vsakem vzorcu 10 skritih sličic** (`Render.scene.visible = false`) kot v `crowd()`: porabijo `Math.random`; brez njih dirka teče drugače in vrhov ni mogoče primerjati. Kontrola: 4242 da 359 / 279 / 311, kot prejšnja seja.
- »Avtov v pogledu«: središče avta (`x, y+0,6, z`) projicirano s `Render.camera`, znotraj |NDC| < 1,05 (brez zakrivanja; prejšnja seja je štela drugače, zato 36 namesto 40 pri 4242).
