"""把算好的圖併成 scene/junk-*.webp，座標表寫進 app/26zj2a-junk-atlas.js"""
import os,glob,json,math
from PIL import Image,ImageFilter,ImageEnhance
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');S='/tmp/bl/s/';B='/tmp/bl/b/';SC=R+'/scene/'
CROP={'i-gmask':(0,0,1,.34),'i-lamp':(0,.5,1,1),'b-aircon':(0,0,1,.74)}
PT={'h-tele':(.826,.155,.968,.205)}   # 貼圖上的真實商標：塗掉
MX={'h':230,'e':170,'b':330,'w':200,'i':124}   # 最長邊（像素）
T={};HH={}
for g,(groups,W) in {'hero':('hw',1024),'foe':('e',1024),'boss':('b',1024),'item':('i',1024)}.items():
    L=[]
    for q in groups:
        for f in sorted(glob.glob(f'{S}{q}-*.png')):
            k=os.path.basename(f)[:-4];m=Image.open(f).convert('RGBA');m=m.crop(m.getbbox())
            if k in CROP:c=CROP[k];m=m.crop((int(c[0]*m.width),int(c[1]*m.height),int(c[2]*m.width),int(c[3]*m.height)));m=m.crop(m.getbbox())
            z=MX[q]/max(m.size);m=m.resize((max(1,round(m.width*z)),max(1,round(m.height*z))),Image.LANCZOS);r,gg,b,a=m.split();c=Image.merge('RGB',(r,gg,b))
            if k in PT:q0=PT[k];bx=(round(q0[0]*m.width),round(q0[1]*m.height),round(q0[2]*m.width),round(q0[3]*m.height));c.paste(c.getpixel((bx[0]-1 if 0 else bx[2]-3,bx[3])),bx)
            c=ImageEnhance.Brightness(c).enhance(1.12);c=ImageEnhance.Color(c).enhance(1.12);m=Image.merge('RGBA',(*c.split(),a));L.append((k,m))
    L.sort(key=lambda q:-q[1].height);x=y=2;rh=0;P=[]
    for k,m in L:
        if x+m.width+2>W:x=2;y+=rh+3;rh=0
        P.append((k,m,x,y));x+=m.width+3;rh=max(rh,m.height)
    A=Image.new('RGBA',(W,y+rh+2));HH[g]=y+rh+2
    for k,m,x,y in P:A.paste(m,(x,y));T[k]=[g,x,y,m.width,m.height]
    A.save(f'{SC}junk-{g}.webp',quality=84,method=6);print(g,A.size,os.path.getsize(f'{SC}junk-{g}.webp')//1024,'KB')
for f in sorted(glob.glob(B+'*.png')):
    k=os.path.basename(f)[:-4];m=Image.open(f).convert('RGBA');w=m.width;big=Image.new('RGBA',(w*3,m.height));[big.paste(m,(i*w,0)) for i in range(3)]
    a=big.split()[3];c=big.convert('RGB').filter(ImageFilter.GaussianBlur(1.1));big=Image.merge('RGBA',(*c.split(),a));m=big.crop((w,0,w*2,m.height))
    if m.split()[3].getextrema()[0]>250:m=m.convert('RGB')
    m.save(f'{SC}junk-bg-{k}.webp',quality=80,method=6);print(k,m.size,m.mode,os.path.getsize(f'{SC}junk-bg-{k}.webp')//1024,'KB')
open(R+'/app/26zj2a-junk-atlas.js','w').write('/* 破銅爛鐵小隊：圖集座標（由 tools/junk3d/pack.py 產生，不要手改）：[哪一張,x,y,寬,高] */\nconst JKT='+json.dumps(T,separators=(',',':'))+',JKH='+json.dumps(HH,separators=(',',':'))+';\n')
