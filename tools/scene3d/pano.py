"""全景照片裁成直式底圖：name=(全景代號,水平角,仰角,垂直視角,{gain,sat,tint,blur,vig})"""
import sys,os;import fetch,os,numpy as np
from PIL import Image,ImageFilter
import pf
Image.MAX_IMAGE_PIXELS=None
P=dict(
 circus=('circus_arena',182,2,88,dict(gain=.62)),
 cinema=('cinema_hall',275,4,82,dict(gain=.55,tint=(1,.85,.8))),
 bank=('bank_vault',232,-3,82,dict(gain=.7,tint=(.8,.95,1.15))),
 machine=('boiler_room',45,2,86,dict(gain=.62,blur=1.5)),
 music=('music_hall_01',181,4,84,dict(gain=.55)),
 bund=('shanghai_bund',200,14,70,dict(gain=.95,sat=1.15)),
 saloon=('cowboy_town_saloon',290,2,82,dict(gain=.68)),
 milky=('dikhololo_night',230,26,86,dict(gain=1.25,sat=1.2,tint=(.75,.85,1.25))),
)
def crop(k,w=800,h=1800,out=None):
    a,yaw,pit,fov,o=P[k]; pf.g(a); I=np.asarray(Image.open(fetch.A+'p/'+a+'.jpg').convert('RGB'),np.float32)/255; H,W=I.shape[:2]
    f=h/2/np.tan(np.radians(fov/2)); x,y=np.meshgrid((np.arange(w)-w/2+.5)/f,-(np.arange(h)-h/2+.5)/f); z=np.ones_like(x); p=np.radians(pit); y,z=y*np.cos(p)+np.sin(p),z*np.cos(p)-y*np.sin(p); L=np.sqrt(x*x+y*y+z*z)
    u=((np.arctan2(x,z)/(2*np.pi)+yaw/360)%1)*W; v=(.5-np.arcsin(y/L)/np.pi)*H; u0=np.floor(u).astype(int);v0=np.clip(np.floor(v).astype(int),0,H-2);fu=(u-u0)[...,None];fv=np.clip(v-v0,0,1)[...,None];u1=(u0+1)%W;u0%=W
    C=(I[v0,u0]*(1-fu)+I[v0,u1]*fu)*(1-fv)+(I[v0+1,u0]*(1-fu)+I[v0+1,u1]*fu)*fv
    g=C.mean(2,keepdims=True); C=g+(C-g)*o.get('sat',1); C=np.clip(C,0,1)**1.12*o.get('gain',1)*np.array(o.get('tint',(1,1,1)))
    r=np.hypot((np.arange(w)/w-.5)*1.1,((np.arange(h)/h-.5)*1.15)[:,None]); C*=(1-o.get('vig',.5)*np.clip(r-.28,0,1))[...,None]
    m=Image.fromarray((np.clip(C,0,1)*255).astype('uint8')); 
    if o.get('blur',.8): m=m.filter(ImageFilter.GaussianBlur(o.get('blur',.8)))
    m.save((out or '/tmp/bl/o/')+k+'.webp',quality=76,method=6); print(k,os.path.getsize((out or '/tmp/bl/o/')+k+'.webp')//1024,'KB')
if __name__=='__main__':
    for k in sys.argv[1:] or P: crop(k)
