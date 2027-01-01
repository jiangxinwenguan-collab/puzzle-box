"""把 piece 造型算成小圖、併成 scene/<字首>*.webp，並寫出登記表（哪個造型在哪張圖的第幾格）。
用法：python sheets.py [表名…] [only=造型開頭,…] [sm=取樣數]（不寫＝全部）；python sheets.py --pack [表名…] 只併圖。造型寫在 sh_*.py。
另一組圖要分開登記時用環境變數：SHP 圖檔字首（預設 s-）、SHG 造型檔（預設 sh_*.py）、SHL 登記表檔名（預設 28x1b-fx-photo-list.js）。TH＝一張用幾條執行緒。"""
import sys,os,json,math,glob,importlib
import piece as P
HERE=os.path.dirname(os.path.abspath(__file__)); OUT='/tmp/bl/p/'; PRE=os.environ.get('SHP','s-'); LST=os.path.join(HERE,'../../app/'+os.environ.get('SHL','28x1b-fx-photo-list.js'))
S={}; SH=[int(x) for x in os.environ.get('SHARD','').split('/')] if os.environ.get('SHARD') else None   # SHARD=0/4：分四份同時算；SKIP=1：算過的跳過
def sheet(name,px,**d):
    S[name]=dict(px=px,d=d,it=[]); return S[name]['it']
def add(l,key,fn,n=1,t=False,**o): l.append((key,fn,n,t,o))
def fn_(k): return k.replace('/','~').replace('#','')
def jobs(name):
    s=S[name]
    for key,fn,n,t,o in s['it']:
        for i in range(n):
            for ps in(('D','S') if t else (None,)): yield key,fn,i,n,ps,{**s['d'],**o},s['px']
def render(name,only=None,sm=None):
    for c,(key,fn,i,n,ps,o,px) in enumerate(jobs(name)):
        if SH and c%SH[1]!=SH[0] or (os.environ.get('SKIP') and os.path.exists(OUT+f'{name}-{fn_(key)}-{i}{ps or ""}.png')): continue
        if only and not any(key.startswith(q) for q in only): continue
        P.PASS=ps; o=dict(o); ss=o.pop('ss',2)
        if sm: o['sm']=sm
        P.scene(int(px*ss),**o); fn(i,n) if n>1 else fn(); P.shoot(f'{name}-{fn_(key)}-{i}{ps or ""}')
def grade(a):
    """縮到手機大小會變灰：飽和、反差稍微拉高"""
    from PIL import ImageEnhance as E
    q=E.Color(a.convert('RGB')).enhance(1.16); L=[min(255,max(0,int(255*(x+.10*__import__('math').sin(6.2832*(x-.5))/2+.012)))) for x in (i/255 for i in range(256))]; q=q.point(L*3); q.putalpha(a.split()[3]); return q
def curve(a,g):
    """換色用的兩格：反光整片加上去會泛白，把平淡的那層壓下去、只留亮點"""
    q=a.convert('RGB').point([int(255*(i/255)**g+.5) for i in range(256)]*3); q.putalpha(a.split()[3]); return q
# 併圖時的微調：{造型開頭:(提亮,放大[,飽和])}，提亮小於 1 就是壓暗。金色的東西縮到 40 點以下會顯得暗
TUNE={'fustar/k0':(1.55,1.06),'t3cw':(1.45,1.24),'t3m11':(1.35,1),'t3m8':(1.15,1),'t2st':(1.3,1),'t8sb':(2.1,1),
  't2pr':(1.75,1.06,1.15),'t9sp0':(1.6,1,1.2),'t4bd':(.92,1,1.7),'t4hx0':(.72,1,1.15),'t4tn':(1.45,1.1,1.25),'t2is':(1.2,1,1.2),'t4pi':(1.3,1.08,1.1),'t5sk':(1.2,1.1),'t4dn/1':(1.1,1,1.3),'tysod':(1.25,1,1.15),**{f'typip/{m}_{w}':(1.5,1,1.1) for m in range(1,16) for w in(1,2)}}
def tune(a,key):
    g,z,t=next((tuple(v)+(1,)*(3-len(v)) for k,v in TUNE.items() if key.startswith(k)),(1,1,1))
    if z>1: w=a.width; m=w*(1-1/z)/2; a=a.crop((int(m),int(m),int(w-m),int(w-m)))
    if g!=1: q=a.convert('RGB').point([int(255*(1-(1-i/255)**g)) for i in range(256)]*3); q.putalpha(a.split()[3]); a=q
    if t!=1: from PIL import ImageEnhance as E; q=E.Color(a.convert('RGB')).enhance(t); q.putalpha(a.split()[3]); a=q
    return a
def pack(names):
    from PIL import Image
    T={}
    if os.path.exists(LST):
        q=open(LST).read(); T=json.loads(q[q.index('PHO.reg(')+8:q.rindex('}')+1])
    for name in names:
        s=S[name]; px=s['px']; J=list(jobs(name)); N=len(J); w=max(1,min(N,2048//px,math.ceil(math.sqrt(N)))); im=Image.new('RGBA',(w*px,math.ceil(N/w)*px)); ent={}
        for k,(key,fn,i,n,ps,o,_) in enumerate(J):
            f=OUT+f'{name}-{fn_(key)}-{i}{ps or ""}.png'
            if not os.path.exists(f): print('缺',f); continue
            a=Image.open(f).convert('RGBA'); a=tune(a,key); a=a.resize((px,px),Image.LANCZOS); a=grade(a) if not ps else curve(a,1.5 if ps=='S' else 1.2); im.paste(a,(k%w*px,k//w*px))
            if i==0 and ps!='S': ent[key]=[k,n] if not ps else [k,n,1]
        im.save(os.path.join(HERE,'../../scene/'+PRE+name+'.webp'),quality=86,method=6,alpha_quality=92,exact=False); T[PRE+name]={'p':px,'w':w,'k':ent}; print(name,im.size,os.path.getsize(os.path.join(HERE,'../../scene/'+PRE+name+'.webp'))//1024,'KB')
    open(LST,'w').write('/* 實拍級物件圖的登記表：由 tools/scene3d/sheets.py 產生，不要手改。p＝一格邊長、w＝一列幾格、k＝{造型:[第幾格,共幾格,可不可以換色]} */\nPHO.reg('+json.dumps(T,separators=(',',':'),ensure_ascii=False)+');\n')
if __name__=='__main__':
    sys.modules['sheets']=sys.modules['__main__']
    for f in sorted(glob.glob(HERE+'/'+os.environ.get('SHG','sh_*.py'))): importlib.import_module(os.path.basename(f)[:-3])
    a=sys.argv[1:]; sm=None; only=None
    if a and a[0]=='--pack': pack(a[1:] or list(S)); sys.exit()
    for q in list(a):
        if q.startswith('sm='): sm=int(q[3:]); a.remove(q)
        elif q.startswith('only='): only=q[5:].split(','); a.remove(q)
    for n in a or list(S): render(n,only,sm)
