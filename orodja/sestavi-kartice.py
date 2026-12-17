import sys
from PIL import Image, ImageFilter
for id in sys.argv[1:]:
    bg=Image.open(f'{id}-bg.jpg').convert('RGBA'); W,H=bg.size
    car=Image.open(f'{id}-car.png').convert('RGBA').resize((W,H),Image.LANCZOS)
    sh=Image.open(f'{id}-sh.png').convert('RGBA').resize((W,H),Image.LANCZOS)
    a=sh.split()[3].filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*0.6))
    sl=Image.new('RGBA',(W,H),(0,0,0,0)); sl.putalpha(a)
    out=Image.alpha_composite(Image.alpha_composite(bg,sl),car).convert('RGB')
    out.save(f'{id}.jpg',quality=94)
