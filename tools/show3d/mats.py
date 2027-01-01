"""實拍材質圖集 show-c.webp（顏色，A 不用）／show-n.webp（法線 xy、B 粗糙度）：Poly Haven CC0"""
import json,sys,io,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
D=sys.argv[1]; OUT=sys.argv[2]; S=512
# 名稱, 0 保留原色 1 轉灰當染色底, 目標亮度(線性), 對比
L=[('leather_white',1,.62,.8),('rough_linen',1,.62,.8),('wood_floor_deck',.45,.34,1.0),('weathered_brown_planks',.15,.24,1.0),('metal_plate',1,.55,.9),('rubberized_track',1,.5,.8),
   ('marble_cliff_02',1,.6,.9),('rock_face_03',.5,.085,1.2),('cliff_side',.5,.2,1.1),('brushed_concrete',1,.5,1),('blue_metal_plate',1,.55,.7),('hinoki_planks',1,.6,.9)]
UA={'User-Agent':'Mozilla/5.0'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
def one(a):
    n,g,t,k=a; f=json.loads(get('https://api.polyhaven.com/files/'+n)); r={}
    for m in('Diffuse','nor_gl','Rough'):
        if m not in f: r[m]=None; continue
        p=f'{D}/{n}-{m}.jpg'
        if not os.path.exists(p): open(p,'wb').write(get(f[m]['1k']['jpg']['url']))
        r[m]=np.asarray(Image.open(p).convert('RGB').resize((S,S),Image.LANCZOS)).astype(float)/255
    c=r['Diffuse']**2.2; l=c@[.3,.59,.11]
    c=c*(1-g)+l[...,None]*g
    c=(c/l.mean()); c=np.sign(c)*np.abs(c)**k; c*=t/(c@[.3,.59,.11]).mean(); c=np.clip(c,0,1)**.5
    N=r['nor_gl']; R=r['Rough'] if r['Rough'] is not None else np.full((S,S,3),.6)
    return c,np.dstack([N[...,0],N[...,1],R[...,0]])
with ThreadPoolExecutor(8) as e: Q=list(e.map(one,L))
Image.fromarray((np.vstack([q[0] for q in Q])*255).astype('uint8')).save(OUT+'/show-c.webp',quality=82,method=6)
Image.fromarray((np.vstack([q[1] for q in Q])*255).astype('uint8')).save(OUT+'/show-n.webp',quality=80,method=6)
v=Image.fromarray((np.vstack([np.hstack([q[0] for q in Q[i:i+6]]) for i in(0,6)])*255).astype('uint8')).resize((1536,512)); v.save('/tmp/bl/mats.jpg')
