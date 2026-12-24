# Silkeborg, Danska: raziskava kraja (dodelava, O-28-6/7)

[← Silkeborg](silkeborg.md) · 28. 11. 2026, biketraveler · samo viri spodaj; imen dirkališča, podjetij in prireditev ni.

## Lega in višina
- Dirkališče na odprti peščeni ravnici pri Resenbru, ~7 km vzhodno od Silkeborga (56,176° S, 9,660° V; OSM `leisure=sports_centre` w543915178, steza w102145330, w338068116).
- Višina 61,7 m (Copernicus DEM GLO-30), skoraj ravno: južna zanka ~3 m nižje (`SK_H`).
- Dolina reke Gudenå (OSM w27872575, širina 20 m) teče ~1–1,8 km severozahodno; most in pomoli ob reki pri Resenbru (OSM `man_made=bridge`, `pier`) so zunaj terena proge.

## Kamnina in tla
- Ledeniška pokrajina: dolina Gudenå je ~35 m globoka, na dnu ~15 m ledeniško-rečnega peska na miocenskih plasteh; ob robu doline pri Smingu in Resenbru terase iz faz taljenja ledu (GEUS Bulletin 35, 2016; fredninger.dk, Sminge Sø).
- Na terenu: pesek (OSM `natural=sand`, 9 ploskev ob stezi), resa (`natural=heath`, 2), grmovje (`natural=scrub`, 6), travniki (`landuse=grass`, 31). Igra: ploskve iz OSM in ESA WorldCover (že v `sk`, `lc`).

## Podnebje
- Zmerno, oceansko: letno ~8–8,6 °C, 720–810 mm padavin, najbolj moker mesec avgust. Uradne normale DMI za postajo Silkeborg niso bile dosegljive; ostaja odprto (tudi za zimo, PR #1087). Pregled 29. 11. 2026: `www.dmi.dk` in `opendataapi.dmi.dk` sta v omrežju seje zaprta, zato postajnih normal ni; državne normale 1991–2020 (8,7 °C, 759 mm) so samo iz povzetka iskanja, neprebrane pri viru, in videza ne določajo.
- Igra: pozno poletje, jasna severna svetloba, rahla meglica (`look`, ne spreminjam).

## Rastje
- Gozd ob progi: dve ploskvi `landuse=forest` v 450 m; vrsta listov ni označena. V 1,5 km: iglasto 2, mešano 1, listnato 0 (OSM `leaf_type`).
- **Bukov gozd okoli steze ni podprt z viri** (vrzel v `docs/dodelava-prog.md` ga omenja): OSM nima listnatega gozda v bližini; peščena resava je značilna za nasade bora in smreke z brezo (že v `SK_WOODS`). Ne dodajam.

## Voda
- **Jezer do 60 m od steze ni.** Najbližji: majhni ribniki (OSM `natural=water`, 30–60 m) 520–1000 m stran (w163507774, w255552997, w259669699/700) in potok Linå (w318509872) ~800 m vzhodno. Iz kamere za avtom niso vidni; jezera okoli Silkeborga so zahodno od mesta, zunaj terena. Ne dodajam. Pregled 29. 11. 2026 (OSM API, razdalja do najbližje točke steze): w255552997 23 × 55 m, 604 m; w259669700 35 × 37 m, 667 m; w259669699 18 × 19 m, 697 m; w163507774 60 × 38 m, 730 m. Kamera za avtom vidi ~100–150 m, zato ribnikov ni.

## Gradnja in obcestje
- V OSM ob stezi: 18 ograj (`barrier=fence`, mreža; že v `sk.fence`), en zid, stavbe (že v `sk.bld`), tri gomile iz bronaste dobe (`historic=archaeological_site`, že v `sk.mounds`). Severozahodno kamp, igrišča in vas Resenbro (zunaj 60 m).
- Varovalne ograje, gume in robniki na stezi v OSM niso označeni; ostajajo skupni graditelja `js/world-rbring.js`.

## Znamenitosti do 60 m
- Gomila ob Ovinku pri gomili, peščene zaplate v ovinkih, borovi nasadi ob Gozdnem ovinku, tribune (že v `names`, 11 krajev z vrsticami).

## Zvok
- **Napaka popravljena:** proga ni imela podnebja (ni v `GEO`), zato je zvok vzel privzeto 45° S in ~300 m, kar poleti pomeni škržate kot v Sredozemlju. Zdaj `PLACE.silkeborg = [56.18, 58]` v `js/sfx-okolje.js` (lega iz OSM, najnižja točka 61,7 − 3,8 m iz GLO-30): poleti zvečer črički, škržatov ni.
- **Lasten zvok: škrjanec (*Alauda arvensis*) nad resavo.** Na Danskem pogost gnezdilec odprte pokrajine (~660.000 parov, 2018), poje v letu od zgodnje pomladi do avgusta; dviga se ~½ minute, spušča malo hitreje, en let povprečno nekaj več kot 2 minuti, poje 50–80 m visoko. Petje je neprekinjeno, zlogi okoli 140 ms v pasu 2–6 kHz s kratkimi premori, več kot 300 različnih zlogov. V igri: dva škrjanca (bližji, daljši), zlogi 40–160 ms, premori 10–40 ms, nov let vsakih 20–60 s, ptica drsi čez nebo; samo nad odprtim (ne ob nasadih), poleti zjutraj in podnevi, ob mraku tišje (0,3), ponoči in v dežju ne. Glasnost kot druge podlage (~26 dB pod motorjem, `tests/browser/okolje.test.mjs`).

## Dan dirke
- Zastavne točke na zunanji strani ovinkov po Prilogi H mednarodnega športnega pravilnika (dva redarja v oranžnem, dva gasilna aparata po 6 kg, metla, lopata), za ograjo; v depoju šest belih šotorov s kombijem in prikolico, nasproti izvoza iz boksov belo intervencijsko vozilo z oranžno lučjo, na travnatih brežinah nekaj ljudi na zložljivih stolih (izbira uporabnika 14. 12., B). Brez napisov in znakov; vse v obstoječih kosih okolice (`js/world-silkeborg-dan.js`, različice `?skdan=A|B|C`, privzeta B). Viri: Priloga H in tri fotografije z Wikimedia Commons (glej »Zasluge« v `README.md`).

## Kaj je ta seja naredila
- Komentator: lastne vrstice za uvod in štart (`comm.intro`, `comm.go`); `js/game.js` jih na dirkališčih zdaj vzame iz `def.comm`, če jih proga ima (drugače skupne).

## Viri
- © OpenStreetMap contributors (ODbL 1.0): API 0.6, izsek 9,640–9,690° V, 56,163–56,190° S, 28. 11. 2026.
- Copernicus DEM GLO-30 (že v »Zasluge«); ESA WorldCover 2021 (CC BY 4.0).
- GEUS Bulletin 35 (2016), »Miocene deposits at Silkeborg, Jylland, and their influence on hydrology«: https://geusbulletin.org/index.php/geusb/article/view/4399
- Škrjanec: Den Store Danske (lex.dk), »sanglærke« (razširjenost na Danskem, čas petja); NABU (nabu.de), »Feldlerche« (višina petja); Dansk Ornitologisk Forenings Tidsskrift 1951 (pub.dof.dk/artikler/1535), opazovanja letov s petjem (trajanje dviga in spusta); članek v reviji Behavioral Ecology and Sociobiology, 2013 (doi 10.1007/s00265-013-1616-4) in članek v reviji PLOS ONE, 2013 (PMC3744454), zlogi in repertoar.
- Sminge Sø, fredninger.dk: https://www.fredninger.dk/wp-content/uploads/2016/11/Sminge_Soe.pdf
