import sys,re
V={
'Cl':"""{ id: 'rally', u: 655, v: 185, k: 'koca' }, { id: 'openroads', u: 1225, v: 188, k: 'vrh' },
    { id: 'circuit', u: 420, v: 430, k: 'tribuna' }, { id: 'street', u: 720, v: 560, k: 'mesto' }, { id: 'raceweek', u: 310, v: 720, k: 'kupola' }, { id: 'truck', u: 640, v: 890, k: 'skladisce' },
    { id: 'police', u: 1170, v: 420, k: 'policija' }, { id: 'school', u: 1390, v: 540, k: 'sola' }, { id: 'garage', u: 1180, v: 680, k: 'garaza' }, { id: 'dealer', u: 1380, v: 790, k: 'salon' },""",
'Cp':"""{ id: 'rally', u: 880, v: 210, k: 'koca' }, { id: 'openroads', u: 1170, v: 190, k: 'vrh' },
    { id: 'circuit', u: 820, v: 400, k: 'tribuna' }, { id: 'street', u: 840, v: 570, k: 'mesto' }, { id: 'raceweek', u: 830, v: 740, k: 'kupola' }, { id: 'truck', u: 840, v: 900, k: 'skladisce' },
    { id: 'police', u: 1110, v: 400, k: 'policija' }, { id: 'school', u: 1100, v: 560, k: 'sola' }, { id: 'garage', u: 1120, v: 700, k: 'garaza' }, { id: 'dealer', u: 1080, v: 940, k: 'salon' },""",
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
import os
k=os.environ.get('FOVK')
if k:
  p='js/kariera-atlas-zemljevid.js';s=open(p).read();o="Math.PI / 180) * 1.5)";assert o in s;open(p,'w').write(s.replace(o,"Math.PI / 180) * "+k+")"))
  # zatiči, odmiki in DX v pokončnem merilu sledijo zoomu (sc / (k/1.5))
  s=open(p).read();o="narrow = W < H, sc = H / 1080;";assert o in s
  open(p,'w').write(s.replace(o,"narrow = W < H, sc = H / 1080 / (narrow ? "+k+" / 1.5 : 1);").replace("const nx = m.el.classList.contains('nx'), pin = clamp((PIN[m.c.id] || 24) * sc,","const nx = m.el.classList.contains('nx'), pin = clamp((PIN[m.c.id] || 24) * sc * (narrow ? .55 : 1),"))
# Cp: gramozna serpentina (RALLY) in gorska (OPEN ROADS) gresta s kočo in vrhom, stisnjeni v pokončni pas
import re,sys
if len(sys.argv)>1 and sys.argv[1]=='Cp':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def tr(c,cu,ou,f):
    global s
    def rep(m):
      pts=re.sub(r'\[(-?\d+), (-?\d+)\]',lambda q:'[%d, %s]'%(round(cu+(int(q.group(1))-ou)*f),q.group(2)),m.group(2));return m.group(1)+pts
    s,n=re.subn(r"(c: '"+c+r"', p: )(\[\[.*?\]\])",rep,s);assert n>=1,c
  tr('gramoz',880,655,.6);tr('gora',1170,1225,.28);open(p,'w').write(s)
# pokončno: strmejša kamera (PITCH) in premik pogleda (DZ, svetovne enote proti jugu)
P=os.environ.get('PITCH')
if P:
  p='js/kariera-atlas-zemljevid.js';s=open(p).read()
  o="th = C.pitch * Math.PI / 180, narrow = W < H,";assert o in s,'th'
  s=s.replace(o,"narrow = W < H, th = (narrow ? "+P+" : C.pitch) * Math.PI / 180,")
  o="c.position.set(R.cx, C.dist * Math.sin(th), R.cz + C.dist * Math.cos(th));";assert o in s,'pos'
  s=s.replace(o,"c.position.set(R.cx, C.dist * Math.sin(th), R.cz + (narrow ? "+os.environ.get('DZ','0')+" : 0) + C.dist * Math.cos(th));")
  open(p,'w').write(s)
