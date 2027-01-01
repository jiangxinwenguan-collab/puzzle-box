"""平面遊戲的主體物件（砲塔、機器人、車、坦克、金幣、房子、島上建築、城堡、壽司…）。
python3 toys.py 名稱,…|all 輸出資料夾 [取樣]；再跑 toys_pack.py 併成 scene/o-*.webp 並寫登記表 app/28x1c-fx-photo-list2.js。
每個造型：@toy('登記代號', 格子像素, 影格, ext=半高, tilt=往下看幾度, cy=中心偏移, dye=1 可換色, ids=(…), fit=1 對齊舊圖外框)；函式參數 f＝0～1 的影格、k＝第幾款。
座標：x 右、-y 朝鏡頭、z 上。可換色的零件用 TN()。"""
from pk import *
T={}
def toy(key,px,n=1,ids=(None,),**o):
    def g(fn):T[fn.__name__]=(key,px,n,ids,o,fn);return fn
    return g
TC_='#fefefe'
def TN(ro=.3,coat=.5,**k):m=mat(TC_,ro=ro,coat=coat,key=('tint',ro,coat),**k);m['tn']=1;return m
def paint(c,ro=.28,coat=.6,**k):return mat(c,ro=ro,coat=coat,noise_=k.pop('n',.05),nsc=3,dirt=k.pop('dirt',.45),bevel=k.pop('bevel',.012),**k)
STL=lambda c='#8a93a6',ro=.34,**k:mat(c,ro=ro,me=.85,noise_=.14,nsc=7,dirt=.55,bevel=.012,**k)
GUN=lambda:mat('#3a414f',ro=.38,me=.8,noise_=.18,nsc=6,dirt=.5,bevel=.012)
BRS=lambda c='#d9a044':mat(c,ro=.24,me=.95,noise_=.10,nsc=6,dirt=.5,bevel=.01)
RUB=lambda:mat('#1c1d22',ro=.72,noise_=.15,dirt=.3)
GLW=lambda c,e=1:mat(c,em=min(e,1.3),ro=.3,sat=1)
GLS=lambda c='#1c2a3c':mat(c,ro=.05,coat=1)
WD=lambda c='#a06a3c',sc=.8:mat(c,tex='weathered_planks',sc=sc,ro=.6,mix=.25,dirt=.4)
IV=lambda c='#f4ead4':paint(c,.4,.3)
def pol(r,a,z=0):return(r*math.cos(a),-r*math.sin(a),z)
def bolts(r,n,z,m,s=.022,c=(0,0),rot=0):[lathe([(s,0),(s,.012),(s*.6,.02),(0,.022)],m,(c[0]+r*math.cos(rot+i/n*TAU),c[1]+r*math.sin(rot+i/n*TAU),z),n=6,smooth=False) for i in range(n)]
def grp(fn,loc=(0,0,0),rz=0,rx=0,ry=0,s=1):
    """fn 裡做出來的東西整組移動旋轉"""
    old=set(bpy.data.objects);fn();bpy.context.view_layer.update();M=Matrix.Translation(loc)@Matrix.Rotation(R(rz),4,'Z')@Matrix.Rotation(R(ry),4,'Y')@Matrix.Rotation(R(rx),4,'X')@Matrix.Scale(s,4)
    for o in [o for o in bpy.data.objects if o not in old]:o.matrix_world=M@o.matrix_world
def wheel(c,r,w,rim,n=5,rx=(90,0,0)):
    def f():
        lathe([(r*.62,-w/2),(r*.9,-w/2),(r,-w*.32),(r,w*.32),(r*.9,w/2),(r*.62,w/2)],RUB(),n=36,cap=False);lathe([(0,-w*.3),(r*.64,-w*.3),(r*.64,w*.42),(r*.56,w*.46),(r*.5,w*.2),(r*.2,w*.24),(r*.16,w*.46),(0,w*.48)],rim,n=30)
        for i in range(n):a=i/n*TAU;box((r*.34*math.cos(a),r*.34*math.sin(a),w*.3),(r*.34,r*.13,w*.14),rim,.01,(0,0,math.degrees(a)))
    grp(f,c,rx=rx[0],rz=rx[2])
# ---------- 六角塔防的砲塔（A＝朝向，16 個方向） ----------
HC=['#0781ee','#ff6205','#ff1624','#31c0ff','#8642ff','#3ab410','#2240e8','#e8a020','#58b8ff','#f0b428']
def base(c):
    lathe([(0,-.44),(.50,-.44),(.50,-.37),(.45,-.33),(.45,-.27),(.40,-.24),(0,-.24)],GUN(),n=40);torus((0,0,-.30),.455,.022,paint(c),n=48,k=8);bolts(.475,10,-.372,BRS())
def tur(k):
    c=HC[k];P=paint(c);S=STL();G=GUN();B=BRS()
    if k==0:
        o=ball((-.06,0,-.05),(.36,.34,.27),P);box((-.30,0,.0),(.24,.46,.26),G,.05);box((.02,0,.20),(.34,.20,.08),P,.03)
        for s in(-1,1):
            cyl((.44,s*.15,.02),.085,.60,S,(0,90,0),.01);cyl((.30,s*.15,.02),.115,.26,G,(0,90,0),.02);cyl((.78,s*.15,.02),.12,.15,B,(0,90,0),.02);cyl((.858,s*.15,.02),.06,.01,mat('#08080c'),(0,90,0),0)
            for i in range(4):torus((.50+i*.05,s*.15,.02),.092,.012,G,(0,90,0),n=20,k=6)
        ball((-.06,0,.26),.07,GLW('#7fe6ff',3));torus((-.06,0,.235),.08,.02,B)
    elif k==1:
        for s in(-1,1):box((-.02,s*.34,-.10),(.42,.09,.38),G,.03,top=(.6,1));cyl((-.02,s*.39,-.02),.10,.05,B,(90,0,0),.015)
        grp(lambda:(lathe([(0,-.34),(.16,-.33),(.28,-.24),(.31,-.05),(.29,.25),(.30,.42),(.36,.45),(.36,.57),(.27,.57),(.25,.40),(.22,.1),(0,.05)],P,n=40),torus((0,0,.02),.31,.03,B,n=40),torus((0,0,.51),.345,.045,B,n=40),ball((0,0,.30),.20,mat('#14141c',ro=.4)),ball((0,0,-.36),.07,B)),(-.06,0,.02),ry=48)
    elif k==2:
        box((-.05,0,-.14),(.84,.44,.12),G,.03)
        for s in(-1,1):
            y=s*.21;cyl((-.02,y,.14),.15,.70,IV(),(0,90,0),.02);lathe([(.15,0),(.145,.08),(.10,.22),(.03,.33),(0,.35)],P,(.33,y,.14),(0,90,0));cyl((.08,y,.14),.155,.09,P,(0,90,0),.01);cyl((-.38,y,.14),.11,.08,G,(0,90,0),.02)
            for a in(0,90,180,270):box((-.34,y+math.cos(R(a))*.19,.14+math.sin(R(a))*.19),(.20,.14,.022),P,.008,(a,0,0),top=(1,1))
        box((-.05,0,.12),(.2,.1,.34),G,.03)
    elif k==3:
        I=mat('#7fd8ff',ro=.06,tr=.55,coat=1);I2=mat('#c8f2ff',ro=.1,coat=1,ss=.6)
        for i in range(7):
            a=i*TAU/6+.3;h=(.62,.50,.70,.46,.58,.52,1.02)[i];r=.13 if i<6 else .19;x,y=(.27*math.cos(a),.27*math.sin(a)) if i<6 else(0,0);lathe([(r*.8,0),(r,h*.35),(r*.86,h*.68),(0,h)],(I,I2)[i%2 if i<6 else 0],(x,y,-.28),(0,0,i*23),n=6,smooth=False).rotation_euler=(R(-20*math.sin(a)) if i<6 else 0,R(20*math.cos(a)) if i<6 else 0,i)
        ball((0,0,-.05),.16,GLW('#5fd0ff',2.5))
    elif k==4:
        lathe([(.24,-.24),(.16,-.14),(.13,.2),(.09,.42)],G,n=24)
        for i in range(5):torus((0,0,-.14+i*.13),.32-.042*i,.046,BRS('#e0904a'),n=44,k=10)
        ball((0,0,.60),.21,GLW(c,2.2));ball((0,0,.60),.225,mat('#c8a8ff',ro=.03,tr=.9));lathe([(.10,.38),(.16,.42),(.12,.47)],B,n=24)
        for i in range(3):a=i*2.1+.4;tube([(.14*math.cos(a)*t*1.9,.14*math.sin(a)*t*1.9,.60-.35*t+.06*math.sin(t*9)) for t in(.75,.9,1.1,1.3,1.5)],.012,GLW('#e8d8ff',8),n=4)
    elif k==5:
        gl=mat('#7ae83a',ro=.03,tr=.75,coat=1);lathe([(0,-.42),(.24,-.40),(.40,-.20),(.43,0),(.36,.22),(.20,.36),(.14,.46),(.14,.58)],gl,(0,0,.02));lathe([(0,-.38),(.22,-.36),(.37,-.18),(.395,0),(.35,.10),(0,.10)],mat('#58d020',em=.5,ro=.2),(0,0,.02));torus((0,0,.60),.155,.04,B)
        for p,r in(((.06,.03,.72),.10),((-.08,-.04,.86),.075),((.05,-.02,.98),.05),((-.15,-.28,.02),.05),((.16,-.3,-.1),.035),((.02,-.34,.08),.028)):ball(p,r,mat('#a8ff5a',ro=.05,tr=.4,em=.35))
        for s in(-1,1):torus((0,0,-.10),.425,.02,B)
    elif k==6:
        W=WD('#8a5a30',.5);ball((-.14,0,-.10),(.28,.26,.22),P);box((.16,0,.08),(1.24,.11,.16),W,.03);box((.16,0,.165),(1.1,.05,.02),S,.005)
        for s in(-1,1):tube([(.58,0,.13),(.56,s*.22,.14),(.44,s*.44,.14),(.16,s*.70,.14)],[.055,.05,.042,.025],STL('#aab4c8'),n=10);tube([(.16,s*.70,.14),(-.20,0,.17)],.011,mat('#f4ecd8'),n=6);ball((.16,s*.70,.14),.035,B)
        tube([(-.22,0,.20),(.84,0,.20)],.024,W);lathe([(.075,0),(.05,.10),(0,.24)],STL('#d8e4f4',.15),(.80,0,.20),(0,90,0),n=4,smooth=False);[box((-.18,0,.20),(.16,.012,.14),P,0,(a,0,0)) for a in(0,90)];cyl((-.34,0,.06),.07,.34,B,(90,0,0),.01)
    elif k==7:
        W=WD('#b02c1e',.5);lathe([(.40,-.30),(.50,-.10),(.52,.02),(.50,.14),(.40,.32)],P,n=40);cyl((0,0,.325),.41,.03,mat('#f6ead0',ro=.6,noise_=.08),b=.01);[torus((0,0,z),.425,.035,B) for z in(-.28,.30)]
        for i in range(14):a=i/14*TAU;ball((.475*math.cos(a),.475*math.sin(a),.22),.025,B,n=10)
        for s in(-1,1):tube([(s*.05,-.14,.42),(s*.50,.20,.66)],.026,WD('#c89058'));ball((s*.05,-.14,.42),.07,mat('#e8342a',ro=.6))
        torus((0,0,.335),.14,.012,mat('#d83a2a'))
    elif k==9:
        lathe([(0,-.38),(.30,-.36),(.47,-.18),(.50,0),(.42,.14),(.38,.18),(.34,.14),(.40,0),(.36,-.14),(0,-.2)],mat('#6a3c20',tex='weathered_planks',sc=.5,ro=.5,mix=.3),n=40);torus((0,0,.17),.40,.05,B)
        for i in range(16):a=i*2.4;r=.055+.082*math.sqrt(i);cyl((r*math.cos(a),r*math.sin(a),.36-r*.55),.115,.04,mat('#f4b62c',ro=.2,me=.9,dirt=.4),(38*math.sin(a)*-1,38*math.cos(a),0),.012)
        for i in range(3):lathe([(0,0),(.07,.05),(.05,.10),(0,.10)],mat(('#ff3a5a','#3ae08a','#4ab0ff')[i],ro=.05,coat=1),((-.14,.16,.02)[i],(-.2,-.1,.14)[i],.28),n=6,smooth=False)
def gun(k,f):
    base(HC[k]);M=f*360 if k in(0,1,2,6) else 0;grp(lambda:tur(k),rz=-M)
def hxg(ids,n):
    def fn(f,k):gun(ids[k],f)
    return fn
toy('hxgun',132,16,ids=('k0','k1','k2','k6'),ext=1.04,tilt=35.5,cy=.10)(lambda f,k:gun((0,1,2,6)[k],f));T['gunA']=T.pop('<lambda>')
toy('hxgun',132,1,ids=('k3','k4','k5','k7','k9'),ext=1.04,tilt=35.5,cy=.10)(lambda f,k:gun((3,4,5,7,9)[k],f));T['gunB']=T.pop('<lambda>')
@toy('hxgun',132,8,ids=('k8',),ext=1.04,tilt=35.5,cy=.10)
def gunC(f,k):
    base(HC[8]);lathe([(.20,-.25),(.12,-.1),(.08,.24)],STL(),(0,.06,0),n=24);ball((0,-.10,.28),.13,BRS());cyl((0,.04,.28),.09,.26,GUN(),(90,0,0),.02)
    for i in range(4):
        a=i*90+f*90;grp(lambda:sheet(lambda u,v:(.10+u*.62,-.10+(v-.5)*.10*(1-u)+.0,(v-.5)*(.14+.30*math.sin(u*2.6))+.06*u),12,6,(paint(HC[8]),IV('#f8f6ee'))[i%2],.03),(0,-.06,.28),ry=a)
@toy('t9gn',120,16,ids=('k0','k1','k2'),ext=1.0,tilt=41,cy=0)
def gunD(f,k):
    c=('#18a4f4','#ff8a14','#ff3448')[k];base(c);grp(lambda:tur((0,1,2)[k]),rz=-f*360)
# ---------- 格子機甲 ----------
@toy('t7mc',150,8,ids=('k0','k1','k2'),ext=1.0,tilt=15,cy=0)
def mech(f,k):
    c=('#3a92f4','#ff8a24','#a864f0')[k];P=paint(c);P2=paint({'#3a92f4':'#1c4f9a','#ff8a24':'#a84a10','#a864f0':'#5a2a9a'}[c]);S=STL();G=GUN();B=BRS();a=f*TAU;up=.025*math.sin(a)
    for s in(-1,1):
        h=.03*max(0,math.sin(a+(0 if s>0 else math.pi)));x=s*.24
        box((x,-.06,-.80+h),(.30,.46,.16),P,.05,top=(.86,.8));box((x,-.27,-.84+h),(.26,.10,.08),S,.02);cyl((x,0,-.60+h*.6),.085,.30,S,b=.02);box((x,-.06,-.56+h*.6),(.22,.22,.24),P2,.05);ball((x,-.02,-.40+up*.5),.115,G);torus((x,-.02,-.40+up*.5),.10,.02,B,(0,90,0))
    def body():
        cyl((0,0,-.33),.20,.14,G,b=.03);box((0,0,-.02),(.74,.50,.50),P,.10,top=(1.10,1.05));box((0,-.22,-.02),(.42,.14,.32),P2,.05);cyl((0,-.30,-.02),.11,.05,B,(90,0,0),.015);cyl((0,-.325,-.02),.08,.02,GLW('#fff09a',3.5),(90,0,0),.005);[box((s*.26,-.25,.10),(.10,.05,.03),GLW('#ff5a3a',3),.008) for s in(-1,1)]
        box((0,.28,.04),(.44,.18,.40),G,.05);[cyl((s*.13,.34,.28),.06,.20,S,b=.015) for s in(-1,1)]
        cyl((0,-.02,.28),.12,.08,G,b=.01);box((0,-.03,.46),(.42,.36,.30),P,.09,top=(.86,.86));box((0,-.19,.47),(.34,.08,.13),GLS(),.03);[ball((s*.085,-.225,.475),(.045,.02,.035),GLW('#7ff6ff',6)) for s in(-1,1)];box((0,-.205,.365),(.18,.05,.05),S,.01);[cyl((s*.235,-.02,.47),.07,.06,B,(0,90,0),.015) for s in(-1,1)];cyl((.10,.06,.72),.012,.24,S,b=0);ball((.10,.06,.85),.035,GLW('#ff3a2a',4))
        for s in(-1,1):ball((s*.47,0,.14),.17,P);torus((s*.47,0,.14),.165,.02,B,(0,70*s,0));box((s*.50,0,.245),(.24,.30,.07),P2,.03,(0,s*14,0))
        y=-.06;cyl((-.52,y,-.10),.07,.26,G,(20,6,0),.01);box((-.54,y-.10,-.28),(.19,.22,.22),P,.05);[tube([(-.54+d,y-.14,-.38),(-.54+d*1.5,y-.20,-.47),(-.54+d*.7,y-.24,-.54)],.03,S) for d in(-.07,.07)]
        if k==0:  # 拳套
            cyl((.52,y,-.10),.07,.26,G,(20,-6,0),.01);ball((.55,y-.18,-.22),(.20,.22,.20),paint('#f03a2a'));box((.55,y-.02,-.20),(.26,.10,.26),IV(),.03);torus((.55,y-.10,-.21),.17,.025,B,(90,0,0))
        elif k==1: # 火砲
            grp(lambda:(cyl((0,0,0),.13,.62,S,b=.02),cyl((0,0,.28),.17,.14,B,b=.03),cyl((0,0,.352),.11,.01,mat('#0a0a0e'),b=0),cyl((0,0,-.16),.165,.22,P2,b=.04),[torus((0,0,.02+i*.06),.135,.014,G) for i in range(3)]),(.52,-.16,.30),rx=72,rz=6)
        else:     # 磁鐵
            cyl((.52,y,-.06),.07,.26,G,(40,-6,0),.01);R_=paint('#f03030');tube([(.34,-.28,.34)]+[(.55+.21*math.cos(t),-.28,.02+.21*math.sin(t)) for t in[math.pi+i*math.pi/12 for i in range(13)]]+[(.76,-.28,.34)],.075,R_,n=14);[cyl((x,-.28,.36),.08,.13,S,b=.015) for x in(.34,.76)]
    grp(body,(0,0,up))
# ---------- 坦克、大砲、發條人偶 ----------
@toy('t9tk',190,6,ids=(None,),ext=1.0,tilt=7,cy=0)
def tank(f,k):
    P=paint('#1a9af0');S=STL();G=GUN();B=BRS()
    L=[];w,h,r=.70,.20,.20
    N=44
    for i in range(N):
        t=(i/N+f/N*4)%1*(4*w+TAU*r)
        if t<2*w:x,z,a=-w+t,r,0
        elif t<2*w+math.pi*r:q=(t-2*w)/r;x,z,a=w+r*math.sin(q),r*math.cos(q),q
        elif t<4*w+math.pi*r:x,z,a=w-(t-2*w-math.pi*r),-r,math.pi
        else:q=(t-4*w-math.pi*r)/r;x,z,a=-w-r*math.sin(q),-r*math.cos(q),math.pi+q
        for y in(-.30,.30):box((x,y,z-.68),(.072,.26,.05),G,.012,(0,math.degrees(a),0))
    box((0,0,-.68),(1.5,.34,.24),mat('#23262e',ro=.6),.1)
    for x in(-.68,-.34,0,.34,.68):
        r_=.145;lathe([(0,0),(r_,0),(r_,.05),(r_*.8,.07),(r_*.6,.03),(r_*.28,.04),(r_*.24,.09),(0,.1)],S,(x,-.40,-.68),(90,f*120*0,0),n=30);bolts_=[ball((x+r_*.45*math.cos(a+f*TAU),-.45,-.68+r_*.45*math.sin(a+f*TAU)),.016,B,n=8) for a in[j/5*TAU for j in range(5)]]
    box((0,0,-.38),(1.42,.84,.20),P,.06,top=(.9,.86));[box((s*.56,-.40,-.44),(.30,.08,.12),P,.03) for s in(-1,1)];lathe([(0,-.28),(.50,-.28),(.47,-.10),(.34,.06),(.18,.12),(0,.13)],P,n=44);torus((0,0,-.27),.49,.03,G)
    cyl((0,0,.36),.125,.62,S,b=.02);torus((0,0,.14),.15,.045,B);torus((0,0,.38),.135,.03,B);lathe([(.13,.58),(.19,.62),(.20,.80),(.16,.83),(.11,.80),(.10,.6)],B,n=36);cyl((0,0,.70),.11,.2,mat('#0a0b10'),b=0)
    ball((0,-.36,-.12),.085,GLW('#fff3b0',5));torus((0,-.34,-.12),.10,.025,B,(75,0,0));[(cyl((s*.50,-.43,-.34),.065,.05,B,(90,0,0),.012),cyl((s*.50,-.457,-.34),.048,.012,GLW('#ffe9a0',5),(90,0,0),0)) for s in(-1,1)];bolts(.42,12,-.19,B,.018);box((.34,.1,.0),(.12,.12,.10),G,.02)
@toy('t11cn',220,1,ids=('k0','k1','k2','k3','k4','k5'),ext=1.24,tilt=34.4,cy=.02,dye=1)
def cannon(f,k):
    P=TN();S=GUN();B=BRS();W=WD('#7a4a28',.5);z0=-.24
    box((0,-.10,-.36+z0),(.84,.92,.32),P,.07);[box((s*.37,-.02,-.10+z0),(.13,.56,.46),P,.05,top=(1,.6)) for s in(-1,1)];box((0,-.57,-.30+z0),(.60,.05,.11),B,.02);bolts(.0,1,-.2,B)
    for s in(-1,1):
        x=s*.66;c=(x,-.12,-.46+z0);grp(lambda:(torus((0,0,0),.36,.07,W,n=48),torus((0,0,0),.405,.045,S,n=48),cyl((0,0,0),.12,.26,B,b=.02),[box((.19*math.cos(a),.19*math.sin(a),0),(.34,.06,.07),W,.01,(0,0,math.degrees(a))) for a in[i/6*TAU for i in range(6)]]),c,ry=90)
    def tube_(r,L,fl=1.0):
        pr=[(0,-.34),(r*.3,-.33),(r*.34,-.28),(r*.2,-.24),(r*.7,-.22),(r*1.02,-.08),(r*1.06,.1),(r*.98,L*.5),(r*.92*fl,L*.86),(r*1.16*fl,L*.9),(r*1.18*fl,L),(r*.72*fl,L),(r*.66*fl,L*.8),(0,L*.78)];lathe(pr,S,n=44)
        for z,q in((.0,1.08),(.34,1.05),(L*.94,1.2*fl)):torus((0,0,z),r*q,r*.14,B,n=44)
        ball((0,0,-.36),r*.3,B)
    R_=((.27,1.06,1),(.17,1.06,1),(.17,.98,1),(.17,1.45,1),(.24,1.06,1.3),(.27,1.06,1))[k];XS=((0,0),) if k not in(1,2) else (((-.24,0),(.24,0)) if k==1 else ((0,-24),(0,0),(0,24)))
    for x,a in XS:grp(lambda:tube_(*R_),(x,-.10,.06+z0),rx=-58.5,rz=-a)
    if k==4:cyl((0,-.56,.10+z0),.19,.76,mat('#ff4a2a',ro=.3,coat=.6),(0,90,0),.08);[torus((s*.17,-.56,.10+z0),.195,.03,B,(0,90,0)) for s in(-1,1)]
    if k==5:poly([(.26*(1 if i%2==0 else .5)*math.sin(i/10*TAU),.26*(1 if i%2==0 else .5)*math.cos(i/10*TAU)) for i in range(10)],mat('#ffd23a',ro=.2,me=.8),.1,(0,-.62,.16+z0),b=.02)
@toy('t10rb',170,8,ids=('d0','d1','d2','d3'),ext=1.12,tilt=30,cy=0)
def doll(f,k):
    C=mat('#c8702e',ro=.26,me=.9,noise_=.22,nsc=5,dirt=.6,bevel=.01);B=BRS();S=GUN();W=IV('#f8e6c4');t=f*TAU;up=.02*math.sin(t*2)
    def b():
        for s in(-1,1):cyl((s*.17,0,-.61),.06,.22,S,b=.01);[torus((s*.17,0,-.68+i*.05),.066,.012,B,n=20,k=6) for i in range(3)];box((s*.17,-.06,-.78),(.25,.38,.14),B,.06,top=(.85,.8));tube([(s*.34,0,-.08),(s*.46,-.03,-.20),(s*.50,-.10,-.32)],.055,S);ball((s*.51,-.12,-.38),.10,B);ball((s*.37,0,-.06),.09,C)
        lathe([(0,-.54),(.34,-.54),(.40,-.46),(.40,-.1),(.34,.06),(.20,.12),(0,.13)],C,n=44);torus((0,0,-.50),.395,.035,B);torus((0,0,.05),.35,.03,B);[ball((.405*math.cos(a),.405*math.sin(a),-.40),.022,B,n=8) for a in[i/14*TAU for i in range(14)]]
        cyl((0,-.385,-.22),.17,.05,S,(90,0,0),.01);grp(lambda:(lathe([(0,0),(.15,0),(.15,.04),(.06,.04),(.05,.07),(0,.07)],B,n=30),[box((.155*math.cos(a),.155*math.sin(a),.02),(.05,.045,.04),B,.006,(0,0,math.degrees(a))) for a in[i/10*TAU for i in range(10)]]),(0,-.41,-.22),rx=90,ry=-math.degrees(t))
        cyl((0,0,.15),.12,.08,S,b=.01);ball((0,0,.42),(.40,.36,.32),W);lathe([(.415,-.02),(.42,.06),(.36,.24),(.22,.34),(0,.38)],C,(0,0,.48),s=(1,.92,1),n=44);torus((0,0,.47),.415,.03,B).scale=(1,.92,1);[ball((.43*math.cos(a),.395*math.sin(a),.47),.02,S,n=8) for a in[i/12*TAU for i in range(12)]]
        for s in(-1,1):cyl((s*.15,-.335,.38),.10,.06,B,(90,0,0),.015);cyl((s*.15,-.365,.38),.072,.03,GLW('#58e8ff',3.5),(90,0,0),.01);ball((s*.15,-.385,.38),.03,mat('#0c2030',ro=.1))
        tube([(-.08,-.335,.235),(0,-.345,.215),(.08,-.335,.235)],.014,mat('#3a1c10'));[ball((s*.27,-.27,.28),(.05,.03,.035),mat('#e8806a',ro=.6)) for s in(-1,1)];cyl((0,0,.90),.02,.12,S,b=0);ball((0,0,.98),.07,GLW('#ff3a2a',2))
        cyl((0,.50,-.10),.04,.28,S,(90,0,0),.005);grp(lambda:([torus((s*.16,0,0),.12,.04,B,n=30) for s in(-1,1)],cyl((0,0,0),.07,.09,B,b=.02)),(0,.68,-.10),rx=90,ry=math.degrees(t))
    grp(b,(0,0,-.12+up),rz=(45,-45,-135,135)[k])
# ---------- 車 ----------
@toy('t2bs',640,1,ext=1.02,tilt=6,dye=1)
def bus(f,k):
    P=TN(.16,1);S=STL('#c8ced8');G=GLS('#16202c');K=mat('#22242a',ro=.6);x0=.98
    box((0,0,.03),(1.96,.66,.66),P,.11,sub=0);box((0,0,-.27),(1.94,.64,.10),K,.03);box((0,-.005,-.16),(1.965,.664,.035),mat('#fff6e0',ro=.3,coat=.6),.01);box((0,-.005,.375),(1.5,.5,.05),mat('#f2f0e8',ro=.4),.02)
    for i in range(4):
        x=-.62+i*.40;box((x,-.325,.13),(.345,.03,.27),K,.03);box((x,-.338,.13),(.315,.02,.24),G,.03);box((x,-.349,.155),(.315,.006,.008),S,.002);[ball((x+q,-.30,.07),(.055,.03,.06),mat(c,ro=.7)) for q,c in((-.07,'#5a4030'),(.08,'#c89a6a'))][:0]
    box((.90,-.325,.06),(.14,.03,.42),K,.02);box((.90,-.338,.06),(.11,.02,.38),G,.02);box((.985,0,.12),(.03,.54,.30),G,.03)
    for x in(-.60,.60):
        lathe([(.0,0),(.215,0),(.215,.03),(0,.03)],mat('#14151a',ro=.8),(x,-.315,-.30),(90,0,0));torus((x,-.335,-.30),.20,.02,P,(90,0,0));wheel((x,-.33,-.315),.165,.11,S)
    for z in(-.05,):box((-.975,-.2,z),(.03,.08,.10),mat('#ff2a20',em=1.5),.01)
    cyl((.975,-.24,-.10),.055,.05,mat('#fff6d0',em=2),(0,90,0),.01);box((.96,0,-.27),(.10,.66,.08),S,.02);box((-.96,0,-.27),(.10,.66,.08),S,.02);box((1.0,-.36,.20),(.03,.05,.12),K,.01);[box((-.62+i*.4,-.338,-.06),(.03,.008,.02),S,.002) for i in range(4)];box((.0,-.336,-.235),(.5,.01,.03),S,.003)
@toy('t6ca',190,1,ids=('b0','b1'),ext=1.06,tilt=31.5,dye=1)
def car(f,k):
    P=TN(.14,1);S=STL('#c8ced8');G=GLS('#1a2838');K=mat('#23252b',ro=.6)
    if k==0:
        box((0,0,-.14),(1.72,.86,.26),P,.10,sub=0);box((-.06,0,.10),(1.0,.76,.28),G,.07,top=(.72,.80));box((-.06,0,.235),(.70,.60,.05),P,.03);[box((-.06+x,s*.345,.10),(.05,.07,.25),P,.01,(s*16,0,0)) for x in(-.08,) for s in(-1,1)];box((.60,0,-.01),(.44,.70,.05),P,.02,(0,4,0))
        box((.855,0,-.19),(.05,.5,.10),K,.02);[(ball((.83,s*.31,-.12),(.05,.09,.06),mat('#fff8dc',em=2)),box((-.855,s*.30,-.10),(.03,.18,.07),mat('#ff2418',em=1.2),.01)) for s in(-1,1)];box((.84,0,-.27),(.08,.84,.07),K,.02);box((-.84,0,-.27),(.08,.84,.07),K,.02);[box((.30,s*.47,.06),(.06,.10,.06),P,.02) for s in(-1,1)];[box((-.1+x,-.433,-.06),(.10,.01,.02),S,.003) for x in(0,.42)]
        for x in(-.52,.54):wheel((x,-.41,-.27),.175,.14,S)
    else:
        W=IV('#f6f4ee');box((-.30,0,.16),(1.16,.84,.84),W,.04);[box((-.84+i*.155,-.425,.16),(.02,.012,.76),STL('#b8bcc4',.5),.003) for i in range(8)];box((-.30,0,.60),(1.10,.78,.03),STL('#d8dade',.5),.01);box((-.30,-.432,.16),(.66,.008,.26),P,.02)
        box((.56,0,-.02),(.52,.80,.48),P,.08);box((.60,0,.22),(.34,.70,.26),P,.06,top=(.7,.9));box((.765,0,.16),(.06,.64,.22),G,.03,(0,-14,0));box((.60,-.395,.14),(.24,.03,.20),G,.03);box((0,0,-.30),(1.70,.60,.10),K,.02);box((.82,0,-.22),(.08,.82,.10),S,.02);[ball((.815,s*.31,-.08),(.04,.08,.06),mat('#fff8dc',em=2)) for s in(-1,1)];box((.825,0,-.07),(.02,.36,.12),K,.01);box((.52,-.45,.18),(.04,.07,.14),K,.02)
        for x in(-.62,-.30,.54):wheel((x,-.38,-.30),.18,.16,S)
@toy('t8mw',110,4)
def mower(f,k):
    P=paint('#e83428');S=STL();K=GUN();box((0,.1,0),(.95,.9,.34),P,.10,top=(.9,.86));box((0,.05,.25),(.50,.50,.20),K,.05);[cyl((0,.05+i*.1-.15,.37),.03,.4,S,(0,90,0),.005) for i in range(4)];box((0,-.30,.14),(.16,.24,.05),IV(),.02);[(cyl((s*.30,-.36,.05),.08,.06,BRS(),(90,0,0),.01),cyl((s*.30,-.395,.05),.06,.02,GLW('#fff0a0',4),(90,0,0),0)) for s in(-1,1)]
    for s in(-1,1):
        for y in(-.26,.42):grp(lambda:wheel((0,0,0),.25,.22,BRS()),(s*.62,y,-.12),rz=90)
    def reel():
        for i in range(6):
            a=i/6*TAU;tube([(-.55+j*.11,.17*math.cos(a+j*.28),.17*math.sin(a+j*.28)) for j in range(11)],.026,STL('#d8e2f0',.18))
        cyl((0,0,0),.05,1.1,K,(0,90,0),0);[cyl((s*.56,0,0),.19,.04,K,(0,90,0),.01) for s in(-1,1)]
    grp(reel,(0,-.52,-.16),rx=-f*60);box((0,-.50,.06),(1.14,.26,.06),P,.02,(18,0,0))
# ---------- 星際戰機（正上方看） ----------
@toy('t8sh',170,5,ext=.96,tilt=0,dye=1)
def ship(f,k):
    W=paint('#eef2fa',.2,.8);P=TN(.18,1);G=GUN();B=BRS();A=(round(f*5)-2)*17
    def b():
        lathe([(0,.84),(.035,.78),(.085,.60),(.13,.32),(.155,.02),(.17,-.30),(.15,-.56),(.10,-.66),(0,-.66)],W,n=36,s=(1,1,1)).rotation_euler=(0,0,0)
        for s in(-1,1):
            def wing(z,pts,m,th):
                o=poly([(s*x,y) for x,y in(pts if s>0 else pts)],m,th,(0,z,0),b=.012);return o
            wing(.03,[(.08,.22),(.20,.12),(.84,-.52),(.84,-.66),(.50,-.62),(.10,-.46)],W,.06);wing(-.01,[(.60,-.28),(.84,-.52),(.84,-.66),(.62,-.64)],P,.07);wing(-.012,[(.20,.02),(.50,-.28),(.50,-.34),(.20,-.08)],P,.05);box((s*.84,.02,-.50),(.045,.10,.42),P,.015)
            tube([(s*.56,-.06,-.52),(s*.56,-.06,.10)],.055,G);tube([(s*.56,-.06,.08),(s*.56,-.06,.42)],.02,STL());ball((s*.56,-.06,.42),.022,GLW('#8ff4ff',5))
            lathe([(.07,-.70),(.10,-.62),(.11,-.44),(.08,-.30),(0,-.26)],G,(s*.20,-.02,0),n=28);torus((s*.20,-.02,-.66),.088,.018,B);ball((s*.20,-.02,-.71),(.06,.06,.05),GLW('#58d8ff',9));box((s*.15,-.12,-.44),(.03,.14,.30),P,.01,(0,0,s*-18),top=(1,1))
            [box((s*(.28+i*.09),-.008,-.24-i*.09),(.006,.02,.26),G,0) for i in range(3)]
        ball((0,-.10,.26),(.085,.10,.24),GLS('#123a6a'));tube([(0,-.20,.30),(0,-.21,.14)],.008,STL());box((0,-.155,-.16),(.10,.05,.28),P,.02);box((0,-.168,-.42),(.05,.03,.14),G,.01)
    grp(b,ry=0,rz=A)   # 機頭朝 +z，相機正對 -y＝正上方看
# ---------- 金幣、齒輪、骰子、炸彈 ----------
@toy('tycoin',96,16,ext=.95,tilt=0)
def coin(f,k):
    G=mat('#ffbe2e',ro=.20,me=.95,dirt=.5,bevel=.012);D=mat('#d88a14',ro=.3,me=.95,dirt=.4)
    def b():
        lathe([(0,-.07),(.70,-.07),(.72,-.10),(.84,-.10),(.88,-.06),(.88,.06),(.84,.10),(.72,.10),(.70,.07),(0,.07)],G,n=64);[box((.882*math.cos(a),.882*math.sin(a),0),(.02,.03,.13),D,.004,(0,0,math.degrees(a))) for a in[i/40*TAU for i in range(40)]]
        for s in(-1,1):
            o=poly([((.44 if i%2==0 else .20)*math.sin(i/10*TAU),(.44 if i%2==0 else .20)*math.cos(i/10*TAU)) for i in range(10)],G,.08,(0,0,s*.075),(90,0,0),b=.03);torus((0,0,s*.075),.60,.016,G);[ball((.66*math.cos(a),.66*math.sin(a),s*.075),.018,G,n=8) for a in[i/24*TAU for i in range(24)]]
    grp(b,rx=90,rz=0);grp(lambda:None);M=Matrix.Rotation(f*math.pi,4,'Z')
    for o in bpy.context.scene.objects:
        if o.type in('MESH','CURVE'):o.matrix_world=M@o.matrix_world
@toy('tygear',110,8,ext=1.0,tilt=0)
def gear(f,k):
    B=mat('#d08a34',ro=.28,me=.9,noise_=.16,nsc=4,dirt=.55,bevel=.014)
    def b():
        N=8;P=[]
        for i in range(N):
            for d,r in((-.25,.70),(-.16,.92),(.16,.92),(.25,.70)):a=(i+d)/N*TAU;P.append((r*math.sin(a),r*math.cos(a)))
        o=poly(P,B,.20,b=.025);h=cyl((0,0,0),.52,.5,B,(90,0,0),0);h.hide_render=True;m=o.modifiers.new('q','BOOLEAN');m.object=h;m.operation='DIFFERENCE';o.modifiers.move(1,0);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me;bpy.data.objects.remove(h)
        torus((0,-.10,0),.60,.03,B,(90,0,0));[box((.33*math.sin(a),0,.33*math.cos(a)),(.14,.14,.46),B,.03,(0,math.degrees(a),0)) for a in[i/4*TAU for i in range(4)]];cyl((0,0,0),.20,.30,GUN(),(90,0,0),.03);ball((0,-.15,0),(.12,.07,.12),GLW('#5fe8ff',1.6));torus((0,-.15,0),.135,.03,BRS(),(90,0,0))
    grp(b,ry=f*45)
@toy('t7di',170,1,ids=('v1','v2','v3','v4','v5','v6'),ext=1.04,tilt=19.5,dye=1)
def dice(f,k):
    v=k+1;o=box((0,0,0),(1.24,1.24,1.24),TN(.2,1),.20);o.modifiers['b'].segments=8;pip=mat('#2a1a22',ro=.12,coat=1)
    Q={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(1,1),(-1,1),(1,-1),(-1,0),(1,0)]}
    for (q,fn) in((v,lambda a,b:((a*.32,-.62,b*.32),(.125,.03,.125))),((v%6)+1 if v%6+1!=7-v else (v+1)%6+1,lambda a,b:((a*.32,b*.32,.62),(.125,.125,.03))),((v+1)%6+1,lambda a,b:((.62,a*.32,b*.32),(.03,.125,.125)))):
        for a,b in Q[q]:c,s=fn(a,b);ball(c,s,pip)
    grp(lambda:None);M=Matrix.Rotation(R(-24),4,'Z')
    for o in bpy.context.scene.objects:
        if o.type=='MESH':o.matrix_world=M@o.matrix_world
@toy('t6bm',150,1,fit=1)
def bomb(f,k):
    ball((0,0,0),.60,mat('#b01824' if 1 else '',ro=.12,coat=1,noise_=.04));cyl((.28,0,.58),.16,.16,GUN(),(0,24,0),.03);torus((.31,0,.65),.15,.03,BRS(),(0,24,0));tube([(.32,0,.66),(.38,0,.84),(.52,0,.92),(.64,0,.84),(.72,0,.90)],.035,mat('#e8d0a0',ro=.9));ball((.73,0,.91),.07,GLW('#ffd060',12))
if __name__=='__main__':
    sys.modules['toys']=sys.modules['__main__']
    import json
    import toys_b,toys_c
    L=list(T) if sys.argv[1]=='all' else sys.argv[1].split(',');O=sys.argv[2];sm=int(sys.argv[3]) if len(sys.argv)>3 else 24;os.makedirs(O,exist_ok=True);SH=[int(x) for x in os.environ.get('SHARD','0/1').split('/')];c=-1
    for nm in L:
        key,px,n,ids,o,fn=T[nm]
        for k in range(len(ids)):
            for i in range(n):
                c+=1;out=f'{O}/{nm}-{k}-{i}'
                if c%SH[1]!=SH[0]:continue
                if os.environ.get('SKIP') and os.path.exists(out+('S.png' if o.get('dye') else '.png')):continue
                try:
                    q=int(px*1.5);s=reset(sm,q,q,'studio',st=.75,bounce=4);s.render.threads_mode='FIXED';s.render.threads=1;s.cycles.max_bounces=4;sun(st=3.0);fn(i/n,k);cam(o.get('tilt',20),ext=o.get('ext',1),cy=o.get('cy',0),yaw=o.get('yaw',0)) if not o.get('fit') else cam(o.get('tilt',20),yaw=o.get('yaw',0),pad=o.get('pad',1.03))
                    if not o.get('dye'):s.render.filepath=out+'.png';bpy.ops.render.render(write_still=True);continue
                    s.view_settings.view_transform='Standard';s.view_settings.look='None';bk=mat('#000000',ro=1,key='BK');bk.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=0;tn=[m for m in bpy.data.materials if m.get('tn')];obs=[x for x in s.objects if x.type in('MESH','CURVE')];keep=[(x,[m for m in x.data.materials]) for x in obs]
                    for x,ms in keep:
                        for j,m in enumerate(ms):
                            if not m.get('tn'):x.data.materials[j]=bk
                    for m in tn:I=m.node_tree.nodes['Principled BSDF'].inputs;m['co']=I['Coat Weight'].default_value;I['Coat Weight'].default_value=0;I['Specular IOR Level'].default_value=0
                    s.render.filepath=out+'D.png';bpy.ops.render.render(write_still=True)
                    for x,ms in keep:
                        for j,m in enumerate(ms):x.data.materials[j]=m
                    for m in tn:I=m.node_tree.nodes['Principled BSDF'].inputs;I['Coat Weight'].default_value=m['co'];I['Specular IOR Level'].default_value=.5;I['Base Color'].default_value=(0,0,0,1)
                    s.render.filepath=out+'S.png';bpy.ops.render.render(write_still=True)
                except Exception as e:
                    import traceback;print('FAIL',nm,traceback.format_exc()[-600:],flush=True);break
        print('OK',nm,flush=True)
