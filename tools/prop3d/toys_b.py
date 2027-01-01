"""平面遊戲物件（二）：房子、島上建築、市區、城門、萌獸的城、壽司。由 toys.py 載入。"""
from toys import *
import random
PLA=lambda c,**k:mat(c,ro=.85,noise_=.07,nsc=5,dirt=.42,**k)
TIL=lambda c,sc=.45:mat(c,tex='roof_09',sc=sc,ro=.7,mix=.12,dirt=.35)
BRK=lambda c='#a8553a',sc=.5:mat(c,tex='rock_wall_10',sc=sc,ro=.85,mix=.15,dirt=.4)
STO=lambda c='#b4aea2',sc=.7:mat(c,tex='rock_wall_10',sc=sc,ro=.9,mix=.25,dirt=.4)
GRS=lambda c='#5a9a34':mat(c,ro=.9,noise_=.35,nsc=14,sheen=.4,dirt=.3)
SNW=lambda:mat('#f4f8ff',ro=.7,ss=.15,noise_=.04)
WHT=lambda:mat('#fbf7ee',ro=.55,dirt=.3)
def leaf(c,r,col='#4c9a30',seed=0):return ball(c,r,mat(col,ro=.8,noise_=.45,nsc=11,sheen=.3,dirt=.5),n=40,disp=.55,ds=.28,seed=seed)
def tree(x,y,s=1,col='#4a9a2c',fr=None,seed=0):
    cyl((x,y,.16*s),.045*s,.34*s,WD('#6a4426',.3),r2=.035*s,b=0)
    for i,(a,b,c,r) in enumerate(((0,0,.50,.24),(.13,.02,.42,.17),(-.13,-.03,.43,.17),(.02,-.12,.40,.16),(.0,.10,.60,.15))):leaf((x+a*s,y+b*s,c*s),r*s,col,seed+i)
    if fr:
        rn=random.Random(seed)
        for i in range(9):a=rn.uniform(-3.0,.2);z=rn.uniform(-.1,.14);ball((x+.25*s*math.cos(a),y+.25*s*math.sin(a),(.46+z)*s),.035*s,mat(fr,ro=.3,coat=.5),n=10)
def roof(w,d,h,z,m,ov=.10,th=.05,c=(0,0),ax='y',cap=None):
    """人字屋頂：屋脊沿 ax；w 寬（斜向）、d 深"""
    def f():
        for s in(-1,1):
            L=math.hypot(w/2+ov,h*(1+2*ov/w));a=math.degrees(math.atan2(h,w/2));box((s*(w/2+ov)/2,0,h/2-h*ov/w+th*.5),(L,d+2*ov,th),m,.012,(0,s*a,0))
        cyl((0,0,h+th*.9),th*.75,d+2*ov+.01,cap or m,(90,0,0),.005,n=12)
    grp(f,(c[0],c[1],z),rz=0 if ax=='y' else 90)
def gable(w,d,h,z,m,c=(0,0),ax='y'):
    grp(lambda:poly([(-w/2,0),(w/2,0),(0,h)],m,d,b=.005),(c[0],c[1],z),rz=0 if ax=='y' else 90)
def win(x,y,z,w,h,rz=0,lit=0,sh=None,fl=0,arch=0):
    """窗：面朝 -y（rz 轉向），中心 (x,y,z)"""
    def f():
        g=GLW('#ffcf6a',1.1) if lit else mat('#5a86a8',ro=.06,coat=1);box((0,0,0),(w,.03,h),g,.004);fr=WHT();[box((s*w/2,-.01,0),(.022,.05,h+.03),fr,.004) for s in(-1,1)];[box((0,-.01,s*h/2),(w+.04,.05,.022),fr,.004) for s in(-1,1)];box((0,-.012,0),(.014,.04,h),fr,.002);box((0,-.012,0),(w,.04,.014),fr,.002);box((0,-.02,-h/2-.018),(w+.07,.08,.022),fr,.005)
        if sh:[box((s*(w/2+.05),-.005,0),(.07,.03,h+.02),paint(sh),.006) for s in(-1,1)]
        if fl:
            box((0,-.05,-h/2-.055),(w+.04,.08,.06),WD('#8a5a30',.3),.008);rn=random.Random(int(x*99+z*77))
            for i in range(7):q=-w/2+w*i/6;leaf((q,-.06,-h/2-.02),.028,'#4a9a38',i);ball((q+rn.uniform(-.01,.01),-.08,-h/2+rn.uniform(-.015,.02)),.021,mat(('#ff4a6a','#ffd04a','#ffffff','#ff8ac0')[i%4],ro=.6),n=8)
    grp(f,(x,y,z),rz=rz)
def door(x,y,z,w,h,c,rz=0,lit=0):
    def f():
        box((0,0,h/2),(w,.04,h),paint(c,.35),.008);[box((0,-.024,h*q),(w*.66,.012,h*.3),paint(c,.35),.006) for q in(.27,.68)];[box((s*(w/2+.012),-.01,h/2),(.028,.06,h+.02),WHT(),.005) for s in(-1,1)];box((0,-.01,h+.012),(w+.06,.06,.03),WHT(),.005);ball((w*.34,-.045,h*.46),.016,BRS(),n=10);box((0,-.09,-.01),(w+.10,.16,.05),STO(),.012)
    grp(f,(x,y,z),rz=rz)
def fence(x0,x1,y,z=0,h=.13):[box((x0+i*(x1-x0)/8,y,z+h/2),(.03,.018,h),WHT(),.006) for i in range(9)];[box(((x0+x1)/2,y+.012,z+q),(x1-x0,.014,.02),WHT(),.003) for q in(h*.3,h*.7)]
HW=['#f8d8a0','#f0a088','#a8d0ec','#fbf0d8','#d0c0ec','#c0e0ac'];HR=['#c8402e','#2f6ca4','#8a4aa8','#3f9a60','#c06a22','#2f6ca4'];RCX=lambda k:HR[(k*5+1)%6]
@toy('t6ho',230,3,ids=tuple(str(i) for i in range(6)),fit=1,tilt=20,yaw=-33)
def house(f,k):
    v=round(f*3);sn,nt=v==1,v==2;W=PLA(HW[k]);R_=SNW() if sn else TIL(RCX(k));dc=('#2f6ca4','#8a3a2a','#3f7a50','#a84a2a','#5a4a9a','#b0582a')[k]
    box((0,0,.05),(1.16,1.06,.10),STO(),.02);box((0,0,.42),(1.08,.98,.66),W,.01);gable(1.08,.98,.52,.75,W);roof(1.08,.98,.52,.75,R_,.12,.07)
    if sn:roof(1.08,.98,.52,.73,TIL(RCX(k)),.11,.05)
    [box((s*.54,-.495,.42),(.05,.03,.68),WHT(),.005) for s in(-1,1)];cyl((0,-.50,.98),.12,.03,WHT(),(90,0,0),.01);cyl((0,-.515,.98),.09,.03,GLW('#ffcf6a',1.1) if nt else mat('#5a86a8',ro=.06,coat=1),(90,0,0),.0)
    door(.02,-.50,.10,.22,.40,dc);roof(.34,.14,.09,.54,R_,.03,.03,(.02,-.56));[win(s*.33,-.50,.46,.20,.24,0,nt,dc,1) for s in(-1,1)];[win(.55,y,.46,.20,.26,90,nt,dc,1) for y in(-.22,.24)]
    box((.30,.18,1.20),(.20,.20,.44),BRK(),.01);box((.30,.18,1.43),(.25,.25,.05),STO(),.01);cyl((.30,.18,1.48),.06,.08,mat('#b0603a',ro=.8),b=.01)
    if sn:box((.30,.18,1.47),(.24,.24,.05),SNW(),.02);[ball((x,-.60,.06),(.16,.09,.06),SNW(),n=20) for x in(-.4,.4,.15)]
    else:[leaf((x,-.60,.08),(.11,.08,.10),'#4a9a38',i) for i,x in enumerate((-.45,-.30,.34,.48))];[leaf((.66,y,.09),(.09,.12,.11),'#3f8a30',i+5) for i,y in enumerate((-.4,0,.38))]
IS=['小屋','伐木場','麥田','磨坊','市場','漁港','廣場','教堂','噴泉','燈塔','果園','礦坑'];P_=lambda q:f't7b{ord(q[0])}_{ord(q[1])}'
def isl(n,**o):return toy(P_(n),180,1,fit=1,tilt=29,yaw=-36,**o)
@isl('小屋')
def i0(f,k):
    W=PLA('#fbecc8');T_=TIL('#d8442e');box((0,0,.03),(.94,.80,.06),STO(),.01);box((0,0,.30),(.86,.72,.50),W,.01);gable(.86,.72,.46,.54,W);roof(.86,.72,.46,.54,T_,.10,.06);box((.22,.12,.96),(.15,.15,.36),BRK(),.01);box((.22,.12,1.15),(.19,.19,.04),STO(),.006);door(-.14,-.37,.05,.18,.34,'#8a4a2a');win(.20,-.37,.34,.17,.19,0,1,'#3f7a50',1);win(.44,0,.34,.22,.19,90,1,'#3f7a50',1)
    for i,(x,y) in enumerate(((.42,-.46),(.28,-.50),(.56,-.30),(-.40,-.46))):leaf((x,y,.07),.10,'#4a9a38',i)
    [box((-.14,-.52-i*.10,.01),(.20,.08,.02),STO(),.02) for i in range(3)]
@isl('伐木場')
def i1(f,k):
    L=mat('#9a6236',tex='weathered_planks',sc=.35,ro=.7,mix=.3,dirt=.5);EN=mat('#e0b47a',ro=.8,noise_=.25,nsc=18)
    def log(x,y,z,r,h,rz=0):grp(lambda:(cyl((0,0,0),r,h,L,(0,90,0),.006,n=20),[(cyl((s*(h/2+.002),0,0),r*.88,.006,EN,(0,90,0),0),torus((s*(h/2+.006),0,0),r*.5,.005,L,(0,90,0),n=20,k=4)) for s in(-1,1)]),(x,y,z),rz=rz)
    for s in(-1,1):
        for i in range(6):log(-.24,.14+s*.30,.05+i*.085,.05,.88);log(-.24+s*.38,.14,.09+i*.085,.05,.72,90)
    gable(.80,.60,.36,.52,L,(-.24,.14),'x');roof(.66,.84,.38,.52,TIL('#4a8a3a'),.09,.05,(-.24,.14),'x');door(-.24,-.20,.0,.22,.34,'#5a3a22')
    for i,(x,z) in enumerate(((0,.10),(.20,.10),(.40,.10),(.10,.27),(.30,.27),(.20,.44))):log(.52,-.44+x,z,.095,.52)
    cyl((-.30,-.56,.10),.12,.20,L,b=.01);cyl((-.30,-.56,.203),.105,.006,EN,b=0);tube([(-.26,-.56,.20),(-.10,-.60,.50)],.02,WD('#c89058',.3));box((-.28,-.56,.23),(.16,.05,.10),STL('#aab4c4'),.01,(0,-25,0))
@isl('麥田')
def i2(f,k):
    box((0,0,.02),(1.56,1.56,.10),mat('#7a5230',ro=.95,noise_=.3,nsc=12),.03);[box((0,s*.77,.08),(1.56,.05,.07),WD(),.01) for s in(-1,1)];[box((s*.77,0,.08),(.05,1.56,.07),WD(),.01) for s in(-1,1)];rn=random.Random(3);M=[mat(c,ro=.7,noise_=.2) for c in('#e8b838','#f4cc58','#d8a02a')]
    for i in range(7):
        for j in range(15):
            x,y=-.66+i*.22+rn.uniform(-.02,.02),-.68+j*.097
            if abs(x)<.16 and abs(y)<.12:continue
            h=rn.uniform(.26,.36);a=rn.uniform(-.06,.06)
            for q in(-1,0,1):tube([(x+q*.03,y,.05),(x+q*.045+a*.5,y+a*.3,h*.7),(x+q*.06+a,y+a,h)],[.008,.010,.008],M[(i+j)%3],n=4);ball((x+q*.06+a,y+a,h+.03),(.020,.020,.055),M[(j+q)%3],n=8)
    cyl((0,0,.40),.025,.80,WD());cyl((0,0,.56),.022,.56,WD(),(0,90,0));box((0,0,.50),(.28,.15,.30),paint('#c83a2e',.8,0),.05);[box((s*.20,0,.56),(.20,.10,.10),paint('#c83a2e',.8,0),.03) for s in(-1,1)];ball((0,0,.76),.12,mat('#f0d090',ro=.9,noise_=.2));[ball((s*.045,-.11,.78),.016,mat('#201810'),n=8) for s in(-1,1)];lathe([(0,.84),(.26,.83),(.24,.86),(.13,.87),(.11,1.0),(0,1.02)],mat('#c89040',ro=.9,noise_=.3,nsc=20));torus((0,0,.88),.125,.016,mat('#b02a2a'))
@isl('磨坊')
def i3(f,k):
    W=PLA('#f8ecd4');lathe([(.50,0),(.50,.10),(.46,.12)],STO(),n=40);lathe([(.44,.10),(.36,.60),(.27,1.10)],W,n=40);[torus((0,0,z),r,.018,WD()) for z,r in((.62,.36),(1.10,.275))];lathe([(.36,1.08),(.32,1.16),(.18,1.36),(.03,1.50),(0,1.50)],TIL('#b8432c'),n=36);ball((0,0,1.53),.035,BRS());door(0,-.45,.05,.20,.34,'#6a4020');win(.0,-.36,.76,.12,.16,0,1);win(.40,-.02,.45,.14,.18,90,1)
    def sail():
        ball((0,-.03,0),.07,BRS())
        for i in range(4):
            def b():
                box((.40,0,0),(.80,.035,.035),WD('#6a4426',.3),.006);box((.44,-.005,.095),(.62,.010,.16),mat('#fdf6e4',ro=.9,noise_=.06),.004);[box((.16+j*.10,-.014,.095),(.014,.016,.17),WD('#6a4426',.3),.002) for j in range(7)];[box((.45,-.014,z),(.62,.016,.014),WD('#6a4426',.3),.002) for z in(.02,.095,.175)]
            grp(b,ry=i*90+24)
    grp(sail,(0,-.44,1.14));cyl((0,-.36,1.14),.035,.20,WD(),(90,0,0));fence(.18,.62,-.46,0);leaf((-.40,-.34,.07),.10)
@isl('市場')
def i4(f,k):
    box((0,.05,.16),(1.24,.80,.32),WD('#9a6a3a',.5),.02);[box((0,-.36,.06+i*.09),(1.24,.02,.07),WD('#b07a46',.5),.006) for i in range(3)]
    for s in(-1,1):[cyl((s*.62,y,.50),.03,1.0,WD('#6a4426',.3),b=.005) for y in(-.44,.44)]
    a,b=mat('#e8344a',ro=.8,sheen=.5,dirt=.3),mat('#fdf6ea',ro=.8,sheen=.5,dirt=.3)
    for i in range(8):
        x=-.70+i*.20;m=(a,b)[i%2];box((x,-.02,1.02),(.20,1.24,.025),m,.004,(21,0,0));grp(lambda:poly([(-.10,0),(.10,0),(.10,-.09)]+[(.10*math.cos(t),-.09-.07*math.sin(t)) for t in[j/6*math.pi for j in range(1,6)]]+[(-.10,-.09)],m,.02,b=.003),(x,-.605,.80))
    rn=random.Random(2)
    for c,(x,y,col,r) in enumerate(((-.44,-.16,'#e03a2a',.055),(-.14,-.16,'#f0a020',.06),(.16,-.16,'#58a830',.06),(.46,-.16,'#a040a0',.05),(-.44,.16,'#ffd23a',.055),(-.1,.16,'#f06a3a',.055))):
        box((x,y,.37),(.26,.26,.09),WD('#c89058',.3),.01,(14,0,0));[ball((x+(i%4-1.5)*.06,y+(i//4-1)*.07,.44+(i//4)*.018+rn.uniform(0,.012)),r*.66,mat(col,ro=.35,coat=.4,noise_=.1),n=12) for i in range(12)]
    [cyl((.50+.0,.18,.36+.0),.11,.14,mat('#c8a060',tex='weathered_planks',sc=.2),r2=.13)];box((-.78,-.30,.12),(.22,.22,.22),WD('#b88450',.3),.01);[ball((-.78+(i%3-1)*.06,-.30+(i//3-.5)*.08,.26),.045,mat('#58a830',ro=.4),n=10) for i in range(6)]
@isl('漁港')
def i5(f,k):
    for i in range(11):box((-.80+i*.16,0,.20),(.145,1.30,.05),WD('#a8794a',.5),.008)
    [cyl((x,y,.02),.05,.42,WD('#5a3c24',.3),b=.01) for x in(-.74,0,.74) for y in(-.58,.58)]
    W=PLA('#eef6ff');box((-.36,.22,.44),(.62,.54,.42),W,.01);gable(.62,.54,.36,.64,W,(-.36,.22));roof(.62,.54,.36,.64,TIL('#2f78c8'),.09,.05,(-.36,.22));door(-.40,-.06,.22,.17,.30,'#2a5a8a');win(-.15,-.06,.46,.13,.15,0,1);win(-.04,.22,.46,.18,.16,90,1)
    cyl((.38,.36,.68),.03,.94,WD('#6a4426',.3));tube([(.38,.36,1.08),(.56,.10,1.0),(.70,-.12,.86)],.02,WD('#6a4426',.3));tube([(.70,-.12,.86),(.70,-.12,.56)],.008,mat('#e8e0d0'));ball((.70,-.12,.48),(.04,.03,.11),paint('#3a8ac0'));poly([(-.05,0),(.05,0),(0,.08)],paint('#3a8ac0'),.02,(.70,-.12,.34))
    def boat():
        sheet(lambda u,v:((u-.5)*.74,(v-.5)*.30*math.sin(math.pi*min(1,u*.9+.1))**.5,.12-.13*math.cos((v-.5)*math.pi)*math.sin(math.pi*min(1,u*.9+.1))**.4+.10*abs(u-.5)**2),16,10,paint('#e03a2e'),.025);[box((x,0,.10),(.07,.24,.02),WD('#d8a468',.3),.004) for x in(-.12,.12)]
    grp(boat,(.30,-.34,.27),rz=-12);torus((.02,-.50,.25),.10,.035,mat('#f4f0e8',ro=.6));cyl((-.68,-.42,.33),.10,.22,WD('#8a5a30',.3),b=.02);[torus((-.68,-.42,z),.102,.012,STL()) for z in(.27,.40)]
@isl('廣場')
def i6(f,k):
    lathe([(0,-.02),(.92,-.02),(.92,.06),(.88,.09),(0,.09)],STO('#d8cbb4',.5),n=60);[torus((0,0,.09),r,.010,mat('#9a8a74',ro=.9),n=60,k=4) for r in(.84,.62)];[lathe([(0,0),(r,0),(r,h),(r*.94,h+.02),(0,h+.02)],STO('#b8b4b0',.5),(0,0,z),n=8 if r<.3 else 40) for r,h,z in((.40,.07,.09),(.32,.06,.18))];box((0,0,.44),(.32,.32,.40),mat('#c8c4be',ro=.5,noise_=.1,dirt=.4),.015);box((0,0,.66),(.42,.42,.06),mat('#c8c4be',ro=.5,dirt=.4),.015);box((0,-.165,.46),(.20,.02,.14),BRS(),.006)
    Z=mat('#b8842e',ro=.3,me=.95,noise_=.14,dirt=.6);fuse([lathe([(0,.69),(.13,.69),(.11,.85),(.08,.98),(.11,1.12),(.05,1.20),(0,1.2)],Z),ball((0,0,1.28),.075,Z),tube([(.09,0,1.13),(.20,-.02,1.28),(.24,-.04,1.48)],[.035,.03,.024],Z),tube([(-.09,0,1.12),(-.16,-.05,1.0),(-.10,-.11,.92)],[.035,.03,.026],Z)],Z);ball((.24,-.04,1.52),.04,GLW('#ffd870',1.3))
    for i in range(4):
        a=i*math.pi/2+.785;x,y=.64*math.cos(a),.64*math.sin(a);cyl((x,y,.14),.12,.12,STO('#a89884',.3),b=.01);leaf((x,y,.25),.11,'#4a9a38',i);[ball((x+.09*math.cos(t),y+.09*math.sin(t),.29),.025,mat('#ff6a8a',ro=.6),n=8) for t in(0,1.3,2.6,3.9,5.2)]
def fuse(L,m,vx=.018):
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();bm=bmesh.new()
    for o in L:me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world);bm.from_mesh(me);bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('f');bm.to_mesh(me);bm.free();o=link(me,m);r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vx;r.use_smooth_shade=True;q=o.modifiers.new('s','SMOOTH');q.iterations=4;return o
@isl('教堂')
def i7(f,k):
    W=PLA('#fff8e8');T_=TIL('#3a62b0');box((.14,.06,.34),(.68,.90,.68),W,.01);gable(.68,.90,.54,.67,W,(.14,.06));roof(.68,.90,.54,.67,T_,.07,.05,(.14,.06));box((-.36,-.16,.60),(.40,.40,1.20),W,.01);[box((-.36,-.16,z),(.44,.44,.04),STO('#d8d0c0'),.008) for z in(.02,.80,1.18)];lathe([(.33,1.20),(.05,1.86),(0,1.88)],T_,(-.36,-.16,0),(0,0,45),n=4,smooth=False);ball((-.36,-.16,1.90),.03,BRS());box((-.36,-.16,2.0),(.022,.022,.18),BRS(),.004);box((-.36,-.16,2.02),(.11,.022,.022),BRS(),.004)
    for a in(0,90):
        x,y=(-.36,-.37) if a==0 else(-.15,-.16);win(x,y,1.0,.14,.22,a,1);win(x,y,.50,.11,.22,a,1)
    cyl((.14,-.40,.78),.13,.03,WHT(),(90,0,0),.01);cyl((.14,-.415,.78),.10,.03,GLW('#ffb0c8',.9),(90,0,0),0);[box((.14+.05*math.cos(t),-.432,.78+.05*math.sin(t)),(.10,.008,.010),WHT(),0,(0,-math.degrees(t),0)) for t in[i*math.pi/3 for i in range(6)]];door(.14,-.40,.0,.24,.40,'#7a4426');[win(.49,y,.36,.13,.30,90,1) for y in(-.20,.10,.38)];[leaf((x,-.50,.07),.09,'#4a9a38',i) for i,x in enumerate((.36,.50))]
@isl('噴泉')
def i8(f,k):
    S=STO('#c4c0c0',.5);A=mat('#3ab0e8',ro=.04,coat=1,noise_=.15,nsc=9);V_=mat('#d8f4ff',ro=.05,tr=.6,em=.25);lathe([(.66,-.04),(.84,-.04),(.84,.20),(.88,.24),(.88,.28),(.70,.28),(.66,.20),(.66,0),(0,0)],S,n=60);cyl((0,0,.16),.67,.06,A,b=0);lathe([(.16,.1),(.10,.24),(.09,.46),(.14,.56),(0,.56)],S,n=30);lathe([(.10,.54),(.34,.64),(.42,.74),(.44,.76),(.40,.78),(.34,.72),(0,.68)],S,n=44);cyl((0,0,.735),.37,.02,A,b=0);lathe([(.06,.7),(.05,.90),(.09,.94),(0,.96)],S,n=24)
    for i in range(10):a=i/10*TAU;tube([((.42+.20*t)*math.cos(a),(.42+.20*t)*math.sin(a),.76+.10*t-.72*t*t) for t in[j/8 for j in range(9)]],[.022-.0012*j for j in range(9)],V_,n=6);ball((.63*math.cos(a),.63*math.sin(a),.20),(.05,.05,.02),mat('#ffffff',ro=.5),n=10)
    for i in range(7):a=i/7*TAU;tube([(.05*math.cos(a)+.20*t*math.cos(a),.05*math.sin(a)+.20*t*math.sin(a),.96+.34*t-.56*t*t) for t in[j/7 for j in range(8)]],.014,V_,n=5)
    tube([(0,0,.94),(0,0,1.28)],[.03,.012],V_)
@isl('燈塔')
def i9(f,k):
    for i in range(9):a=i/9*TAU;ball((.36*math.cos(a),.36*math.sin(a),.02),(.20,.18,.14),STO('#9a948c',.5),n=20,disp=.5,ds=.5,seed=i)
    cols=(mat('#fdfaf2',ro=.4,coat=.4,dirt=.3),mat('#e03a34',ro=.35,coat=.5,dirt=.3));R_=lambda z:.37-.135*z
    for i in range(5):z0,z1=.06+i*.266,.06+(i+1)*.266;lathe([(R_(z0),z0),(R_(z1),z1)],cols[i%2==1],n=44,cap=False)
    lathe([(.18,1.38),(.31,1.40),(.31,1.44),(0,1.44)],GUN(),n=40);torus((0,0,1.58),.29,.010,GUN());torus((0,0,1.51),.29,.008,GUN());[cyl((.29*math.cos(a),.29*math.sin(a),1.51),.008,.15,GUN(),b=0) for a in[i/14*TAU for i in range(14)]];cyl((0,0,1.57),.15,.26,mat('#fff0b0',em=1.2,ro=.1),b=0);[box((.155*math.cos(a),.155*math.sin(a),1.57),(.016,.016,.26),GUN(),0) for a in[i/8*TAU for i in range(8)]];lathe([(.24,1.69),(.22,1.74),(.10,1.90),(0,1.94)],cols[1],n=36);ball((0,0,1.96),.04,BRS());door(0,-.36,.02,.17,.28,'#3a5a8a');win(0,-.245,.90,.09,.13,0,1);win(.25,0,.62,.09,.13,90,1)
@isl('果園')
def i10(f,k):
    box((0,0,.01),(1.52,1.52,.08),GRS(),.04);[tree(x,y,.92,('#4a9a2c','#5aa636')[i%2],'#e8302a',i*7) for i,(x,y) in enumerate(((-.40,.40),(.42,.42),(-.42,-.28),(.40,-.30)))];cyl((.0,-.62,.12),.13,.18,mat('#c8a060',tex='weathered_planks',sc=.2),r2=.15,b=.01);[ball((.07*math.cos(t)*(1 if i else 0),-.62+.07*math.sin(t)*(1 if i else 0),.22),.045,mat('#e8302a',ro=.3,coat=.5),n=12) for i,t in enumerate((0,0,1.3,2.5,3.8,5.0))];[ball((x,y,.06),.022,mat(c),n=8) for x,y,c in((-.1,-.3,'#fff'),(.1,.1,'#ffd23a'),(-.05,.5,'#fff'),(.62,.02,'#ff8ac0'),(-.66,.05,'#ffd23a'))];fence(-.70,.70,-.74,.05)
@isl('礦坑')
def i11(f,k):
    R_=mat('#9a928e',tex='rock_wall_10',sc=.8,ro=.95,mix=.3,dirt=.55);bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1)
    for v in bm.verts:
        d=1+.34*noise.fractal(v.co*1.9+V((3,1,7)),.8,2.1,5);v.co=V((v.co.x*.88*d,v.co.y*.74*d+.14,max(-.02,v.co.z)*1.02*d*(1-.25*abs(v.co.x))))
    me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();o=link(me,R_,False);h=cyl((0,-.60,.20),.23,.9,R_,(90,0,0),0);h.hide_render=True;m=o.modifiers.new('q','BOOLEAN');m.object=h;cyl((0,-.25,.20),.24,.05,mat('#0c0a0c',ro=1),(90,0,0),0)
    W=WD('#8a5a30',.35);[box((s*.26,-.64,.22),(.08,.09,.46),W,.01) for s in(-1,1)];box((0,-.64,.47),(.68,.10,.09),W,.01);[tube([(s*.09,-.40,.03),(s*.09,-.98,.03)],.014,STL()) for s in(-1,1)];[box((0,-.50-i*.12,.012),(.30,.05,.02),W,.004) for i in range(4)]
    box((0,-.80,.17),(.30,.28,.18),STL('#7a8090'),.02,top=(1.15,1.1));[cyl((s*.13,y,.07),.05,.04,GUN(),(0,90,0),.006) for s in(-1,1) for y in(-.88,-.72)];rn=random.Random(4);[lathe([(0,-.05),(.055,0),(.035,.05),(0,.07)],mat('#ffc83a',ro=.15,me=.7),(rn.uniform(-.1,.1),-.80+rn.uniform(-.09,.09),.29),(rn.uniform(0,60),rn.uniform(0,60),0),n=6,smooth=False) for i in range(9)];ball((.26,-.72,.42),.045,GLW('#ffc858',1.3))
    for i,(x,y,z) in enumerate(((.46,-.50,.16),(-.50,-.44,.20),(.58,-.28,.30))):[lathe([(.03,0),(.035,.09),(0,.14)],mat('#58d8ff',ro=.08,coat=1,em=.3),(x+.05*j,y,z),(30,20*j-20,0),n=6,smooth=False) for j in range(3)]
@toy('t7ct',190,1,ids=('k0','k1','k2','k3'),fit=1,tilt=23,yaw=-32)
def city(f,k):
    box((0,0,.02),(1.5,1.3,.08),mat('#9aa0aa',tex='concrete_floor_02',sc=.8,ro=.9),.03);[leaf((x,-.56,.12),.09,'#4a9a38',i) for i,x in enumerate((-.62,-.44,.1,.6))]
    c1,c2=(('#d8dfe8','#8ea6cc'),('#e8c8a8','#c87a62'),('#a8c4e4','#e6e0d0'),('#8a8e96','#8a8e96'))[k];D=k==3;rn=random.Random(k+2)
    def tow(x,y,w,d,h,c,st):
        box((x,y,.06+h/2),(w,d,h),PLA(c),.01)
        nz=int(h/.135);[box((x,y,.06+h*(j+1)/nz-.012),(w+.03,d+.03,.016),PLA('#f4f2ee' if not D else '#6a6c72'),.003) for j in range(nz)]
        for j in range(nz):
            z=.06+h*(j+.45)/nz
            for (ax,W_) in((0,w),(1,d)):
                n=max(2,int(W_/.11))
                for i in range(n):
                    q=-W_/2+W_*(i+.5)/n;lit=rn.random()<(.28 if not D else .05);m=GLW('#ffd880',.9) if lit else mat('#2c4a66' if not D else '#1a1c20',ro=.06,coat=1)
                    if ax==0:box((x+q,y-d/2-.002,z),(W_/n*.66,.02,h/nz*.62),m,.003)
                    else:box((x+w/2+.002,y+q,z),(.02,W_/n*.66,h/nz*.62),m,.003)
        box((x,y,.06+h+.03),(w+.04,d+.04,.05),PLA('#e8e6e0' if not D else '#5a5c60'),.008)
    tow(-.30,.10,.56,.56,1.34 if k%2==0 else .92,c1,0);tow(.36,-.04,.50,.60,.80 if k%2==0 else 1.44,c2,1);hi=1.43 if k%2==0 else 1.0;h2=.89 if k%2==0 else 1.53
    box((-.38,.14,hi+.07),(.20,.18,.12),STL('#b8bcc4',.5),.01);cyl((-.16,.0,hi+.16),.010,.30,GUN(),b=0);ball((-.16,0,hi+.32),.022,GLW('#ff3a2a'));cyl((.36,.06,h2+.10),.12,.16,WD('#a8643a',.3),b=.01);lathe([(.14,0),(0,.09)],mat('#8a4a2a'),(.36,.06,h2+.18));[box((.20+i*.0,-.20,h2+.05),(.14,.12,.08),STL('#c8ccd2',.5),.01) for i in(0,)]
    if D:[ball((x,y,z),.16,mat('#141416',ro=1),n=20,disp=.5,ds=.3,seed=i) for i,(x,y,z) in enumerate(((-.1,-.12,.9),(.56,-.30,1.2),(-.5,-.2,.5)))]
def tower(x,y,r,h,W,R_,rh,fl=None):
    lathe([(r*1.14,0),(r*1.04,.05),(r,.07),(r*.94,h-.10),(r*1.16,h-.03),(r*1.16,h+.03),(0,h+.03)],W,(x,y,0),n=32);[box((x+r*1.1*math.cos(a),y+r*1.1*math.sin(a),h+.05),(r*.26,r*.34,.07),W,.006,(0,0,math.degrees(a))) for a in[i/9*TAU for i in range(9)]];lathe([(r*1.02,h+.03),(r*1.0,h+.06),(r*.5,h+rh*.55),(r*.12,h+rh),(0,h+rh)],R_,(x,y,0),n=28);ball((x,y,h+rh+.02),r*.16,BRS(),n=14)
    if fl:cyl((x,y,h+rh+.12),.007,.2,GUN(),b=0);poly([(0,.05),(.14,0),(0,-.05)],fl,.008,(x+.005,y,h+rh+.17),b=0)
    win(x,y-r*.97,h*.66,r*.42,r*.62,0,1)
def wall(x0,x1,y,h,d,W):box(((x0+x1)/2,y,h/2),(x1-x0,d,h),W,.01);n=max(3,int((x1-x0)/.15));[box((x0+(x1-x0)*(i+.5)/n,y-d/2+.03,h+.04),((x1-x0)/n*.58,.06,.09),W,.006) for i in range(n)]
def arch(x,y,w,h,z=0):
    P=[(-w/2,0),(w/2,0)]+[(w/2*math.cos(t),h-w/2+w/2*math.sin(t)) for t in[i/8*math.pi for i in range(9)]];P2=[(a*1.24,b*1.10) for a,b in P];poly(P2,STO('#d8d2c8',.3),.05,(x,y-.01,z),b=.008);poly(P,WD('#7a4a26',.25),.06,(x,y-.02,z),b=.004);[box((x,y-.055,z+h*q),(w*.92,.012,.025),GUN(),.003) for q in(.25,.62)];ball((x+w*.16,y-.065,z+h*.42),.018,BRS(),n=10);box((x,y-.056,z+h*.48),(.008,.012,h*.9),mat('#1c120a'),0)
@toy('hxgate',300,1,fit=1,tilt=14)
def cgate(f,k):
    W=STO('#d0c8c0',.55);B_=TIL('#2f5ac8',.35);wall(-.54,.54,0,.84,.42,W);arch(0,-.22,.40,.56);fl=mat('#e83a3a',ro=.7);[tower(s*.64,-.04,.24,1.04,W,B_,.66,fl) for s in(-1,1)];tower(0,.30,.20,1.20,W,B_,.5,fl);cyl((0,-.24,.74),.11,.05,BRS(),(90,0,0),.015);poly([((.07 if i%2==0 else .03)*math.sin(i/10*TAU),(.07 if i%2==0 else .03)*math.cos(i/10*TAU)) for i in range(10)],mat('#fff2c0',ro=.2,me=.6),.03,(0,-.275,.74),b=.005);[box((s*.33,-.22,.46),(.15,.015,.36),paint('#c8283a',.8,0),.004) for s in(-1,1)];[(cyl((s*.33,-.235,.66),.01,.19,BRS(),(0,90,0),0)) for s in(-1,1)];[leaf((x,-.34,.06),.09,'#4a8a34',i) for i,x in enumerate((-.9,-.42,.42,.9))]
@toy('pcity',150,1,ids=('0','1','2','3','4','5'),fit=1,tilt=20,dye=1,merge=1)
def pcity(f,k):
    R_=TN(.4,.3)
    if k==0:
        W=STO('#eadfc8',.5);wall(-.66,.66,-.16,.36,.5,W);arch(0,-.42,.24,.30);[tower(s*.64,-.34,.16,.42,W,R_,.32) for s in(-1,1)];lathe([(.32,.0),(.22,.94),(0,.94)],PLA('#f4ecdc'),(0,.16,0),n=32);lathe([(.32,.92),(.05,1.36),(0,1.38)],R_,(0,.16,0),n=28);win(0,-.08,.62,.12,.16,0,1)
        grp(lambda:(ball((0,-.02,0),.06,BRS()),[grp(lambda:(box((.30,0,0),(.60,.03,.03),WD('#6a4426',.3),.004),box((.34,-.004,.08),(.46,.01,.14),mat('#fdf6e4',ro=.9),.003),[box((.14+j*.09,-.012,.08),(.012,.014,.15),WD('#6a4426',.3),0) for j in range(6)]),ry=i*90+24) for i in range(4)]),(0,-.22,1.0))
    elif k==1:
        W=STO('#f2e0c0',.5);wall(-.50,.66,-.12,.30,.5,W);arch(.14,-.38,.22,.26);tower(.62,-.30,.16,.46,W,R_,.30);tower(.52,.24,.18,.70,W,R_,.34)
        for i in range(5):z0,z1=i*.24,(i+1)*.24;g=lambda z:.27-.07*z;lathe([(g(z0),z0),(g(z1),z1)],(mat('#fdfaf2',ro=.4,coat=.4),TN(.35,.4))[i%2],(-.34,.06,0),n=36,cap=False)
        lathe([(.18,1.2),(.25,1.22),(.25,1.26),(0,1.26)],GUN(),(-.34,.06,0));cyl((-.34,.06,1.36),.12,.2,mat('#fff0b0',em=1.1),b=0);lathe([(.20,1.45),(.04,1.68),(0,1.69)],R_,(-.34,.06,0))
    elif k==2:
        S_=mat('#f4ead6',ro=.7,noise_=.12,nsc=5,dirt=.4)
        def sh(x,y,h,r,c):
            lathe([(c*1.2,0),(c,.1),(c*.82,h*.7),(c*.9,h)],S_,(x,y,0),n=32);lathe([(c*.7,h-.01),(r*.9,h-.05),(r,h),(r*.93,h+r*.36),(r*.6,h+r*.70),(0,h+r*.84)],R_,(x,y,0),n=40);lathe([(c*.8,h-.02),(r*.92,h-.055)],mat('#f8e8c8',ro=.8,noise_=.1,nsc=20),(x,y,0),n=40,cap=False)
            rn=random.Random(int(r*100))
            for i in range(9):a=-math.pi*(.08+.84*((i*.37)%1));t=.25+.6*((i*.61)%1);q=(math.cos(t*1.35)*r*.97);ball((x+q*math.cos(a),y+q*math.sin(a),h+r*.84*math.sin(t*1.35)*.93),r*(.09+.05*((i*.7)%1)),mat('#fffaf0',ro=.5),n=14)
        sh(0,.1,.70,.66,.30);sh(.60,-.34,.34,.28,.11);sh(-.62,-.36,.26,.24,.10);arch(0,-.22,.20,.32);win(.17,-.13,.48,.10,.12,20,1);win(-.17,-.13,.48,.10,.12,-20,1);[leaf((x,-.46,.05),.08,'#4a9a38',i) for i,x in enumerate((-.3,.3))]
    elif k==3:
        W=mat('#ece2cc',tex='concrete_floor_02',sc=.8,ro=.6,mix=.1,dirt=.45);[box((0,0,z),(w,d,.13),W,.01) for z,w,d in((.065,1.60,1.16),(.19,1.40,1.0),(.31,1.24,.88))];box((0,.14,.68),(1.0,.44,.66),W,.01)
        for i in range(6):x=-.52+i*.208;lathe([(.085,0),(.085,.03),(.062,.05),(.056,.56),(.082,.60),(.082,.63),(0,.63)],W,(x,-.34,.37),n=18,wob=lambda a,i_:1-.05*abs(math.sin(a*6)))
        box((0,-.02,1.05),(1.34,.90,.09),W,.01);roof(1.30,.86,.34,1.09,R_,.06,.06,(0,-.02));gable(1.30,.80,.32,1.09,W,(0,-.02));cyl((0,-.45,1.20),.09,.04,BRS(),(90,0,0),.01);arch(0,-.09,.24,.44,.37);[(lathe([(.05,0),(.08,.1),(0,.1)],BRS(),(s*.70,-.46,.24)),ball((s*.70,-.46,.40),(.05,.05,.09),GLW('#ff9a2a',1.2))) for s in(-1,1)]
    elif k==4:
        W=STO('#cfe2f6',.5);I=mat('#8ad4ff',ro=.05,tr=.5,coat=1,ss=.2);wall(-.60,.60,-.16,.40,.46,W);arch(0,-.40,.24,.30);[tower(s*.58,-.34,.16,.54,W,R_,.44) for s in(-1,1)];[tower(s*.34,.12,.17,.92,W,R_,.5) for s in(-1,1)];tower(0,0,.22,1.10,W,R_,.66)
        [lathe([(.07,0),(.08,h*.6),(0,h)],I,(s*(.80+.05*i),-.20+.16*i,0),(0,s*(10+i*8),i*20),n=6,smooth=False) for s in(-1,1) for i,h in enumerate((.42,.60,.36))];[ball((x,-.44,.02),(.18,.10,.07),SNW(),n=20) for x in(-.4,-.15,.3,.5)];[box((x,-.20,.46),(.24,.2,.05),SNW(),.02) for x in(-.3,.3)]
    else:
        W=STO('#6a5a60',.5);L_=mat('#ff5a18',em=1.3,noise_=.5,nsc=7);wall(-.64,.64,-.14,.46,.5,W);arch(0,-.40,.24,.32);[tower(s*.64,-.34,.19,.64,W,R_,.42) for s in(-1,1)];lathe([(.40,0),(.34,1.1),(.42,1.18),(.42,1.28),(0,1.28)],W,(0,.12,0),n=8,smooth=False);lathe([(.36,1.28),(.05,1.72),(0,1.73)],R_,(0,.12,0),n=8,smooth=False);[tube([(s*.34,.06,1.26),(s*.52,.02,1.40),(s*.54,0,1.62)],[.06,.045,.005],IV()) for s in(-1,1)];win(0,-.24,.86,.14,.20,0,1);[tube([(x,-.42,.02),(x+.03,-.415,.16),(x-.02,-.41,.28),(x+.02,-.405,.40)],.014,L_,n=4) for x in(-.36,-.25,.27,.40)];[ball((x,-.50,.0),(.16,.10,.04),L_,n=20) for x in(-.5,.5,.22)]
# ---------- 迴轉壽司 ----------
CK=['#f0503c','#ffc22e','#2f9fe8','#58b83a','#a46ae8','#ffc21e']
def plate(k):
    P=mat(CK[k],ro=.10,coat=1,me=.6 if k==5 else 0);W=mat('#fffaf0',ro=.12,coat=1);lathe([(0,-.44),(.50,-.44),(.52,-.48),(.56,-.44),(.62,-.40),(.95,-.27),(.985,-.24),(.95,-.215),(.62,-.335),(.52,-.37),(0,-.37)],P,n=72);torus((0,0,-.283),.80,.016,W,n=72,k=8).scale=(1,1,.5);torus((0,0,-.35),.56,.010,W,n=72,k=6).scale=(1,1,.5)
def rice(rx=.52,ry=.27,rz=.20,z=-.14):
    ball((0,0,z),(rx*.92,ry*.92,rz*.92),mat('#fbf7ec',ro=.5,ss=.3));rn=random.Random(1);m=mat('#fffdf4',ro=.38,ss=.4);V0=[]
    for i in range(330):
        a=rn.uniform(0,TAU);h=rn.uniform(-.85,1);q=math.sqrt(1-h*h) if abs(h)<1 else 0;o=ball((rx*.95*q*math.cos(a),ry*.95*q*math.sin(a),z+rz*.95*h),(.050,.022,.022),m,(rn.uniform(-40,40),rn.uniform(-40,40),rn.uniform(0,180)),n=8)
def slabf(m,w=.62,d=.28,th=.085,z=.08,dr=.42,wv=0):
    def g(u,v):
        x=(u-.5)*2*w;y=(v-.5)*2*d*(1+(.06*math.sin(u*26) if wv else 0));return(x,y,z+.03-dr*x*x*.9-.9*y*y+.012*math.sin(u*9))
    o=sheet(g,44,16,m,th);b=o.modifiers.new('b','SUBSURF');b.levels=b.render_levels=1;return o
def fish(c1,c2,sc,ang=35,ro=.16):
    m=mat(c1,ro=ro,coat=.9,ss=.35,key=('fish',c1));n=m.node_tree;w=n.nodes.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=sc;w.inputs['Distortion'].default_value=2.2;w.inputs['Detail'].default_value=2;w.inputs['Detail Scale'].default_value=1.2;mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value[2]=R(ang);tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],w.inputs[0]);r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.62;e[0].color=(*rgb(c1),1);e[1].position=.86;e[1].color=(*rgb(c2),1);n.links.new(w.outputs[1],r.inputs[0]);n.links.new(r.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']);return m
NORI=lambda:mat('#16261c',ro=.42,noise_=.5,nsc=26,coat=.25)
def belt(w=.11,h=.235,d=.33,z=.02):box((0,0,z),(w*2,d*2-.02,h*2),NORI(),.06)
@toy('ktd',190,1,ids=('0','1','2','3','4','5'),ext=1.02,tilt=46,cy=-.10,merge=1)
def sushi(f,k):
    plate(k)
    def b():
        if k<5 and k!=3:rice()
        if k==0:slabf(fish('#f0562e','#ffd0b0',3.4))
        elif k==1:
            o=box((0,0,.12),(1.14,.54,.20),mat('#ffcc3a',ro=.35,ss=.3,noise_=.14,nsc=9,coat=.3),.06);[box((0,0,.06+i*.045),(1.15,.545,.006),mat('#e09a1a',ro=.5),.002) for i in range(4)];belt(.11,.235,.315,.03)
        elif k==2:
            slabf(fish('#d8e6ee','#5a7a94',5,80,.12));sheet(lambda u,v:((u-.5)*1.2,-.10-.16*v,.13-.40*((u-.5)*1.2)**2*.9-.9*(.10+.16*v)**2),30,6,mat('#3a5f88',ro=.12,me=.5,noise_=.4,nsc=14),.02);ball((.02,0,.20),(.10,.09,.05),mat('#d8a050',ro=.7,noise_=.3,nsc=20),disp=.4,ds=.2);[tube([(-.06+i*.035,-.05,.24),(-.03+i*.035,.06,.25)],.012,mat('#58b030',ro=.4),n=6) for i in range(5)]
        elif k==4:
            slabf(fish('#fff2f4','#a04ac0',2.6,70),wv=1);[ball((.30*s-.25*(s<0)*0,-.1,.10),.018,mat('#a04ac0'),n=8) for s in(-1,1)];belt(.07,.18,.315,.06)
        elif k==5:
            o=box((0,0,-.06),(.92,.60,.46),NORI(),.24);o.modifiers['b'].segments=6;rn=random.Random(6);O_=mat('#ff6a10',ro=.05,coat=1,ss=.5,em=.12)
            for i in range(26):
                a=i*2.4;r=math.sqrt(i/26);ball((.36*r*math.cos(a),.20*r*math.sin(a),.20+.09*(1-r)+rn.uniform(-.01,.01)),.088,O_,n=18)
            ball((.42,-.20,.14),(.10,.03,.10),mat('#5ab84a',ro=.5,noise_=.2),(0,0,20))
    if k==3:
        for i in range(3):
            a=i*2.094+.5;x,y=.33*math.cos(a),-.30*math.sin(a);cyl((x,y,-.14),.275,.44,NORI(),b=.02);cyl((x,y,.085),.245,.02,mat('#fbf7ec',ro=.5),b=.005);rn=random.Random(i);[ball((x+.235*math.sqrt(rn.random())*math.cos(t),y+.235*math.sqrt(rn.random())*math.sin(t),.095),(.042,.019,.018),mat('#fffdf4',ro=.4,ss=.4),(0,0,rn.uniform(0,180)),n=8) for t in[rn.uniform(0,TAU) for _ in range(70)]];cyl((x,y,.10),.10,.04,mat('#3f8a2e',ro=.4),b=.006);cyl((x,y,.115),.088,.02,mat('#cfeaa8',ro=.3,ss=.3,noise_=.1,nsc=20),b=.004);[ball((x+.045*math.cos(t),y+.045*math.sin(t),.127),(.014,.008,.004),mat('#f4f8d8'),(0,0,math.degrees(t)),n=8) for t in[j/6*TAU for j in range(6)]]
    else:grp(b,rz=-24)
@toy('ktb',120,1,ids=('0','1','2','3','4','5'),ext=1.02,tilt=24,cy=-.32,merge=1)
def dish(f,k):plate(k)
