"""把算好的圖修邊、排進一張大圖，輸出 tex/pig-*.webp 和座標表"""
from PIL import Image, ImageFilter, ImageChops, ImageEnhance
import json,sys,os,numpy as np
O='/tmp/bl/out/';T='/home/user/puzzle-box/tex/'
P=2.4
S={ # 名稱: (檔, 原點在畫面中心的位移 cx,cz, 每單位幾點, 縮放, 描邊)
 'body':('p-body',0,27,P),'pants':('p-pants',0,27,P),'trim':('p-trim',0,27,P),'leg':('p-leg',0,-3,P),'arm':('p-arm',0,-6,P),'ear':('p-ear',1,9,P),'tail':('p-tail',-28,25,P),'eye':('p-eye',0,0,P),'bun':('p-bun',0,0,P)}
for i,h in enumerate([1,3,4,6,3,3,4,5,3,6]): S[f'hat{i}']=(f'p-hat{i}',0,58+h,P)
def o(n,cx,cz,px,sc=1): S[n]=('o-'+n,cx,cz,px,sc)
for n in('onigiri','dango','donut','moci','chili'): o(n,0,0,100)
o('berry',0,.03,100);o('ban',0,.06,100);o('pepper',0,0,100);o('takeout',0,0,100);o('bento',0,.42,100);o('knife',.9,3.3,100);o('whisk',0,0,100);o('rod',0,0,100);o('hub',0,0,100)
o('cabbage',0,0,120);o('cutter',0,0,130);o('handle',.55,.95,100);o('ladle',0,-.35,120);o('pole',0,0,100);o('roach',.12,.12,100);o('splat',0,0,100);o('bell0',0,.36,100);o('bell1',0,.36,100)
o('gate',.45,5,70);o('scale',0,-.65,90);o('mochi',0,.45,120);o('cookie',0,0,100);o('chop',0,0,80);o('burner',0,.08,110);o('fan',0,0,80);o('noodle',0,0,80);o('exit',0,1.55,100);o('chef',-7.2,-.1,72)
NOL={'pants','trim','eye','noodle','pole'}
def lv(im,g=1,sat=1,br=1):
    a=im.getchannel('A'); r=im.convert('RGB')
    if sat!=1: r=ImageEnhance.Color(r).enhance(sat)
    if br!=1: r=ImageEnhance.Brightness(r).enhance(br)
    r=r.convert('RGBA'); r.putalpha(a); return r
def outline(im,w,col=(52,20,32),al=.85):
    p=int(w)+2; q=Image.new('RGBA',(im.width+p*2,im.height+p*2),(0,0,0,0)); q.paste(im,(p,p)); a=q.getchannel('A'); d=a.filter(ImageFilter.GaussianBlur(w*.55)).point(lambda v:min(255,int(v*3.4))); s=Image.new('RGBA',q.size,col+(0,)); s.putalpha(d.point(lambda v:int(v*al))); s.alpha_composite(q); return s,p
it={}
for n,v in S.items():
    f,cx,cz,px=v[:4]
    if not os.path.exists(O+f+'.png'): print('缺',f); continue
    im=Image.open(O+f+'.png').convert('RGBA'); W,H=im.size; pig=f[0]=='p'
    im=lv(im,sat=1.10)
    if pig: p=0
    elif n in NOL: p=0
    else: im,p=outline(im,1.6)
    bb=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox(); im=im.crop(bb)
    ox=(bb[0]-p-W/2)/px+cx; oy=(bb[1]-p-H/2)/px-cz  # y 向下
    it[n]=[im,ox,oy,px]
    if pig and n not in('eye','trim','pants'): # 豬另外有一層剪影，全身先墊一圈深色
        q,p2=outline(im,2.6,(58,22,34),.9); e=np.array(q); e[...,0]=58;e[...,1]=22;e[...,2]=34; it['_'+n]=[Image.fromarray(e),ox-p2/px,oy-p2/px,px]
order=sorted(it,key=lambda n:-it[n][0].height); AW=2048; x=y=h=0; pos={}
for n in order:
    im=it[n][0]
    if x+im.width+4>AW: x=0;y+=h+4;h=0
    pos[n]=(x,y); x+=im.width+4; h=max(h,im.height)
AH=y+h; A=Image.new('RGBA',(AW,AH),(0,0,0,0))
for n in order: A.paste(it[n][0],pos[n])
A.save(T+'pig-atlas.webp',quality=92,method=6,exact=False)
M={n:[*pos[n],*it[n][0].size,round(it[n][1],3),round(it[n][2],3),it[n][3]] for n in it}
J='/home/user/puzzle-box/app/26x1b-pig-tex.js'; q=open(J).read(); a=q.index('/*ATLAS*/')+9; b=q.index('/*END*/'); open(J,'w').write(q[:a]+json.dumps(M,separators=(',',':'))+q[b:]); print('atlas',AW,AH,os.path.getsize(T+'pig-atlas.webp')//1024,'KB',len(M))
FOG=[('#d8f2ff',.10),('#ffe6b8',.10),('#5a2434',.10),('#ffeef0',.12),('#2c3c8c',.08)]
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
for k in range(5):
    for l,sat in(('f',.92),('m',1.02)):
        f=O+f'{l}{k}.png'
        if not os.path.exists(f): continue
        im=Image.open(f).convert('RGBA'); a=im.getchannel('A'); r=ImageEnhance.Color(im.convert('RGB')).enhance(sat)
        if k==2: r=ImageEnhance.Brightness(r).enhance(1.35 if l=='f' else 1.15)
        if k==4: # 霓虹光暈
            b=r.point(lambda v:max(0,v-150)*2); g=Image.composite(b,Image.new('RGB',b.size),a); W3=Image.new('RGB',(g.width*3,g.height)); [W3.paste(g,(i*g.width,0)) for i in range(3)]; g=W3.filter(ImageFilter.GaussianBlur(9)).crop((g.width,0,g.width*2,g.height)); r=ImageChops.screen(r,g)
        c,al=FOG[k]; al*=1.5 if l=='f' else 2; r=r if l=='f' else r.filter(ImageFilter.GaussianBlur(.9)); a=a if l=='f' else a.filter(ImageFilter.GaussianBlur(.7)); r=Image.blend(r,Image.new('RGB',r.size,hx(c)),al)
        if l=='f': r.save(T+f'pig-f{k}.webp',quality=90,method=6); 
        else: r=r.convert('RGBA'); r.putalpha(a); r.save(T+f'pig-m{k}.webp',quality=90,method=6)
        print(l,k,os.path.getsize(T+f'pig-{l}{k}.webp')//1024,'KB')
    f=O+f't{k}.png'
    if os.path.exists(f): im=lv(Image.open(f).convert('RGBA'),sat=1.05); im.save(T+f'pig-t{k}.webp',quality=90,method=6); print('t',k,os.path.getsize(T+f'pig-t{k}.webp')//1024,'KB')
