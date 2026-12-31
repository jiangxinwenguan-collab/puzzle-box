# 地圖 10：龐貝古城——柱廊花園、石板街、浴場、紅色壁畫廳、麵包坊、熱食店。照遺址的格局與配色，做成還沒被火山灰蓋住的樣子
from kx import *
import kit2, pat10 as pp
from m3 import stonify,URN
HALLS=[dict(n='柱廊花園',b=[0,0,14,12],o=1),dict(n='石板街',b=[14.5,0,20,20],o=1),dict(n='浴場',b=[0,12.5,7,20]),dict(n='紅色壁畫廳',b=[7.5,12.5,14,20]),dict(n='麵包坊',b=[20.5,0,27,9.5]),dict(n='熱食店',b=[20.5,10,27,20])]
DOORS=[[0,1,14.,5.2,14.5,6.8,2.5],[0,2,2.8,12.,4.2,12.5,2.4],[0,3,10.,12.,11.5,12.5,2.4],[2,3,7.,15.4,7.5,16.8,2.3],[1,3,14.,17.6,14.5,19.,2.4],[1,4,20.,3.6,20.5,5.4,2.5],[1,5,20.,12.6,20.5,15.6,2.6],[4,5,24.6,9.5,26.,10.,2.3]]
def build():
    Q=Site('m10',HALLS,DOORS,[0,3],7.4,10);w,k=Q.w,Q.k;K=kit2.lib(w);K.k.caps=1;Q.k=k=K.k;P=w.put;q4,flat,ceil,add,pw=Q.q4,Q.flat,Q.ceil,Q.add,Q.pwall;p=w.prop;M=k.made;w.glow={'lamp':1.5,'fire':1.6}
    G=lambda key,fn,big=True,r=.7,m=0.:(lambda g:w.layer(key,big,g[0],g[1] if len(g)>1 else None,r,m))(gen('po_'+key,fn))
    st=lambda key,c,s,r=.6,k_=.12,m=0.:w.layer(key,False,*pt.stone(c,s,z=512,k=k_),r=r,m=m)
    WR=G('wred',pp.wall);WY=G('wyel',lambda:pp.wall('#b98a24','#8f2a1e',seed=4));FG=G('figs',pp.figures);SH=G('shrine',pp.shrine,False);MG=G('mgeo',lambda:pp.mosaic('geo'),r=.45);MS=G('msea',lambda:pp.mosaic('sea'),r=.4);MD=G('mdog',lambda:pp.mosaic('dog'),False,.45);SP=G('street',pp.street,r=.65);RB=G('rubble',pp.rubble,r=.9);SU=G('stucco',pp.stucco,r=.85);FL=G('flute',pp.flute,False,.6);LO=G('loaf',pp.loaf,False,.8);AW=G('awn',pp.awning,False,.9);PT=G('pots',lambda:(pp.pots(),),r=.5)
    S1=w.layer('psky',True,skytex(extra=pp.skyves,amt=.35,seed=3),r=1.);S0=w.layer('psky0',True,skytex(extra=lambda im:pp.skyves(im,False),amt=.35,seed=3),r=1.)
    WM,PM,KM,DK,WD,ORN=K.WM,K.PM,K.KM,K.DK,K.WD,K.ORN
    TL=w.tex('clay_roof_tiles',tint=(1.1,.95,.85));PL=w.tex('plastered_wall_02',tint=(1.12,1.02,.86),big=False);BR=w.tex('medieval_red_brick',big=False);EA=w.tex('forrest_ground_01',tint=(1.05,.95,.8),big=False);GR=w.tex('gravel_floor_02',tint=(1.2,1.08,.9),big=False);TW=w.tex('kitchen_wood',tint=(1.25,.98,.74),big=False)
    RD=st('stred','#8e2a1e',201,.7);OC=st('stoch','#c79335',202,.7);IV=st('stwht','#e6dcc4',203,.7);BA=st('basalt2','#4b4a4a',204,.85,.25);BZ=st('bronze','#8a6c38',205,.30,.3,0.);VG=st('verd','#4f7f6c',206,.5,.3,.4);TC=st('terra','#b5673c',207,.8,.2);SK=st('sack','#cdb88c',208,.95,.2);LI=st('linen','#e3d8bf',209,.95,.08);WI=st('winec','#7c2436',210,.85,.15);BL=st('bluec','#365a7c',211,.85,.15)
    lf=p3.leaves(512,3,60);LF=w.layer('leaf',False,lf.convert('RGB'),None,.7,a=lf.split()[3]);lf=p3.leaves(512,8,150,('#2f5426','#44703a','#5b874a','#79a05c'));BX=w.layer('boxleaf',False,lf.convert('RGB'),None,.75,a=lf.split()[3]);DG=st('darkg','#35552a',94,.9,.3);BK=w.tex('bark_brown_02',big=False);fl=p3.leaves(512,12,46,('#c84a6a','#dc6f8a','#e99bb0','#4f7f46'));PF=w.layer('pinkf',False,fl.convert('RGB'),None,.75,a=fl.split()[3])
    WA=w.layer('water',False,*(lambda f:(pt.im8(pt.C('#4d8a8c')*(1+.25*f)[...,None]),pt.nor(f*1.4,2.5)))(pt.fbm(512,5,5,6,1.,2.)),r=.05);FI=w.layer('fire',False,(1.,.55,.18),r=.6);LE=w.layer('lemon',False,(.96,.82,.20),r=.5)
    V3=lambda q,z=0:V((q[0],q[1],z));NS=((0,1),(-1,0),(0,-1),(1,0))
    FLM=tmpl([(0,0),(.013,.014),(.008,.036),(0,.058)],6)
    AMP=[(0,0),(.022,.0),(.026,.03),(.055,.10),(.115,.26),(.135,.40),(.130,.50),(.085,.58),(.042,.62),(.036,.74),(.058,.76),(.058,.79),(.03,.79)];VAS=[(0,0),(.075,0),(.08,.02),(.045,.05),(.09,.12),(.155,.25),(.165,.34),(.13,.42),(.07,.46),(.065,.52),(.105,.55),(.10,.565),(.05,.53)];JUG=[(0,0),(.07,0),(.10,.06),(.115,.13),(.09,.21),(.045,.26),(.04,.32),(.065,.35),(.03,.34)];DOL=[(0,0),(.16,0),(.30,.18),(.36,.40),(.33,.62),(.22,.74),(.20,.78),(.25,.80),(.25,.84),(.18,.84),(.17,.70)]
    TA,TV,TJ=tmpl(AMP,14),tmpl(VAS,16),tmpl(JUG,14);TJS=tmpl([(0,0),(.03,0),(.055,.04),(.05,.09),(.025,.12),(.035,.14),(.01,.13)],10);LOAF=tmpl([(0,0),(.11,.0),(.135,.035),(.12,.07),(.06,.095),(0,.09)],16);BOWL=tmpl([(0,0),(.05,0),(.055,.012),(.13,.06),(.135,.07),(.12,.066),(0,.02)],14)
    def pot(t,L,cell,hs=(),sc=1.):
        """彩繪陶器：t 樣板、cell 圖案格；hs=把手 (外徑,低,高)"""
        def f(c):
            v,fc,u,_,_=t;o=w.mesh([V(q)*sc for q in v],fc,[((cell%4+i)/4,1-(cell//4+1-j)/4) for q in u for i,j in q] if cell is not None else [(i*2,j) for q in u for i,j in q],L,smooth=True,coll=c)
            for r0,r1,z0,z1 in hs:
                for s in(-1,1):Q.tube(curve([(s*r0*sc,0,z1*sc),(s*r1*sc,0,(z1*.95+z0*.05)*sc),(s*r1*sc,0,(z0*.6+z1*.4)*sc),(s*r0*1.6*sc,0,z0*sc)],3),.012*sc,TC,6,c)
        return f
    def lampf(x,y,z,pw=0,s=1.):
        add('油燈',TLP,TC,x,y,z,0,s);add('燈火',FLM,FI,x,y-.07*s,z+.03*s,0,s)
        if pw:w.light('POINT',(x,y-.05,z+.14),pw,(1.,.68,.36),.08)
    TLP=tmpl([(0,0),(.04,0),(.062,.018),(.05,.036),(.018,.038),(0,.030)],12)
    def lampstand(x,y,h=1.15,pw=14):
        with w.obj('青銅燈架',0):
            for i in range(3):a=i*2.094+.5;Q.tube(curve([(x,y,.10),(x+.12*math.cos(a),y+.12*math.sin(a),.11),(x+.19*math.cos(a),y+.19*math.sin(a),.0)],3),.014,BZ,6)
            w.lathe((x,y,.08),[(.016,0),(.013,h*.5),(.013,h-.16),(.03,h-.14),(.014,h-.12),(.05,h-.10),(.10,h-.085),(.10,h-.075),(0,h-.075)],BZ,12,.3)
        lampf(x,y,h+.005,pw)
    def fcol(x,y,h=3.0,r=.19,red=False,label='白色石柱'):
        with w.obj(label,0):
            k.lathe((x,y,0),[(r*1.55,0),(r*1.55,.06),(r*1.4,.07),(r*1.45,.12),(r*1.1,.16),(r*1.02,.18)],WM,20,.7);N=18;zs=[.17,h*.36,h-.20];rs=[r,r*.97,r*.84]
            for (za,ra),(zb,rb) in zip(zip(zs,rs),list(zip(zs,rs))[1:]):
                o=k.grid([[V((x+rr*math.cos(a),y+rr*math.sin(a),z)) for a in[i*math.tau/N for i in range(N+1)]] for z,rr in((za,ra),(zb,rb))],[[(i/N,z/2) for i in range(N+1)] for z in(za,zb)],RD if red and za<.5 else FL,lambda q:V((q.x-x,q.y-y,0)));o['lw']=.7
            k.lathe((x,y,h-.21),[(r*.84,0),(r*.92,.02),(r*.86,.04),(r*1.25,.11),(r*1.3,.13)],WM,20,.7);w.box((x,y,h-.04),(r*2.9,r*2.9,.08),WM,.8,bev=.008)
    def beams(b,z,ax,gap=.62,L=TW,t=(.13,.16)):
        x0,y0,x1,y1=b;ceil(b,z,TW,1.6)
        with w.obj('木樑',0):
            n=int(((x1-x0) if ax=='y' else (y1-y0))/gap)
            for i in range(n):
                u=(x0 if ax=='y' else y0)+gap*(i+.7);w.box((u,(y0+y1)/2,z-t[1]/2),(t[0],y1-y0,t[1]),L,.9,bev=.01,col=False) if ax=='y' else w.box(((x0+x1)/2,u,z-t[1]/2),(x1-x0,t[0],t[1]),L,.9,bev=.01,col=False)
    def shelf(x,y,ln,rot,zs,items,d=.30,seed=0):
        """牆架：木板＋撐腳＋一排陶器"""
        a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);f=lambda u,v,z:(x+ca*u-sa*v,y+sa*u+ca*v,z);r=np.random.default_rng(seed)
        for z in zs:
            with w.obj('木架',rot):
                w.box(f(0,-d/2,z),(ln,d,.035),TW,.8,rot,bev=.006)
                for u in(-ln/2+.12,ln/2-.12):w.box(f(u,-d/2+.02,z-.09),(.04,d*.8,.05),TW,.6,rot,bev=.004,col=False);w.box(f(u,-.03,z-.12),(.05,.05,.24),TW,.6,rot,bev=.004,col=False)
            u=-ln/2+.12
            while u<ln/2-.10:
                nm,t,L,cs,wd,sc=items[r.integers(len(items))];s=sc*(.9+.2*r.random());add(nm,t,L,*f(u+wd/2,-d*.5,z+.018),rot+r.random()*40-20,s,int(cs[r.integers(len(cs))]) if cs else None);u+=wd*1.12
    IT=[('陶壺',TJ,PT,(1,3,5,7,9),.23,.8),('小陶瓶',TJS,PT,(0,6,8,12),.13,1.),('陶碗',BOWL,PT,(0,4,6,12),.28,.9)];BD=[('圓麵包',LOAF,LO,None,.28,1.)]
    def table(x,y,sx,sy,h,L,LT=None,label='木桌',rot=0):
        with w.obj(label,rot):
            w.box((x,y,h-.03),(sx,sy,.06),LT or L,.9,rot,bev=.01)
            for a in(-1,1):
                for b in(-1,1):w.box((x+a*(sx/2-.07),y+b*(sy/2-.07),(h-.06)/2),(.07,.07,h-.06),L,.6,rot,bev=.008)
    # ================= 柱廊花園 =================
    b=HALLS[0]['b'];CX=(2.45,4.725,7.0,9.275,11.55);CY=(2.45,4.82,7.18,9.55);hw=4.2;zc=3.0
    for (a_,b_,ho),n in zip(Q.sides(0),NS):
        pw(a_,b_,0,3.0,WR,4.,3.,ho);k.wall(a_,b_,3.0,hw,PL,2.);k.run(a_,b_,2.98,[(0,0),(.04,.0),(.07,.05),(.07,.08),(0,.09)],IV,.6)
    for r_ in((0,0,14,2.2),(0,9.8,14,12),(0,2.2,2.2,9.8),(11.8,2.2,14,9.8)):flat(r_,0,MG,2.)
    flat((2.2,2.2,11.8,9.8),0,GR,1.6)
    for x0,y0,x1,y1 in((2.2,2.2,11.8,2.7),(2.2,9.3,11.8,9.8),(2.2,2.7,2.7,9.3),(11.3,2.7,11.8,9.3)):flat((x0,y0,x1,y1),.012,WM,1.4)
    with w.obj('柱廊屋頂',0):
        O=[(0,0),(14,0),(14,12),(0,12)];I=[(2.0,2.0),(12.0,2.0),(12.0,10.0),(2.0,10.0)]
        for j in range(4):
            q=(j+1)%4;a,b_,c,d=V3(I[j],3.36),V3(I[q],3.36),V3(O[q],4.10),V3(O[j],4.10);nn=V((*NS[j],2.6)).normalized();ax=j%2;l=lambda p_:(p_[1] if ax else p_[0])
            for A_,s_,L,sc in((0,1,TL,1.6),(-.06,-1,TW,1.4)):q4(a+Z3*A_,b_+Z3*A_,c+Z3*A_,d+Z3*A_,L,nn*s_,lw=.6,uv=[[(l(a)/sc,0),(l(b_)/sc,0)],[(l(c)/sc,2.12/sc),(l(d)/sc,2.12/sc)]])
            A_,B_=V3(I[j],3.33),V3(I[q],3.33);w.box((A_+B_)/2,(abs(B_.x-A_.x)+.1,.06,.12) if not ax else (.06,abs(B_.y-A_.y)+.1,.12),TC,.6,bev=.01,col=False)
    ANT=tmpl([(.0,-.0),(.05,.02),(.055,.09),(.03,.14),(0,.16)],8)
    for i in range(27):
        u=2.2+i*(9.6/26);add('屋簷飾瓦',ANT,TC,u,2.0,3.34);add('屋簷飾瓦',ANT,TC,u,10.0,3.34)
        if i<21:v=2.2+i*(7.6/20);add('屋簷飾瓦',ANT,TC,2.0,v,3.34);add('屋簷飾瓦',ANT,TC,12.0,v,3.34)
    with w.obj('柱頂橫樑',0):
        for y in(CY[0],CY[-1]):w.box((7,y,3.12),(9.6,.34,.24),IV,1.,bev=.01,col=False);w.box((7,y,3.27),(9.7,.42,.07),RD,1.,bev=.01,col=False);w.box((7,y,3.10),(9.62,.36,.05),RD,1.,bev=.0,col=False)
        for x in(CX[0],CX[-1]):w.box((x,6,3.12),(.34,7.4,.24),IV,1.,bev=.01,col=False);w.box((x,6,3.27),(.42,7.5,.07),RD,1.,bev=.01,col=False);w.box((x,6,3.10),(.36,7.42,.05),RD,1.,bev=.0,col=False)
    for i,x in enumerate(CX):
        for j,y in enumerate(CY):
            if i in(0,4) or j in(0,3):fcol(x,y,zc)
    # 水池＋青銅像
    with w.obj('中庭水池',0):
        for c_,s_ in(((7,4.93,.14),(3.4,.26,.28)),((7,7.07,.14),(3.4,.26,.28)),((5.43,6,.14),(.26,2.14,.28)),((8.57,6,.14),(.26,2.14,.28))):w.box(c_,s_,WM,1.,bev=.03)
        flat((5.5,5.0,8.5,7.0),.17,WA,1.6)
    with w.obj('青銅舞者',0):w.box((7,6,.30),(.42,.42,.36),WM,.7,bev=.02);w.box((7,6,.50),(.34,.34,.05),VG,.5,bev=.01)
    i0=len(w.static);k.figure((7,6,.52),20,.95,VG,3,True,3200,'青銅舞者');stonify(w,w.static[-1],(.30,.50,.42),'verdh',.5,.3);k.dec(w.static[-1],1200)
    def labrum(x,y,rot,s=1.):
        """方口的大理石水盆，兩支花瓣腳"""
        a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);f=lambda u,v,z:V((x+(ca*u-sa*v)*s,y+(sa*u+ca*v)*s,z*s))
        with w.obj('大理石水盆',rot):
            R_=[(.40,.24,.62),(.62,.40,.86),(.66,.44,.86),(.66,.44,.89),(.58,.36,.89),(.40,.22,.72)];G_=[[f(i*hx,j*hy,z) for i,j in((-1,-1),(1,-1),(1,1),(-1,1),(-1,-1))] for hx,hy,z in R_]
            for g0,g1,sg in zip(G_,G_[1:],(1,-1,1,1,-1)):
                for i in range(4):m_=(g0[i]+g0[i+1])/2-f(0,0,0);nn=V((m_.x,m_.y,-.6 if g1 is G_[1] else 0))*(1 if g1 is not G_[5] else -1);nn=nn if (g1[i]-g0[i]).length>.045*s or g1 is G_[3] else Z3;q4(g0[i],g0[i+1],g1[i+1],g1[i],WM,nn if nn.length else Z3,.9)
            q4(G_[4][0]-Z3*.03*s,G_[4][1]-Z3*.03*s,G_[4][2]-Z3*.03*s,G_[4][3]-Z3*.03*s,WA,(0,0,1),1.,col=False);q4(G_[0][0],G_[0][1],G_[0][2],G_[0][3],WM,(0,0,-1),1.,col=False)
            for u in(-.24,.24):
                c_=f(u,0,.31);w.box(c_,(.12*s,.36*s,.62*s),WM,.7,rot,bev=.03);c_=f(u,0,.05);w.box(c_,(.17*s,.42*s,.10*s),WM,.7,rot,bev=.02)
    for x,y,r in((3.75,3.6,0),(10.25,3.6,0),(3.75,8.4,0),(10.25,8.4,0)):labrum(x,y,r)
    for sx in(-1,1):
        for sy in(-1,1):
            S_=[(7+sx*q[0],6+sy*q[1]) for q in((.75,2.75),(1.35,1.75),(2.35,1.55),(3.4,1.75),(3.95,1.05))];Q.hedge([tuple(q[:2]) for q in curve([(*q,0) for q in S_],2)],.22,.32,BX,DG,int(40+sx*3+sy),'矮樹籬',150,.06)
    for x,y,L_ in((5.0,3.5,PF),(9.0,3.5,PF),(5.0,8.5,PF),(9.0,8.5,PF),(3.2,6,LF),(10.8,6,LF)):
        with w.obj('開花灌木' if L_ is PF else '月桂樹叢',0):
            c0=bpy.data.collections.new('tmp') if 0 else None;r=np.random.default_rng(int(x*10+y));VV,FF,UU,NN=[],[],[],[];w.lathe((x,y,0),[(.05,0),(.04,.35)],BK,7,.3,col=False);o=w.lathe((x,y,.12),[(0,0),(.24,.06),(.34,.30),(.28,.55),(0,.72)],DG,12,.5)
            for i in range(260):
                d=V(r.normal(size=3)).normalized();q=V((x+d.x*.42,y+d.y*.42,.50+d.z*.40));m=(d+V(r.normal(size=3)*.5)).normalized();u=m.cross(V(r.normal(size=3))).normalized();v=m.cross(u);s=.075+.03*r.random();i0=len(VV);VV+=[q-u*s-v*s,q+u*s-v*s,q+u*s+v*s,q-u*s+v*s];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)];NN+=[tuple((d*.8+Z3*.35).normalized())]*4
            o=w.mesh(VV,FF,UU,L_,col=False);o.data.normals_split_custom_set(NN);o['shell']=0;o['lw']=.5
    for x,y,r,sd in((1.0,6.0,90,4),(7.0,11.35,0,6),(13.1,9.6,-90,8)):k.figure((x,y,K.plinth(x,y,.55,.55,.62,WM)),r,1.45,WM,sd,True,4200,'大理石雕像')
    for x,y,r in((1.0,1.0,135),(13.0,1.0,-135),(1.0,11.0,45)):
        with w.obj('半身像',r):P('marble_bust_01',x,y,r,z=K.plinth(x,y,.38,.38,1.0,PM),s=1.0,tri=2000)
    def mbench(x,y,rot,ln=1.5):
        a=math.radians(rot);ca,sa=math.cos(a),math.sin(a)
        with w.obj('石長椅',rot):
            w.box((x,y,.42),(ln,.42,.09),WM,.9,rot,bev=.02)
            for s in(-1,1):w.box((x+ca*s*(ln/2-.2),y+sa*s*(ln/2-.2),.19),(.14,.36,.38),WM,.7,rot,bev=.03)
    for x,y,r in((4.7,.42,0),(9.3,.42,0),(13.55,3.0,90),(.42,3.6,90),(.42,8.6,90)):mbench(x,y,r)
    with w.obj('藤編躺椅',0):pass
    for x,y in((7.0,.5),(13.4,11.4)):
        with w.obj('大陶缸',0):k.lathe((x,y,0),DOL,TC,24,.7)
    with w.obj('門口馬賽克',90):q4((12.45,5.35,.014),(13.75,5.35,.014),(13.75,6.65,.014),(12.45,6.65,.014),MD,(0,0,1),uv=[[(0,1),(0,0)],[(1,1),(1,0)]],col=False)
    # ================= 石板街 =================
    b=HALLS[1]['b'];x0,y0,x1,y1=b;flat(b,0,SP,2.6);HE,HW=4.9,4.4
    for L_,(xa,xb),rng in((BA,(x0,x0+.95),[(0,5.0),(7.0,17.4),(19.2,20)]),(BA,(x1-.95,x1),[(0,3.4),(5.6,12.4),(15.8,20)])):
        for a,c in rng:
            with w.obj('人行道',90):w.box(((xa+xb)/2,(a+c)/2,.05),(xb-xa,c-a,.10),RB,1.6,bev=.0);e=xb if xa<16 else xa;w.box((e,(a+c)/2,.055),(.17,c-a,.115),BA,.8,bev=.02)
    for y in(2.2,9.6,16.6):
        for i in range(4):
            with w.obj('踏腳石',90):w.box((15.95+i*.86,y,.085),(.50,.78,.17),BA,.8,(i*7)%9-4,bev=.06)
    S=Q.sides(1)
    for (a_,b_,ho),n,h in zip(S,NS,(4.2,HE,4.2,HW)):
        if n[0]:
            k.wall(a_,b_,0,1.25,RD,1.,ho);k.wall(a_,b_,1.25,h,(RB,PL)[n[0]>0],2.4,ho);k.run(a_,b_,1.22,[(0,0),(.03,0),(.03,.06),(0,.06)],IV,.6,0,ho);k.run(a_,b_,h-.10,[(0,0),(.12,.0),(.18,.06),(.18,.12),(0,.12)],IV,.8)
        else:k.wall(a_,b_,0,h,RB,2.4,ho)
    # 兩端的城門
    for y,n in((0,1),(20,-1)):
        f=lambda u,v,z:V((17.25+u,y+n*v,z));nn=(0,n)
        with w.obj('磚砌城門',180 if n>0 else 0):
            for s in(-1,1):w.box(f(s*1.55,.20,1.25),(.5,.4,2.5),BR,1.2,bev=.01);w.box(f(s*1.55,.22,2.55),(.62,.5,.12),IV,.8,bev=.02)
            A=[f(-1.3*math.cos(math.pi*i/14),.02,2.55+1.05*math.sin(math.pi*i/14)) for i in range(15)];c=f(0,.02,2.55);Q.molding(A,c,nn,BR,((0,0),(0,.36),(.42,.36),(.42,0)),1.2)
        with w.obj('木造大門',180 if n>0 else 0):
            for s in(-1,1):w.box(f(s*.64,.10,1.28),(1.26,.10,2.56),TW,1.1,bev=.01);[w.box(f(s*.64,.17,z),(1.22,.03,.10),BZ,.5,bev=.008,col=False) for z in(.35,1.25,2.2)];w.lathe(tuple(f(s*.14,.18,1.15)),[(0,-.05),(.05,0),(0,.05)],BZ,10,.3,col=False)
            Q.archfill([f(-1.28*math.cos(math.pi*i/14),.08,2.55+1.03*math.sin(math.pi*i/14)) for i in range(15)],0,nn,TW,1.)
        with w.obj('屋瓦',0):w.box(f(0,.12,4.18),(5.5,.36,.10),TC,.7,bev=.02,col=False)
    # 街邊飲水池：背靠城門，池子後面不留鑽得進去的窄縫
    with w.obj('街邊飲水池',0):
        for c_,s_ in(((17.25,18.20,.35),(1.5,.14,.70)),((17.25,19.20,.35),(1.5,.14,.70)),((16.57,18.70,.35),(.14,1.1,.70)),((17.93,18.70,.35),(.14,1.1,.70))):w.box(c_,s_,BA,.8,bev=.03)
        flat((16.6,18.25,17.9,19.15),.56,WA,1.2);w.box((17.25,19.31,.60),(.42,.24,1.2),BA,.7,bev=.03);P('lion_head',17.25,18.73,0,z=.80,s=.55,tri=1800) if 0 else None;w.lathe((17.25,19.15,.92),[(0,-.10),(.10,-.05),(.12,.02),(.07,.09),(0,.12)],BA,12,.4,col=False);Q.tube([(17.25,19.07,.92),(17.25,18.90,.86),(17.25,18.81,.58)],(.018,.028),WA,6)
    # 東側店面：上層陽台、遮陽布、招牌；西側高窗
    def awn(y,ln,z=2.85,d=1.05):
        with w.obj('條紋遮陽布',-90):
            G_=[[V((20.0-d*t,y-ln/2+ln*i/12,z-.62*t-.07*math.sin(t*math.pi)-(.03*math.cos(i*math.pi) if t==1 else 0))) for i in range(13)] for t in(0,.35,.7,1)];U=[[(i/12*ln/1.6,t*.6) for i in range(13)] for t in(0,.35,.7,1)]
            for s in(1,-1):k.grid(G_,U,AW,lambda q,s=s:V((-.5,0,1))*s,True,col=False)
            for s in(-1,1):k.beam((20.0,y+s*(ln/2-.03),z-.75),(20.0-d,y+s*(ln/2-.03),z-.64),.035,TW,col=False)
    awn(14.1,3.2,3.05);awn(4.5,2.2,3.0);awn(8.3,2.0,2.9);awn(17.9,2.2,2.9)
    for y,wd in((8.3,1.5),(17.9,1.7)):
        with w.obj('木板店門',-90):
            w.box((19.97,y,1.2),(.08,wd,2.2),TW,1.,bev=.01)
            for i in range(int(wd/.22)):w.box((19.92,y-wd/2+.12+i*.22,1.2),(.05,.19,2.15),TW,.8,bev=.012,col=False)
            w.box((19.95,y,2.35),(.16,wd+.3,.16),TW,.8,bev=.01)
    with w.obj('木造陽台',-90):
        for a in(9.2,10.2,11.2):w.box((19.6,a,3.30),(.85,.12,.14),TW,.8,bev=.01,col=False)
        w.box((19.6,10.2,3.41),(.9,2.6,.07),TW,1.,bev=.01,col=False)
        for i in range(14):w.box((19.2,8.96+i*.19,3.72),(.045,.045,.56),TW,.5,bev=0,col=False)
        w.box((19.2,10.2,4.02),(.08,2.6,.06),TW,.8,bev=.01,col=False)
    for y in(2.0,6.9,10.2,17.9):
        with w.obj('高窗',-90):w.box((19.97,y,4.1),(.08,.66,.8),DK,.6,bev=.0,col=False);[w.box((19.94,y+u,4.1),(.05,.05,.8),TW,.5,bev=0,col=False) for u in(-.3,-.1,.1,.3)];w.box((19.93,y,3.66),(.18,.84,.07),IV,.6,bev=.01,col=False)
    for y in(2.5,8.6,12.6,16.0):
        with w.obj('高窗',90):w.box((14.53,y,3.3),(.08,.60,.7),DK,.6,bev=.0,col=False);[w.box((14.56,y+u,3.3),(.05,.05,.7),TW,.5,bev=0,col=False) for u in(-.27,-.09,.09,.27)];w.box((14.57,y,2.92),(.18,.78,.07),IV,.6,bev=.01,col=False)
    with w.obj('街頭神龕',90):
        q4((14.52,9.6,1.35),(14.52,11.6,1.35),(14.52,11.6,2.95),(14.52,9.6,2.95),SH,(1,0,0),uv=[[(0,0),(1,0)],[(0,1),(1,1)]]);w.box((14.62,10.6,1.29),(.26,2.2,.10),WM,.8,bev=.02);w.box((14.62,10.6,3.02),(.26,2.3,.12),TC,.7,bev=.02);w.box((14.78,10.6,.55),(.46,.46,.95),WM,.7,bev=.03);w.box((14.78,10.6,1.04),(.56,.56,.09),WM,.7,bev=.02)
    lampf(14.78,10.6,1.09,10)
    for y in(3.4,7.3,14.6):
        with w.obj('石長凳',90):w.box((14.80,y,.32),(.40,1.3,.44),RB,1.1,bev=.03)
    for x,y in((19.55,11.7),(19.55,16.6),(14.95,1.0),(19.55,1.2),(14.95,12.6)):
        with w.obj('大陶缸',0):k.lathe((x,y,.10),DOL,TC,24,.7)
    with w.obj('木板車',0):
        cx,cy=18.35,7.2;w.box((cx,cy,.55),(.86,1.5,.07),TW,.9,bev=.01)
        for s in(-1,1):
            w.box((cx+s*.41,cy,.72),(.05,1.5,.28),TW,.8,bev=.01);Q.tube([(cx+s*.36,cy-.7,.55),(cx+s*.30,cy-1.75,.30)],.028,TW,7)
            Q.tube([(cx+s*.52,cy+.1+.40*math.cos(a),.42+.40*math.sin(a)) for a in[i*math.tau/18 for i in range(19)]],.034,TW,6,col=True);[k.beam((cx+s*.52,cy+.1-.38*math.cos(a),.42-.38*math.sin(a)),(cx+s*.52,cy+.1+.38*math.cos(a),.42+.38*math.sin(a)),.035,TW,col=False) for a in(.2,.98,1.77,2.55)]
        Q.tube([(cx-.56,cy+.1,.42),(cx+.56,cy+.1,.42)],.03,TW,8)
        w.box((cx,cy+.72,.72),(.80,.05,.28),TW,.8,bev=.01)
    for i in range(6):add('雙耳瓶',TA,PT,18.12+.23*(i%3),6.75+.42*(i//3),.60,i*50,.8,(0,4,6,12,8,5)[i])
    # ================= 浴場 =================
    b=HALLS[2]['b'];x0,y0,x1,y1=b;zv,rv=2.75,1.95;flat(b,0,MG,2.4)
    for (a_,b_,ho),n in zip(Q.sides(2),NS):
        n[0] and k.wall(a_,b_,0,1.0,RD,1.,ho);k.wall(a_,b_,1.0,zv,IV,1.2,ho) if n[0] else pw(a_,b_,0,zv,WY,3.5,2.75,ho);k.run(a_,b_,0,[(0,0),(.05,0),(.05,.16),(0,.18)],WM,.8,0,ho)
        if n[1]:k.lun('y',y0 if n[1]>0 else y1,3.5,3.5,zv,rv,OC,(0,n[1],0),1.2)
        k.run(a_,b_,zv-.12,[(0,0),(.07,.0),(.10,.05),(.18,.08),(.18,.13),(0,.14)],IV,.8)
    k.vault('y',y0,y1,3.5,3.5,zv,rv,SU,24,1.,uv=(0,0,2.7,3.),lw=.7)
    for x,s_,rot in((x0,1,90),(x1,-1,-90)):
        ys=[13.0,14.0,15.0,17.2,18.2,19.2] if s_<0 else [13.0+i*.9 for i in range(8)]
        with w.obj('置物龕',rot):
            for a,c in (((12.6,15.35),(16.85,19.95)) if s_<0 else ((12.6,19.95),)):w.box((x+s_*.16,(a+c)/2,1.28),(.32,c-a,.10),IV,.8,bev=.02);w.box((x+s_*.16,(a+c)/2,2.12),(.32,c-a,.10),IV,.8,bev=.02);q4((x+s_*.012,a,1.33),(x+s_*.012,c,1.33),(x+s_*.012,c,2.07),(x+s_*.012,a,2.07),RD,(s_,0,0),1.,col=False)
            for i,y in enumerate(ys):w.box((x+s_*.15,y,1.70),(.30,.17,.76),OC,.8,bev=.015);w.lathe((x+s_*.31,y,1.34),[(0,0),(.075,0),(.075,.04),(.052,.06),(.045,.60),(.052,.62),(.075,.68),(.075,.73),(0,.73)],WM,12,.4,col=False)
        for i,(a,c) in enumerate(zip(ys,ys[1:])):
            if c-a>1.3:continue
            m_=(a+c)/2;nm,t,L,cs,_,sc=IT[i%3];add(nm,t,L,x+s_*.16,m_,1.335,i*40,sc*1.1,cs[i%len(cs)]);i%2==0 and add('摺好的浴巾',tbox(.24,.2,.10),(LI,BL)[i%4==0],x+s_*.17,m_+.23,1.335,rot)
    with w.obj('溫水浴池',0):
        for c_,s_ in(((3.5,17.35,.26),(4.6,.30,.52)),((1.35,18.75,.26),(.30,2.5,.52)),((5.65,18.75,.26),(.30,2.5,.52))):w.box(c_,s_,WM,1.1,bev=.03)
        flat((1.45,17.45,5.55,20.0),.40,WA,1.8);w.box((3.5,16.98,.12),(1.6,.45,.24),WM,.9,bev=.02)
    with w.obj('圓窗',0):
        c=V((3.5,19.97,3.55));w.mesh([c+V((.42*math.cos(a),0,.42*math.sin(a))) for a in[-i*math.tau/20 for i in range(20)]][::-1],[tuple(range(20))[::-1]],[(.5+.1*math.cos(i*.314),.7+.1*math.sin(i*.314)) for i in range(20)],S0,3.,col=False);Q.tube([c+V((.45*math.cos(a),-.03,.45*math.sin(a))) for a in[i*math.tau/20 for i in range(21)]],.06,IV,8)
    w.light('SPOT',(3.5,19.6,3.6),420,(1.,.92,.76),.25,(-52+0,0,0) if 0 else (52,0,180),None,62) if 0 else w.light('AREA',(3.5,19.75,3.55),70,(1.,.93,.80),.8,(-60,0,0),.8)
    with w.obj('大理石圓盆',0):k.lathe((3.5,14.6,0),[(0,0),(.34,0),(.34,.08),(.16,.14),(.13,.45),(.20,.62),(.55,.74),(.72,.86),(.76,.90),(.70,.91),(.50,.80),(0,.74)],WM,32,.9);w.lathe((3.5,14.6,.82),[(0,0),(.55,0)],WA,24,1.)
    with w.obj('海洋馬賽克',0):q4((2.1,13.2,.012),(4.9,13.2,.012),(4.9,16.0,.012),(2.1,16.0,.012),MS,(0,0,1),uv=[[(0,0),(1,0)],[(0,1),(1,1)]],col=False)
    for x,y,r in((.62,14.2,90),(6.3,13.6,90),(.62,16.2,90)):mbench(x,y,r,1.4)
    with w.obj('青銅火盆',0):
        x,y=5.7,14.9 if 0 else 14.6;w.box((x,y,.42),(.95,.55,.18),BZ,.5,bev=.02);w.box((x,y,.515),(.85,.45,.03),DK,.5,bev=.0,col=False)
        for a in(-1,1):
            for c in(-1,1):w.lathe((x+a*.40,y+c*.20,0),[(0,0),(.05,.0),(.03,.06),(.025,.2),(.045,.33),(0,.34)],BZ,8,.3)
        r=np.random.default_rng(2)
        for i in range(16):add('炭火',FLM,FI,x-.35+.7*r.random(),y-.16+.32*r.random(),.53,0,.7+.8*r.random())
    w.light('POINT',(5.7,14.6,.85),16,(1.,.55,.25),.2)
    for y in(13.4,16.4,19.3):lampf(.17,y,2.17,9);lampf(6.83,y-.2,2.17,9)
    w.light('AREA',(3.5,15.5,4.3),45,(1.,.86,.66),2.,(0,0,0),4.)
    # ================= 紅色壁畫廳 =================
    b=HALLS[3]['b'];x0,y0,x1,y1=b;zt=4.0;flat(b,0,MG,1.6)
    for (a_,b_,ho),n in zip(Q.sides(3),NS):
        pw(a_,b_,0,3.0,FG,4.4,3.,ho);k.wall(a_,b_,3.0,zt,OC,1.2);k.run(a_,b_,2.98,[(0,0),(.05,.0),(.09,.06),(.09,.10),(0,.11)],IV,.8);k.run(a_,b_,3.5,[(0,0),(.03,0),(.03,.10),(0,.10)],RD,.8);k.run(a_,b_,zt-.16,[(0,0),(.05,0),(.14,.10),(.14,.16),(0,.16)],IV,.8)
    beams(b,zt,'x',.9,TW,(.18,.20))
    with w.obj('海洋馬賽克',0):q4((9.55,15.3,.012),(11.95,15.3,.012),(11.95,17.7,.012),(9.55,17.7,.012),MS,(0,0,1),uv=[[(0,0),(1,0)],[(0,1),(1,1)]],col=False)
    def couch(x,y,rot,ln=2.1,L=WI):
        a=math.radians(rot);ca,sa=math.cos(a),math.sin(a);f=lambda u,v,z:(x+ca*u-sa*v,y+sa*u+ca*v,z)
        with w.obj('躺椅',rot):
            w.box(f(0,0,.40),(ln,.86,.10),TW,.8,rot,bev=.015);w.box(f(0,0,.52),(ln-.06,.82,.16),L,.8,rot,bev=.05)
            for u in(-1,1):
                for v in(-1,1):w.lathe(f(u*(ln/2-.09),v*.35,0),[(0,0),(.05,0),(.055,.04),(.03,.07),(.055,.13),(.03,.20),(.06,.27),(.035,.33),(0,.36)],BZ,12,.3)
            Q.tube(curve([f(ln/2-.03,-.42,.45),f(ln/2+.06,-.42,.70),f(ln/2-.04,-.42,.86)],3),.03,BZ,7);Q.tube(curve([f(ln/2-.03,.42,.45),f(ln/2+.06,.42,.70),f(ln/2-.04,.42,.86)],3),.03,BZ,7);w.box(f(ln/2+.0,0,.70),(.05,.82,.24),TW,.7,rot,bev=.02)
            w.box(f(ln/2-.24,0,.69),(.34,.66,.18),OC,.6,rot,bev=.07);w.box(f(-ln/2-.0+.03,-.43,.45),(.02,.02,.02),BZ,.4,rot,bev=0,col=False)
            for i in range(5):w.box(f(-ln/2+.25+i*.36,-.425,.50),(.10,.012,.16),OC,.4,rot,bev=0,col=False)
    couch(10.75,19.35,0,2.3);couch(8.15,17.95 if 0 else 18.3,90,2.0,BL);couch(13.35,16.0,-90,2.0,BL)
    with w.obj('三腳圓桌',0):
        x,y=10.75,17.9;w.lathe((x,y,.60),[(0,0),(.46,0),(.48,.02),(.48,.045),(0,.05)],WM,28,.9)
        for i in range(3):a=i*2.094+.5;c,s=math.cos(a),math.sin(a);Q.tube(curve([(x+.30*c,y+.30*s,.60),(x+.40*c,y+.40*s,.42),(x+.24*c,y+.24*s,.22),(x+.36*c,y+.36*s,.0)],3),(.034,.024),BZ,8,col=True)
    add('陶壺',TJ,PT,10.6,17.98,.65,20,.8,9);add('陶碗',BOWL,PT,10.95,17.8,.65,0,.9,4);add('圓麵包',LOAF,LO,10.72,17.66,.65,0,.9)
    lampstand(9.2,19.4,1.3,22);lampstand(13.3,19.3,1.3,22);lampstand(8.0,14.6,1.2,18);lampstand(13.4,14.2,1.2,18)
    k.figure((12.9,13.1,K.plinth(12.9,13.1,.5,.5,.7,PM)),-30,1.4,WM,9,True,4000,'大理石雕像')
    with w.obj('青銅水壺像',0):pass
    with w.obj('鐵箍錢箱',0):w.box((8.3,13.05,.34),(.95,.6,.50),TW,.8,bev=.02);w.box((8.3,13.05,.62),(1.02,.66,.09),TW,.8,bev=.02);[w.box((8.3+u,13.05,.36),(.07,.63,.56),BZ,.5,bev=.006,col=False) for u in(-.34,0,.34)];[w.lathe((8.3+u*.4,13.05+v*.24,0),[(0,0),(.05,0),(.06,.05),(.04,.09),(0,.09)],BZ,8,.3) for u in(-1,1) for v in(-1,1)]
    w.light('AREA',(10.75,16.2,3.7),120,(1.,.84,.62),3.,(0,0,0),4.)
    # ================= 麵包坊 =================
    b=HALLS[4]['b'];x0,y0,x1,y1=b;zt=3.9;flat(b,0,SP,2.2)
    for (a_,b_,ho),n in zip(Q.sides(4),NS):k.wall(a_,b_,0,1.1,RB,2.2,ho);k.wall(a_,b_,1.1,zt,PL,2.2,ho);k.run(a_,b_,1.08,[(0,0),(.03,0),(.03,.08),(0,.08)],RD,.8,0,ho)
    beams(b,zt,'y',.75)
    # 烤爐：磚拱門、穹頂
    ox=27.0;oy=2.4
    with w.obj('磚砌烤爐',-90):
        A=[V((25.35,oy+.75*math.cos(math.pi*i/16),1.05+.62*math.sin(math.pi*i/16))) for i in range(17)][::-1];o_=V((25.35,oy+1.45,0))
        P_,c=Q.arch((25.35,oy+1.45),(0,-1),(-1,0),2.9,1.3,1.0,2.35,BR,1.2,sill=.86,rise=.55);Q.reveal(P_[1:-1],c,(-1,0),.9,BR);Q.molding(P_[1:-1],c,(-1,0),BR,((0,0),(0,.07),(.24,.07),(.24,0)),1.);w.box((25.28,oy,.86),(.34,1.75,.08),BA,.7,bev=.02);w.box((26.17,oy,.45),(1.64,2.88,.82),BR,1.2,bev=0) ;w.box((26.2,oy,.90),(1.5,1.5,.02),BA,.8,bev=0,col=False);w.box((26.6,oy,1.4),(.06,1.6,1.1),DK,.6,bev=0,col=False)
        for s in(-1,1):q4((25.35,oy+s*1.45,0),(27,oy+s*1.45,0),(27,oy+s*1.45,2.35),(25.35,oy+s*1.45,2.35),BR,(0,s,0),1.2)
        w.box((26.17,oy,2.40),(1.8,3.0,.12),IV,.9,bev=.02);G_=[[V((26.2+.80*math.cos(e)*math.cos(a),oy+1.3*math.cos(e)*math.sin(a),2.45+.85*math.sin(e))) for a in[i*math.tau/20 for i in range(21)]] for e in(0,.4,.8,1.2,1.57)];k.grid(G_,[[(i*.35,j*.35) for i in range(21)] for j in range(5)],PL,lambda q:q-V((26.2,oy,2.3)),True)
        w.box((26.3,oy,3.4),(.42,.42,1.0),BR,.9,bev=.01,col=False)
    r=np.random.default_rng(5)
    for i in range(22):add('爐火',FLM,FI,26.0+.45*r.random(),oy-.5+r.random(),.91,0,1.6+2.2*r.random())
    w.light('POINT',(25.9,oy,1.25),45,(1.,.50,.18),.2)
    for i in range(5):add('圓麵包',LOAF,LO,25.62,oy-.44+i*.22,.915,i*30,.72)
    # 石磨
    for i,(x,y) in enumerate(((22.0,2.1),(23.4,4.0),(21.9,7.0))):
        with w.obj('火山岩石磨',0):
            k.lathe((x,y,0),[(0,0),(.62,0),(.64,.10),(.62,.32),(.56,.36),(.44,.36),(.40,.40)],RB,26,1.1);k.lathe((x,y,.36),[(.40,0),(.36,.10),(.20,.40),(.17,.50),(.20,.60),(.40,.88),(.44,.98),(.40,.99),(.30,.92),(.12,.62),(0,.60)],BA,26,.8);w.box((x,y,.86),(.52,.20,.20),BA,.6,30*i,bev=.02)
            a=math.radians(30*i);Q.tube([(x-.95*math.cos(a),y-.95*math.sin(a),.88),(x+.95*math.cos(a),y+.95*math.sin(a),.88)],.034,TW,8,col=True)
    table(23.6,8.85,2.0,.75,.78,TW,WM,'揉麵桌')
    for i in range(7):add('圓麵包',LOAF,LO,22.85+i*.25,8.72+.2*(i%2),.78,i*40,.9)
    with w.obj('麵團',0):w.lathe((24.45,8.72,.78),[(0,0),(.11,0),(.14,.04),(.10,.10),(0,.12)],LI,14,.4)
    shelf(23.2,9.5 if 0 else 9.48,2.2,0,(1.55,2.0,2.45),BD,.36,3);shelf(26.98,7.0,2.0,-90,(.9,1.4,1.9,2.4),BD+IT[:1],.36,4);shelf(23.3,.03,2.6,180,(1.5,2.0),IT+BD,.32,5)
    WLOG=tmpl([(0,0),(.055,0),(.055,.62),(0,.62)],8)
    for i in range(26):j=0;[None];row=0 if i<9 else 1 if i<17 else 2 if i<23 else 3;q=i-(0,9,17,23)[row];add('木柴',WLOG,BK,24.0+q*.115+row*.057,.60,.055+row*.10,180,1.,None,90)
    for x,y,s in((26.5,4.6,1.),(26.4,5.15,.9),(25.9,4.8,.85),(21.0,.6,1.),(21.5,.5,.85)):
        with w.obj('麵粉袋',0):w.lathe((x,y,0),[(0,0),(.20*s,0),(.25*s,.06*s),(.26*s,.26*s),(.20*s,.42*s),(.08*s,.50*s),(.07*s,.53*s),(.13*s,.60*s),(.05*s,.58*s)],SK,16,.5)
    with w.obj('高窗',-90):
        q4((26.985,4.6,2.0),(26.985,5.7,2.0),(26.985,5.7,3.0),(26.985,4.6,3.0),S0,(-1,0,0),uv=[[(.1,.5),(.4,.5)],[(.1,.75),(.4,.75)]],emit=2.2)
        for y in(4.55,5.75):w.box((26.94,y,2.5),(.14,.12,1.2),IV,.8,bev=.01)
        for z in(1.94,3.06):w.box((26.92,5.15,z),(.20,1.34,.12),IV,.8,bev=.015)
        for y in(4.87,5.15,5.43):w.box((26.94,y,2.5),(.04,.04,1.0),BZ,.5,bev=0,col=False)
    w.light('AREA',(26.8,5.15,2.5),70,(.95,.97,1.),1.,(0,90,0),1.)
    for i,y in enumerate((6.0,6.35,6.7)):
        with w.obj('麵包鏟',90):w.box((20.56,y,1.25),(.045,.045,1.9),TW,.8,3-3*i,bev=.01);w.box((20.56,y,2.3),(.03,.26,.36),TW,.6,bev=.012)
    for y,z in((7.5,1.9),(8.05,2.05),(7.75,2.5)):
        with w.obj('麵粉篩',90):Q.tube([(20.56,y+.20*math.cos(a),z+.20*math.sin(a)) for a in[i*math.tau/18 for i in range(19)]],.028,TW,6);w.mesh([(20.545,y+.19*math.cos(a),z+.19*math.sin(a)) for a in[i*math.tau/18 for i in range(18)]],[tuple(range(18))],[(.5+.4*math.cos(i*.35),.5+.4*math.sin(i*.35)) for i in range(18)],SK,col=False)
    for x in(21.5,25.7):lampf(x,.18,1.52 if x<22 else 1.52,12) if 21.9<x<24.6 else None
    w.light('AREA',(23.4,5.2,3.6),250,(1.,.88,.68),3.,(0,0,0),4.);lampf(22.6,8.85,.78,10)
    # ================= 熱食店 =================
    b=HALLS[5]['b'];x0,y0,x1,y1=b;zt=4.0;flat(b,0,MG,2.)
    for i,((a_,b_,ho),n) in enumerate(zip(Q.sides(5),NS)):pw(a_,b_,0,3.,WY,4.,3.,ho);k.wall(a_,b_,3.,zt,PL,2.);k.run(a_,b_,2.98,[(0,0),(.04,.0),(.07,.05),(.07,.08),(0,.09)],IV,.6)
    beams(b,zt,'y',.75)
    MX=[WM,PM,OC,KM,RD,BA];r=np.random.default_rng(8)
    def counter(xa,ya,xb,yb,h=.95):
        with w.obj('大理石熱食檯',90 if yb-ya>xb-xa else 0):
            w.box(((xa+xb)/2,(ya+yb)/2,h/2-.03),(xb-xa-.06,yb-ya-.06,h-.06),BR,1.,bev=0);w.box(((xa+xb)/2,(ya+yb)/2,h-.04),(xb-xa+.04,yb-ya+.04,.09),WM,1.2,bev=.015)
            for (p0,p1,nn) in(((xa,ya),(xb,ya),(0,-1)),((xb,ya),(xb,yb),(1,0)),((xb,yb),(xa,yb),(0,1)),((xa,yb),(xa,ya),(-1,0))):
                A_,B_=V3(p0),V3(p1);d=B_-A_;ln=d.length;d/=ln;u=0;j=0
                while u<ln-.02:
                    wd=min(.22+.30*r.random(),ln-u);wd=ln-u if ln-u-wd<.12 else wd;v=.42+.18*r.random()
                    for za,zb in((.0,v),(v,h-.08)):L_=MX[(j*2+int(r.random()*3)+(za>0))%6];q4(A_+d*(u+.006)+Z3*(za+.006),A_+d*(u+wd-.006)+Z3*(za+.006),A_+d*(u+wd-.006)+Z3*(zb-.006),A_+d*(u+.006)+Z3*(zb-.006),L_,(*nn,0),.8,.8,off=(r.random(),r.random()),col=False)
                    u+=wd;j+=1
    counter(21.3,11.6 if 0 else 11.3,22.0,12.4 if 0 else 12.3) if 0 else None
    counter(21.9,12.2,22.65,16.2);counter(22.65,15.45,25.2,16.2)
    for x,y in [(22.275,12.75+i*.86) for i in range(4)]+[(23.4,15.825),(24.4,15.825)]:
        with w.obj('陶甕檯孔',0):w.lathe((x,y,.955),[(.19,.0),(.275,.0),(.275,.022),(.25,.034),(.205,.022),(.19,-.0)],TC,24,.5,col=False);w.lathe((x,y,.958),[(0,0),(.20,0)],(SK,WI,DK,OC,SK,WI)[int(x*3+y*5)%6],20,.5,col=False)
    for x,y in((22.275,13.17),(22.275,14.9),(23.9,15.8)):add('陶碗',BOWL,PT,x,y,.955,0,.95,int(x*y)%16)
    add('陶壺',TJ,PT,24.95,15.9,.955,30,.95,5);add('圓麵包',LOAF,LO,23.0,15.7,.955,0,.9)
    with w.obj('神龕壁畫',-90):
        q4((26.98,12.3,1.0),(26.98,14.5,1.0),(26.98,14.5,2.9),(26.98,12.3,2.9),SH,(-1,0,0),uv=[[(0,0),(1,0)],[(0,1),(1,1)]]);k.sweep([V((26.98,12.2,1.0)),V((26.98,14.6,1.0))],V((-1,0,0)),Z3,[(0,-.08),(.24,-.08),(.24,0),(0,0)],WM,.8)
        for y in(12.2,14.6):w.box((26.93,y,1.95),(.14,.14,1.95),IV,.8,bev=.01)
        w.box((26.9,13.4,2.98),(.2,2.7,.12),IV,.8,bev=.02)
    lampf(26.85,12.6,1.0,10);lampf(26.85,14.2,1.0,10)
    shelf(23.6,19.97,3.6,0,(1.2,1.75,2.3),IT,.34,7);shelf(26.98,17.8,2.6,-90,(1.3,1.9),IT,.32,9)
    RK=[(21.0+i*.30,19.55,i) for i in range(5)]
    with w.obj('酒瓶木架',0):w.box((21.6,19.55,.40),(1.7,.10,.07),TW,.8,bev=.01);w.box((21.6,19.8,.40),(1.7,.05,.07),TW,.8,bev=.01);[w.box((21.6+s*.8,19.68,.21),(.07,.34,.42),TW,.7,bev=.01) for s in(-1,1)]
    for x,y,i in RK:add('雙耳瓶',TA,PT,x,19.69,0,i*30,1.05,(0,6,4,12,8)[i])
    for x,y in((24.7,12.6),(24.3,18.0)):
        table(x,y,1.1,.75,.72,TW);add('陶壺',TJ,PT,x-.2,y+.1,.72,10,.75,1);add('陶碗',BOWL,PT,x+.2,y-.1,.72,0,.9,12);add('圓麵包',LOAF,LO,x+.25,y+.18,.72,20,.8);lampf(x-.35,y-.2,.72,9)
    for i,(x,y) in enumerate(((22.9,13.4),(25.4,17.2),(23.2,11.2))):
        with w.obj('吊掛油燈',0):Q.tube([(x,y,zt-.1),(x,y,2.75)],.008,BZ,5);w.lathe((x,y,2.62),[(0,-.02),(.06,0),(.16,.05),(.17,.07),(.05,.09),(.02,.14),(0,.14)],BZ,16,.3,col=False)
        for j in range(4):a=j*1.571;add('燈火',FLM,FI,x+.15*math.cos(a),y+.15*math.sin(a),2.68,0,1.2)
        w.light('POINT',(x,y,2.5),26,(1.,.72,.42),.15)
    r=np.random.default_rng(3)
    with w.obj('掛香草的橫桿',0):Q.tube([(22.2,16.9,2.95),(24.7,16.9,2.95)],.022,TW,7);[Q.tube([(x,16.9,2.95),(x,16.9,3.95)],.008,SK,4) for x in(22.5,24.4)]
    for i in range(9):
        x=22.4+i*.26
        with w.obj(('掛著的香草束','掛著的大蒜')[i%3==1],0):
            Q.tube([(x,16.9,2.95),(x,16.9,2.82)],.007,SK,4)
            if i%3==1:
                for j in range(9):a=j*2.4;w.lathe((x+.045*math.cos(a),16.9+.045*math.sin(a),2.48+.032*j),[(0,0),(.026,.006),(.034,.026),(.018,.050),(.005,.066)],LI,8,.3,col=False)
            else:
                VV,FF,UU=[],[],[]
                for j in range(16):a=r.random()*6.28;l=.30+.12*r.random();u=V((math.cos(a),math.sin(a),0))*.085;b0=V((x,16.9,2.86));e_=b0+V((.10*math.cos(a*3),.10*math.sin(a*3),-l));i0=len(VV);VV+=[b0-u*.3,b0+u*.3,e_+u,e_-u];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)]
                o=w.mesh(VV,FF,UU,(LF,BX,PF)[(i//3)%3],col=False);o['shell']=0;o['lw']=.6
    w.light('AREA',(23.8,14.6,3.7),130,(1.,.88,.66),3.5,(0,0,0),5.)
    # ================= 可以變的東西 =================
    AH=[(.045,.13,.56,.73)];VH=[(.075,.17,.36,.50)]
    p('amph',[(13.4,1.9,0),(1.0,9.9,20),(15.2,7.9,0),(19.5,6.3,30),(21.1,8.9,0),(26.5,10.6,0),(21.1,17.9,40),(8.0,16.6 if 0 else 15.0,0) if 0 else (12.4,19.4,0),(6.4,17.2 if 0 else 13.0,0)],label='雙耳瓶',key='amph',make=M(pot(TA,PT,0,AH)))
    p('amph2',[(5.9,1.3,0),(9.4,11.4,0),(19.5,17.0 if 0 else 18.9,0),(26.4,16.0,0),(21.2,5.9 if 0 else 6.0,0)],label='黑紋雙耳瓶',key='amph2',make=M(pot(TA,PT,5,AH,1.05)))
    p('vaser',[(3.4,1.3,0),(12.9,7.9,0),(7.95,13.75,20) if 0 else (9.3,13.0,0),(13.5,17.3,0) if 0 else (13.45,14.9,0),(1.0,13.1,0),(26.5,19.4,0) if 0 else (26.4,11.9,0)],label='人物彩陶瓶',key='vaser',make=M(pot(TV,PT,1,VH,1.15)))
    p('vaseb',[(8.6,.9,0),(1.2,4.9 if 0 else 5.0,0),(6.9,10.6,0),(9.6,14.6,0),(12.2,12.95,0) if 0 else (11.95,13.3,0),(6.3,16.9,0) if 0 else (5.9,16.7,0)],label='黑人物彩陶瓶',key='vaseb',make=M(pot(TV,PT,2,VH,1.1)))
    p('vasew',[(10.6,1.3,0),(4.9,11.3,0),(13.1,4.4,0),(8.1,16.9,0),(25.6,14.4 if 0 else 13.8,0)],label='白底彩陶瓶',key='vasew',make=M(pot(TV,PT,3,VH,1.1)))
    p('jugx',[(12.4,10.9,0),(2.0,1.6,0),(18.9,13.2 if 0 else 11.9,0),(23.4,7.6,0),(25.9,19.0,0) if 0 else (24.9,18.9,0),(2.3,16.6,0)],label='陶壺',key='jugx',make=M(pot(TJ,PT,7,(),1.25)))
    def citr(c):w.lathe((0,0,0),[(0,0),(.17,0),(.19,.03),(.24,.30),(.27,.34),(.27,.38),(.22,.38),(.21,.33),(0,.33)],TC,18,.5,coll=c)
    def lemon(H,R,n,sd):
        base=Q.tree(H,R,n,sd,LF,BK,citr,.95,.12,.9,.36)
        def f(c):
            base(c);r=np.random.default_rng(sd)
            for i in range(9):d=V(r.normal(size=3)).normalized();z=H-R*.9;q=V((d.x*R*.98,d.y*R*.98,z+d.z*R*.8));w.lathe(tuple(q-Z3*.04),[(0,0),(.026,.014),(.032,.036),(.022,.062),(0,.078)],LE,8,.4,coll=c)
        return f
    p('lemont',[(2.9,2.9,0) if 0 else (3.0,4.9,0),(11.0,4.9,0),(3.0,7.1,0),(11.0,7.1,0),(1.1,2.3,0),(12.9,10.7 if 0 else 11.0,0),(15.0,16.0,0),(19.5,10.0,0)],label='檸檬樹盆栽',key='lemont',make=M(lemon(1.25,.34,190,5)))
    def fpot(c):
        w.lathe((0,0,0),[(0,0),(.12,0),(.17,.20),(.19,.22),(.19,.25),(.15,.25),(.14,.22),(0,.22)],TC,16,.5,coll=c);r=np.random.default_rng(3);VV,FF,UU,NN=[],[],[],[];w.lathe((0,0,.20),[(0,0),(.12,.04),(.15,.14),(.08,.24),(0,.26)],DG,10,.4,coll=c)
        for i in range(110):d=V(r.normal(size=3)).normalized();d.z=abs(d.z)*.9;q=V((d.x*.20,d.y*.20,.28+d.z*.20));m=(d+V(r.normal(size=3)*.5)).normalized();u=m.cross(V(r.normal(size=3))).normalized();v=m.cross(u);s=.055;i0=len(VV);VV+=[q-u*s-v*s,q+u*s-v*s,q+u*s+v*s,q-u*s+v*s];FF.append((i0,i0+1,i0+2,i0+3));UU+=[(0,0),(1,0),(1,1),(0,1)];NN+=[tuple((d*.8+Z3*.35).normalized())]*4
        o=w.mesh(VV,FF,UU,PF,coll=c);o.data.normals_split_custom_set(NN)
    p('flpot',[(4.72,2.95,0),(9.28,2.95,0),(4.72,9.05,0),(9.28,9.05,0),(14.9,4.7 if 0 else 4.5,0),(19.5,9.0 if 0 else 7.2,0),(14.95,9.0,0),(13.4,7.3,0)],label='粉紅花盆栽',key='flpot',make=M(fpot))
    def xst(L):
        def f(c):
            w.box((0,0,.42),(.50,.38,.10),L,.7,bev=.04,coll=c)
            for s in(-1,1):Q.tube(curve([(s*.21,-.15,.37),(0,-.16,.17),(-s*.20,-.15,.015)],3),.020,BZ,7,c);Q.tube(curve([(s*.21,.15,.37),(0,.16,.17),(-s*.20,.15,.015)],3),.020,BZ,7,c)
            k.beam((0,-.15,.18),(0,.15,.18),.025,BZ,c)
        return f
    p('xstool',[(8.8,17.0,20),(12.3,18.2 if 0 else 14.6,0),(5.0,13.1,0),(2.6,11.2,0),(24.0,11.9,0),(25.4,13.0 if 0 else 11.6,0),(23.6,18.6 if 0 else 17.4,0)],label='青銅折凳',key='xstool',make=M(xst(WI)))
    def wst(c):
        w.lathe((0,0,.38),[(0,0),(.17,0),(.18,.02),(.17,.045),(0,.05)],TW,16,.5,coll=c)
        for i in range(3):a=i*2.094;k.beam((.10*math.cos(a),.10*math.sin(a),.39),(.17*math.cos(a),.17*math.sin(a),0),.04,TW,c)
    p('wstool',[(24.1,13.0,0),(25.3,12.2,0),(23.7,18.3 if 0 else 18.0,0),(24.95,17.5,0),(22.6,8.0,0),(24.4,7.9,0),(21.5,14.2 if 0 else 13.6,0),(18.9,4.2,0)],label='木圓凳',key='wstool',make=M(wst))
    def bask(top,n,sc):
        def f(c):
            w.lathe((0,0,0),[(0,0),(.17,0),(.20,.04),(.24,.20),(.26,.22),(.24,.235),(.22,.21),(0,.17)],SK,16,.35,coll=c);r=np.random.default_rng(n)
            for i in range(n):
                a=i*2.4;q=.055*math.sqrt(i)*1.1
                if top=='b':v,fc,u,_,_=LOAF;MM=Matrix.Translation((q*math.cos(a)*1.3,q*math.sin(a)*1.3,.18+.03*(i%3)))@Matrix.Rotation(r.random()*.6,4,'X')@Matrix.Scale(sc,4);w.mesh([MM@V(x) for x in v],fc,[t for s in u for t in s],LO,smooth=True,coll=c)
                else:w.lathe((q*math.cos(a),q*math.sin(a),.17+.02*(i%3)),[(0,0),(.034,.012),(.042,.04),(.030,.072),(0,.076)],top,8,.3,coll=c)
        return f
    p('bbread',[(21.0,3.0 if 0 else 2.9,0),(25.6,6.6 if 0 else 6.2,0),(22.2,9.0,0) if 0 else (24.9,4.2,0),(19.45,3.0,0),(21.2,11.0,0),(26.4,18.9 if 0 else 19.3,0)],label='一籃麵包',key='bbread',make=M(bask('b',7,.72)))
    p('bgrape',[(18.0,12.6 if 0 else 11.3,0),(25.9,16.9 if 0 else 14.9,0),(11.6,17.5 if 0 else 17.0,0),(19.4,15.9,0),(13.2,2.2,0) if 0 else (12.7,1.4,0)],label='一籃葡萄',key='bgrape',make=M(bask(WI,20,1.)))
    p('blemon',[(18.7,12.0 if 0 else 14.9,0),(16.0,13.4,0),(22.9,17.5 if 0 else 18.8,0),(3.2,10.6,0),(9.8,18.4,0)],label='一籃檸檬',key='blemon',make=M(bask(LE,14,1.)))
    def capsa(c):
        w.lathe((0,0,0),[(0,0),(.16,0),(.165,.02),(.16,.30),(.165,.32),(.15,.32),(.14,.28),(0,.28)],TW,18,.4,coll=c);r=np.random.default_rng(2)
        for i in range(9):a=i*2.4;q=.042*math.sqrt(i);w.lathe((q*math.cos(a),q*math.sin(a),.26),[(.024,0),(.024,.14+.05*r.random()),(.008,.15),(.008,.22)],LI,8,.3,coll=c)
    p('capsa',[(12.6,17.7 if 0 else 18.3,0),(8.15,13.9 if 0 else 14.0,0),(1.1,7.4,0),(6.1,11.4,0)],label='書卷筒',key='capsa',make=M(capsa))
    def braz(c):
        w.lathe((0,0,.34),[(0,0),(.12,.02),(.22,.09),(.25,.14),(.27,.145),(.24,.12),(0,.10)],BZ,20,.4,coll=c)
        for i in range(3):a=i*2.094;Q.tube(curve([(.19*math.cos(a),.19*math.sin(a),.42),(.22*math.cos(a),.22*math.sin(a),.24),(.15*math.cos(a),.15*math.sin(a),.12),(.21*math.cos(a),.21*math.sin(a),0)],3),(.022,.016),BZ,7,c)
        for i in range(8):a=i*2.4;q=.055*math.sqrt(i);w.lathe((q*math.cos(a),q*math.sin(a),.43),[(0,0),(.035,.01),(.03,.05),(0,.055)],(DK,FI)[i%3==1],7,.3,coll=c)
    p('braz',[(6.9,1.5,0),(12.8,9.0 if 0 else 8.8,0),(13.4,18.3 if 0 else 17.2,0),(1.5,16.9 if 0 else 15.2,0),(25.9,17.9,0)],label='三腳火盆',key='braz',make=M(braz))
    # ---------- 門框、天空、光 ----------
    for g in Q.gates():
        A,B_=g[7:];wide=g[2]-g[1]>2.5
        if not g[6]:Q.case(g,TW if wide or 4 in(A,B_) else WM,WM,.14,.20)
        else:
            f=(lambda u,v,z:(u,v,z)) if g[0]=='x' else (lambda u,v,z:(v,u,z));on=A if Q.on(A) else B_;bb=HALLS[on]['b'];e=g[3]+(-g[4]/2 if (bb[2]+bb[3]<0) else 0);c0=(g[1]+g[2])/2;sg=-1 if (g[0]=='x' and bb[1]<g[3]-.01 and bb[3]<=g[3]) or (g[0]=='y' and bb[2]<=g[3]) else 1;v=g[3]+sg*g[4]/2;rot={('x',-1):0,('x',1):180,('y',-1):-90,('y',1):90}[(g[0],sg)];S_=lambda a,b_,c:(a,b_,c) if g[0]=='x' else (b_,a,c);W_=g[2]-g[1]
            with w.obj('木造大門',rot):
                for s in(-1,1):
                    w.box(f(c0+s*W_/4,v+sg*.035,g[5]/2),S_(W_/2-.01,.07,g[5]),TW,1.,bev=.01);w.box(f(c0+s*(W_/2+.07),v+sg*.05,g[5]/2),S_(.16,.12,g[5]),WM,.8,bev=.015)
                    for z in(.3,1.2,2.05):w.box(f(c0+s*W_/4,v+sg*.08,z),S_(W_/2-.08,.02,.08),BZ,.5,bev=.004,col=False)
                w.box(f(c0,v+sg*.06,g[5]+.09),S_(W_+.34,.16,.20),WM,.8,bev=.02)
    Q.sky(0,(S0,S0,(S0,S1,S0),S0),hw,1.6,4.15,.165);Q.sky(1,(S0,S0,S1,S0),(4.2,HE,4.2,HW),1.6,4.15,.165)
    w.light('SUN',(0,0,14),5.6,(1.,.90,.72),.010,(45,0,33));w.sky((.60,.76,1.),1.2)
    p('',[],1.,key='tool',make=w.tool)
    return Q.done((7.0,3.4),(7.,3.6,1.6))
VW=[((2.9,3.0,1.7),(9.5,8.6,1.4)),((13.2,.7,1.8),(2,9.5,1.6)),((17.6,1.4,1.8),(17.0,19,2.4)),((16.6,19.0 if 0 else 16.9,1.7),(19.4,4,1.4)),((3.4,12.9,1.7),(3.6,20,1.9)),((1.0,19.2 if 0 else 16.9,1.9),(6.3,13.2,1.3)),((8.1,13.0,1.8),(12.6,19.6,1.2)),((13.3,19.2,2.0),(8,13.2,1.2)),((21.0,8.9,1.9),(26.6,1.2,1.1)),((26.4,.8 if 0 else 4.2,1.9),(21.2,9.0,1.0)),((20.9,10.6,1.8),(26,18.6,1.1)),((26.3,19.2,1.9),(21.6,11.6,1.1)),((7.0,3.2,.35),(8.2,9,2.4)),((7,11.5,2.2),(7,3,1.6))]
if __name__=='__main__':main(build,VW,'m10')
