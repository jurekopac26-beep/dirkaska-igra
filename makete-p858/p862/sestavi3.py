# v19o: ozadje (2×, zmanjšano) + mehka senca + ostra kontaktna senca + avto (2×, LANCZOS); rahla barvna obdelava ozadja
import sys
from PIL import Image, ImageFilter, ImageEnhance, ImageChops
OW,OH=1280,720
for id in sys.argv[1:]:
    bg=Image.open(f'{id}-bg.jpg').convert('RGB')
    bg=ImageEnhance.Contrast(ImageEnhance.Color(bg).enhance(1.12)).enhance(1.06).convert('RGBA'); W,H=bg.size
    car=Image.open(f'{id}-car.png').convert('RGBA').resize((W,H),Image.LANCZOS)
    sh=Image.open(f'{id}-sh.png').convert('RGBA').resize((W,H),Image.LANCZOS).split()[3]
    soft=sh.filter(ImageFilter.GaussianBlur(W/150)).point(lambda v:int(v*0.55))
    core=sh.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(W/600)).point(lambda v:int(v*0.5))
    a=ImageChops.lighter(soft,core)
    sl=Image.new('RGBA',(W,H),(8,10,14,0)); sl.putalpha(a)
    out=Image.alpha_composite(Image.alpha_composite(bg,sl),car).convert('RGB').resize((OW,OH),Image.LANCZOS)
    out=out.filter(ImageFilter.UnsharpMask(radius=1.2,percent=40,threshold=2))
    out.save(f'{id}.jpg',quality=94)
