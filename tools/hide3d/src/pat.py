# 自己畫的花紋：壁紙、地毯、花磚、海報
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont
Z=2048
def new(c,z=Z,h=None): return Image.new('RGB',(z,h or z),c)
def wrap(im,f):
    """邊緣接得起來：畫九次"""
    d=ImageDraw.Draw(im);w,h=im.size
    for ox in(-w,0,w):
        for oy in(-h,0,h): f(d,ox,oy)
def ginkgo(d,x,y,s,a,c,vein,w=6):
    R=lambda px,py:(x+(px*math.cos(a)-py*math.sin(a))*s,y+(px*math.sin(a)+py*math.cos(a))*s)
    P=[(0,0)]
    for i in range(61):
        t=-1.15+2.3*i/60;r=1+.05*math.sin(t*9)-.30*math.exp(-(t/.07)**2);P.append((math.sin(t)*r,-math.cos(t)*r*.92))
    d.polygon([R(*p) for p in P],fill=c)
    for i in range(-7,8):
        t=i*.145
        if i: d.line([R(math.sin(t)*.12,-math.cos(t)*.12),R(math.sin(t)*.9,-math.cos(t)*.83)],fill=vein,width=w)
    d.line([R(0,-.05),R(.03,.3),R(.13,.62)],fill=c,width=w*3,joint='curve')
def wall_ginkgo(bg='#173f3a',c='#b58f45',c2='#2c6358',v='#8a6a2c'):
    im=new(bg);n=2
    def f(d,ox,oy):
        for i in range(n):
            for j in range(n*2):
                x=(i+.5*(j%2)+.25)*Z/n+ox;y=(j+.5)*Z/n/2+oy
                ginkgo(d,x,y+150,300,0.12*(1 if j%2 else -1),c2,bg,5)
                ginkgo(d,x+(-95 if j%2 else 95),y+95,185,(.62 if j%2 else -.62),c,v,5);ginkgo(d,x+(120 if j%2 else -120),y+70,120,(-.8 if j%2 else .8),c,v,4)
                for k in range(5): a=k*1.2566+.3;q=Z/n/2-20;d.ellipse([x+q*.98+math.cos(a)*26-12,y+math.sin(a)*26-12,x+q*.98+math.cos(a)*26+12,y+math.sin(a)*26+12],fill=c)
    wrap(im,f);return im.resize((1024,1024),Image.LANCZOS)
def rug():
    """整張地毯 3:2，四向對稱"""
    W,H=1536,1024;y,x=np.mgrid[0:H,0:W].astype(np.float32);u=np.abs(x-W/2+.5)/(H/2);v=np.abs(y-H/2+.5)/(H/2);ew=1.5-u;eh=1-v;e=np.minimum(ew,eh)
    C={k:np.array([int(h[i:i+2],16)for i in(1,3,5)],np.float32)for k,h in dict(r='#8f2420',d='#1f2a4a',g='#d3ae62',i='#eadbb8',b='#4d7a86',k='#3b1414').items()};im=np.zeros((H,W,3),np.float32)+C['r']
    def put(m,c): im[m]=C[c]
    # 底：小菱花
    gx=(u*9)%1-.5;gy=(v*9+.5*(np.floor(u*9)%2))%1-.5;put((np.abs(gx)+np.abs(gy)<.23),'k');put((np.abs(gx)+np.abs(gy)<.13),'g')
    r=np.hypot(u*.86,v);t=np.arctan2(v,u*.86)
    for rr,c in((.70,'g'),(.68,'d'),(.52,'i'),(.505,'r'),(.36,'g'),(.345,'b'),(.2,'i'),(.185,'d'),(.08,'g')): put(r<rr*(1+.09*np.cos(t*12)+.03*np.cos(t*24)),c)
    for n,r0,w0,c in((12,.60,.045,'i'),(24,.44,.022,'g'),(12,.44,.03,'i'),(12,.275,.034,'i'),(8,.135,.024,'g')):
        a=(t/(2*np.pi/n)+.5)%1-.5;px=r-r0;py=a*2*np.pi/n*r;put(np.hypot(px*.75,py)<w0,c);put(np.hypot(px*.75,py)<w0*.45,'r')
    q=np.hypot(u-1.12,v-.62);tt=np.arctan2(v-.62,u-1.12)
    for rr,c in((.21,'g'),(.198,'d'),(.12,'i'),(.105,'r'),(.05,'g')): put(q<rr*(1+.12*np.cos(tt*8)),c)
    # 邊框
    for a,b,c in((.0,.235,'d'),(.0,.012,'k'),(.03,.042,'g'),(.055,.062,'i'),(.19,.197,'i'),(.21,.222,'g')): put((e>=a)&(e<b),c)
    s=np.where(ew<eh,v,u);b=(e-.126)/.055;k=(s*8)%1-.5;m=(e>.065)&(e<.187)
    put(m&(np.abs(k)*1.7+np.abs(b)*.8<.72),'r');put(m&(np.abs(k)*1.7+np.abs(b)*.8<.46),'i');put(m&(np.abs(k)*1.7+np.abs(b)*.8<.2),'b');k2=((s*8+.5)%1-.5);put(m&(np.hypot(k2*1.6,b*.8)<.22),'g')
    rng=np.random.default_rng(3);n=rng.normal(0,1,(H,W));st=np.repeat(rng.normal(0,1,(H,1)),W,1);im*=(1+.05*n+.025*st)[...,None]
    fade=np.asarray(Image.fromarray((rng.random((8,12))*255).astype(np.uint8)).resize((W,H),Image.BICUBIC),np.float32)/255;im=im*(.86+.22*fade)[...,None]
    im=im*.93+im.mean(2,keepdims=True)*.07;return Image.fromarray(np.clip(im,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))
if __name__=='__main__':
    import sys
    wall_ginkgo().save('p_wall.jpg');rug().save('p_rug.jpg')
