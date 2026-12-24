# Šipe: vozila brez lastnega seznama, štiri skupine (K212, K213)

Vozila, ki so na izhodišču `osvezi/sipe-2412` uporabljala privzeti seznam štirih skupin (`js/core.js` PANES0): 212 (28 avtov, 184 prometnih). Vrstni red: `Core.MODELS`, nato `Core.PROMET`. Skupini 1 in 2: K212; skupini 3 in 4: K213.

Veljavni seznami vseh vozil: `docs/sipe-tabela.md`, »Vsa vozila«; tu je razdelitev K212/K213, enajst starih avtov po kodi (24. 12. 2026).

Predloge (šipe po karoseriji, kot jih reže izrisovalnik; `node tools/trki/sipe-seznam.mjs`):

| Predloga | Šipe |
|---|---|
| P8 | W R DL DR QL QR EL ER |
| P6 | W R DL DR QL QR |
| P6E | W R DL DR EL ER |
| P4 | W R DL DR |
| P1 | W |
| S4 | W R L D (stara karoserija brez kompleta: skupina stekla = ena šipa) |
| S3 | W L D (BURJA R7, TAIFUN LM: zadnjega stekla ni) |
| P0 | brez stekla: prazen seznam `sipe: []` (K219, `docs/sipe-skupno.md`) |

## Skupina 1 (53 vozil, K212)

| Vozilo | Datoteka | Predloga | lx šip |
|---|---|---|---|
| kaze | `js/core.js` | S4 | W 0.3, R -0.31, L -0.01 |
| vortex | `js/core.js` | P6 | W 0.25, R -0.62, DL 0.1, QL -0.27 |
| pico | `js/core.js` | P6 | W 0.3, R -0.79, DL -0.02, QL -0.44 |
| strega | `js/core.js` | P6 | W 0.3, R -0.76, DL 0.14, QL -0.31 |
| rally | `js/core.js` | S3 | W 0.28, L -0.3 |
| p206 | `js/core.js` | P6 | W 0.31, R -0.81, DL -0.02, QL -0.45 |
| formula | `js/core.js` | ogledali | ML 0.13 |
| lm | `js/core.js` | S3 | W 0.3, L 0.07 |
| muscle | `js/core.js` | S4 | W 0.11, R -0.63, L -0.13 |
| ev | `js/core.js` | S4 | W 0.26, R -0.27, L -0.08 |
| truck | `js/core.js` | S4 | W 0.26, R -0.33, L 0 |
| jezek | `js/cars/jezek.js` | P6 | W 0.34, R -0.5, DL 0.11, QL -0.41 |
| lisica | `js/cars/lisica.js` | P1 | W 0.17 |
| medved | `js/cars/medved.js` | P6 | W 0.39, R -0.9, DL 0.02, QL -0.62 |
| hrosc | `js/cars/hrosc.js` | P6 | W 0.35, R -0.53, DL 0.06, QL -0.19 |
| kozorog | `js/cars/kozorog.js` | P6 | W 0.19, R -0.57, DL 0.05, QL -0.26 |
| tiger | `js/cars/tiger.js` | P6 | W -0.12, R -0.63, DL -0.28, QL -0.44 |
| mravlja | `js/cars/mravlja.js` | P0 | brez stekla |
| sakal | `js/cars/sakal.js` | P6 | W 0.24, R -0.64, DL 0.06, QL -0.28 |
| merjasec | `js/cars/merjasec.js` | P6 | W 0.25, R -0.65, DL 0.12, QL -0.27 |
| kuna | `js/cars/kuna.js` | P6 | W 0.25, R -0.8, DL 0.01, QL -0.28 |
| ris | `js/cars/ris.js` | P6 | W 0.26, R -0.64, DL 0.1, QL -0.28 |
| vidra | `js/cars/vidra.js` | P6 | W 0.24, R -0.43, DL 0.02, QL -0.26 |
| tur | `js/cars/tur.js` | P6 | W 0.39, R -0.23, DL 0.23, QL -0.08 |
| zlatica | `js/cars/zlatica.js` | P6 | W 0.32, R -0.95, DL 0.12, QL -0.44 |
| mrmot | `js/cars/mrmot.js` | P6 | W 0.19, R -0.63, DL 0.07, QL -0.26 |
| hudournik | `js/cars/hudournik.js` | P0 | brez stekla |
| srsen | `js/cars/srsen.js` | P0 | brez stekla |
| adaks | `js/promet/adaks.js` | P4 | W 0.41, R -0.98, DL 0.29 |
| agama | `js/promet/agama.js` | P6 | W 0.27, R -0.17, DL 0.15, QL -0.09 |
| aguti | `js/promet/aguti.js` | P6 | W 0.28, R -0.92, DL 0.11, QL -0.4 |
| aksolotl | `js/promet/aksolotl.js` | P8 | W 0.29, R -1, DL 0.13, QL -0.79, EL -0.25 |
| aligator | `js/promet/aligator.js` | P4 | W 0.41, R -1, DL 0.39 |
| alpaka | `js/promet/alpaka.js` | P6 | W 0.28, R -0.92, DL 0.11, QL -0.4 |
| anoa | `js/promet/anoa.js` | P6 | W 0.26, R -0.39, DL 0.14, QL -0.2 |
| ara | `js/promet/ara.js` | P8 | W 0.29, R -0.7, DL 0.13, QL -0.52, EL -0.26 |
| argali | `js/promet/argali.js` | P6 | W 0.21, R -0.86, DL -0.02, QL -0.48 |
| arui | `js/promet/arui.js` | P6 | W 0.26, R -0.39, DL 0.14, QL -0.2 |
| bandikut | `js/promet/bandikut.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| banteng | `js/promet/banteng.js` | P6 | W 0.27, R -0.21, DL 0.15, QL -0.11 |
| baribal | `js/promet/baribal.js` | P6 | W 0.26, R -0.39, DL 0.14, QL -0.2 |
| belka | `js/promet/belka.js` | P6 | W 0.45, R -0.98, DL 0.14, QL 0.44 |
| binturong | `js/promet/binturong.js` | P6 | W 0.63, R -0.98, DL 0.5, QL -0.29 |
| bivol | `js/promet/bivol.js` | P6 | W 0.29, R -0.96, DL 0.19, QL -0.43 |
| bobak | `js/promet/bobak.js` | P8 | W 0.3, R -0.62, DL 0.14, QL -0.42, EL -0.23 |
| bober | `js/promet/bober.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| bongo | `js/promet/bongo.js` | P6 | W 0.28, R -0.38, DL 0.14, QL -0.19 |
| bubal | `js/promet/bubal.js` | P6 | W 0.25, R -0.38, DL 0.14, QL -0.19 |
| caplja | `js/promet/caplja.js` | P8 | W 0.3, R -0.96, DL 0.14, QL -0.67, EL -0.25 |
| cebelar | `js/promet/cebelar.js` | P8 | W 0.27, R -0.95, DL 0.14, QL -0.64, EL -0.23 |
| cital | `js/promet/cital.js` | P8 | W 0.28, R -0.93, DL 0.08, QL -0.54, EL -0.39 |
| damjak | `js/promet/damjak.js` | P6E | W 0.28, R -0.59, DL 0.14, EL -0.19 |
| delfin | `js/promet/delfin.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |

## Skupina 2 (53 vozil, K212)

| Vozilo | Datoteka | Predloga | lx šip |
|---|---|---|---|
| detel | `js/promet/detel.js` | P6 | W 0.45, R -0.98, DL 0.14, QL 0.41 |
| dihur | `js/promet/dihur.js` | P8 | W 0.3, R -0.9, DL 0.14, QL -0.57, EL -0.26 |
| dikdik | `js/promet/dikdik.js` | P8 | W 0.3, R -0.94, DL 0.08, QL -0.62, EL -0.35 |
| dingo | `js/promet/dingo.js` | P8 | W 0.27, R -0.94, DL 0.14, QL -0.62, EL -0.26 |
| dromedar | `js/promet/dromedar.js` | P6 | W 0.45, R -0.98, DL 0.14, QL 0.41 |
| droplja | `js/promet/droplja.js` | P6 | W 0.51, R -1, DL 0.49, QL -0.33 |
| dugong | `js/promet/dugong.js` | P6 | W 0.78, R -0.98, DL 0.51, QL -0.17 |
| duhec | `js/promet/duhec.js` | P6 | W 0.27, R -0.95, DL 0.11, QL -0.48 |
| dzejran | `js/promet/dzejran.js` | P8 | W 0.25, R -0.92, DL 0.13, QL -0.51, EL -0.22 |
| dzeren | `js/promet/dzeren.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.39 |
| ehidna | `js/promet/ehidna.js` | P6 | W 0.27, R -0.39, DL 0.15, QL -0.2 |
| elend | `js/promet/elend.js` | P6 | W 0.27, R -0.38, DL 0.15, QL -0.19 |
| emu | `js/promet/emu.js` | P6 | W 0.3, R -0.94, DL 0.12, QL -0.4 |
| fazan | `js/promet/fazan.js` | P6 | W 0.21, R -0.62, DL 0.1, QL -0.28 |
| fenek | `js/promet/fenek.js` | P8 | W 0.28, R -0.92, DL 0.08, QL -0.53, EL -0.39 |
| flamingo | `js/promet/flamingo.js` | P4 | W 0.77, R 0.22, DL 0.54 |
| fosa | `js/promet/fosa.js` | P8 | W 0.3, R -0.96, DL 0.08, QL -0.63, EL -0.35 |
| galago | `js/promet/galago.js` | P8 | W 0.3, R -0.96, DL 0.08, QL -0.63, EL -0.35 |
| galeb | `js/promet/galeb.js` | P6 | W 0.39, R -0.98, DL 0.13, QL 0.39 |
| gaur | `js/promet/gaur.js` | P6 | W 0.36, R -0.96, DL 0.17, QL -0.46 |
| gavial | `js/promet/gavial.js` | P6 | W 0.33, R -0.67, DL 0.13, QL -0.29 |
| gazela | `js/promet/gazela.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |
| gekon | `js/promet/gekon.js` | P8 | W 0.28, R -0.94, DL 0.08, QL -0.53, EL -0.39 |
| geneta | `js/promet/geneta.js` | P8 | W 0.27, R -0.89, DL 0.14, QL -0.59, EL -0.26 |
| gepard | `js/promet/gepard.js` | P8 | W 0.33, R -0.93, DL 0.09, QL -0.58, EL -0.34 |
| gibon | `js/promet/gibon.js` | P1 | W 0.45 |
| gnu | `js/promet/gnu.js` | P6 | W 0.29, R -0.18, DL 0.13, QL -0.12 |
| goral | `js/promet/goral.js` | P6 | W 0.28, R -0.92, DL 0.11, QL -0.4 |
| grizli | `js/promet/grizli.js` | P6 | W 0.23, R -0.94, DL 0.07, QL -0.45 |
| gvanako | `js/promet/gvanako.js` | P6 | W 0.27, R -0.39, DL 0.15, QL -0.2 |
| harza | `js/promet/harza.js` | P6 | W 0.28, R -0.92, DL 0.11, QL -0.4 |
| hermelin | `js/promet/hermelin.js` | P8 | W 0.28, R -0.92, DL 0.08, QL -0.54, EL -0.39 |
| hijena | `js/promet/hijena.js` | P6 | W 0.41, R -0.99, DL 0.13, QL -0.53 |
| hrcek | `js/promet/hrcek.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| ibis | `js/promet/ibis.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |
| iguana | `js/promet/iguana.js` | P6E | W 0.29, R -0.7, DL 0.13, EL -0.25 |
| impala | `js/promet/impala.js` | P8 | W 0.3, R -0.96, DL 0.08, QL -0.63, EL -0.35 |
| irbis | `js/promet/irbis.js` | P6E | W 0.26, R -0.59, DL 0.13, EL -0.19 |
| irvas | `js/promet/irvas.js` | P8 | W 0.28, R -0.96, DL 0.08, QL -0.64, EL -0.39 |
| jak | `js/promet/jak.js` | P6 | W 0.79, R 0.19, DL 0.51, QL 0.23 |
| jazbec | `js/promet/jazbec.js` | P8 | W 0.32, R -0.89, DL 0.12, QL -0.17, EL -0.36 |
| kajman | `js/promet/kajman.js` | P4 | W 0.3, R -0.09, DL 0.13 |
| kakadu | `js/promet/kakadu.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |
| kameleon | `js/promet/kameleon.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| kamosika | `js/promet/kamosika.js` | P6 | W 0.27, R -0.95, DL -0.03, QL -0.51 |
| kanja | `js/promet/kanja.js` | P6E | W 0.3, R -0.59, DL 0.14, EL -0.21 |
| kapibara | `js/promet/kapibara.js` | P6 | W 0.3, R -0.96, DL 0.06, QL -0.5 |
| karakal | `js/promet/karakal.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| karibu | `js/promet/karibu.js` | P6 | W 0.23, R -0.6, DL 0.07, QL -0.29 |
| kazuar | `js/promet/kazuar.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| kenguru | `js/promet/kenguru.js` | P6 | W 0.29, R -0.39, DL 0.15, QL -0.2 |
| kiang | `js/promet/kiang.js` | P6 | W 0.23, R -0.94, DL 0.07, QL -0.45 |
| kljunas | `js/promet/kljunas.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |

## Skupina 3 (53 vozil, K213)

| Vozilo | Datoteka | Predloga | lx šip |
|---|---|---|---|
| klopotaca | `js/promet/klopotaca.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| koala | `js/promet/koala.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| koati | `js/promet/koati.js` | P8 | W 0.25, R -0.94, DL 0.12, QL -0.56, EL -0.25 |
| kojot | `js/promet/kojot.js` | P6 | W 0.27, R -0.39, DL 0.14, QL -0.2 |
| korsak | `js/promet/korsak.js` | P6 | W 0.8, R 0.08, DL 0.49, QL 0.13 |
| krt | `js/promet/krt.js` | P6 | W 0.25, R -0.9, DL 0.1, QL -0.38 |
| kudu | `js/promet/kudu.js` | P6 | W 0.28, R -0.94, DL 0.15, QL -0.46 |
| kukabura | `js/promet/kukabura.js` | P8 | W 0.29, R -1, DL 0.13, QL -0.8, EL -0.25 |
| kulan | `js/promet/kulan.js` | P6E | W 0.28, R -0.59, DL 0.14, EL -0.19 |
| kuskus | `js/promet/kuskus.js` | P6 | W 0.29, R -0.96, DL 0.19, QL -0.43 |
| kvezal | `js/promet/kvezal.js` | P6 | W 0.24, R -0.39, DL 0.14, QL -0.2 |
| kvol | `js/promet/kvol.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| labod | `js/promet/labod.js` | P6 | W 0.45, R -0.98, DL 0.14, QL 0.37 |
| lama | `js/promet/lama.js` | P6 | W 0.3, R -0.94, DL 0.09, QL -0.45 |
| lamantin | `js/promet/lamantin.js` | P6 | W 0.51, R -1, DL 0.49, QL -0.33 |
| langur | `js/promet/langur.js` | P6E | W 0.24, R -0.67, DL 0.13, EL -0.21 |
| lasica | `js/promet/lasica.js` | P6E | W 0.29, R -0.7, DL 0.13, EL -0.25 |
| leming | `js/promet/leming.js` | P8 | W 0.27, R -0.94, DL 0.14, QL -0.62, EL -0.26 |
| lemur | `js/promet/lemur.js` | P8 | W 0.37, R -0.93, DL 0.09, QL -0.59, EL -0.35 |
| lenivec | `js/promet/lenivec.js` | P6 | W 0.31, R -0.96, DL 0.05, QL -0.52 |
| lori | `js/promet/lori.js` | P6 | W 0.74, R -0.97, DL 0.56, QL -0.28 |
| los | `js/promet/los.js` | P6 | W 0.21, R -0.89, DL 0.1, QL -0.4 |
| luskavec | `js/promet/luskavec.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| magot | `js/promet/magot.js` | P8 | W 0.28, R -0.95, DL 0.08, QL -0.53, EL -0.39 |
| makak | `js/promet/makak.js` | P6 | W 0.36, R -0.96, DL 0.17, QL -0.41 |
| manakin | `js/promet/manakin.js` | P6 | W 0.28, R -0.93, DL 0.11, QL -0.4 |
| mandarinka | `js/promet/mandarinka.js` | P6 | W 0.33, R -0.96, DL 0.16, QL -0.41 |
| manul | `js/promet/manul.js` | P8 | W 0.24, R -0.94, DL 0.12, QL -0.59, EL -0.25 |
| marabu | `js/promet/marabu.js` | P8 | W 0.3, R -0.9, DL 0.08, QL -0.58, EL -0.35 |
| maral | `js/promet/maral.js` | P6E | W 0.25, R -0.69, DL 0.13, EL -0.19 |
| medvedjica | `js/promet/medvedjica.js` | P4 | W 0.54, R -1, DL 0.49 |
| mocerad | `js/promet/mocerad.js` | P6 | W 0.23, R -0.6, DL 0.07, QL -0.29 |
| mosusar | `js/promet/mosusar.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |
| mravljincar | `js/promet/mravljincar.js` | P8 | W 0.5, R -0.97, DL 0.2, QL -0.71, EL -0.23 |
| mroz | `js/promet/mroz.js` | P6 | W 0.45, R -0.98, DL 0.14, QL 0.37 |
| muflon | `js/promet/muflon.js` | P6 | W 0.29, R -0.94, DL 0.12, QL -0.44 |
| mungo | `js/promet/mungo.js` | P6 | W 0.28, R -0.92, DL 0.11, QL -0.45 |
| muntzak | `js/promet/muntzak.js` | P8 | W 0.29, R -0.7, DL 0.13, QL -0.52, EL -0.26 |
| nandu | `js/promet/nandu.js` | P8 | W 0.28, R -0.92, DL 0.08, QL -0.53, EL -0.39 |
| nilgaj | `js/promet/nilgaj.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |
| njala | `js/promet/njala.js` | P8 | W 0.3, R -0.62, DL 0.08, QL -0.15, EL -0.33 |
| nosan | `js/promet/nosan.js` | P6 | W 0.79, R 0.19, DL 0.52, QL 0.23 |
| nosorog | `js/promet/nosorog.js` | P6 | W 0.26, R -0.39, DL 0.14, QL -0.2 |
| numbat | `js/promet/numbat.js` | P6 | W 0.26, R -0.39, DL 0.14, QL -0.2 |
| ocelot | `js/promet/ocelot.js` | P6 | W 0.23, R -0.94, DL 0.07, QL -0.45 |
| okapi | `js/promet/okapi.js` | P8 | W 0.33, R -0.93, DL 0.09, QL -0.58, EL -0.35 |
| oposum | `js/promet/oposum.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| oribi | `js/promet/oribi.js` | P8 | W 0.3, R -0.95, DL 0.08, QL -0.63, EL -0.35 |
| oriks | `js/promet/oriks.js` | P6 | W 0.24, R -0.97, DL 0.1, QL -0.4 |
| orka | `js/promet/orka.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| orongo | `js/promet/orongo.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| papiga | `js/promet/papiga.js` | P6 | W 0.3, R -0.96, DL 0.16, QL -0.41 |
| pasavec | `js/promet/pasavec.js` | P6 | W 0.32, R -0.19, DL 0.1, QL -0.16 |

## Skupina 4 (53 vozil, K213)

| Vozilo | Datoteka | Predloga | lx šip |
|---|---|---|---|
| pavian | `js/promet/pavian.js` | P8 | W 0.32, R -0.93, DL 0.09, QL -0.59, EL -0.35 |
| pekari | `js/promet/pekari.js` | P4 | W 0.3, R -0.09, DL 0.13 |
| pizmovka | `js/promet/pizmovka.js` | P6 | W 0.23, R -0.94, DL 0.07, QL -0.45 |
| podlasica | `js/promet/podlasica.js` | P6 | W 0.45, R -0.98, DL 0.14, QL -0.46 |
| polh | `js/promet/polh.js` | P6 | W 0.3, R -0.96, DL 0.15, QL -0.41 |
| poskok | `js/promet/poskok.js` | P6 | W 0.45, R -0.98, DL 0.14, QL -0.49 |
| rakun | `js/promet/rakun.js` | P6 | W 0.23, R -0.95, DL 0.07, QL -0.45 |
| ratel | `js/promet/ratel.js` | P8 | W 0.28, R -0.91, DL 0.08, QL -0.58, EL -0.35 |
| rosomah | `js/promet/rosomah.js` | P6 | W 0.29, R -0.94, DL 0.12, QL -0.45 |
| rusevec | `js/promet/rusevec.js` | P6 | W 0.27, R -0.39, DL 0.15, QL -0.2 |
| sajga | `js/promet/sajga.js` | P6 | W 0.8, R -0.97, DL 0.48, QL -0.36 |
| scurek | `js/promet/scurek.js` | P6 | W 0.28, R -0.95, DL -0.03, QL -0.51 |
| serau | `js/promet/serau.js` | P6 | W 0.36, R -0.96, DL 0.1, QL -0.41 |
| serval | `js/promet/serval.js` | P8 | W 0.3, R -0.91, DL 0.08, QL -0.59, EL -0.35 |
| siamang | `js/promet/siamang.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| sinica | `js/promet/sinica.js` | P6 | W 0.3, R -0.96, DL 0.16, QL -0.41 |
| skunk | `js/promet/skunk.js` | P6 | W 0.23, R -0.6, DL 0.07, QL -0.29 |
| slon | `js/promet/slon.js` | P6 | W 0.29, R -0.94, DL 0.15, QL -0.46 |
| sobolj | `js/promet/sobolj.js` | P8 | W 0.23, R -0.96, DL 0.12, QL -0.64, EL -0.25 |
| sova | `js/promet/sova.js` | P6 | W 0.45, R -0.98, DL 0.13, QL -0.1 |
| sraka | `js/promet/sraka.js` | P6 | W 0.23, R -0.95, DL 0.1, QL -0.4 |
| srna | `js/promet/srna.js` | P6 | W 0.23, R -0.92, DL 0.1, QL -0.4 |
| storklja | `js/promet/storklja.js` | P8 | W 0.31, R -0.94, DL 0.12, QL -0.63, EL -0.35 |
| surikata | `js/promet/surikata.js` | P8 | W 0.34, R -0.95, DL 0.09, QL -0.57, EL -0.39 |
| suslik | `js/promet/suslik.js` | P6 | W 0.3, R -0.96, DL 0.15, QL -0.41 |
| svizec | `js/promet/svizec.js` | P8 | W 0.32, R -0.94, DL 0.13, QL -0.51, EL -0.37 |
| tajpan | `js/promet/tajpan.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| takin | `js/promet/takin.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| tanuki | `js/promet/tanuki.js` | P6 | W 0.79, R 0.19, DL 0.52, QL 0.33 |
| tapir | `js/promet/tapir.js` | P6 | W 0.29, R -0.94, DL 0.12, QL -0.45 |
| tekunica | `js/promet/tekunica.js` | P6 | W 0.3, R -0.96, DL 0.16, QL -0.41 |
| tetrev | `js/promet/tetrev.js` | P6 | W 0.21, R -0.86, DL -0.02, QL -0.48 |
| tinamu | `js/promet/tinamu.js` | P8 | W 0.25, R -0.94, DL 0.12, QL -0.62, EL -0.25 |
| tjulenj | `js/promet/tjulenj.js` | P6E | W 0.24, R -0.67, DL 0.13, EL -0.21 |
| topi | `js/promet/topi.js` | P8 | W 0.29, R -0.62, DL 0.08, QL -0.15, EL -0.34 |
| tukan | `js/promet/tukan.js` | P8 | W 0.27, R -0.94, DL 0.14, QL -0.62, EL -0.26 |
| tupaja | `js/promet/tupaja.js` | P6E | W 0.28, R -0.59, DL 0.14, EL -0.19 |
| valabi | `js/promet/valabi.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| varan | `js/promet/varan.js` | P6 | W 0.29, R -0.94, DL 0.12, QL -0.44 |
| veverica | `js/promet/veverica.js` | P6 | W 0.25, R -0.9, DL 0.1, QL -0.38 |
| vihuhol | `js/promet/vihuhol.js` | P8 | W 0.25, R -0.92, DL 0.12, QL -0.51, EL -0.22 |
| vikunja | `js/promet/vikunja.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| vilorog | `js/promet/vilorog.js` | P6 | W 0.26, R -0.16, DL 0.07, QL -0.15 |
| volk | `js/promet/volk.js` | P6E | W 0.24, R -0.63, DL 0.13, EL -0.21 |
| vombat | `js/promet/vombat.js` | P6 | W 0.23, R -0.94, DL 0.1, QL -0.4 |
| vrabec | `js/promet/vrabec.js` | P6 | W 0.36, R -0.95, DL 0.13, QL -0.34 |
| wapiti | `js/promet/wapiti.js` | P6 | W 0.23, R -0.94, DL 0.07, QL -0.45 |
| zajec | `js/promet/zajec.js` | P6 | W 0.24, R -0.94, DL 0.07, QL -0.45 |
| zebra | `js/promet/zebra.js` | P4 | W 0.58, R -0.92, DL 0.56 |
| zelva | `js/promet/zelva.js` | P6 | W 0.29, R -0.96, DL 0.19, QL -0.43 |
| zirafa | `js/promet/zirafa.js` | P6 | W 0.51, R -1, DL 0.49, QL -0.33 |
| zuber | `js/promet/zuber.js` | P6 | W 0.23, R -0.93, DL 0.1, QL -0.4 |
| zvizgac | `js/promet/zvizgac.js` | P6 | W 0.31, R -0.96, DL 0.05, QL -0.52 |

Po predlogah: P0 3, P1 2, P4 7, P6 132, P6E 17, P8 44, S4 7.
