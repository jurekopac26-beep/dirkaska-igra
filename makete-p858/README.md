# Makete P858 (začasno, veja se izbriše)

Posnetki celega zaslona (dpr 2): `-pok` = pokonci 390×845, `-lez` = ležeče 844×390.

- `t3-zdaj`, `t3-A..F`: okno dogodkov (CIRCUIT). A–C prve makete; D velike kartice, E mreža ploščic, F vodoraven trak kart.
- `t2-A..C-prvic/potem`: osvetlitev SCHOOL ob prvem odprtju in pozneje.
- `t1-zdaj-pok`, `t1-A-pok` (`?atlas-narava=2`), `t1-B-pok` (prvi poskus vozlov, vrsti pod glavo), `t1-C-pok` (`?atlas-narava=3`, vrste enakomerno pod glavo), `t1-C-lez` (bajtno enak `zdaj-lez`): pokončna narava; koda makete je v `t1-C.patch` (ni v kodi veje).
- `zdaj-pok`, `zdaj-lez`: izhodišče (bc38defde).

Ponovitev iz korena repozitorija (t3/t2 samo vbrizgan CSS/JS, brez sprememb kode):

    node makete-p858/snap.mjs makete-p858/t3-D-pok.png 390 845 "atlas-pokoncno=n3&atlas-narava=1" --cap circuit --js makete-p858/t3-D.js
    node makete-p858/snap.mjs makete-p858/t3-D-lez.png 844 390 - --cap circuit --js makete-p858/t3-D.js

Za t1: `git apply makete-p858/t1-C.patch`, nato poizvedba `atlas-pokoncno=n3&atlas-narava=2` (ali `3`), brez `--cap`/`--js`.
