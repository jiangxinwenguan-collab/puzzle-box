"""火焰連續圖：24 格循環，輸出 tex/pig-fire.webp（6x4 格）"""
import numpy as np
from PIL import Image
from numpy.fft import rfftn,irfftn,fftfreq,rfftfreq
W,H,N=160,240,24; S=2; w,h=W//S*2,H//S*2
rng=np.random.default_rng(5)
def pn(per_y,sx,sy,st,seed):
    """三向週期雜訊 [t,y,x]"""
    r=np.random.default_rng(seed); a=r.standard_normal((N,per_y,W)); f=rfftn(a); T,Y,X=np.meshgrid(fftfreq(N)*N,fftfreq(per_y),rfftfreq(W),indexing='ij'); f*=np.exp(-(T/st)**2-(Y*sy)**2-(X*sx)**2); b=irfftn(f,s=a.shape); return b/b.std()
P=H; n1=pn(P,70,110,1.5,1); n2=pn(P,34,52,2.5,2); n3=pn(P,15,24,4,3); warp=pn(P,90,130,1.2,4)
yy,xx=np.mgrid[0:H,0:W]; v=1-(yy+.5)/H; u=(xx+.5)/W*2-1
def samp(n,t,sh): return np.roll(n[t],-int(round(sh)),0)   # 往上捲
L=[]
for t in range(N):
    q=t/N; k=samp(warp,t,q*P)*.10*v
    uu=np.clip(((u+k)*.5+.5)*W,0,W-1).astype(int)
    n=(samp(n1,t,q*P)*.50+samp(n2,t,q*P)*.32+samp(n3,t,2*q*P)*.20)[yy,uu]
    wd=.84*np.sqrt(np.clip(1-v,0,1))*(.55+.45*np.clip(v*7,0,1)); e=1-np.abs(u+k*.6)/np.maximum(wd,.02)
    d=np.clip(e,-1,1)*1.35-v*.95+.18+n*(.16+.62*v); d=np.clip(d,0,1.4)*np.clip((1-v)*5,0,1)*np.clip((1-np.abs(u))*9,0,1)
    a=np.clip(d*3.2,0,1)**1.1
    st=[(0,(150,14,4)),(.22,(236,52,8)),(.48,(255,138,20)),(.78,(255,214,76)),(1.1,(255,248,196))]
    c=np.stack([np.interp(d,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)],-1)
    b=np.clip(1-v*9,0,1)*.55*np.clip(e*2,0,1); c=c*(1-b[...,None])+np.array([120,170,255])*b[...,None]
    L.append(np.dstack([c,a*255]).clip(0,255).astype('uint8'))
A=Image.new('RGBA',(W*6,H*4))
for i,f in enumerate(L): A.paste(Image.fromarray(f),(i%6*W,i//6*H))
A.save('/home/user/puzzle-box/tex/pig-fire.webp',quality=86,method=6); B=Image.new('RGB',A.size,(50,14,20)); B.paste(A,(0,0),A); B.save('/tmp/s/fire.png')
