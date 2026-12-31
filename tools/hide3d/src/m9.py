# 地圖 9：凡爾賽宮——鏡廳、國王寢宮、大理石廳、橘園花園。照實景的格局與配色自己建的
from kx import *
import kit2, pat9 as p9
from m3 import stonify,URN
HALLS=[dict(n='鏡廳',b=[0,0,24.5,7.4]),dict(n='國王寢宮',b=[0,8,9,16.4]),dict(n='大理石廳',b=[9.6,8,17.4,16.4]),dict(n='橘園花園',b=[18,8,28,16.4],o=1)]
DOORS=[[0,1,4.45,7.4,6.05,8.,2.6],[0,2,14.95,7.4,16.55,8.,2.6],[0,3,21.95,7.4,23.55,8.,2.6],[1,2,9.,9.2,9.6,10.7,2.4],[2,3,17.4,13.6,18.,15.2,2.6]]
def build():
    Q=Site('m9',HALLS,DOORS,[0,1],7.6,9);w,k=Q.w,Q.k;gilts(w);K=kit2.lib(w);K.k.caps=1;Q.k=k=K.k;P=w.put;q4,flat,ceil,add=Q.q4,Q.flat,Q.ceil,Q.add;w.glow={'candle':1.4};mo_=Q.molding;Q.molding=lambda *a,**k:mo_(*a,**{'col':True,**k})   # 拱框也要擋人
    G=lambda key,fn,big=True,r=.5,m=0.:(lambda g:w.layer(key,big,g[0],g[1],r,m))(gen('vs_'+key,fn))
    WM,PM,KM,PQF,CK,ORN,GO,COG,SM=K.WM,K.PM,K.KM,K.PQ,K.CK,K.ORN,K.GO,K.COG,K.SM
    DM=G('damask',p9.damask,r=.6);SV=G('savon',p9.savon,r=.95);VT=G('vault',p9.vault,r=.7);BO=G('boiserie',p9.boiserie,r=.5);LI=G('lime',p9.lime,r=.88);SKY=w.layer('vsky',True,skytex(top='#4a82c0',mid='#9cc4e2',low='#e8ebe2',extra=p9.skygar,amt=.42,seed=11),r=1.)
    MI=w.layer('mirror',False,Image.open(ROOT+'/assets/gen/refl.png') if os.path.exists(ROOT+'/assets/gen/refl.png') else (.86,.89,.88),r=.12);RV=w.layer('redvel',False,*pt.stone('#9c1f2a',90,z=512,k=.10),r=.75);BV=w.layer('bluevel',False,*pt.stone('#27457e',91,z=512,k=.10),r=.75);IV=w.layer('ivory',False,*pt.stone('#ece5d4',92,z=512,k=.04),r=.6);GN=w.layer('verdigris',False,*pt.stone('#5f8f78',93,z=512,k=.10),r=.6);GV=w.tex('gravel_floor_02',tint=(1.22,1.12,.92));CA=w.layer('wax',False,(.97,.94,.84),r=.5);FL=w.layer('flame',False,(1.,.78,.42),r=.6);CR=w.layer('crystal',False,(.93,.96,1.),r=.06,m=.35);WD=K.WD
    lf=p3.leaves(512,3,60);LF=w.layer('leaf',False,lf.convert('RGB'),None,.7,a=lf.split()[3]);lf=p3.leaves(512,8,150,('#24481f','#335c2a','#43703a','#56844a'));BX=w.layer('boxleaf',False,lf.convert('RGB'),None,.75,a=lf.split()[3]);BKK=w.tex('bark_brown_02',big=False);LW=w.tex('grass_ground',tint=(.80,1.10,.62),big=False);DG=w.layer('darkg',False,*pt.stone('#35552a',94,z=512,k=.3),r=.9);WA=w.layer('water',False,*(lambda f:(pt.im8(pt.C('#4f7c84')*(1+.25*f)[...,None]),pt.nor(f*1.4,2.5)))(pt.fbm(512,5,5,6,1.,2.)),r=.05);PO=w.layer('porph',False,*pt.stone('#6a2c34',95,z=512,k=.2),r=.2)
    OR=w.layer('orange',False,(.96,.52,.12),r=.5);AI=w.layer('feather',False,(.97,.95,.92),r=.9)
    GM=G('gmarb',lambda:pt.marble('#35584a','#b9cdb6','#1c352b',27,512),False,.2)
    V3=lambda p,z=0:V((p[0],p[1],z))
    CORN=[(0,0),(.03,.02),(.05,.08),(.12,.13),(.14,.17),(.14,.21),(.24,.27),(.24,.33),(0,.33)];BASE=[(0,0),(.05,0),(.05,.20),(.035,.24),(.02,.26),(0,.27)]
    CAND=tmpl([(.013,0),(.013,.09)],6);FLM=tmpl([(.0,0),(.011,.012),(.007,.032),(0,.05)],6);DROP=tmpl([(0,0),(.013,.018),(0,.046)],5);CUP=tmpl([(.0,-.012),(.022,-.006),(.026,0),(0,.002)],8)
    def candelabra(x,y,z,r=.22,n=6,h=.34,crystal=True,label='燭台'):
        with w.obj(label,0):
            w.lathe((x,y,z),[(0,0),(.05,0),(.05,.015),(.018,.04),(.014,h*.5),(.026,h*.55),(.012,h*.62),(.012,h),(.03,h+.02),(0,h+.05)],GO,10,.3,col=False)
            for i in range(n):a=i*math.tau/n+.3;c,s=math.cos(a),math.sin(a);Q.tube(curve([(x,y,z+h*.42),(x+r*.55*c,y+r*.55*s,z+h*.34),(x+r*c,y+r*s,z+h*.52)],3),.0075,GO,5)
        for i in range(n+1):
            a=i*math.tau/n+.3;q=(x+r*math.cos(a),y+r*math.sin(a),z+h*.53) if i<n else (x,y,z+h+.04);add('蠟燭',CUP,GO,*q);add('蠟燭',CAND,CA,*q);add('燭火',FLM,FL,q[0],q[1],q[2]+.092)
            if crystal and i<n:
                for j in range(3):b=j*2.09+a;add('水晶墜子',DROP,CR,q[0]+.026*math.cos(b),q[1]+.026*math.sin(b),q[2]-.055)
    def lustre(x,y,z,s=1.,pw=70,zt=None):
        """水晶吊燈：三層金圈、掛滿墜子、一圈蠟燭"""
        with w.obj('水晶吊燈',0):
            w.lathe((x,y,z-.10*s),[(0,-.16*s),(.035*s,-.13*s),(.05*s,-.08*s),(.02*s,-.02*s),(.04*s,.10*s),(.055*s,.20*s),(.02*s,.32*s),(.02*s,.60*s),(.05*s,.66*s),(.015*s,.74*s),(0,.76*s)],CR,10,.3,col=False)
            for r,h,t in((.42,.02,.012),(.27,.24,.010),(.16,.42,.009)):Q.tube([(x+r*s*math.cos(a),y+r*s*math.sin(a),z+h*s) for a in[i*math.tau/20 for i in range(21)]],t*s,GO,5)
            for i in range(10):a=i*math.tau/10;c,q=math.cos(a),math.sin(a);Q.tube(curve([(x,y,z+.5*s),(x+.20*s*c,y+.20*s*q,z+.44*s),(x+.30*s*c,y+.30*s*q,z+.18*s),(x+.42*s*c,y+.42*s*q,z+.02*s)],2),.006*s,GO,4)
            if zt:w.lathe((x,y,z+.6*s),[(.008,0),(.008,zt-z-.6*s)],GO,5,.4,col=False)
        for i in range(10):a=i*math.tau/10;p=(x+.42*s*math.cos(a),y+.42*s*math.sin(a),z+.03*s);add('蠟燭',CUP,GO,*p,0,s*1.2);add('蠟燭',CAND,CA,*p,0,s);add('燭火',FLM,FL,p[0],p[1],p[2]+.092*s,0,s*1.2)
        for r,h,n in((.42,-.01,28),(.35,-.05,20),(.27,.20,20),(.16,.38,12),(.22,-.10,14)):
            for i in range(n):a=(i+.5)*math.tau/n;add('水晶墜子',DROP,CR,x+r*s*math.cos(a),y+r*s*math.sin(a),z+(h-.07)*s,0,s*1.75)
        if pw:w.light('POINT',(x,y,z+.12),pw,(1.,.80,.55),.22)
    def goldfig(x,y,rot,seed,H=1.15):
        """金色持燭女神：圓鼓座、女神、頭上一盞燭台"""
        with w.obj('金色女神燭台',rot):k.lathe((x,y,0),[(0,0),(.27,0),(.28,.05),(.22,.10),(.21,.14),(.21,.46),(.24,.50),(.26,.55),(.24,.60),(0,.60)],GO,22,.5)
        i0=len(w.static);k.figure((x,y,.58),rot,H,GO,seed,True,3400,'金色女神燭台');h=w.static[-1];stonify(w,h,(.88,.66,.30),'gilt',.32,.5)
        for L in w.lay.values():
            if L.key.endswith(':gilt'):L.m[:]=1.
        k.dec(h,1300);a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);T=lambda u,v,z:(x+ca*u*H-sa*v*H,y+sa*u*H+ca*v*H,.58+z*H)
        with w.obj('金色女神燭台',rot):
            k.lathe((x,y,.58+.775*H),[(.095*H,0),(.085*H,.02*H),(.052*H,.045*H),(.046*H,.075*H),(.030*H,.085*H)],GO,14,.4,col=False)
            for s in(-1,1):Q.tube(curve([T(s*.095,0,.765),T(s*.185,-.02,.80),T(s*.215,-.03,.90),T(s*.13,-.02,.985),T(s*.045,0,1.035)],3),(.036*H,.020*H),GO,8)
        candelabra(x,y,.58+H*.99,.20,6,.36,True,'金色女神燭台')
    # ================= 鏡廳 =================
    flat((0,-.30,24.5,0),0,WM,2.2);flat((0,-3.2,24.5,-.29),-.06,LW,2.)['pk']=1;q4((0,-.30,-.09),(24.5,-.30,-.09),(24.5,-.30,0),(0,-.30,0),WM,(0,-1,0),2.2);[flat((X,1.9,X+.13,5.5),-.004,PM,1.1) for X in(-.13,24.5)];flat((0,7.4,24.5,7.5),0,WM,2.2)
    b0=HALLS[0]['b'];zc=5.35;pz=5.75;B=3.5;flat(b0,0,PQF,1.5);sp,wo=2.95,1.9
    def mir(o,xc):            # 鏡子：貼上從鏡中看回去的倒影（refl.py 算的）
        u=o.data.uv_layers[0].data
        for l in o.data.loops:p=o.data.vertices[l.vertex_index].co;u[l.index].uv=((xc+.95-p.x)/1.9,p.z/3.9)
    for j in range(7):
        x0=j*B
        # 南：拱窗
        A,c=Q.arch((x0,0),(1,0),(0,1),B,wo,sp,zc,WM,2.2);Q.reveal(A,c,(0,1),.30,WM);Q.molding(A,c,(0,1),PM,sc=.8);xc=x0+B/2
        with w.obj('拱窗',180):
            for u in(-wo/2+.04,0,wo/2-.04):w.box((xc+u,-.16,1.5 if u else 1.95),(.08 if u else .10,.09,3.0 if u else 3.86),IV,.8,bev=.01)
            for u in(-wo/4,wo/4):w.box((xc+u,-.17,1.85),(.035,.04,3.6),IV,.8,bev=0,col=False)
            for z in(.05,.75,1.45,2.15,2.92):w.box((xc,-.16,z),(wo,.07 if z in(.05,2.92) else .04,.10 if z in(.05,2.92) else .035),IV,.8,bev=0)
            Q.tube([(p.x,-.16,p.z) for p in [c+(p-c)*.965 for p in A[1:-1]]],.045,IV,5)
            for a in(.52,1.05,2.09,2.62):k.beam((xc+.12*math.cos(a),-.17,sp+.12*math.sin(a)),(xc+.93*math.cos(a),-.17,sp+.93*math.sin(a)),.035,IV,col=False)
            w.box((xc-.10,-.09,1.35),(.03,.05,.16),GO,.4,bev=.008,col=False);w.box((xc,-.12,.45),(wo,.03,.9),IV,.8,bev=.01) if 0 else None
        # 北：拱形大鏡（有門的那格是拱門）
        dr=next((d for d in DOORS if d[0]==0 and x0<d[2]<x0+B),None);A,c=Q.arch((x0+B,7.4),(-1,0),(0,-1),B,wo,sp,zc,WM,2.2);Q.molding(A,c,(0,-1),PM,sc=.8)
        with w.obj('大鏡子',0):
            A2=[p+V((0,.05,0)) for p in A];Q.reveal(A,c,(0,-1),.05,GO)
            if dr:
                z_=dr[6]+.02;o=[p for p in A2 if p.z>z_];xL,xR=xc+wo/2,xc-wo/2;pp=[V((xL,7.45,z_))]+o+[V((xR,7.45,z_))];mir(Q.archfill(pp,0,(0,-1),MI,1.,emit=.55),xc);
                for s in(-1,1):w.box((xc+s*(.80+.075),7.44,z_/2),(.15,.10,z_),PM,.8,bev=.01)
                w.box((xc,7.42,z_+.02),(wo,.10,.12),GO,.5,bev=.02)
            else:
                mir(Q.archfill(A2,0,(0,-1),MI,1.,emit=.55),xc)
            zb=dr[6]+.1 if dr else .0
            for u in range(1,4):
                h=sp+math.sqrt(max(0,.95**2-(-.95+wo*u/4)**2));w.box((xc-.95+wo*u/4,7.435,(zb+h)/2),(.022,.02,h-zb),GO,.4,bev=0,col=False)
            for z in [q for q in(.74,1.48,2.22,2.95,3.5) if q>zb+.1]:hw_=.95 if z<=sp else math.sqrt(.95**2-(z-sp)**2);w.box((xc,7.435,z),(hw_*2,.02,.022),GO,.4,bev=0,col=False)
            for u in range(5):
                for z in(.74,1.48,2.22,2.95):
                    if z>zb+.1:w.lathe((0,0,0),[(.034,0),(.03,.006),(0,.012)],GO,8,.3,col=False).data.transform(Matrix.Translation((xc-.95+wo*u/4,7.43,z))@Matrix.Rotation(math.radians(90),4,'X'))
            if dr and not Q.on(dr[1]):
                w.box((xc,7.43,1.3),(1.6,.06,2.6),BO,.8,bev=.01);
        # 拱心石、金獅皮花飾
        for y,sg in((.06,1),(7.34,-1)):
            with w.obj('鍍金拱心飾',180 if sg>0 else 0):w.box((xc,y,sp+.95+.12),(.26,.14,.40),GO,.5,bev=.03,col=False);w.lathe((xc,y+.07*sg,sp+1.02),[(0,0),(.09,.03),(.12,.12),(.08,.21),(0,.24)],ORN,12,.3,col=False)
    # 壁柱
    for j in range(8):
        for y,sg in((0,1),(7.4,-1)):
            for s in ((-1,1) if 0<j<7 else ((1,) if j==0 else (-1,))):
                x=j*B+s*.42 if 0<j<7 else j*B+s*.36
                with w.obj('大理石壁柱',180 if sg>0 else 0):
                    w.box((x,y+sg*.05,.36),(.50,.17,.72),PM,.9,bev=.012);w.box((x,y+sg*.05,.77),(.54,.21,.12),GO,.5,bev=.03);w.box((x,y+sg*.045,2.62),(.40,.11,3.62),PM,1.1,bev=.01);w.box((x,y+sg*.06,4.62),(.46,.16,.40),ORN,.42,bev=.04,col=False);w.box((x,y+sg*.06,4.85),(.54,.20,.07),GO,.5,bev=.01,col=False)
                    for u in(-.16,.16):w.lathe((x+u,y+sg*.13,4.68),[(0,0),(.05,.02),(.065,.07),(.05,.12),(0,.14)],GO,8,.3,col=False)
            if 0<j<7:
                with w.obj('戰利品金飾',180 if sg>0 else 0):
                    x=j*B
                    for z,r in((3.9,.11),(3.5,.14),(3.05,.12),(2.6,.09)):w.lathe((0,0,0),[(r,0),(r*.85,.03),(r*.5,.045),(0,.05)],ORN,12,.4,col=False).data.transform(Matrix.Translation((x,y+sg*.004,z))@Matrix.Rotation(math.radians(-90*sg),4,'X'))
                    Q.tube([(x,y+sg*.03,4.1),(x,y+sg*.03,2.4)],.016,GO,6)
    for a,b,n in(((0,0),(24.5,0),1),((24.5,7.4),(0,7.4),-1)):
        k.run(a,b,4.90,[(0,0),(.10,0),(.10,.10),(.13,.14),(.13,.18),(0,.18)],GO,.6);k.run(a,b,5.07,[(0,0),(.09,.0),(.09,.28),(0,.28)],ORN,1.,1);k.run(a,b,zc,[(0,0),(.12,.0),(.16,.06),(.30,.14),(.32,.24),(.42,.30),(.42,.38),(0,.40)],GO,.7);k.wall(a,b,zc,pz,GO,1.)
    # 兩端：大拱、金獅、鏡
    for x,n,a,b in((0,(1,0),(0,7.4),(0,0)),(24.5,(-1,0),(24.5,0),(24.5,7.4))):
        d=(V3(b)-V3(a)).normalized();A,c=Q.arch(a,d,n,7.4,3.2,2.9,pz,WM,2.2);Q.molding(A,c,n,PM,((0,0),(0,.08),(.20,.10),(.26,.05),(.26,0)),.9);Q.archfill([p-V((*n,0))*.10 for p in A],0,n,PM,1.1);Q.reveal(A,c,n,.10,WM);Q.k.run(a,b,4.95,[(0,0),(.09,.0),(.09,.28),(0,.28)],ORN,1.,1);k.run(a,b,zc-.1,CORN,GO,.7);o=k.lun('x',x+n[0]*.004,3.7,3.7,pz,1.75,VT,(n[0],0,0),4.);o.data.uv_layers[0].data.foreach_set('uv',(np.array([l.uv[:] for l in o.data.uv_layers[0].data])*np.array([.35,.35])+np.array([.10,-.25])).astype(np.float32).ravel())
        rot=90 if x==0 else -90
        for s in(-1,1):
            with w.obj('大理石壁柱',rot):yy=3.7+s*2.35;w.box((x+n[0]*.05,yy,.36),(.17,.55,.72),PM,.9,bev=.012);w.box((x+n[0]*.05,yy,.77),(.21,.60,.12),GO,.5,bev=.03);w.box((x+n[0]*.045,yy,2.62),(.11,.44,3.62),PM,1.1,bev=.01);w.box((x+n[0]*.06,yy,4.62),(.16,.50,.40),ORN,.42,bev=.04,col=False)
    for i in range(7):k.vault('x',i*B,(i+1)*B,3.7,3.7,pz,1.75,VT,18,1.,uv=((i%2)*.5,.0,(i%2)*.5+.5,1.),lw=.6)
    for i in range(8):k.vault('x',max(0,i*B-.13),min(24.5,i*B+.13),3.7,3.7,pz,1.75,ORN,18,.6,off=.05,lw=.5)
    # 西端：王座台；東端：半身像
    with w.obj('王座台',90):
        w.box((.95,3.7,.05),(1.9,3.0,.10),RV,.8,bev=.01);w.box((.75,3.7,.15),(1.3,2.2,.10),RV,.8,bev=.01)
    with w.obj('銀王座',90):
        x,y,z=.72,3.7,.2;S_=w.layer('silver',False,(.80,.82,.85),r=.25,m=1.);w.box((x,y,z+.42),(.72,.86,.10),S_,.5,bev=.03);w.box((x+.02,y,z+.50),(.62,.74,.10),RV,.7,bev=.04)
        for sx in(-1,1):
            for sy in(-1,1):w.lathe((x+sx*.30,y+sy*.37,z),[(0,0),(.06,.0),(.065,.05),(.03,.10),(.04,.20),(.06,.32),(.04,.38),(0,.40)],S_,12,.4)
        for s in(-1,1):Q.tube(curve([(x+.34,y+s*.40,z+.46),(x+.36,y+s*.42,z+.72),(x+.10,y+s*.42,z+.78),(x-.26,y+s*.40,z+.92)],3),.035,S_,8);Q.tube(curve([(x-.30,y+s*.40,z+.45),(x-.33,y+s*.42,z+1.2),(x-.34,y+s*.28,z+1.55),(x-.34,y,z+1.72)],3),.04,S_,8)
        w.box((x-.31,y,z+1.02),(.08,.66,.92),RV,.7,bev=.03);w.lathe((x-.34,y,z+1.66),[(0,0),(.07,.03),(.11,.11),(.06,.20),(.08,.24),(0,.32)],GO,14,.4)
    # 立像、水晶吊燈、桌、瓶、凳
    for i,(x,y,r) in enumerate(((3.5,.62,180),(7.0,.62,180),(14.0,.62,180),(17.5,.62,180),(3.5,6.78,0),(10.5,6.78,0),(17.5,6.78,0),(21.0,6.78,0))):goldfig(x,y,r,i)
    for i in range(6):lustre(2.9+i*3.74,3.7,3.45,1.5,95,pz+1.7)
    for x in(8.75,12.25,19.25):
        P('ClassicConsole_01',x,7.02,0);URN(k,(x,7.05,.86),PO,.55)if 0 else None
    for x in(10.5,21.0):
        with w.obj('斑岩大瓶',0):URN(k,(x,.55,K.plinth(x,.55,.5,.5,.55,WM)),PO,.95)
    for y,r in((1.2,-90),(6.2,-90)):
        with w.obj('斑岩大瓶',0):URN(k,(23.9,y,K.plinth(23.9,y,.5,.5,.7,PM)),PO,1.05)
    with w.obj('半身像',-90):o=P('marble_bust_01',23.95,3.7,-90,z=K.plinth(23.95,3.7,.62,.62,.95,PM),s=1.7,tri=3200)
    q=w.quad((-6,-2.2,-1.2),(37,0,0),(0,0,8.5),SKY,emit=1.7,col=False,uv=[(0,.10),(2.,.10),(2.,.75),(0,.75)]);Q.skies.append(q)
    with w.obj('陽台欄杆',180):
        for i in range(60):w.lathe((.2+i*.41,-.75,0),[(0,0),(.05,0),(.05,.05),(.03,.09),(.065,.24),(.03,.42),(.05,.48),(0,.5)],LI,7,.5,col=False)
        w.box((12.2,-.75,.54),(24.6,.2,.08),LI,1.,col=False)
    # ================= 國王寢宮 =================
    b1=HALLS[1]['b'];z1=5.0;x0,y0,x1,y1=b1;flat(b1,0,PQF,1.5)
    for (a,b,ho),n in zip(Q.sides(1),((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))):
        k.wall(a,b,0,.95,BO,.95,ho);k.wall(a,b,.95,3.9,DM if n[1]==-1 or n[0]==1 else BO,1.2 if n[1]==-1 or n[0]==1 else 2.95,ho);k.wall(a,b,3.9,z1,IV,2.,());k.run(a,b,.92,[(0,0),(.03,.01),(.045,.04),(.03,.08),(0,.09)],GO,.5,0,ho);k.run(a,b,0,BASE,GO,.6,0,ho);k.run(a,b,3.72,[(0,0),(.05,0),(.05,.22),(0,.22)],ORN,1.,1);k.run(a,b,3.95,CORN,GO,.7);k.run(a,b,4.62,[(0,0),(.05,0),(.05,.22),(0,.22)],ORN,1.,1)
        d=(V3(b)-V3(a));ln=d.length;d/=ln;rot=math.degrees(math.atan2(n[1],n[0]))+90;m=round(ln/1.5)
        for i in range(m+1):
            u=min(max(i*ln/m,.13),ln-.13)
            if any(h[0]-.12<u<h[1]+.12 for h in ho) or ((n[1]==-1 or n[0]==1) and 0<i<m) :continue
            p=V3(a)+d*u+V(n)*.03
            with w.obj('鍍金壁柱',rot):w.box(p+Z3*2.35,(.24,.07,2.7) if n[1] else (.07,.24,2.7),GO,.6,bev=.015,col=False);w.box(p+Z3*3.6,(.30,.11,.26) if n[1] else (.11,.30,.26),ORN,.4,bev=.03,col=False);w.box(p+Z3*1.05,(.28,.10,.12) if n[1] else (.10,.28,.12),GO,.5,bev=.02,col=False)
    # 天花板：弧邊＋金框
    i_=.55;zt=5.45;c=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];e=[(x0+i_,y0+i_),(x1-i_,y0+i_),(x1-i_,y1-i_),(x0+i_,y1-i_)]
    for i in range(4):
        j=(i+1)%4;R_=[]
        for t in range(6):a=t/5*math.pi/2;f=1-math.cos(a);h=math.sin(a);R_.append([V((c[q][0]+(e[q][0]-c[q][0])*f,c[q][1]+(e[q][1]-c[q][1])*f,z1+(zt-z1)*h)) for q in(i,j)])
        k.grid(R_,[[(0,t*.16),(5,t*.16)] for t in range(6)],COG,lambda q:V((4.5-q.x,12.2-q.y,-3)),True)
    ceil((e[0][0],e[0][1],e[2][0],e[2][1]),zt,IV,2.)
    for i in range(4):A_,B_=e[(i+1)%4],e[i];d=(V3(B_)-V3(A_)).normalized();k.sweep([V3(A_,zt),V3(B_,zt)],Z3.cross(d)*-1 if 0 else V((4.5-(A_[0]+B_[0])/2,12.2-(A_[1]+B_[1])/2,0)).normalized(),-Z3,[(-.02,0),(-.02,.05),(.12,.08),(.20,.04),(.20,0)],GO,.6,col=False)
    with w.obj('天頂畫',0):
        o=ceil((2.6,10.2,6.4,14.2),zt-.02,VT,1.,.8);o.data.uv_layers[0].data.foreach_set('uv',np.array([(.085,.31),(.415,.31),(.415,.69),(.085,.69)],np.float32).ravel())
        cc=[V((2.6,10.2,zt)),V((6.4,10.2,zt)),V((6.4,14.2,zt)),V((2.6,14.2,zt))]
        for i in range(4):a,b=cc[i],cc[(i+1)%4];k.sweep([a,b],((a+b)/2-V((4.5,12.2,zt))).normalized(),-Z3,[(-.02,0),(-.02,.06),(.08,.10),(.20,.05),(.22,0)],ORN,1.,1,col=False)
    # 大床
    bx,by=4.5,15.15
    with w.obj('國王大床',0):
        w.box((bx,15.15,.10),(2.5,2.45,.20),RV,.8,bev=.02);w.box((bx,by,.45),(1.95,2.2,.5),DM,.9,bev=.06);w.box((bx,by-.05,.76),(2.0,2.15,.20),DM,.9,bev=.09);Q.tube([(bx-.80,by+.78,.98),(bx+.80,by+.78,.98)],.14,DM,12,sc=.9);w.box((bx,16.32,1.55),(2.1,.12,1.6),DM,.9,bev=.03);w.box((bx,16.27,2.38),(2.2,.16,.12),GO,.5,bev=.03)
        for sx in(-1,1):Q.tube([(bx+sx*1.12,14.02,.2),(bx+sx*1.12,14.02,3.2)],.035,GO,8,col=True)
        w.box((bx,15.15,3.30),(2.5,2.5,.20),DM,.9,bev=.02);w.box((bx,15.15,3.43),(2.62,2.56,.08),GO,.5,bev=.03)
        for a,b in(((bx-1.26,13.90),(bx+1.26,13.90)),((bx+1.26,13.90),(bx+1.26,16.38)),((bx-1.26,16.38),(bx-1.26,13.90))):Q.drape(a,b,2.93,3.30,DM,8,.02,.9);A_,B_=V3(a),V3(b);nn=(B_-A_).cross(Z3).normalized();q4(A_+nn*.03+Z3*2.86,B_+nn*.03+Z3*2.86,B_+nn*.03+Z3*2.96,A_+nn*.03+Z3*2.96,ORN,nn,uv=[[(0,.2),(5,.2)],[(0,.8),(5,.8)]],col=False)
    with w.obj('床幔',0):
        for s in(-1,1):Q.drape((bx+s*1.2,13.98),(bx+s*.72,13.96),.2,3.2,DM,4,.05,.9,1,col=True);Q.drape((bx+s*1.22,14.0),(bx+s*1.22,14.6),.2,3.2,DM,5,.045,.9,1,col=True);Q.drape((bx+s*1.22,15.8),(bx+s*1.22,16.35),.2,3.2,DM,5,.045,.9,1,col=True)
        Q.drape((bx-1.2,16.34),(bx+1.2,16.34),.9,3.2,DM,14,.03,.9)
    r=np.random.default_rng(4)
    for sx in(-1,1):
        for y in(13.98,16.15):
            with w.obj('羽飾',0):
                x=bx+sx*1.14;w.lathe((x,y,3.47),[(0,0),(.09,0),(.10,.04),(.05,.08),(.07,.16),(.03,.18),(0,.18)],GO,12,.3,col=False)
                for i in range(12):a=i*math.tau/12;l=.16+.05*(i%2);Q.tube(curve([(x,y,3.62),(x+l*.35*math.cos(a),y+l*.35*math.sin(a),3.62+.22),(x+l*math.cos(a),y+l*math.sin(a),3.62+.24-.06*(i%3))],2),(.030,.045),AI,6)
    # 金欄杆
    BAL=tmpl([(0,0),(.045,0),(.045,.04),(.026,.07),(.024,.10),(.052,.20),(.050,.26),(.022,.36),(.022,.42),(.045,.46),(0,.48)],10)
    for a,b in((.1,3.6),(5.4,8.9)):
        with w.obj('金色欄杆',0):w.box(((a+b)/2,12.9,.05),(b-a,.22,.10),GO,.6,bev=.02);w.box(((a+b)/2,12.9,.63),(b-a,.24,.09),GO,.6,bev=.03);[w.box((u,12.9,.33),(.18,.18,.56),ORN,.4,bev=.02) for u in(a+.1,b-.1)]
        for i in range(int((b-a-.4)/.155)+1):add('金色欄杆柱',BAL,GO,a+.24+i*.155,12.9,.10)
    # 壁爐、鏡、鐘、畫、椅
    def mantel(x,y,ax,sg,wd=1.7):
        f=lambda u,v:(x+u,y+sg*v) if ax=='x' else (x+sg*v,y+u);s=lambda a,b,c:(a,b,c) if ax=='x' else (b,a,c);rot={('x',-1):0,('x',1):180,('y',1):90,('y',-1):-90}[(ax,sg)]
        with w.obj('大理石壁爐',rot):
            for u in(-wd/2+.14,wd/2-.14):w.box((*f(u,.17),.48),s(.28,.34,.96),PM,.8,bev=.02);w.box((*f(u,.35),.60),s(.16,.05,.5),ORN,.4,bev=.02)
            w.box((*f(0,.17),.86),s(wd-.4,.32,.24),PM,.8,bev=.02);w.box((*f(0,.20),1.02),s(wd+.14,.46,.08),PM,.8,bev=.02);w.box((*f(0,.02),.38),s(wd-.5,.03,.76),DG if 0 else K.DK,.6,bev=0);w.box((*f(0,.34),.86),s(.4,.05,.18),ORN,.4,bev=.03)
            for i in range(3):a,b=f(-.3,.10+.06*i),f(.3,.16+.05*i);Q.tube([(*a,.10+.07*i),(*b,.12+.06*i)],.05,BKK,8)
            w.box((*f(0,.20),.04),s(wd-.5,.3,.05),K.DK,.6)
        return rot
    mantel(8.98,13.9 if 0 else 11.8,'y',-1);P('mantel_clock_01',8.80,11.8,-90,z=1.06);candelabra(8.80,11.15,1.06,.16,5,.30);candelabra(8.80,12.45,1.06,.16,5,.30)
    with w.obj('金框鏡',-90):
        q4((8.955,11.15,1.25),(8.955,12.45,1.25),(8.955,12.45,3.3),(8.955,11.15,3.3),MI,(-1,0,0),1.);k.frame((8.985,11.8,2.28),(-1,0,0),2.05,'__',1.3,'金框鏡',.15,ORN)
    with w.obj('壁畫鏡框',90):pass
    k.frame((.0,14.6,2.3),(1,0,0),1.5,'louis',label='國王畫像');k.frame((.0,12.0,2.4),(1,0,0),1.3,'general',label='將軍畫像');k.frame((7.6,16.4,2.3),(0,-1,0),1.25,'memling',label='肖像畫');k.frame((1.45,16.4,2.3),(0,-1,0),1.25,'rembrandt',label='肖像畫')
    with w.obj('落地窗',90):
        for u in(-.62,0,.62):w.box((.05,10.2+u,2.0),(.10,.08,3.4),IV,.8,bev=.01)
        for z in(.32,1.0,1.7,2.4,3.1,3.68):w.box((.05,10.2,z),(.08,1.3,.05),IV,.8,bev=0)
        o=q4((.012,9.58,.3),(.012,10.82,.3),(.012,10.82,3.7),(.012,9.58,3.7),SKY,(1,0,0),uv=[[(.3,.12),(.7,.12)],[(.3,.6),(.7,.6)]],emit=2.6)
    for s in(-1,1):
        with w.obj('織錦窗簾',90):Q.drape((.14,10.2+s*.98),(.14,10.2+s*.55),.03,3.75,DM,5,.05,.9,1,col=True)
    with w.obj('窗簾盒',90):w.box((.12,10.2,3.80),(.24,2.2,.26),GO,.5,bev=.04)
    w.light('AREA',(.35,10.2,2.0),120,(.92,.96,1.),1.3,(0,90,0),3.2) if 0 else w.light('AREA',(.30,10.2,2.0),120,(.92,.96,1.),3.2,(0,-90,0),1.2)
    P('ClassicConsole_01',2.8,8.35,180);P('brass_candleholders',2.8,8.35,180,z=.80) if 0 else None;P('GothicCommode_01',7.7,8.40,180);P('ArmChair_01',1.0,13.6,60);P('ArmChair_01',7.9,13.7,-60);P('ArmChair_01',8.2,14.9,-90);P('ClassicNightstand_01',2.7,16.05,0);P('ClassicNightstand_01',6.3,16.05,0);candelabra(2.7,16.05,.66,.14,4,.26);candelabra(6.3,16.05,.66,.14,4,.26)
    lustre(2.4,11.2,3.2,1.15,75,5.4);lustre(6.8,11.2,3.2,1.15,75,5.4);w.light('POINT',(4.5,14.4,2.6),28,(1.,.8,.6),.3);w.light('AREA',(4.5,12.0,4.9),75,(1.,.88,.72),4.,(0,0,0),4.)
    with w.obj('織花地毯',0):o=q4((2.2,8.8,.006),(6.8,8.8,.006),(6.8,12.4,.006),(2.2,12.4,.006),SV,(0,0,1),uv=[[(0,0),(1,0)],[(0,1),(1,1)]],col=False)
    # ================= 大理石廳 =================
    b2=HALLS[2]['b'];x0,y0,x1,y1=b2;z2=5.2;flat(b2,0,CK,2.4)
    for (a,b,ho),n in zip(Q.sides(2),((0,1,0),(-1,0,0),(0,-1,0),(1,0,0))):
        k.wall(a,b,0,.9,KM,1.6,ho);k.wall(a,b,.9,4.2,WM,2.2,ho);k.wall(a,b,4.2,z2,GO,1.,());k.run(a,b,0,[(0,0),(.06,0),(.06,.18),(.03,.22),(0,.23)],PM,.8,0,ho);k.run(a,b,.86,[(0,0),(.05,.01),(.05,.08),(0,.10)],PM,.8,0,ho);k.run(a,b,4.05,[(0,0),(.06,0),(.06,.25),(0,.26)],ORN,1.,1);k.run(a,b,4.3,CORN,GO,.7);k.run(a,b,4.72,[(0,0),(.06,0),(.06,.40),(0,.40)],ORN,1.,1)
        d=(V3(b)-V3(a));ln=d.length;d/=ln;m=round(ln/1.95);rot=math.degrees(math.atan2(n[1],n[0]))+90
        for i in range(m):
            u=(i+.5)*ln/m
            if any(h[0]-.55<u<h[1]+.55 for h in ho) or (n[1]==-1 and i in(1,2)):continue
            c_=V3(a)+d*u+V(n)*.02;s=lambda p,q,t:(p,t,q) if n[1] else (t,p,q)
            with w.obj('大理石鑲板',rot):w.box(c_+Z3*2.5,s(1.18,2.5,.05),(PM,K.SM)[i%2],1.2,bev=.01,col=False);w.box(c_+Z3*2.5+V(n)*.02,s(.96,2.28,.05),GM,1.4,bev=.01,col=False)
        for i in range(m+1):
            u=min(max(i*ln/m,.2),ln-.2)
            if any(h[0]-.25<u<h[1]+.25 for h in ho) or (n[1]==-1 and i==2):continue
            c_=V3(a)+d*u+V(n)*.05
            with w.obj('大理石壁柱',rot):w.box(c_+Z3*.45,s(.40,.90,.16),KM,1.,bev=.01);w.box(c_+Z3*2.4,s(.32,3.0,.11),PM,1.1,bev=.01);w.box(c_+Z3*3.88,s(.40,.34,.16),ORN,.4,bev=.03,col=False)
    ceil(b2,z2,COG,2.6)
    with w.obj('天頂畫',0):
        o=ceil((11.4,10.0,15.6,14.4),z2-.02,VT,1.,.8);o.data.uv_layers[0].data.foreach_set('uv',np.array([(.585,.31),(.915,.31),(.915,.69),(.585,.69)],np.float32).ravel());cc=[V((11.4,10.,z2)),V((15.6,10.,z2)),V((15.6,14.4,z2)),V((11.4,14.4,z2))]
        for i in range(4):a,b=cc[i],cc[(i+1)%4];k.sweep([a,b],((a+b)/2-V((13.5,12.2,z2))).normalized(),-Z3,[(-.02,0),(-.02,.08),(.10,.14),(.26,.07),(.28,0)],ORN,1.,1,col=False)
    # 大壁龕＋白色女神
    A,c=Q.arch((14.4,16.4),(-1,0),(0,-1),1.8,1.5,2.7,4.05,WM,2.2) if 0 else (None,None)
    nx=13.5
    with w.obj('壁龕',0):
        AA=[V((nx+.85*math.cos(math.pi*i/14),16.37,2.65+.85*math.sin(math.pi*i/14))) for i in range(15)];AA=[V((nx+.85,16.37,.0))]+AA+[V((nx-.85,16.37,.0))];cn=V((nx,16.37,2.65));Q.archfill(AA,0,(0,-1),K.SM if 0 else GO,1.2);Q.molding(AA,cn,(0,-1),PM,((0,0),(0,.16),(.18,.18),(.26,.08),(.26,0)),.9,col=True)
    k.figure((nx,15.75,K.plinth(nx,15.75,.95,.8,.85,PM)),0,2.05,WM,5,True,5200,'大理石女神像')
    for x,y,r in((10.05,13.4,90),(10.05,15.6,90),(16.95,9.2,-90),(16.95,11.9,-90),(10.05,11.9,90)):
        with w.obj('半身像',r):P('marble_bust_01',x,y,r,z=K.plinth(x,y,.46,.46,1.05,(KM,PM)[int(y)%2]),s=1.15,tri=2200)
    for x,y in((11.3,15.7),(15.7,15.7)):candelabra(x,y,1.35,.26,8,.42,True,'大燭台');
    for x,y in((11.3,15.7),(15.7,15.7)):
        with w.obj('大燭台',0):k.lathe((x,y,0),[(0,0),(.24,0),(.25,.05),(.10,.12),(.06,.22),(.10,.40),(.12,.55),(.05,.70),(.045,1.0),(.08,1.12),(.12,1.22),(.16,1.32),(.17,1.36),(0,1.36)],GO,18,.4)
    # 中央：大羽管鍵琴、圓桌
    with w.obj('大鍵琴',0):
        ox,oy,h=12.1,11.6,.78;pf=[(0,0),(1.0,0),(1.0,.55),(.86,.95),(.66,1.30),(.50,1.75),(.34,2.0),(0,2.0)];n_=len(pf);T=[V((ox+a,oy+b,h+.22)) for a,b in pf];Bt=[V((ox+a,oy+b,h)) for a,b in pf]
        w.mesh(T,[tuple(range(n_))],[(a/1.2,b/1.2) for a,b in pf],WD);w.mesh(Bt,[tuple(range(n_))[::-1]],[(a/1.2,b/1.2) for a,b in pf][::-1],WD);cu=0
        for i in range(n_):a,b=Bt[i],Bt[(i+1)%n_];l_=(b-a).length;nn=(b-a).cross(Z3).normalized();q4(a,b,b+Z3*.22,a+Z3*.22,DM,nn,uv=[[(cu,.1),(cu+l_,.1)],[(cu,.32),(cu+l_,.32)]]);k.beam(a+nn*.005,b+nn*.005,.03,GO);k.beam(a+Z3*.22,b+Z3*.22,.03,GO);cu+=l_
        w.box((ox+.5,oy-.10,h+.05),(1.0,.24,.10),WD,.6,bev=.01)
        for i in range(22):w.box((ox+.05+i*.0428,oy-.12,h+.108),(.039,.17,.016),IV if i%1==0 else IV,.5,bev=0,col=False);i%7 not in(2,6) and w.box((ox+.071+i*.0428,oy-.08,h+.122),(.020,.10,.018),K.DK,.5,bev=0,col=False)
        L_=[V((ox-.02,oy+a,h+.22+b)) for a,b in((.02,.02),(1.98,.02),(1.98,1.0),(.02,1.0))];tl=[V((p.x-.42*(p.z-h-.22),p.y,p.z)) for p in L_];u_=[[(.1,.31),(.4,.31)],[(.1,.69),(.4,.69)]];q4(*tl,VT,(1,0,.4),uv=u_);q4(*[p-V((.03,0,.012)) for p in tl],WD,(-1,0,-.4),1.)
        for a,b in((.08,.10),(.92,.10),(.80,.95),(.10,1.88),(.36,1.80)):w.lathe((ox+a,oy+b,0),[(0,0),(.035,0),(.045,.05),(.025,.12),(.04,.3),(.055,.55),(.03,.66),(.05,h),(0,h)],GO,10,.4)
    P('Ottoman_01',12.6,11.0,0) if 0 else None
    with w.obj('圓桌',0):w.lathe((15.3,12.3,0),[(0,0),(.34,0),(.35,.05),(.14,.12),(.08,.24),(.12,.45),(.08,.62),(.18,.70),(.18,.72)],GO,20,.5);w.lathe((15.3,12.3,.72),[(0,0),(.60,0),(.62,.02),(.62,.05),(.58,.06),(0,.06)],PM,30,1.)
    P('ship_pinnace',15.3,12.3,25,z=.78,s=1.) if 0 else P('dutch_ship_medium',15.3,12.3,25,z=.78,tri=5200,s=1.0/max(w.asset('dutch_ship_medium',None,5200)[1]))
    P('vintage_grandfather_clock_01',16.9,8.55-.2+.1,-90) if 0 else None
    for x in(11.0,12.6):P('GothicCabinet_01',x,8.35,180) if x<12 else None
    k.frame((13.55,8.0,2.45),(0,1,0),1.15,'aurora',label='諸神之畫') if 0 else None
    lustre(13.5,12.2,3.3,1.5,170,5.2);w.light('AREA',(13.5,12.2,4.9),170,(1.,.88,.72),4.,(0,0,0),4.)
    # ================= 橘園花園 =================
    b3=HALLS[3]['b'];x0,y0,x1,y1=b3;flat(b3,0,GV,2.4);flat((x0,y0-.24,x1,y0),-.004,LI,2.);flat((x0-.24,y0,x0,y1),-.004,LI,2.)   # 拱龕凹進去的地方也要有地板
    # 南面與西面：石砌宮殿立面
    S3=Q.sides(3);hf=4.6
    for (a,b,ho),n,m in((S3[0],(0,1,0),4),(S3[3],(1,0,0),3)):
        d=(V3(b)-V3(a));ln=d.length;d/=ln;us=[0,3.4,6.1,8.05,10.] if n[1] else [0,2.9,5.65,8.4];rot=math.degrees(math.atan2(n[1],n[0]))+90
        for i in range(m):
            Bb=us[i+1]-us[i];o=V3(a)+d*us[i];h=next((h for h in ho if h[0]>=us[i]-.01 and h[1]<=us[i+1]+.01),None)
            if h:k.wall(o[:2],(o+d*Bb)[:2],0,hf,LI,2.6,[(h[0]-us[i],h[1]-us[i],h[2])]) 
            if h:continue
            A,c=Q.arch(o,d,n,Bb,1.5,2.3,hf,LI,2.6);Q.reveal(A,c,n,.22,LI);Q.molding(A,c,n,LI,((0,0),(0,.05),(.16,.05),(.16,0)),1.)
            with w.obj('拱窗',rot):
                Q.archfill([p-V(n)*.22 for p in A],0,n,w.layer('pane',False,*(lambda g:(g[0],g[1]))(gen('pane',p3.pane)),r=.12),1.,uv=1)
            with w.obj('面具拱心石',rot):w.box(c+Z3*.92+V(n)*.05,(.30,.16,.42) if n[1] else (.16,.30,.42),LI,.8,bev=.03,col=False)
        k.run(a,b,0,[(0,0),(.09,0),(.09,.30),(.04,.36),(0,.37)],LI,1.2,0,ho,col=True);k.run(a,b,3.75,[(0,0),(.10,.02),(.10,.08),(.05,.10),(.05,.34),(.18,.42),(.24,.52),(0,.56)],LI,1.2);
        for i in range(m+1):
            p=V3(a)+d*min(max(us[i],.16),ln-.16)+V(n)*.05
            with w.obj('石壁柱',rot):w.box(p+Z3*1.95,(.34,.12,3.6) if n[1] else (.12,.34,3.6),LI,1.4,bev=.01)
        q=int(ln/.30)
        for i in range(q):p=V3(a)+d*(.15+i*.30)+V(n)*.02;add('石欄杆柱',tmpl_b,LI,p.x,p.y,hf-.27)if 0 else None
        with w.obj('屋頂石瓶',rot):
            for i in range(m):p=V3(a)+d*(us[i]+us[i+1])/2+V(n)*.12;URN(k,(p.x,p.y,hf),LI,.9)
        k.run(a,b,hf-.02,[(-.02,0),(.22,0),(.22,.06),(-.02,.06)],LI,1.)
    # 北、東：低樹籬，外面是天空
    for pts in([(18.5,16.05),(27.6,16.05)],[(27.65,8.4),(27.65,16.05)]):Q.hedge(pts,.5,1.25,BX,DG,5,'修剪樹籬',85,.13)
    for i,(x,y) in enumerate(((18.45,15.95),(23.0,15.95),(27.55,15.95),(27.55,12.0),(27.55,8.6))):
        with w.obj('石瓶柱',0):w.box((x,y,.65),(.42,.42,1.3),LI,1.,bev=.02);w.box((x,y,1.32),(.54,.54,.10),LI,1.,bev=.02);URN(k,(x,y,1.37),WM,.62)
    # 刺繡花壇
    def par(cx,cy,sx,sy):
        with w.obj('草地花壇',0):
            for s in(1,):w.box((cx,cy,.035),(sx,sy,.07),LW,1.6,bev=.0)
            for a,b in(((cx-sx/2,cy-sy/2),(cx+sx/2,cy-sy/2)),((cx+sx/2,cy-sy/2),(cx+sx/2,cy+sy/2)),((cx+sx/2,cy+sy/2),(cx-sx/2,cy+sy/2)),((cx-sx/2,cy+sy/2),(cx-sx/2,cy-sy/2))):A_,B_=V3(a),V3(b);w.box((A_+B_)/2+Z3*.05,(abs(b[0]-a[0])+.12,.12,.10) if a[1]==b[1] else (.12,abs(b[1]-a[1])-.121,.10),LI,.9,bev=.015)
        for s in(-1,1):
            for t in(-1,1):
                S_=[(cx+s*sx*.40,cy+t*sy*.38),(cx+s*sx*.16,cy+t*sy*.40),(cx+s*sx*.07,cy+t*sy*.22),(cx+s*sx*.22,cy+t*sy*.12),(cx+s*sx*.33,cy+t*sy*.20)];Q.hedge([tuple(p[:2]) for p in curve([(*p,0) for p in S_],2)],.13,.26,BX,DG,int(cx*9+s*3+t),'矮樹籬花紋',230,.050)
    PX,PY=22.9,12.35
    for cx,cy in((20.35,11.15),(25.5,11.15),(20.35,14.2),(25.5,14.2)):par(cx,cy,2.9,2.0)
    # 圓水池＋噴泉
    with w.obj('圓水池',0):
        w.lathe((PX,12.65,0),[(1.12,.0),(1.16,.03),(1.12,.10),(1.10,.26),(1.16,.30),(1.16,.36),(.96,.36),(.94,.30),(.93,.12)],WM,40,.9);w.lathe((PX,12.65,.22),[(0,.0),(.95,.0)],WA,30,1.4)
        k.lathe((PX,12.65,.15),[(0,0),(.30,0),(.30,.10),(.12,.18),(.10,.42),(.16,.50),(.46,.58),(.50,.63),(.44,.62),(.12,.58),(.08,.80),(.12,.86),(.27,.92),(.29,.96),(.24,.95),(.06,.93),(.05,1.05),(.08,1.12),(.05,1.2),(0,1.24)],WM,26,.7)
    JT=w.layer('spray',False,(.90,.96,1.),r=.1)
    with w.obj('噴泉水花',0):
        for i in range(9):a=i*math.tau/9;c,s=math.cos(a),math.sin(a);Q.tube([(PX+c*(.03+.62*t),12.65+s*(.03+.62*t),1.35+.75*t-1.9*t*t*1.0) for t in[j/7 for j in range(8)]],(.008,.014),JT,4)
    # 橘子樹（木箱）
    def tub(c,s=1.):
        w.box((0,0,.27*s),(.50*s,.50*s,.40*s),GN,.7,bev=.01,coll=c)
        for a in(-1,1):
            for b in(-1,1):w.box((a*.24*s,b*.24*s,.27*s),(.07*s,.07*s,.54*s),GN,.6,bev=.01,coll=c);w.lathe((a*.24*s,b*.24*s,.54*s),[(0,0),(.03*s,.01),(.042*s,.04*s),(.03*s,.075*s),(0,.09*s)],GN,8,.4,coll=c)
        for z in(.12,.42):w.box((0,0,z*s),(.53*s,.53*s,.035*s),K.DK,.6,bev=.004,coll=c)
        w.box((0,0,.475*s),(.46*s,.46*s,.02),BKK,.5,bev=0,coll=c)
    def orange(H,R,n,seed,s=1.):
        base=Q.tree(H,R,n,seed,LF,BKK,lambda c:tub(c,s),.95,.13,1.05,.47*s)
        def f(c):
            base(c);r=np.random.default_rng(seed+5)
            for i in range(9):
                d=V(r.normal(size=3)).normalized();zc=H-R*.92*.95;p=V((d.x*R*.98,d.y*R*.98,zc+d.z*R*.82));w.lathe(tuple(p-Z3*.04),[(0,0),(.034,.012),(.042,.04),(.030,.070),(0,.08)],OR,8,.4,coll=c)
        return f
    p=w.prop;M=k.made
    p('orange',[(18.75,9.0,0),(19.3,12.7,0),(21.5,9.0,20) if 0 else (21.0,9.1,20),(24.7,9.0,0),(26.6,9.2,40),(21.6,12.65,0),(24.2,12.65,0),(22.9,14.6,10),(26.9,12.7,0),(19.0,15.2,0) if 0 else (18.9,12.0,0),(22.3,15.4,0)],label='橘子樹',key='orange',make=M(orange(1.62,.42,250,3)))
    p('orangeS',[(2.4,1.0,0),(12.2,6.4,0) if 0 else (12.25,1.0,0),(19.2,1.0,0),(5.6,1.0,0),(23.2,1.6,0),(1.0,8.7,0)],label='小橘子樹',key='orangeS',make=M(orange(1.12,.30,150,7,.72)))
    def topi(c):tub(c,.72);[w.lathe((0,0,.36+z),[(0,0),(r*.7,.02),(r,.10),(r*.93,.22),(r*.4,.30),(0,.31)],DG,14,.4,coll=c) for z,r in((.10,.23),(.40,.17),(.66,.11))]
    def topleaf(c):
        topi(c);r=np.random.default_rng(3);VV,FF,UU,NN=[],[],[],[]
        for z,R in((.10,.23),(.40,.17),(.66,.11)):
            for i in range(int(520*R)):
                a=r.random()*6.28;t=r.random();rr=R*(.75+.3*math.sin(t*math.pi))*1.0;q=V((rr*math.cos(a),rr*math.sin(a),.36+z+.02+.27*t));n=V((math.cos(a),math.sin(a),(t-.4)*1.3)).normalized();m=(n+V(r.normal(size=3)*.4)).normalized();u=m.cross(V(r.normal(size=3))).normalized();v=m.cross(u);s=.055;i0=len(VV);VV+=[q-u*s-v*s,q+u*s-v*s,q+u*s+v*s,q-u*s+v*s];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)];NN+=[tuple(n)]*4
        o=w.mesh(VV,FF,UU,BX,coll=c);o.data.normals_split_custom_set(NN)
    p('topiary',[(20.0,9.0-.1,0),(25.7,8.9,0),(23.9,15.3,0),(26.8,15.3,0),(21.0,15.3,0)],label='造型盆栽',key='topiary',make=M(topleaf))
    def stool(L):
        def f(c):
            w.box((0,0,.40),(.52,.42,.13),L,.8,bev=.05,coll=c);w.box((0,0,.325),(.50,.40,.05),GO,.5,bev=.012,coll=c)
            for s in(-1,1):Q.tube(curve([(s*.20,-.16,.31),(-s*.08,-.17,.16),(-s*.20,-.16,.02)],3),.022,GO,7,c);Q.tube(curve([(s*.20,.16,.31),(-s*.08,.17,.16),(-s*.20,.16,.02)],3),.022,GO,7,c)
            k.beam((0,-.17,.16),(0,.17,.16),.03,GO,c)
        return f
    p('stoolr',[(1.75+2.0,1.45,0) if 0 else (4.9,6.7,0),(8.1,6.6,0),(13.0,6.75,0),(20.0,6.7,0),(8.6,.75,0),(15.7,.75,0),(3.1,12.35,0),(5.9,12.3,0),(11.6,9.3,0),(12.6,11.05,0)],label='紅絨凳',key='stoolr',make=M(stool(RV)))
    p('stoolb',[(19.9,.8,0),(1.8,9.6,20),(16.3,13.9-.8,0),(5.0,8.7,0)],label='藍絨凳',key='stoolb',make=M(stool(BV)))
    def vs(L):return lambda c:[w.lathe((0,0,0),[(0,0),(.10,0),(.10,.03),(.05,.06),(.045,.09),(.10,.16),(.155,.28),(.15,.38),(.09,.45),(.075,.48),(.11,.52),(.105,.53),(.06,.46),(0,.44)],L,22,.5,coll=c),w.lathe((0,0,.0),[(.105,.0),(.108,.012),(.105,.028)],GO,20,.4,coll=c),w.lathe((0,0,.44),[(.092,0),(.098,.012),(.092,.02)],GO,20,.4,coll=c)]+[Q.tube(curve([(s*.145,0,.36),(s*.20,0,.44),(s*.10,0,.49)],3),.012,GO,6,c) for s in(-1,1)]
    p('bvase',[(1.0,6.6,0),(11.6,6.9-.1,0),(15.75+1.2,6.8,0) if 0 else (18.6,1.3,0),(8.5,9.0,0) if 0 else (8.4,10.6,0),(10.2,8.6,0),(16.9,13.0,0),(6.9,15.7,0),(18.5,10.4,0)],label='寶藍描金瓶',key='bvase',make=M(vs(w.layer('cobalt',False,*pt.stone('#1d3a8c',96,z=512,k=.12),r=.14))))
    p('pvase',[(22.6,6.6,0) if 0 else (22.9,.7,0),(2.0,15.6,0),(14.6,15.6,0),(12.0,12.9+1.2,0),(27.0,10.2,0),(20.6,12.7,0) if 0 else (24.6,15.2,0)],label='粉紅描金瓶',key='pvase',make=M(vs(w.layer('pomp',False,*pt.stone('#d88a9a',97,z=512,k=.08),r=.14))))
    p('cush',[(6.4,9.6,30),(1.3,11.0,0),(14.9,9.7,40),(9.4,1.5,10)],label='金穗抱枕',key='cush',make=M(lambda c:[w.box((0,0,.10),(.46,.46,.20),DM,.7,bev=.09,coll=c)]+[w.lathe((a*.21,b*.21,.08),[(0,0),(.03,.01),(.035,.04),(.012,.07),(0,.07)],GO,7,.3,coll=c) for a in(-1,1) for b in(-1,1)]))
    # ---------- 門框、天空、光 ----------
    for g in Q.gates():
        A,B_=g[7:]
        if not g[6]:Q.case(g,PM if A!=2 else KM,CK,.17,.24)
        elif A==1:
            with w.obj('鍍金大門',-90):
                w.box((8.97,9.95,1.2),(.08,1.5,2.4),BO,1.2,bev=.01)
                for y in(9.2-.08,10.7+.08):w.box((8.95,y,1.26),(.14,.16,2.52),GO,.6,bev=.02)
                w.box((8.95,9.95,2.52),(.18,1.86,.2),GO,.6,bev=.03);w.box((8.92,9.95,1.2),(.02,.02,2.36),K.DK,.5,bev=0)
    Q.sky(3,SKY,(hf,.9,.9,hf))
    w.light('SUN',(0,0,14),5.6,(1.,.90,.74),.010,(56,0,24));w.sky((.62,.76,1.),1.15)
    for x in(6,18):w.light('AREA',(x,3.7,5.2),90,(1.,.90,.76),9.,(0,0,0),3.)
    p('',[],1.,key='tool',make=w.tool)
    return Q.done((11.2,2.6),(12.2,3.7,1.8))
VW=[((1.6,1.6,1.8),(20,4.6,2.6)),((22.8,5.9,1.5),(5,1.2,2.4)),((1.2,8.9,1.7),(6.0,15.6,1.6)),((8.3,15.6,2.2),(1.6,9.6,1.3)),((16.7,8.8,1.7),(11.8,15.6,1.8)),((10.4,14.9,1.7),(16,9.4,1.4)),((26.9,10.4,1.7),(19.6,9.6,1.6)),((19.0,15.2,1.8),(26,9.2,1.6)),((12.2,2.5,.3),(5.4,7.2,2.2)),((10.5,3.7,.5),(17,3.7,6.5))]
if __name__=='__main__':main(build,VW,'m9')
