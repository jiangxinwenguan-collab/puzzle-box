"""牌桌後製：壓深、加飽和、四周暗下來，白牌和金字才跳得出來"""
import numpy as np; from PIL import Image
for n in 'green red blue teal plum wood'.split():
    I=np.asarray(Image.open(f'/tmp/bl/o/f-{n}.png').convert('RGB'),np.float32)/255; h,w=I.shape[:2]
    y,x=np.mgrid[0:h,0:w]; inner=((x>46)&(x<w-46)&(y>46)&(y<h-46))[...,None]
    r=np.hypot((x/w-.5)*1.25,(y/h-.42)*1.15)[...,None]; C=I**(1.75 if n!='wood' else 2.3)*(.92 if n!='wood' else .8); g=C.mean(2,keepdims=True); C=g+(C-g)*(1.25 if n!='wood' else 1.5)
    if n=='wood': C*=np.array([1.05,.80,.55])
    C*=.8 if n=='red' else 1; C*=1.12-.85*np.clip(r-.08,0,1); Image.fromarray((np.clip(np.where(inner,C,I**1.15),0,1)*255).astype('uint8')).save(f'/tmp/bl/o/f-{n}.webp',quality=84,method=6)
