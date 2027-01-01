# 小鎮圖集：python town_pack.py 來源 輸出.webp；1600×1300：房子 400×8、樹 220×5＋路燈 220、攤位 280×3＋橋 280
import sys,numpy as np
from PIL import Image
D,O=sys.argv[1:3];M=Image.new('RGBA',(1600,1300))
def put(n,x,y,s):
    m=Image.open(f'{D}/{n}.png').convert('RGBA');A=np.asarray(m).copy();a=A[...,3].astype('f');N=a.shape[0];i=np.arange(N);f=np.clip(np.minimum(i,N-1-i)/(N*.16),0,1);f=f*f*(3-2*f);k=np.clip((a-150)/60,0,1);a=np.where(k>0,a,np.clip((a-14)*1.09,0,255))*(k+(1-k)*np.minimum.outer(f,f));A[...,3]=np.clip(a,0,255);m=Image.fromarray(A)
    M.paste(m if s==400 else m.resize((s,s),Image.LANCZOS),(x,y))
for i in range(8):put(f'h{i}',i%4*400,i//4*400,400)
for i,n in enumerate(['t0','t1','t2','t3','t4','l0']):put(n,i*220,800,220)
for i,n in enumerate(['s0','s1','s2','b0']):put(n,i*280,1020,280)
M.save(O,quality=80,alpha_quality=80,method=6);M.convert('RGBA').save(O[:-5]+'.png')
