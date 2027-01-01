"""盤面上的磚石：石板、古墓泥板、蜂巢、草皮、木箱、磚牆、水管、齒輪"""
from piece import *
from sheets import sheet,add
L=sheet('stone',180)
def block(i,t,sc=2.2,tn=None,g=1,d=.05,ds=.5,r=.12,bv=.10,rec=None,ro=None,sub=.028,bump=.6):
    o=tile(.95,.95,r,-.5,.28,bv,[tm(t,sc,tn,g,bump=bump,off=(i*.37+.1,i*.21,0),ro=ro)],rec=rec); rough(o,d,ds,i*3+1,sub=sub); return o
def slab(on,i):
    block(i,'rock_wall_10' if 0 else 'mossy_rock',2.6,(.80,.88,1),1.15,.07,.55,.22,.16)
    m=cm((.10,1,.80),.4,em=5) if on else cm((.05,.06,.07),.9)
    for r,w in((.52,.030),(.36,.026)): ring(r,w,m,(0,0,.325)).scale=(1,1,1.1)
    for k in range(8): a=R(k*45); tube([(.36*math.cos(a),.36*math.sin(a),.33),(.52*math.cos(a),.52*math.sin(a),.33)],.024,m,smooth=False)
    if on: p=kit.pt((0,0,.75),(.2,1,.85),9,.3)
for on in(0,1): add(L,f't2sl/{on}',lambda i,n,on=on:slab(on,i),3,ext=1.02)
def bk(bad,i): block(i,'castle_brick_07' if 0 else 'rock_wall_15',3,(1,.42,.45) if bad else (.72,.78,.95),1.25,.03,.4,.08,.07,(.20,.07,0))
for b in(0,1): add(L,f't4bk/b{b}',lambda i,n,b=b:bk(b,i),3)
def pt(i,n): block(i,'rock_boulder_dry',2.2,(1,.98,.92),1.5,.05,.5,.18,.12)
add(L,'t3pt',pt,3)
TB=dict(lime=((1,.90,.70),1.5),hot=((1,.90,.58),1.75),sel=((1,.62,.10),1.9),done=((.70,1,.62),1.5),dark=((.26,.17,.30),.9),plain=((.62,.42,.28),1),key=((1,.68,.25),1.6),off=((.50,.42,.34),1),red=((1,.42,.36),1.4))
def tab(k,i):
    c,g=TB[k]; block(i,'sandstone_cracks',3.2,c,g,.022,.35,.09,.07,(.15,.06,0),ro=.7)
    if k in('dark','sel'): loft(rr(.80,.80,.05),[(0,.15),(0,.245,0),(.03,.245,0),(.03,.15,0)],[gold(.24)],cap=False,back=False)
for k in TB:
    add(L,'t4tb/'+k,(lambda i=0,n=1,k=k:tab(k,i)) if k in('key','sel') else (lambda i,n,k=k:tab(k,i)),1 if k in('key','sel') else 3)
def sod(i,n):
    o=tile(.95,.95,.16,-.5,.16,.12,[tm('farm_soil',1.6,gain=1.25)]); rough(o,.04,.4,i); q=random.Random(i+5); g=[cm(c,.5,spec=.3) for c in((.10,.28,.03),(.17,.42,.05),(.27,.52,.08))]; from piece import _link
    me=bpy.data.meshes.new('g'); V=[]; F=[]; MI=[]
    for k in range(3600):
        x,y=q.uniform(-.93,.93),q.uniform(-.93,.93)
        if max(abs(x),abs(y))>.82 and (abs(x)+abs(y))>1.72: continue
        a=q.uniform(0,6.3); h=q.uniform(.10,.24); lx,ly=q.gauss(0,.075),q.gauss(0,.075); w=.014; b=len(V); dx,dy=math.cos(a)*w,math.sin(a)*w; V+=[(x-dx,y-dy,.10),(x+dx,y+dy,.10),(x+lx*.5+dx*.7,y+ly*.5+dy*.7,.10+h*.65),(x+lx*.5-dx*.7,y+ly*.5-dy*.7,.10+h*.65),(x+lx*1.3,y+ly*1.3,.10+h)]; F+=[(b,b+1,b+2,b+3),(b+3,b+2,b+4)]; MI+=[q.randrange(3)]*2
    me.from_pydata(V,[],F); _link(me,g)
    for p,m in zip(me.polygons,MI): p.material_index=m
    for k in range(2+i%2):
        x,y=q.uniform(-.7,.7),q.uniform(-.7,.7)
        for j in range(6): a=j*1.047; ball(.045,cm((.95,.94,.90),.5,sss=.2),(x+math.cos(a)*.055,y+math.sin(a)*.055,.33),(1,1,.35))
        ball(.032,cm((1,.66,.06),.5),(x,y,.35))
add(L,'tysod',sod,4,ext=1.02)
def crate(on):
    w=tm('weathered_brown_planks',2.4,(1,.86,.70),1.45,bump=.8); 
    for k in range(6): box((-.72+k*.288,0,.12),(.278,1.66,.30),tm('weathered_brown_planks',2.0,(1,.84,.66),1.3+.12*(k%3),bump=.8,off=(k*.31,k*.17,0)),.015)
    f=tm('old_planks_02' if 0 else 'weathered_planks',2,(1,.78,.55),1.25,bump=.8,rot=(0,0,90)); h=tm('weathered_planks',2,(1,.78,.55),1.25,bump=.8)
    for s in(-1,1): box((0,s*.80,.33),(1.80,.25,.22),f,.02); box((s*.80,0,.32),(.25,1.80,.20),h,.02)
    b=box((0,0,.31),(2.0,.24,.14),f,.02,(0,0,45)); m=cm((1,.62,.16),.25,1,em=.25) if on else iron(.45)
    for x in(-.80,.80):
        for y in(-.80,.80):
            box((x,y,.44),(.34,.34,.06),m,.02)
            for a,c in((-.1,-.1),(.1,.1),(-.1,.1),(.1,-.1)): ball(.032,steel(.3),(x+a,y+c,.475),(1,1,.6))
for k in(0,1): add(L,f'tycrate/{k}',lambda k=k:crate(k))
def wall(i,n):
    box((0,0,-.1),(1.98,1.98,.64),tm('rough_concrete' if 0 else 'concrete_floor_worn_001',2,gain=.55),.02); q=random.Random(i)
    for r in range(4):
        for k in range(-1,3):
            x=-.75+k*.5*2+(.5 if r%2 else 0)*1+(i*.0); x0,x1=max(-.985,x-.48),min(.985,x+.48)
            if x1-x0<.08: continue
            o=box(((x0+x1)/2,-.74+r*.493,.16+q.uniform(-.02,.02)),(x1-x0-.03,.455,.34),tm('red_brick_03' if 0 else 'rough_block_wall',2.2,(q.uniform(.85,1),q.uniform(.34,.46),q.uniform(.22,.32)),q.uniform(1.0,1.5),bump=1,off=(q.random(),q.random(),0)),.035,(0,0,q.uniform(-1,1)))
add(L,'tywall',wall,3)
# 蜂巢：封蓋、水晶、石頭
def hx(k,i):
    if k==0:
        w=cm((.88,.50,.10),.35,sss=.5,bump=.3,bs=6); loft(ngon(.935,6,0,.06),[(.03,-.4),(0,-.36,0),(0,.10,0)]+arc(0,.10,.07,.18,4)+[(.11,.18,0)]+arc(.11,.18,.15,.05,3,0,False),[w],cap=False,back=False)
        o=ico(.80,cm((1,.52,.03),.10,coat=1,sss=.6,em=.10,bump=.35,bs=5),(0,0,-.08),(1,1,.36),5,.05,.35,i)
    elif k==1:
        f=ngon(.90,6,0,.02); loft(f,[(.04,-.4),(0,-.34,0),(0,-.02,0),(.36,.34,0)],[glass((.05,.40,1),.0,1.62)]); loft(ngon(.7,6,0,.02),[(0,-.3),(0,-.28,0)],[cm((.15,.55,1),.4,em=.9)])
    else:
        o=loft(ngon(.935,6,0,.06),[(.04,-.45),(0,-.38,0),(0,.08,0)]+arc(0,.08,.10,.22,4),[tm('dark_rock' if 0 else 'rock_08',2.4,(.62,.66,.84),1.35,bump=1,off=(i*.4,i*.3,0))]); rough(o,.06,.4,i+2)
for k,n in((0,3),(1,1),(2,3)): add(L,f't4hx{k}',(lambda i=0,n=1,k=k:hx(k,i)) if n==1 else (lambda i,n,k=k:hx(k,i)),n,ext=.98)
# ---------- 水管 ----------
T=sheet('pipe',180)
def pipe(msk,wet):
    cu=tm('rusty_metal_02' if 0 else 'metal_plate_02',2.4,(1,.52,.32),1.25,me=1,ro=.30,bump=.15) if not wet else None; br=brass(.24); gl=glass((.86,.96,1),.0,1.25) if wet else None; lq=[None,(.05,.75,1),(.55,.35,1)][wet]; ds=[a for i,a in enumerate((90,0,270,180)) if msk>>i&1]
    for a in ds:
        d=Vector((math.cos(R(a)),math.sin(R(a)),0)); M=d.to_track_quat('Z','Y').to_matrix().to_4x4()
        def L_(p,m): o=lathe(p,m,48,'z'); o.matrix_world=M; return o
        L_([(.27,0),(.27,1.03,0)],[gl or cu]); L_([(.28,.50),(.335,.52,0),(.345,.55,0),(.345,.65,0),(.335,.68,0),(.28,.70,0)],[br]); L_([(.28,.80),(.38,.82,0),(.40,.85,0),(.40,.98,0),(.38,1.005,0),(.20,1.01,0)],[br])
        for j in range(8): b=ball(.035,br,(0,0,0)); b.matrix_world=M@Matrix.Translation((.395*math.cos(j*.785),.395*math.sin(j*.785),.915))
        if wet: L_([(.21,0),(.21,1.03,0)],[cm(lq,.2,em=1.1)])
    e=len(ds)==1; r=.43 if e else .33; ball(r,cu or gl)
    if wet: ball(r*.80,cm(lq,.2,em=1.1))
    z=.34 if e else .22; lathe([(0,z-.05),(r*.78,z-.05,0),(r*.80,z+.02,0),(r*.74,z+.055,0),(r*.60,z+.06,0),(r*.58,z+.02,0)],[br],48,'z'); ball(r*.58,cm(lq,.05,coat=1,em=2.5) if wet else glass((.25,.32,.36),.05),(0,0,z+.0),(1,1,.35))
for w in(0,1,2):
    for m in range(1,16): add(T,f'typip/{m}_{w}',lambda m=m,w=w:pipe(m,w))
def gear(i,n):
    P=[]
    for k in range(8):
        for a,r in((-13,.66),(-9,.88),(9,.88),(13,.66)): P.append((r*math.cos(R(a+45*k)),r*math.sin(R(a+45*k))))
    H=[]
    for k in range(4): H.append([(r*math.cos(R(a+90*k)),r*math.sin(R(a+90*k))) for r,a in((.42,18),(.42,45),(.42,72),(.24,62),(.24,28))])
    b=brass(.26); o=prism(P,-.14,.14,.025,b,H); o.rotation_euler=(0,0,i/n*math.pi/4); loft(circ(.20),[(0,-.1),(0,.2,0)]+arc(0,.2,.04,.24,3),[steel(.25)]); ball(.10,cm((.3,.85,1),.1,em=2),(0,0,.24),(1,1,.5))
add(T,'tygear',gear,8)
