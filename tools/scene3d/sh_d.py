"""立著的東西：樹、帳篷、提燈、農作物、木牌、大樓、寶箱、材料、皇冠、大鍋、冰、企鵝、骷髏、果凍、軌道"""
from piece import *
from piece import _link
from sheets import sheet,add
Y=dict(up='y')
L=sheet('camp',210,**Y)
def pine(i,n):
    q=random.Random(i*7+1); g=[cm(c,.6,spec=.3) for c in((.03,.12,.05),(.05,.19,.06),(.10,.28,.08))]; lathe([(.07,-.95),(.05,-.5,0),(.01,.8,0)],[tm('pine_bark',.8)],20)
    me=bpy.data.meshes.new('p'); V=[]; F=[]; MI=[]
    for k in range(420):   # 一根根枝條，兩側長針葉
        t=k/420; y=-.74+1.58*t; R0=(.66*(1-t)**.85+.03)*(.80+.32*q.random()); a=k*2.399+q.uniform(-.3,.3); d=Vector((math.cos(a),-.34+.55*t,math.sin(a))); s=Vector((-math.sin(a),0,math.cos(a))); N=int(7+15*R0)
        for j in range(N):
            u=(j+.5)/N; c=Vector((0,y,0))+d*R0*u+Vector((0,-.12*R0*u*u,0)); l=.105*(1.15-u*.55)
            for sg in(-1,1,0):
                e=c+(s*sg*l+d*l*.75+Vector((0,q.uniform(-.02,.03)+(.05 if sg==0 else 0),0))); b=len(V); w=Vector((0,.011,0)) if sg else s*.011; V+=[tuple(c-w),tuple(c+w),tuple(e)]; F.append((b,b+1,b+2)); MI.append(q.randrange(3))
    me.from_pydata(V,[],F); _link(me,g,False)
    for p,m in zip(me.polygons,MI): p.material_index=m
add(L,'t4pi',pine,3,ext=1.05,tilt=.28,sun=4.2)
def tent(bad):
    c=[(.95,.34,.06),(.97,.88,.74)] if not bad else [(.85,.06,.08),(1,.72,.72)]; M_=[tm('rough_linen',1,c[0],1.35,ro=.9,bump=.6,sss=0),tm('rough_linen',1,c[1],1.35,ro=.9,bump=.6)]; A=Matrix.Rotation(.52,4,'Y'); o_=[]
    for s in(-1,1):
        me=bpy.data.meshes.new('t'); V=[]; F=[]; MI=[]; nz=33; nu=9
        for a in range(nz):
            z=-.74+1.48*a/(nz-1)
            for b in range(nu): u=b/(nu-1); sag=.07*math.sin(math.pi*u)*(.55+.45*math.cos(z*2.0)); V.append((s*(.84*u-sag*.6),.60-1.16*u-sag*.45,z))
        for a in range(nz-1):
            for b in range(nu-1): i=a*nu+b; F.append((i,i+nu,i+nu+1,i+1)); MI.append((a//4)%2)
        me.from_pydata(V,[],F); o=_link(me,M_); [setattr(p,'material_index',m) for p,m in zip(me.polygons,MI)]; m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.025; o_.append(o)
    w=tm('white_oak_veneer',1,(.9,.62,.4))
    # 前面兩片掀開的門簾、裡面透出燈光
    for s in(-1,1): o_.append(prism([(0,.57),(s*.80,-.55),(s*.34,-.55)],.70,.73,.008,M_[1]))
    o_.append(prism([(0,.52),(.76,-.55),(-.76,-.55)],-.72,-.70,.004,M_[0])); o_.append(box((0,-.56,0),(1.6,.03,1.4),tm('rough_linen',1,(.5,.4,.3)),0))
    for z in(-.76,.76): o_.append(tube([(0,-.56,z),(0,.74,z)],.026,w,smooth=False))
    o_.append(tube([(0,.60,-.84),(0,.60,.84)],.026,w,smooth=False))
    for z in(-.5,.5):
        for s in(-1,1): o_.append(tube([(s*.44,-.02,z),(s*1.02,-.60,z*1.2)],.008,cm((.8,.75,.6),.9),smooth=False))
    for o in o_: o.matrix_world=A@o.matrix_world
    p=kit.pt(tuple(A@Vector((0,-.25,.1))),(1,.62,.22),20,.15); ball(.09,cm((1,.72,.3),em=14),tuple(A@Vector((0,-.38,.2))))
for b in(0,1): add(L,f't4tn/b{b}',lambda b=b:tent(b),ext=1.06,tilt=.26,cy=.06)
def lamp(bad):
    c=(1,.10,.05) if bad else (1,.55,.14); L_=obj('wooden_lantern_01',2.0,(0,-.98,0),(0,-28,0)); gl=cm(tuple(x*.9 for x in c) if bad else (1,.46,.08),.15,em=1.5,coat=1)
    for o in L_:
        for i,m in enumerate(o.data.materials):
            if 'glass' in m.name: o.data.materials[i]=gl
    ball(.13,cm(c,em=34),(0,-.42,0),(1,1.5,1)); lathe([(0,-.74),(.12,-.74,0),(.12,-.56,0),(0,-.55,0)],[cm((.95,.90,.78),.5,sss=.4)],24); kit.pt((0,-.25,.0),c,26,.1); kit.pt((0,-.3,.55),c,5,.2)
for b in(0,1): add(L,f't4ln/b{b}',lambda b=b:lamp(b),ext=1.12,tilt=.30,cy=.04)
def sign(ok):
    k=(1,.92,.66) if ok else (1,.80,.58)
    for j in range(3): box((0,-.28+j*.40,0),(1.78+.04*(j%2),.385,.20),tm('weathered_planks',1.7,k,1.55+.15*(j%2),bump=1,off=(j*.37,j*.23,0)),.03,(0,0,(j-1)*.5))
    box((0,-.70,-.13),(.19,.66,.12),tm('weathered_planks',1.5,(1,.74,.52),1.1,rot=(0,0,90),bump=1),.03)
    for x in(-.74,.74):
        for y in(-.28,.52): ball(.05,steel(.35),(x,y,.10),(1,1,.6))
for k in(0,1): add(L,f't4sg/k{k}',lambda k=k:sign(k),ext=1.02)
def spr_(n_,r,h0,h1,cols,lw=.05,ll=.3,seed=0,at=(0,0),droop=.3):
    """一叢往上長的草葉"""
    q=random.Random(seed); me=bpy.data.meshes.new('s'); V=[]; F=[]; MI=[]
    for k in range(n_):
        a=q.uniform(0,6.28); d=Vector((math.cos(a),0,math.sin(a))); s=Vector((-d.z,0,d.x)); R0=r*q.uniform(.3,1); H=q.uniform(h0,h1); b=len(V)
        for j in range(5): u=j/4; c=Vector((at[0],-.5,at[1]))+d*(R0*u*u+.02)+Vector((0,H*u*(1-droop*u*u),0)); w=lw*(.5+u)*(1-u)*1.6+.002; V+=[tuple(c-s*w),tuple(c+s*w)]
        for j in range(4): F.append((b+j*2,b+j*2+1,b+j*2+3,b+j*2+2)); MI.append(q.randrange(len(cols)))
    me.from_pydata(V,[],F); _link(me,cols); [setattr(p,'material_index',m) for p,m in zip(me.polygons,MI)]
def crop(k):
    G=lambda *c:[cm(x,.5,spec=.3,sss=.1) for x in c]; g1=G((.06,.22,.03),(.12,.34,.05),(.20,.45,.08))
    for ci,(sx,sz) in enumerate(((-1,-1),(1,-1),(-1,1),(1,1))):
        x,z=sx*.46,sz*.46; q=random.Random(k*9+ci); at=(x,z)
        if k==0:   # 小麥
            w=G((.80,.56,.16),(.70,.46,.12)); spr_(34,.30,.5,.9,G((.55,.50,.14),(.66,.56,.18)),.018,seed=ci,at=at,droop=.1)
            for j in range(11):
                a=j*2.4; b=Vector((x+math.cos(a)*.26,.20+q.uniform(-.1,.2),z+math.sin(a)*.26))
                for h in range(6):
                    for s in(-1,1): ball(.036,w[h%2],b+Vector((s*.030*math.cos(a),h*.055,s*.030*math.sin(a))),(.8,1.5,.8))
        elif k==1:   # 高麗菜
            for r,c in((.37,(.10,.30,.07)),(.30,(.22,.46,.13)),(.23,(.42,.62,.24))):
                for j in range(6): a=j*1.047+r*9; o=ico(r,cm(c,.45,sss=.2,bump=.5,bs=7),(x+math.cos(a)*r*.30,-.40+(.37-r)*.9,z+math.sin(a)*r*.30),(.62,.62,.16),3,.05,.3,j+ci); o.rotation_euler=(0,-a+math.pi/2,0); o.rotation_euler.rotate_axis('X',-.5)
            ball(.22,cm((.50,.68,.30),.45,sss=.3,bump=.4,bs=8),(x,-.25,z))
        elif k==2:   # 南瓜
            f=cm((.90,.28,.03),.32,coat=.4,sss=.15,bump=.1,bs=5)
            for j in range(9): a=j*.698; ball(.20,f,(x+math.cos(a)*.17,-.28,z+math.sin(a)*.17),(.82,1.15,.82))
            tube([(x,-.06,z),(x+.02,.06,z),(x+.07,.13,z)],.045,cm((.22,.26,.08),.8,bump=.5)); leaves(8,.34,g1,(x+.2,-.34,z+.2),.24,(1,.3,1),ci,w=.6)
        elif k==3:   # 薰衣草
            f=G((.30,.14,.62),(.42,.22,.78),(.22,.10,.50)); spr_(22,.22,.5,.85,G((.18,.30,.14),(.28,.42,.22)),.014,seed=ci,at=at,droop=.05)
            for j in range(7):
                a=j*.9+ci; b=Vector((x+math.cos(a)*.19,.10+q.uniform(-.08,.16),z+math.sin(a)*.19))
                for h in range(7):
                    for s in range(3): t=s*2.09+h; ball(.034,f[(h+s)%3],b+Vector((math.cos(t)*.035*(1-h*.08),h*.050,math.sin(t)*.035*(1-h*.08))))
        elif k==4: spr_(34,.42,.45,.75,G((.06,.34,.26),(.10,.46,.34),(.16,.56,.42)),.045,seed=ci,at=at,droop=.35)
        elif k==5:   # 粉紅花叢
            leaves(150,.36,g1,(x,-.30,z),.17,(1,.8,1),ci)
            for j in range(6):
                a=j*1.047+ci; c=Vector((x+math.cos(a)*.20,-.02+.08*(j%2),z+math.sin(a)*.20)); m=cm((.92,.20,.42),.5,sss=.3)
                for p in range(5): t=p*1.2566; ball(.062,m,c+Vector((math.cos(t)*.07,0,math.sin(t)*.07)),(1,.45,1))
                ball(.036,cm((1,.72,.10),.5),c+Vector((0,.025,0)))
        elif k==6:   # 馬鈴薯
            leaves(170,.36,g1,(x,-.24,z),.17,(1,.75,1),ci)
            for j in range(3): a=j*2.09+ci+.6; ico(.14,cm((.62,.42,.20),.75,bump=.4,bs=12),(x+math.cos(a)*.36,-.47,z+math.sin(a)*.36),(1.2,.8,.9),3,.03,.3,j)
        else:   # 豆苗
            tube([(x,-.5,z),(x,.6,z)],.022,cm((.45,.32,.16),.8),smooth=False); leaves(95,.25,g1,(x,.05,z),.21,(1,2.3,1),ci,w=.55)
            for j in range(5): a=j*2.4; tube([(x+math.cos(a)*.2,-.2+j*.15,z+math.sin(a)*.2),(x+math.cos(a)*.24,-.3+j*.15,z+math.sin(a)*.24),(x+math.cos(a)*.22,-.40+j*.15,z+math.sin(a)*.22)],.032,cm((.55,.70,.16),.4,sss=.2))
for k in range(8): add(L,f't4cr{k}',lambda k=k:crop(k),ext=1.06,tilt=.80,cy=-.05)
def log_palm(i,n):
    b=tm('palm_tree_bark',.8,gain=1.2); P=[(.14*t*t,-.86+1.14*t,0) for t in(0,.25,.5,.75,1)]; tube(P,.085,b,rs=[1.25,1.05,.95,.85,.8]); q=random.Random(i); g=[cm(c,.45) for c in((.05,.22,.04),(.10,.34,.06),(.20,.46,.10))]; me=bpy.data.meshes.new('p'); V=[]; F=[]; MI=[]
    for k in range(13):
        a=k*.4833+i*.4; d=Vector((math.cos(a),0,math.sin(a))); s=Vector((-d.z,0,d.x)); L0=q.uniform(.66,.86); up=q.uniform(.1,.34)
        for j in range(26):
            u=(j+1)/27; c=Vector((.14,.30,0))+d*L0*u+Vector((0,up*math.sin(u*2.2)-.62*u*u,0)); l=.24*math.sin(math.pi*min(1,u*.85+.12))
            for sg in(-1,1): e=c+s*sg*l+d*l*.5+Vector((0,-l*.55,0)); b_=len(V); V+=[tuple(c-d*.016),tuple(c+d*.016),tuple(e)]; F.append((b_,b_+1,b_+2)); MI.append(q.randrange(3))
    me.from_pydata(V,[],F); _link(me,g,False); [setattr(p,'material_index',m) for p,m in zip(me.polygons,MI)]
    for k in range(3): a=k*2.1+.6; ball(.085,cm((.20,.10,.04),.6,bump=.5),(.14+math.cos(a)*.1,.22,math.sin(a)*.1))
add(L,'t4pm',log_palm,2,ext=1.06,tilt=.35)
def isle(i,n):
    s=ico(.98,tm('coast_sand_05',1.5,(1,.86,.60),3.2,ro=.9),(0,-.42,0),(1,.50,1),5,.10,.6,i+1); g=ico(.80,tm('grass_path_2' if 0 else 'aerial_grass_rock',1.6,(.45,1,.25),1.5),(0,-.34,0),(1,.60,1),5,.11,.5,i+4); gr=[cm(c,.55,spec=.3) for c in((.06,.22,.03),(.12,.33,.05),(.20,.44,.08))]
    for k in range(3):
        a=i*1.37*2.1+.42+k*2.2+.5; c=(math.cos(a)*.66,.10,-math.sin(a)*.62); tube([(c[0],-.05,c[2]),(c[0]*1.04,.15,c[2]*1.04),(c[0]*1.12,.34,c[2]*1.1)],.045,tm('palm_tree_bark',.6)); leaves(190,.21,gr,(c[0]*1.02,.36,c[2]*1.02),.13,(1,.5,1),k+i*5,w=.35,bend=.6)
    a2=i*2.9+5.6; ico(.20,tm('rock_08',1,gain=1.3),(math.cos(a2)*.72,-.10,-math.sin(a2)*.70),(1,.8,1),4,.05,.3,i); leaves(200,.55,gr,(0,-.06,0),.09,(1,.14,1),i+30)
I=sheet('isle',230,**Y); add(I,'t2is',isle,4,ext=1.06,tilt=1.1)
# 大樓
BC=[(.20,.52,.72),(.10,.46,.34),(.78,.48,.08),(.80,.27,.10),(.68,.12,.22),(.38,.20,.70),(.15,.25,.75)]
T=sheet('tower',190,**Y)
def tower(v,n):
    H=.20+1.08*v/n; c=BC[(v-1)%7]; wl=tm('concrete_wall_004' if 0 else 'white_stucco',1.2,tuple(.25+.75*x for x in c),1.05); tr=tm('concrete_floor_02',1,(.9,.9,.95),1.3); W=[(.46,0,H)] if v<4 else [(.48,0,H*.68),(.35,H*.68,H)]; box((0,.03,0),(1.10,.06,1.10),tr,.01); q=random.Random(v*7+n)
    for w,y0,y1 in W:
        box((0,(y0+y1)/2,0),(w*2,y1-y0,w*2),wl,.012); nf=max(1,int((y1-max(y0,.07)-.04)/.15)); 
        for f in range(nf):
            y=max(y0,.07)+.09+f*.15
            if y>y1-.06: break
            for x in range(3 if w<.4 else 4):
                X=-w+w*2*(x+.5)/(3 if w<.4 else 4)
                for side in range(4):
                    lit=q.random()>.45; m=cm((1,.70,.34),.3,em=1.7) if lit else cm((.06,.10,.16),.06,coat=1); p=[(X,y,w+.002),(w+.002,y,X),(X,y,-w-.002),(-w-.002,y,X)][side]; s=(.13,.095,.01) if side%2==0 else (.01,.095,.13); box(p,s,m,0); sill=(.15,.014,.03) if side%2==0 else (.03,.014,.15); box((p[0],y-.056,p[2]),sill,tr,0)
        for a,b,s in((0,w-.02,(w*2+.03,.07,.05)),(0,-w+.02,(w*2+.03,.07,.05)),(w-.02,0,(.05,.07,w*2+.03)),(-w+.02,0,(.05,.07,w*2+.03))): box((a,y1+.02,b),s,tr,.006)
    if v==n: tube([(0,H,0),(0,H+.34,0)],.022,steel(.3),smooth=False); ball(.04,cm((1,.08,.06),em=7),(0,H+.36,0))
    elif v==1:
        r=tm('clay_roof_tiles_02',.9,(1,.55,.42),1.2,bump=1)
        for s in(-1,1): box((s*.26,H+.16,0),(.64,.045,1.08),r,.01,(0,0,-s*32))
    else: box((.15,H+.06,.02),(.22,.13,.20),tr,.01); cyl((-.14,H+.09,-.08),.09,.17,tm('rusty_metal_02',.6),(90,0,0)); cyl((.14,H+.13,.02),.05,.02,iron(),(90,0,0))
    if v>=2: leaves(40,.12,[cm((.08,.30,.05),.6)],(-.16,H+.05,.18),.06,(1,.5,1),v)
for n in(4,5,6,7):
    for v in range(1,n+1): add(T,f't4bd/{v}_{n}',lambda v=v,n=n:tower(v,n),ext=.86,cy=.545,tilt=.58,ss=1.6)
