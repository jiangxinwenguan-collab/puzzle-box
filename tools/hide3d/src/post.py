# 光照圖去雜點＋壓縮、反射環境做成八面體多層模糊：python post.py m0
import sys,os,math,numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=ROOT+'/out/'+sys.argv[1]+'/';RG=16.
enc=lambda v:(np.clip(v/RG,0,1)**(1/2.4)*255+.5).astype(np.uint8)
lm=np.load(O+'lm.npy')[::-1].astype(np.float32)
def den(a,it=2,s=.10):
    """邊緣保留的小範圍平滑（在對數亮度裡比較）"""
    for k in range(it):
        L=np.log(a.mean(2)+.02);S=np.zeros_like(a);W=np.zeros_like(L);r=1+k
        for dy in(-r,0,r):
            for dx in(-r,0,r):
                q=np.roll(a,(dy,dx),(0,1));l=np.roll(L,(dy,dx),(0,1));w=np.exp(-((l-L)/s)**2)*(.6 if dx or dy else 1.);w[a.sum(2)==0]=0;S+=q*w[...,None];W+=w
        a=np.where(W[...,None]>0,S/np.maximum(W,1e-6)[...,None],a)
    return a
lm=den(lm);Image.fromarray(enc(lm)).save(O+'lm.webp',quality=88,method=6)
env=np.load(O+'env.npy')[::-1].astype(np.float32);H,W=env.shape[:2]   # 第 0 列=天頂
def dirs(w,h):
    y,x=np.mgrid[0:h,0:w];t=(y+.5)/h*math.pi;p=(x+.5)/w*2*math.pi;return np.stack([np.sin(t)*np.sin(p-math.pi),np.sin(t)*np.cos(p-math.pi),np.cos(t)],-1),np.sin(t)
def octd(z):
    y,x=np.mgrid[0:z,0:z];u=(x+.5)/z*2-1;v=(y+.5)/z*2-1;n=np.stack([u,v,1-np.abs(u)-np.abs(v)],-1);m=n[...,2]<0;a=(1-np.abs(v))*np.where(u>=0,1,-1);b=(1-np.abs(u))*np.where(v>=0,1,-1);n[...,0]=np.where(m,a,u);n[...,1]=np.where(m,b,v);return n/np.linalg.norm(n,axis=-1,keepdims=True)
out=np.zeros((512,256,3),np.float32);y0=0
import itertools
D,sw=dirs(128,64);sm=env.reshape(64,H//64,128,W//128,3).mean((1,3));D=D.reshape(-1,3);C=np.minimum(sm.reshape(-1,3),12);sw=sw.ravel()
for lv,z in enumerate((256,128,64,32,16,8)):
    n=octd(z)
    if lv==0:
        t=np.arccos(np.clip(n[...,2],-1,1))/math.pi*H-.5;p=((np.arctan2(n[...,0],n[...,1])+math.pi)/(2*math.pi)*W-.5);r=0
        for oy,ox in itertools.product((-.5,.5),(-.5,.5)):
            a,b=t+oy*1.5,p+ox*1.5;r=r+env[np.clip(np.round(a).astype(int),0,H-1),np.round(b).astype(int)%W]
        c=r/4
    else:
        al=(lv/5)**2*.9+.02;pw=2/(al*al)-2;pw=max(pw/4,1);N=n.reshape(-1,3);c=np.zeros((len(N),3))
        for i in range(0,len(N),2048):
            d=np.clip(N[i:i+2048]@D.T,0,1)**pw*sw;c[i:i+2048]=d@C/d.sum(1,keepdims=True)
        c=c.reshape(z,z,3)
    out[y0:y0+z,:z]=c;y0+=z
Image.fromarray(enc(out)).save(O+'env.webp',quality=90,method=6);print('post 好了',os.path.getsize(O+'lm.webp')//1024,os.path.getsize(O+'env.webp')//1024,'KB')
