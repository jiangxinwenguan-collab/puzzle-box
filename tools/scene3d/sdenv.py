# 立體物件（SOLID）用的兩張小圖：sd-env＝攝影棚全景反光（4 種粗糙度直向疊成一張，開根號存），sd-det＝細紋（紅布料、綠灰泥、藍金屬刮痕）
# python sdenv.py brown_photostudio_02
import sys,os,numpy as np
import bpy
from PIL import Image
import fetch
name=sys.argv[1] if len(sys.argv)>1 else 'brown_photostudio_02'
im=bpy.data.images.load(fetch.hdri(name)); w,h=im.size
a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1,:,:3]
W,H=256,128
k=w//W; a=a[:H*k,:W*k].reshape(H,k,W,k,3).mean((1,3))
a/=np.average(a.mean(2),weights=np.cos((np.arange(H)+.5)/H*np.pi-np.pi/2)[:,None].repeat(W,1))  # 平均亮度＝1
th=(np.arange(H)+.5)/H*np.pi; ph=(np.arange(W)+.5)/W*2*np.pi
D=np.stack([np.sin(th)[:,None]*np.cos(ph),np.cos(th)[:,None].repeat(W,1),np.sin(th)[:,None]*np.sin(ph)],-1)
wt=np.sin(th)[:,None].repeat(W,1)
rows=[a]
for p in (220,36,6):  # 越來越霧
    s=2 if p>100 else 4; d=D[::s,::s].reshape(-1,3)
    src=D[::2,::2].reshape(-1,3); c=(a[::2,::2]*wt[::2,::2,None]).reshape(-1,3); ww=wt[::2,::2].reshape(-1)
    o=np.empty((len(d),3),np.float32)
    for i in range(0,len(d),512):
        q=np.maximum(0,d[i:i+512]@src.T)**p; o[i:i+512]=(q@c)/(q@ww)[:,None]
    o=o.reshape(H//s,W//s,3); rows.append(np.stack([np.asarray(Image.fromarray(o[...,j]).resize((W,H),Image.BICUBIC)) for j in range(3)],-1))
o=np.sqrt(np.clip(np.concatenate(rows),0,6)/6)
Image.fromarray((o*255).astype(np.uint8)).save('/tmp/bl/o/sd-env.webp',quality=92)
from PIL import ImageFilter,ImageDraw
def hp(t,sz=512,r=14,g=46):  # 去掉大片明暗，只留細紋，平均灰
    q=Image.open(fetch.tex(t,'1k')['d']).convert('L').resize((sz,sz),Image.LANCZOS); x=np.asarray(q,np.float32)
    t3=Image.fromarray(np.tile(x,(3,3)).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)); b=np.asarray(t3,np.float32)[sz:2*sz,sz:2*sz]
    d=x-b; return np.clip(128+d/d.std()*g*.6,0,255).astype(np.uint8)
R=np.random.default_rng(3); sc=Image.new('L',(1536,1536),128); d=ImageDraw.Draw(sc)
for i in range(1500):  # 刮痕：同一張鋪 3×3 再裁中間，邊緣才接得起來
    x,y=R.random(2)*512; an=R.normal(.35,.5); l=R.random()**3*150+8; v=int(128+R.normal(0,34)); X,Y=np.cos(an)*l,np.sin(an)*l
    for a_ in range(3):
        for b_ in range(3): d.line([x+a_*512,y+b_*512,x+a_*512+X,y+b_*512+Y],fill=v,width=1)
sc=np.asarray(sc.crop((512,512,1024,1024)))
Image.fromarray(np.stack([hp('rough_linen'),hp('white_plaster_02'),sc],-1)).save('/tmp/bl/o/sd-det.webp',quality=82)
