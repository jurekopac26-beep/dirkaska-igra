# Šipe po vozilih

Pravilo: ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem še ena; vse so razbite, preden je vozilo uničeno (`Core.PANE`, `js/core.js`). Vsaka skupina vozil doda samo svoje vrstice. Test: `tests/sipe-vsa-vozila.test.js`.

## Promet: kombi in prometna vozila (#2098 K214)

Mesto šipe: delež polovice dolžine vozila (spredaj +, zadaj −), izmerjen na zgrajeni karoseriji; leva in desna stran enaki. W vetrobran, R zadnja šipa, DL/DR šipi prednjih vrat, EL/ER šipi zadnjih vrat, QL/QR nepomični stranski šipi. Kombi (skupna lupina, `rdVanGeo`): VL/VD šipi vrat, TL/TD mali šipi pred njima, RL/RD šipi zadnjih vrat; razbita šipa se nariše na isti lupini (brez novega klica risanja). Majhno steklo v istem delu karoserije se razbije s šipo tega dela; trak stekla pod 0,05 m² (pasavec, vilorog, sova, bobak) ni šipa. Avtobus, tovornjaki in cisterne: niso del te naloge. Slike: veja `slike/sipe/kombi-promet-2412`, orodje `tools/trki/sipe-promet.mjs`.

| Vozilo | Dolžina (m) | Šip | Šipe in mesta | Vir |
|---|---|---|---|---|
| tf1 | 5.3 | 7 | W 0.65, VL 0.4, TL 0.6, VD 0.4, TD 0.6, RL -1, RD -1 | lupina prometa (PM_GEN) |
| adaks | 5.9 | 4 | W 0.41, R -0.98, DL 0.29, DR 0.29 | js/promet/adaks.js |
| agama | 5.3 | 6 | W 0.27, R -0.17, DL 0.14, QL -0.09, DR 0.14, QR -0.09 | js/promet/agama.js |
| aguti | 4 | 6 | W 0.28, R -0.92, DL 0.11, QL -0.4, DR 0.11, QR -0.4 | js/promet/aguti.js |
| aksolotl | 4.3 | 8 | W 0.29, R -1, DL 0.13, EL -0.25, QL -0.79, DR 0.13, ER -0.25, QR -0.79 | js/promet/aksolotl.js |
| aligator | 6 | 4 | W 0.41, R -1, DL 0.39, DR 0.39 | js/promet/aligator.js |
| alpaka | 4 | 6 | W 0.28, R -0.92, DL 0.11, QL -0.4, DR 0.11, QR -0.4 | js/promet/alpaka.js |
| anoa | 5.325 | 6 | W 0.26, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/anoa.js |
| ara | 4.65 | 8 | W 0.29, R -0.7, DL 0.12, EL -0.26, QL -0.52, DR 0.12, ER -0.26, QR -0.52 | js/promet/ara.js |
| argali | 3.74 | 6 | W 0.21, R -0.86, DL -0.02, QL -0.48, DR -0.02, QR -0.48 | js/promet/argali.js |
| arui | 5.3 | 6 | W 0.26, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/arui.js |
| bandikut | 4.58 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/bandikut.js |
| banteng | 5.3 | 6 | W 0.27, R -0.21, DL 0.15, QL -0.11, DR 0.15, QR -0.11 | js/promet/banteng.js |
| baribal | 5.4 | 6 | W 0.26, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/baribal.js |
| belka | 4.4 | 6 | W 0.45, R -0.98, DL 0.14, QL 0.44, DR 0.14, QR 0.44 | js/promet/belka.js |
| binturong | 5.3 | 6 | W 0.63, R -0.98, DL 0.5, QL -0.29, DR 0.5, QR -0.29 | js/promet/binturong.js |
| bivol | 4.4 | 6 | W 0.29, R -0.96, DL 0.19, QL -0.43, DR 0.19, QR -0.43 | js/promet/bivol.js |
| bobak | 4.15 | 6 | W 0.3, R -0.62, DL 0.13, EL -0.23, DR 0.13, ER -0.23 | js/promet/bobak.js |
| bober | 4.3 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/bober.js |
| bongo | 5.3 | 6 | W 0.28, R -0.38, DL 0.14, QL -0.19, DR 0.14, QR -0.19 | js/promet/bongo.js |
| bubal | 5.3 | 6 | W 0.25, R -0.38, DL 0.14, QL -0.19, DR 0.14, QR -0.19 | js/promet/bubal.js |
| caplja | 4.75 | 8 | W 0.3, R -0.96, DL 0.14, EL -0.25, QL -0.67, DR 0.14, ER -0.25, QR -0.67 | js/promet/caplja.js |
| cebelar | 4.6 | 8 | W 0.27, R -0.95, DL 0.14, EL -0.23, QL -0.64, DR 0.14, ER -0.23, QR -0.64 | js/promet/cebelar.js |
| cital | 4.14 | 8 | W 0.28, R -0.93, DL 0.08, EL -0.39, QL -0.54, DR 0.08, ER -0.39, QR -0.54 | js/promet/cital.js |
| damjak | 4.85 | 6 | W 0.28, R -0.59, DL 0.14, EL -0.19, DR 0.14, ER -0.19 | js/promet/damjak.js |
| delfin | 4.6 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/delfin.js |
| detel | 4.4 | 6 | W 0.45, R -0.98, DL 0.14, QL 0.41, DR 0.14, QR 0.41 | js/promet/detel.js |
| dihur | 4.28 | 8 | W 0.3, R -0.9, DL 0.14, EL -0.26, QL -0.57, DR 0.14, ER -0.26, QR -0.57 | js/promet/dihur.js |
| dikdik | 3.97 | 8 | W 0.3, R -0.94, DL 0.08, EL -0.35, QL -0.62, DR 0.08, ER -0.35, QR -0.62 | js/promet/dikdik.js |
| dingo | 4.37 | 8 | W 0.27, R -0.94, DL 0.14, EL -0.26, QL -0.62, DR 0.14, ER -0.26, QR -0.62 | js/promet/dingo.js |
| dromedar | 4.4 | 6 | W 0.45, R -0.98, DL 0.14, QL 0.41, DR 0.14, QR 0.41 | js/promet/dromedar.js |
| droplja | 5.38 | 6 | W 0.51, R -1, DL 0.49, QL -0.33, DR 0.49, QR -0.33 | js/promet/droplja.js |
| dugong | 6.3 | 6 | W 0.78, R -0.98, DL 0.51, QL -0.18, DR 0.51, QR -0.18 | js/promet/dugong.js |
| duhec | 3.5 | 6 | W 0.27, R -0.95, DL 0.11, QL -0.48, DR 0.11, QR -0.48 | js/promet/duhec.js |
| dzejran | 4.35 | 8 | W 0.25, R -0.92, DL 0.13, EL -0.22, QL -0.51, DR 0.13, ER -0.22, QR -0.51 | js/promet/dzejran.js |
| dzeren | 4.75 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.39, DR 0.1, QR -0.39 | js/promet/dzeren.js |
| ehidna | 5.33 | 6 | W 0.27, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/ehidna.js |
| elend | 5.3 | 6 | W 0.27, R -0.38, DL 0.14, QL -0.19, DR 0.14, QR -0.19 | js/promet/elend.js |
| emu | 5.3 | 6 | W 0.3, R -0.94, DL 0.12, QL -0.4, DR 0.12, QR -0.4 | js/promet/emu.js |
| fazan | 4.65 | 6 | W 0.21, R -0.62, DL 0.1, QL -0.28, DR 0.1, QR -0.28 | js/promet/fazan.js |
| fenek | 4.05 | 8 | W 0.28, R -0.92, DL 0.08, EL -0.39, QL -0.54, DR 0.08, ER -0.39, QR -0.54 | js/promet/fenek.js |
| flamingo | 5.5 | 4 | W 0.77, R 0.22, DL 0.54, DR 0.54 | js/promet/flamingo.js |
| fosa | 3.7 | 8 | W 0.3, R -0.96, DL 0.08, EL -0.35, QL -0.63, DR 0.08, ER -0.35, QR -0.63 | js/promet/fosa.js |
| galago | 3.6 | 8 | W 0.3, R -0.96, DL 0.08, EL -0.35, QL -0.63, DR 0.08, ER -0.35, QR -0.63 | js/promet/galago.js |
| galeb | 4.4 | 6 | W 0.39, R -0.98, DL 0.13, QL 0.39, DR 0.13, QR 0.39 | js/promet/galeb.js |
| gaur | 4.8 | 6 | W 0.36, R -0.96, DL 0.17, QL -0.46, DR 0.17, QR -0.46 | js/promet/gaur.js |
| gavial | 4.4 | 6 | W 0.33, R -0.67, DL 0.13, QL -0.29, DR 0.13, QR -0.29 | js/promet/gavial.js |
| gazela | 4.5 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/gazela.js |
| gekon | 4.05 | 8 | W 0.28, R -0.94, DL 0.08, EL -0.39, QL -0.53, DR 0.08, ER -0.39, QR -0.53 | js/promet/gekon.js |
| geneta | 4.3 | 8 | W 0.27, R -0.89, DL 0.14, EL -0.26, QL -0.59, DR 0.14, ER -0.26, QR -0.59 | js/promet/geneta.js |
| gepard | 4.3 | 8 | W 0.33, R -0.93, DL 0.09, EL -0.34, QL -0.58, DR 0.09, ER -0.34, QR -0.58 | js/promet/gepard.js |
| gibon | 6 | 1 | W 0.45 | js/promet/gibon.js |
| gnu | 5 | 6 | W 0.29, R -0.18, DL 0.13, QL -0.12, DR 0.13, QR -0.12 | js/promet/gnu.js |
| goral | 3.95 | 6 | W 0.28, R -0.92, DL 0.11, QL -0.4, DR 0.11, QR -0.4 | js/promet/goral.js |
| grizli | 5.4 | 6 | W 0.23, R -0.94, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/grizli.js |
| gvanako | 5.3 | 6 | W 0.27, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/gvanako.js |
| harza | 3.78 | 6 | W 0.28, R -0.92, DL 0.11, QL -0.4, DR 0.11, QR -0.4 | js/promet/harza.js |
| hermelin | 4.05 | 8 | W 0.28, R -0.92, DL 0.08, EL -0.39, QL -0.54, DR 0.08, ER -0.39, QR -0.54 | js/promet/hermelin.js |
| hijena | 5.4 | 6 | W 0.41, R -0.99, DL 0.13, QL -0.53, DR 0.13, QR -0.53 | js/promet/hijena.js |
| hrcek | 4.2 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/hrcek.js |
| ibis | 4.9 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/ibis.js |
| iguana | 4.45 | 6 | W 0.29, R -0.7, DL 0.13, EL -0.25, DR 0.13, ER -0.25 | js/promet/iguana.js |
| impala | 4.4 | 8 | W 0.3, R -0.96, DL 0.08, EL -0.35, QL -0.63, DR 0.08, ER -0.35, QR -0.63 | js/promet/impala.js |
| irbis | 4.9 | 6 | W 0.26, R -0.59, DL 0.13, EL -0.19, DR 0.13, ER -0.19 | js/promet/irbis.js |
| irvas | 4.8 | 8 | W 0.28, R -0.96, DL 0.08, EL -0.39, QL -0.64, DR 0.08, ER -0.39, QR -0.64 | js/promet/irvas.js |
| jak | 4.9 | 6 | W 0.79, R 0.19, DL 0.51, QL 0.23, DR 0.51, QR 0.23 | js/promet/jak.js |
| jazbec | 4.25 | 8 | W 0.32, R -0.89, DL 0.12, EL -0.36, QL -0.17, DR 0.12, ER -0.36, QR -0.17 | js/promet/jazbec.js |
| kajman | 5.5 | 4 | W 0.3, R -0.09, DL 0.13, DR 0.13 | js/promet/kajman.js |
| kakadu | 4.9 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/kakadu.js |
| kameleon | 4.5 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/kameleon.js |
| kamosika | 2.92 | 6 | W 0.27, R -0.95, DL -0.03, QL -0.51, DR -0.03, QR -0.51 | js/promet/kamosika.js |
| kanja | 4.8 | 6 | W 0.3, R -0.59, DL 0.14, EL -0.21, DR 0.14, ER -0.21 | js/promet/kanja.js |
| kapibara | 3.7 | 6 | W 0.3, R -0.96, DL 0.06, QL -0.5, DR 0.06, QR -0.5 | js/promet/kapibara.js |
| karakal | 4.45 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/karakal.js |
| karibu | 4.9 | 6 | W 0.23, R -0.6, DL 0.07, QL -0.29, DR 0.07, QR -0.29 | js/promet/karibu.js |
| kazuar | 5.2 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/kazuar.js |
| kenguru | 5.37 | 6 | W 0.29, R -0.39, DL 0.15, QL -0.2, DR 0.15, QR -0.2 | js/promet/kenguru.js |
| kiang | 4.8 | 6 | W 0.23, R -0.94, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/kiang.js |
| kljunas | 4.75 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/kljunas.js |
| klopotaca | 4.85 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/klopotaca.js |
| koala | 4.6 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/koala.js |
| koati | 4.4 | 8 | W 0.25, R -0.94, DL 0.12, EL -0.25, QL -0.56, DR 0.12, ER -0.25, QR -0.56 | js/promet/koati.js |
| kojot | 5.9 | 6 | W 0.27, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/kojot.js |
| korsak | 3.48 | 6 | W 0.8, R 0.08, DL 0.48, QL 0.13, DR 0.48, QR 0.13 | js/promet/korsak.js |
| krt | 3.6 | 6 | W 0.25, R -0.9, DL 0.1, QL -0.38, DR 0.1, QR -0.38 | js/promet/krt.js |
| kudu | 4.9 | 6 | W 0.28, R -0.94, DL 0.15, QL -0.46, DR 0.15, QR -0.46 | js/promet/kudu.js |
| kukabura | 4.4 | 8 | W 0.29, R -1, DL 0.13, EL -0.25, QL -0.8, DR 0.13, ER -0.25, QR -0.8 | js/promet/kukabura.js |
| kulan | 4.4 | 6 | W 0.28, R -0.59, DL 0.14, EL -0.19, DR 0.14, ER -0.19 | js/promet/kulan.js |
| kuskus | 4.6 | 6 | W 0.29, R -0.96, DL 0.19, QL -0.43, DR 0.19, QR -0.43 | js/promet/kuskus.js |
| kvezal | 5.3 | 6 | W 0.24, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/kvezal.js |
| kvol | 4.91 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/kvol.js |
| labod | 5 | 6 | W 0.45, R -0.98, DL 0.14, QL 0.37, DR 0.14, QR 0.37 | js/promet/labod.js |
| lama | 4 | 6 | W 0.3, R -0.94, DL 0.09, QL -0.45, DR 0.09, QR -0.45 | js/promet/lama.js |
| lamantin | 5.38 | 6 | W 0.51, R -1, DL 0.49, QL -0.33, DR 0.49, QR -0.33 | js/promet/lamantin.js |
| langur | 4.72 | 6 | W 0.24, R -0.67, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/langur.js |
| lasica | 4.35 | 6 | W 0.29, R -0.7, DL 0.13, EL -0.25, DR 0.13, ER -0.25 | js/promet/lasica.js |
| leming | 4.3 | 8 | W 0.27, R -0.94, DL 0.14, EL -0.26, QL -0.62, DR 0.14, ER -0.26, QR -0.62 | js/promet/leming.js |
| lemur | 4.3 | 8 | W 0.37, R -0.93, DL 0.09, EL -0.35, QL -0.59, DR 0.09, ER -0.35, QR -0.59 | js/promet/lemur.js |
| lenivec | 3.8 | 6 | W 0.31, R -0.96, DL 0.05, QL -0.52, DR 0.05, QR -0.52 | js/promet/lenivec.js |
| lori | 4 | 6 | W 0.74, R -0.97, DL 0.56, QL -0.28, DR 0.56, QR -0.28 | js/promet/lori.js |
| los | 4.75 | 6 | W 0.21, R -0.89, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/los.js |
| luskavec | 4.2 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/luskavec.js |
| magot | 3.6 | 8 | W 0.28, R -0.95, DL 0.08, EL -0.39, QL -0.53, DR 0.08, ER -0.39, QR -0.53 | js/promet/magot.js |
| makak | 3.4 | 6 | W 0.36, R -0.96, DL 0.17, QL -0.41, DR 0.17, QR -0.41 | js/promet/makak.js |
| manakin | 3.6 | 6 | W 0.28, R -0.93, DL 0.11, QL -0.4, DR 0.11, QR -0.4 | js/promet/manakin.js |
| mandarinka | 3.4 | 6 | W 0.33, R -0.96, DL 0.16, QL -0.41, DR 0.16, QR -0.41 | js/promet/mandarinka.js |
| manul | 4.4 | 8 | W 0.24, R -0.94, DL 0.12, EL -0.25, QL -0.59, DR 0.12, ER -0.25, QR -0.59 | js/promet/manul.js |
| marabu | 4 | 8 | W 0.3, R -0.9, DL 0.08, EL -0.35, QL -0.58, DR 0.08, ER -0.35, QR -0.58 | js/promet/marabu.js |
| maral | 4.5 | 6 | W 0.25, R -0.69, DL 0.13, EL -0.19, DR 0.13, ER -0.19 | js/promet/maral.js |
| medvedjica | 5.38 | 4 | W 0.54, R -1, DL 0.49, DR 0.49 | js/promet/medvedjica.js |
| mocerad | 4.95 | 6 | W 0.23, R -0.6, DL 0.07, QL -0.29, DR 0.07, QR -0.29 | js/promet/mocerad.js |
| mosusar | 4.67 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/mosusar.js |
| mravljincar | 4.7 | 8 | W 0.5, R -0.97, DL 0.2, EL -0.23, QL -0.71, DR 0.2, ER -0.23, QR -0.71 | js/promet/mravljincar.js |
| mroz | 5 | 6 | W 0.45, R -0.98, DL 0.14, QL 0.37, DR 0.14, QR 0.37 | js/promet/mroz.js |
| muflon | 4.2 | 6 | W 0.29, R -0.94, DL 0.12, QL -0.44, DR 0.12, QR -0.44 | js/promet/muflon.js |
| mungo | 3.8 | 6 | W 0.28, R -0.92, DL 0.11, QL -0.45, DR 0.11, QR -0.45 | js/promet/mungo.js |
| muntzak | 4.65 | 8 | W 0.29, R -0.7, DL 0.12, EL -0.26, QL -0.52, DR 0.12, ER -0.26, QR -0.52 | js/promet/muntzak.js |
| nandu | 4.15 | 8 | W 0.28, R -0.92, DL 0.08, EL -0.39, QL -0.53, DR 0.08, ER -0.39, QR -0.53 | js/promet/nandu.js |
| nilgaj | 4.58 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/nilgaj.js |
| njala | 4.4 | 8 | W 0.3, R -0.62, DL 0.08, EL -0.33, QL -0.15, DR 0.08, ER -0.33, QR -0.15 | js/promet/njala.js |
| nosan | 3.8 | 6 | W 0.79, R 0.19, DL 0.52, QL 0.23, DR 0.52, QR 0.23 | js/promet/nosan.js |
| nosorog | 5.3 | 6 | W 0.26, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/nosorog.js |
| numbat | 5.33 | 6 | W 0.26, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/numbat.js |
| ocelot | 4.25 | 6 | W 0.23, R -0.94, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/ocelot.js |
| okapi | 4.3 | 8 | W 0.33, R -0.93, DL 0.09, EL -0.35, QL -0.58, DR 0.09, ER -0.35, QR -0.58 | js/promet/okapi.js |
| oposum | 4.35 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/oposum.js |
| oribi | 4.1 | 8 | W 0.3, R -0.95, DL 0.08, EL -0.35, QL -0.63, DR 0.08, ER -0.35, QR -0.63 | js/promet/oribi.js |
| oriks | 4.95 | 6 | W 0.24, R -0.97, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/oriks.js |
| orka | 4.95 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/orka.js |
| orongo | 4.74 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/orongo.js |
| papiga | 3.6 | 6 | W 0.3, R -0.96, DL 0.15, QL -0.41, DR 0.15, QR -0.41 | js/promet/papiga.js |
| pasavec | 4.48 | 4 | W 0.32, R -0.19, DL 0.1, DR 0.1 | js/promet/pasavec.js |
| pavian | 4.5 | 8 | W 0.32, R -0.93, DL 0.09, EL -0.35, QL -0.59, DR 0.09, ER -0.35, QR -0.59 | js/promet/pavian.js |
| pekari | 5.2 | 4 | W 0.3, R -0.09, DL 0.13, DR 0.13 | js/promet/pekari.js |
| pizmovka | 5.15 | 6 | W 0.23, R -0.94, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/pizmovka.js |
| podlasica | 4.4 | 6 | W 0.45, R -0.98, DL 0.14, QL -0.46, DR 0.14, QR -0.46 | js/promet/podlasica.js |
| polh | 3.65 | 6 | W 0.3, R -0.96, DL 0.15, QL -0.41, DR 0.15, QR -0.41 | js/promet/polh.js |
| poskok | 5 | 6 | W 0.45, R -0.98, DL 0.14, QL -0.49, DR 0.14, QR -0.49 | js/promet/poskok.js |
| rakun | 4.6 | 6 | W 0.23, R -0.95, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/rakun.js |
| ratel | 3.8 | 8 | W 0.28, R -0.91, DL 0.08, EL -0.35, QL -0.58, DR 0.08, ER -0.35, QR -0.58 | js/promet/ratel.js |
| rosomah | 4.7 | 6 | W 0.29, R -0.94, DL 0.12, QL -0.45, DR 0.12, QR -0.45 | js/promet/rosomah.js |
| rusevec | 5.3 | 6 | W 0.27, R -0.39, DL 0.14, QL -0.2, DR 0.14, QR -0.2 | js/promet/rusevec.js |
| sajga | 3.5 | 6 | W 0.8, R -0.97, DL 0.48, QL -0.36, DR 0.48, QR -0.36 | js/promet/sajga.js |
| scurek | 2.7 | 6 | W 0.28, R -0.95, DL -0.03, QL -0.51, DR -0.03, QR -0.51 | js/promet/scurek.js |
| serau | 4.7 | 6 | W 0.36, R -0.96, DL 0.1, QL -0.41, DR 0.1, QR -0.41 | js/promet/serau.js |
| serval | 3.85 | 8 | W 0.3, R -0.91, DL 0.08, EL -0.35, QL -0.59, DR 0.08, ER -0.35, QR -0.59 | js/promet/serval.js |
| siamang | 4.455 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/siamang.js |
| sinica | 3.6 | 6 | W 0.3, R -0.96, DL 0.15, QL -0.41, DR 0.15, QR -0.41 | js/promet/sinica.js |
| skunk | 4.65 | 6 | W 0.23, R -0.6, DL 0.07, QL -0.29, DR 0.07, QR -0.29 | js/promet/skunk.js |
| slon | 4.8 | 6 | W 0.29, R -0.94, DL 0.15, QL -0.46, DR 0.15, QR -0.46 | js/promet/slon.js |
| sobolj | 4.7 | 8 | W 0.23, R -0.96, DL 0.12, EL -0.25, QL -0.64, DR 0.12, ER -0.25, QR -0.64 | js/promet/sobolj.js |
| sova | 6 | 4 | W 0.45, R -0.98, DL 0.13, DR 0.13 | js/promet/sova.js |
| sraka | 4.75 | 6 | W 0.23, R -0.95, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/sraka.js |
| srna | 4.45 | 6 | W 0.23, R -0.92, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/srna.js |
| storklja | 4.65 | 8 | W 0.31, R -0.94, DL 0.12, EL -0.35, QL -0.63, DR 0.12, ER -0.35, QR -0.63 | js/promet/storklja.js |
| surikata | 3.97 | 8 | W 0.34, R -0.95, DL 0.09, EL -0.39, QL -0.57, DR 0.09, ER -0.39, QR -0.57 | js/promet/surikata.js |
| suslik | 3.65 | 6 | W 0.3, R -0.96, DL 0.15, QL -0.41, DR 0.15, QR -0.41 | js/promet/suslik.js |
| svizec | 4.05 | 8 | W 0.32, R -0.94, DL 0.13, EL -0.37, QL -0.51, DR 0.13, ER -0.37, QR -0.51 | js/promet/svizec.js |
| tajpan | 4.71 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/tajpan.js |
| takin | 4.6 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/takin.js |
| tanuki | 3.4 | 6 | W 0.79, R 0.19, DL 0.52, QL 0.32, DR 0.52, QR 0.32 | js/promet/tanuki.js |
| tapir | 4.2 | 6 | W 0.29, R -0.94, DL 0.12, QL -0.45, DR 0.12, QR -0.45 | js/promet/tapir.js |
| tekunica | 3.6 | 6 | W 0.3, R -0.96, DL 0.15, QL -0.41, DR 0.15, QR -0.41 | js/promet/tekunica.js |
| tetrev | 3.74 | 6 | W 0.21, R -0.86, DL -0.02, QL -0.48, DR -0.02, QR -0.48 | js/promet/tetrev.js |
| tinamu | 4.8 | 8 | W 0.25, R -0.94, DL 0.12, EL -0.25, QL -0.62, DR 0.12, ER -0.25, QR -0.62 | js/promet/tinamu.js |
| tjulenj | 4.7 | 6 | W 0.24, R -0.67, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/tjulenj.js |
| topi | 4.6 | 8 | W 0.29, R -0.62, DL 0.08, EL -0.34, QL -0.15, DR 0.08, ER -0.34, QR -0.15 | js/promet/topi.js |
| tukan | 4.1 | 8 | W 0.27, R -0.94, DL 0.14, EL -0.26, QL -0.62, DR 0.14, ER -0.26, QR -0.62 | js/promet/tukan.js |
| tupaja | 3.995 | 6 | W 0.28, R -0.59, DL 0.14, EL -0.19, DR 0.14, ER -0.19 | js/promet/tupaja.js |
| valabi | 4.35 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/valabi.js |
| varan | 3.82 | 6 | W 0.29, R -0.94, DL 0.12, QL -0.44, DR 0.12, QR -0.44 | js/promet/varan.js |
| veverica | 4.05 | 6 | W 0.25, R -0.9, DL 0.1, QL -0.38, DR 0.1, QR -0.38 | js/promet/veverica.js |
| vihuhol | 4 | 8 | W 0.25, R -0.92, DL 0.12, EL -0.22, QL -0.51, DR 0.12, ER -0.22, QR -0.51 | js/promet/vihuhol.js |
| vikunja | 4.3 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/vikunja.js |
| vilorog | 5.6 | 4 | W 0.26, R -0.16, DL 0.07, DR 0.07 | js/promet/vilorog.js |
| volk | 4.65 | 6 | W 0.24, R -0.63, DL 0.13, EL -0.21, DR 0.13, ER -0.21 | js/promet/volk.js |
| vombat | 4.9 | 6 | W 0.23, R -0.94, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/vombat.js |
| vrabec | 4.5 | 6 | W 0.36, R -0.95, DL 0.13, QL -0.34, DR 0.13, QR -0.34 | js/promet/vrabec.js |
| wapiti | 5 | 6 | W 0.23, R -0.94, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/wapiti.js |
| zajec | 4.2 | 6 | W 0.24, R -0.94, DL 0.07, QL -0.45, DR 0.07, QR -0.45 | js/promet/zajec.js |
| zebra | 4.7 | 4 | W 0.58, R -0.92, DL 0.56, DR 0.56 | js/promet/zebra.js |
| zelva | 4.4 | 6 | W 0.29, R -0.96, DL 0.19, QL -0.43, DR 0.19, QR -0.43 | js/promet/zelva.js |
| zirafa | 5.38 | 6 | W 0.51, R -1, DL 0.49, QL -0.33, DR 0.49, QR -0.33 | js/promet/zirafa.js |
| zuber | 4.4 | 6 | W 0.23, R -0.93, DL 0.1, QL -0.4, DR 0.1, QR -0.4 | js/promet/zuber.js |
| zvizgac | 2.92 | 6 | W 0.31, R -0.96, DL 0.05, QL -0.52, DR 0.05, QR -0.52 | js/promet/zvizgac.js |
