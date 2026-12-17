import sys,re
V={
'A':"""{ id: 'rally', u: 770, v: 200, k: 'koca' }, { id: 'openroads', u: 1180, v: 190, k: 'vrh' },
    { id: 'school', u: 800, v: 420, k: 'sola' }, { id: 'police', u: 810, v: 580, k: 'policija' }, { id: 'garage', u: 800, v: 740, k: 'garaza' },
    { id: 'circuit', u: 1130, v: 420, k: 'tribuna' }, { id: 'raceweek', u: 1120, v: 580, k: 'kupola' }, { id: 'street', u: 1120, v: 720, k: 'mesto' },
    { id: 'truck', u: 830, v: 920, k: 'skladisce' }, { id: 'dealer', u: 1030, v: 950, k: 'salon' },""",
'B':"""{ id: 'rally', u: 770, v: 200, k: 'koca' }, { id: 'openroads', u: 1180, v: 190, k: 'vrh' },
    { id: 'circuit', u: 1130, v: 400, k: 'tribuna' }, { id: 'street', u: 800, v: 520, k: 'mesto' }, { id: 'raceweek', u: 1120, v: 640, k: 'kupola' },
    { id: 'school', u: 800, v: 760, k: 'sola' }, { id: 'truck', u: 1140, v: 880, k: 'skladisce' },
    { id: 'garage', u: 810, v: 970, k: 'garaza' }, { id: 'police', u: 990, v: 820, k: 'policija' }, { id: 'dealer', u: 1060, v: 1020, k: 'salon' },""",
'C':"""{ id: 'rally', u: 770, v: 200, k: 'koca' }, { id: 'openroads', u: 1180, v: 190, k: 'vrh' },
    { id: 'circuit', u: 800, v: 400, k: 'tribuna' }, { id: 'street', u: 800, v: 560, k: 'mesto' }, { id: 'raceweek', u: 800, v: 720, k: 'kupola' }, { id: 'truck', u: 820, v: 900, k: 'skladisce' },
    { id: 'police', u: 1140, v: 400, k: 'policija' }, { id: 'school', u: 1140, v: 560, k: 'sola' }, { id: 'garage', u: 1150, v: 700, k: 'garaza' }, { id: 'dealer', u: 1100, v: 940, k: 'salon' },""",
}
p='js/kariera-atlas-svet.js';s=open(p).read()
a=s.index('const PLACES = [')+len('const PLACES = [');b=s.index('];   // (17. 12.: AIRFIELD')
s=s[:a]+'\n    '+V[sys.argv[1]]+'\n  '+s[b:];open(p,'w').write(s)
# 17. 12.: brez »★ 7/9 to CLUB« zgoraj (CLUB izbrisan)
p='js/kariera-atlas-zemljevid.js';s=open(p).read()
a=s.index("'<div class=\"atl-head\"><div class=\"atl-z\">");b=s.index("'<div class=\"atl-bar\">")
b=s.index("</div></div>",b)+len("</div></div>")
s=s[:a]+"'<div class=\"atl-head\">"+s[b:];open(p,'w').write(s)
