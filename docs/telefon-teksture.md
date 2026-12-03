# Telefon: manjše teksture na šibkih telefonih (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Na šibkih napravah (vzorec iz `js/menu-zemlja.js`: deviceMemory ≤ 4 ali maxTextureSize < 4096) teksture prog in obcestja v manjši ločljivosti, mipmape in omejena anizotropija. Cilj: manj pomnilnika GPU in manj zatikanja ob nalaganju; namizje nespremenjeno.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.

## Meritev (3. 12. 2026) in odločitev: ustavljeno

Profil Pixel 7 (Playwright, CPU ×4, programski WebGL), NIZKA, sence vklopljene. Pomnilnik = vse teksture v prizoru (širina × višina × 4 B, mipmape +⅓); nalaganje = od »Start« do prve slike.

| Proga | Tekstur | Pomnilnik | Ocena pri ½ za ≥1024 px | Nalaganje | Od tega prenos tekstur |
|---|---|---|---|---|---|
| pikes | 30 | 45,9 MB | ~14 MB | 24,8 s | 0,56 s |
| nring | 24 | 21,6 MB | ~10 MB | 27,2 s | 0,32 s |
| spa | 45 | 19,4 MB | ~10 MB | 18,0 s | 0,16 s |
| rbring | 50 | 24,8 MB | 10,3 MB | 49,6 s | 0,31 s |
| killar | 23 | 12,9 MB | 4,9 MB | 16,8 s | 0,10 s |
| tianmen | 23 | 15,6 MB | 7,6 MB | 15,5 s | 0,11 s |
| santoantao | 22 | 13,9 MB | 5,9 MB | 14,5 s | 0,12 s |

- **Čas nalaganja**: prenos tekstur je 0,7–2 % nalaganja; manjše teksture bi prihranile največ ~0,1–0,4 s (pod 1,5 %). Nalaganje gre v gradnjo geometrije, ne v teksture.
- **Pomnilnik**: prihranek običajno 8–15 MB, največ ~32 MB (pikes). Teksture 1024 px so skoraj vse napisni atlasi (table, znaki, START/FINISH), kjer polovična ločljivost poslabša berljivost.
- **Mipmape** že ima 90–96 % tekstur; anizotropija 8 je samo na skupnih (`Tex.all`), sprememba vpliva na hitrost vzorčenja, ne na pomnilnik, in je v programskem WebGL ni mogoče izmeriti.
- Pixel 7 (8 GB, `deviceMemory` 8, `maxTextureSize` ≥ 4096) po vzorcu iz `js/menu-zemlja.js` sploh ni šibka naprava.
- #1397 (`telefon/samodejna-kakovost`) nima zaznavanja šibke naprave (uporablja `pointer: coarse`), zato ni česa usklajevati.

**Odločitev seje**: pridobitev je majhna, koda ni spremenjena. Če se vrnemo: najprej meritev na pravi šibki napravi (4 GB) ali omejitev anizotropije na 2 na NIZKI, brez manjšanja napisnih atlasov.
