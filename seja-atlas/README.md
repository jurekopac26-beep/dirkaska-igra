# Kariera Atlas: popravek B in orodja za slike (veja seje, ne združuj)

- `b-akumulacija.patch`: možnost B za mehko svetlobo v bližnjem pogledu. Igra povpreči 100 slik z zamaknjenim soncem in nebom (6 klicev na sliko ~1–2 s, nato 1); pečena tekstura stičnih senc odpade. Velja na `kariera/atlas-podrobno` e1f1e070 (`git apply`). Uporabi samo po »ok« uporabnika.
- `render.mjs`: posnetek bližnjega pogleda CLUB pod kotom načrta (3840×2160) in številke klicev in oglišč.
- `b-run.mjs`: posnetek možnosti B (popravek mora biti uveljavljen).
- `export.mjs`, `blend.py`, `tma.py`: možnost A (izvoz prizorišča, Blender Cycles, barvna pot igre). Blender 4.0.2 iz apt nima odstranjevalca šuma; prekrite ploskve različnih delov Cycles nariše črno (odmik 0,3 mm).
- `tm.py`: model barvne poti igre (barve napove do ~4 % natančno).

Poganjaj iz mape za izhod; repozitorij je v `/home/user/dirkaska-igra`.
