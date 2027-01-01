"""平面遊戲物件（三）：十隻萌獸（bst0～9），真的有毛。由 toys.py 載入。只算一張，呼吸的 8 格由 toys_pack.py 拉伸出來。"""
from toys import *
import random
def hair(o,ln=.07,n=900,ch=10,cl=.35,**k):
    """在物件表面種毛：往外、順著往下倒；n×ch 根，越長越尖。毛用物件自己的材質"""
    N=n*ch;rn=np.random.default_rng(n+int(ln*1e4));bpy.context.view_layer.update();me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;me.calc_loop_triangles();M=np.array(o.matrix_world);nv=len(me.vertices);nt=len(me.loop_triangles)
    V_=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',V_);V_=V_.reshape(-1,3)@M[:3,:3].T+M[:3,3];T_=np.empty(nt*3,np.int32);me.loop_triangles.foreach_get('vertices',T_);T_=T_.reshape(-1,3);a,b,c=V_[T_[:,0]],V_[T_[:,1]],V_[T_[:,2]];nr=np.cross(b-a,c-a);A=np.linalg.norm(nr,axis=1);nr/=A[:,None]+1e-9
    f=rn.choice(nt,N,p=A/A.sum());u=np.sqrt(rn.random(N));v=rn.random(N);P=a[f]*(1-u)[:,None]+b[f]*(u*(1-v))[:,None]+c[f]*(u*v)[:,None];q=nr[f]
    # 一撮一撮：同一撮的毛尖靠攏
    g=rn.integers(0,n,N);off=rn.normal(0,.30,(n,3))[g]*.8+rn.normal(0,.22,(N,3));d=q*.75+np.array([0,-.10,-.62])+off*cl*1.6;d/=np.linalg.norm(d,axis=1)[:,None];L=ln*(.65+.5*rn.random(N))[:,None];K=4;X=np.empty((N,K,3),np.float32)
    for i in range(K):t=i/(K-1);X[:,i]=P-q*.004+(q*(1-t)*.5+d*(.5+.5*t))*L*t
    cu=bpy.data.hair_curves.new('h');cu.add_curves([K]*N);cu.attributes['position'].data.foreach_set('vector',X.ravel());ra=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT');ra.data.foreach_set('value',np.tile(np.array([.0052,.0046,.0030,.0006],np.float32),N));cu.materials.append(o.data.materials[0]);h=bpy.data.objects.new('h',cu);bpy.context.collection.objects.link(h);return o
def fm(c,**k):return mat(c,ro=.75,noise_=.28,nsc=5,sheen=.3,**k)
def fb(c,r,m,ln=.07,n=900,rot=(0,0,0),**k):return hair(ball(c,r,m,rot,n=28),ln,n,**k)
def eye(x,z,y,r=.085,iris='#e8a020',tilt=12,lid=None,rz=0):
    """左右兩隻：眼白、虹膜、瞳孔、亮點、眼皮"""
    r*=1.24
    for s in(-1,1):
        def f():
            ball((0,0,0),(r,r*.75,r*1.1),mat('#fffdf6',ro=.08,coat=1),n=26);ball((-s*r*.12,-r*.48,0),(r*.66,r*.36,r*.76),mat(iris,ro=.1,coat=1),n=22);ball((-s*r*.14,-r*.66,0),(r*.38,r*.24,r*.48),mat('#120a10',ro=.06,coat=1),n=18);ball((r*.16,-r*.86,r*.30),(r*.17,r*.08,r*.17),GLW('#ffffff',1.3),n=12)
            if lid:
                o=ball((0,.004,0),(r*1.16,r*.92,r*1.24),mat(lid,ro=.7),n=26);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,.42),plane_no=(-s*.62,-.12,1),clear_inner=True);bm.to_mesh(o.data);bm.free();o.modifiers.new('t','SOLIDIFY').thickness=.08
        grp(f,(s*x,y,z),rz=s*rz)
def nose(z,y,c='#1a1216',r=.05):ball((0,y,z),(r,r*.7,r*.75),mat(c,ro=.15,coat=1),n=20)
def smile(z,y,w=.07,c='#2a1418'):[tube([(0,y,z+.02),(s*w*.4,y+.003,z-.015),(s*w,y+.02,z+.004)],.008,mat(c,ro=.5),n=6) for s in(-1,1)]
def fang(x,z,y,l=.07,r=.02):[lathe([(r,0),(0,-l)],mat('#fff8e8',ro=.2,coat=.6),(s*x,y,z),n=10) for s in(-1,1)]
def claw(x,y,z,n=3,c='#f8f0e0',s=1):[lathe([(.018*s,0),(0,.06*s)],mat(c,ro=.25),(x+(i-(n-1)/2)*.045*s,y,z),(105,0,0),n=8) for i in range(n)]
def flame(x,y,z,h,r,c=('#ff5a10','#ffb020','#fff0a0')):
    for i,(q,m) in enumerate(zip((1,.72,.42),c)):lathe([(0,-h*.05),(r*.7*q,h*.06),(r*q,h*.24*q+.02),(r*.66*q,h*.55*q),(r*.2*q,h*.84*q),(0,h*q)],GLW(m,1.1),(x,y-.035*i,z),n=20)
def leafy(x,y,z,s=.07,a=0,c='#58b838'):sheet(lambda u,v:((v-.5)*s*1.1*math.sin(u*math.pi)**.8,.15*s*math.cos(v*6),u*s*2),8,4,mat(c,ro=.5,ss=.2,noise_=.15),.006).matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(R(a),4,'Y')
def b0():  # 火狐
    O=fm('#f07018');W=fm('#fff4e4');D=fm('#7a3414')
    fb((0,0,-.38),(.24,.22,.30),O);fb((0,-.11,-.36),(.17,.15,.25),W,.05);[fb((s*.13,-.10,-.74),(.085,.10,.16),D,.03,300) for s in(-1,1)];[fb((s*.16,-.16,-.86),(.095,.13,.07),D,.03,300) for s in(-1,1)];[fb((s*.24,-.10,-.30),(.07,.08,.17),O,.04,300,(0,s*-14,0)) for s in(-1,1)]
    fb((0,0,.16),(.37,.31,.30),O,.06,1400);[fb((s*.20,-.14,.03),(.19,.17,.15),W,.06,700) for s in(-1,1)];fb((0,-.26,.05),(.12,.15,.09),W,.025,500);nose(.10,-.42);smile(.02,-.405)
    for s in(-1,1):fb((s*.27,.02,.50),(.11,.07,.22),O,.04,600,(0,s*20,0));ball((s*.27,-.05,.48),(.065,.03,.15),fm('#ffd8b0'),(0,s*20,0))
    fb((.44,.16,-.34),(.13,.13,.30),O,.10,900,(0,48,0));fb((.64,.16,-.14),(.11,.11,.17),fm('#ffd24a'),.12,500,(0,20,0));flame(.67,.13,-.10,.34,.10);eye(.165,.20,-.265,.085,'#e89018',lid='#c85410',rz=14);[fb((s*.17,-.27,.335),(.07,.03,.022),D,.02,120,(0,s*18,0)) for s in(-1,1)]
def b1():  # 水龜
    S=mat('#5ab8e8',ro=.42,ss=.25,noise_=.12,nsc=9,coat=.3);B_=mat('#f4e6b8',ro=.5,noise_=.08,ss=.2)
    lathe([(0,-.05),(.50,-.03),(.56,.03),(.50,.12),(.30,.24),(0,.30)],mat('#1f7a70',ro=.3,coat=.6,noise_=.25,nsc=5,dirt=.5),(0,.04,-.22),(-90,0,0),n=40);torus((0,.03,-.22),.52,.055,mat('#e8c878',ro=.4,noise_=.1),(90,0,0));ball((0,-.06,-.26),(.36,.20,.38),B_);[box((0,-.252+abs(z+.26)*.12,z),(.50,.02,.012),mat('#c8a868',ro=.7),.004) for z in(-.42,-.28,-.14)];[ball((s*.40,-.12,-.22),(.10,.11,.22),S,(0,s*-38,0)) for s in(-1,1)];[ball((s*.20,-.14,-.64),(.14,.19,.11),S) for s in(-1,1)];[claw(s*.20,-.31,-.68,3) for s in(-1,1)];[claw(s*.54,-.17,-.38,3,s=.8) for s in(-1,1)]
    ball((0,-.04,.24),(.34,.30,.28),S,n=40);ball((0,-.22,.14),(.20,.14,.12),S);[ball((s*.24,-.22,.12),(.055,.03,.04),mat('#ff9ab0',ro=.6)) for s in(-1,1)];smile(.12,-.355,.10);[ball((s*.04,-.355,.19),.011,mat('#14384a'),n=8) for s in(-1,1)];eye(.15,.28,-.265,.088,'#2a6ae0',lid='#3a90c0',rz=14);lathe([(0,0),(.10,.07),(.095,.15),(.04,.27),(0,.36)],mat('#a8e8ff',ro=.03,tr=.55,coat=1,em=.12),(0,0,.50),n=28)
    [ball((.12*math.cos(a)*(1+i%2*.8),-.02-.0*i,.44+.02*(i%2)),.022,mat('#8ad8ff',ro=.1,coat=1),n=10) for i,a in enumerate((.4,1.4,2.4))]
def b2():  # 小鹿
    O=fm('#d89850');W=fm('#fff6e8');D=mat('#4a2a18',ro=.4);H=WD('#8a5a30',.3)
    fb((0,0,-.38),(.21,.19,.28),O,.045);fb((0,-.10,-.38),(.14,.12,.22),W,.045,600);[cyl((s*.11,-.06,-.78),.055,.30,O,b=.02) for s in(-1,1)];[fb((s*.11,-.06,-.72),(.065,.07,.16),O,.025,300) for s in(-1,1)];[cyl((s*.11,-.08,-.92),.07,.09,D,b=.02) for s in(-1,1)]
    fb((0,0,.05),(.29,.25,.27),O,.04,1300);fb((0,-.19,-.05),(.15,.15,.11),W,.03,500);nose(.0,-.345,'#3a2018',.055);smile(-.09,-.335,.06);[fb((s*.38,.02,.10),(.19,.05,.085),O,.03,500,(0,s*18,0)) for s in(-1,1)];[ball((s*.38,-.03,.10),(.13,.02,.05),mat('#ffc8b0',ro=.8),(0,s*18,0)) for s in(-1,1)]
    for s in(-1,1):
        tube([(s*.12,0,.28),(s*.18,.02,.46),(s*.30,.02,.60),(s*.40,0,.74)],[.035,.03,.024,.01],H);tube([(s*.17,.02,.44),(s*.10,0,.60),(s*.08,0,.70)],[.025,.018,.008],H);tube([(s*.28,.02,.58),(s*.42,.0,.60),(s*.50,0,.66)],[.022,.016,.008],H)
        for i,(x,z,a) in enumerate(((.40,.72,20),(.08,.68,-10),(.50,.64,60),(.34,.66,-20),(.20,.52,70),(.13,.58,-50))):leafy(s*x,-.01,z,.065,s*a,('#58b838','#7ad048')[i%2])
    for i in range(9):a=i/9*TAU;leafy(.17*math.cos(a),-.02+.17*math.sin(a),-.15,.06,150*math.cos(a),('#58b838','#7ad048')[i%2])
    [ball((s*.10+.06*(i%2),-.14+0*i,.24-.06*i),(.022,.012,.022),W,n=8) for s in(-1,1) for i in range(2)];eye(.135,.09,-.205,.078,'#3a9a3a',lid='#b87438',rz=16)
def b3():  # 雷鳥
    Y=fm('#ffc81e');W=fm('#fff4d0');O_=mat('#f08a18',ro=.35,coat=.4)
    fb((0,0,-.30),(.26,.23,.38),Y,.06,1300);fb((0,-.10,-.34),(.19,.16,.30),W,.05,800);fb((0,-.01,.18),(.27,.25,.25),Y,.05,1300);lathe([(.075,0),(.05,.08),(0,.19)],O_,(0,-.22,.13),(112,0,0),n=16,s=(1,.7,1));eye(.13,.22,-.19,.085,'#e07a10',lid='#d89a10',rz=16)
    for i in range(5):tube([(0,.02,.38),((i-2)*.06,0,.50),((i-2)*.11,.0,.58+.05*(2-abs(i-2)))],[.035,.028,.004],Y)
    for s in(-1,1):
        fb((s*.34,.05,-.02),(.18,.08,.13),Y,.06,500,(0,s*-20,0))
        for i in range(8):
            t=i/7;a=-34+t*96;L=.40-.14*t
            def fe():
                sheet(lambda u,v:(u*L,(v-.5)*.03*math.cos(v*9),(v-.5)*.16*(math.sin(min(1,u*1.05+.12)*math.pi))**.55+.02*u*u),16,6,mat(('#ffcf2a','#fff0a8')[i%2],ro=.55,sheen=.5,noise_=.08,ss=.15),.012);tube([(0,0,0),(L*.9,0,.015)],[.010,.003],IV())
            grp(fe,(s*(.34+.10*(1-t)),.03+i*.006,.06-.22*t),ry=-a if s>0 else 180+a)
        cyl((s*.10,-.06,-.72),.028,.16,O_,b=0);[tube([(s*.10,-.06,-.79),(s*.10+d*.09,-.17,-.82)],[.026,.014],O_) for d in(-1,0,1)]
    poly([(0,.13),(-.07,-.02),(-.01,-.02),(-.05,-.14),(.08,.03),(.015,.03)],GLW('#fff2a0',1.2),.02,(0,-.29,-.28),b=.004)
def b4():  # 暗影狼
    P=fm('#5a3ac0');D=fm('#2c1c6a');W=fm('#9a82e8')
    fb((0,.04,-.40),(.30,.26,.32),P,.08,1300);fb((0,-.12,-.34),(.20,.16,.24),W,.08,700);[fb((s*.25,-.15,-.58),(.115,.12,.25),P,.05,600) for s in(-1,1)];[fb((s*.26,-.24,-.82),(.13,.15,.085),D,.04,400) for s in(-1,1)];[claw(s*.26,-.39,-.85,3,s=1.2) for s in(-1,1)];fb((0,0,.12),(.33,.28,.27),P,.07,1500);[fb((s*.28,-.03,.02),(.12,.12,.17),P,.13,500,(0,s*-30,0)) for s in(-1,1)];fb((0,-.24,.01),(.15,.17,.11),W,.03,500);nose(.08,-.42,r=.055);fang(.06,-.05,-.36,.09,.022);smile(-.035,-.40,.09)
    for s in(-1,1):fb((s*.22,.03,.46),(.10,.06,.24),P,.045,600,(0,s*14,0));ball((s*.22,-.03,.44),(.055,.03,.16),fm('#e090d8'),(0,s*14,0))
    fb((.44,.20,-.40),(.11,.11,.28),D,.12,800,(0,62,0));eye(.15,.16,-.245,.082,'#ff3a4a',lid='#3a2490',rz=14);torus((0,-.28,.31),.05,.012,GLW('#c8a0ff',1.3),(72,0,0),n=24,k=6)
def b5():  # 苔石怪
    S=mat('#a89c86',tex='rock_wall_10',sc=.8,ro=.9,mix=.3,dirt=.55);M_=mat('#5ab02c',ro=.95,noise_=.35,nsc=16)
    def rk(c,s,r=(0,0,0),sd=0):
        o=box((0,0,0),s,S,min(s)*.26,sub=2);o.modifiers['b'].segments=2;xf(o,c,r);tx=bpy.data.textures.new('n','CLOUDS');tx.noise_scale=.22;d=o.modifiers.new('d','DISPLACE');d.texture=tx;d.strength=.07;d.texture_coords='GLOBAL';return o
    rk((0,0,-.34),(.84,.64,.72));rk((0,-.03,.16),(.76,.60,.56));[rk((s*.50,-.02,-.20),(.34,.38,.46),(0,s*8,0)) for s in(-1,1)];[rk((s*.58,-.08,-.52),(.38,.42,.40)) for s in(-1,1)];[rk((s*.21,-.04,-.72),(.36,.46,.34)) for s in(-1,1)];hair(ball((0,.01,.40),(.35,.29,.11),M_),.05,1500,ch=10);hair(ball((-.20,-.14,.32),(.14,.13,.08),M_),.05,500);[hair(ball((s*.56,-.0,-.03),(.12,.13,.05),M_),.04,400) for s in(-1,1)];tube([(.0,0,.46),(.03,0,.60),(.01,0,.68)],.016,mat('#4a9a28'));leafy(.01,-.0,.66,.08,50);leafy(.01,0,.66,.08,-55)
    eye(.135,.18,-.285,.075,'#58d030',lid='#857a66',rz=6);box((0,-.305,.02),(.24,.04,.06),mat('#3a2c24',ro=.9),.02);[box((x,-.315,.035-.02*(i%2)),(.045,.03,.04),IV(),.008) for i,x in enumerate((-.08,-.03,.02,.07))];[ball((x,-.27,z),.028,mat('#ffb0c8',ro=.7),n=10) for x,z in((.2,-.2),(-.24,-.4))]
def b6():  # 水蛇
    S=mat('#48b4f0',ro=.28,ss=.25,coat=.6,noise_=.12,nsc=10);W=mat('#e4f6ff',ro=.35,ss=.3,coat=.4);D=mat('#1f6ac0',ro=.3,coat=.5)
    P=[(.58*math.cos(a)*(1-.10*a/6),.10+.30*math.sin(a),-.70+.036*a) for a in[i*.22+2.0 for i in range(28)]]+[(-.10,.05,-.42),(0,.02,-.26),(0,0,-.08),(0,0,.06)];tube(P,[.05+.13*min(1,i/9) for i in range(28)]+[.19,.19,.18,.17],S,n=20);[box((0,-.165-.02*math.sin(i),-.44+i*.075),(.19,.05,.05),W,.02,(0,0,0)) for i in range(7)]
    ball((0,-.02,.26),(.31,.28,.25),S,n=40);ball((0,-.22,.19),(.20,.15,.12),S);smile(.15,-.365,.11);[ball((s*.05,-.36,.24),.012,mat('#103a5a'),n=8) for s in(-1,1)];eye(.145,.30,-.235,.082,'#1f5ae0',lid='#2f84c8',rz=15);[ball((s*.22,-.22,.17),(.05,.03,.035),mat('#ff9ab0',ro=.6)) for s in(-1,1)]
    for s in(-1,1):[tube([(s*.26,.04,.26),(s*(.40+.03*i),.06,.30+.10*(1-i)),(s*(.50+.0*i),.08,.36+.16*(1-i))],[.05,.035,.005],D) for i in range(3)]
    for i in range(4):tube([(0,.04+.05*i,.46),(0,.08+.06*i,.62-.05*i),(0,.18+.07*i,.74-.09*i)],[.055,.04,.004],(D,W)[i%2])
    tube([(.52,-.10,-.66),(.66,-.12,-.52),(.70,-.12,-.36)],[.07,.05,.035],S);[tube([(.70,-.12,-.36),(.70+d*.09,-.12,-.26),(.70+d*.13,-.12,-.14)],[.04,.035,.004],W) for d in(-1,0,1)]
def b7():  # 熔岩牛
    M_=mat('#3a2018',tex='rock_wall_10',sc=.6,ro=.85,mix=.2,dirt=.3);n=M_.node_tree;v=n.nodes.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=2.5;tc=n.nodes.new('ShaderNodeTexCoord');z=n.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=3;mx=n.nodes.new('ShaderNodeVectorMath');mx.operation='MULTIPLY_ADD';mx.inputs[1].default_value=(.25,.25,.25);n.links.new(tc.outputs['Object'],z.inputs[0]);n.links.new(z.outputs[1],mx.inputs[0]);n.links.new(tc.outputs['Object'],mx.inputs[2]);n.links.new(mx.outputs[0],v.inputs['Vector']);r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=(1.6,.75,.12,1);e[1].position=.06;e[1].color=(0,0,0,1);q=e.new(.024);q.color=(1.1,.22,.01,1);n.links.new(v.outputs[0],r.inputs[0]);b=n.nodes['Principled BSDF'];n.links.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.2
    def g(c,r,s=0):o=ball(c,r,M_,n=40,disp=.28,ds=.45,seed=s);return o
    g((0,.02,-.32),(.40,.32,.38),1);g((0,-.05,.14),(.34,.30,.28),2);[g((s*.44,-.08,-.34),(.15,.17,.28),3+s) for s in(-1,1)];[g((s*.48,-.16,-.66),(.17,.18,.14),6+s) for s in(-1,1)];[g((s*.20,-.10,-.76),(.17,.21,.14),9+s) for s in(-1,1)];ball((0,-.30,.02),(.18,.12,.12),mat('#5a382c',ro=.7,noise_=.3),disp=.2,ds=.3);[ball((s*.06,-.415,.05),(.022,.012,.016),GLW('#ff7a20'),n=10) for s in(-1,1)];fang(.10,-.06,-.37,-.09,.025)
    for s in(-1,1):tube([(s*.24,0,.30),(s*.44,-.02,.36),(s*.56,-.04,.52),(s*.52,-.06,.70)],[.085,.07,.05,.006],mat('#e8cfa8',ro=.4,noise_=.3,nsc=8,dirt=.4))
    for i in range(5):lathe([(.05,0),(0,.16-.02*abs(i-2))],GLW('#ff8a20',1),((i-2)*.09,.02,.36),(0,(i-2)*12,0),n=6,smooth=False)
    eye(.14,.17,-.27,.07,'#ffb020',lid='#3a2018',rz=12)
def b8():  # 獅子
    O=fm('#ffb63a');M_=fm('#e0520e');W=fm('#fff2d8')
    fb((0,.02,-.42),(.23,.21,.28),O,.05);fb((0,-.10,-.42),(.15,.12,.22),W,.05,600);[fb((s*.15,-.14,-.74),(.095,.12,.15),O,.03,400) for s in(-1,1)];[fb((s*.17,-.22,-.84),(.11,.13,.07),W,.03,300) for s in(-1,1)];tube([(.20,.14,-.60),(.42,.14,-.58),(.54,.12,-.40)],[.04,.035,.03],O);fb((.56,.11,-.32),(.09,.08,.12),M_,.10,400)
    for i in range(15):a=i/15*TAU;fb((.33*math.cos(a),.06,.12+.33*math.sin(a)),(.14,.10,.14),(M_,fm('#f47a1a'))[i%2],.17,500,cl=.5)
    fb((0,-.03,.12),(.29,.26,.27),O,.04,1300);[fb((s*.085,-.24,.03),(.10,.09,.08),W,.03,400) for s in(-1,1)];nose(.10,-.335,'#7a2a1a',.055);smile(.0,-.325,.07);[fb((s*.24,-.06,.37),(.08,.05,.08),O,.03,300) for s in(-1,1)];eye(.13,.19,-.225,.078,'#e88a10',lid='#d88a1a',rz=14)
def b9():  # 紫惡魔
    P=fm('#7a32e0');D=mat('#3a1a5a',ro=.5,noise_=.2,dirt=.4);M=mat('#2a0a30',ro=.5);H=mat('#c8a890',ro=.4,noise_=.3,nsc=9,dirt=.4)
    fb((0,0,-.10),(.34,.28,.44),P,.09,2200);[fb((s*.20,-.10,-.62),(.12,.15,.10),P,.06,500) for s in(-1,1)];[claw(s*.20,-.25,-.68,3,s=1.1) for s in(-1,1)];eye(.15,.14,-.235,.105,'#ffd020',lid='#5a22a8',rz=14);ball((0,-.25,-.14),(.20,.07,.10),M);[lathe([(.026,0),(0,(-.08 if i%2 else -.06))],mat('#fff8e8',ro=.2,coat=.5),(-.13+i*.065,-.30,-.06),n=8) for i in range(5)];[lathe([(.024,0),(0,.07)],mat('#fff8e8',ro=.2,coat=.5),(-.10+i*.065,-.30,-.22),n=8) for i in range(4)]
    for s in(-1,1):
        tube([(s*.18,0,.28),(s*.30,0,.42),(s*.46,-.02,.50),(s*.52,-.03,.68)],[.07,.06,.045,.005],H);tube([(s*.30,-.05,-.06),(s*.48,-.10,-.16),(s*.60,-.16,-.06)],[.06,.05,.045],D);ball((s*.61,-.17,-.02),.075,D);[tube([(s*.61+d*.05,-.20,.02),(s*.62+d*.08,-.24,.12)],[.022,.003],IV()) for d in(-1,0,1)]
    ball((0,-.27,.30),(.04,.02,.04),GLW('#ff60d0'),n=12)
def reg(i):
    toy(f'bst{i}',200,1,fit=1,tilt=7,breath=8,pad=1.3)(lambda t,k:globals()[f'b{i}']());T[f'beast{i}']=T.pop('<lambda>')
for i in range(10):reg(i)
