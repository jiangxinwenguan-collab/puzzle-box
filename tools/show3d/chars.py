# 立體吉祥物選手：身體一個、頭十一種。距離場 → 網格 → 減面 → 陰影遮蔽 → 二進位檔
# 用法：python chars.py 輸出資料夾 [只做哪幾種]
import sys,os,json,struct,numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from sd import *
from skimage.measure import marching_cubes
import bpy,bmesh
from mathutils.bvhtree import BVHTree
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
# 骨頭：0 臀 1 軀幹 2 頭 3 左上臂 4 左前臂 5 左手 6 右上臂 7 右前臂 8 右手 9 左大腿 10 左小腿 11 左腳 12 右大腿 13 右小腿 14 右腳（跟 RIG 畫的順序一樣）
HY=.47; SH=(.165,.79,0); AN=np.radians(40); L1=.165
EL=(.165+L1*np.cos(AN),.79-L1*np.sin(AN),0); HA=(.165+2*L1*np.cos(AN)*.995,.79-2*L1*np.sin(AN)*.995,0)
LH=(.08,.45,0); LK=(.085,.25,.0); LF=(.09,.052,0); HC=A([0,1.07,.0])
FUR,CLO1,CLO2,CLO3,RUB,GLO,MET,EMI,SKN,MOU=range(10)   # 材質：毛、上衣(染色)、褲子(染色)、白布、橡膠鞋、亮面(眼鼻)、金屬、發光、光滑皮膚、嘴巴
S=lambda p:(-1 if p else 1)
def body(p):
    q=mir(p)
    t=U(.07,ell(p,(0,.60,.022),(.185,.20,.168)),ell(p,(0,.76,0),(.165,.13,.125)),ell(p,(0,.47,0),(.158,.12,.145)),cap(p,(0,.8,0),(0,.93,0),.10))
    a=U(.03,cap(q,SH,EL,.070,.064),cap(q,EL,HA,.063,.057))
    d=A(HA)-A(EL); d/=np.linalg.norm(d); h=A(HA)+d*.035
    hand=ell(rot(q,h,'z',-AN),h,(.074,.060,.064))
    n=A([d[1],-d[0],0])
    for i in(-1,0,1): hand=su(hand,cap(q,h+d*.03+A([0,0,i*.032]),h+d*.074+A([0,0,i*.040])+n*.01,.025),.016)
    hand=su(hand,cap(q,h-d*.004+A([0,0,.04]),h+d*.022+A([0,0,.086]),.022),.02)
    a=su(a,hand,.03)
    l=cap(q,LH,LF,.088,.066)
    return U(.045,t,a,l)
def jersey(p):
    q=mir(p); t=U(.07,ell(p,(0,.60,.022),(.185,.20,.168)),ell(p,(0,.76,0),(.165,.13,.125)),ell(p,(0,.47,0),(.158,.12,.145)),cap(p,(0,.8,0),(0,.93,0),.10))
    dd=A(EL)-A(SH); dd/=np.linalg.norm(dd)
    a=si(cap(q,SH,EL,.072,.070)-.02,((q-A(SH))@dd)-.112,.012); a=ss(a,cap(q,A(SH)+dd*.095,A(EL),.072,.072),.006); d=su(t-.02,a,.045)
    fo=.0035*np.sin(p[...,1]*85+5*noise(p,9))*sm(.72,.56,p[...,1])+.007*(noise(p,13)-.5)
    d=d+fo
    d=si(d,.452+.010*np.cos(np.arctan2(p[...,0],p[...,2])*2)-p[...,1],.014)         # 下襬
    d=ss(d,ell(p,(0,.945,.02),(.118,.085,.118)),.012)                               # 領口
    return d
def shorts(p):
    q=mir(p); d=U(.05,ell(p,(0,.47,0),(.158,.13,.145)),cap(q,LH,(.092,.27,0),.098,.108))-.016
    d=d+.006*(noise(p,11)-.5)+.003*np.sin(np.arctan2(q[...,0]-.09,q[...,2])*7)*sm(.4,.3,p[...,1])
    d=si(d,p[...,1]-.535,.012); d=si(d,.285-p[...,1],.012); return ss(d,cap(q,(.092,.2,0),(.09,.33,0),.082),.01)
def shoe(p):
    q=mir(p)-A([.09,0,0])
    up=U(.03,ell(q,(0,.062,.055),(.066,.05,.088)),ell(q,(0,.082,-.012),(.06,.066,.062)),cap(q,(0,.08,-.01),(0,.135,-.012),.058,.055))
    up=ss(up,cap(q,(0,.13,-.012),(0,.2,-.012),.045),.01); up=si(up,.026-q[...,1],.006); return up
def sole(p):
    q=mir(p)-A([.09,0,0]); b=si(U(.03,ell(q,(0,.02,.062),(.075,.06,.095)),ell(q,(0,.02,-.018),(.068,.06,.066))),np.abs(q[...,1]-.018)-.019,.012); return b
def lace(p):
    q=mir(p)-A([.09,0,0]); d=9.
    for i in range(3): d=np.minimum(d,rot2(q,i))
    return d
def rot2(q,i): c=(0,.104-.011*i,.052+.022*i); return cap(q,(c[0]-.034,c[1]-.008,c[2]),(c[0]+.034,c[1]-.008,c[2]),.0075)-0*q[...,0] if 0 else U(.006,cap(q,(-.036,c[1]-.014,c[2]),(0,c[1],c[2]),.0075),cap(q,(0,c[1],c[2]),(.036,c[1]-.014,c[2]),.0075))
def sock(p):
    q=mir(p)-A([.09,0,0]); d=np.abs(cap(q,(0,.09,-.008),(0,.17,-.006),.064,.073))-.008; return si(d,np.abs(q[...,1]-.15)-.022,.01)
# ---- 頭 ----
def base(p,w=.245,h=.222,d=.222,y=0): return ell(p,HC+A([0,y,0]),(w,h,d))
def smile(p,w=.06,y=-.075,z=.21,o=.02,k=.5):   # 笑開的嘴
    q=p-(HC+A([0,y,z])); u=q.copy(); u[...,1]-=k*u[...,0]**2*9; return np.maximum(ell(u,(0,0,0),(w,o,.055)),u[...,1]-o*.35)
def ear(q,c,r,ax,tilt,fl=.45): return ell(rot(rot(q,c,'z',tilt),c,'x',ax),c,r)
EYE={}   # 種類 → (x,y,z,r,虹膜色)
def H_bear(p):
    q=mir(p); d=U(.06,base(p),ell(q,HC+A([.11,-.07,.09]),(.115,.095,.10)),ell(p,HC+A([0,-.06,.17]),(.088,.064,.075)))
    e=cap(q,HC+A([.178,.19,-.02]),HC+A([.19,.215,-.02]),.072); e=ss(e,ell(q,HC+A([.19,.215,.065]),(.046,.046,.045)),.02); d=su(d,e,.025)
    return ss(d,smile(p,.045,-.108,.225,.016),.006)
def H_cat(p):
    q=mir(p); d=U(.06,base(p,.25,.215,.215),ell(q,HC+A([.12,-.065,.07]),(.115,.088,.105)))
    d=su(d,U(.02,ell(q,HC+A([.034,-.068,.192]),(.046,.038,.045)),ell(p,HC+A([0,-.10,.175]),(.042,.03,.04))),.02)
    e=cone(q,HC+A([.15,.12,-.01]),HC+A([.195,.30,-.02]),.092,.014); e=ss(e,cone(q,HC+A([.157,.13,.055]),HC+A([.197,.285,.02]),.062,.008),.018); d=su(d,e,.03)
    return ss(d,smile(p,.034,-.112,.215,.013),.006)
def cone(p,a,b,ra,rb): return cap(p,a,b,ra,rb)
def H_frog(p):
    q=mir(p); d=U(.06,ell(p,HC+A([0,-.03,0]),(.27,.185,.225)),ell(p,HC+A([0,-.07,.06]),(.22,.12,.19)))
    d=su(d,sph(q,HC+A([.135,.135,.075]),.098),.035)
    d=ss(d,wide(p),.008); return su(d,cap(q,HC+A([.022,-.018,.236]),HC+A([.03,-.016,.226]),.008),.014)
def wide(p):
    q=p-(HC+A([0,-.078,.2])); u=q.copy(); u[...,1]-=u[...,0]**2*2.2; return np.maximum(ell(u,(0,0,0),(.165,.030,.10)),u[...,1]-.012)
def H_penguin(p):
    q=mir(p); d=U(.06,base(p,.24,.222,.222),ell(q,HC+A([.10,-.07,.08]),(.12,.09,.105)))
    for i,(x,h) in enumerate(((-.02,.075),(.0,.1),(.022,.07))): d=su(d,cap(p,HC+A([x*.5,.20,0]),HC+A([x*1.6,.21+h,-.045]),.022,.005),.02)
    return d
def H_rabbit(p):
    q=mir(p); d=U(.06,base(p,.235,.215,.215),ell(q,HC+A([.105,-.075,.085]),(.112,.088,.10)),ell(p,HC+A([0,-.055,.17]),(.07,.05,.065)))
    d=su(d,ell(q,HC+A([.03,-.075,.205]),(.038,.032,.036)),.02)
    c=HC+A([.095,.36,-.03]); e=ell(rot(q,c,'z',-.16),c,(.066,.20,.042)); e=ss(e,ell(rot(q,c,'z',-.16),c+A([0,-.01,.038]),(.037,.155,.026)),.014)
    return ss(su(d,e,.03),smile(p,.03,-.112,.215,.013),.006)
def H_lion(p):
    q=mir(p); d=U(.06,base(p,.215,.215,.215),ell(q,HC+A([.09,-.065,.09]),(.10,.085,.10)),ell(p,HC+A([0,-.05,.17]),(.082,.06,.08)))
    d=su(d,ell(q,HC+A([.036,-.068,.215]),(.046,.038,.042)),.02)
    e=cap(q,HC+A([.15,.185,.035]),HC+A([.16,.20,.035]),.058); e=ss(e,ell(q,HC+A([.16,.205,.095]),(.034,.034,.035)),.014); d=su(d,e,.02)
    return ss(d,smile(p,.042,-.115,.235,.015),.006)
def H_mane(p):
    d=tor(p,HC+A([0,0,-.05]),.19,.085,'z'); d=U(.05,d,ell(p,HC+A([0,0,-.10]),(.25,.25,.16)))
    for r,n,l,z in((.235,15,.13,-.02),(.215,13,.15,-.10),(.15,10,.15,-.17)):
        for i in range(n):
            a=(i+.5*(z<-.05))/n*2*np.pi+.1; u=A([np.cos(a),np.sin(a),0]); k=1+.18*np.sin(i*2.4); tw=A([-u[1],u[0],0])*.045
            m=HC+u*r+A([0,0,z]); d=su(d,cap(p,m,m+u*l*.62*k+tw+A([0,0,-.02]),.055,.022),.018); d=su(d,cap(p,m+u*l*.62*k+tw+A([0,0,-.02]),m+u*l*k+tw*2.2+A([0,0,-.015]),.024,.006),.012)
    return d
def H_fox(p):
    q=mir(p); d=U(.06,base(p,.235,.205,.21),ell(q,HC+A([.125,-.06,.05]),(.115,.082,.105)))
    d=U(.05,d,cap(p,HC+A([0,-.055,.14]),HC+A([0,-.062,.262]),.072,.034))
    for s in(0,1): d=su(d,cap(q,HC+A([.2,-.05-.05*s,.02]),HC+A([.285-.03*s,-.085-.055*s,.0]),.045,.008),.03)
    e=cap(q,HC+A([.14,.11,-.01]),HC+A([.195,.315,-.02]),.088,.012); e=ss(e,cap(q,HC+A([.148,.13,.055]),HC+A([.195,.295,.02]),.058,.006),.016); d=su(d,e,.03)
    return ss(d,smile(p,.036,-.108,.225,.013),.006)
def H_koala(p):
    q=mir(p); d=U(.06,base(p,.24,.215,.215),ell(q,HC+A([.10,-.075,.085]),(.115,.09,.105)),ell(p,HC+A([0,-.085,.17]),(.07,.05,.06)))
    c=HC+A([.245,.12,-.02]); e=ell(q,c,(.118,.118,.06)); e=ss(e,ell(q,c+A([.006,-.006,.06]),(.072,.072,.04)),.02)
    for i in range(7): a=-.9+i*.42; u=A([np.cos(a),np.sin(a),0]); e=su(e,cap(q,c+u*.085,c+u*.142,.028,.008),.016)
    return ss(su(d,e,.03),smile(p,.036,-.125,.215,.013),.006)
def H_dog(p):
    q=mir(p); d=U(.06,base(p,.245,.212,.212),ell(q,HC+A([.125,-.07,.065]),(.115,.09,.11)))
    d=U(.045,d,cap(p,HC+A([0,-.06,.14]),HC+A([0,-.066,.232]),.078,.05))
    e=cap(q,HC+A([.15,.13,-.01]),HC+A([.185,.262,.012]),.075,.016); e=ss(e,cap(q,HC+A([.156,.145,.045]),HC+A([.187,.25,.045]),.048,.006),.015); d=su(d,e,.03)
    return ss(d,smile(p,.046,-.118,.235,.017),.006)
def H_robot(p):
    d=rbox(p,HC,(.23,.19,.19),.075); d=ss(d,rbox(p,HC+A([0,.005,.215]),(.175,.115,.055),.04),.008)
    q=mir(p); d=np.minimum(d,np.maximum(cyl(q,HC+A([.245,0,0]),.07,.03),-1)); return d
def cyl(q,c,r,h):
    u=q-A(c); a=np.hypot(u[...,1],u[...,2])-r; b=np.abs(u[...,0])-h; return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a+.012,0),np.maximum(b+.012,0))-.012*((a>-.012)&(b>-.012))
def visor(p): return rbox(p,HC+A([0,.005,.172]),(.172,.112,.03),.028)
def antenna(p): return U(.004,cap(p,HC+A([0,.18,0]),HC+A([0,.30,0]),.011),cap(p,HC+A([0,.175,0]),HC+A([0,.195,0]),.035,.022))
NOSE={'bear':((0,-.035,.243),(.034,.022,.02),'#17131c'),'cat':((0,-.045,.238),(.021,.015,.014),'#f08a96'),'rabbit':((0,-.038,.236),(.022,.015,.014),'#f29aa8'),'lion':((0,-.03,.255),(.036,.024,.02),'#5a2c22'),'fox':((0,-.045,.294),(.026,.021,.02),'#17131c'),'koala':((0,-.03,.222),(.044,.064,.034),'#221c26'),'dog':((0,-.04,.282),(.030,.022,.02),'#17131c')}
EYES={'bear':(.088,.028,.188,0.053,'#3a2214'),'cat':(.098,.022,.178,0.062,'#4aa83a'),'frog':(.135,.145,.112,0.078,'#d8a020'),'penguin':(.088,.025,.183,0.056,'#3a2a20'),'rabbit':(.10,.022,.176,0.058,'#7a3a2a'),'lion':(.078,.03,.178,0.050,'#8a5a14'),'fox':(.094,.02,.172,0.053,'#b0701a'),'koala':(.098,.03,.178,0.047,'#4a2c18'),'dog':(.09,.024,.175,0.052,'#3a2010')}
TAIL={}
def t_cat(p):
    d=9.; a=A([0,.47,-.13])
    for i in range(7): b=A([.02*np.sin(i*.9),.47+.012*i*i,-.15-.05*min(i,4.5)]); d=su(d,cap(p,a,b,.03),.01) if i else cap(p,a,b,.03); a=b
    return d
def t_fox(p): return U(.05,cap(p,(0,.46,-.13),(.0,.48,-.25),.035,.075),cap(p,(0,.48,-.25),(0,.58,-.35),.082,.07),cap(p,(0,.58,-.35),(0,.70,-.37),.065,.008))
def t_puff(p): return sph(p,(0,.50,-.175),.062)
def t_lion(p): return U(.03,cap(p,(0,.47,-.13),(0,.42,-.27),.022,.018),cap(p,(0,.42,-.27),(0,.52,-.33),.018),cap(p,(0,.52,-.33),(0,.60,-.34),.045,.012))
def t_dog(p):
    d=None; a=A([0,.50,-.14])
    for i in range(1,8): w=i*.72; b=A([.012*i,.545+.072*np.sin(w-1.2)+.012,-.19-.05*np.cos(w-1.2)*1.1+.0]); c=cap(p,a,b,.042); d=c if d is None else su(d,c,.015); a=b
    return d
# ---- 顏色 ----
C=hx
def fur(p,kind,part):
    q=mir(p); y=p[...,1]; z=p[...,2]; x=q[...,0]; n=noise(p,7); n2=noise(p,22); L=lambda h:np.broadcast_to(C(h),p.shape).copy()
    h=p-HC; hq=q-HC
    def spot(c,r,s=.03): return 1-sm(-s,s,ell(q,HC+A(c),r))
    if kind=='bear':
        c=L('#f3efe6'); k=C('#25222b')
        if part=='head': c=mix(c,k,np.maximum(sm(.155,.175,np.hypot(hq[...,0],h[...,1]))*sm(.13,.155,hq[...,1]),spot((.098,.016,.18),(.066,.078,.085),.012))); c=mix(c,C('#3a343e'),spot((.19,.215,.05),(.05,.05,.05),.01))
        else: c=mix(c,k,np.maximum(sm(.10,.13,x)*sm(.5,.55,y),sm(.42,.36,y)))
    elif kind=='cat':
        c=mix(L('#f0a044'),C('#e08a30'),n); w=C('#fff3e0'); st=C('#b45a18')
        if part=='head':
            s=sm(.25,.6,np.sin(hq[...,0]*92+1.57))*sm(.10,.13,h[...,1])*sm(.10,.08,hq[...,0]); s=np.maximum(s,sm(.35,.7,np.sin(h[...,1]*88+1.2+hq[...,0]*16))*sm(.155,.19,hq[...,0])*sm(.10,.05,h[...,1])*sm(-.13,-.08,h[...,1]))
            s=np.maximum(s,sm(.3,.7,np.sin(np.arctan2(h[...,0],h[...,1])*9))*sm(-.06,-.12,z)); c=mix(c,st,s*.85); c=mix(c,w,np.maximum(spot((.0,-.095,.15),(.10,.066,.11),.025),spot((.05,-.14,.10),(.12,.055,.12),.03))); c=mix(c,C('#f2a8a0'),spot((.168,.19,.055),(.052,.105,.05),.012))
        elif part=='tail': c=mix(c,st,sm(.1,.6,np.sin(z*70+y*40))); c=mix(c,w,sm(.68,.74,y))
        else: c=mix(c,st,sm(.3,.7,np.sin((x*.77-y*.64)*95))*sm(.17,.2,x)*.8); c=mix(c,w,np.maximum(sm(.375,.40,x),sm(.17,.13,y)))
    elif kind=='frog':
        c=mix(L('#5cb83c'),C('#3f9a34'),sm(.35,.7,n)); c=mix(c,C('#2f7c2c'),sm(.66,.72,noise(p,14))*sm(.0,.08,h[...,1] if part=='head' else -z)*.8); b=C('#e4f0a8')
        if part=='head': c=mix(c,b,sm(-.055,-.085,h[...,1]-2.0*h[...,0]**2)*sm(-.1,.02,z)); c=mix(c,C('#f0907a'),spot((.19,-.045,.13),(.035,.026,.05),.02)*.6)
    elif kind=='penguin':
        c=mix(L('#2c3656'),C('#222a46'),n); w=C('#fbfaf4')
        if part=='head': c=mix(c,w,np.maximum(spot((.088,.0,.17),(.088,.098,.13),.012),spot((.0,-.085,.15),(.135,.09,.14),.014))); c=mix(c,C('#ffb84a'),spot((.19,-.075,.10),(.045,.055,.07),.02)*.9)
    elif kind=='rabbit':
        c=mix(L('#fbf3ec'),C('#efe0d6'),n); g=C('#c9a894')
        if part=='head': c=mix(c,C('#f4a6ae'),spot((.095,.35,.0),(.044,.16,.03),.012)*sm(-.03,-.012,z)); c=mix(c,g,sm(.50,.56,h[...,1])*.7); c=mix(c,C('#f6b8b4'),spot((.14,-.055,.15),(.036,.026,.06),.02)*.6)
        else: c=mix(c,g,sm(.385,.42,x)*.5)
    elif kind=='lion':
        c=mix(L('#eab154'),C('#dd9c3c'),n); w=C('#fdeecb')
        if part=='head': c=mix(c,w,np.maximum(spot((.02,-.09,.17),(.085,.058,.10),.02),spot((.075,.075,.18),(.04,.022,.05),.015))); c=mix(c,C('#c98a5a'),spot((.16,.205,.08),(.036,.036,.03),.01))
        elif part=='mane': c=mix(L('#8e4318'),C('#c26a24'),np.clip(n*.8+.5*n2*.6,0,1)); c=mix(c,C('#6a2c10'),sm(.34,.22,np.hypot(h[...,0],h[...,1]))*.6)
        elif part=='tail': c=mix(c,C('#8e4318'),sm(.48,.53,y)*sm(-.28,-.31,z))
        else: c=mix(c,w,sm(.385,.42,x)*.6)
    elif kind=='fox':
        c=mix(L('#e2702a'),C('#cc5a1c'),n); w=C('#fff4e6'); k=C('#2a1c1a')
        if part=='head': c=mix(c,w,np.maximum(sm(-.035,-.065,h[...,1]-.28*hq[...,0]+.10*sm(.16,.26,z)),spot((.20,-.085,.03),(.10,.05,.08),.02))*sm(-.09,-.02,z)); c=mix(c,k,sm(.215,.245,h[...,1])); c=mix(c,C('#f0d8c8'),spot((.165,.19,.06),(.045,.09,.045),.012))
        elif part=='tail': c=mix(c,w,sm(.60,.66,y+.25*n2*.2))
        else: c=mix(c,k,np.maximum(sm(.30,.35,x),sm(.20,.15,y)))
    elif kind=='koala':
        c=mix(L('#98a2b0'),C('#858f9f'),n); w=C('#eef0f2')
        if part=='head': c=mix(c,w,np.maximum(spot((.0,-.155,.12),(.10,.06,.12),.03),.0)); c=mix(c,C('#e8c4c8'),spot((.25,.114,.03),(.07,.07,.045),.012)); c=mix(c,w,sm(.325,.37,hq[...,0])*.8)
    elif kind=='dog':
        c=mix(L('#d98a3c'),C('#c67628'),n); w=C('#fff3e2')
        if part=='head': c=mix(c,w,np.maximum(np.maximum(sm(-.02,-.06,h[...,1]-.20*hq[...,0]),spot((.075,.088,.18),(.034,.022,.05),.012)),spot((.0,-.075,.2),(.085,.056,.12),.02))*sm(-.06,.0,z)); c=mix(c,C('#f0c8b8'),spot((.162,.19,.06),(.04,.07,.04),.012))
        elif part=='tail': c=mix(c,w,sm(-.19,-.225,z)*.9)
        else: c=mix(c,w,np.maximum(sm(.36,.40,x),sm(.17,.12,y)))
    else: c=L('#c9d3e0')
    return c*(.94+.10*n2)[...,None]
# ---- 網格 ----
def mc(f,lo,hi,st):
    lo=A(lo,float); ax=[np.arange(lo[i],hi[i]+st,st) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=f(G.reshape(-1,3)).reshape(G.shape[:3]); v,t,_,_=marching_cubes(D,0,spacing=(st,)*3); return v+lo,t
def mesh(f,lo,hi,st,tri,even=0):
    if even:   # 三角形大小一致，顏色才不會拉成條
        for _ in range(4):
            t=mc(f,lo,hi,st)[1]; k=(len(t)/tri)**.5
            if .93<k<1.05: break
            st*=k
    v,t=mc(f,lo,hi,st); lo=A(lo,float)
    me=bpy.data.meshes.new('m'); me.from_pydata(v.tolist(),[],t[:,::-1].tolist()); ob=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(ob)
    if len(t)>tri*1.1:
        m=ob.modifiers.new('d','DECIMATE'); m.ratio=tri/len(t); dg=bpy.context.evaluated_depsgraph_get(); me2=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.data=me2
    me=ob.data; me.calc_loop_triangles(); v=np.array([w.co[:] for w in me.vertices]); t=np.array([w.vertices[:] for w in me.loop_triangles]); bpy.data.objects.remove(ob)
    e=1e-3
    for _ in range(2):   # 拉回真正的表面
        g=np.stack([f(v+A(d)*e)-f(v-A(d)*e) for d in np.eye(3)],-1)/(2*e); l=ln(g)[:,None]; g/=np.maximum(l,1e-5); v=v-g*np.clip(f(v)/np.maximum(l[:,0],.3),-.004,.004)[:,None]
    g=np.stack([f(v+A(d)*e)-f(v-A(d)*e) for d in np.eye(3)],-1); n=g/np.maximum(ln(g)[:,None],1e-6)
    E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]])      # 法線抹順，中線才不會有一條摺痕
    for _ in range(2): m=n.copy(); np.add.at(m,E[:,0],n[E[:,1]]*.5); np.add.at(m,E[:,1],n[E[:,0]]*.5); n=m/np.maximum(ln(m)[:,None],1e-6)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fl=(np.cross(b-a,c-a)*(n[t].sum(1))).sum(-1)<0; t[fl]=t[fl][:,::-1]
    return v,n,t
def uvs(c,r,nu=20,nv=14,rx=None):
    """橢球（眼睛、鼻子、牙齒）"""
    c=A(c,float); r=np.broadcast_to(A(r,float),3); V=[];T=[]
    for i in range(nv+1):
        for j in range(nu): a=np.pi*i/nv; b=2*np.pi*j/nu; V.append((np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)))
    V=A(V)
    for i in range(nv):
        for j in range(nu): a=i*nu+j; b=i*nu+(j+1)%nu; T+=[(a,a+nu,b),(b,a+nu,b+nu)]
    n=V/r; n/=ln(n)[:,None]; v=c+V*r; T=A(T); x,y,z=v[T[:,0]],v[T[:,1]],v[T[:,2]]; ok=ln(np.cross(y-x,z-x))>1e-9; T=T[ok]
    fl=(np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]])*n[T].sum(1)).sum(-1)<0; T[fl]=T[fl][:,::-1]; return v,n,T,V
B0,B1=(-.56,0,-.2),(.56,1.0,.25)
def bones(v,part):
    """兩根骨頭和權重（前一根的權重）"""
    N=len(v); a=np.zeros(N,int); b=np.zeros(N,int); w=np.ones(N); x=v[:,0]; L=x<0; q=mir(v)
    if part in('head','mane'): a[:]=b[:]=2; return a,b,w
    if part=='tail': return a,b,w
    if part in('shoe',): s=np.where(L,11,14); return s,s.copy(),w
    d=A(EL)-A(SH); d/=np.linalg.norm(d); s=(q-A(SH))@d; up=1 if part in('body','jersey') else 0
    arm=(s>-.03)&(q[:,0]>.13)&(up==1)&(ln(np.cross(q-A(SH),d))<np.where(s>L1*1.5,.2,.11))&((v[:,1]>.5)|(q[:,0]>.3))
    a[:]=1; b[:]=0; w=sm(.49,.58,v[:,1])
    nk=~arm&(v[:,1]>.84); a[nk]=2; b[nk]=1; w[nk]=sm(.84,.93,v[nk,1])
    k=arm&(s<L1*.6); a[k]=np.where(L[k],3,6); b[k]=1; w[k]=sm(-.045,.045,s[k])
    k=arm&(s>=L1*.6)&(s<L1*1.6); a[k]=np.where(L[k],4,7); b[k]=np.where(L[k],3,6); w[k]=sm(L1-.045,L1+.045,s[k])
    k=arm&(s>=L1*1.6); a[k]=np.where(L[k],5,8); b[k]=np.where(L[k],4,7); w[k]=sm(L1*2-.03,L1*2+.02,s[k])
    lg=~arm&(v[:,1]<.47); y=v[:,1]; k=lg&(y>=.33); a[k]=np.where(L[k],9,12); b[k]=0; w[k]=sm(.47,.37,y[k])*sm(.0,.05,q[k,0])*.5+.5*sm(.47,.37,y[k])
    k=lg&(y<.33); a[k]=np.where(L[k],10,13); b[k]=np.where(L[k],9,12); w[k]=sm(.30,.20,y[k])
    k=lg&(y<.14); a[k]=np.where(L[k],11,14); b[k]=np.where(L[k],10,13); w[k]=sm(.14,.07,y[k])
    return a,b,w
class Part:
    def __init__(s,v,n,t,c,m,fl,bn): s.v,s.n,s.t,s.c,s.m,s.fl,s.bn=v,n,t,c,np.full(len(v),m),np.broadcast_to(fl,len(v)).astype(float).copy(),bn; s.ao=np.ones(len(v))
def cut(P,keep):
    k=keep[P.t].any(1); t=P.t[k]; u=np.unique(t); r=np.full(len(P.v),-1); r[u]=np.arange(len(u)); P.t=r[t]
    for a in('v','n','c','m','fl','ao'): setattr(P,a,getattr(P,a)[u])
    P.bn=tuple(x[u] for x in P.bn); return P
def one(v,i): a=np.full(len(v),i); return a,a.copy(),np.ones(len(v))
KINDS=['bear','cat','frog','penguin','rabbit','robot','lion','fox','koala','dog']
def dirs(n):
    i=np.arange(n)+.5; ph=np.arccos(1-i/n); th=np.pi*(1+5**.5)*i; return np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],-1)
DR=dirs(48)
def occl(P,others,mx=.35):
    V=np.concatenate([o.v for o in others]); o=0; T=[]
    for q in others: T.append(q.t+o); o+=len(q.v)
    bv=BVHTree.FromPolygons(V.tolist(),np.concatenate(T).tolist())
    from mathutils import Vector
    for i in range(len(P.v)):
        n=P.n[i]; u=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]); u/=np.linalg.norm(u); w=np.cross(n,u); D=DR@np.stack([u,w,n]); s=0; g=Vector(P.v[i]+n*.004)
        for d in D:
            h=bv.ray_cast(g,Vector(d),mx)
            if h[0] is not None: s+=1-h[3]/mx*.7
        P.ao[i]=1-s/len(D)
def bodyParts(q):
    R=[]; T=lambda k:int(k*q); st=.0075 if q>.6 else .011
    v,n,t=mesh(body,B0,B1,st*1.4,T(9500),1); P=Part(v,n,t,np.zeros((len(v),3)),FUR,1,bones(v,'body')); P.key='body'
    P.fl=1-.75*sm(.38,.42,np.abs(v[:,0])); keep=(jersey(v)>-.012)&(shorts(v)>-.012)&(v[:,1]>.10)&(v[:,1]<.96); cut(P,keep); R.append(P)
    v,n,t=mesh(jersey,B0,B1,st*1.4,T(5200),1); R.append(Part(v,n,t,np.ones((len(v),3)),CLO1,0,bones(v,'jersey')))
    v,n,t=mesh(shorts,(-.3,.2,-.25),(.3,.6,.25),st,T(2000)); R.append(Part(v,n,t,np.ones((len(v),3)),CLO2,0,bones(v,'shorts')))
    bx=((-.2,-.01,-.12),(.2,.22,.2)); s2=.006 if q>.6 else .0095
    v,n,t=mesh(shoe,*bx,s2,T(1700)); c=np.tile(C('#f4f2ee'),(len(v),1)); R.append(Part(v,n,t,c,CLO1,0,bones(v,'shoe')))
    v,n,t=mesh(sole,*bx,s2,T(900)); c=np.tile(C('#f6f5f2'),(len(v),1)); R.append(Part(v,n,t,c,RUB,0,bones(v,'shoe')))
    v,n,t=mesh(sock,*bx,s2,T(700)); a,b,w=one(v,0); L=v[:,0]<0; a=np.where(L,10,13); R.append(Part(v,n,t,np.tile(C('#f8f8f6'),(len(v),1)),CLO3,0,(a,a.copy(),w)))
    if q>.6: v,n,t=mesh(lace,*bx,.005,900); R.append(Part(v,n,t,np.tile(C('#ffffff'),(len(v),1)),CLO3,0,bones(v,'shoe')))
    return R
def headParts(k,q):
    R=[]; T=lambda z:int(z*q); st=.0075 if q>.6 else .012; f=globals()['H_'+k]; bx=((-.42,.80,-.30),(.42,1.68,.36))
    v,n,t=mesh(f,*bx,st,T(8600 if k!='robot' else 3000)); m={'robot':MET,'frog':SKN}.get(k,FUR); c=fur(v,k,'head'); P=Part(v,n,t,c,m,1,bones(v,'head'))
    h=v-HC; hq=mir(v)-HC
    if k!='robot':
        # 嘴巴裡面
        mo=(wide(v) if k=='frog' else smile(v,*{'bear':(.045,-.108,.225,.016),'cat':(.034,-.112,.215,.013),'rabbit':(.03,-.112,.215,.013),'lion':(.042,-.115,.235,.015),'fox':(.036,-.108,.225,.013),'koala':(.036,-.125,.215,.013),'dog':(.046,-.118,.235,.017)}.get(k,(.001,0,9,.001))))
        k2=sm(.004,-.002,mo); P.c=mix(P.c,C('#5a1620'),k2); P.c=mix(P.c,C('#e0606a'),k2*sm(-.006,-.016,h[:,1]-{'frog':-.082}.get(k,-.112)))
        P.m=np.where(k2>.6,MOU,P.m)
        if k in EYES: x,y,z,r,_=EYES[k]; e=ln(hq-A([x,y,z]))-r; P.fl*=sm(.002,.045,e)
        P.fl*=sm(.0,.03,mo)
        if k in NOSE: P.fl*=sm(.0,.04,ell(v,HC+A(NOSE[k][0]),NOSE[k][1]))*(.45+.55*sm(.13,.06,h[:,2]-.10*0))
        P.fl=np.maximum(P.fl,.0)
        if k=='koala': P.fl*=1+.6*sm(.25,.33,hq[:,0])
    R.append(P)
    if k=='lion':
        v,n,t=mesh(H_mane,((-.48,.60,-.42)),(.48,1.55,.2),st*1.1,T(6000)); R.append(Part(v,n,t,fur(v,k,'mane'),FUR,1.15,bones(v,'mane')))
    tl={'cat':t_cat,'fox':t_fox,'rabbit':t_puff,'bear':t_puff,'koala':t_puff,'lion':t_lion,'dog':t_dog}.get(k)
    if tl: v,n,t=mesh(tl,(-.16,.3,-.5),(.16,.85,-.05),st,T(1300),1); c=fur(v,k,'tail'); c=np.tile(C('#25222b'),(len(v),1)) if k=='bear' else c; R.append(Part(v,n,t,c,FUR,1,one(v,0)))
    nu,nv=(20,13) if q>.6 else (11,7)
    if k in EYES:
        x,y,z,r,ic=EYES[k]
        for s in(-1,1):
            c0=HC+A([s*x,y,z]); v,n,t,u=uvs(c0,(r,r*1.08,r*.72) if k!='frog' else (r,r,r*.8),nu,nv); look=A([-s*.10,.02,1.]); look/=np.linalg.norm(look); d=u@look
            pu=.80 if k!='frog' else .84; c=np.tile(C('#fbfaf6'),(len(v),1)); c=mix(c,C(ic)*.45,sm(pu-.33,pu-.29,d)); c=mix(c,C(ic)*1.15,sm(pu-.26,pu-.18,d)); pup=d if k not in('cat','frog','fox') else 1-np.hypot(*( (u[:,0]-look[0])*(2.0 if k!='frog' else .7),(u[:,1]-look[1])*(.9 if k!='frog' else 2.0)))*.55
            c=mix(c,C('#0b0910'),sm(pu,pu+.05,d) if k not in('cat','frog','fox') else sm(.80,.84,pup)); c=mix(c,C('#ffffff'),sm(.965,.985,u@(A([.22,.34,.9])/np.linalg.norm([.22,.34,.9])))); R.append(Part(v,n,t,c,GLO,0,one(v,2)))
            # 上眼皮
            if k!='frog' or 1:
                v,n,t,u=uvs(c0+A([0,.002,-.003]),A([r,r*1.08,r*.74] if k!='frog' else [r,r,r*.82])*1.10,nu,nv); ang={'cat':.30,'fox':.34,'lion':.30}.get(k,.05)*s; yy=u[:,1]*np.cos(ang)-u[:,0]*np.sin(ang); lid=Part(v,n,t,fur(v,k,'head')*.72,m if k=='frog' else FUR,.12,one(v,2)); kk=(yy>.74)&(u[:,2]>-.55); R.append(cut(lid,kk))
    if k in NOSE: o,r,c=NOSE[k]; v,n,t,u=uvs(HC+A(o),r,nu,nv); v[:,1]-=.25*np.abs(v[:,0])*(v[:,1]<HC[1]+o[1])*0; R.append(Part(v,n,t,np.tile(C(c),(len(v),1)),GLO,0,one(v,2)))
    if k=='rabbit':
        for s in(-1,1): v,n,t=mesh(lambda p,s=s:rbox(p,HC+A([s*.0125,-.118,.222]),(.0115,.019,.007),.005),(-.05,.9,.2),(.05,1.0,.26),.004,T(160)); R.append(Part(v,n,t,np.tile(C('#fffef8'),(len(v),1)),GLO,0,one(v,2)))
    if k=='penguin':
        def beak(p): q=p-HC; u=U(.02,ell(p,HC+A([0,-.035,.225]),(.062,.030,.055)),cap(p,HC+A([0,-.03,.22]),HC+A([0,-.044,.300]),.034,.012)); return u
        def beak2(p): return U(.02,ell(p,HC+A([0,-.058,.215]),(.05,.018,.05)),cap(p,HC+A([0,-.06,.21]),HC+A([0,-.07,.275]),.024,.010))
        for g,c in((beak,'#f59a22'),(beak2,'#dd7a14')): v,n,t=mesh(g,(-.1,.93,.1),(.1,1.1,.33),.006,T(600)); R.append(Part(v,n,t,np.tile(C(c),(len(v),1)),GLO,0,one(v,2)))
    if k in('cat','rabbit','fox','lion'):   # 鬍鬚
        V=[];Tt=[];N=[]
        for s in(-1,1):
            for i in(-1,0,1):
                a=HC+A([s*.06,-.07+i*.014,.21]); pts=[a+A([s*.062*j,(.012*i-.004)*j-.004*j*j,-.012*j*j]) for j in range(4)]
                for (o1,o2) in(((0,1,0),(0,0,1)),((0,0,1),(0,1,0))):
                    b=len(V)
                    for j,pz in enumerate(pts): w=.0022*(1-j/3.3); V+=[pz+A(o1)*w,pz-A(o1)*w]; N+=[o2,o2]
                    for j in range(3): x0=b+j*2; Tt+=[(x0,x0+1,x0+2),(x0+1,x0+3,x0+2),(x0,x0+2,x0+1),(x0+1,x0+2,x0+3)]
        R.append(Part(A(V),A(N,float),A(Tt),np.tile(C('#ffffff'),(len(V),1)),GLO,0,one(V,2)))
    if k=='robot':
        v,n,t=mesh(visor,(-.2,.9,.1),(.2,1.25,.25),.007,T(900)); R.append(Part(v,n,t,np.tile(C('#0b1220'),(len(v),1)),GLO,0,one(v,2)))
        v,n,t=mesh(antenna,(-.06,1.2,-.06),(.06,1.42,.06),.006,T(400)); R.append(Part(v,n,t,np.tile(C('#8a94a8'),(len(v),1)),MET,0,one(v,2)))
        v,n,t,u=uvs(HC+A([0,.325,0]),.036,nu,nv); R.append(Part(v,n,t,np.tile(C('#ff5a4a'),(len(v),1)),EMI,0,one(v,2)))
        for s in(-1,1):
            v,n,t,u=uvs(HC+A([s*.072,.03,.196]),(.030,.042,.010),nu,nv); R.append(Part(v,n,t,np.tile(C('#62f0ff'),(len(v),1)),EMI,0,one(v,2)))
        def mo(p): d=9.;
        pts=[HC+A([x,-.045-.022*(1-(x/.065)**2),.199]) for x in np.linspace(-.065,.065,7)]
        g=lambda p:np.min([cap(p,pts[i],pts[i+1],.0085) for i in range(6)],0); v,n,t=mesh(g,(-.09,.95,.17),(.09,1.06,.23),.005,T(500)); R.append(Part(v,n,t,np.tile(C('#62f0ff'),(len(v),1)),EMI,0,one(v,2)))
    return R
def pack(L,bc=None):
    """毛的三角形排前面（要多畫幾層），回傳 位元組、毛的索引數"""
    L=sorted(L,key=lambda P:0 if P.m[0]==FUR else 1); V=[];I=[];o=0;nf=0
    for P in L:
        k=len(P.v); a=np.zeros(k,dtype=[('p','<i2',3),('m','u1'),('x','u1'),('n','i1',3),('f','u1'),('c','u1',3),('ao','u1'),('b','u1',2),('w','u1'),('y','u1')])
        a['p']=np.round(P.v*16000); a['n']=np.round(P.n*127); a['f']=np.clip(P.fl*127,0,255); a['c']=np.clip(P.c*255,0,255); a['ao']=np.clip(P.ao*255,0,255); a['m']=P.m; a['b'][:,0]=P.bn[0]; a['b'][:,1]=P.bn[1]; a['w']=np.clip(P.bn[2]*255,0,255); V.append(a); I.append(P.t+o)
        if P.m[0]==FUR: nf+=P.t.size
        o+=k
    I=np.concatenate(I).astype('<u2').reshape(-1); assert o<65536; return np.concatenate(V),I,nf
only=sys.argv[2].split(',') if len(sys.argv)>2 else KINDS
blob=b'';J={'body':[],'kinds':KINDS,'head':{}}
def put(b):
    global blob; o=len(blob); blob+=b; blob+=b'\0'*(-len(blob)%4); return o
for lv,q in enumerate((1,.27)):
    B=bodyParts(q); hd={k:headParts(k,q) for k in only}
    ref=hd[only[0]]
    for P in B: occl(P,B+ref[:1])
    cols={}
    for k in only:
        for P in hd[k]: occl(P,hd[k]+B[:2])
    V,I,nf=pack(B); e={'v':put(V.tobytes()),'nv':len(V),'i':put(I.tobytes()),'ni':len(I),'nf':nf,'col':{}}
    fb=sorted(B,key=lambda P:0 if P.m[0]==FUR else 1)[0]
    for k in only: c=np.clip(fur(fb.v,k,'body')*255,0,255).astype('u1'); c=np.concatenate([c,np.full((len(c),1),255,'u1')],1); e['col'][k]=put(c.tobytes())
    e['nb']=len(fb.v); J['body'].append(e)
    for k in only: V,I,nf=pack(hd[k]); J['head'].setdefault(k,[]).append({'v':put(V.tobytes()),'nv':len(V),'i':put(I.tobytes()),'ni':len(I),'nf':nf}); print(lv,k,len(V),len(I)//3,flush=True)
    print('body',lv,len(B),e['nv'],e['ni']//3)
# 打包：同一欄的位元組排在一起再記差值，壓縮後小很多；開頭 4 位元組是 json 長度
import zlib
def sq(a): a=np.asarray(a,'u1').T.copy(); a[:,1:]=(a[:,1:].astype(int)-a[:,:-1].astype(int))&255; return a.tobytes()
def pk(e):
    global out; v=np.frombuffer(blob,'u1',e['nv']*20,e['v']).reshape(-1,20); i=np.frombuffer(blob,'<u2',e['ni'],e['i']).astype(int); d=np.diff(i,prepend=0)&65535; r={'nv':e['nv'],'ni':e['ni'],'nf':e['nf'],'o':len(out)}
    out+=sq(v)+sq(np.stack([d&255,d>>8],1)); return r
out=b'';Z={'kinds':J['kinds'],'body':[],'head':{}}
for e in J['body']:
    r=pk(e); r['nb']=e['nb']; r['col']={}
    for k,o in e['col'].items(): r['col'][k]=len(out); out+=sq(np.frombuffer(blob,'u1',e['nb']*4,o).reshape(-1,4)[:,:3])
    Z['body'].append(r)
for k,L in J['head'].items(): Z['head'][k]=[pk(e) for e in L]
j=json.dumps(Z,separators=(',',':')).encode(); w=zlib.compressobj(9,8,-15); z=w.compress(struct.pack('<I',len(j))+j+out)+w.flush(); open(OUT+'/mascot.bin','wb').write(z); print(len(out)/1e6,'MB →',len(z)/1e6)
