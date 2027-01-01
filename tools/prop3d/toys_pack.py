"""把 toys.py 算好的圖（和 props.py 的樹、石頭）併成 scene/o-*.webp，寫登記表 app/28x1c-fx-photo-list2.js。
python3 toys_pack.py 物件圖資料夾 看板資料夾 舊圖外框.json [只併哪幾張…]
舊圖外框＝{登記代號或「代號|id」:[左,上,右,下]}（0～1）：新圖對齊到舊圖的位置和大小，遊戲裡的擺放才不會跑掉。"""
import sys,os,json,math,glob,re
import numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__));root=here+'/../..';ty,pp,bb=sys.argv[1:4];only=sys.argv[4:]
sys.argv=['x'];sys.path.insert(0,here)
import toys,toys_b,toys_c
T=toys.T;BB=json.load(open(bb));LST=root+'/app/28x1c-fx-photo-list2.js'
src=open(here+'/props_pack.py').read();GR=eval(src[src.index('GR={')+3:src.index('\n',src.index('GR={'))])
SH={'gun':(132,['gunA','gunB','gunC','gunD']),'mech':(160,['mech','doll','tank','gear','coin','mower']),'veh':(190,['car','cannon','ship','dice','bomb']),'bus':(640,['bus']),'town':(200,['house']+[f'i{i}' for i in range(12)]+['city']),'fort':(220,['cgate','pcity']),'sushi':(190,['sushi','dish']),'beast':(200,[f'beast{i}' for i in range(10)]),'tree':(170,[])}
IDS={'house':lambda k:[f'{k}s00',f'{k}s10',f'{k}s01'],'car':None}
def grade(im,g=(1.42,1.26,.84)):
    a=np.array(im).astype(np.float32);l=(a[:,:,:3]/255)**g[2]*g[0]*np.array(g[3] if len(g)>3 else (1,1,1),np.float32);m=l@np.array([.3,.59,.11],np.float32);l=m[...,None]+(l-m[...,None])*g[1];l=np.where(l>.8,.8+.2*np.tanh((l-.8)/.2),l);a[:,:,:3]=np.clip(l,0,1)*255;return Image.fromarray(a.astype(np.uint8))
def fit(ims,box,p):
    """一組影格一起對齊舊外框：等比例、底部對齊、左右置中"""
    B=[i.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox() for i in ims];x0,y0,x1,y1=[f(b[i] for b in B) for i,f in enumerate((min,min,max,max))];w,h=(box[2]-box[0])*p,(box[3]-box[1])*p;k=min(w/(x1-x0),h/(y1-y0));out=[]
    if k*(x1-x0)>p or k*(y1-y0)>p:k=min(p/(x1-x0),p/(y1-y0))
    for i in ims:c=i.crop((x0,y0,x1,y1)).resize((max(1,round((x1-x0)*k)),max(1,round((y1-y0)*k))),Image.LANCZOS);o=Image.new('RGBA',(p,p));o.paste(c,(min(p-c.width,max(0,round((box[0]+box[2])/2*p-c.width/2))),max(0,round(box[3]*p)-c.height)));out.append(o)
    return out
def breathe(c,s):
    """呼吸：腳不動，身體上下縮放一點點"""
    W,H=c.size;o=Image.new('RGBA',(round(W*1.02),round(H*1.03)));q=c.resize((round(W*(1-.008*s)),round(H*(1+.018*s))),Image.LANCZOS);o.paste(q,((o.width-q.width)//2,o.height-q.height));return o
def snow(im):
    a=np.array(im).astype(np.float32);al=a[:,:,3]>40;L=a[:,:,:3]@np.array([.3,.59,.11]);H=a.shape[0];ys=np.linspace(1,0,H)[:,None]
    t=np.clip((L/ max(1,np.percentile(L[al],85))-.42)*2.0+ys*.35-.05,0,1)*np.clip((ys-.16)*8,0,1);a[:,:,:3]=a[:,:,:3]*(1-t[...,None])+np.array([240,246,255])*t[...,None];return Image.fromarray(a.astype(np.uint8))
R=json.loads((lambda q:q[q.index('PHO.reg(')+8:q.rindex('}')+1])(open(LST).read())) if os.path.exists(LST) else {}
def put(name,p,C,K):
    n=len(C);w=max(1,min(n,2048//p,math.ceil(math.sqrt(n))));S=Image.new('RGBA',(w*p,math.ceil(n/w)*p))
    for i,c in enumerate(C):S.paste(c if c.size==(p,p) else c.resize((p,p),Image.LANCZOS),(i%w*p,i//w*p))
    f=f'{root}/scene/o-{name}.webp';S.save(f,quality=84,method=6,alpha_quality=90);R['o-'+name]={'p':p,'w':w,'k':K};print(name,S.size,n,'格',os.path.getsize(f)//1024,'KB')
for name,(p,L) in SH.items():
    if only and name not in only:continue
    C=[];K={}
    if name=='tree':
        BX=lambda k,d=(.06,.02,.94,.98):BB.get(k,d)
        for k,f in enumerate(('round0','round1','round2','maple0')):
            im=grade(Image.open(f'{pp}/{f}.png').convert('RGBA'),GR.get(f) or GR.get(f.rstrip('0123456789')) or (1.1,1.1,.95))
            for s,q in((('0','false'),im),(('1','true'),snow(im))):
                i=len(C);C+=fit([q],BX('t6tr'),p);[K.__setitem__(f't6tr/k{k}{z}',[i,1]) for z in s]
        for key,F in(('t6bu',['bush0']),('t3bh',['bush2']),('t6rk',['rock','rock2']),('t4pi',['pines0']),('t4pm',['palm0']),('hxcac',['cactus'])):
            i=len(C);C+=[fit([grade(Image.open(f'{pp}/{f}.png').convert('RGBA'),GR.get(f) or GR.get(f.rstrip('0123456789')) or (1.1,1.1,.95))],BX(key),p)[0] for f in F];K[key]=[i,len(F)]
        put(name,p,C,K);continue
    for nm in L:
        key,px,n,ids,o,fn=T[nm]
        for k,id_ in enumerate(ids):
            dy=o.get('dye');F=[f'{ty}/{nm}-{k}-{i}' for i in range(n)]
            try:I=[Image.open(f+q+'.png').convert('RGBA') for f in F for q in(('D','S') if dy else ('',))]
            except FileNotFoundError as e:print('缺',e.filename);continue
            if not dy:I=[grade(i) for i in I]
            kk=key+(id_ or '') if o.get('merge') else key
            if o.get('breath'):N_=o['breath'];B0=I[0].getchannel('A').getbbox();I=[breathe(I[0].crop(B0),math.sin(j/N_*math.tau)) for j in range(N_)];n=N_
            if o.get('fit'):I=fit(I,BB.get(kk+'|'+str(id_)) or BB.get(kk) or BB.get(key+'0') or (.08,.06,.92,.96),p)
            else:I=[i.resize((p,p),Image.LANCZOS) for i in I]
            i=len(C);C+=I;e=[i,n,1] if dy else [i,n]
            if nm=='house':[K.__setitem__('t6ho/'+q,[i+j,1]) for j,q in enumerate(IDS['house'](k))];K[f't6ho/{k}s11']=[i+1,1];K[f't6ho/{k}s20']=[i+1,1]
            elif nm=='car':[K.__setitem__(f't6ca/{c}{id_}',e) for c in range(8)]
            elif o.get('merge') or id_ is None:K[kk]=e
            else:K[f'{key}/{id_}']=e
    if C:put(name,p,C,K)
open(LST,'w').write('/* 實拍級物件圖的登記表（動作、塔防、經營類）：tools/prop3d/toys_pack.py 產生，不要手改。格式同 28x1b。 */\nPHO.reg('+json.dumps(R,separators=(',',':'),ensure_ascii=False)+');\n')
