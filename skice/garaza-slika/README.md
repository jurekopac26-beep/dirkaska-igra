# Slika garaže (maketa): predaja na jure.kopac26

Samo slika: posnetek garaže s telefona, urejen z izrisom kopije igre. **Brez kode igre; te veje ne združuj v `main`; PR samo na izrecno prošnjo.** Datotek garaže v repozitoriju in mape `nacrti/` ne spreminjaj.

## Na kratko
- Naloga (sporočilo 1): uredi `in/phone_1080x2340.jpg`, ne riši na novo; vse, česar uporabnik ne omeni, ostane enako do piksla; izhod 1080×2340 in 2160×4680 (PNG z ICC `ph/out/srgb.icc`); besedilo v slovenščini.
- Narejeno: sporočila 1–32 (postavitev, zaprti predali v dveh vrstah, tri naprave za čiščenje na tleh, sesalnik z brisalcem, prehod pod omarico).
- Potrjeno 13. 12.: prehod 1, temna podlaga (`out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png`).
- Naslednje, sporočilo 33 (dobesedno): »Zaprti predali gledajo prevec navzdol niso v isti poziciji kot gumbi«.
- Odprte odločitve: sesalnik A/B/C (osnova je A); zaprti predali v dveh vrstah; oblika predalov A; 3D s prozornim avtom; obrobljen »CLASSIC VIEW«; vrata z barvno obrobo.

## Predaja (5 vrstic; stanje 13. 12. zvečer, seja jure.kopac26)
1. Veja: `skice/garaza-slika` (prevzeto z `ccr-9dead838-jjrc02`).
2. PR: ni (samo na izrecno prošnjo; ne združuj v `main`).
3. Narejeno: postavitev iz predaje preizkušena in popravljena (glej »Prevzem 13. 12.«); potrjena slika ponovljena do piksla razen 20 pikslov (≤ 2 stopnji) v odsevu stenske ure.
4. Naslednje: sporočilo 33 (nagib vrst zaprtih predalov, kopija `game_k33`), tabla prej/potem, nato predstavitev odprtih odločitev.
5. Odprte odločitve: sesalnik A/B/C; zaprti predali v dveh vrstah; oblika predalov A; 3D s prozornim avtom; obrobljen »CLASSIC VIEW«; vrata z barvno obrobo.

## Postavitev delovne mape
1. `W=<nova mapa>`; kopiraj vanjo vsebino te mape in poženi `gunzip $W/ph/drw/A_low.npy.gz`.
2. Kopija igre: v kloniranem repozitoriju `mkdir $W/game_k28 && git archive 09c18d5 | tar -x -C $W/game_k28`, nato `js/garage3d.js` prepiši z `game_k28/js/garage3d.js` iz te mape: to je edina razlika od 09c18d5. Kopija mora vsebovati tudi mapo `fonts/` (pisava za napise, glej »Prevzem 13. 12.«).
3. Skripte imajo vpisano staro pot: `grep -rl /tmp/claude-0/s/637089665412/scratchpad/garaza-slika $W/ph | xargs sed -i "s#/tmp/claude-0/s/637089665412/scratchpad/garaza-slika#$W#g"`.
4. Python: `python3 -m venv $W/venv && $W/venv/bin/pip install numpy==2.5.3 scipy==1.18.1 pillow==13.0.0`; Playwright s Chromiumom je v okolju oblaka že nameščen.

## Izris in sestavljanje (v mapi `$W`)
- Izris, 4 posnetki 2160×4680 (`mon_j0..3.png`): `node ph/m28/rend28.mjs <mapa izrisa> "$(cat ph/m31/opt_f1.json)"`. Parametri `q` gredo v URL kopije igre (`zp=1` zaprti predali v dveh vrstah, `zh` višina vrste v korakih `PC.P`, `pcm` premik omare). Sesalnik po datotekah (`wash.ext`): opt_f1.json: ; opt_f2.json: ; opt_f3.json: ; 
- **Od 13. 12. za potrjeno sliko uporabi `ph/m33/opt_ref.json` in pripeto uro**: `PH_CLOCK=2026-12-13T16:28:00Z node ph/m28/rend28.mjs <mapa izrisa> "$(cat ph/m33/opt_ref.json)"` (polni izris ~90 s; `ph/m33/opt_lo.json` = hitri poskus 1080×2340, en posnetek, ~30 s).
- Sestavljanje: `venv/bin/python -I ph/m32/final32.py <mapa izrisa> 1 _prehod_1_temna_podlaga <izhodna mapa>/` (poti glede na `$W`; različica 1 = temna podlaga; `REF` v vrstici 24 je od 13. 12. nastavljen na potrjeno sliko iz `out_ph/final_m32/`; obstaja samo 1080×2340). Primerjava dveh slik do piksla: `venv/bin/python -I ph/m33/diff.py <A> <B> [slika razlik]`.
- Tabla: `ph/m32/board32.py` (knjižnica `ph/scr3/board/boardlib.py`).

## Prevzem 13. 12. (jure.kopac26): kaj je manjkalo in kaj je popravljeno
- **Pomočnika `ph/open_km.mjs` in `ph/scout.js` v predaji ni bilo**; napisana sta na novo (`openPh`, `twoFrames`, `window.__scout.freeze/hideShelf/...`). `Garage3D` je `const` na vrhu skripte in **ni** lastnost `window`: v `page.evaluate` uporabi golo ime `Garage3D` (`Garage3D._dbg`, `.scene`, `.camera`, `.frame(dt)`, `.resize`, `.fitShift`).
- **Avto**: v `opt.q` morata biti `"car": "ris", "color": "1c5fd6"` (brez tega je v izrisu privzeti avto); to je že v `ph/m33/opt_ref.json`.
- **Pisava**: napisi na zaprtih predalih in »CAR WASH« so v pisavi iz mape `fonts/` igre (poševna 800). V oblaku te pisave ni v sistemu in stran garaže je ne naloži, zato jo `open_km.mjs` po zagonu strani registrira sam (`PH_ROBOTO=0` to izklopi; `PH_DEBUG=1` izpiše preverjanje, pravilna širina napisa HEADLAMPS je 647,83).
- **Stenska ura**: `garage3d.js` (~1448) ob zagonu nariše uro z `new Date()`; vidi se samo kot rahel odsev na vrtljivi plošči (1× vrstice ~1122–1142, stolpci ~642–670) in v odsevni kocki. Zato `open_km.mjs` pozna `PH_CLOCK=<ISO ali ms>` (ura v brskalniku je UTC). Ura izvirnega izrisa ni znana, zato ostane razlika 20 pikslov, največ 2 stopnji (`ph/m33/precheck/`: `check_*.json`, `diff_x8.png`, `odsev_ure_x16.png`); vse drugo (napisi, omara, glava, spodnja vrstica) je enako do piksla. Dva izrisa s pripeto uro sta enaka do piksla.
- **Končna slika 1080×2340 se zato sestavi s presaditvijo**: izris »prej« (nespremenjena kopija) in »potem« (spremenjena kopija) z isto pripeto uro; kjer sta enaka, se vzame piksel potrjene slike, drugje piksel »potem«. Tako ostane vse, česar sprememba ne zadene, enako potrjeni sliki do piksla. Slika 2160×4680 je izhod `final32.py` za izris »potem« (shranjene primerjalne slike 2160×4680 ni).
- Okolje: Chromium z `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`; 384×832 CSS, `dsf` 5,625 (2160×4680) ali 2,8125; polni izris ~90 s, `final32.py` ~30 s.

## Sporočilo 33: ugotovitev in načrt
- V `game_k28/js/garage3d.js` je omara v okvirju F: `PC` (vrstica ~3906; kamera `PC.cam`, smer `PC.fw`), `MFC` (~3913), `pcDepth`, `pcX`, `pcSx` (~3919). Predale v dveh vrstah gradi blok ZP28 (~4170–4275; vstavil ga je `ph/m28/patch28.py`): `front()` gradi **navpične** sprednje strani pri z = zr(x) + p (po loku omare), na njih ročaj, okvir, steklo s piktogramom in napis. Kamera gleda nanje od zgoraj, zato so videti obrnjeni navzdol; spodnji gumbi so ravni in obrnjeni naravnost proti gledalcu.
- Načrt: nova kopija `game_k33`; nov parameter (npr. `zt`) nagne vsako vrsto (sprednjo stran z vsem, kar je na njej) nazaj okoli vodoravne osi vrste, da normala kaže proti `PC.cam`. Lok in stolpce obdrži; prilagodi še izbirne škatle (~4289: `G.xF`, `G.tF`, `G.bF`, `G.zf`) in smer odpiranja (~7119).
- Preverjanje: izvirni piksli točni; velikosti; ICC; spremembe samo v pasu omare; nič novih pikslov ≥ 250; tabla prej/potem z 2–3 možnostmi in enim »ok«.

## Pravila
Brez logotipov, znamk, podjetij in imen oseb; generične barve; samo slika, dokler uporabnik ne reče drugače.
