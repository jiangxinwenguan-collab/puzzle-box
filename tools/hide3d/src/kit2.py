# 由 mk2.py 從 m2.py 抽出來的共用造型，不要手改
from m2 import *
from types import SimpleNamespace
def lib(w):
    k=Kit(w);P=w.put
    T=lambda key,fn,big=True,r=.4,m=0.:(lambda g:w.layer(key,big,g[0],g[1],r,m))(gen(key,fn))
    WM=T('marb_w',lambda:pt.marble('#e9e3d8','#8f8a84','#d6cec0',3),r=.28);PM=T('marb_p',lambda:pt.marble('#b98a78','#ead9c8','#7d4c40',11,k=1.2),r=.22);SM=T('marb_s',lambda:pt.marble('#c9c1b3','#8c8579','#a39a8c',41,k=.45),r=.4);KM=T('marb_k',lambda:pt.marble('#2e2a2a','#b9a890','#191616',15),r=.2);GR=T('granite',pt.granite,r=.42);PQ=T('parq',lambda:pt.parquet(AS+'t/oak_veneer_01/d.jpg'),r=.38);CK=T('check',pt.checker,r=.22)
    ORN=T('orn',pt.ornament,False,.34,1.);LAT=T('latt',pt.lattice,False,.36,1.);GO=T('gold',pt.goldplain,False,.32,1.);COF=T('coff',lambda:pt.coffer(),r=.75);COG=T('cofg',lambda:pt.coffer(stone='#e8dcc4',gold='#d2a24a'),r=.6);GL=T('glyph',pt.glyphs,r=.85);SK=T('skyl',pt.skylight,False,1.);PAP=T('papy',pt.papyrus,False,.9);LB=T('lab',pt.label,False,.5);SKT=T('sket',lambda:pt.sketch(AS+'a/437881.jpg'),False,.8)
    C1=T('cof1',lambda:pt.coffin(1,'#1f5a5e','#1d4a6a','#a8402a'),False,.55);C2=T('cof2',lambda:pt.coffin(2,'#d9c08c','#2a6a5a','#b0482c'),False,.55)
    GW=w.layer('greywall',True,*pt.stone('#a9a59a',4),r=.85);IV=w.layer('ivory',True,*pt.stone('#ece3cf',6,k=.05),r=.6);ST=w.layer('cream',True,*pt.stone('#d6cab4',8,k=.09),r=.8);SB=w.tex('sandstone_blocks_08',tint=lambda D:np.clip((D*.45+D.mean(2,keepdims=True)*.55)*np.array([1.10,1.05,.97]),0,1));HP=w.tex('herringbone_parquet',tint=(1.25,1.05,.82));VV=w.tex('velour_velvet',tint=(.62,.42,.42),big=False);SF=w.tex('marble_01',tint=(.92,.90,.86))
    BR=w.layer('brass',False,(.80,.58,.28),r=.3,m=1.);DK=w.layer('dark',False,(.10,.09,.09),r=.5);WD=w.tex('walnut_veneer',tint=(.8,.62,.5),big=False);WT=w.layer('lint',False,(.90,.88,.82),r=.8)
    PG=w.layer('page',False,(.93,.90,.84),r=.8)
    S_,k.am=pt.art(AS);k.al=[w.layer(f'art{i}',True,im,None,.42) for i,im in enumerate(S_)];k.ORN=ORN;w.glow={'candle':1.2}
    from m0 import skytex
    SKY=w.layer('sky',False,skytex(),r=1.)
    BASE=[(0,0),(.05,0),(.05,.20),(.035,.24),(.02,.26),(.02,.62),(.035,.65),(.05,.68),(.05,.74),(0,.74)];CORN=[(0,0),(.03,.02),(.05,.08),(.12,.13),(.14,.17),(.14,.21),(.20,.25),(.20,.30),(0,.30)];BAND=[(0,0),(.018,.01),(.018,.21),(0,.22)]
    PF=[(0,0),(.0,.014),(.35,.030),(.65,.030),(1.,.012),(1.,0)]
    def column(x,y,h,r,L,cap=GO):
        with w.obj('大理石柱',0):
            w.box((x,y,.07),(r*2.9,r*2.9,.14),WM,.8,bev=.008);k.lathe((x,y,.14),[(r*1.38,0),(r*1.42,.03),(r*1.38,.06),(r*1.16,.08),(r*1.16,.10),(r*1.26,.13),(r*1.22,.16),(r*1.04,.18)],WM,24)
            k.lathe((x,y,.31),[(r,0),(r*1.005,(h-.75)*.33),(r*.95,(h-.75)*.7),(r*.86,h-.75),(r*.92,h-.735),(r*.86,h-.715)],L,26,.9)
            c=k.lathe((x,y,h-.42),[(r*.86,0),(r*.98,.06),(r*1.06,.13),(r*.95,.15),(r*1.10,.22),(r*1.30,.28),(r*1.08,.29),(r*1.2,.34),(r*1.45,.37)],ORN,26,.42);w.box((x,y,h-.025),(r*2.9,r*2.9,.05),cap,.6,bev=.008)
    def door(c,wd,h,ax,t=.30,L=PM,both=True):
        x,y=c;f=.13
        for s in(-1,1):
            p=(x+s*(wd/2-.03+f/2),y) if ax=='x' else (x,y+s*(wd/2-.03+f/2));w.box((*p,h/2),(f,t+.12,h) if ax=='x' else (t+.12,f,h),L,.9)
        w.box((x,y,h+.10),(wd+.30,t+.14,.20) if ax=='x' else (t+.14,wd+.30,.20),L,.9);w.box((x,y,h+.235),(wd+.44,t+.24,.07) if ax=='x' else (t+.24,wd+.44,.07),L,.9)
        for s in(-1,1):
            d=Vector((0,s,0)) if ax=='x' else Vector((s,0,0));e=Vector((1,0,0)) if ax=='x' else Vector((0,1,0));b=Vector((x,y,h+.02))+d*(t/2+.07);k.sweep([b-e*(wd/2+.13),b+e*(wd/2+.13)],d,Z3,[(0,0),(.012,.01),(.012,.15),(0,.16)],ORN,1.,1,False)
    def window(o,d,n,wd,z0_,z1_,L,cols=2,rows=4,arch=0):
        """o 窗戶左下（從室內看的右邊開始）、d 沿牆、n 往室內"""
        o,d,n=Vector((*o,0)),Vector((*d,0)),Vector((*n,0));rot=math.degrees(math.atan2(d.y,d.x));H=z1_-z0_;m=o+d*wd/2;t=.07;bx=lambda u,z,a,b,dp,off:w.box(o+d*u+n*off+Z3*z,(a,dp,b),L,.8,rot)
        for u in(t/2,wd-t/2):bx(u,(z0_+z1_)/2,t,H,.16,-.06)
        for z in(z0_+t/2,z1_-t/2):bx(wd/2,z,wd,t,.16,-.06)
        for i in range(1,cols):bx(wd*i/cols,(z0_+z1_)/2,.045,H-.1,.05,-.07)
        for i in range(1,rows):bx(wd/2,z0_+H*i/rows,wd-.1,.03,.035,-.07)
        bx(wd/2,z0_-.03,wd+.2,.06,.26,.05);bx(wd/2,z1_+.06,wd+.24,.12,.10,.03)
        for u in(-.05,wd+.05):bx(u,(z0_+z1_)/2,.10,H,.05,.02)
        c=m-n*.7;v=d*(wd+4);q=w.mesh([c-v/2+Z3*(z0_-1.),c+v/2+Z3*(z0_-1.),c+v/2+Z3*(z1_+1.),c-v/2+Z3*(z1_+1.)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],SKY,2.4,col=False);q['sky']=1;q.visible_shadow=q.visible_diffuse=False
        return m
    def plinth(x,y,sx,sy,h,L=WM,rot=0,label='展台'):
        with w.obj(label,rot):w.box((x,y,.05),(sx+.10,sy+.10,.10),L,.9,rot);w.box((x,y,h/2+.02),(sx,sy,h-.10),L,.9,rot);w.box((x,y,h-.035),(sx+.08,sy+.08,.07),L,.9,rot)
        return h
    def on(name,x,y,rot,h,s,sx=.55,sy=.55,L=WM,tri=3000,label=None):
        z=plinth(x,y,sx,sy,h,L,rot)
        P(name,x,y,rot,z=z,s=s,tri=tri)
    def bench(x,y,rot,L=WM,ln=1.5):
        with w.obj('石長椅',rot):
            c,s_=math.cos(math.radians(rot)),math.sin(math.radians(rot));w.box((x,y,.41),(ln,.44,.08),L,.9,rot)
            for u in(-ln*.36,ln*.36):w.box((x+c*u,y+s_*u,.19),(.14,.36,.38),L,.9,rot)
    def vitrine(x,y,ln,wd,items):
        with w.obj('鍍金展示櫃',90):
            h=.84;w.box((x,y,h-.03),(wd,ln,.06),GO,.6);w.box((x,y,h+.012),(wd-.08,ln-.08,.024),PG,.6)
            for a,b,o_ in(((-1,-1),(1,-1),(0,-1,0)),((-1,1),(1,1),(0,1,0)),((-1,-1),(-1,1),(-1,0,0)),((1,-1),(1,1),(1,0,0))):k.sweep([(x+a[0]*wd*.47,y+a[1]*ln*.47,h-.27),(x+b[0]*wd*.47,y+b[1]*ln*.47,h-.27)],o_,Z3,[(-.02,0),(.02,.02),(.03,.10),(.02,.19),(.05,.22)],ORN,1.,1)
            for sx in(-1,1):
                for sy in(-1,0,1):k.lathe((x+sx*wd*.42,y+sy*ln*.43,0),[(.0,0),(.05,.0),(.062,.04),(.04,.08),(.028,.12),(.036,.2),(.062,.34),(.07,.44),(.045,.50),(.05,.54),(.078,.60)],ORN,14,.3)
            for sy in(-1,1):k.beam((x-wd*.42,y+sy*ln*.43,.10),(x,y+sy*ln*.18,.16),.05,GO);k.beam((x+wd*.42,y+sy*ln*.43,.10),(x,y+sy*ln*.18,.16),.05,GO)
            k.beam((x,y-ln*.18,.16),(x,y+ln*.18,.16),.055,GO);k.lathe((x,y,.10),[(.0,0),(.05,.02),(.08,.08),(.05,.14),(.03,.2),(.05,.24),(.0,.30)],ORN,16,.3)
        with w.obj('玻璃罩框',90):
            t=.022;z1=1.58
            for sx in(-1,1):
                for sy in(-1,0,1):w.box((x+sx*(wd/2-.05),y+sy*(ln/2-.05),(h+z1)/2),(t,t,z1-h),BR,.5,bev=0)
                w.box((x+sx*(wd/2-.05),y,z1),(t,ln-.08,t),BR,.5,bev=0)
            for sy in(-1,0,1):w.box((x,y+sy*(ln/2-.05),z1),(wd-.08,t,t),BR,.5,bev=0)
        for f in items:f(x,y,h+.024)
    def crown(x,y,z,s=1.):
        with w.obj('皇冠',0):
            r=.095*s;k.lathe((x,y,z),[(r*.98,0),(r*1.04,.002),(r*1.05,.034*s),(r*.97,.036*s)],ORN,30,.16,col=False);k.lathe((x,y,z+.002),[(r*.95,0),(r*.95,.05*s),(r*.8,.085*s),(r*.4,.105*s),(0,.108*s)],VV,20,.3,col=False)
            for i in range(8):a=i*math.tau/8;c_,s_=math.cos(a),math.sin(a);k.beam((x+r*c_,y+r*s_,z+.03*s),(x+r*1.12*c_,y+r*1.12*s_,z+.085*s),.018*s,GO,col=False);w.lathe((x+r*1.13*c_,y+r*1.13*s_,z+.092*s),[(0,-.011*s),(.011*s,0),(0,.011*s)],GO,8,col=False)
            for i in range(4):
                a=i*math.pi/4;L_=[(x+r*1.0*math.cos(a)*math.cos(t),y+r*1.0*math.sin(a)*math.cos(t),z+.05*s+.10*s*math.sin(t)) for t in [math.pi*j/8 for j in range(9)]]
                for p,q in zip(L_,L_[1:]):k.beam(p,q,.010*s,GO,col=False)
            w.lathe((x,y,z+.165*s),[(0,-.018*s),(.018*s,0),(0,.018*s)],GO,12,col=False)
    def coffin(x,y,rot,L,H=1.95,z=.18):
        plinth(x,y,.85,.6,z,SF,rot,'展台');M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z');Kz=[0,.03,.08,.35,.60,.72,.78,.815,.86,.92,.97,1.];Kw=[.17,.20,.205,.20,.245,.262,.235,.135,.128,.125,.09,.01];nz,nx_=44,18;G,U,B=[],[],[]
        for i in range(nz+1):
            t=i/nz;hw=float(np.interp(t,Kz,Kw))*H*.78;r,u,b=[],[],[]
            for j in range(nx_+1):
                q=j/nx_*2-1;d=.21*(1-abs(q)**3)**.5*float(np.interp(t,[0,.06,.09,.5,.76,.80,.9,1.],[1.5,1.5,.9,.95,1.05,.8,1.0,.2]))
                if .80<t<.97:d+=.035*math.exp(-(q/.22)**2-((t-.875)/.018)**2)+.05*math.exp(-(q/.75)**4-((t-.88)/.06)**4)
                p=M@Vector((q*hw,-d,t*H));r.append(p);u.append((.5+q*hw/(H*.42*1.0),t));b.append(M@Vector((q*hw,.17,t*H)))
            G.append(r);U.append(u);B.append(b)
        n=M.to_3x3()@Vector((0,-1,0))
        with w.obj('彩繪人形棺',rot):k.grid(G,U,L,lambda q:n);k.grid(B,[[(a[0]*.1+.02,a[1]) for a in u] for u in U],L,lambda q:-n);[k.grid([[g[e],b[e]] for g,b in zip(G,B)],[[(.02,u[0][1]),(.08,u[0][1])] for u in U],L,lambda q,s=s:M.to_3x3()@Vector((s,0,0))) for e,s in((0,-1),(-1,1))]
    def obelisk(x,y,h=1.75):
        with w.obj('方尖碑',0):
            w.box((x,y,.12),(.62,.62,.24),SF,1.2);a,b=.20,.135
            for i in range(4):
                R=Matrix.Rotation(i*math.pi/2,3,'Z');o_=Vector((x,y,.24));V=[o_+R@Vector(v) for v in((-a,-a,0),(a,-a,0),(b,-b,h),(-b,b*-1,h),(0,0,h+.24))];w.mesh(V,[(0,1,2,3)],[(0,0),(.3334,0),(.3334,h/1.1),(0,h/1.1)],GL);w.mesh([V[3],V[2],V[4]],[(0,1,2)],[(0,0),(.3,0),(.15,.3)],GO)
    def slab(x,y,rot,wd,h,u):
        with w.obj('刻字石碑',rot):
            M=Matrix.Translation((x,y,.12))@Matrix.Rotation(math.radians(rot),4,'Z');w.box((x,y,.06),(wd+.16,.34,.12),SF,1.,rot);T_=[math.pi*i/10 for i in range(11)];O=[(-wd/2,0),(wd/2,0)]+[(wd/2*math.cos(t),h-wd*.35+wd*.35*math.sin(t)) for t in T_];n_=len(O);V=[M@Vector((a,-.07,b)) for a,b in O]+[M@Vector((a,.07,b)) for a,b in O];uv=[(u+a/1.05,b/1.05) for a,b in O];F=[tuple(range(n_)),tuple(range(2*n_-1,n_-1,-1))]+[(i,i+n_,(i+1)%n_+n_,(i+1)%n_) for i in range(n_)];U=uv+uv[::-1]+[(.01,.01)]*(4*n_);w.mesh(V,F,U,GL)
    def jar(c,x=0,y=0,z=0):
        GL_=w.layer("alab",False,*(lambda g:(g[0],g[1]))(gen("alab",lambda:pt.marble("#dcc49a","#a07f50","#efe0c2",9,k=.8))),r=.35);w.lathe((x,y,z),[(0,0),(.085,0),(.095,.02),(.125,.14),(.135,.22),(.115,.28),(.085,.30),(.08,.31)],GL_,22,coll=c);w.lathe((x,y,z+.31),[(.088,0),(.09,.02),(.075,.05),(.082,.09),(.078,.13),(.05,.165),(.0,.175)],GL_,20,coll=c)
        for s in(-1,1):k.beam((x+.0,y+s*.045,z+.44),(x-.01,y+s*.06,z+.56),.035,GL_,coll=c)
        [k.beam((x+a_,y,z+.40-a_*.1),(x+a_+.035,y,z+.397-a_*.1),t_,GL_,coll=c,t2=t_) for a_,t_ in((.05,.062),(.08,.050),(.11,.038))]
    def rope(c):
        for x in(-.55,.55):
            w.lathe((x,0,0),[(0,.0),(.15,.0),(.155,.012),(.14,.03),(.03,.05),(.022,.07),(.020,.80),(.03,.81),(.034,.84),(.022,.86),(.03,.885),(.022,.91),(0,.915)],BR,20,coll=c)
        L_=[(-.55+1.1*i/14,0,.83-.26*(1-(i/7-1)**2)) for i in range(15)];s_=7;P_=[[(q[0],q[1]+.024*math.cos(a),q[2]+.024*math.sin(a)) for a in [j*math.tau/s_ for j in range(s_+1)]] for q in L_];k.grid(P_,[[(i*.2,j*.03) for j in range(s_+1)] for i in range(15)],VV,lambda q:Vector((0,q.y,q.z-(.83-.26*(1-(q.x/.55)**2)))),coll=c)
    def easel(c):
        for a,b in(((-.30,-.16,0),(-.05,.0,1.55)),((.30,-.16,0),(.05,.0,1.55)),((0,.48,0),(0,.02,1.45))):k.beam(a,b,.045,WD,c,.03)
        k.beam((-.34,-.16,.62),(.34,-.16,.62),.05,WD,c,.05);n=Vector((0,-.96,.10)).normalized();u=Vector((0,.10,.96)).normalized();o_=Vector((-.36,-.165,.66));e=Vector((.72,0,0));w.mesh([o_,o_+e,o_+e+u*.82,o_+u*.82],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],SKT,coll=c);b=-n*.03;V=[o_,o_+e,o_+e+u*.82,o_+u*.82];w.mesh(V+[v+b for v in V],[(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],[(0,0),(0,1),(1,1),(1,0)]+[(.0,.0),(.03,0),(.03,.7),(0,.7)]*4,PG,coll=c)
    def board(c):
        w.lathe((0,0,0),[(0,0),(.19,0),(.19,.012),(.02,.03),(.018,.9),(0,.9)],DK,20,coll=c);a=Vector((-.26,-.16,.86));e=Vector((.52,0,0));u=Vector((0,.30,.24));w.mesh([a,a+e,a+e+u,a+u],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],LB,coll=c);d=Vector((0,.014,-.02));V=[a,a+e,a+e+u,a+u];w.mesh(V+[v+d for v in V],[(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],[(0,0),(0,1),(1,1),(1,0)]*5,DK,coll=c)
    def sofa(x,y):
        with w.obj('紅絨圓沙發',0):
            sc=lambda a,n,d:1+d*(abs(math.cos(a*n/2))-.6);R=[(0,.80,0,.0),(.10,.80,0,.0),(.105,.93,8,.05),(.20,1.0,8,.07),(.33,1.02,8,.07),(.40,.97,8,.06),(.43,.85,8,.04),(.415,.52,8,.03),(.42,.44,8,.03),(.50,.43,8,.06),(.62,.40,8,.09),(.70,.35,8,.09),(.745,.27,8,.06),(.76,.15,8,.02),(.755,.0,0,0)]
            o=k.radial((x,y,0),[(z,(lambda r,n,d:lambda a:(r*sc(a,n,d)*math.cos(a),r*sc(a,n,d)*math.sin(a)) if n else (r*math.cos(a),r*math.sin(a)))(r,n,d)) for z,r,n,d in R],VV,64,.45);me=o.data
            for p in me.polygons:p.use_smooth=True
    return SimpleNamespace(**{a:b for a,b in locals().items() if a!="w"})
