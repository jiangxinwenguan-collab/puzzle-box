"""把一個資料夾的小圖排成一張看"""
import sys,glob
from PIL import Image,ImageDraw
L=[f for p in sys.argv[2].split(',') for f in sorted(glob.glob(p),key=lambda s:[int(x) if x.isdigit() else x for x in __import__('re').split(r'(\d+)',s)]) if not f.endswith('.n.png')];S=int(sys.argv[3]);W=int(sys.argv[4]);im=Image.new('RGB',(W*S,(len(L)+W-1)//W*S),(64,58,54))
for i,f in enumerate(L):q=Image.open(f).convert('RGBA').resize((S,S),3);im.paste(q,(i%W*S,i//W*S),q);ImageDraw.Draw(im).text((i%W*S+3,i//W*S+3),f.split('/')[-1][:-4],fill='white')
im.save(sys.argv[1],quality=85)
