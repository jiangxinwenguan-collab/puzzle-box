# 地圖 6：便利商店（夜晚）——賣場、座位區、洗手間、後場倉庫、飲料冷藏庫。品牌和商品都是編的
# 參考實景：台灣與日本便利商店內部（照片出處寫在 README）
from m2 import *
import pat4 as p4
import pat3 as p3
def _box():
    """正面朝 -y 的盒子；展開：左、前、右、後排一排，上面放頂"""
    V=[(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0),(-.5,-.5,1),(.5,-.5,1),(.5,.5,1),(-.5,.5,1)];return V
def shape(kind,w,d,h):
    """回傳 (頂點, 面, 貼圖座標(0..1 一格內), 打光展開(公尺), 展開大小)"""
    e=.012;lo,hi=e,1-e;st=[(e,lo),(.05,lo),(.05,hi),(e,hi)];fu=[(lo,lo),(hi,lo),(hi,hi),(lo,hi)]
    if kind in('box','tray','mag'):
        V=[(a*w,b*d,c*h) for a,b,c in _box()];F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)];U=[fu,st,fu,st,st] if kind!='tray' else [st,st,st,st,fu]
        r=lambda x,y,a,b:[(x,y),(x+a,y),(x+a,y+b),(x,y+b)];g=.006;L=[r(d+g,0,w,h),r(d+w+2*g,0,d,h),r(2*d+w+3*g,0,w,h),r(0,0,d,h),r(d+g,h+g,w,d)];return V,F,U,L,(2*d+2*w+3*g,h+d+g)
    if kind=='tri':                                        # 飯糰、三明治：三角柱
        V=[(-w/2,-d/2,0),(w/2,-d/2,0),(0,-d/2,h),(-w/2,d/2,0),(w/2,d/2,0),(0,d/2,h)];F=[(0,1,2),(4,3,5),(1,4,5,2),(3,0,2,5)];sl=math.hypot(w/2,h);g=.006
        U=[[(lo,lo),(hi,lo),(.5,hi)],[(lo,lo),(hi,lo),(.5,hi)],[(.90,.72),(.98,.72),(.98,.98),(.90,.98)],[(.90,.72),(.98,.72),(.98,.98),(.90,.98)]]
        L=[[(0,0),(w,0),(w/2,h)],[(w+g,0),(2*w+g,0),(1.5*w+g,h)],[(2*w+2*g,0),(2*w+2*g+d,0),(2*w+2*g+d,sl),(2*w+2*g,sl)],[(2*w+3*g+d,0),(2*w+3*g+2*d,0),(2*w+3*g+2*d,sl),(2*w+3*g+d,sl)]];return V,F,U,L,(2*w+3*g+2*d,max(h,sl))
    if kind=='bag':                                        # 零食袋：中間鼓、上下壓平
        nx,nz=3,4;V,F,U,L=[],[],[],[];g=.006
        for s in(-1,1):
            b=len(V)
            for j in range(nz+1):
                for i in range(nx+1):
                    u,v=i/nx,j/nz;q=(math.sin(math.pi*u)**.6)*(math.sin(math.pi*min(1,max(0,(v-.04)/.92)))**.55);V.append(((u-.5)*w*(1-.06*math.sin(math.pi*v)),s*d/2*q,v*h))
            for j in range(nz):
                for i in range(nx):
                    c=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)];c=c if s<0 else c[::-1];F.append([b+y*(nx+1)+x for x,y in c]);U.append([(lo+(hi-lo)*(x/nx if s<0 else 1-x/nx),lo+(hi-lo)*y/nz) for x,y in c]);L.append([(x/nx*w+(w+g if s>0 else 0),y/nz*h) for x,y in c])
        return V,F,U,L,(2*w+g,h)
    P={'bottle':[(0,.94),(.04,1.),(.56,1.),(.80,.42),(.86,.40),(.865,.46),(1.,.46)],'can':[(0,.84),(.05,1.),(.93,1.),(1.,.84)],'cup':[(0,.72),(.93,.98),(.935,1.05),(1.,1.05)],'glass':[(0,.70),(1.,1.)]}[kind];n=8 if kind=='bottle' else 10;V,F,U,L=[],[],[],[];R=w/2;C=math.tau*R
    vz={'bottle':[0,.04,.62,.80,.825,.83,1.]}.get(kind,[z for z,_ in P])
    for z,r in P:
        for i in range(n):a=i*math.tau/n-math.pi;V.append((R*r*math.cos(a),R*r*math.sin(a),z*h))
    for j in range(len(P)-1):
        for i in range(n):q=(i+1)%n;m=len(F);F.append((j*n+i,j*n+q,(j+1)*n+q,(j+1)*n+i));U.append([(lo+(hi-lo)*a,lo+(hi-lo)*b) for a,b in((i/n,vz[j]),((i+1)/n,vz[j]),((i+1)/n,vz[j+1]),(i/n,vz[j+1]))]);L.append([(a*C,b*h) for a,b in((i/n,P[j][0]),((i+1)/n,P[j][0]),((i+1)/n,P[j+1][0]),(i/n,P[j+1][0]))])
    b=(len(P)-1)*n;rt=P[-1][1]*R;F.append(tuple(b+i for i in range(n)));U.append([(.5+.4*math.cos(i*math.tau/n),.978) for i in range(n)]);L.append([(C+.006+rt+rt*math.cos(i*math.tau/n),rt+rt*math.sin(i*math.tau/n)) for i in range(n)]);return V,F,U,L,(C+.006+2*rt,max(h,2*rt))
def build():
    X,Y,Z=24.,17.,3.5;w=World('m6',(X,Y,Z),12);k=Kit(w);V=Vector;P=w.put;rg=np.random.default_rng(21)
    G=lambda key,fn,big=True,r=.8,m=0.:(lambda g:w.layer(key,big,g[0],g[1],r,m))(gen(key,fn));A=lambda key,fn,r=.5:w.layer(key,True,fn(),None,r)
    FL=G('storefloor',p4.floor,r=.22);CE=G('storeceil',p4.ceil,False,.9);PN=G('coldpanel',lambda:p4.panel('#e4eaee'),False,.45);WA=w.layer('storewall',True,*pt.stone('#ece9e0',61,k=.04),r=.7);NV=w.layer('navywall',False,*pt.stone('#2f2e66',62,z=512,k=.05),r=.55);CO=w.tex('concrete_floor_02') if os.path.exists(AS+'t/concrete_floor_02') else w.layer('concrete',True,*pt.stone('#8d8b86',63,k=.16),r=.8);WT=w.tex('long_white_tiles',tint=(1.02,1.02,1.0));WO=w.tex('oak_veneer_01',tint=(1.12,.95,.74),big=False);AP=w.layer('asphalt',False,*pt.stone('#55555a',64,z=512,k=.12),r=.9)
    BG=A('s_bags',p4.bags,.34);PK=A('s_packs',p4.packs,.5);DR=A('s_drinks',p4.drinks,.22);CU=A('s_cups',p4.cups,.35);FR=A('s_fresh',p4.fresh,.4);MG=A('s_mags',p4.mags,.35);SG=A('s_signs',p4.signs,.5);NT=A('s_night',p4.night,1.)
    WH=w.layer('white',False,(.90,.90,.89),r=.42);GY=w.layer('shelfgray',False,(.66,.67,.69),r=.45);ME=w.layer('steel',False,(.72,.73,.75),r=.3,m=1.);DK=w.layer('dark',False,(.09,.09,.10),r=.5);TU=w.layer('tube',False,(1.,.98,.95),r=.5);CR=w.layer('coral',False,(.88,.36,.25),r=.45);MO=w.layer('moon',False,(1.,.74,.20),r=.45);BU=w.layer('cratebl',False,(.12,.28,.55),r=.5);GN=w.layer('greenbin',False,(.18,.48,.32),r=.5);RU=w.layer('rubber',False,(.13,.13,.14),*[pt.nor(pt.blur(np.random.default_rng(1).random((512,512)),1.5)*4,1.)],r=.9);PC=w.layer('porcelain',False,(.95,.95,.94),r=.12);LQ=w.layer('broth',False,(.50,.30,.12),r=.15)
    x1,x2=17.0,17.3;y1,y2=12.6,12.9;yb0,yb1=7.2,7.5;cx1,cx2=9.0,9.3
    # ===== 商品：一批一個物件，每件都能變 =====
    BT={}
    NM={('bag',0):'零食',('box',1):'盒裝零食',('bottle',2):'寶特瓶',('can',3):'飲料罐',('cup',3):'杯麵',('tri',4):'飯糰',('box',4):'麵包',('tray',4):'便當',('mag',5):'雜誌'}
    def add(kind,L,n,x,y,z,wd,d,h,rot,cell,tilt=0):BT.setdefault((kind,n),(L,[]))[1].append((x,y,z,wd,d,h,rot,cell,tilt))
    def flush():
        for (kind,n),(L,it) in BT.items():
            for s0 in range(0,len(it),400):
                VV,FF,UU,LL,RS=[],[],[],[],[];sub=it[s0:s0+400]
                for x,y,z,wd,d,h,rot,c,ti in sub:
                    v,f,u,l,(rw,rh)=shape(kind,wd,d,h);a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);t=math.radians(ti);ct,st=math.cos(t),math.sin(t);b=len(VV)
                    for p in v:py=p[1]*ct+p[2]*st;pz=p[2]*ct-p[1]*st;VV.append((x+p[0]*ca-py*sa,y+p[0]*sa+py*ca,z+pz))
                    for q in f:FF.append([b+i for i in q])
                    for q in u:UU+=[((c%4+i)/4,1-(c//4+1-j)/4) for i,j in q]
                    for q in l:LL+=[(min(1,i/rw),min(1,j/rh)) for i,j in q]
                    RS+=[rw,rh]
                with w.obj(NM.get((kind,n),'商品'),0,rots=[round(i[6]-90,1) for i in sub]):o=w.mesh(VV,FF,UU,L,smooth=kind in('bag','bottle','can','cup'),name='pack',col=kind not in('mag',))
                me=o.data;lu=me.uv_layers.new(name='LMU');lu.data.foreach_set('uv',np.asarray(LL,np.float32).ravel());me.uv_layers.active=me.uv_layers[0];me.uv_layers[0].active_render=True;o['rs']=RS;o['lw']=.42
    KD={'bag':('bag',BG,0,(.19,.065,.25)),'pack':('box',PK,1,(.13,.05,.13)),'drink':('bottle',DR,2,(.068,.068,.215)),'can':('can',CU,3,(.066,.066,.122)),'cup':('cup',CU,3,(.105,.105,.115)),'rice':('tri',FR,4,(.115,.045,.10)),'bread':('box',FR,4,(.17,.10,.075)),'bento':('tray',FR,4,(.22,.16,.045)),'mag':('mag',MG,5,(.21,.012,.28))}
    RNG={'bag':(0,16),'pack':(0,16),'drink':(0,16),'can':(0,8),'cup':(8,16),'rice':(0,6),'bread':(6,10),'bento':(10,16),'mag':(0,16)}
    def row(kd,p0,d,n,z,ln,rot,seed,gap=.012,hmax=.3,rows=1,fill=.97):
        """一層商品：p0 是這層左前角，d 沿層板、n 往裡"""
        g=np.random.default_rng(seed);kind,L,ni,(wd,dp,h)=KD[kd];a,b=RNG[kd];u=.03;s=min(1.,hmax/h)
        while u+wd<ln-.02:
            c=int(g.integers(a,b));m=int(g.integers(2,5))
            for _ in range(m):
                if u+wd>ln-.02:break
                for r in range(rows):
                    if g.random()<fill:q=p0+d*(u+wd/2)+n*(.025+dp/2+r*(dp+.012));add(kind,L,ni,q.x,q.y,z+p0.z,wd,dp,h*s*(1+(g.random()-.5)*.02),rot+(g.random()-.5)*6,c)
                u+=wd+gap
            u+=.010
    # ===== 外殼 =====
    def flat(x0,y0,xx,yy,z,L,sc=1.2):w.quad((x0,y0,z),(xx-x0,0,0),(0,yy-y0,0),L,sc)
    def cei(x0,y0,xx,yy,z,L=CE,sc=.6):w.quad((x0,yy,z),(xx-x0,0,0),(0,y0-yy,0),L,sc)
    zm=3.1;zs=3.4
    flat(0,0,X,y1,0,FL);flat(0,y2,X,Y,0,CO,2.);flat(x2,yb1,X,y1,.004,w.tex('interior_tiles',tint=(.62,.66,.72),big=False),.9)
    SK=[(0,0),(.012,0),(.012,.10),(0,.11)]
    fy=[(1.2,8.4,2.30,.24)]                                   # 冷藏櫃開口：x0,x1,頂,底
    dS=(14.6,15.8,2.15);sC=(1.0,5.0,2.7);dT=(18.0,19.0,2.1);dC=(14.4,15.6,2.15)
    W=lambda a,b,L,h=(),z=zm,sc=1.8,z0=0:(k.wall(a,b,z0,z,L,sc,h),k.run(a,b,0,SK,DK,1.,0,h) if z0==0 else None)
    W((0,y1),(0,0),WA)                                        # 左牆（櫃檯後）
    for a,b in((0,1.2),(8.4,14.6),(15.8,x1)):W((b,y1),(a,y1),WA)
    k.wall((8.4,y1),(1.2,y1),2.30,zm,NV,1.);k.wall((8.4,y1),(1.2,y1),0,.24,GY,1.);k.wall((15.8,y1),(14.6,y1),2.15,zm,WA,1.8)
    W((x1,0),(x1,y1),WA,[sC]);W((x2,yb0),(x2,0),WA,[(yb0-5.0,yb0-1.0,2.7)])
    W((X,0),(X,yb0),NV);W((X,yb0),(x2,yb0),WA,[(X-dT[1],X-dT[0],2.1)])
    for a,b,h in(((x2,yb1),(X,yb1),[(dT[0]-x2,dT[1]-x2,2.1)]),((X,yb1),(X,y1),()),((X,y1),(x2,y1),()),((x2,y1),(x2,yb1),())):k.wall(a,b,0,2.8,WT,1.1,h)
    for a,b,h in(((cx2,y2),(X,y2),[(dS[0]-cx2,dS[1]-cx2,2.15)]),((X,y2),(X,Y),()),((X,Y),(cx2,Y),()),((cx2,Y),(cx2,y2),[(Y-dC[1],Y-dC[0],2.15)])):k.wall(a,b,0,zs,WA,1.8,h);k.run(a,b,0,SK,DK,1.,0,h)
    k.wall((0,y2),(1.2,y2),0,2.7,PN,1.);k.wall((8.4,y2),(cx1,y2),0,2.7,PN,1.);k.wall((1.2,y2),(8.4,y2),2.30,2.7,PN,1.);k.wall((1.2,y2),(8.4,y2),0,.24,PN,1.)
    for a,b,h in(((cx1,y2),(cx1,Y),[(dC[0]-y2,dC[1]-y2,2.15)]),((cx1,Y),(0,Y),()),((0,Y),(0,y2),())):k.wall(a,b,0,2.7,PN,1.,h)
    cei(0,0,x1,y1,zm);cei(x2,0,X,yb0,zm);cei(x2,yb1,X,y1,2.8);cei(cx2,y2,X,Y,zs,CO,2.);cei(0,y2,cx1,Y,2.7,PN,1.)
    def jam(a0,a1,b0,b1,h,ax,L=GY):
        """門洞側邊＋門框"""
        for a,n in((a0,1),(a1,-1)):
            if ax=='x':w.quad((a,b0,0) if n<0 else (a,b1,0),(0,(b1-b0)*(1 if n<0 else -1),0),(0,0,h),L,1.) if 0 else w.box((a-n*.0,(b0+b1)/2,h/2),(.05,b1-b0+.05,h),L,1.,bev=.004)
            else:w.box(((b0+b1)/2,a,h/2),(b1-b0+.05,.05,h),L,1.,bev=.004)
        w.box(((a0+a1)/2,(b0+b1)/2,h),(a1-a0+.05,b1-b0+.05,.05),L,1.,bev=.004) if ax=='x' else w.box(((b0+b1)/2,(a0+a1)/2,h),(b1-b0+.05,a1-a0+.05,.05),L,1.,bev=.004)
        w.quad((a0,b0,.002),(a1-a0,0,0),(0,b1-b0,0),DK,1.,col=False) if ax=='x' else w.quad((b0,a0,.002),(b1-b0,0,0),(0,a1-a0,0),DK,1.,col=False)
    jam(1.0,5.0,x1,x2,2.7,'y',WO);jam(dT[0],dT[1],yb0,yb1,2.1,'x');jam(dS[0],dS[1],y1,y2,2.15,'x');jam(dC[0],dC[1],cx1,cx2,2.15,'y')
    # ===== 天花板燈 =====
    def lamp(x,y,z,lx,ly,pw,c=(1.,.97,.92)):
        w.box((x,y,z-.012),(lx+.05,ly+.05,.024),WH,1.,bev=.004,col=False);w.quad((x-lx/2,y+ly/2,z-.026),(lx,0,0),(0,-ly,0),TU,1.,emit=5.2,uv=[(0,0),(1,0),(1,1),(0,1)],col=False);w.light('AREA',(x,y,z-.05),pw,c,lx,(0,0,0),ly)
    for x in(2.1,5.1,8.1,11.1,14.1,15.9 if 0 else 16.1):
        for y in(1.5,4.5,7.5,10.5):lamp(x,y,zm,.28 if x>16 else .56,1.16,34 if x<16 else 20)
    for x in(12.2,15.4,18.6,21.8):lamp(x,14.9,zs,1.16,.28,92,(.95,.98,1.))
    for x in(2.4,6.4):lamp(x,14.9,2.7,1.16,.28,80,(.84,.94,1.))
    for x in(18.9,22.3):lamp(x,10.1,2.8,.56,.56,64)
    # ===== 店面玻璃：直框、門、外面街景 =====
    fr=lambda x,z,sx,sz,L=GY:w.box((x,.05,z),(sx,.10,sz),L,1.,bev=.006)
    for x in(.04,2.0,4.0,6.2,8.4,10.6,12.8,15.0,16.96,17.34,19.4,21.6,23.96):fr(x,1.35,.08,2.7)
    for a,b in((0,x1),(x2,X)):
        fr((a+b)/2,2.72,b-a,.10);k.wall((a,0),(b,0),2.72,zm,NV,1.)
        for c,d in((a,2.0),(4.0,b)) if a==0 else ((a,b),):fr((c+d)/2,.06,d-c,.12)
    with w.obj('自動門',0):
        for x in(2.55,3.45):
            for s in(-1,1):w.box((x+s*.42,.10,1.15),(.05,.05,2.3),ME,1.)
            for z in(.05,2.27):w.box((x,.10,z),(.86,.05,.08),ME,1.)
            w.box((x,.10,1.05),(.80,.02,.10),CR,1.,bev=0)
    with w.obj('地墊',0):w.box((3.0,.95,.008),(1.9,1.2,.016),RU,.6,bev=.003,col=False)
    for a,b,c in((4.1,6.1,CR),(8.5,10.5,MO),(17.5,19.3,CR)):w.box(((a+b)/2,.055,.62),(b-a,.012,.05),c,1.,bev=0,col=False)
    w.quad((-6,-7,-.03),(36,0,0),(0,7,0),AP,1.6,col=False);C_=(12.,1.);RR=19.
    for i in range(20):
        t0,t1=[math.radians(-80+160*q/20) for q in(i,i+1)];Q0,Q1=[(C_[0]+RR*math.sin(t),C_[1]-RR*.55*math.cos(t),-2.7) for t in(t0,t1)];o=w.quad(Q1,(Q0[0]-Q1[0],Q0[1]-Q1[1],0),(0,0,10.5),NT,uv=[((i%5+1)/5,0),(i%5/5,0),(i%5/5,1),((i%5+1)/5,1)],emit=.85,col=False);o['sky']=1;o.visible_shadow=o.visible_diffuse=False
    w.light('AREA',(12,-1.2,2.6),70,(.55,.62,1.),14,(70,0,180),1.5)
    # ===== 層板貨架 =====
    def pic(p,d,up,uv,L=SG,emit=0,label=None,rot=0):
        """平貼的圖：uv=(x0,y0,x1,y1) 像素（1024 制，y 往下）"""
        a,b,c,e=uv[0]/1024,1-uv[3]/1024,uv[2]/1024,1-uv[1]/1024;f=lambda:w.quad(p,d,up,L,uv=[(a,b),(c,b),(c,e),(a,e)],emit=emit,col=False)
        if label:
            with w.obj(label,rot):return f()
        return f()
    def tags(p,d,ln,rot):
        n=max(1,round(ln/.96));[pic(p+d*(ln*i/n),d*(ln/n),(0,0,.045),(0,514,1024,574)) for i in range(n)]
    def side(o,d,n,ln,kinds,D=.42,top=1.55,rot=0,seed=0,back=True,L=WH,z0=.12):
        """一面貨架：o 左前下角、d 往右、n 往裡；kinds=每層賣什麼（由下往上）"""
        with w.obj('貨架',rot):
            c=lambda u,v,z:o+d*u+n*v+Z3*z;sz=lambda a,b,h:(a,b,h)
            w.box(c(ln/2,D/2,z0/2),(ln,D-.03,z0),GY,1.,rot,bev=.004)
            nb=max(1,round(ln/1.22))
            for i in range(nb+1):w.box(c(ln*i/nb,D-.02,top/2),(.035,.04,top),GY,1.,rot,bev=.003)
            if back:w.box(c(ln/2,D-.012,top/2),(ln,.016,top),L,1.,rot,bev=0)
            zz=[z0]
            for kd in kinds[:-1]:zz.append(zz[-1]+KD[kd][3][2]+(.12 if kd!='mag' else .06))
            for i,z in enumerate(zz):
                dd=D if i==0 else D-.09
                if i:w.box(c(ln/2,D-dd/2,z-.012),(ln-.01,dd,.022),L,1.,rot,bev=.003)
                w.box(c(ln/2,D-dd-.002,z-.018),(ln-.01,.010,.05),(CR,NV)[i%2],1.,rot,bev=0,col=False)
        for i,(kd,z) in enumerate(zip(kinds,zz)):
            dd=D if i==0 else D-.09;tags(c(.005,D-dd-.0085,z-.040),d,ln-.01,rot)
            for j in range(nb):row(kd,c(ln*j/nb+.02,D-dd,0),d,n,z+(.0005),ln/nb-.04,rot,seed*31+i*7+j,rows=1 if kd in('bag','bento','bread') else 1)
        return zz
    # 四座雙面貨架（沿 y）
    KS=[(['bag','bag','bag','pack'],['cup','cup','cup','pack','pack']),(['pack','pack','pack','pack','pack'],['bag','bag','bag','pack']),(['bread','bread','bread','bread','bread','pack'],['can','can','can','pack','pack']),(['pack','pack','pack','pack','pack'],['drink','drink','cup','cup'])]
    ya,yl=3.3,5.6
    for i,x in enumerate((5.7,8.3,10.9,13.5)):
        side(V((x-.44,ya+yl,0)),V((0,-1,0)),V((1,0,0)),yl,KS[i][0],rot=-90,seed=10+i*3);side(V((x+.44,ya,0)),V((0,1,0)),V((-1,0,0)),yl,KS[i][1],rot=90,seed=11+i*3)
        side(V((x-.42,ya-.42,0)),V((1,0,0)),V((0,1,0)),.84,(['cup','cup','cup','pack'],['bag','bag','bag','pack'],['can','can','can','pack','pack'],['bag','bag','bag','pack'])[i],D=.40,rot=0,seed=50+i)
        side(V((x+.42,ya+yl+.42,0)),V((-1,0,0)),V((0,-1,0)),.84,(['bag','bag','bag','pack'],['cup','cup','cup','pack'],['pack','pack','pack','pack','pack'],['can','can','can','pack','pack'])[i],D=.40,rot=180,seed=60+i)
        with w.obj('分類吊牌',90):
            for y in(ya+.6,ya+1.5):w.box((x,y,2.88),(.006,.006,.44),DK,1.,bev=0,col=False)
            w.box((x,ya+1.05,2.45),(.03,1.24,.62),NV,1.,bev=.004,col=False);c=((1,0),(1,0),(3,1) if 0 else (1,1),(3,0))[i];u0,v0=c[0]*256,576+c[1]*128
            pic((x+.017,ya+.44,2.15),(0,1.22,0),(0,0,.60),(u0,v0,u0+256,v0+128));pic((x-.017,ya+1.66,2.15),(0,-1.22,0),(0,0,.60),(u0,v0,u0+256,v0+128))
    # 飲料冷藏櫃：開口在牆上，後面是冷藏庫
    nd=9;dx=7.2/nd
    with w.obj('飲料冰箱',0):
        for i in range(nd+1):w.box((1.2+dx*i,y1-.03,1.27),(.06,.10,2.06),ME,1.,bev=.006)
        for z in(.27,2.27):w.box((4.8,y1-.03,z),(7.2,.10,.07),ME,1.,bev=.006)
        for i in range(nd):w.box((1.2+dx*i+.09,y1-.10,1.25),(.022,.03,.60),DK,1.,bev=.004,col=False)
        for j in range(6):w.box((4.8,y1+.24,.33+j*.31),(7.14,.40,.012),ME,1.,bev=0)
        for i in range(nd+1):w.box((1.2+dx*i if 0<i<nd else 1.2+dx*i+(.02 if i==0 else -.02),y1+.42,1.2),(.03,.03,2.4),GY,1.,bev=0)
    for i in range(nd):
        for j in range(6):
            kd='can' if j in(4,5) and i in(2,5,8) else 'drink'
            for r in range(2):row(kd,V((1.2+dx*i+.04,y1+.05+r*.085,0)),V((1,0,0)),V((0,1,0)),.337+j*.31,dx-.08,0,900+i*17+j*5,gap=.008)
        w.box((1.2+dx*i+.055,y1+.02,1.27),(.018,.018,1.9),TU,1.,bev=0,emit=4,col=False)
    w.light('AREA',(4.8,y1-.02,2.2),60,(.90,.96,1.),7.0,(-35,0,0),.12);pic((1.2,y1-.012,2.36),(7.2/2,0,0),(0,0,.60),(0,0,1024,170) if 0 else (0,576,1024,704));pic((4.8,y1-.012,2.36),(7.2/2,0,0),(0,0,.60),(0,576,1024,704)) if 0 else pic((4.8,y1-.012,2.36),(3.6,0,0),(0,0,.60),(0,30,1024,200))
    # 開放式鮮食冷藏櫃（右牆）
    def chill(o,d,n,ln,rot,kinds,seed,H=2.05,D=.75):
        c=lambda u,v,z:o+d*u+n*v+Z3*z
        with w.obj('鮮食冷藏櫃',rot):
            w.box(c(ln/2,D/2,.19),(ln,D,.38),WH,1.,rot,bev=.012);w.box(c(ln/2,.02,.30),(ln,.05,.10),NV,1.,rot,bev=.004);w.box(c(ln/2,D-.03,H/2),(ln,.06,H),WH,1.,rot,bev=0);w.box(c(ln/2,D/2+.06,H-.06),(ln,D-.12,.16),WH,1.,rot,bev=.012);w.box(c(ln/2,.125,H-.06),(ln,.012,.13),CR,1.,rot,bev=0,col=False)
            for u in(.02,ln-.02):w.box(c(u,D/2+.05,H/2),(.04,D-.10,H),WH,1.,rot,bev=.008)
            w.box(c(ln/2,.20,H-.155),(ln-.1,.05,.03),TU,1.,rot,bev=0,emit=7,col=False);nb=round(ln/1.2)
            zz=[.40+i*.29 for i in range(len(kinds))]
            for i,z in enumerate(zz):
                if i:w.box(c(ln/2,D-.06-(.52-.05*i)/2,z-.012),(ln-.08,.52-.05*i,.018),ME,1.,rot,bev=0);w.box(c(ln/2,D-.06-(.52-.05*i)-.002,z-.012),(ln-.08,.010,.045),WH,1.,rot,bev=0,col=False)
        for i,z in enumerate(zz):
            dd=.52-.05*i if i else .60
            if i:tags(c(.04,D-.06-dd-.009,z-.034),d,ln-.08,rot)
            for j in range(nb):row(kinds[i],c(.05+(ln-.1)*j/nb,D-.06-dd,0),d,n,z+.001,(ln-.1)/nb-.02,rot,seed+i*9+j)
        q=c(ln/2,.10,H-.18);w.light('AREA',q,34,(.95,.98,1.),ln-.2,(0,0,rot),.08)
    chill(V((x1-.76,11.6,0)),V((0,-1,0)),V((1,0,0)),5.6,-90,['bento','rice','rice','bread','can'],300)
    chill(V((9.4,y1-.76,0)),V((1,0,0)),V((0,1,0)),4.6,0,['bento','bento','rice','bread','drink'],400)
    # ===== 櫃檯 =====
    CX=2.35
    with w.obj('收銀櫃檯',90):
        w.box((CX,5.2,.45),(.62,6.6,.90),WH,1.,bev=.01);w.box((CX+.315,5.2,.52),(.012,6.5,.50),WO,1.,bev=0,col=False);w.box((CX,5.2,.925),(.74,6.8,.05),WO,1.,bev=.01);w.box((CX+.30,5.2,.05),(.03,6.5,.10),DK,1.,bev=0,col=False)
    for y in(3.2,5.4,7.6):
        with w.obj('收銀機',90):
            w.box((CX-.10,y,1.0),(.34,.38,.10),DK,1.,bev=.01);w.box((CX-.06,y,1.12),(.05,.05,.18),DK,1.);w.box((CX-.03,y,1.30),(.035,.40,.28),DK,1.,bev=.01);pic((CX-.0485,y+.185,1.17),(0,-.37,0),(0,0,.26),(10,842,246,1014),emit=.9);pic((CX-.0115,y-.185,1.17),(0,.37,0),(0,0,.26),(0,330,256,512),emit=.9)
        with w.obj('讀卡機',90):w.box((CX+.22,y+.34,.99),(.10,.09,.08),DK,1.,bev=.015)
    # 蒸包機、關東煮、咖啡機、小包糖果架
    with w.obj('蒸包機',90):
        yy=8.15;w.box((CX,yy,.98),(.42,.46,.06),ME,1.);w.box((CX,yy,1.50),(.42,.46,.06),CR,1.,bev=.01)
        for a in(-1,1):
            for b in(-1,1):w.box((CX+a*.195,yy+b*.215,1.24),(.022,.022,.5),ME,.6,bev=0)
        for z in(1.13,1.30):w.box((CX,yy,z),(.38,.42,.010),ME,1.,bev=0)
    for z in(1.012,1.137,1.307):
        for a in(-1,1):
            for b in(-1,0,1):
                with w.obj('包子',0):w.lathe((CX+a*.09,yy+b*.13,z),[(0,0),(.045,0),(.058,.022),(.050,.045),(.022,.062),(.010,.068),(0,.066)],PC,14,.4)
    w.light('POINT',(CX,yy,1.44),5,(1.,.82,.55),.04)
    with w.obj('關東煮',90):
        yy=2.45;w.box((CX,yy,1.02),(.46,.66,.14),ME,1.,bev=.01)
        for i in range(2):
            for j in range(3):
                cx,cy=CX-.105+i*.21,yy-.205+j*.205;w.box((cx,cy,1.092),(.185,.185,.006),LQ,1.,bev=0,col=False)
                for t in range(3):w.lathe((cx-.05+t*.05,cy+((t*7+j*3)%5-2)*.02,1.075),[(0,0),(.024,0),(.024,.045),(0,.045)],(MO,PC,CR)[(i+j+t)%3],10,.3,col=False)
        w.box((CX,yy,1.098),(.44,.012,.02),ME,1.,bev=0,col=False)
    for j,y in enumerate((4.3,6.5)):
        with w.obj('糖果架',90):
            for i in range(3):w.box((CX+.10+.07*(2-i)-.07,y,.965+i*.12),(.14,.62,.012),WH,1.,bev=0)
            w.box((CX-.06,y,1.12),(.012,.62,.34),WH,1.,bev=0)
        for i in range(3):row('pack',V((CX+.10+.07*(2-i),y-.31,0)),V((0,1,0)),V((-1,0,0)),.972+i*.12,.62,90,700+j*5+i,hmax=.10)
    # 櫃檯後面：矮櫃、咖啡機、小包架、店招
    with w.obj('後櫃',90):w.box((.30,5.0,.44),(.60,7.4,.88),WH,1.,bev=.01);w.box((.30,5.0,.90),(.64,7.5,.04),DK,1.,bev=.008);[w.box((.606,1.6+i*.95,.46),(.012,.90,.76),GY,1.,bev=0,col=False) for i in range(8)]
    for y in(1.9,2.75):
        with w.obj('咖啡機',90):
            w.box((.30,y,1.20),(.46,.44,.56),DK,1.,bev=.02);w.box((.545,y,1.38),(.02,.34,.14),ME,1.,bev=.004);w.box((.60,y,.965),(.14,.30,.05),ME,1.,bev=.004);w.box((.575,y,1.22),(.08,.10,.08),ME,1.,bev=.01);w.lathe((.30,y,1.48),[(.10,0),(.13,.16),(.125,.18),(0,.18)],DK,18,.4)
    for i in range(6):
        with w.obj('紙杯',0):w.lathe((.32,3.25+i*.11,.92),[(0,0),(.032,0),(.043,.12+.05*(i%3)),(0,.12+.05*(i%3))],(PC,CR,NV if 0 else MO)[i%3],14,.3)
    side(V((.36,4.1,.80)),V((0,1,0)),V((-1,0,0)),4.4,['pack','pack','pack','pack','pack'],D=.34,top=1.46,rot=90,seed=90,z0=.13)
    pic((.02,1.4,2.42),(0,6.4,0),(0,0,.64) if 0 else (0,0,.62),(0,0,1024,256),emit=1.25,label='店招',rot=90);w.light('AREA',(.35,4.6,2.7),26,(1.,.93,.80),6.0,(0,40,0),.1)
    for i,y in enumerate((8.75,9.55)):pic((.012,y,1.55),(0,.66,0),(0,0,.82),(i*256+(512 if i else 0) if 0 else (0,768)[i],256,(256,1024)[i],512),label='海報',rot=90)
    # ===== 靠窗雜誌架、提款機、影印機、冰淇淋櫃 =====
    with w.obj('雜誌架',180):
        ln=6.0;x0=5.2
        for i in range(4):w.box((x0+ln/2,.62-.11*i,.20+i*.24),(ln,.13,.016),WH,1.,bev=0);w.box((x0+ln/2,.685-.11*i,.235+i*.24),(ln,.008,.06),GY,1.,bev=0,col=False)
        w.box((x0+ln/2,.24,.55),(ln,.02,1.1),WH,1.,bev=0);w.box((x0+ln/2,.45,.07),(ln,.42,.14),GY,1.)
        for x in(x0,x0+ln):w.box((x,.44,.55),(.03,.44,1.1),GY,1.)
    for i in range(4):row('mag',V((x0+ln,.655-.11*i,0)),V((-1,0,0)),V((0,-1,0)),.21+i*.24,ln,180,800+i,gap=.02)
    def kiosk(x,y,rot,uv,L,label,H=1.45):
        c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v,z:V((x+c*u-s*v,y+s*u+c*v,z))
        with w.obj(label,rot):w.box(at(0,0,.45),(.62,.62,.90),L,1.,rot,bev=.02);w.box(at(0,.12,(H+.9)/2),(.62,.38,H-.9),L,1.,rot,bev=.02);w.box(at(0,-.16,.915),(.56,.28,.03),DK,1.,rot,bev=.006);pic(at(-.22,-.074,1.0),at(.22,0,0)-at(-.22,0,0),(0,0,.34),uv,emit=.9);w.box(at(0,-.315,.60),(.40,.012,.10),DK,1.,rot,bev=0,col=False)
    kiosk(12.6,.50,180,(266,842,502,1014),NV if 0 else BU,'提款機');kiosk(13.6,.50,180,(522,842,758,1014),WH,'影印機',1.25)
    with w.obj('冰淇淋櫃',180):
        w.box((15.4,.72,.38),(1.9,.86,.76),WH,1.,bev=.02);w.box((15.4,.72,.775),(1.74,.70,.03),DK,1.,bev=0,col=False);w.box((15.4,1.155,.46),(1.86,.008,.30),CR,1.,bev=0,col=False)
        for a in(-1,1):w.box((15.4,.72+a*.40,.82),(1.92,.05,.09),GY,1.);w.box((15.4+a*.93,.72,.82),(.05,.84,.09),GY,1.)
    for i in range(7):
        for j in range(3):add('box',PK,1,14.68+i*.24,.50+j*.22,.79,.17,.17,.05,(i*7+j*13)%20-10,(i*3+j*5)%16)
    for i,(x,z) in enumerate(((4.12,1.2),(14.2 if 0 else 11.0,1.75))):pass
    # 紙箱飲料堆
    def ctn(x,y,z,rot,c,L=DR,n=2):add('box',PK,1,x,y,z,.40,.27,.24,rot,c)
    for j in range(3):
        for i in range(3-(j>1)):ctn(15.0+i*.43+(j>1)*.2,2.9,j*.243,0,(3,11,14)[j]);ctn(15.0+i*.43+(j>1)*.2,3.2,j*.243,180,(3,11,14)[j])
    # ===== 座位區 =====
    with w.obj('窗邊吧台',0):w.box((20.65,.42,.98),(6.3,.46,.05),WO,1.,bev=.01);[w.box((x,.42,.48),(.06,.06,.96),DK,1.) for x in(17.7,19.7,21.7,23.6)]
    def table(x,y):
        with w.obj('方桌',0):w.box((x,y,.73),(.76,.76,.04),WO,1.,bev=.01);w.lathe((x,y,0),[(0,0),(.24,0),(.24,.015),(.03,.04),(.03,.71),(0,.71)],DK,20,.4)
    TB=[(19.0,3.0),(21.0,3.0),(22.9,3.0),(20.0,5.2),(22.2,5.2)]
    for x,y in TB:table(x,y)
    with w.obj('回收台',0):
        w.box((18.4,yb0-.32,.50) if 0 else (21.6,yb0-.32,.50),(2.0,.56,1.0),WH,1.,bev=.012);w.box((21.6,yb0-.32,1.02),(2.06,.62,.04),WO,1.)
        for i,c in enumerate((CR,GN,BU)):w.box((20.95+i*.65,yb0-.605,.60),(.42,.012,.26),DK,1.,bev=0,col=False);w.box((20.95+i*.65,yb0-.607,.84),(.42,.010,.10),c,1.,bev=0,col=False)
    for i in range(3):pic((X-.012,2.2+i*1.5 if i<2 else 5.6,1.25),(0,.86,0) if 0 else (0,.90,0),(0,0,1.12) if 0 else (0,0,.90),(i*256+256,256,i*256+512,512),label='海報',rot=-90) if 0 else None
    for i,y in enumerate((1.7,3.2,4.7)):pic((X-.012,y+.95,1.35),(0,-.95,0),(0,0,.95),(i*256,256,i*256+256,512),label='海報',rot=-90)
    pic((19.3,yb0-.012,2.2),(1.3,0,0),(0,0,.62),(768,704,1024,832),label='洗手間牌子');pic((x1-.012,3.5,2.74),(0,-1.0,0),(0,0,.34),(512,704,768,790),label='座位區牌子',rot=90)
    for x,y in((19.0,3.0),(21.0,3.0),(22.9,3.0)):
        with w.obj('吊燈',0):w.box((x,y,2.72),(.012,.012,.76),DK,1.,bev=0,col=False);w.lathe((x,y,2.10),[(.17,0),(.165,.05),(.10,.17),(.03,.24),(0,.24)],DK,24,.4);w.lathe((x,y,2.11),[(0,-.02),(.05,0),(.055,.05),(0,.09)],TU,14,.3,emit=6,col=False)
        w.light('POINT',(x,y,2.05),62,(1.,.78,.50),.08)
    # ===== 洗手間 =====
    with w.obj('洗手台',180):
        w.box((22.2,yb1+.30,.80),(2.4,.58,.08),PC,1.,bev=.02);w.box((22.2,yb1+.28,.42),(2.3,.46,.70),GY,1.)
        for x in(21.6,22.8):w.lathe((x,yb1+.32,.80),[(.20,.052),(.215,.058),(.20,.062),(.16,.045),(.0,.041)],PC,24,.4,col=False);w.box((x,yb1+.09,.93),(.03,.03,.18),ME,.5);w.box((x,yb1+.16,1.01),(.026,.16,.024),ME,.5)
    with w.obj('大鏡子',180):w.box((22.2,yb1+.02,1.55),(2.3,.03,.95),ME,1.,bev=.006,col=False)
    for i,x in enumerate((18.1,19.9,21.7,23.3 if 0 else 23.2)):
        if i==3:continue
        with w.obj('馬桶',0):
            w.box((x,y1-.12,.60),(.42,.20,.44),PC,1.,bev=.03);w.lathe((x,y1-.46,0),[(0,0),(.13,0),(.12,.12),(.15,.26),(.20,.36),(.205,.40),(.16,.405),(.14,.36),(.06,.24),(0,.22)],PC,26,.4);w.box((x,y1-.26,.30),(.30,.22,.22),PC,1.,bev=.03)
        with w.obj('捲筒衛生紙',90):w.lathe((x+.62,y1-.62,.70),[(.02,0),(.055,0),(.055,.10),(.02,.10)],PC,16,.3,col=False);w.box((x+.66,y1-.62,.86),(.10,.16,.02),ME,.5,bev=0,col=False)
    with w.obj('廁所隔板',90):
        for x in(19.0,20.8,22.6):w.box((x,y1-.75,1.08),(.035,1.5,1.86),CR if x==20.8 else WO,1.,bev=.004)
    with w.obj('廁所門板',0):
        for x in(17.42,18.75,19.25,20.55,21.05,22.40 if 0 else 22.35):w.box((x,y1-1.5,1.08),(.24 if x<17.5 else .5 if 0 else .30,.035,1.86),WO,1.,bev=.004)
    # ===== 後場倉庫 =====
    def rack(x,y,rot,ln=1.8,D=.55,H=2.1,n=4,seed=0,L=ME):
        c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot));at=lambda u,v,z:V((x+c*u-s*v,y+s*u+c*v,z));g=np.random.default_rng(seed)
        with w.obj('鐵架',rot):
            for a in(-1,1):
                for b in(-1,1):w.box(at(a*(ln/2-.02),b*(D/2-.02),H/2),(.035,.035,H),L,1.,rot,bev=.003)
            zz=[.14+i*(H-.2)/(n-1)*.93 for i in range(n)]
            for z in zz:w.box(at(0,0,z),(ln,D,.03),L,1.,rot,bev=.003)
        for z in zz[:-1]+[zz[-1]]:
            u=-ln/2+.08
            while u<ln/2-.45:
                if g.random()<.86:q=at(u+.20,-.05,z+.016);m=1+(g.random()<.45);cc=int(g.integers(16));[add('box',PK,1,q.x,q.y,q.z+t*.243,.40,.27,.24,rot+(g.random()-.5)*8,cc) for t in range(m)]
                u+=.44
    for i,x in enumerate((10.6,12.7,17.2,19.3,21.4)):rack(x,Y-.32,0,seed=30+i)
    rack(X-.32,14.9,-90,1.8,seed=40);rack(cx2+.32 if 0 else 11.6,y2+.31,180,1.8,seed=41);rack(18.0,y2+.31,180,1.8,seed=42)
    for i,x in enumerate((1.3,3.4,5.5,7.6)):rack(x,Y-.30,0,1.9,.5,2.1,4,seed=60+i)
    rack(.30,14.4,90,1.6,.5,2.0,4,seed=70)
    P('drawer_cabinet',22.9,y2+.30,180,tri=2600)
    with w.obj('辦公桌',180):w.box((21.0,y2+.36,.72),(1.6,.70,.04),WO,1.);[w.box((21.0+a*.76,y2+.36,.35),(.04,.66,.70),GY,1.) for a in(-1,1)]
    with w.obj('監視螢幕',180):w.box((21.2,y2+.20,.76),(.24,.18,.02),DK,1.);w.box((21.2,y2+.15,.86),(.04,.03,.2),DK,1.);w.box((21.2,y2+.17,1.10),(.62,.035,.40),DK,1.,bev=.008);pic((21.49,y2+.189,.92),(-.58,0,0),(0,0,.36),(778,842,1014,1014),emit=.9)
    for i in range(4):
        with w.obj('置物櫃',-90):w.box((X-.24,16.2-.0-i*.0,.9) if 0 else (X-.24,13.15+i*.36 if i<0 else 16.45-.0*i,.9),(.46,.36,1.8),GY,1.,bev=.008) if i==0 else None
    def stackbox(x,y,n,seed,rot=0):
        g=np.random.default_rng(seed)
        with w.obj('棧板',rot):
            for a in(-.4,0,.4):w.box((x,y+a,.05),(1.0,.09,.10),WO,1.)
            for a in range(6):w.box((x-.42+a*.168,y,.11),(.12,.92,.02),WO,1.)
        for z in range(n):
            for i in range(2):
                for j in range(3):
                    if z<n-1 or g.random()<.6:add('box',PK,1,x-.22+i*.44,y-.29+j*.29,.122+z*.243,.40,.27,.24,(0,180)[i]+(g.random()-.5)*6,int(z*5+seed)%16)
    stackbox(13.6,15.1,4,3);stackbox(16.9,14.7,3,8)
    # ===== 光：外面的招牌 =====
    w.sky((.10,.12,.22),.25)
    # ===== 會動的道具 =====
    p=w.prop;F_=lambda n,L_,label,fn:p(n,L_,1.,label=label,make=k.made(fn))
    def chair(c):
        w.box((0,0,.45),(.42,.42,.05),CR,1.,coll=c,bev=.02);w.box((0,.20,.72),(.40,.035,.34),CR,1.,coll=c,bev=.015)
        for a in(-1,1):
            for b in(-1,1):w.box((a*.18,b*.18,.22),(.028,.028,.44),DK,1.,coll=c)
            w.box((a*.18,.20,.60),(.028,.028,.34),DK,1.,coll=c)
    F_('chair',[(19.0,2.35,180),(19.0,3.7,0),(21.0,2.35,170),(21.1,3.7,10),(22.9,3.7,0),(20.0,4.55,180),(22.2,5.85,-15),(20.9,14.0,20)],'塑膠椅',chair)
    F_('stool',[(18.4,1.05,0),(19.3,1.0,20),(20.3,1.05,0),(21.2,1.05,0),(22.4,1.0,0)],'高腳椅',lambda c:(w.lathe((0,0,.70),[(0,0),(.16,0),(.17,.02),(.17,.05),(.15,.07),(0,.075)],MO,24,.4,coll=c),w.lathe((0,0,0),[(0,0),(.19,0),(.18,.015),(.025,.035),(.025,.70),(0,.70)],ME,20,.4,coll=c),w.lathe((0,0,.24),[(.13,0),(.145,.008),(.13,.016),(.125,.008)],ME,20,.4,coll=c)))
    def basket(c):
        w.box((0,0,.012),(.36,.24,.02),CR,1.,coll=c,bev=0)
        for a in(-1,1):
            w.box((0,a*.13,.13),(.42,.012,.22),CR,1.,coll=c,bev=0);w.box((a*.205,0,.13),(.012,.26,.22),CR,1.,coll=c,bev=0);w.box((0,a*.135,.24),(.44,.022,.02),DK,1.,coll=c,bev=0);w.box((a*.21,0,.24),(.022,.27,.02),DK,1.,coll=c,bev=0)
    F_('basket',[(4.4,1.6,10),(4.4,1.6,8,.26),(4.42,1.6,14,.52),(7.0,6.0,80),(9.6,4.6,30),(12.2,9.9,0),(14.9,8.0,60),(16.0,13.6,20)],'購物籃',basket)
    def crate(c):
        w.box((0,0,.01),(.42,.30,.02),BU,1.,coll=c,bev=0)
        for a in(-1,1):
            for z in(.06,.14,.22):w.box((0,a*.155,z),(.44,.014,.05),BU,1.,coll=c,bev=0);w.box((a*.215,0,z),(.014,.30,.05),BU,1.,coll=c,bev=0)
            for b in(-1,1):w.box((a*.21,b*.15,.13),(.03,.03,.25),BU,1.,coll=c,bev=0)
    F_('crate',[(2.2,13.6,0),(2.2,13.6,4,.26),(4.4,14.6,90),(6.4,13.7,10),(7.9,15.2,-20),(12.0,14.3,15),(12.0,14.3,8,.26),(15.4,15.9,0),(19.6,14.2,80)],'物流籃',crate)
    def cone(c):w.box((0,0,.015),(.34,.34,.03),CR,1.,coll=c);w.lathe((0,0,.03),[(.13,0),(.085,.22),(.08,.22),(.06,.36),(.055,.36),(.03,.52),(0,.52)],CR,20,.4,coll=c);w.lathe((0,0,.03),[(.088,.215),(.062,.355),(.06,.355)],PC,20,.4,coll=c)
    F_('cone',[(16.4,13.4,0),(9.9,13.6,0),(17.7,8.0,0),(4.9,10.9,0)],'三角錐',cone)
    def pole(c):w.lathe((0,0,0),[(0,0),(.17,0),(.17,.02),(.025,.05),(.025,.90),(.035,.92),(.03,.96),(0,.97)],ME,20,.4,coll=c);w.box((.45,0,.86),(.90,.004,.05),CR,1.,coll=c,bev=0);w.lathe((.92,0,0),[(0,0),(.17,0),(.17,.02),(.025,.05),(.025,.90),(.035,.92),(.03,.96),(0,.97)],ME,20,.4,coll=c)
    F_('pole',[(3.5,3.4,90),(3.5,6.2,90),(16.0,4.2,0)],'排隊柱',pole)
    p('WetFloorSign_01',[(6.9,10.6,30),(12.1,2.3,-15),(20.4,8.7,60),(5.6,14.9,10)],1.,label='小心地滑');p('metal_trash_can',[(4.9,.55,0),(17.8,6.8,0),(23.6,8.3,0),(10.0,14.1,0)],.7,tri=1500,label='垃圾桶');p('cardboard_box_01',[(9.6,11.0,20),(14.0,13.5,-10),(22.3,15.4,30),(15.7,14.0,5),(3.4,15.6,12),(7.2,2.4,40)],1.,tri=2000,label='紙箱');p('korean_fire_extinguisher_01',[(16.7,.4,0),(16.6,12.3,0),(9.6,15.9,90),(23.7,6.9,0)],1.,tri=1600,label='滅火器');p('multi_cleaner_5_litre',[(23.6,10.4,-90),(21.0,8.7,20),(12.9,13.3,0)],1.2,tri=1600,label='清潔劑');p('potted_plant_02',[(23.6,.95,0),(17.7,.95,40),(17.75,5.6,90),(.6,9.6 if 0 else 10.9,0)],1.,tri=5200,label='盆栽');p('concrete_cat_statue',[(9.6,2.4,20),(18.4,4.4,-40),(11.0,15.2,60)],1.3,tri=2400,label='石貓')
    p('',[],1.,key='tool',make=w.tool)
    flush();w.exp=0.;w.env=(9.6,6.0,1.6);w.spawn=(9.6,2.0);return w
VW=[((4.4,1.6,1.7),(13,10,.9)),((4.6,9.8,1.6),(.4,3.4,1.2)),((9.6,10.6,1.6),(3.2,12.8,1.1)),((14.9,10.2,1.6),(17,6,.9)),((17.6,6.2,1.7),(22.6,1.0,.9)),((18.4,8.2,1.7),(22.6,12.2,.7)),((9.9,14.0,1.8),(21,15.6,.9)),((8.4,13.4,1.7),(1.4,15.2,.9)),((7.0,3.0,.5),(7.0,9.,.45)),((12.0,5.4,.9),(11.3,5.9,.75))]
if __name__=='__main__':
    w=build();print('層',len(w.lay),'大',sum(L.big for L in w.lay.values()),'靜態',sum(len(p.vertices)-2 for o in w.static for p in o.data.polygons),'道具',len(w.inst));D={}
    for o in w.static:n=o.data.name.split('.')[0]+'/'+(w.objs[o['g']-1]['name'] if o['g'] else '-');D[n]=D.get(n,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print(sorted(D.items(),key=lambda x:-x[1])[:22])
    for i in (sys.argv[1] if len(sys.argv)>1 else '0123'):w.preview(ROOT+f'/m6_{i}.jpg',*VW[int(i)],fov=88,spp=48,res=(960,600),exp=w.exp)
