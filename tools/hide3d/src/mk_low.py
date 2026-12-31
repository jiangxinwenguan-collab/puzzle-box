"""手機用的縮小版貼圖。用法：python mk_low.py <pk/mN> ...   每張圖集逐格縮小，格子之間不會互相滲色"""
import sys,json,os
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
S={'ad':(1024,640),'an':(512,320),'bd':(512,384),'bn':(512,256)};LM=2816
for d in sys.argv[1:]:
    n=0
    for k,(a,b) in S.items():
        im=Image.open(f'{d}/{k}.webp');im=im.convert('RGBA' if im.mode=='RGBA' else 'RGB');w,h=im.width//a,im.height//a;o=Image.new(im.mode,(w*b,h*b))
        for y in range(h):
            for x in range(w):o.paste(im.crop((x*a,y*a,x*a+a,y*a+a)).resize((b,b),Image.LANCZOS),(x*b,y*b))
        o.save(f'{d}/{k}-low.webp',quality=86,method=5,exact=True);n+=os.path.getsize(f'{d}/{k}-low.webp')
    im=Image.open(f'{d}/lm.webp');LM=im.width*11//16;im.resize((LM,LM),Image.BOX if 0 else Image.BILINEAR).save(f'{d}/lm-low.webp',quality=90,method=5,exact=True);n+=os.path.getsize(f'{d}/lm-low.webp')
    json.dump({k:v[1] for k,v in S.items()},open(f'{d}/low.json','w'));print(d,'low',round(n/1048576,2),'MB')
