# Builds the style board and the compare board from the finals in out_ph/final2/ and the textures in ph/scr3/<k>/out/.
# usage: venv/bin/python -I ph/scr3/board/boards.py '<json>'
#  json: {"styles":["a","b","c"], "rec":"a", "lab":{"a":"..."}, "cap":{"a":"..."}, "capc":{"a":"..."}, "out":"out_ph/prev/", "dry":false}
import json, os, sys
W='/tmp/claude-0/s/637089665412/scratchpad/garaza-slika/'
sys.path.insert(0, W+'ph/scr3/board')
from boardlib import *
from PIL import Image
o=json.loads(sys.argv[1])
FD=W+o.get('fin','out_ph/final2/'); F2=FD+'garaza_2160x4680%s.png'; F1=FD+'garaza_1080x2340%s.png'
def fin2(tag): return F2%tag if not o.get('dry') else F2%'_test'
def fin1(tag): return F1%tag if not o.get('dry') else F1%'_test'
def tex(k,n):
    p=W+'ph/scr3/%s/out/%s.png'%(k,n)
    if o.get('dry') or not os.path.exists(p): p=W+('ph/screens/left.png' if n.startswith('wind') else 'ph/screens/right_A.png')
    return Image.open(p).convert('RGB')
SCN=tuple(o.get('scn',(0,2400,1240,2860)))      # 2x crop: both monitors on the shelf
def scene(tag): return Image.open(fin2(tag)).convert('RGB').crop(SCN)
def row(ims,width,gap=20,bg=CARD):
    n=len(ims); w=(width-gap*(n-1))//n
    rs=[im.resize((w,round(im.size[1]*w/im.size[0])),Image.LANCZOS) for im in ims]
    h=max(r.size[1] for r in rs); out=Image.new('RGB',(width,h),bg)
    for i,r in enumerate(rs): out.paste(r,(i*(w+gap),0))
    return out
def stack(ims,gap=20,bg=CARD):
    w=max(i.size[0] for i in ims); h=sum(i.size[1] for i in ims)+gap*(len(ims)-1)
    out=Image.new('RGB',(w,h),bg); y=0
    for i in ims: out.paste(i,(0,y)); y+=i.size[1]+gap
    return out
WID=1516; IN=WID-2*36-2*22
S=o['styles']; rec=o.get('rec'); LAB=o['lab']; CAP=o['cap']; CAPC=o.get('capc',{})
outd=W+o.get('out','out_ph/prev/'); os.makedirs(outd,exist_ok=True)
# 1) style board
cards=[]
for k in S:
    sc=scene('_'+k).resize((IN,round((SCN[3]-SCN[1])*IN/(SCN[2]-SCN[0]))),Image.LANCZOS)
    cards.append((LAB[k]+(' – moj predlog' if k==rec else ''), CAP[k], stack([sc,row([tex(k,'wind_ris'),tex(k,'below_ris')],IN)])))
B=board('Trije slogi zaslonov','Zgoraj ekrana na polici (izrez 2× slike), spodaj obe sliki zaslona v polni velikosti. Garaža in ohišji ekranov so v vseh treh enaki.',cards,WID,chosen=(S.index(rec) if rec in S else None),foot='Odgovor z eno črko: '+' / '.join(k.upper() for k in S)+'.')
B.save(outd+'slogi_zaslonov.png',optimize=True); print('slogi',B.size)
# 2) compare board
r=rec if rec in S else S[0]
now=Image.open(W+'ph/cmp/game_cmp_today.png').convert('RGB')
prop=Image.open(fin1('_'+r+'_primerjava')).convert('RGB')
cards=[('Klik na ⇄ Primerjaj','Levo: tako je zdaj v igri (okno čez garažo). Desno: predlog – primerjava kar na ekranih na polici; levi ekran ostane avto v garaži (RIS G), desni pokaže avto za primerjavo (MERJASEC V8). Slog '+r.upper()+'.',row([now,prop],IN,gap=24))]
for k in S:
    sc=scene('_'+k+'_primerjava').resize((IN,round((SCN[3]-SCN[1])*IN/(SCN[2]-SCN[0]))),Image.LANCZOS)
    cards.append((LAB[k]+' – primerjava', CAPC.get(k,'Levo RIS G (V GARAŽI), desno MERJASEC V8 (PRIMERJAVA).'), stack([sc,row([tex(k,'wind_ris_cmp'),tex(k,'wind_merjasec_cmp')],IN)])))
p2=[k for k in S if os.path.exists(F2%('_'+k+'_primerjava_spodaj')) and not o.get('dry')]
for k in p2:
    sc=scene('_'+k+'_primerjava_spodaj').resize((IN,round((SCN[3]-SCN[1])*IN/(SCN[2]-SCN[0]))),Image.LANCZOS)
    cards.append((LAB[k]+' – možnost P2: pogled od spodaj', 'Namesto vetra oba ekrana pokažeta avto od spodaj s podatki: RIS G 400 kW · 1.360 kg · 294 kW/t, MERJASEC V8 470 kW · 1.680 kg · 280 kW/t.', stack([sc,row([tex(k,'below_ris_cmp'),tex(k,'below_merjasec_cmp')],IN)])))
B=board('Primerjava na ekranih','Ko igralec klikne ⇄ Primerjaj, se garaža ne zatemni in okno se ne odpre: primerjava se pokaže na obeh ekranih. Oprijem 47 in dolžine črt so ponazoritev.',cards,WID,chosen=0,foot='Odgovor z eno besedo: P1 (veter na obeh ekranih) ali P2 (pogled od spodaj na obeh).' if p2 else None)
B.save(outd+'primerjava_na_ekranih.png',optimize=True); print('primerjava',B.size)
