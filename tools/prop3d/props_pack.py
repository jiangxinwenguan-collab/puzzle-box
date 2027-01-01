"""把 props.py、bld.py 算好的圖併成大張：python3 props_pack.py 看板資料夾 建築資料夾
→ scene/props.webp（2048 看板）、scene/props-b.webp（建築貼圖）、scene/props-b.bin（建築模型）、app/26q0-race-props.js（名稱、位置、大小）"""
import sys,glob,json,os,struct
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
ps,bs=sys.argv[1:3];root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');S=2048
# 算出來的圖偏暗或偏灰的，這裡調：(亮度倍率, 飽和度, 反差次方)
GR={'round':(1.7,1.15,.78,(.86,1.06,.8)),'pine':(1.9,1.1,.78,(.86,1.05,.95)),'pines':(1.9,.9,.72,(.96,1,1.06)),'maple':(1.5,1.1,.82),'bush':(1.55,1.15,.78,(.9,1.06,.85)),'grass':(1.7,1.2,.82,(.85,1.05,.7)),'fern':(1.35,1.1,.85),'lamp':(2.2,1,.7),'stump':(1.4,1.1,.85),'rock':(1.2,1,.9),'rock2':(1.25,1,.9),'rock4':(1.3,1,.85),'palm':(1.35,1.1,.85),'spike':(1.6,1.1,.8),'rock3':(1.6,1,.8),'crystal':(1.25,1.1,.85),'torch':(1.4,1.1,.85),'cactus':(1.3,1.1,.85),'snowman':(1.15,1,.9),'bones':(1.15,1,.9),'skull':(1.15,1,.9),'flower':(1.2,1.1,.9)}
def dil(a,n=12):
    """把邊緣顏色往透明處推開，縮小時邊緣才不會發黑"""
    c=a[:,:,:3].astype(np.float32);m=(a[:,:,3]>200).astype(np.float32);c*=m[:,:,None]
    for _ in range(n):
        k=np.zeros_like(m);q=np.zeros_like(c)
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,-1),(1,-1),(-1,1)):k+=np.roll(m,(dy,dx),(0,1));q+=np.roll(c,(dy,dx),(0,1))
        f=(m<.5)&(k>0);c[f]=q[f]/k[f][:,None];m=np.maximum(m,f)
    g=m<.5
    if g.any() and (~g).any():c[g]=c[~g].mean(0)
    return np.dstack([np.clip(c,0,255).astype(np.uint8),a[:,:,3]])
def shelf(L,W):
    """由大到小，放在目前天際線最低的地方"""
    sk=np.zeros(W,np.int32);P={}
    for k,w,h in sorted(L,key=lambda q:-max(q[1],q[2])*4-q[1]*q[2]*.01):
        b=None
        for x in range(0,W-w+1,4):
            y=int(sk[x:x+w].max());c=(y+h,y,x)
            if b is None or c<b:b=c
        P[k]=(b[2],b[1]);sk[b[2]:b[2]+w]=b[0]
    return P,int(sk.max())
def flame(im,cx,y0,w,h):
    a=np.array(im).astype(np.float32);H,W=a.shape[:2];yy,xx=np.mgrid[0:H,0:W];v=(y0-yy)/h;u=(xx-cx)/w
    for k,(s,t,c) in enumerate(((1,1,(255,84,12)),(.74,.84,(255,150,24)),(.5,.64,(255,214,90)),(.28,.42,(255,250,214)))):
        vv=np.clip(v/t,0,1);r=s*(.55*np.sqrt(np.clip(vv*6,0,1))*(1-vv)**.75+.06*np.sin(vv*9+k));d=np.clip((r-np.abs(u-.10*np.sin(vv*5.2)*vv))*w*.5,0,1)*(v>-.02)*(v/t<1)
        q=np.clip(a[:,:,3]/255+d,0,1);a[:,:,:3]=a[:,:,:3]*(1-d[...,None])+np.array(c)*d[...,None];a[:,:,3]=q*255
    return Image.fromarray(a.astype(np.uint8))
I={};J={}
for f in sorted(glob.glob(ps+'/*.png')):
    k=os.path.basename(f)[:-4];im=Image.open(f).convert('RGBA');w,h,y0,x0=json.load(open(f[:-4]+'.json'));g=GR.get(k) or GR.get(k.rstrip('0123456789'))
    if g:
        a=np.array(im).astype(np.float32);l=(a[:,:,:3]/255)**g[2]*g[0]*np.array(g[3] if len(g)>3 else (1,1,1),np.float32);m=l@np.array([.3,.59,.11],np.float32);l=m[...,None]+(l-m[...,None])*g[1];l=np.where(l>.8,.8+.2*np.tanh((l-.8)/.2),l);a[:,:,:3]=np.clip(l,0,1)*255;im=Image.fromarray(a.astype(np.uint8))
    if k=='torch':
        W,H=im.size;im=flame(im,W*.5,H*.415,W*.95,H*.42)
    bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox();W,H=im.size;px=w/W;c=im.crop(bb);I[k]=c;J[k]=[c.width*px,c.height*px,y0+(H-bb[3])*px,x0+((bb[0]+bb[2])/2-W/2)*px]
k=1.
while 1:
    L=[(q,int(c.width*k)+6,int(c.height*k)+6) for q,c in I.items()];P,h=shelf(L,S)
    if h<=S:break
    k*=.985
print('看板',len(I),'縮',round(k,2),'高',h);O=np.zeros((S,S,4),np.uint8);T={}
for q,c in I.items():
    w,g=int(c.width*k),int(c.height*k);a=np.zeros((g+6,w+6,4),np.uint8);a[3:3+g,3:3+w]=np.array(c.resize((w,g),Image.LANCZOS));a=dil(a);x,y=P[q];O[y:y+g+6,x:x+w+6]=a;j=J[q];T[q]=[x+3,y+3,w,g,round(j[0],2),round(j[1],2),round(j[2],2),round(j[3],2)]
Image.fromarray(O).save(root+'/scene/props.webp',quality=86,alpha_quality=90,exact=True,method=6)
BL={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob(bs+'/*.json')};kb=1.
while 1:  # 放不下就一起縮小一點
    Z={k:int(v['px']*kb) for k,v in BL.items()};P,h=shelf([(k,z,z) for k,z in Z.items()],S)
    if h<=S:break
    kb*=.98
H=S if h>1024 else 1024;print('建築貼圖高',h,'縮',round(kb,2));O=Image.new('RGB',(S,H));D=[];M={};off=0
for k in sorted(BL):
    px=Z[k];im=Image.open(f'{bs}/{k}.png').convert('RGBA');im=im if px==im.width else im.resize((px,px),Image.LANCZOS);a=np.array(im);a=dil(a,6)[:,:,:3].astype(np.float32)/255;a=np.clip(a**.9*1.06,0,1);O.paste(Image.fromarray((a*255).astype(np.uint8)),P[k]);v=np.fromfile(f'{bs}/{k}.f32',np.float32).reshape(-1,8);u=v.copy();u[:,6]=(v[:,6]*px+P[k][0])/S;u[:,7]=(v[:,7]*px+P[k][1])/H
    s=float(np.abs(u[:,:3]).max());q=np.zeros((len(u),8),np.int16);q[:,:3]=np.round(u[:,:3]/s*32767);q[:,3:6]=np.round(u[:,3:6]*32767);q[:,6:]=np.round(np.clip(u[:,6:],0,1)*32767);z,ix=np.unique(q,axis=0,return_inverse=True);assert len(z)<65536
    M[k]=[round(s,3),off,len(z),len(ix)];b=z.tobytes()+ix.reshape(-1).astype(np.uint16).tobytes();b+=b'\0'*(-len(b)%4);D.append(b);off+=len(b)
O.save(root+'/scene/props-b.webp',quality=88,method=6);open(root+'/scene/props-b.bin','wb').write(b''.join(D))
open(root+'/app/26q0-race-props.js','w').write("/* ===== 立體遊戲佈景、建築的位置表（tools/prop3d/props_pack.py 產生，不要手改） =====\n   s：看板 名稱→[圖上 x,y,w,h, 寬, 高, 底部高度, 左右偏移]（公尺）；b：建築 名稱→[縮放, 位元組位置, 頂點數, 索引數] */\nconst PRP={s:"+json.dumps(T,separators=(',',':')).replace('"',"'")+",b:"+json.dumps(M,separators=(',',':')).replace('"',"'")+"};\n")
for f in('props.webp','props-b.webp','props-b.bin'):print(f,os.path.getsize(root+'/scene/'+f)//1024,'KB')
print({k:v[3]//3 for k,v in M.items()})
