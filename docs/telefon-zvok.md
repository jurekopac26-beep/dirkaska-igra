# Telefon: zvok brez odvečnih glasov

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): čas sličice, najdaljše sličice.
2. `js/sfx.js`: zanke, ki so tiho (cviljenje, dež, veter, sirena …), ustavi ali odklopi, dokler niso potrebne; glasovi motorjev tekmecev na telefonu lažji. Zvok mora ostati enak.
3. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
4. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Izid (3. 12. 2026): ustavljeno brez kode

- Glavna nit (`tools/zatikanje-start.mjs`, 844×390, CPU 4×, 22 avtov), JS sličice povp./p95 (od tega zvok): Jezero 22,0/36,7 ms (1,1),
  Toskana 24,5/40,7 (1,1), Hakone 38,2/56,4 (2,5). Tihe zanke glavne niti skoraj ne obremenjujejo.
- Zvočna nit (Jezero): 120 ms/s; z odklopljenimi tihimi zankami 71 ms/s (−42 %), še brez 3 starih glasov tekmecev 33 ms/s (−73 %).
  Čas sličice se ne spremeni (v šumu ±10 %, tudi na 2 jedrih), ker zvočna nit teče na svojem jedru.
- Pridobitev pod ~5 %: tema ustavljena. Možna korist le baterija in toplota (odločitev Mateja).
- Opazka zunaj teme: Hakone ima konice `Sfx.update` 21–27 ms na glavni niti; vredno ločenega pregleda.

## Ton vozil (27. 12. 2026): nižji in polnejši

- Prošnja uporabnika: vozila naj zvenijo bolj kot pravi avti, z nizkimi toni. Vse ostane sintetizirano; fizika, vrtljaji in prestave nespremenjeni.
- `js/sfx.js`, ena vrstica `const TON = 'A'`: **A** nižje in polnejše (privzeto), **B** zelo globoko in grobo, **C** kot serijski cestni avto. Tabela
  `TONI` velja za obe vrsti glasov (stare `ENG` in nove `KITS`), za tekmece, promet in garažo; zvokov okolja ne spreminja.
- Telefonski zvočnik ne predvaja pod ~300 Hz, zato nizki ton nosijo tudi harmoniki 150–400 Hz. Glasnost med vožnjo je enaka kot prej (±1 dB; C
  1 dB, električni 2–3 dB tišji).
- Vozlišč Web Audio je 12–14 več na prizor (~+7 %, rally 226 → 248). Test: `tests/browser/zvok-nizki.test.mjs`.
