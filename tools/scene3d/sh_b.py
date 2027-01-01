"""盤面上的小東西：毛線球、銅釘、星星、箭頭、燈、石板、琺瑯磚、骨牌、寶石、樹、帳篷、提燈"""
from piece import *
from sheets import sheet,add
L=sheet('small',140)
def yarn():
    m=tint(.95,t='knitted_fleece',sc=.5,k=.35,gain=1.5,bump=.7); ball(.77,m); q=random.Random(4)
    for g in range(5):
        a=Vector((q.uniform(-.8,.8),q.uniform(-.8,.8),q.uniform(-.2,.6))).normalized() if g else Vector((.5,.6,.2)).normalized(); B=a.to_track_quat('Z','Y').to_matrix().to_4x4()
        for i in range(-6,7):
            h=i*.058; r=math.sqrt(max(.01,.80**2-h*h))+.012*g; o=ring(r,.036,m); o.matrix_world=Matrix.Rotation(q.uniform(-.05,.05),4,'X')@B@Matrix.Translation((0,0,h))
add(L,'t2yr',yarn,t=True,ext=.98)
def btn(a,b):
    loft(circ(.86),[(.05,-.3),(0,-.26,0),(0,.05,0)]+arc(0,.05,.08,.14,5)+[(.17,.14,0)]+arc(.17,.14,.25,.03,5,1,False),[a,b])
for k,a in dict(wood=lambda:[tm('white_oak_veneer',1.5,(1,.92,.76),1.15,coat=.3)]*2,blue=lambda:[tm('white_oak_veneer',1.5,(.12,.42,1),1.7,coat=.5)]*2,gold=lambda:[gold(.2),tm('white_oak_veneer',1.5,(1,.82,.45),1.2,coat=.4)],red=lambda:[tm('white_oak_veneer',1.5,(1,.16,.10),1.1,coat=.5)]*2).items(): add(L,'t2bt/'+k,lambda a=a:btn(*a()),ext=.96)
def pin(k):
    b=brass(.24); loft(circ(.86),[(.04,-.3),(0,-.26,0),(0,-.04,0)]+arc(0,-.04,.09,.04,5)+arc(.10,.04,.20,.15,5)+arc(.20,.15,.34,.03,5,0,False),[b])
    if k<2: ball(.5,[cm((.95,.91,.84),.10,coat=1,sss=.2),cm((.02,.62,.50),.10,coat=1,sss=.2)][k],(0,0,.12),(1,1,.72))
    else: loft(ngon(.56,8,22,.03),[(0,-.1),(0,.16,0),(.20,.42,0)],[glass((.55,.2,1),.02,1.7)]); loft(circ(.5),[(0,.02),(0,.03,0)],[cm((.8,.6,1),.4,em=.6)])
for k in range(3): add(L,f't2pn/k{k}',lambda k=k:pin(k),ext=.96)
def st(i,n): o=prism(star(.94,.50),-.20,.20,.12,gold(.16),rs=5); o.rotation_euler=(0,math.sin(i/n*6.2832)*.75,0)
add(L,'t2st/#ffb71e',st,14)
def head(i,n):
    o=prism([(.88,0),(-.34,.80),(-.16,0),(-.34,-.80)],-.22,.20,.10,tint(.18,1,nb=.03,lv=.88),rs=5); o.rotation_euler=(0,0,i*math.pi/2)
add(L,'t2ah',head,4,t=True)
def cross():
    for a in(45,-45): prism([(-.84,-.15),(.84,-.15),(.84,.15),(-.84,.15)],-.14,.14,.05,tint(.35,.3,nb=.08,me=0)).rotation_euler=(0,0,R(a))
add(L,'t3xx',cross,t=True,ext=.9)
def post(on):
    s=tm('white_plaster_rough_01',2,(.86,.86,.88),1,bump=.5); loft(circ(.82),[(0,-.3),(0,-.02,0)]+arc(0,-.02,.07,.05,4)+[(.16,.05,0),(.18,.12,0)]+arc(.18,.12,.24,.18,3),[s])
    ball(.43,cm((1,.72,.25),.1,coat=1,em=1.6) if on else cm((.88,.92,.94),.06,coat=1,sss=.3),(0,0,.20))
for k in(0,1): add(L,f't3po/o{k}',lambda k=k:post(k),ext=.95)
def bush(i,n):
    g=[cm(c,.45,spec=.35) for c in((.05,.20,.035),(.09,.30,.05),(.15,.40,.07))]; ball(.60,cm((.02,.06,.015),.9)); leaves(1500,.86,g,s=.17,seed=i+1); q=random.Random(i*5+2)
    for k in range(7):
        d=Vector((q.gauss(0,.55),q.gauss(0,.55),.9)).normalized()*.93; w=cm([(.95,.90,.92),(.90,.25,.42)][k%2],.5,sss=.3)
        for j in range(5): a=j*1.2566; ball(.055,w,d+Vector((math.cos(a)*.06,math.sin(a)*.06,0)),(1,1,.5))
        ball(.03,cm((1,.65,.08),.5),d+Vector((0,0,.03)))
add(L,'t3bh',bush,3); add(L,'t4lw',bush,3)
def slice_(k):
    c=[(1,.80,.55),(.30,.72,.28),(.95,.28,.20)][k]; f=circ(.90,90,.02,7); b=tm('pine_bark',1.2,(1,.85,.7),1.1,bump=1.2); m,n,p=__import__('piece')._new(); P_=__import__('piece')
    t=n.nodes.new('ShaderNodeTexWave'); t.wave_type='RINGS'; t.rings_direction='Z'; t.inputs['Scale'].default_value=3.4; t.inputs['Distortion'].default_value=2.2; t.inputs['Detail'].default_value=4; t.inputs['Detail Scale'].default_value=1.4; x=n.nodes.new('ShaderNodeTexCoord'); n.links.new(x.outputs['Object'],t.inputs['Vector'])
    r=n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.34*c[0],.22*c[1],.13*c[2],1); r.color_ramp.elements[1].color=(.78*c[0],.62*c[1],.44*c[2],1); n.links.new(t.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.6; P_._bump(n,p,.25,1,t.outputs[0])
    loft(f,[(.02,-.34),(0,-.3,0),(0,.06,0)]+arc(0,.06,.06,.11,4)+[(.10,.11,1)],[b,m])
for k in range(3): add(L,f't4lg/k{k}',lambda k=k:slice_(k),ext=.98)
def flag():
    w=tm('white_oak_veneer',1,(1,.75,.5)); tube([(-.32,-.82,0),(-.32,.84,0)],.05,w,smooth=False); ball(.09,gold(),(-.32,.90,0)); ico(.26,tm('farm_soil',1,gain=1.3),(-.32,-.84,0),(1,.45,1),4,.06,.1)
    me=bpy.data.meshes.new('f'); N=18; V=[]; F=[]
    for i in range(N+1):
        u=i/N; h=.32*(1-.75*u*u)
        for j in range(7): V.append((-.30+.86*u,.46+(j/6*2-1)*h,.11*math.sin(u*6.5)))
    for i in range(N):
        for j in range(6): a=i*7+j; F.append((a,a+7,a+8,a+1))
    me.from_pydata(V,[],F); from piece import _link; o=_link(me,[tint(.8,t='rough_linen',sc=.8,k=.4,gain=1.5)]); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02
add(L,'t4fl',flag,t=True,tilt=.2,ext=1.05,up='y')
def pip(): loft(circ(.84,48),[(0,.0)]+arc(0,0,.62,-.36,8,0,False),[tint(.14,1)],back=False)
add(L,'t4pp',pip,t=True,ext=.80,floor=False)
def pearl(): ball(.84,cm((.90,.91,.95),.08,coat=1,sss=.3))
add(L,'t2pl',pearl,ext=.95)
def soil_flag(i,n):
    w=cm((.85,.84,.80),.3,coat=.5); tube([(-.30,-.70,0),(-.30,.76,0)],.05,w,smooth=False); ball(.09,gold(),(-.30,.82,0)); ico(.30,tm('farm_soil',1,gain=1.3),(-.30,-.74,0),(1.1,.45,1),4,.06,.1)
    from piece import _link; me=bpy.data.meshes.new('f'); N=20; V=[]; F=[]; ph=i/n*6.2832
    for a in range(N+1):
        u=a/N; h=.36*(1-u)+.005
        for j in range(7): V.append((-.28+1.12*u,.40+(j/6*2-1)*h,.13*math.sin(u*5.5-ph)*min(1,u*2.2)))
    for a in range(N):
        for j in range(6): q=a*7+j; F.append((q,q+7,q+8,q+1))
    me.from_pydata(V,[],F); o=_link(me,[tm('rough_linen',.8,(1,.05,.05),1.3,ro=.8)]); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.02
add(L,'tyflag',soil_flag,8,up='y')
def mine():
    m=cm((.045,.047,.055),.34,.9,bump=.5,bs=9); ball(.56,m)
    for x in(-1,0,1):
        for y in(-1,0,1):
            for z in(-1,0,1):
                if abs(x)+abs(y)+abs(z) in(1,3): d=Vector((x,y,z)).normalized(); o=lathe([(0,0),(.11,0),(.085,.16),(.07,.20),(0,.22)],[steel(.35)],24,'z'); o.matrix_world=Matrix.Translation(d*.53)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
    ring(.56,.03,iron(.4)); ball(.12,cm((1,.06,.03),.1,em=2.2),(-.16,.18,.50))
add(L,'tymine',mine)
# ---------- 燈、琺瑯、骨牌 ----------
Q=sheet('enamel',210)
def lamp(v):
    m=tm('rusty_metal_04',2,(1,.72,.45),1.25,me=.75,ro=.42); loft(rr(.94,.94,.22),[(.05,-.42),(0,-.38,0),(0,.06,0)]+arc(0,.06,.10,.17,5)+[(.17,.17,0)],[m],cap=False,back=False)
    o=loft(lambda o_:[(x,y) for x,y in circ(.80,96)(o_)],[(0,-.2),(0,.19,0)]+arc(0,.19,.06,.25,4)+[(.085,.25,0)]+arc(.085,.25,.13,.08,4,0,False),[brass(.25)],cap=False,back=False)
    loft(rr(.80,.80,.1),[(0,.10),(0,.12,0)],[m])
    for x in(-.77,.77):
        for y in(-.77,.77): ball(.075,brass(.2),(x,y,.17),(1,1,.6))
    c=[(.03,.10,.42),(1,.05,.34),(1,.30,.015)][v]; loft(circ(.74),[(0,.13),(0,.14,0)],[cm(c,.5,em=[.12,1.1,1.15][v])]); prism(star(.50,.50),.15,.20,.02,cm((.16,.30,.75) if not v else (1,.88,.5),.3,em=0 if not v else 3)); ball(.74,glass((.93,.96,1),.0,1.3),(0,0,.14),(1,1,.42))
for v in range(3): add(Q,f't2lm/v{v}',lambda v=v:lamp(v))
def day(nt,kp):
    b=tm('moon_flat_macro_01',3,(.05,.13,.95) if nt else (.05,.42,.90),2.3 if nt else 1.9,ro=.08,coat=1,bump=0); tile(.94,.94,.16,-.44,.24,.13,[b])
    if nt:
        q=random.Random(3)
        for i in range(16): ball(q.uniform(.012,.026),cm((1,.95,.8),.3,em=1.5),(q.uniform(-.8,.8),q.uniform(-.8,.8),.245),(1,1,.4))
    else:
        w=cm((.95,.97,1),.1,coat=1)
        for x,y,r in((-.55,-.62,.16),(-.36,-.66,.13),(.60,.62,.15),(.42,.68,.11),(.64,-.66,.13),(-.66,.60,.12)): ball(r,w,(x,y,.24),(1.3,.8,.12))
    if kp: loft(rr(.84,.84,.13),[(0,.2),(0,.27,0),(.015,.29,0),(.055,.29,0),(.07,.27,0),(.07,.2,0)],[gold(.2)],cap=False,back=False)
    if not nt:
        g=gold(.18)
        for i in range(16): a=R(i*22.5); r=.62 if i%2 else .52; w=.09 if i%2 else .065; o=prism([(.30,-w),(r,0),(.30,w)],.22,.32,.018,g); o.rotation_euler=(0,0,a)
        o=ball(.33,g,(0,0,.24),(1,1,.5)); ring(.33,.025,g,(0,0,.27))
        for x in(-.12,.12): ball(.035,cm((.25,.12,.02),.4),(x,.06,.395))
        tube([(-.13,-.07,.385),(-.07,-.125,.39),(0,-.145,.395),(.07,-.125,.39),(.13,-.07,.385)],.016,cm((.25,.12,.02),.4))
    else:
        s=cm((1,.94,.78),.3,.35,bump=.1,bs=8,coat=.5,em=.12); P=[(.52*math.cos(R(a))-.06,.52*math.sin(R(a))) for a in range(62,338,8)]; c=(.25,.12); P+=[(.42*math.cos(R(a))+c[0]-.06,.42*math.sin(R(a))+c[1]) for a in range(296,20,-8)]
        prism([(.54*math.cos(R(a))-.06,.54*math.sin(R(a))) for a in range(48,318,9)]+[(.17+.40*math.cos(R(a)),.15+.40*math.sin(R(a))) for a in range(290,68,-9)],.20,.34,.04,s); prism([(x+.24,y+.15) for x,y in star(.19,.45)],.22,.31,.02,gold(.2))
for nt in(0,1):
    for kp in(0,1): add(Q,f't4dn/{nt}_{kp}',lambda nt=nt,kp=kp:day(nt,kp))
def bone(k,bad):
    w,h=[(.86,.86),(.96,.46),(.46,.96)][k]; m=tm('white_maple_veneer',3,(1,.62,.58) if bad else (1,.96,.88),1.3,ro=.2,coat=.7,bump=.04) if k else tm('walnut_veneer',2,(1,.62,.58) if bad else (1,.85,.66),1.45,ro=.5,coat=.2)
    loft(rr(w,h,.16 if not k else .11),[(.05,-.34),(0,-.30,0),(0,.02,0)]+arc(0,.02,.09,.12,5),[m])
    if k:
        g=cm((.16,.10,.06),.6); box((0,0,.121),(.018,.72,.012) if k==1 else (.72,.018,.012),g,.004); ball(.055,brass(.2),(0,0,.12),(1,1,.7))
for k in range(3):
    for b in(0,1): add(Q,f't4do/{k}_{b}',lambda k=k,b=b:bone(k,b))
# 密碼寶石：黃銅框、玻璃面、象牙浮雕符號
RC=[(.90,.02,.05),(1,.56,.02),(.02,.42,.95),(.03,.50,.07),(.36,.05,.90),(1,.20,.02),(1,.20,.50),(.62,.70,.82)]
def rune(k):
    br=brass(.22); loft(circ(.90),[(.03,-.34),(0,-.3,0),(0,-.02,0)]+arc(0,-.02,.08,.09,5)+[(.12,.09,0)]+arc(.12,.09,.17,.0,3,0,False),[br])
    for i in range(8): a=R(i*45+22.5); ball(.05,br,(.83*math.cos(a),.83*math.sin(a),.08))
    ball(.72,cm(RC[k],.05,coat=1,sss=.35,em=.10),(0,0,-.02),(1,1,.46)); iv=cm((1,.97,.90),.2,coat=1,em=.35); z=.335; r=.045
    T=lambda P,c=True:tube([(x,y,z-.30*(x*x+y*y)) for x,y in P],r,iv,c,smooth=False); C=lambda q:[(q*math.cos(R(a)),q*math.sin(R(a))) for a in range(0,360,12)]
    [lambda:T([(0,.34),(.32,-.22),(-.32,-.22)]),lambda:T(C(.29)),lambda:(T([(0,-.34),(0,.34)],False),T([(-.34,0),(.34,0)],False)),lambda:T([(-.26,-.26),(.26,-.26),(.26,.26),(-.26,.26)]),lambda:T([(0,-.36),(.36,0),(0,.36),(-.36,0)]),lambda:(T([(-.26,-.26),(.26,.26)],False),T([(-.26,.26),(.26,-.26)],False)),lambda:T([(.12,.36),(-.16,-.02),(.16,.02),(-.12,-.36)],False),lambda:T([(.3*math.cos(R(a)),.3*math.sin(R(a))) for a in range(50,311,13)],False)][k]()
for k in range(8): add(Q,f't4rn{k}',lambda k=k:rune(k),ext=.96)
