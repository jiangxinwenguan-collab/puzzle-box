"""把 base.py 系列算出來的小圖排成圖集，把岩石照片調成同一個亮度排成材質表。
   python pack.py 小圖資料夾 岩石照片資料夾 輸出(scene/)  ；座標寫進 app/26zk2b-dig-atlas.js"""
import sys,glob,os,json
import numpy as np
from PIL import Image,ImageFilter
W,TX,OUT=sys.argv[1:4];HERE=os.path.dirname(os.path.abspath(__file__))
def files(n,ui=0):
    L=[f for f in glob.glob(f'{W}/{n}-*.png') if not f.endswith('.n.png')];k=lambda f:tuple(int(x) for x in os.path.basename(f)[:-4].split('-')[1:]);return sorted(L,key=k)
def atlas(sets,name,w=2048,pad=2):
    x=y=rh=0;pos={};put=[]
    for n,s in sets:
        pos[n]=[s,[]]
        for f in files(n):
            if x+s+pad>w:x=0;y+=rh;rh=0
            pos[n][1].append([x,y]);put.append((f,x,y,s));x+=s+pad;rh=max(rh,s+pad)
        x=0;y+=rh;rh=0
    h=(y+3)//4*4;A=Image.new('RGBA',(w,h));N=Image.new('RGB',(w,h),(128,128,255))
    for f,a,b,s in put:
        q=Image.open(f).convert('RGBA');p=np.asarray(q).astype(np.float32);al=p[...,3:]/255;p[...,:3]*=al
        big=np.zeros((s,s,4),np.float32)
        for c in range(4):big[...,c]=np.asarray(Image.fromarray(p[...,c]).resize((s,s),Image.BOX if q.size[0]%s==0 else Image.LANCZOS))
        al=np.clip(big[...,3:],0,255);rgb=np.where(al>.5,big[...,:3]/np.maximum(al/255,1e-3),0);A.paste(Image.fromarray(np.concatenate([np.clip(rgb,0,255),al],2).astype(np.uint8),'RGBA'),(a,b))
        g=f[:-4]+'.n.png'
        if os.path.exists(g):N.paste(Image.open(g).convert('RGB').resize((s,s),3),(a,b))
    A.save(f'{OUT}/dig-{name}.webp',quality=86,method=6,alpha_quality=90)
    if any(os.path.exists(f[:-4]+'.n.png') for f,*_ in put):N.save(f'{OUT}/dig-{name}n.webp',quality=78,method=6)
    return dict(w=w,h=h,p=pos)
J={'a':atlas([('pod',164),('prop',128),('mob',128),('drill',112),('pal',88),('ore',88)],'a'),'b':atlas([('boss',360),('top',400)],'b'),'u':atlas([('relics',112),('part',96)],'u',1376)}
# 岩石：0～11 各層、12 磚、13 鐵板、14 硬石、15 硬殼
T=['excavated_soil_wall','red_laterite_soil_stones','rock_face_03','sandstone_cracks','mossy_rock','marble_cliff_05','dark_rock_02','worn_rock_natural_01','tiger_rock','moon_meteor_01','rusty_metal_02','rock_pitted_mossy','castle_brick_07','metal_plate_02','rock_boulder_cracked','volcanic_rock_tiles']
S=512;C=Image.new('RGB',(2*S,8*S));H=Image.new('L',(2*S,8*S))
for i,t in enumerate(T):
    d=np.asarray(Image.open(f'{TX}/{t}_d.jpg').convert('RGB').resize((S,S),3)).astype(np.float32)/255;h=np.asarray(Image.open(f'{TX}/{t}_h.jpg').convert('L').resize((S,S),3)).astype(np.float32)
    l=d.mean(2,keepdims=True);m=d.mean((0,1),keepdims=True);d=l+(d-l-(m-m.mean()))*.42 if i not in(12,13) else l+(d-l)*.3       # 留一點顏色變化，整體色調交給遊戲染色
    lo,hi=np.percentile(l,2),np.percentile(l,98);d=np.clip((d-lo)/(hi-lo),0,1);d=d**(np.log(.5)/np.log(max(.05,d.mean())));d=.2+d*.66
    lo,hi=np.percentile(h,1),np.percentile(h,99);h=np.clip((h-lo)/(hi-lo+1e-6),0,1)
    a,b=i%2*S,i//2*S;C.paste(Image.fromarray((d*255).astype(np.uint8)),(a,b));H.paste(Image.fromarray((h*255).astype(np.uint8)),(a,b))
C.save(f'{OUT}/dig-r.webp',quality=72,method=6);H.save(f'{OUT}/dig-rh.webp',quality=66,method=6)
js=json.dumps(J,separators=(',',':'));js=js.replace('"','')
open(os.path.join(HERE,'../../app/26zk2b-dig-atlas.js'),'w').write('/* 挖地心的圖集座標（tools/dig3d/pack.py 產生，不要手改）：p.名稱=[邊長,[[x,y]…]] */\nconst DGA='+js+';\n')
