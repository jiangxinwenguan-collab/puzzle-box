"""把 bake.js、beast.js 的圖打包成 scene/sect-*.webp：python3 tools/sect/pack.py 人物夾 動物夾"""
import sys,glob,os
from PIL import Image
O=os.path.join(os.path.dirname(__file__),'../../scene')
for d,fl in((sys.argv[1],0),(sys.argv[2],1)):
    for f in sorted(glob.glob(d+'/*.png')):
        n=os.path.basename(f)[:-4];m=Image.open(f).convert('RGBA');k=4 if n[-1]=='f' else 6;w=m.width//k;c=[m.crop((i*w,0,i*w+w,m.height)) for i in range(k)]
        if fl:c=[q.transpose(0) for q in c]
        if k==6:c=[q.crop((0,40,w,520)) for q in c]
        r=Image.new('RGBA',(w*k,c[0].height));[r.paste(q,(i*w,0)) for i,q in enumerate(c)];r.save(f'{O}/sect-{n}.webp',quality=80,alpha_quality=85,method=6)
