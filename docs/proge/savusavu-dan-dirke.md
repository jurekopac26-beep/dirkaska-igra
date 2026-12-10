# Savusavu, Fidži: dan dirke

Kratka raziskava za elemente dneva dirke (UKAZ 15.55, #1627). Koda: `js/world-savusavu.js` (drugi del datoteke, za lastnim svetom proge; na osnovi #1256, proga 3,33 km); odločitev: `docs/vprasanja.md`, `dd-savusavu`.

## Ali obstajajo posnetki dirke ali zapore te ceste?

Ne. Javnih posnetkov ali slik dirke oziroma dneva zapore obalne ceste pri Savusavuju (Hibiscus Highway) nismo našli. Okolica je zato narejena po tem, kako se cesta na Fidžiju zapre za prireditev ali dela, po javnih opisih.

## Kako to izgleda na Fidžiju (po virih)

- Zaporo ceste za prireditev odobrijo cestna uprava, policija in občina; promet na zapori in ob obvozu vodi **policija** (policijski avto, policisti v temno modri uniformi).
- Glavne ceste se po navadi ne zaprejo v celoti, ampak za omejen čas in odsek, s policijskim spremstvom; obvestilo navaja ure in odsek.
- Začasna prometna ureditev v regiji (Fidži se opira na priročnike Nove Zelandije in Avstralije): **stožci**, **vodne ovire** (rdeče in bele plastične), **okrogel znak prepovedi** (bel z rdečim robom), delavci in reditelji v **rumenih ali oranžnih odsevnih jopičih**, rdeče-beli **trak** ob robu.
- Ob prizorišču manjši **beli ali barvni šotori** (3 × 3 m) z mizo, **kombi** in **pick-up** reditev; na kontrolnih točkah reditelj in vozilo.
- Gledalcev čim manj: osnovni svet že ima skupine na startu, cilju in kontrolnih točkah; ta datoteka ne doda nobenega gledalca, samo osebje (policisti, reditelji).

## Kaj je v igri

| | A skromno | B srednje | C polno (izbrano 9. 12.) |
|---|---|---|---|
| Zapori na obeh koncih (policija, znak, vodne ovire, 2 policista) | da | da | da |
| Stožci za startom in ciljem, reditelj | da | da | da |
| Šotor, kombi, pick-up, trak za startom in ciljem | | da | več |
| Kontrolne točke | reditelj | + pick-up, stožci | + pick-up, stožci |
| Trak na grebenu, strmini, pred ciljem; 4 reditelji več | | | da |

Obremenitev (`tools/obremenitev.mjs savusavu`, C proti brez): največ +1 klic risanja, do ~+10 tisoč oglišč (meje 300 in 900 tisoč). Na progi iz #1256 (10. 12.): največ 221 klicev in 722 tisoč oglišč, razlika +1 klic in do +20 tisoč oglišč (pri cilju). Fizika vožnje nespremenjena; elementi stojijo za ograjo (vsaj 0,3 m za črto ograje), na suhem in ravnem.

Zastavica: `PRIPOROCENO` in `NA_MAIN` v `js/world-savusavu.js`; po »ok« 9. 12. velja **C**, `NA_MAIN = true`. Ogled drugih: `?dandirke=A|B|C`, `0` skrije. Elementi so vidni v vseh načinih (tudi s prometom in policijo), kot pri Pikes Peaku.

Na progi iz #1256 (10. 12.): kjer lastno mesto ni na suhem ali je ob ustju stranske ulice (konec ceste ob zalivu), gre zapora do 12 m vzdolž ceste proti zaprti cesti, stožci ±1,5 m, znak tudi na drugo stran; greben (»Sleme · 82 m«, d = 1615) iz `def.names`, igrišče iz OSM. Narisanih 67 elementov, 8 izpuščenih (stožci in reditelj v gneči CP2, ena vrsta vodnih ovir pri cilju).

Slike (kamera za avtom, 60 m za startom in pri CP2, stara geometrija): `docs/slike/savusavu-dan-dirke/<A|B|C>-<60|1000>.webp`; izbrana C privzeto: `C-1.webp`. Na progi iz #1256 (`tools/shot.mjs savusavu --m 40,1400,3330`): `C-40.webp`, `C-1400.webp`, `C-3330.webp`.

## Viri in licence

- Mesta ob cesti: © OpenStreetMap contributors, ODbL 1.0 (že v `js/tracks/savusavu.js`).
- Opisi zapor na Fidžiju (le kot opis, brez prevzetih besedil ali slik), fijivillage.com:
  - https://fijivillage.com/news/Road-works-commence-along-Hibiscus-Highway-in-Savusavu-8xf4r5
  - https://ww3.fijivillage.com/news/Main-highways-will-not-be-closed-but-drivers-are-being-asked-to-cooperate-with-Police-when-escorting-duties-are-being-conducted-x8f4r5
  - https://www.fijivillage.com/news/Temporary-road-closure-of-Saint-Fort-Street-in-Suva-from-5pm-to-11pm-tomorrow-and-Friday-xfr584
- Začasna prometna ureditev (le kot opis): NZTA CoPTTM, https://www.nzta.govt.nz/resources/code-temp-traffic-management; Austroads, https://austroads.gov.au/network-operations/temporary-traffic-management/guide
- Brez Google Maps, Earth, Street View; brez imen prireditev, sponzorjev, znamk in oseb.
