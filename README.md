# K1691: zatikanje na Ouninpohji in Tapiniju (31. 12. 2026)

Primerjava `main` db842f7e in #2477 6c07151b. Dirka 30 s, 12 avtov, 2 ponovitvi, oba kandidata merjena hkrati. Telefon: Pixel 7 leže, NIZKA, procesor 4× počasnejši. Namizje: 1920 × 1080, VISOKA.
**Merjen je samo glavni procesor, ne grafični čip.** Popravka K1590 (cenejši filter senc, manj prahu) razbremenita predvsem grafični čip, zato ju te številke ne pokažejo. Ouninpohja je zamrznjena (`test: true`): samo merjena.

## 1. `main` in #2477 (razpon dveh ponovitev; ms)

| primer | main: povp. / p99 / najdaljša / nad 33 ms | #2477: povp. / p99 / najdaljša / nad 33 ms |
|---|---|---|
| Ouninpohja, telefon, suho | 30,0–31,5 / 52–56 / 62–78 / 23–32 % | 29,0–30,2 / 51–56 / 66 / 21–24 % |
| Ouninpohja, telefon, dež | 28,8–31,3 / 51–57 / 63–88 / 20–30 % | 26,3–29,9 / 49–54 / 77–98 / 15–22 % |
| Ouninpohja, namizje, suho | 8,3–9,1 / 18 / 29–37 / 0–0,1 % | 8,8–9,2 / 18–19 / 27–35 / 0–0,1 % |
| Ouninpohja, namizje, dež | 9,0 / 18 / 24–28 / 0 % | 8,7–9,0 / 17–19 / 30–32 / 0 % |
| Tapini, telefon, suho | 20,2–20,7 / 41–45 / 66–74 / 3,5–4,4 % | 20,7–20,8 / 40–44 / 57–70 / 3,3–4,3 % |
| Tapini, telefon, dež | 20,0–21,4 / 40–41 / 63–79 / 2,4–3,2 % | 20,1–22,2 / 43 / 85–88 / 2,4–3,9 % |
| Tapini, namizje, suho | 6,2–6,4 / 15–16 / 23–26 / 0 % | 6,2 / 15–16 / 27–29 / 0 % |
| Tapini, namizje, dež | 6,0 / 15 / 25–29 / 0 % | 6,1–6,3 / 15–16 / 25–32 / 0 % |

Razlike so večinoma v mejah šuma. Smeti (GC): 30–127 ms na 30 s, ne v najdaljših sličicah. Med dirko se ne naloži nobena slika; geometrije gre na kartico 7–13 MB na 30 s, po malem.

## 2. Vzroki

- **A, novo v #2477, popravljeno:** v dežju se v prvi sličici dirke prevede senčilnik pljuska (`js/pljusk.js`): 10–22 ms na telefonu (sličica 77–98 ms), 5–9 ms na namizju. Na `main` ga ni.
- **B, `js/render.js`, tudi na `main`:** 15–46 ms med približno 3. in 5. sekundo: `adaptive` → `setDynScale` → `resize` → `renderer.setSize` (prilagoditev ločljivosti).
- **C, `js/render.js`, tudi na `main`, vse proge:** `sideNumSee` (vrstica 11143) in `blobBatch` (13293) vsako sličico kličeta `o.updateWorldMatrix(true, false)`. Ta gre do scene in jo označi kot premaknjeno, zato `worldMats` vsako sličico znova pomnoži vse matrike sveta: Ouninpohja okoli 6200, Tapini okoli 800. Varčevanje v `worldMats` tako ne deluje. Na Ouninpohji je to okoli četrtina časa sličice.

## 3. Popravek A (veja `popravek/zatikanje-ounin-tapini-k1691-3112`)

Mreža pljuska se naredi ob postavitvi dirke, zato se senčilnik prevede pred odštevanjem. Novih senčilnikov med dirko v dežju: **1 → 0** (Ouninpohja 3 od 3 ponovitev, Tapini 2 od 2). Povprečje in delež nad 33 ms se s tem ne spremenita; odpravljen je en sunek ob štartu.
`tests/browser/zatikanje-dirka.test.mjs`: na 6c07151b **rdeč (2 od 12)**, s popravkom zelen (12 od 12).

## 4. Predlog za C (samo poskus, ni pushan)

`js/render.js:3958`: `scene.autoUpdate = false; scene.matrixAutoUpdate = false;` (scena se nikoli ne premakne). Telefon, suho, hkratni pari:

| proga | s popravkom A | A in predlog C |
|---|---|---|
| Ouninpohja, povprečje (3 pari) | 32,2–35,3 ms | **25,5–26,6 ms** |
| Ouninpohja, nad 33 ms | 32–54 % | **11–14 %** |
| Tapini, povprečje (1 par) | 22,2 ms | 21,7 ms |

Preverjeno: v 300 sličicah (vsaka 30.) so vse matrike enake polnemu preračunu (Ouninpohja 62.680, Tapini 7162 primerjav, 0 razlik). Ni preverjeno: garaža, ponovitev, druge proge, slike.

Datoteke: `pred-popravkom/` (main in nova = 6c07151b), `po-popravku/` (nova = 6c07151b, pop = popravek A, pop2 = A in predlog C), `mer.mjs`, `mat3.mjs`, `mat4.mjs` (merilniki). Slik ni: videz se ne spremeni.
