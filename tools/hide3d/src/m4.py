# 地圖 4：埃及館——高大的神廟石柱廳，往下走是拱頂地窖和彩繪墓室
# 參考實景：羅浮宮古埃及部 323、324、327 室（照片出處寫在 README）；石像、文字圖案都是重新做的
from kit3 import *
def move(Q,s=1.,d=(0,0,0),piv=(0,0,0)):
    """整組造型縮放＋平移"""
    f=lambda p:tuple((a-c)*s+b for a,b,c in zip(p,d,piv));o=[]
    for t,*a in Q:
        if t=='ball':o.append((t,f(a[0]),tuple(x*s for x in a[1])))
        elif t=='hull':o.append((t,[f(p) for p in a[0]]))
        else:o.append((t,f(a[0]),f(a[1]),*[x*s for x in a[2:]]))
    return o
HEAD=lambda:sphinx()[25:-2]
def pharaoh():
    """坐著的法老：方形寶座、雙手平放膝上"""
    Q=[('hull',[(a,b,c) for a in(-.36,.36) for b in(-.74,.46) for c in(0,.07)]),('hull',[(a,b,c) for a in(-.33,.33) for b in(-.02,.44) for c in(.03,.74)]),('hull',[(a,b,c) for a in(-.33,.33) for b in(.30,.44) for c in(.6,.96)]),('hull',[(a,b,c) for a in(-.10,.10) for b in(.24,.42) for c in(.7,1.72)])]
    for g in(-1,1):Q+=[('cap',(g*.155,.10,.80),(g*.165,-.42,.79),.135,.115),('cap',(g*.165,-.44,.76),(g*.165,-.40,.14),.105,.075),('cap',(g*.165,-.42,.09),(g*.165,-.62,.075),.066,.055),('cap',(g*.33,.08,1.40),(g*.385,.12,1.06),.088,.072),('cap',(g*.385,.10,1.05),(g*.20,-.28,.935),.070,.052),('ball',(g*.18,-.36,.915),(.062,.115,.030)),('ball',(g*.15,.0,1.30),(.16,.135,.13))]
    Q+=[('hull',[(a,b,c) for a in(-.26,.26) for b in(-.46,.12) for c in(.72,.86)]),('ball',(0,.10,.98),(.215,.16,.24)),('ball',(0,.09,1.27),(.285,.165,.22)),('cap',(-.25,.09,1.42),(.25,.09,1.42),.105,.105)]
    return Q+move(HEAD(),.60,(0,.09,1.52),(0,-1.0,1.30))
def standing(crown=1):
    """站著的法老：左腳往前、雙手貼身、高冠"""
    Q=[('hull',[(a,b,c) for a in(-.30,.30) for b in(-.50,.34) for c in(0,.08)]),('hull',[(a,b,c) for a in(-.13,.13) for b in(.12,.28) for c in(.05,1.78)])]
    for g,y in((-1,-.20),(1,.06)):Q+=[('cap',(g*.115,.03,.92),(g*.115,y*.7,.52),.125,.092),('cap',(g*.115,y*.7,.50),(g*.115,y,.14),.094,.062),('cap',(g*.115,y,.115),(g*.115,y-.22,.10),.060,.050)]
    for g in(-1,1):Q+=[('cap',(g*.315,.03,1.46),(g*.345,.04,1.10),.085,.070),('cap',(g*.345,.04,1.10),(g*.31,-.02,.82),.066,.055),('ball',(g*.30,-.03,.78),(.055,.075,.065)),('ball',(g*.135,-.05,1.36),(.15,.125,.12))]
    Q+=[('hull',[(s*a,b,c) for s in(-1,1) for a,b,c in((.215,-.10,1.04),(.215,.13,1.04),(.255,-.20,.62),(.25,.13,.62),(.10,-.26,.62),(.08,-.17,1.03))]),('ball',(0,.02,1.08),(.21,.145,.18)),('ball',(0,.02,1.33),(.275,.16,.23)),('cap',(-.24,.03,1.47),(.24,.03,1.47),.10,.10)]+move(HEAD(),.58,(0,.03,1.58),(0,-1.0,1.30))
    if crown:Q+=[('cap',(0,.05,1.96),(0,.08,2.26),.135,.10),('ball',(0,.09,2.36),(.085,.085,.10))]
    return Q
def feet():
    """巨大石像只剩下的一雙腳"""
    Q=[('hull',[(a,b,c) for a in(-.70,.70) for b in(-1.05,.62) for c in(0,.34)])]
    for g,y in((-1,0),(1,.10)):
        Q+=[('cap',(g*.34,.16+y,.55),(g*.34,.18+y,1.45),.235,.285),('ball',(g*.34,.22+y,.50),(.21,.26,.19)),('cap',(g*.34,.05+y,.56),(g*.335,-.52+y,.44),.19,.125),('hull',[(g*.34+a,b+y,c) for a,b,c in((-.17,.1,.34),(.17,.1,.34),(-.20,-.55,.34),(.20,-.55,.34),(-.17,-.5,.50),(.17,-.5,.50),(-.14,.1,.62),(.14,.1,.62))])]
        for i in range(5):r=.066-.009*i;Q+=[('cap',(g*(.34-.150+.080*i),-.50+y+.028*i,.42),(g*(.34-.150+.080*i),-.70+y+.045*i,.395),r,r*.92)]
    return Q+[('hull',[(a,b,c) for a in(-.09,.09) for b in(.10,.46) for c in(.3,1.35)])]
def ram():
    """趴著的石獅（薩卡拉那種）：頭轉向側面"""
    S=[('hull',[(a,b,c) for a in(-.40,.40) for b in(-1.0,1.0) for c in(0,.10)]),('ball',(0,-.30,.42),(.27,.40,.30)),('ball',(0,.15,.38),(.25,.50,.27)),('ball',(0,.58,.38),(.28,.36,.29)),('cap',(0,-.46,.52),(0,-.66,.74),.25,.20),('ball',(0,-.60,.66),(.29,.21,.31))]
    S+=[('ball',(0,-.72,.80),(.185,.19,.185)),('ball',(0,-.88,.735),(.115,.12,.095)),('ball',(0,-.97,.755),(.055,.045,.035)),('hull',[(a,b,c) for a in(-.05,.05) for b,c in((-.86,.90),(-.98,.775),(-.86,.74))])]
    for g in(-1,1):S+=[('ball',(g*.175,-.62,.965),(.058,.040,.062)),('ball',(g*.085,-.865,.845),(.035,.03,.022)),('cap',(g*.22,-.45,.32),(g*.23,-.50,.17),.13,.10),('cap',(g*.23,-.50,.16),(g*.23,-.92,.15),.095,.085),('ball',(g*.23,-.95,.145),(.10,.11,.075)),('ball',(g*.27,.56,.30),(.14,.29,.26)),('cap',(g*.33,.72,.16),(g*.33,.26,.15),.09,.08)]+[('ball',(g*.23+(i-1)*.055,-1.03,.125),(.032,.04,.045)) for i in range(3)]
    return S+[('cap',(0,.90,.28),(-.30,.92,.15),.05,.045),('cap',(-.30,.92,.15),(-.42,.50,.14),.045,.05),('ball',(-.43,.42,.145),(.06,.10,.055))]
def build():
    X,Y,Z=28.,18.,7.4;w=World('m4',(X,Y,Z),6);w.ml=1;q=lib(w);k=q.k;P=q.P;WM,PM,SM,KM,GR,GL,GO,ORN,BR,DK,PAP,C1,C2=[getattr(q,n) for n in 'WM PM SM KM GR GL GO ORN BR DK PAP C1 C2'.split()]
    G=lambda key,fn,big=True,r=.8:(lambda g:w.layer(key,big,g[0],g[1],r))(gen(key,fn))
    FL=G('flr4',lambda:p3.ashlar('#b9b2a4',21,2,2,gap=1.5,var=.05,deep=.25),r=.32);TW=G('ter',lambda:p3.ashlar('#cdbc9f',7,2,5,gap=1.6,var=.10,deep=.3),r=.7);CW=w.layer('creamw',True,*p3.stone('#d9ceb6',24,k=.07),r=.85);WS=w.layer('white_st',True,*p3.stone('#ddd3c0',22,k=.06),r=.55);CR=G('crypt',lambda:p3.ashlar('#b99f78',33,2,5,gap=2.6,var=.10,deep=.7),r=.88);DF=G('flr5',lambda:p3.ashlar('#8f8068',37,2,3,gap=2.2,var=.10,deep=.5),r=.5)
    def carved(base,col,dep):
        """刻字石頭：把象形文字壓進別種石材"""
        g=pt.glyphs();A=np.asarray(g[0].convert('L').resize((1024,1024)),np.float32)/255;A=A/A.mean();b=np.asarray(Image.open(gen(base,pt.granite)[0]).convert('RGB').resize((1024,1024)),np.float32)/255;b=np.clip((b*.7+b.mean(2,keepdims=True)*.3)*np.array(col),0,1);return pt.im8(b*np.clip(A,.45,1.15)[...,None]**dep),g[1]
    GG=G('glyph_g',lambda:carved('granite',(1.10,1.05,1.0),1.0),r=.5);GK=G('glyph_k',lambda:carved('granite',(.42,.46,.47),.9),r=.35);G2=G('granite2',lambda:(pt.im8(np.asarray(Image.open(gen('granite',pt.granite)[0]).convert('L'),np.float32)[...,None]/255*np.array([.66,.68,.66])),Image.open(gen('granite',pt.granite)[1])),r=.42);BS=G('basalt',lambda:(pt.im8(np.asarray(Image.open(gen('granite',pt.granite)[0]).convert('L'),np.float32)[...,None]/255*np.array([.29,.33,.31])),Image.open(gen('granite',pt.granite)[1])),r=.24)
    BLU=G('faience',p3.faience,False,.28);TMB=G('tomb',p3.tomb,True,.88);STAR=G('stars',p3.stars,False,.9)
    L3=lib3(w,q,FL,TW,WS,CW,CW);q4,flat,up,steps,ped,scan,seat,arc,zf=[getattr(L3,n) for n in 'q4 flat up steps ped scan seat arc zf'.split()];V=Vector
    F=.8;ZF=zf(8);xw=18.0;xc=18.4;zc=6.6
    # ===== 神廟石柱廳 =====
    flat(0,0,xw,Y,ZF,FL,2.4);D1=(5.2,7.8);D2=(14.7,16.7);HD=F+2.9
    k.wall((0,Y),(0,0),ZF,zc,CW,2.4,(),.6);k.wall((xw,Y),(0,Y),ZF,zc,CW,2.4,(),.6)
    k.wall((xw,0),(xw,Y),ZF,zc,CW,2.4,[(D1[0],D1[1],HD),(D2[0],D2[1],HD-.4)],.6)
    # 高窗那面牆：窗洞之間的牆墩
    ws=[(2.2,4.2),(6.9,8.9),(11.6,13.6)];z0,z1=F+2.3,F+5.0
    k.wall((0,0),(xw,0),ZF,z0,CW,2.4,(),.6);k.wall((0,0),(xw,0),z1,zc,CW,2.4,(),.5);xs=[0]+[a for b in ws for a in b]+[xw]
    for a,b in zip(xs[::2],xs[1::2]):k.wall((a,0),(b,0),z0,z1,CW,2.4,(),.5)
    for a,b in ws:q.window((a,0),(1,0),(0,1),b-a,z0,z1,WS,3,5);w.light('AREA',((a+b)/2,-.12,(z0+z1)/2),210,(.88,.94,1.),b-a-.1,(90,0,0),z1-z0-.1)
    RB=[(0,0),(.05,0),(.05,.30),(.03,.34),(.03,.38),(0,.40)]
    for a,b,h in(((0,0),(xw,0),()),((xw,0),(xw,Y),[(D1[0]-.5,D1[1]+.5,HD),(D2[0]-.5,D2[1]+.5,HD)]),((xw,Y),(0,Y),()),((0,Y),(0,0),())):
        k.run(a,b,ZF,RB,WS,1.4,0,h,True);k.run(a,b,zc-.40,[(0,0),(.05,.02),(.06,.10),(.18,.20),(.22,.24),(.22,.34),(.10,.40)],WS,1.4)
    # 天花板：橫樑和格子
    o=q4((0,0,zc),(xw,0,zc),(xw,Y,zc),(0,Y,zc),CW,(0,0,-1),2.4,.35)
    cx=[4.0,9.0,14.0];cy=[4.6,9.0,13.4]
    for y in cy:x=w.box((xw/2,y,zc-.20),(xw,.62,.42),CW,2.4,bev=.02,col=False);x['lw']=.4
    for x_ in cx:x=w.box((x_,Y/2,zc-.14),(.50,Y,.29),CW,2.4,bev=.02,col=False);x['lw']=.4
    # 棕櫚柱：刻滿文字的花崗岩柱身
    def palm(x,y,L,h=zc-.42-F):
        with w.obj('刻字石柱',0):
            z=ZF;r=.36;k.lathe((x,y,z),[(r*1.75,0),(r*1.78,.05),(r*1.70,.20),(r*1.55,.22),(r*1.02,.22)],WS,32,1.)
            hs=h-1.25;n=30;PR=[[(x+rr*math.cos(a),y+rr*math.sin(a),z+.22+zz) for a in [i*math.tau/n for i in range(n+1)]] for rr,zz in((r,0),(r*1.0,hs*.5),(r*.93,hs-.22))];o=k.grid(PR,[[(i/n*2,zz/1.13) for i in range(n+1)] for zz in(0,hs*.5,hs-.22)],L,lambda c:V((c.x-x,c.y-y,0)));o['smart']=1
            for i in range(5):k.lathe((x,y,z+hs+.045*i),[(r*.92,0),(r*.99,.010),(r*.99,.034),(r*.92,.044)],L,26,.9)
            R=[]
            for t in np.linspace(0,1,12):
                rr=r*(.90+.62*t**2.2);R.append((t*.78,(lambda rr,t:lambda a:((rr*(1+.10*t*abs(math.cos(a*4))**.6-.06*t))*math.cos(a),(rr*(1+.10*t*abs(math.cos(a*4))**.6-.06*t))*math.sin(a)))(rr,t)))
            R+=[(.80,lambda a:(r*1.38*math.cos(a),r*1.38*math.sin(a))),(.72,lambda a:(r*1.0*math.cos(a),r*1.0*math.sin(a)))];k.radial((x,y,z+hs+.22),R,GR if L is GG else G2,64,.9)
            w.box((x,y,z+h-.10),(r*2.05,r*2.05,.26),WS,1.)
    for i,x in enumerate(cx):
        for j,y in enumerate(cy):
            if i!=1 or j==2:palm(x,y,GG if (i+j)%2 else GK)
    # ===== 大石像 =====
    def rail(x0,y0,x1,y1,z=ZF):
        """矮鐵欄杆"""
        P_=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
        with w.obj('鐵欄杆',0):
            for (a,b),(c,d) in zip(P_,P_[1:]+P_[:1]):
                n=max(1,round(math.hypot(c-a,d-b)/1.0))
                for i in range(n):w.box((a+(c-a)*i/n,b+(d-b)*i/n,z+.20),(.035,.035,.42),DK,1.,bev=0,col=False)
                k.beam((a,b,z+.41),(c,d,z+.41),.030,DK,col=False)
    def low(x,y,sx,sy,h=.20,z=ZF):
        with w.obj('白色展台',0):w.box((x,y,z+h/2),(sx,sy,h),WS,1.4,bev=.012)
        return z+h
    z=low(9.,9.,2.3,2.3,.30);k.sculpt(standing(),.018,16000,GR,.9,(9.,9.,z),0,1.95,'法老巨像',3);rail(7.55,7.55,10.45,10.45)
    z=low(2.1,16.2,2.6,2.6,.28);k.sculpt(pharaoh(),.013,12000,GR,.9,(2.1,16.3,z),45,1.42,'法老坐像',3)
    z=low(15.9,16.3,2.4,2.2,.28) if 0 else ZF
    k.sculpt(feet(),.018,9000,GR,.9,(6.5,15.9,low(6.5,15.75,2.0,2.3,.16)),0,1.08,'巨大石腳',3);rail(5.2,14.35,7.8,17.2)
    k.sculpt(pharaoh(),.013,12000,BS,.9,(11.6,16.6,low(11.6,16.4,1.5,1.7,.34)),0,1.18,'黑石坐像',3)
    k.sculpt(sphinx(),.016,11000,G2,.9,(16.0,2.6,low(16.0,2.6,1.6,3.6,.30)),0,.72,'小獅身人面像',3)
    k.sculpt(sphinx(),.016,11000,GR,.9,(16.0,10.4,low(16.0,10.4,1.6,3.6,.30)),0,.72,'小獅身人面像',3)
    for x,y,r_,L in((1.0,9.0,90,BS),(1.0,4.6,90,G2)):k.sculpt(standing(0),.014,9000,L,.9,(x,y,low(x,y,1.2,1.2,.30)),r_,1.12,'法老立像',3)
    for x,r_ in((2.7,0),(6.4,0),(11.4,0)):k.sculpt(ram(),.015,8000,SM,.9,(x,1.25,low(x,1.25,2.5,1.1,.34)),90 if x<9 else -90,.92,'石獅',3)
    # 法老頭像
    def bust(x,y,r_,h,s,L):
        z=ped(x,y,ZF,.62,.62,h,WS,r_);k.sculpt([('hull',[(a,b,c) for a in(-.40,.40) for b in(-.20,.16) for c in(0,.12)])]+move(HEAD(),1.,(0,0,.62),(0,-1.0,1.42)),.017,8000,L,.9,(x,y,z),r_,s,'法老頭像',3)
    bust(6.5,6.8,20,1.05,.82,BS);bust(11.6,6.8,-20,1.05,.82,GR);bust(6.5,11.4,160,1.05,.82,G2);bust(11.6,11.4,-160,1.05,.82,BS);bust(17.3,13.2,-90,1.1,.75,GR)
    # 石碑、方尖碑、石棺（刻字）
    def stele(x,y,z,rot,wd,h,u,L=GL,label='刻字石碑'):
        with w.obj(label,rot):
            z=z;w.box((x,y,z+.07),(wd+.18,.40,.15),WS,1.,rot);M=Matrix.Translation((x,y,z+.14))@Matrix.Rotation(math.radians(rot),4,'Z');T_=[math.pi*i/12 for i in range(13)];O=[(-wd/2,0),(wd/2,0)]+[(wd/2*math.cos(t),h-wd*.35+wd*.35*math.sin(t)) for t in T_];n_=len(O);VV=[M@V((a,-.08,b)) for a,b in O]+[M@V((a,.08,b)) for a,b in O];uv=[(u+a/1.05,b/1.05) for a,b in O];w.mesh(VV,[tuple(range(n_)),tuple(range(2*n_-1,n_-1,-1))]+[(i,i+n_,(i+1)%n_+n_,(i+1)%n_) for i in range(n_)],uv+uv[::-1]+[(.01,.01)]*(4*n_),L)
    for a in((.9,12.3,ZF,90,1.0,1.7,.1,GG),(.9,13.6,ZF,90,.8,1.35,.5),(17.2,4.1,ZF,-90,.85,1.5,.3),(17.2,9.0,ZF,-90,1.05,1.9,.7,GK),(14.2,17.2,ZF,0,1.0,1.75,.2),(9.1,17.3,ZF,0,.9,1.5,.6,GG),(9.0,.75,ZF,180,1.0,1.7,.4,GK)):stele(*a)
    def obel(x,y,h,L):
        with w.obj('方尖碑',0):
            w.box((x,y,ZF+.16),(.84,.84,.32),WS,1.2);a,b=.29,.19
            for i in range(4):
                R=Matrix.Rotation(i*math.pi/2,3,'Z');o_=V((x,y,ZF+.32));VV=[o_+R@V(v) for v in((-a,-a,0),(a,-a,0),(b,-b,h),(-b,-b,h),(0,0,h+.36))];w.mesh(VV,[(0,1,2,3)],[(0,0),(.5,0),(.5,h/1.13),(0,h/1.13)],L);w.mesh([VV[3],VV[2],VV[4]],[(0,1,2)],[(0,0),(.3,0),(.15,.3)],GO)
    obel(12.6,2.6,3.3,GG);obel(5.4,2.6+.0,3.3,GK) if 0 else None;obel(1.6,2.7,3.0,GG) if 0 else None;obel(14.2,13.4-2.2,3.0,GK) if 0 else None
    def sarc(x,y,z,ln,wd,h,L,lab='刻字石棺',lid=.5,rot=0):
        """長方大石棺；lid 是棺蓋往旁邊推開多少"""
        with w.obj(lab,rot):
            t=.16;c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v:(x+c*u-s*v,y+s*u+c*v)
            w.box((*at(0,0),z+.10),(wd,ln,.20),L,1.13,rot,bev=.015,off=(0,0))
            for g in(-1,1):w.box((*at(g*(wd-t)/2,0),z+h/2),(t,ln,h),L,1.13,rot,bev=.015,off=(.1,0),grain=1);w.box((*at(0,g*(ln-t)/2),z+h/2),(wd-2*t,t,h),L,1.13,rot,bev=.01,off=(.3,0),grain=0)
            w.box((*at(lid*.4,lid*.15),z+h+.09),(wd+.04,ln+.04,.18),L,1.13,rot,bev=.05,off=(.2,.4));w.box((*at(lid*.4,lid*.15),z+h+.21),(wd*.6,ln*.88,.10),L,1.13,rot,bev=.045,off=(.2,.4))
    # ===== 神廟大門：往下到地窖 =====
    def portal(y0,y1,h,x0,x1):
        """上窄下寬的門，頂上外翻的簷"""
        c=(y0+y1)/2;hw=(y1-y0)/2
        with w.obj('神廟大門',90):
            for g in(-1,1):
                a,b=hw,hw+.62;A=[(a,ZF-.0),(b,ZF),(b-.14,F+h),(a,F+h)]
                VV=[(x0,c+g*u,z) for u,z in A]+[(x1,c+g*u,z) for u,z in A];f=[(0,1,2,3),(7,6,5,4),(0,3,7,4),(1,5,6,2),(3,2,6,7)];U=[]
                for j,ff in enumerate(f):
                    if (g<0):ff=ff[::-1];f[j]=ff
                    for i in ff:p_=VV[i];U.append(((p_[1] if j<2 else p_[0])/1.13,p_[2]/1.13))
                me=k.out(w.mesh(VV,f,U,GL))
            w.box(((x0+x1)/2,c,F+h+.24),(x1-x0,2*hw+1.0,.48),GL,1.13,off=(0,.02),bev=.01)
            for xe,s in((x0,-1),(x1,1)):
                k.sweep([(xe,c-hw-.50,F+h+.48),(xe,c+hw+.50,F+h+.48)],(s,0,0),Z3,[(0,0),(.05,.02),(.07,.05),(.05,.08),(.02,.10),(.03,.22),(.09,.36),(.20,.46),(.20,.56),(-.1,.56)],GL,1.13)
                D=V((xe+s*.03,c,F+h+.27));k.lathe((0,0,0),[(0,0)],GO,8) if 0 else None
                w.box(D,(.05,.34,.34),GO,.5,45 if 0 else 0,bev=.02)
                for g in(-1,1):
                    for i in range(6):w.box((xe+s*.02,c+g*(.24+.10*i),F+h+.30-.012*i),(.03,.085,.24-.02*i),(GO,BLU)[i%2],.5,bev=.008)
    portal(D1[0],D1[1],2.9-.0,xw-.18,xc+.10);portal(D2[0],D2[1],2.5,xw-.18,xc+.10)
    for d,h in((D1,HD),(D2,HD-.4)):
        flat(xw,d[0],xc,d[1],ZF,FL);q4((xw,d[0],h),(xc,d[0],h),(xc,d[1],h),(xw,d[1],h),CW,(0,0,-1))
        for y,n in((d[0],1),(d[1],-1)):up(xw,y,xc,y,ZF,h,CW,(0,n,0))
    # ===== 拱頂地窖 =====
    xm=(xc+X)/2;bb=(X-xc)/2;zs=2.0;Rz=2.45;yt=11.9;yT=12.2;Dt=(22.2,24.2,2.35)
    flat(xc,0,X,yt,0,DF);w.box(((Dt[0]+Dt[1])/2,(yt+yT)/2,-.05),(2.0,yT-yt,.09),DF,2.4,bev=0)
    k.wall((X,0),(X,yt),0,zs,CR,2.4);k.wall((xc,0),(X,0),0,zs,CR,2.4);k.wall((X,yt),(xc,yt),0,zs,CR,2.4,[(X-Dt[1],X-Dt[0],zs+1)])
    # 左邊的牆高過拱腳的門洞：牆面做到拱腳，門洞上緣切進拱頂
    k.wall((xc,yt),(xc,0),0,zs,CR,2.4,[(yt-D1[1],yt-D1[0],zs+1)])
    k.lun('y',0,xm,bb,zs,Rz,CR,(0,1,0),2.4)
    A=np.linspace(0,math.pi,29);xsA=sorted({*[round(xm-bb*math.cos(t),4) for t in A],Dt[0],Dt[1]});zt=lambda x:zs+Rz*math.sqrt(max(0,1-((x-xm)/bb)**2))
    for yy,n in((yt,(0,-1,0)),):
        for a,b in zip(xsA,xsA[1:]):
            lo=Dt[2] if a>=Dt[0]-1e-3 and b<=Dt[1]+1e-3 else zs
            q4((a,yy,lo),(b,yy,lo),(b,yy,max(zt(b),lo)),(a,yy,max(zt(a),lo)),CR,n,2.4,1.,[[(a/2.4,lo/2.4),(b/2.4,lo/2.4)],[(a/2.4,zt(a)/2.4),(b/2.4,zt(b)/2.4)]])
    hD=HD;tq=math.asin(min(1,(hD-zs)/Rz));L_=xm-bb*math.cos(tq)       # 門頂在拱頂上對到的位置
    k.vault('y',0,D1[0],xm,bb,zs,Rz,CR,28,2.4,lw=.8);k.vault('y',D1[1],yt,xm,bb,zs,Rz,CR,28,2.4,lw=.8);k.vault('y',D1[0],D1[1],xm,bb,zs,Rz,CR,22,2.4,tq,math.pi,lw=.8)
    q4((xc,D1[0],hD),(L_,D1[0],hD),(L_,D1[1],hD),(xc,D1[1],hD),CR,(0,0,-1))
    for y,n in((D1[0],1),(D1[1],-1)):
        pts=[(xm-bb*math.cos(t),zs+Rz*math.sin(t)) for t in np.linspace(0,tq,9)];o=k.grid([[(a,y,b) for a,b in pts],[(a,y,hD) for a,b in pts]],[[(a/2.4,b/2.4) for a,b in pts],[(a/2.4,hD/2.4) for a,b in pts]],CR,lambda c:V((0,n,0)),False)
    for y in(2.6,9.6):
        for g in(-1,1):w.box((xm+g*(bb-.14),y,zs/2),(.30,.62,zs),CR,2.4,bev=.02)
        T=[math.pi*i/24 for i in range(25)];o=k.sweep([(xm-bb*math.cos(t),y,zs+Rz*math.sin(t)) for t in T],(0,1,0),[V((math.cos(t)*Rz,0,-math.sin(t)*bb)).normalized() for t in T],[(.31,0),(.31,.28),(-.31,.28),(-.31,0)],CR,2.4)
    # 下去的石階（兩道）
    def down(y0,y1):
        for i in range(8):
            a=xc+.28*i;z=zf(8-i);z_=zf(7-i) if i<7 else 0
            q4((a,y0,z),(a+.28,y0,z),(a+.28,y1,z),(a,y1,z),TW,(0,0,1),1.2,1.,None,(i*.37,.2));q4((a+.28,y0,z_),(a+.28,y1,z_),(a+.28,y1,z),(a+.28,y0,z),TW,(1,0,0),1.2)
        for y,g in((y0,-1),(y1,1)):
            with w.obj('石階側牆',0):
                A=[(xc,0),(xc+2.24,0),(xc+2.24,.42),(xc,F+.42)];B=[(a,y,b) for a,b in A]+[(a,y+g*.22,b) for a,b in A];f=[(0,1,2,3),(7,6,5,4),(3,2,6,7),(1,5,6,2),(0,3,7,4)]
                k.out(w.mesh(B,f,[((B[i][0]+B[i][1])/2.4,B[i][2]/2.4) for t in f for i in t],TW))
    down(*D1)
    z=low(23.9,6.4,2.2,3.6,.12,0);sarc(23.9,6.4,z,2.9,1.45,1.35,GK,lid=.45);rail(22.4,4.2,25.6,8.6,0)
    for y,L in((1.5,C1),(4.4,C2),(6.0,C1),(7.6,C2),(11.0,C1)):q.coffin(X-.55,y,-90,L,1.95)
    for y,L in((1.4,C2),(3.6,C1),(10.7,C2)):q.coffin(xc+.55,y,90,L,1.85)
    for a in((20.6,.7,0,180,1.0,1.55,.2),(22.3,.7,0,180,.8,1.25,.6,GG),(24.0,.7,0,180,1.05,1.7,.45),(25.7,.7,0,180,.8,1.3,.1,GK),(20.9,11.4,0,0,.95,1.5,.35),(25.7,11.4,0,0,.95,1.5,.75,GG)):stele(*a)
    # ===== 彩繪墓室 =====
    flat(xc,yT,X,Y,0,DF);zk=3.55
    k.wall((X,yT),(X,Y),0,zk,TMB,3.55,(),1.3);k.wall((X,Y),(xc,Y),0,zk,TMB,3.55,(),1.3);k.wall((xc,Y),(xc,yT),0,zk,TMB,3.55,[(Y-D2[1],Y-D2[0],HD-.4)],1.3);k.wall((xc,yT),(X,yT),0,zk,TMB,3.55,[(Dt[0]-xc,Dt[1]-xc,Dt[2])],1.3)
    q4((xc,yT,zk),(X,yT,zk),(X,Y,zk),(xc,Y,zk),STAR,(0,0,-1),1.2,.7)
    for xx,n in((Dt[0],1),(Dt[1],-1)):up(xx,yt,xx,yT,0,Dt[2],CR,(n,0,0))
    q4((Dt[0],yt,Dt[2]),(Dt[1],yt,Dt[2]),(Dt[1],yT,Dt[2]),(Dt[0],yT,Dt[2]),CR,(0,0,-1))
    down(*D2)
    for x_ in(21.6,25.6):
        with w.obj('彩繪方柱',0):w.box((x_,15.2,zk/2),(.56,.56,zk),TMB,3.55,bev=.012,grain=2,off=(.13,.5))
    z=low(23.6,15.4,1.6,3.0,.16,0);sarc(23.6,15.4,z,2.5,1.15,.72,GO,'黃金石棺',.0)
    k.sculpt(sphinx(),.016,10000,BS,.9,(26.7,16.9,low(26.7,16.9,1.0,1.9,.5,0)),-35,.46,'守墓獅身人面像',3)
    q.coffin(20.2,17.45,0,C1,1.9);q.coffin(21.6,17.45,0,C2,1.9);q.coffin(27.4,14.0,-90,C2,1.85)
    for x_ in(22.9,24.6):k.sculpt(standing(0),.014,8000,GO,.6,(x_,17.4,low(x_,17.4,.8,.8,.24,0)),0,.98,'黃金守衛像',3)
    # 牆上的大片刻字石板
    for c,n,wd,hh,L,u in(((5.9,Y,F+3.9),(0,-1,0),3.0,1.7,GL,.1),((12.6,Y,F+3.9),(0,-1,0),3.0,1.7,GG,.4),((0,4.6,F+3.8),(1,0,0),2.4,1.9,GL,.7),((0,9.,F+3.8),(1,0,0),2.4,1.9,GK,.2),((0,13.4,F+3.8),(1,0,0),2.4,1.9,GL,.5),((xw,11.2,F+3.2),(-1,0,0),3.4,2.0,GG,.3)):
        n=V(n);rr=Z3.cross(n);c=V(c)
        with w.obj('刻字石板',math.degrees(math.atan2(n.y,n.x))+90):o=w.box(c+n*.05,(wd,.12,hh),WS,1.,math.degrees(math.atan2(n.y,n.x))+90,bev=.015);a=c+n*.113-rr*(wd/2-.05)-Z3*(hh/2-.05);b=a+rr*(wd-.1);t=Z3*(hh-.1);q4(a,b,b+t,a+t,L,n,1.13,1.,None,(u,0))
    # 展示櫃
    def case(x,y,z,ln,wd,items,rot=90):
        with w.obj('展示櫃',rot):
            w.box((x,y,z+.42),(wd,ln,.84),WS,1.4,bev=.01);t=.020;z1=z+1.50
            for a in(-1,1):
                for b in(-1,1):w.box((x+a*(wd/2-.03),y+b*(ln/2-.03),(z+.84+z1)/2),(t,t,z1-z-.84),DK,.5,bev=0)
                w.box((x+a*(wd/2-.03),y,z1),(t,ln-.06,t),DK,.5,bev=0);w.box((x,y+a*(ln/2-.03),z1),(wd-.06,t,t),DK,.5,bev=0)
        for f in items:f(x,y,z+.84)
    def vase(x,y,z,s=1.,c=None,lab='藍色彩瓶'):
        pr=[(0,0),(.055,.0),(.085,.03),(.105,.10),(.100,.18),(.080,.26),(.083,.30),(.092,.33),(.082,.33),(.072,.28),(0,.26)]
        n=26;V_=[[(x+r*s*math.cos(a),y+r*s*math.sin(a),z+h*s) for a in [i*math.tau/n for i in range(n+1)]] for r,h in pr];l=[0]
        for a,b in zip(pr,pr[1:]):l.append(l[-1]+math.hypot(a[0]-b[0],a[1]-b[1]))
        def go():
            k.keep=False;o=k.grid(V_,[[(i/n*2,min(1,t/.40)) for i in range(n+1)] for t in l],BLU,None,coll=c,col=False);k.keep=None;return k.out(o)
        if c is None:
            with w.obj(lab,0):go()['smart']=1
        else:go()
    J=lambda dx,dy,s:(lambda x,y,z:vase(x+dx,y+dy,z,s));pp=lambda n,dx,dy,rot,s,tri=1400,**q_:(lambda x,y,z:P(n,x+dx,y+dy,rot,z=z,s=s,tri=tri,col=False,**q_))
    case(3.6,11.2,ZF,1.7,.8,[J(0,-.55,1.1),J(-.12,-.15,.9),J(.1,.2,1.2),pp('brass_vase_03',-.05,.58,0,.7)]);case(14.2,8.0,ZF,1.7,.8,[J(0,.5,1.2),J(.1,0,.8),pp('brass_goblets',0,-.5,20,.9),J(-.1,.2,.7)]);case(21.0,9.0,0,1.5,.75,[J(0,.4,1.1),pp('ornate_medieval_dagger',0,-.1,90,.9),J(.05,-.5,.9)]) if 0 else None
    for x_,y,hh,u in((3.5,Y,.95,0),(16.4,Y,.95,0)):k.frame((x_,y,F+1.6),(0,-1,0),hh,'-',1.1,'莎草紙畫',.05,L=q.WD,prof=q.PF,back=PAP,col=False)
    for y in(6.8,11.0):k.frame((0,y,F+1.7),(1,0,0),1.0,'-',1.15,'莎草紙畫',.05,L=q.WD,prof=q.PF,back=PAP,col=False)
    for a in((9.0,5.2,ZF,0),(9.0,12.9,ZF,0),(4.0,7.0,ZF,90),(14.1,15.4,ZF,90),(20.0,9.6+.6,0,0),(26.0,9.9,0,0)):seat(*a)
    # ===== 光 =====
    for x_,y,p in((9.,5.6,300),(2.9,13.6,170),(6.5,12.9,170),(11.6,13.8,190),(16.,6.6,170),(16.,13.2,150),(3.4,4.2,150),(6.4,3.6,90),(12.6,4.6,130)):w.light('POINT',(x_,y,zc-.75),p*.62,(1.,.88,.70),.14)
    w.light('SPOT',(9.,4.4,5.9),900,(1.,.93,.80),.15,(56,0,0),spot=46)
    w.light('SUN',(0,0,9),7.,(1.,.86,.66),.010,(50,0,18));w.sky((.5,.6,.8),0.)
    for x_,y,p in((23.9,3.0,60),(23.9,9.9,60),(20.2,2.4,34),(20.4,10.2,34),(27.0,3.0,34),(27.,9.4,34)):w.light('POINT',(x_,y,3.0),p*1.7,(1.,.87,.68),.12)
    for x_,y,p in((23.6,13.4,46),(20.4,13.6,30),(26.8,15.6,34),(23.6,16.5,34)):w.light('POINT',(x_,y,2.9),p*1.9,(1.,.86,.64),.10)
    # ===== 會動的道具 =====
    p=w.prop;F_=lambda n,L_,label,fn:p(n,L_,1.,label=label,make=k.made(fn))
    F_('rope',[(1.0,14.6,30,ZF),(11.6,15.1,0,ZF),(16.,5.1,0,ZF),(16.,7.9,0,ZF),(1.9,9.,90,ZF),(23.6,13.5,0,0)],'紅絨圍欄',q.rope);F_('board',[(9.,6.9,0,ZF),(4.6,15.0,30,ZF),(14.6,4.6,-30,ZF),(12.8,9.0,90,ZF),(21.9,3.6,0,0),(22.3,13.0,40,0),(26.4,8.9,-60,0)],'導覽牌',q.board);F_('easel',[(7.6,4.8,160,ZF),(3.0,8.4,-60,ZF),(13.2,14.8,30,ZF),(20.7,4.3,60,0),(25.2,13.2,-40,0)],'畫架',q.easel)
    F_('jar',[(5.3,8.8,0,ZF),(12.7,7.3,90,ZF),(17.3,1.0,-90,ZF),(19.9,1.6,40,0),(26.8,9.8,-60,0),(20.9,12.9,0,0),(25.4,17.3,0,0),(27.4,12.8,-90,0)],'獸首罐',q.jar);F_('vase',[(8.0,14.0,0,ZF),(14.9,.9,0,ZF),(2.0,6.8,0,ZF),(21.5,10.6,0,0),(26.7,2.6,0,0),(19.2,13.2,0,0),(22.5,16.9,0,0)],'藍色大彩瓶',lambda c:vase(0,0,0,1.75,c))
    p('folding_wooden_stool',[(7.2,5.4,-20,ZF),(12.7,15.0,70,ZF),(3.4,7.6,15,ZF),(21.2,4.9,0,0)],1.,tri=1400,label='摺疊凳');p('WetFloorSign_01',[(10.9,4.9,35,ZF),(5.0,11.6,10,ZF),(17.0,12.0,70,ZF),(24.9,10.6,0,0)],1.,label='小心地滑');p('metal_trash_can',[(.5,17.5,0,ZF),(17.5,17.5,0,ZF),(17.5,.4,0,ZF),(27.5,11.4,0,0)],.8,tri=1500,label='垃圾桶')
    p('treasure_chest',[(20.0,16.6,60,0),(25.0,14.2,-20,0),(27.2,1.0,-60,0)],.8,tri=2600,label='寶箱');p('wicker_basket_01',[(8.0,11.0,0,ZF),(13.0,12.1,50,ZF),(19.3,17.4,0,0),(22.6,9.6,20,0)],1.,tri=2200,label='藤籃');p('concrete_cat_statue',[(10.6,14.6,20,ZF),(2.6,3.2,-40,ZF),(16.9,14.6,-90,ZF),(22.0,1.8,180,0),(26.4,13.0,-40,0)],1.4,tri=2400,label='石貓');p('wooden_crate_01',[(17.2,16.9,10,ZF),(.8,.8,20,ZF),(27.3,10.2,0,0)],.7,tri=1600,label='木箱');p('korean_fire_extinguisher_01',[(17.7,11.2,-90,ZF),(.3,10.3,90,ZF),(27.7,8.7,-90,0)],1.,tri=1600,label='滅火器');p('GreenChair_01',[(17.3,12.4-.2,-90,ZF),(.8,16.9-3.0,90,ZF),(19.2,11.3,20,0)],.85,tri=2800,label='管理員椅') if 0 else p('GreenChair_01',[(17.2,11.9,-90,ZF),(13.0,.8,180,ZF),(19.2,9.0,60,0)],.85,tri=2800,label='管理員椅')
    p('',[],1.,key='tool',make=w.tool)
    w.exp=0.;w.env=(9.,5.5,2.6);w.spawn=(9.,3.2,F);return w
VW=[((9,1.2,2.6),(9,12,3.0)),((17.3,17.2,2.7),(4,8,2.2)),((25.8,10.9,1.7),(22,2,1.4)),((19.3,12.9,1.8),(25.5,16.8,1.2)),((.8,.9,2.6),(12,12,2.6)),((13.2,12.4,2.4),(4,16.6,2.0)),((20.6,6.5,1.9),(12,6.5,2.8)),((14.2,5.6,1.6),(16.4,1.6,1.6))]
if __name__=='__main__':
    w=build();print('層',len(w.lay),'大',sum(L.big for L in w.lay.values()),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst));D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:22])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):w.preview(ROOT+f'/m4_{i}.jpg',*VW[int(i)],fov=88,spp=48,res=(960,600),exp=w.exp)
