# 把 archery.py 的光照＋位置合成天空、霧、太陽與調色：python -I archery_mix.py 場景 來源 輸出圖
import sys,math,numpy as np,cv2
K=sys.argv[1];D=sys.argv[2];OUT=sys.argv[3]
A=np.load(f'{D}/a{K}.npy');P=np.load(f'{D}/p{K}.npy');H,W=A.shape[:2]
CAM={'0':(0,-20,62,8.3),'1':(0,-10,34,9.5),'2':(0,-20,92,8)}[K]
t=math.tan(math.radians(26));y,x=np.mgrid[0:H,0:W];u=(x+.5-W/2)/(H/2)*t;v=-(y+.5-H/2)/(H/2)*t;p=math.radians(CAM[3]);c,s=math.cos(p),math.sin(p)
d=np.stack([u,c-v*s,s+v*c],-1);d/=np.linalg.norm(d,axis=-1,keepdims=True)
# 太陽/月亮的畫面位置：遊戲座標 (214,250)
gy=lambda Y:(Y+80)/720*H
sx,sy=214/400*W,gy(250);du=(sx-W/2)/(H/2)*t;dv=-(sy-H/2)/(H/2)*t;sun=np.array([du,c-dv*s,s+dv*c]);sun/=np.linalg.norm(sun);cs=np.clip(d@sun,-1,1)
HD={'0':('qwantani_sunset_puresky',.56,1.0),'1':('qwantani_moonrise_puresky',.3,1),'2':('kloofendal_misty_morning_puresky',.2,1)}[K];im=cv2.imread(f'/tmp/bl/hd/{HD[0]}.hdr',-1)[:,:,::-1];hh,hw=im.shape[:2]
az=np.arctan2(d[...,0],d[...,1]);el=np.arcsin(d[...,2]);mx=((az/(2*np.pi)+HD[1])%1*hw).astype('f');my=((.5-el/np.pi)*hh).astype('f');sk=cv2.remap(np.clip(im,0,30).astype('f'),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);sk=np.maximum(sk,0)
lu=sk@np.array([.3,.55,.15]);m=np.median(lu);cl=np.clip(lu/(cv2.GaussianBlur(lu.astype('f'),(0,0),W*.16)+1e-4),0,3)  # 雲的明暗
L=lambda h:np.array([(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)])
e=np.clip(el/math.radians(36),-.2,1)[...,None]
def grad(cs_):
    o=np.zeros((*e.shape[:2],3));
    for (a,c0),(b,c1) in zip(cs_,cs_[1:]):q=np.clip((e-a)/(b-a),0,1);q=q*q*(3-2*q);o=np.where((e>=a)|(a==cs_[0][0]),L(c0)*(1-q)+L(c1)*q,o)
    return o
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
an=np.arccos(cs)/math.radians(1)   # 離太陽幾度
if K=='0':
    sky=grad([(-.2,'#ffb070'),(.08,'#ffb56a'),(.3,'#f08a62'),(.6,'#a8587e'),(1,'#3c3a72')]);w=S(1.02,1.35,cl)[...,None]*.8;sky=sky*(1-w*.5)+w*(L('#ffd49a')*1.1*np.exp(-an/16)[...,None]+L('#ff8a70')*.75)*.75;sky*=(1-.35*S(.95,.7,cl))[...,None]
    sky+=L('#ffc070')[None,None]*(1.5*np.exp(-an/2.6)+.55*np.exp(-an/9))[...,None]+L('#fff4d0')*6*S(1.5,1.15,an)[...,None]
    fa,fb_=L('#e88a62')*.95,L('#ffc98a')*1.35;dens,hs=1/2300,90
elif K=='1':
    sky=grad([(-.2,'#7898c8'),(.1,'#587cb8'),(.35,'#2e4c8c'),(.65,'#172a5c'),(1,'#0a1434')]);w=S(1.0,1.4,cl)[...,None]*.5;sky=sky*(1-w*.3)+w*L('#9ab8e8')*(.25+1.1*np.exp(-an/9))[...,None]
    r=np.random.default_rng(3);st=np.zeros((H,W),'f')
    for _ in range(int(520)):a,b=r.random()*H*.62,r.random()*W;k=r.random()**5;cv2.circle(st,(int(b*16),int(a*16)),int((.45+.9*k)*W/800*16),float(.25+1.5*k),-1,cv2.LINE_AA,4)
    sky+=st[...,None]*np.array([.8,.9,1])*S(.12,.5,e)*(1-w)
    R=3.0;cy,cx=(y-sy),(x-sx);rr=np.hypot(cx,cy)/(H/2)*t/math.radians(1);import os
    mo=np.ones((H,W,3))*L('#f4f2e4')
    q=np.random.default_rng(9).standard_normal((H,W)).astype('f');g=sum((lambda b:b/b.std())(cv2.GaussianBlur(q,(0,0),W*f))*k for f,k in((.016,.6),(.006,.3),(.002,.15)));mo*=(.70+.32*S(-.9,.5,g))[...,None]*(1-.25*(rr/R)**4)[...,None]
    md=S(R+.06,R-.06,rr)[...,None];sky=sky+L('#a8c4f4')*(.7*np.exp(-np.maximum(rr-R,0)/2.2)+.28*np.exp(-np.maximum(rr-R,0)/9))[...,None];sky=sky*(1-md)+mo*.78*md
    fa,fb_=L('#4c6ca8')*.8,L('#8cacdc')*.95;dens,hs=1/4200,80
else:
    sky=grad([(-.2,'#dfe6dc'),(.1,'#e2e6d8'),(.35,'#b8d2d8'),(.7,'#84b2c8'),(1,'#5a90b4')]);w=S(.98,1.3,cl)[...,None]*.7;sky=sky*(1-w)+w*L('#fdf6e6')*1.05;sky*=(1-.12*S(.98,.75,cl))[...,None]
    sky+=L('#ffe9b8')[None,None]*(.9*np.exp(-an/3)+.4*np.exp(-an/12))[...,None]+L('#fffbe8')*3*S(1.7,1.0,an)[...,None]
    fa,fb_=L('#b4cccc')*.95,L('#f4e8c8')*1.15;dens,hs=1/1500,36
al=A[...,3:4];Q=P[...,:3]/np.maximum(P[...,3:4],.05);o=np.array(CAM[:3]);dist=np.linalg.norm(Q-o,axis=-1);z=Q[...,2]
# 高度霧：沿視線積分
f=lambda z:np.exp(-np.clip(z,-20,2000)/hs);dz=z-o[2];ih=np.where(np.abs(dz)>1,(f(np.full_like(z,o[2]))-f(z))*hs/np.where(np.abs(dz)>1,dz,1),f(z))
fog=1-np.exp(-dist*dens*(.35+(1.5 if K!='2' else 2.6)*ih));n=cv2.GaussianBlur(np.random.default_rng(1).standard_normal((H//8,W//8)).astype('f'),(0,0),W/110,sigmaY=W/420);n=cv2.resize(n/n.std(),(W,H),interpolation=cv2.INTER_CUBIC);fog=np.clip(fog*(1+.10*n*S(0,1,fog)),0,1)[...,None]
fc=fa+(fb_-fa)*(np.exp(-an/13))[...,None];rgb=A[...,:3]/np.maximum(al,.02);g=rgb*(1-fog)+fc*fog;im=sky*(1-al)+g*al
# 光暈、調色
b=np.clip(im-.75,0,4).astype('f');im=im+cv2.GaussianBlur(b,(0,0),W/28)*.30+cv2.GaussianBlur(b,(0,0),W/90)*.2
im*={'0':1.0,'1':1.15,'2':.92}[K];a,b_,c_,d_,e_=2.2,.05,2.0,.6,.16;im=np.clip(im*(a*im+b_)/(im*(c_*im+d_)+e_),0,1)**(1/2.2);l=im.mean(-1,keepdims=True);im=np.clip(l+(im-l)*{'0':1.06,'1':1.05,'2':1.08}[K],0,1)
im+=np.random.default_rng(2).normal(0,.004,im.shape);cv2.imwrite(OUT,(np.clip(im,0,1)[...,::-1]*255+.5).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,95]);print('OK',OUT)
