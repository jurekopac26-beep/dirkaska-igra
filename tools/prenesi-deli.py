#!/usr/bin/env python3
# Prenos zapisov delov iz starega docs/deli.md v docs/deli/<id>.md (22. 12. 2026: vsak avto ima svojo datoteko, #2103).
#
# NAVODILA (na veji avta, ko je #2103 na main; delovna mapa brez necommitanih sprememb)
#   git fetch origin main
#   git merge --no-commit --no-ff origin/main     (spor v docs/deli.md je pričakovan, razreši ga orodje; druge spore razreši sam)
#   python3 tools/prenesi-deli.py                 (--suho: samo izpiše, ničesar ne zapiše)
#   preglej izpis in `git diff HEAD -- docs/deli.md docs/deli`, nato node tests/deli-zapisi.test.js in git commit
#
# KAJ NAREDI
#   Vzame, kar je veja spremenila v docs/deli.md od skupnega prednika, in docs/deli.md sestavi na novo iz različice z main:
#     dodana vrstica avta (začne se z njegovim imenom, vrstica v tabeli ali podrejena alineja pod njegovo) -> docs/deli/<id>.md
#     popravljena vrstica -> tja, kjer je na main njena stara različica (enaka do znaka)
#     sprememba skupnega dogovora -> docs/deli.md
#   Avto brez datoteke jo dobi, z enako glavo kot drugi. Ponovni zagon ničesar ne podvoji (docs/deli.md pa vedno sestavi na novo:
#   ročne popravke te datoteke naredi šele po zadnjem zagonu).
#
# IZPIS (ena vrstica na spremembo)
#   PRENESENO, POPRAVLJENO, SKUPNO, ZE TAM   narejeno, enolično
#   PREGLEJ   narejeno, a mesto ni povsem zanesljivo (ali: veja je vrstico zbrisala, tu ostane): preveri
#   ROCNO     ni narejeno: celo besedilo je izpisano, vstavi ga sam. docs/deli.md potem ostane brez `git add`; izhod 1.
import argparse, difflib, os, re, subprocess, sys

STARA, MAPA = 'docs/deli.md', 'docs/deli/'
KATEGORIJE = {'mali': 'Mali avti', 'sportni': 'Športni', 'super': 'Superšportni', 'klasika': 'Klasika', 'reli': 'Reli', 'teren': 'Terenski',
              'dirkalni': 'Dirkalni', 'tovornjaki': 'Tovornjaki', 'elektricni': 'Električni', 'posebni': 'Posebni'}
TABELA = ['| Avto | Novi deli (razbijanje) | `krilo` | `zarometi` |', '|---|---|---|---|']


def git(*a, prazno=False):
    r = subprocess.run(['git', *a], capture_output=True, text=True, encoding='utf-8')
    if r.returncode:
        if prazno: return ''
        sys.exit('git ' + ' '.join(a) + ': ' + r.stderr.strip())
    return r.stdout


def zamik(v): return len(v) - len(v.lstrip(' '))
def jedro(v): return re.sub(r'^\s*(?:[-*] )?\s*', '', v).rstrip()   # besedilo brez zamika in znaka alineje
def tabela(v): return v.lstrip().startswith('|')


class Avti:
    def __init__(self):
        self.ime, self.kat, vzdevki = {}, {}, {}
        for ref in ('MERGE_HEAD', 'HEAD'):
            for v in git('grep', '-hE', r"id: '[a-z0-9-]+', name: .*cat: '", ref, '--', 'js/cars', prazno=True).split('\n'):
                m = re.search(r"\bid: '([\w-]+)', name: (?:'([^']+)'|\"([^\"]+)\"), cat: '(\w+)'", v)
                if m: self.ime[m[1]], self.kat[m[1]] = m[2] or m[3], m[4]
        for id, ime in self.ime.items():   # tudi ena beseda imena (BIZON, CISTERNA), če je samo njegova
            for b in ime.split():
                if len(b) >= 3 and b.isalpha(): vzdevki.setdefault(b, set()).add(id)
        self.vzdevki = {b: next(iter(i)) for b, i in vzdevki.items() if len(i) == 1}
        self.vzdevki.update({ime: id for id, ime in self.ime.items()})
        self.rx = '(' + '|'.join(re.escape(v) for v in sorted(self.vzdevki, key=len, reverse=True)) + r')(?!\w)'

    def na_zacetku(self, v):   # [id avtov, s katerimi se vrstica začne]
        t, idi = re.sub(r'^(?:\|\s*)?(?:\*\*)?', '', jedro(v)), []
        while True:
            m = re.match(self.rx, t)
            if not m: return idi
            if self.vzdevki[m[1]] not in idi: idi.append(self.vzdevki[m[1]])
            t = re.sub(r'^(?:\*\*)?(?:, (?:in )?| in | / |/)(?:\*\*)?', '', t[m.end():])

    def omenja(self, v):
        return sorted({id for b, id in self.vzdevki.items() if re.search(r'(?<!\w)' + re.escape(b[:max(4, len(b) - 1)]), v)})


class Prenos:
    def __init__(self):
        if not git('rev-parse', '-q', '--verify', 'MERGE_HEAD', prazno=True):
            sys.exit('Ni začete združitve. Najprej: git merge --no-commit --no-ff origin/main')
        baza = git('merge-base', 'HEAD', 'MERGE_HEAD').strip()
        if not git('ls-tree', 'MERGE_HEAD', MAPA): sys.exit('Združena veja (main) še nima mape docs/deli/ (#2103): ni kam prenesti.')
        if git('ls-tree', baza, MAPA):
            print('Veja razdelitev že ima: ni česa prenesti.'); sys.exit(0)
        self.avti = Avti()
        self.stare = git('show', f'{baza}:{STARA}').split('\n')
        self.moje = git('show', f'HEAD:{STARA}').split('\n')
        self.dat = {STARA: git('show', f'MERGE_HEAD:{STARA}').rstrip('\n').split('\n')}
        os.makedirs(MAPA, exist_ok=True)
        for f in sorted(os.listdir(MAPA)):
            if f.endswith('.md'):
                with open(MAPA + f, encoding='utf-8') as d: self.dat[MAPA + f] = d.read().rstrip('\n').split('\n')
                if any(v.startswith('<<<<<<< ') for v in self.dat[MAPA + f]): sys.exit(f'{MAPA}{f} ima nerazrešen spor: najprej ga razreši.')
        self.spremenjene, self.kje, self.stevci = set(), {}, {}   # kje: vrstica veje -> (datoteka, jedro)

    def povej(self, stanje, n, cilj, v, zakaj=''):
        self.stevci[stanje] = self.stevci.get(stanje, 0) + 1
        print(f'{stanje:<11} {STARA}:{n + 1} -> {cilj or "?"}{" (" + zakaj + ")" if zakaj else ""}: '
              + (jedro(v)[:90] + ('…' if len(jedro(v)) > 90 else '') if stanje != 'ROCNO' else '\n' + v))

    def najdi(self, v):   # [(datoteka, mesto)] vrstic z enakim jedrom
        return [(f, i) for f, vrste in self.dat.items() for i, x in enumerate(vrste) if jedro(x) == jedro(v)]

    def nova(self, id):
        ime, kat = self.avti.ime[id], KATEGORIJE.get(self.avti.kat[id], self.avti.kat[id])
        skupno = any(v.startswith('### ' + kat) for v in self.dat[STARA])
        self.dat[MAPA + id + '.md'] = [f'# {ime}: deli iz garaže', '', f'Kategorija: {kat}. Skupni dogovor: [`docs/deli.md`](../deli.md)'
                                       + (f'; kar velja za več avtov kategorije, je tam pod »{kat}«.' if skupno else '.')]

    def konec(self, f, i):   # za zadnjo vrstico, podrejeno vrstici i
        vrste, j = self.dat[f], i + 1
        while j < len(vrste) and vrste[j].strip() and zamik(vrste[j]) > zamik(vrste[i]): j += 1
        return j

    def vstavi(self, n, v, f, i=None, zam=0):
        vrste = self.dat[f]
        if tabela(v) and f != STARA:
            t = [k for k, x in enumerate(vrste) if tabela(x)]
            if not t:
                k = next(k for k, x in enumerate(vrste) if x.startswith('Kategorija:') or x.startswith('Skupni')) + 1
                vrste[k:k] = [''] + TABELA
                t = [k + 2]
            i = t[-1] + 1
        elif i is None:
            i = len(vrste)
            if not re.match(r'\s*[-*] |\s{2,}\S', vrste[-1]): vrste.append(''); i += 1
        vrste.insert(i, v.strip() if tabela(v) else ' ' * zam + v.strip())
        self.spremenjene.add(f)
        self.kje[n] = (f, jedro(v))

    def mesto(self, n):   # kje je zdaj vrstica veje n: (datoteka, mesto) ali None
        if n not in self.kje:
            m = self.najdi(self.moje[n])
            self.kje[n] = (m[0][0], jedro(self.moje[n])) if len(m) == 1 else None
        if not self.kje[n]: return None
        f, j = self.kje[n]
        return next(((f, i) for i, x in enumerate(self.dat[f]) if jedro(x) == j), None)

    def razdelek(self, n): return next((v[3:] for v in reversed(self.moje[:n]) if v.startswith('## ')), '')

    def dodana(self, n):
        v = self.moje[n]
        tam = self.najdi(v)
        if tam:
            self.kje[n] = (tam[0][0], jedro(v))
            return self.povej('ZE TAM', n, tam[0][0], v)
        if v.startswith('#'): return self.povej('ROCNO', n, None, v, 'naslov')
        prej = [k for k in range(n) if self.moje[k].strip()]
        stars = next((k for k in reversed(prej) if zamik(self.moje[k]) < zamik(v)), None) if zamik(v) else None
        if stars is not None and self.moje[stars].startswith('#'): stars = None
        pri = self.mesto(stars) if stars is not None else None
        idi = self.avti.na_zacetku(v)
        if len(idi) == 1 and (re.match(r'\s*[-*] ', v) or tabela(v) or not zamik(v)):
            f = MAPA + idi[0] + '.md'
            if f not in self.dat: self.nova(idi[0])
            if pri and pri[0] == f:
                self.vstavi(n, v, f, self.konec(*pri), zamik(self.dat[f][pri[1]]) + zamik(v) - zamik(self.moje[stars]))
            else: self.vstavi(n, v, f)
            if pri and pri[0] not in (f, STARA): return self.povej('PREGLEJ', n, f, v, 'na veji podrejena vrstici iz ' + pri[0])
            if not self.razdelek(n).startswith(('Drugi avti po kategorijah', 'KOLIBRI')): return self.povej('PREGLEJ', n, f, v, 'iz razdelka »' + self.razdelek(n) + '«')
            return self.povej('PRENESENO', n, f, v)
        if stars is not None:   # podrejena brez svojega avta: k vrstici nad njo
            if not pri: return self.povej('ROCNO', n, None, v, 'vrstica nad njo ni prenesena enolično')
            self.vstavi(n, v, pri[0], self.konec(*pri), zamik(self.dat[pri[0]][pri[1]]) + zamik(v) - zamik(self.moje[stars]))
            return self.povej('PREGLEJ' if pri[0] == STARA else 'PRENESENO', n, pri[0], v, 'pod skupno vrstico' if pri[0] == STARA else '')
        nad = next((k for k in reversed(prej) if not zamik(self.moje[k])), None)
        pri = self.mesto(nad) if nad is not None else None
        if not pri or pri[0] != STARA:
            return self.povej('ROCNO', n, None, v, ('več avtov: ' + ', '.join(idi)) if idi else 'ne začne se z imenom avta')
        self.vstavi(n, v, STARA, self.konec(*pri))
        omenja = self.avti.omenja(v)
        self.povej('PREGLEJ' if omenja else 'SKUPNO', n, STARA, v, 'omenja: ' + ', '.join(omenja) if omenja else '')

    def popravljena(self, s, n):
        stara, v = self.stare[s], self.moje[n]
        m, tam = self.najdi(stara), self.najdi(v)
        if tam:
            self.kje[n] = (tam[0][0], jedro(v))
            return self.povej('ZE TAM', n, tam[0][0], v)
        if len(m) != 1:
            blizu = max(((difflib.SequenceMatcher(None, stara[:400], x[:400]).ratio(), f) for f, vrste in self.dat.items() for x in vrste if len(x) > 40), default=(0, None))
            zakaj = f'stara vrstica je na main na {len(m)} mestih' if m else 'stare vrstice na main ni več (popravljena ali razdeljena)'
            return self.povej('ROCNO', n, blizu[1] if blizu[0] > 0.6 else None, v, zakaj)
        f, i = m[0]
        zn = re.match(r'\s*(?:[-*] )?', self.dat[f][i])[0]
        self.dat[f][i] = v.strip() if tabela(v) else zn + jedro(v)
        self.spremenjene.add(f)
        self.kje[n] = (f, jedro(v))
        self.povej('POPRAVLJENO', n, f, v)

    def zbrisana(self, s):
        v = self.stare[s]
        m = self.najdi(v)
        if v.strip() and m and jedro(v) not in {jedro(x) for x in self.moje}:
            self.stevci['PREGLEJ'] = self.stevci.get('PREGLEJ', 0) + 1
            print(f'PREGLEJ     {m[0][0]} (veja je vrstico zbrisala, tu ostane): {jedro(v)[:90]}…')

    def teci(self):
        dodane = []
        for op, a, b, c, d in difflib.SequenceMatcher(None, self.stare, self.moje, autojunk=False).get_opcodes():
            if op == 'equal': continue
            r, p = [i for i in range(a, b) if self.stare[i].strip()], []
            for n in range(c, d):
                if not self.moje[n].strip(): continue
                dodane.append(n)
                # popravljena: enako dolg začetek ali podobne besede (vrstice so dolge, zato po besedah)
                pod = [(difflib.SequenceMatcher(None, self.stare[i].split(), self.moje[n].split(), autojunk=False).ratio(), -i) for i in r]
                if pod and max(pod)[0] > 0.5: r.remove(-max(pod)[1]); p.append((n, -max(pod)[1]))
                else: p.append((n, None))
            for n, s in p: self.dodana(n) if s is None else self.popravljena(s, n)
            for s in r: self.zbrisana(s)
        return dodane


def main():
    p = argparse.ArgumentParser(description='Prenese zapise delov z veje avta v docs/deli/<id>.md (med združevanjem main; navodila v glavi datoteke).')
    p.add_argument('--suho', action='store_true', help='samo izpiše, ničesar ne zapiše')
    suho = p.parse_args().suho
    os.chdir(git('rev-parse', '--show-toplevel').strip())
    t = Prenos()
    dodane = t.teci()
    rocno = t.stevci.get('ROCNO', 0)
    # vsaka vrstica veje je v novih datotekah ali izpisana kot ROCNO
    manjka = sum(1 for n in dodane if not t.najdi(t.moje[n]))
    if manjka != rocno: sys.exit(f'NAPAKA: {manjka} vrstic veje ni v novih datotekah, izpisanih kot ROCNO pa {rocno}. Nič ni zapisano.')
    if not suho:
        for f in sorted(t.spremenjene | {STARA}):
            with open(f, 'w', encoding='utf-8', newline='\n') as d: d.write('\n'.join(t.dat[f]) + '\n')
        git('add', '--', *[f for f in sorted(t.spremenjene | {STARA}) if f != STARA or not rocno])
    print(f'{len(dodane)} spremenjenih vrstic: ' + (', '.join(f'{k} {v}' for k, v in t.stevci.items()) or 'nič') + (' (suho: nič zapisano)' if suho else ''))
    if rocno: print(f'Vrstice ROCNO vstavi sam, nato git add {STARA}.')
    sys.exit(1 if rocno else 0)


if __name__ == '__main__': main()
