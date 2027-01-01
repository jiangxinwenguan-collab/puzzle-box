# 細紋圖：實拍材質的明暗＋凹凸打光，壓成 512 灰階，平均 0.5
import sys,os;import fetch,numpy as np
from PIL import Image,ImageFilter
L=np.array([-.49,.61,.62])
for n,t,k in [('wood','oak_veneer_01',1.3),('dwood','walnut_veneer',1.2),('stone','concrete_floor_02',1.2),('slate','slate_floor_02',1),('rock','rock_wall_10',.9),('felt','velour_velvet',1.5),('linen','rough_linen',1),('soil','brown_mud_dry',1),('grass','leafy_grass',.9),('metal','metal_plate',1.3),('marble','marble_01',1.3),('leather','brown_leather',1),('plaster','white_plaster_02',1.3),('sand','coast_sand_01',1),('snow','snow_02',1.2)]:
    f=fetch.tex(t,'1k'); d=np.asarray(Image.open(f['d']).convert('L').resize((512,512),3),float)/255
    b=np.asarray(Image.open(f['d']).convert('L').resize((512,512),3).filter(ImageFilter.GaussianBlur(90)),float)/255
    N=np.asarray(Image.open(f['n']).convert('RGB').resize((512,512),3),float)/127.5-1
    g=(d/d.mean())*np.clip(.35+(N@L)/.62*.65,.1,2); g=g/g.mean(); g=1+(g-1)*k; s=g.std(); g=1+(g-1)*min(1,.22/s) if s>.22 else g
    Image.fromarray(np.clip(g*127.5,0,255).astype('uint8')).save('../../scene/d-%s.webp'%n,quality=72,method=6); print(n,round(s,3))
