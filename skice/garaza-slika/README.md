# Slika garaže (maketa): predaja na jure.kopac26

Samo slika: posnetek garaže s telefona, urejen z izrisom kopije igre. **Brez kode igre; te veje ne združuj v `main`; PR samo na izrecno prošnjo.** Datotek garaže v repozitoriju in mape `nacrti/` ne spreminjaj.

## Na kratko
- Naloga (sporočilo 1): uredi `in/phone_1080x2340.jpg`, ne riši na novo; vse, česar uporabnik ne omeni, ostane enako do piksla; izhod 1080×2340 in 2160×4680 (PNG z ICC `ph/out/srgb.icc`); besedilo v slovenščini.
- Narejeno: sporočila 1–34 in novi sporočili 14. 12. zvečer (postavitev, zaprti predali v dveh vrstah, tri naprave za čiščenje na tleh, sesalnik z brisalcem, prehod pod omarico; nagib predalov; ravni regali, enobarvna podlaga nad regali, brez gumbov »Primerjaj« in zvok, stanja po dotiku; osvetlitev dela; gumb »Avti | Kamioni«).
- Potrjeno 13. 12.: prehod 1, temna podlaga (`out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png`).
- Potrjeno 14. 12. (sporočilo 33, izbira na tabli): različica 1, nagib vrst zaprtih predalov 20,63° (`out_ph/final_m33/garaza_1080x2340_predali_nagib_20_63.png`, `garaza_2160x4680_predali_nagib_20_63.png`); to je osnova za sporočilo 34.
- Sporočilo 33 (dobesedno): »Zaprti predali gledajo prevec navzdol niso v isti poziciji kot gumbi«.
- Sporočilo 34, 13. 12. zvečer (dobesedno, s priloženim izrezom zgornjega dela slike): »Omare vzadej pri desno in levem robu postavi da so naravnost. Zbrisi gumb primerjaj in glasnost. Nad omaro naj bo enobarvno kot pod omaro da bodo gumbi bolje vidni. Naredi kako je ko kliknes luci, spredno desno sipo in spojler«.
- Novi sporočili 14. 12. zvečer (osvetlitev dela; gumb avti/kamioni), dobesedno: »Naredi da ce kliknes vrata so osvetlena edino vrata vse ostalo je zatemneno. Enako za vse elemente ki jih lahko kliknes na avtu. Naredi 5 slik ko kliknes 5 elementov kako bi izgledalo« in »Zgoraj deano kjer je bil prej gimb dodaj gumb kjer imas 2 opciji avti/kamioni pod defaultom naj bodo izbrani avti in najnprikazuje samo avte. Ce zberes kamione potem lrikazuje vse velike avte ki niso osebni avti«. Izhodi: `out_ph/final_m34/garaza_*_osvetli_{vrata,luci,krilo,platisca,ogledala}.png` (osvetljen samo izbrani del, vse drugo zatemnjeno) in `garaza_*_vozila_{avti,kamioni}.png` (gumb desno zgoraj, kjer je bil zvok; privzeto »Avti«; pri »Kamioni« so v spodnji vrstici samo veliki avti, v garaži je kamion).
- Slike, na katerih se odprta vrata obarvajo (prošnja uporabnika, dobesedno: »Najdi slike ki obarvajo vrata ko so odprta. To smo ze imeli 3 predloge samo najdi te 3 slike ne delaj novih predlogo«): to so trije predlogi kartice »vrata-blatniki« a/b/c; uporabnik je 9. 12. izbral b (PR #1626); najbližje slike so `docs/garaza/a-vrata{,L}-{pred,po}.webp` na veji `garaza/a-vrata-klik` (PR #1583). Novih predlogov ni.
- Vprašanja uporabniku samo prek Mateja: seja table commita in pusha, nato pošlje seznam s `send_message` na `@parent` (za vsako vprašanje naslov do 12 znakov, samostojno vprašanje, 2–3 možnosti z eno vrstico opisa in privzeto, pot do slike na veji); AskUserQuestion in SendUserFile ne uporablja.

## Odločitve 14. 12. (uporabnik s klikom pri koordinaciji, prek Mateja)
1. Izjema od O-28-3: tema teče tudi po 15. 12., do konca slike (sporočilo 34 in vse odprte odločitve).
2. Stanja po kliku samo »kot kupljen avto«, tri slike: luči → meni žarometov (ali zadnjih luči), šipa → odprta vrata z menijem vrat, spojler → meni krila; obvestila »Najprej kupi avto.« ne pripravljamo in o stanjih ne sprašujemo.
3. Ob ~19.05 »Zdaj, potrjeni del«: potrjeno sliko (prehod 1, temna podlaga, nagib 20,63°), odgovore na table sporočila 34 in novi sporočili 14. 12. zvečer prenese v kodo igre **nova seja** (ne ta veja; glej »Za kodo igre«). O-28-3 velja tudi za kodo garaže; dovoljen je en osnutek PR za predogled kljub meji 100 odprtih PR; v `main` ne gre. Šest starih odločitev doda pozneje.
4. Gumba (tabla `out_ph/prev/m34_gumba.png`): »ok«, gumba »Primerjaj« in zvok ostaneta izbrisana.

## Odprte odločitve
Odgovore na regale, podlago in dotik Matej zapiše novi seji. Slike vseh možnosti: »Končne slike po možnostih«.
- Regali (`out_ph/prev/m34_regali.png`): 1 = ena ravna vrsta v sedanji velikosti (privzeto), 2 = ravna vrsta, pomanjšana, vidita se njena konca.
- Podlaga nad regali (`out_ph/prev/m34_podlaga.png`): A = krila z oznakami ostanejo (privzeto), B = krila z oznakami odstranjena.
- Po dotiku (`out_ph/prev/m34_klik.png`: luči, šipa, spojler): »tako« ali »temna tla« (tla pod avtom potemnjena; primer `klik_sipa_tla`, ni na tabli).
- Osvetlitev dela (5 slik `osvetli_*`) in gumb »Avti | Kamioni« (`vozila_avti`, `vozila_kamioni`): potrditev z »ok«.
- Šest starih: sesalnik A/B/C (osnova je A); zaprti predali v dveh vrstah; oblika predalov A; 3D s prozornim avtom; obrobljen »CLASSIC VIEW«; vrata z barvno obrobo (slike: glej »Na kratko«).

## Predaja (5 vrstic; stanje 14. 12. zvečer, seja jure.kopac26)
1. Veja: `skice/garaza-slika` (prevzeto z `ccr-9dead838-jjrc02`).
2. PR: ni; za kodo igre nova seja odpre en osnutek PR za predogled (ne v `main`); ta veja ne gre v `main`.
3. Narejeno: sporočili 33 in 34 (izhodi `out_ph/final_m33/`, `out_ph/final_m34/`, table `out_ph/prev/m33_*.png`, `m34_*.png`); osvetlitev dela, 5 slik (c98ef27); gumb »Avti | Kamioni«, 2 sliki (a8dcb86); dotik šipe s temnimi tlemi v obeh velikostih (6b1cc75 in commit tega README); najdene slike vrat; README (postavitev z veje, ukazi po vrsti, delo za kodo).
4. Naslednje: koda potrjenega dela (nova seja; glej »Za kodo igre«), nato šest starih odločitev.
5. Odprte odločitve: regali 1/2, podlaga A/B, dotik »tako«/»temna tla«, potrditev osvetlitve in gumba »Avti | Kamioni«; šest starih (glej »Odprte odločitve«).

## Za kodo igre (nova seja; odločitev 14. 12., točka 3)
Vrstice so iz kopije `game_k33/js/garage3d.js` (v izvirniku 09c18d5 so drugje: `rglBays` 3444, `DIM` 4277, `dimMask` 4284, `tapMark` 4292, `camFit` 4492). Vse spremembe kopije pokaže diff iz »Postavitev delovne mape«.

**Že v kopiji igre** (parameter URL = vrednost iz `ph/m33/opt_ref.json`):
- `pcm=-0.5` (premik omare): `PCMd` (3915), `ph/m25/patch25.py`.
- `ttd=1.4`, `cl=arc`: `TTD` (24), `wellP` / `TTD.lay` (4362); že v `game_k28`.
- `c4=1`, `dm=a`: `PC4` (3916), `patch25.py`.
- `rr=4.1`, `rs=1.1` (regali): `rglBays` (3446–3447), `patch25.py`.
- `pcz=1` (omarica s predali): `PCK` (3912; `pco` odprti predali, `pcf` podnožje), `patch25.py` in `ph/m28/patch28.py`.
- `zp=1`, `zh=6`, `zk=0.8`, `zg=1.3`, `zn=0.132`, `zm=0.055`, `zi=0.14` (zaprti predali v dveh vrstah): `ZQ` / `ZP` (4169), `zpBuild` (4170), `patch28.py` (pomen parametrov v glavi skripte).
- `zt=20.63`, `ztc=0,3.7943245660988767,8.109723736048965` (nagib vrst predalov): `ZT` / `ZC` (4171–4172), `ph/m33/patch33.py`.
- Izbrana možnost sporočila 34 (regali): 1 = `ra=0` (3451, `patch33.py`), 2 = še `rs=0.94` (`rglBays`).
- `proga=Jezero`, `car=ris`, `color=1c5fd6`: samo izbira za izris.

**Samo v izrisu** (kavlji ob izrisu; v kopiji igre jih ni):
- Niša v zadnji steni: `ph/m34/post34.js` `wall` (12); v igri mora biti stena desno ~0,45 m bolj zadaj (stena pri z = −4,988, hrbet regala do z ≈ −5,43) ali vrsta premaknjena.
- Stanja po dotiku (kupljen avto): `post34.js` `click` (65; dotik prek `__garage.onTap`); meni zajame `ph/m34/menu34.mjs`.
- Osvetlitev dela: `post34.js` `hl` (83–143; kopije mrež dela na plasti 6, zatemnitev `Garage3D.dim`); v igri razširi `dimMask`.
- Temna tla pod avtom: `post34.js` `floorDim` (72, 140).
- B (brez kril z oznakami): `post34.js` `nowing` (162); črno ali sivo ozadje za masko: `bg` (198).
- Monitorja, SERVICE, sesalnik: `ph/m33/rend33.mjs` `info.build` (95–104; `ph/m18/mon_m.js`, `ph/m25/svc25.js`, `ph/m31/wash31.js`).
- Gumb »Avti | Kamioni«: `ph/m34/vozila34.mjs` (gumb `.g-vrsta`: desno 14 px, zgoraj 78 px, visok 36 px; filter `window.__garage.ORDER`: »Avti« = vse razen kategorije `tovornjaki`, »Kamioni« = samo `tovornjaki`).

**Samo v 2D sestavljanju**:
- Temna podlaga in prehod pod omarico: `ph/m32/final32.py` `design` (različica 1, 62–67).
- Glava, spodnja vrstica in gumbi iz posnetka: `final32.py` (maske, 145–156 in 168–179).
- Odstranjena gumba »Primerjaj« in zvok: `ph/m34/comp34.py` `btn=0` (`sub`, 127–129).
- Enobarvna podlaga nad regali (17, 25, 50): `comp34.py` `BG` (46); ob odprtem meniju ×0,42 (`u=7.14,10.5,21.0`, kot `DIM` k 0,58).
- Meni po dotiku: `comp34.py` `MENU` (90); vrstica vozil: `BARCAP` (103); gumb »Avti | Kamioni«: `ph/m34/vozila34.py` `button` (46).
- Presaditev na potrjeno sliko: `ph/m34/final34.py` (vrstice 0–1199 pri 1×).

**Mesta v igri (09c18d5)**: `js/garage.js` 23 (`ORDER`), 439–444 (spodnji meni), 555 (`onTap`), 598 (»Primerjaj«), 609–610 (`cmpOpen`, `cmpClose`), 646 (`case 'sound'`), 883 in 905 (`g-snd`); `garaza.html` 44 (`g-snd`), 48 (`g-tools`, `g-cmpb`); `js/lang.js` 665 (»Primerjaj«); `css/garage.css` 120–122 (`.g-snd`); `js/garage3d.js` `dimMask` 4284.
- Kamioni: kategorija `tovornjaki` je v podatkih modelov (v `garage.js` tega niza ni); v sliki je kabina kamiona odrezana (`camFit`), krila so v barvi vozila, zaslona monitorjev ostaneta enaka.

## Postavitev delovne mape (z veje, brez začasne mape)
V klonu repozitorija; `$W` je absolutna pot zunaj klona (`git checkout skice/garaza-slika` je potreben samo za commit končnih slik).
1. `W=<nova mapa zunaj klona>; mkdir -p "$W/game_k28" "$W/game_k33"`.
2. Igra 09c18d5 (z mapo `fonts/`): `git cat-file -e 09c18d5^{commit} 2>/dev/null || git fetch --depth=1 origin 09c18d58d0a78ce0dae2d876a9b2f7f9903a899c`, nato `for k in game_k28 game_k33; do git archive 09c18d58d0a78ce0dae2d876a9b2f7f9903a899c | tar -x -C "$W/$k"; done`.
3. Šele nato ta mapa z veje (prepiše `game_k28/js/garage3d.js` in `game_k33/js/garage3d.js`): `git fetch origin skice/garaza-slika && git archive FETCH_HEAD:skice/garaza-slika | tar -x -C "$W"`.
4. Stara pot v 11 skriptah: `grep -rl /tmp/claude-0/s/637089665412/scratchpad/garaza-slika "$W"/ph | xargs -r sed -i "s#/tmp/claude-0/s/637089665412/scratchpad/garaza-slika#${W%/}#g"`.
5. `gunzip "$W/ph/drw/A_low.npy.gz"`.
6. Python: `python3 -m venv "$W/venv" && "$W/venv/bin/pip" install numpy==2.5.3 scipy==1.18.1 pillow==13.0.0`; Playwright s Chromiumom je v okolju oblaka že nameščen.

Vsi nadaljnji ukazi tečejo v `$W` (`cd "$W"`). Spremembe kopije igre: `git show 09c18d5:js/garage3d.js > "$W"/garage3d_izvirnik.js && diff -u "$W"/garage3d_izvirnik.js "$W"/game_k33/js/garage3d.js` (48 sprememb, 364 vrstic).

## Skripte, vhodi in potrjene slike (vse na veji)
- Vhodi: posnetek `in/phone_1080x2340.jpg`; maske `ph/m25/hud/r1` (glava), `ph/btn/r1`, `ph/btn/r2` (gumba), `ph/drw/A_low.npy.gz` in `ph/drw/r_matte/m_black.png` (spodnja vrstica); profil `ph/out/srgb.icc`; kopiji igre `game_k28/js/garage3d.js`, `game_k33/js/garage3d.js`; dodatki izrisa `ph/m18/mon_m.js`, `ph/m25/solve25.json`, `ph/scr3/a/out7/{wind,below}_ris.png` (monitorja), `ph/m25/svc25.js` (SERVICE), `ph/m31/wash31.js` (sesalnik).
- Potrjene slike: `out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png` (13. 12.) in `out_ph/final_m33/garaza_{1080x2340,2160x4680}_predali_nagib_20_63.png` (14. 12.; osnova sporočila 34 in kode).
- Skripte: izris `ph/m33/run33.mjs` (→ `ph/m33/rend33.mjs` → `ph/open_km.mjs`; osnova `ph/m33/opt_ref.json`); kavelj `ph/m34/post34.js`; serije izrisov `ph/m34/q1.py`, `ph/m34/q2.py`; sestava `ph/m32/final32.py`, `ph/m34/comp34.py`; presaditev `ph/m34/final34.py`; zajem menijev `ph/m34/menu34.mjs`, `ph/m34/vozila34.mjs`; slike vozil `ph/m34/vozila34.py`; table `ph/m34/board34.py`; primerjava `ph/m33/diff.py`. Nastavitve vseh izrisov: `ph/m34/f/<ime>/opt.json`, `info.json`; zajemi menijev `ph/m34/menu/`, `ph/m34/vozila/` so brez slik (PNG ponovita `menu34.mjs` in `vozila34.mjs`).

## Izris in sestavljanje (v mapi `$W`)
- Izris, 4 posnetki 2160×4680 (`mon_j0..3.png`): `node ph/m28/rend28.mjs <mapa izrisa> "$(cat ph/m31/opt_f1.json)"`. Parametri `q` gredo v URL kopije igre (`zp=1` zaprti predali v dveh vrstah, `zh` višina vrste v korakih `PC.P`, `pcm` premik omare). Sesalnik po datotekah (`wash.ext`): opt_f1.json: a; opt_f2.json: b; opt_f3.json: c.
- **Od 13. 12. za potrjeno sliko uporabi `ph/m33/opt_ref.json` in pripeto uro**: `PH_CLOCK=2026-12-13T16:28:00Z node ph/m28/rend28.mjs <mapa izrisa> "$(cat ph/m33/opt_ref.json)"` (polni izris ~90 s; `ph/m33/opt_lo.json` = hitri poskus 1080×2340, en posnetek, ~30 s).
- Sestavljanje: `venv/bin/python -I ph/m32/final32.py <mapa izrisa> 1 _prehod_1_temna_podlaga <izhodna mapa>/` (poti glede na `$W`; različica 1 = temna podlaga; `REF` v vrstici 24 je od 13. 12. nastavljen na potrjeno sliko iz `out_ph/final_m32/`; obstaja samo 1080×2340). Primerjava dveh slik do piksla: `venv/bin/python -I ph/m33/diff.py <A> <B> [slika razlik]`.
- Table: `ph/m32/board32.py`, `ph/m33/board33.py`, `ph/m34/board34.py` (knjižnica `ph/scr3/board/boardlib.py`).

## Ukazi po vrsti (v `$W`; sporočilo 34 in novi sporočili 14. 12. zvečer)
Izris `hi` (2160×4680) traja ~90–100 s, `lo` ~30 s; izris gre v `ph/m33/f/<ime>/` (~48 MB), nastavitve so v `ph/m34/f/<ime>/opt.json`. Pomočnika (prilepi v lupino):
```sh
rp() { # rp <ime> <lo|hi>: ponovi izris iz ph/m34/f/<ime>/opt.json (titan: brez barve)
  node ph/m33/run33.mjs "$1" "$2" "$(python3 -I -c 'import json,sys;o=json.load(open(sys.argv[1]));o["q"].setdefault("color",None);print(json.dumps(o))' ph/m34/f/$1/opt.json)"
}
r() { # r <ime> <lo|hi> '<postArg>' ['<dodatni q>']
  node ph/m33/run33.mjs "$1" "$2" "{\"post\":\"@ph/m34/post34.js\",\"postArg\":$3,\"q\":{\"zt\":\"20.63\",\"ztc\":\"0,3.7943245660988767,8.109723736048965\",\"ra\":\"0\"$4}}"
}
```
1. Osnova (izris »prej« za presaditev): `node ph/m33/run33.mjs m33_zt20 hi '{"q":{"zt":"20.63","ztc":"0,3.7943245660988767,8.109723736048965"}}'` in `venv/bin/python -I ph/m32/final32.py ph/m33/f/m33_zt20 1 _prehod_1_temna_podlaga ph/m33/o/m33_zt20/`.
2. Regali in podlaga: `venv/bin/python -I ph/m34/q1.py a1,a1k,a1g,a2,a2k,a2g` in `venv/bin/python -I ph/m34/q2.py n,k,g m34_a1m '{"any":true}'`, nato:
```sh
for p in "a1 a1A 1A" "a2 a2A 2A" "a1m a1Bm 1B"; do set -- $p
  venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_$1/ _$2 ph/m34/o/$2/ bg=keep k=ph/m33/f/m34_${1}k/ g=ph/m33/f/m34_${1}g/ btn=0
  venv/bin/python -I ph/m34/final34.py ph/m34/o/$2 _$2 m34_$1 _regali_ravno_$3 out_ph/final_m34/
done
```
3. Izrisi za dotik, osvetlitev: `for n in m34_c_luci m34_c_lucik m34_c_sipa m34_c_sipak m34_c_sipa_tla m34_c_krilo m34_c_krilok m34_c_oglk m34_c_platk m34_h_vrata m34_h_luci m34_h_krilo m34_h_ogl m34_h_plat; do rp $n hi; done`.
4. Meniji (zajem strani garaže v `ph/m34/menu/<ime>_<lo|hi>/`):
```sh
for n in luci sipa krilo; do for s in lo hi; do node ph/m34/menu34.mjs $n $s "$(python3 -I -c 'import json,sys;print(json.dumps(json.load(open(sys.argv[1]))["post"]["click"]["menu"]))' ph/m34/f/m34_c_$n/info.json)"; done; done
for s in lo hi; do
  node ph/m34/menu34.mjs krilo_bot $s '{"el":"krilo","sel":[0,0],"tab":0,"key":null,"panel":true,"car":true}'
  node ph/m34/menu34.mjs luci_bot $s '{"el":"zarometi","sel":[0,0],"tab":0,"key":null,"panel":true,"car":true}'
  node ph/m34/menu34.mjs ogl_bot $s '{"el":"ogledala","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
  node ph/m34/menu34.mjs plat_bot $s '{"el":"platisca","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
done
```
5. Stanja po dotiku (→ `out_ph/final_m34/`):
```sh
for p in "luci luci lucik luci" "sipa sipa sipak sipa" "spojler krilo krilok krilo" "sipa_tla sipa_tla sipak sipa"; do set -- $p
  venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_c_$2/ _klik_$1 out_ph/final_m34/ bg=keep k=ph/m33/f/m34_a1k g=ph/m33/f/m34_a1g kk=ph/m33/f/m34_c_$3 btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/$4
done
```
6. Osvetlitev dela (→ `out_ph/final_m34/`):
```sh
for p in "vrata m34_h_vrata m34_c_sipak sipa" "luci m34_h_luci m34_c_lucik luci_bot" "krilo m34_h_krilo m34_c_krilok krilo_bot" "platisca m34_h_plat m34_c_platk plat_bot" "ogledala m34_h_ogl m34_c_oglk ogl_bot"; do set -- $p
  venv/bin/python -I ph/m34/comp34.py ph/m33/f/$2/ _osvetli_$1 out_ph/final_m34/ bg=keep k=ph/m33/f/m34_a1k/ g=ph/m33/f/m34_a1g/ kk=ph/m33/f/$3/ btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/$4
done
```
7. Gumb »Avti | Kamioni«:
```sh
for g in avti kamioni; do for s in lo hi; do node ph/m34/vozila34.mjs $g $s; done; done
rp m34_v_titan hi; rp m34_v_titank hi; rp m34_v_titang hi
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_v_titan/ _v_titan ph/m34/o/v_titan/ bg=keep k=ph/m33/f/m34_v_titank/ g=ph/m33/f/m34_v_titang/ btn=0 bar=ph/m34/vozila/bar_kamioni barref=ph/m34/vozila/bar_avti
venv/bin/python -I ph/m34/vozila34.py
```
7b. Kolibri, jeklena vrata (14. 12.; regali zasukani, brez `ra`; `post34.js`: `find`, `deli`, `only`, `cam`; `game_k33/js/garage3d.js`: `__dimDbg`, `__cam`):
```sh
for n in m34_kv m34_kvk m34_kk m34_kg; do rp $n hi; done
M='{"el":"vrata","sel":[0,0],"tab":0,"part":"doorR","car":true,"key":null,"panel":true}'
for s in lo hi; do CAR=kolibri node ph/m34/menu34.mjs sipa_k $s "$M"; done
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_kv/ _osvetli_vrata_kolibri out_ph/final_m34/ bg=keep k=ph/m33/f/m34_kk/ g=ph/m33/f/m34_kg/ kk=ph/m33/f/m34_kvk/ btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/sipa_k
```
`rp` = 2. vrstica `rp.sh`: `node ph/m33/run33.mjs <ime> <lo|hi> <opt.json iz ph/m34/f/<ime>/>`. Zasloni (148, 54, 400, 1.360) so iz potrjene slike, ne Kolibrijevi.

8. Table: `venv/bin/python -I ph/m34/board34.py` → `out_ph/prev/m34_{regali,podlaga,gumba,klik}.png`.

Mape `ph/m34/f/m34_a1n*`, `m34_a3*` in `*_lo` so opuščeni poskusi; ne ponavljaj jih.

## Končne slike po možnostih
Vse v `out_ph/final_m34/` kot `garaza_1080x2340_<oznaka>.png` in `garaza_2160x4680_<oznaka>.png`, s `check_<oznaka>.json` (pri regalih še `spremembe_<oznaka>.png`):
- Regali 1 / 2 (s podlago A): `regali_ravno_1A` / `regali_ravno_2A`.
- Podlaga A / B (z regali 1): `regali_ravno_1A` / `regali_ravno_1B`; 2B ni narejena (ukaz spodaj).
- Po dotiku »tako«: `klik_luci`, `klik_sipa`, `klik_spojler`; »temna tla«: `klik_sipa_tla`.
- Osvetlitev dela: `osvetli_vrata`, `osvetli_luci`, `osvetli_krilo`, `osvetli_platisca`, `osvetli_ogledala`.
- Avti | Kamioni: `vozila_avti`, `vozila_kamioni`.
- Table: `out_ph/prev/m34_regali.png`, `m34_podlaga.png`, `m34_gumba.png`, `m34_klik.png`.

Nova osnova iz izbranih možnosti: 1A, 2A in 1B so narejene; za 2B (sestavljeno iz nastavitev 2A in 1B, ni preizkušeno):
```sh
r m34_a2m hi '{"wall":{"back":{}},"nowing":{"any":true}}' ',"rs":"0.94"'
r m34_a2mk hi '{"wall":{"back":{}},"nowing":{"any":true},"bg":"k","keep":[53,21,20]}' ',"rs":"0.94"'
r m34_a2mg hi '{"wall":{"back":{}},"nowing":{"any":true},"bg":"g","keep":[53,21,20]}' ',"rs":"0.94"'
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_a2m/ _a2Bm ph/m34/o/a2Bm/ bg=keep k=ph/m33/f/m34_a2mk/ g=ph/m33/f/m34_a2mg/ btn=0
venv/bin/python -I ph/m34/final34.py ph/m34/o/a2Bm _a2Bm m34_a2m _regali_ravno_2B out_ph/final_m34/
```
Dotik, osvetlitev in vozila so narejeni na osnovi 1A. Za drugo osnovo v `ph/m34/f/<ime>/opt.json` izrisov iz korakov 3 in 7 dodaj `"rs":"0.94"` v `q` (2) oziroma `"nowing":{"any":true}` v `postArg` (B) in jih ponovi z `rp`; v korakih 5 in 6 uporabi `k=` / `g=` izbrane osnove (npr. `m34_a2mk`, `m34_a2mg`); v `ph/m34/vozila34.py` (vrstici 23–24) zamenjaj `regali_ravno_1A` in `a1A` z izbrano osnovo.

Velikih vmesnih renderjev, ki jih ukaz iz README ponovi, ne commitaj. Končne slike, table in skripte commitaj.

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

## Sporočili 33 in 34: orodja in ugotovitve (13. 12. zvečer)
- **Kopija `game_k33`** = `game_k28` + `ph/m33/patch33.py` (spremeni samo `js/garage3d.js`; v tej mapi je shranjena samo ta datoteka). Brez novih parametrov je izris enak `game_k28` do piksla (preverjeno). Novi parametri URL: `zt=<stopinje>[,<stopinje>]` nagib vsake vrste zaprtih predalov nazaj okoli njenega spodnjega sprednjega roba; `ztc=0,3.7943245660988767,8.109723736048965` kamera v okvirju omare (vedno dodaj); `ra=<stopinje>[,<stopinje>]` zasuk krajnih regalov glede na soseda (`0` = ena ravna vrsta; zdaj je 25,8°).
- **Izris**: `node ph/m33/run33.mjs <ime> <lo|hi> '<json>'` (v `$W`; osnova `ph/m33/opt_ref.json`; `lo` = 1080×2340, en posnetek, ~30 s; `hi` = 2160×4680, štirje posnetki, ~90 s; ura pripeta; izhod `ph/m33/f/<ime>/`). `ph/m33/rend33.mjs` pozna še `post` (kavelj po postavitvi prizora, npr. `"post":"@ph/m33/post33.js","postArg":{...}`) in `probe`.
- **Nagib (sporočilo 33)**: pri 20,63° (toliko kamera gleda navzdol) je sprednja stran vrste natanko pravokotna na pogled, kot spodnji gumbi; zgornji rob ostane na isti vidni črti, vsebina sprednje strani se raztegne po ploskvi, ročaj in zgornji trak sta toga. Možnosti za tablo: 12°, **20,63° (privzeta)**, 30°. Sprememba zadene samo pas omare, vrstice 1599–1909 (1×; izmerjeno na polnih izrisih).
- **Regali zadaj (sporočilo 34)**: pet regalov, srednja dva gledata naravnost, krajni so zasukani za 25,8° (regal 0 levo, 3 in 4 desno). Možnosti: **1 = ena ravna vrsta v sedanji velikosti** (`"q":{"ra":"0"}`, privzeta; krajna regala sta odrezana z robom slike), 2 = ravna vrsta, pomanjšana, da se vidi vseh pet (`"q":{"ra":"0","rs":"0.94"}`; spremeni tudi srednja regala), 3 = pol manjši zasuk (`"q":{"ra":"12.9"}`). Sprememba zadene samo vrstice ≤ 1548.
- **Zadnja stena seka ravno vrsto**: stena je pri z = −4,988, hrbet skrajno desnega regala v ravni vrsti seže do z ≈ −5,43, zato bi stena prekrila njegov hrbet. V maketi to reši kavelj `post33.js` (`"postArg":{"wall":{"back":{}}}`): materiali stene dobijo rezalne ravnine (niša) in temno dno niše. **V igri bi ravna vrsta pod tem kotom potrebovala zadnjo steno na desni ~0,45 m bolj zadaj ali premaknjeno vrsto.**
- **Gumba »Primerjaj« in zvok** sta v sliki dodana z maskama `ph/btn/r1` in `ph/btn/r2` (korak `over(o[BTN1:BTN1+180], Kb, Ab)` v `final32.py`); izbris = ta korak izpustiti, pod njima je izris.
- **»Nad omaro naj bo enobarvno kot pod omaro«**: branje I (privzeto; podpira ga priloženi izrez): prostor nad zadnjimi regali, za gumbi v glavi (strop, nosilci, stena), dobi enobarvno temno podlago kot potrjena podlaga pod omarico. Branje II: vrh sprednje omarice s predali. Izvedba branja I: dva dodatna izrisa, v katerih imajo ploskve ozadja (stene, strop, nosilci, nebo, zunanjost) enobarven neosvetljen material, črn in siv; iz razlike nastane maska ozadja, ospredje (regali, krila na njih, steber dvigala) ostane.
- **Stanja po kliku**: dotik gre v `__garage.onTap(x, y)` (CSS piksli platna 384×832 = piksli slike / 2,8125) → `Garage3D.pick`. Luči → meni `zarometi` ali `zadnje_luci`; stranska šipa nima svojega elementa, zadetek so vrata (`car:door`, del `doorR`, meni `vrata`, vrata se odprejo); spojler → meni `krilo`, oznake na krilih na regalu. **Avto v sliki ni kupljen** (glava »NAJPREJ KUPI ALI NAJEMI AVTO«, gumb »Kupi«), zato igra ob dotiku pokaže samo obvestilo »Najprej kupi avto.«; meniji delov obstajajo samo za kupljen avto. Odločitev 14. 12.: prikaz kot za kupljen avto (glej »Na kratko«).
- Prizor (otroci `Garage3D.scene`): 5 tla, 6 zadnja stena (k3 obloga, k5 podrobnosti), 7–9 druge stene, 10 in 11 zgornji in spodnji del vseh sten, 12 strop, 13 nosilci in luči, 20 avto, 21 steber dvigala, 40 omarica, 41 predali, 44 napisi predalov, 53 regali s krili, 68 nebo, 69–73 zunanjost.

## Sporočilo 33: tabla in izhodi (14. 12. po polnoči)
- **Izrisi** (v `$W`, pripeta ura, vsak ~100 s): `node ph/m33/run33.mjs m33_prej hi` (nespremenjena kopija) in `node ph/m33/run33.mjs m33_zt20 hi '{"q":{"zt":"20.63","ztc":"0,3.7943245660988767,8.109723736048965"}}'`; enako `m33_zt12` (`"zt":"12"`) in `m33_zt30` (`"zt":"30"`), `ztc` isti. Brez `ra` in brez `post33.js`: regali in stena niso spremenjeni. Surovi izrisi (`ph/m33/f/`) niso shranjeni v repozitoriju.
- **Sestavljanje**: `venv/bin/python -I ph/m33/final33.py <izris »potem«> <oznaka>` (npr. `m33_zt20 _predali_nagib_20_63`; izris »prej« je privzeto `m33_prej`; vmesne slike `final32.py` gredo v `ph/m33/o/<ime>/`). Presaditev po pravilu iz »Prevzem 13. 12.«, omejena na pas omare (vrstice 1599–1909 pri 1×): zunaj pasu se sestavljeni sliki »prej« in »potem« razlikujeta samo za valovanje koraka JPEG (do 2 ravni), tam ostane piksel potrjene slike. `final33.py` in `board33.py` pot `$W` izpeljeta iz svoje lege (brez vpisane poti).
- **Izhodi** `out_ph/final_m33/`, oznake `_predali_nagib_20_63`, `_predali_nagib_12`, `_predali_nagib_30`: `garaza_1080x2340<oznaka>.png`, `garaza_2160x4680<oznaka>.png`, `spremembe<oznaka>.png` (kje se slika 1080×2340 razlikuje od potrjene) in `check<oznaka>.json`.
- **Tabla**: `venv/bin/python -I ph/m33/board33.py` → `out_ph/prev/m33_predali_nagib.png` (1516×7819; prej in tri različice, povečava levega konca omarice, cele slike, karte sprememb, tabela preverjanj). Potrebuje še `ph/m33/o/m33_prej/garaza_2160x4680_prehod_1_temna_podlaga.png` (ni v repozitoriju; nastane s `final32.py` iz izrisa `m33_prej`, naredi ga tudi `final33.py`).
- **Preverjanja** (1 = 20,63° / 2 = 12° / 3 = 30°). Izpolnjeno pri vseh treh: izvirni piksli posnetka točni (487.402 pri 1×); velikosti; ICC; spremembe samo v pasu omare pri 1× (proti potrjeni sliki; zunaj pasu 0 pikslov) in pri 2× (proti izrisu »prej«, vrstice 3198–3819; potrjene slike 2160×4680 ni); nič novih pikslov ≥ 250 pri 2×. **Ni izpolnjeno do konca**: nič novih pikslov ≥ 250 pri 1× (v pasu omare jih je na potrjeni sliki 81, zdaj 88 / 337 / 72: sličica zadnje luči 57 / 58 / 72, svetli rob nad spodnjo vrsto 31 / 278 / 0, ročaj 0 / 1 / 0); ponovljena potrjena slika enaka shranjeni do piksla (20 pikslov, do 2 ravni, v odsevu stenske ure; končna slika jih vzame iz potrjene).
- **Kaj se v pasu omare spremeni poleg nagiba** (na tabli označeno v kartici »Povečano«): sprednje strani so svetlejše modre; obe vrsti se na levem in desnem koncu omarice končata prej (spodnja bolj), zato se vidi več temne stranice omare in med vrstama stopnička; svetli rob med vrstama je tanjši, pri 12° zelo svetel in meče rahel sij na srednji steber (pri 2×: 3148 pikslov, do 9 ravni; pri 20,63° 86 pikslov, do 1 ravni; pri 30° nič). Zlati rob omarice pri 2×: enak pri 20,63° in 30°, pri 12° 9 pikslov do 10 ravni. Zunaj pasu omare se ne spremeni nič (regali, stena, avto, glava, spodnji gumbi).
- **Izbira 14. 12.**: uporabnik je na tabli izbral 1 (20,63°).

## Sporočilo 34: izrisi, sestave in izhodi (14. 12.)
- **Izrisi** (v `$W`, `hi`, pripeta ura, po dva hkrati): `venv/bin/python -I ph/m34/q1.py a1,a1k,a1g,a2,a2k,a2g`. Vsi imajo `zt=20.63`, `ztc` kot `m33_zt20` in kavelj `ph/m34/post34.js` z nišo v zadnji steni (`"wall":{"back":{}}`); `a1` = `ra=0`, `a2` = `ra=0`, `rs=0.94`; pripona `k` / `g` = ozadje (stene, strop, nosilci, nebo, zunanjost) enobarvno črno / sivo, ospredje (regali s krili, steber dvigala; `keep` 53, 21, 20) ostane. Različica B: `venv/bin/python -I ph/m34/q2.py n,k,g m34_a1m '{"any":true}'` (kot `a1`, na zgornji polici izpade vsaka ploskev, ki sega nad polico: krila z oznakami in njihova stojala; `m34_a1n` s starim merilom je opuščen, ker so stojala ostala). Nastavitve vseh izrisov: `ph/m34/f/<ime>/opt.json`, `info.json`; surovi izrisi niso shranjeni (~48 MB na izris).
- **Sestavljanje**: `venv/bin/python -I ph/m34/comp34.py ph/m33/f/<izris> <oznaka> <mapa>/ bg=keep k=ph/m33/f/<izris>k g=ph/m33/f/<izris>g btn=0` = `final32.py` z enobarvno podlago (barva potrjene podlage pod omarico, 17, 25, 50) nad zgornjo črto regalov in brez koraka gumbov → `<mapa>/` (uporabljeno `ph/m34/o/a1A/`, `ph/m34/o/a2A/`, `ph/m34/o/a1Bm/`). Presaditev na potrjeno sliko: `venv/bin/python -I ph/m34/final34.py <mapa sestave> <oznaka sestave> <izris> <oznaka> out_ph/final_m34/`; vzame samo vrstice 0–1199 (1×) oziroma 0–2399 (2×), spodaj ostane potrjena slika (tam izris spremeni samo odsev regalov v avtu in na tleh).
- **Izhodi** `out_ph/final_m34/`: `_regali_ravno_1A` (privzeto: ena ravna vrsta v sedanji velikosti, krila ostanejo), `_regali_ravno_2A` (vrsta pomanjšana, vidita se njena konca), `_regali_ravno_1B` (kot 1A, brez kril z oznakami); vsak `garaza_1080x2340…`, `garaza_2160x4680…`, `spremembe…` in `check….json`.
- **Preverjanja** (1A / 2A / 1B): izvirni piksli posnetka točni; velikosti; ICC; potrjena 2160×4680 = sestava »prej« do piksla; spremembe samo v pasu in vse pojasnjene (izris, podlaga, gumba z bloki JPEG 16×16). Izpuščeno pod pasom (odsevi): 5146 / 26350 / 5146 pikslov, do 23 / 52 / 23 ravni (nad 8 ravni 217 / 5242 / 217). Ni izpolnjeno: nič novih pikslov ≥ 250 pri 1× (13 posamičnih pik, skupina do 5 pikslov; pri 2× nobena, torej prenihaj JPEG); pri 2× nič novih.
- **Ni omenjeno, a se spremeni** (označeno na tablah): niša v zadnji steni (v igri bi morala biti stena ~0,45 m bolj zadaj); pri 2 se vidita konca vrste (levo temna stena z orodjem in okvirjem z opozorilnimi črtami, desno siva stena); pri B izginejo krila z oznakami na zgornji polici. Možnost 3 (`ra=12.9`, pol manjši zasuk) ni ravna, zato je ni na tabli.

## Pravila
Brez logotipov, znamk, podjetij in imen oseb; generične barve. Kodo igre (prenos potrjenega dela) dela nova seja (odločitev 14. 12., točka 3); ta veja ostane samo slika.
