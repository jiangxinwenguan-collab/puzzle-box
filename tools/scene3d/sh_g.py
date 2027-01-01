"""機關和場地：巴士、花箱、冰洞、熔岩牆、巨石、尖刺、鎖門、軌道板、石柱面、翻面暗棋、車站、隧道口、鏡子、傳送門、稜鏡、骰子"""
from piece import *
from piece import _link
from sheets import sheet,add
from sh_e import grad,mesh,cv
from sh_f import turn
M=sheet('mech',192)
def planter():
    t=tm('clay_plaster',2,(1,.36,.16),1.35,ro=.6,bump=.5); loft(rr(.94,.94,.14),[(.08,-.5),(0,-.40,0),(0,.18,0)]+arc(0,.18,.06,.26,4)+[(.12,.26,0),(.15,.22,0),(.17,.05,0)],[t,tm('farm_soil',1)]); g=[cm(c,.45) for c in((.05,.22,.04),(.10,.34,.06),(.20,.46,.10))]; leaves(900,.78,g,(0,0,.06),.16,(1,1,.55),5); q=random.Random(4)
    for k in range(16):
        x,y=q.uniform(-.62,.62),q.uniform(-.62,.62); c=[(1,.55,.05),(.95,.08,.22),(.96,.93,.94),(.75,.20,.80)][k%4]; z=.44-.25*(x*x+y*y)
        for j in range(6): a=j*1.047; ball(.062,cm(c,.5,sss=.3),(x+.075*math.cos(a),y+.075*math.sin(a),z),(1,1,.45))
        ball(.045,cm((1,.62,.05),.5),(x,y,z+.03))
add(M,'t2pl2',planter)
def hole():
    o=loft(lambda o_:circ(.97-o_,90,.02,7)(0) if o_<.1 else circ(.97-o_,90,.05,5,1)(0),[(.02,-.3),(0,-.1,0),(.02,.06,0),(.08,.13,0),(.16,.13,0),(.22,.06,0),(.26,-.14,1),(.29,-.40,1)],[cm((.88,.94,1),.7,sss=.6,bump=.7,bs=10),cm((.06,.42,.72),.08,coat=1,sss=.4,bump=.2,bs=5)],cap=False); loft(circ(.75),[(0,-.5),(0,-.40,0)],[cm((.0,.06,.20),.02,coat=1,bump=.25,bs=4)])
add(M,'t5ho',hole)
def lava(i,n):
    o=tile(.95,.95,.18,-.5,.28,.14,[tm('dark_rock_02' if 0 else 'rock_08',1.8,(.34,.24,.25),1.1,bump=1,off=(i*.3,i*.2,0))]); rough(o,.10,.45,i*3+2,sub=.028)
    V=[]; F=[]; q=random.Random(i*11+5); hot=cm((1,.20,.01),.4,em=5)
    for k in range(5):
        x,y=q.uniform(-.8,.8),q.choice((-.85,.85)); a=math.atan2(-y,-x)+q.uniform(-.5,.5); P_=[]
        for s in range(9): P_.append((max(-.86,min(.86,x)),max(-.86,min(.86,y)),.26+.03*noise.noise(Vector((x*2,y*2,i))))); a+=q.uniform(-.7,.7); x+=.17*math.cos(a); y+=.17*math.sin(a)
        tube(P_,.032,hot,rs=[q.uniform(.5,1.4) for _ in P_],smooth=False)
        kit.pt((P_[4][0],P_[4][1],.5),(1,.25,.03),2.5,.1)
add(M,'t5ba',lava,4)
def boulder(i,n): o=ico(.80,tm('rock_boulder_dry',1.3,(.80,.74,.78),1.15,bump=.8,off=(i*.3,0,0)),(0,-.04,0),(1,.93,.88),6,.30,.75,i*2+1,1.0)
add(M,'t5bo',boulder,3)
def spikes():
    i=iron(.45); loft(rr(.96,.80,.07),[(.03,-.4),(0,-.36,0),(0,.12,0)]+arc(0,.12,.05,.18,4)+[(.13,.18,0),(.15,.14,0),(.16,-.18,0)],[tm('rusty_metal_02',1.4,(.55,.5,.55),1)]); s=steel(.16)
    for x in(-.5,0,.5):
        for y in(-.42,.02,.46): o=lathe([(0,0),(.15,0,0),(.13,.06,0),(.02,.62,0),(0,.66,0)],[s],20); o.location=(x,y-.16,.06); o.rotation_euler=(.35,0,0); b=ball(.045,cm((.55,.0,.0),.12,coat=1),(x,y+.33,.28),(1,1.8,1))
add(M,'t5sp',spikes,ext=1.04)
def lock():
    w=lambda k:tm('weathered_planks',1,(1,.56,.30),1.35,rot=(0,0,90),bump=1,off=(k*.3,0,0)); g=brass(.22)
    for k in range(4): box((-.705+k*.47,0,-.1),(.455,1.88,.56),w(k),.03)
    for x in(-.64,.64): box((x,0,.20),(.20,1.9,.10),g,.03); [ball(.07,g,(x,y,.27),(1,1,.7)) for y in(-.7,0,.7)]
    tube([(-.21,.05,.42),(-.21,.26,.42),(-.14,.42,.42),(0,.48,.42),(.14,.42,.42),(.21,.26,.42),(.21,.05,.42)],.058,steel(.14)); loft(rr(.38,.31,.10),[(.03,.22),(0,.28,0),(0,.46,0)]+arc(0,.46,.07,.54,5),[gold(.18)],at=(0,-.20,0)); ball(.078,cm((.01,.005,.005),.9),(0,-.14,.535),(1,1,.15)); prism([(-.03,-.16),(.03,-.16),(.05,-.36),(-.05,-.36)],.53,.545,.002,cm((.01,.005,.005),.9))
add(M,'t5lk',lock)
def track(m,fix,en):
    c=(1,.44,.24) if fix else (1,.72,.40); w=tm('walnut_veneer' if fix else 'white_oak_veneer',1.6,c,1.35,coat=.4,rot=(0,0,90 if fix else 0),off=(m*.13,m*.07,0)); g=brass(.20); D=[(0,1),(1,0),(0,-1),(-1,0)]; on=[D[k] for k in range(4) if m>>k&1]
    tile(.955,.955,.09,-.5,.20,.07,[w]); dk=cm((.07,.025,.010),.7); r=.27
    if on:
        # 凹槽：深色半圓槽＋兩條銅軌
        for x,y in on:
            box((x*.48,y*.48,.203),(.98 if x else r*2,.98 if y else r*2,.006),dk,0)
            P_=[]; 
        loft(circ(r,64),[(0,.19),(0,.207,0)],[dk])
        def rail(P_): tube(P_,.042,g,smooth=len(P_)>2)
        R_=.27; S_=set(on)
        cor=[(1,1),(1,-1),(-1,-1),(-1,1)]
        for sx_,sy in cor:
            a=(sx_,0) in S_; b=(0,sy) in S_
            if a and b: rail([(sx_*.95,sy*R_,.225),(sx_*(R_+.10),sy*R_,.225),(sx_*R_,sy*R_,.225),(sx_*R_,sy*(R_+.10),.225),(sx_*R_,sy*.95,.225)])
            elif a: rail([(sx_*.95,sy*R_,.225),(0,sy*R_,.225)] if 1 else 0)
            elif b: rail([(sx_*R_,sy*.95,.225),(sx_*R_,0,.225)])
            if not a and not b and len(on)==1:
                pass
        for x,y in D:
            if (x,y) not in S_:
                if x: rail([(x*R_,-R_ if (0,-1) not in S_ else -.0,.225),(x*R_,R_ if (0,1) not in S_ else .0,.225)]) if len(on)==1 else None
                else: rail([(-R_ if (-1,0) not in S_ else -.0,y*R_,.225),(R_ if (1,0) not in S_ else .0,y*R_,.225)]) if len(on)==1 else None
        if len(on)==1 or True: [ball(.045,g,(sx_*R_,sy*R_,.225)) for sx_,sy in cor]
    if fix: [ball(.09,g,(x*.76,y*.76,.20),(1,1,.5)) for x in(-1,1) for y in(-1,1)]
    if en: ring(.46,.075,g,(0,0,.24)); loft(circ(.42),[(0,.20),(0,.222,0)],[grad((.02,.006,.003),(.02,.006,.003),0,1,1)]); ball(.30,cm((1,.42,.06),.4,em=1.6),(0,0,.19),(1,1,.15))
for m in range(1,16):
    for fx in(0,1): add(M,f't5tk/{m}_{fx}0',lambda m=m,fx=fx:track(m,fx,0))
for m in(1,2,4,8): add(M,f't5tk/{m}_11',lambda m=m:track(m,1,1))
add(M,'t5tk/0_10',lambda:track(0,1,0))
def face(k,v):
    f=lambda m,z=.1,rc=None:tile(.985,.985,.05,-.5,z,.05,[m],rec=rc)
    if k in(0,1,7): o=f(tm('castle_wall_slates' if 0 else 'rock_wall_10' if 0 else 'concrete_floor_02',1.7,[(.66,.70,.92),(.80,.82,1),0,0,0,0,0,(.95,.85,1)][k],1.55,bump=1,off=(v*.31,v*.17,0)),.12,(.16,.05,0) if k!=7 else None); rough(o,.022,.3,v*3+k,sub=.02)
    elif k==2:
        for j in range(4): box((-.738+j*.492,0,-.1),(.465,1.96,.4),tm('weathered_planks',1.1,(1,.62,.36),1.35,rot=(0,0,90),off=(j*.3+v*.2,0,0),bump=1),.03); [ball(.035,iron(.5),(-.738+j*.492,y,.10),(1,1,.5)) for y in(-.8,.8)]
    elif k==3: f(tm('concrete_floor_02',1.7,(.70,.74,.95),1.5,bump=1),.12); ring(.56,.10,brass(.25),(0,0,.10)); ball(.38,cm((.05,.55,1),.05,coat=1,em=1),(0,0,.06),(1,1,.35))
    elif k==4: f(cm((.10,.55,1),.05,coat=1,em=.9),.08); [tube([(x-1.0,-.95,.10),(x+.9,.95,.10)],.02,cm((.7,.95,1),.2,em=2)) for x in(-.5,0,.5)]; loft(rr(.97,.97,.05),[(0,0),(0,.12,0),(.06,.12,0),(.07,.05,0)],[cm((.75,.96,1),.1,em=2)],cap=False)
    else:
        f(gold(.26),.12,(.20,.07,0)); g=gold(.14)
        if k==5: [prism([(x*s,y*s) for x,y in((.62,0),(0,.62),(-.62,0),(0,-.62))],.03,.14,.03,g,holes=[[(.22*math.cos(R(a)),.22*math.sin(R(a))) for a in range(0,360,15)]]) for s in(1,)]
        else: prism([((.55+.08*math.cos(8*R(a)))*math.cos(R(a)),(.55+.08*math.cos(8*R(a)))*math.sin(R(a))) for a in range(0,360,5)],.03,.14,.03,g,holes=[[(.20*math.cos(R(a)),.20*math.sin(R(a))) for a in range(0,360,15)]])
for k in(0,1,7): [add(M,f't5fc/{k}_{v}',lambda k=k,v=v:face(k,v),ext=.985) for v in range(4)]
for k in(2,3,4,5,6): add(M,f't5fc/{k}_0',lambda k=k:face(k,0),ext=.985)
def flip(i,n):
    """暗棋翻面：0＝蓋著、最後一格＝正面"""
    w=tm('white_oak_veneer',1.5,(1,.58,.30),1.45,coat=.5,bump=.15); a=math.pi*(1-i/(n-1)); d=cm((.16,.05,.015),.5,coat=.3); S_=[(.14,-.18),(.03,-.13,0),(0,-.05,0),(0,.05,0),(.03,.13,0),(.14,.18,0)]
    o=loft(circ(.90,90),S_,[w]); ob=[o]
    for s in(1,-1): q=ring(.68 if s>0 else .66,.020,d,(0,0,.172*s)); q.scale=(1,1,.5); ob.append(q)
    for k in range(4): b=R(k*90); ob.append(ball(.17,d,(.26*math.cos(b),.26*math.sin(b),-.165),(1,1,.16)))
    for o in ob: o.matrix_world=Matrix.Rotation(a,4,'Y')@Matrix.Translation(o.location)@Matrix.Diagonal((*o.scale,1))
add(M,'t6ch',flip,13,ext=1.02)
def mirror(k,i,n):
    c=[brass(.18),steel(.3),cm((.16,.62,.34),.2,.8)][k]; e=[(1,.10,.12),(.10,.14,.3),(.05,1,.45)][k]; loft(rr(.86,.19,.08),[(.02,-.2),(0,-.16,0),(0,.12,0)]+arc(0,.12,.03,.16,3)+[(.055,.16,0),(.065,.12,0)],[c],cap=False); box((0,0,.10),(1.60,.25,.04),cm((.72,.88,1),.02,1,em=.12),0)
    for x in(-.86,.86): loft(circ(.21,48),[(.02,-.26),(0,-.22,0),(0,.16,0)]+arc(0,.16,.05,.22,4),[c],at=(x,0,0))
    loft(circ(.20,48),[(0,-.2),(0,.18,0)]+arc(0,.18,.05,.24,4),[c]); ball(.115,cm(e,.06,coat=1,em=.9 if k!=1 else .1),(0,0,.24),(1,1,.5)); turn(Matrix.Rotation(-i/n*math.pi,4,'Z'))
W=sheet('mirr',136)
for k,d in enumerate(('','/f','/h')): add(W,'ltmir'+d,lambda i,n,k=k:mirror(k,i,n),24,ext=1.08)
def prismg(i,n): prism([(.80*math.cos(R(a)),.80*math.sin(R(a))-.06) for a in(90,210,330)],-.4,.34,.05,glass((.92,.96,1),.0,1.7)); ico(.30,cm((.5,.3,1),.2,em=.6),(0,-.08,-.3),(1,1,.1),3); turn(Matrix.Rotation(i*math.pi/2-math.pi/2,4,'Z'))
add(W,'ltprs',prismg,4,ext=1.05)
def portal(i,n):
    s=steel(.24); ring(.80,.115,s,(0,0,.05)); [ball(.09,cm((.45,.18,1),.05,coat=1,em=1.6),(.80*math.cos(R(a)),.80*math.sin(R(a)),.15)) for a in range(0,360,45)]
    loft(circ(.78),[(0,-.3),(0,-.14,0)],[cm((.03,.008,.10),.6)]); t=i/n*6.2832
    for k in range(3):
        P_=[((.72-.70*u)*math.cos(u*5-t+k*2.094),(.72-.70*u)*math.sin(u*5-t+k*2.094),-.06+.06*u) for u in(j/14 for j in range(15))]; tube(P_,.085,cm(((.40,.12,1),(.70,.30,1),(.20,.20,1))[k],.4,em=2.2),rs=[.25+1.1*math.sin(math.pi*(.08+.9*j/14)) for j in range(15)])
    ball(.16,cm((.95,.85,1),.3,em=5),(0,0,0),(1,1,.4)); kit.pt((0,0,.5),(.5,.2,1),8,.2)
add(W,'ltpor',portal,10)
