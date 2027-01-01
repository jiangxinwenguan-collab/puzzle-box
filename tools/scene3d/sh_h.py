"""甜點疊疊樂的 11 種甜點、蒸氣調度場的車站與機關、排隊上車的公車"""
from piece import *
from sheets import sheet,add
from sh_e import grad,mesh,cv
import piece as P
L=sheet('sweet',300,ext=1.1,floor=False,sun=.8,env=.95,soft=40)
def face(y,z,eye=(.05,.02,.03),ch=(1,.30,.40),k=1,sm=(.16,.03,.05)):
    """眼睛、微笑、腮紅。z(x,y)＝那一點的表面高度"""
    h=z if callable(z) else (lambda x,y:z)
    for s in(-1,1):
        Z=h(s*.25,y); ball(.1,cm(eye,.05,coat=1),(s*.25,y,Z),(.86*k,1.2*k,.55)); ball(.036,cm((1,1,1),.2,em=1.2),(s*.25-.028,y+.05,Z+.045),(1,1,.5)); ball(.018,cm((1,1,1),.2,em=1),(s*.25+.03,y-.045,Z+.048),(1,1,.5))
        if ch: ball(.10,cm(ch,.55,sss=.3),(s*.47,y-.12,h(s*.47,y-.12)-.005),(1,.62,.16))
    tube([(.11*math.sin(a),y-.09-.07*math.cos(a),h(.11*math.sin(a),y-.09-.07*math.cos(a))+.012) for a in [(-1.15+2.3*i/12) for i in range(13)]],.022,cm(sm,.2,coat=.6))
def sph(r,sx=1,sy=1,sz=1): return lambda x,y:sz*r*math.sqrt(max(0,1-(x/(sx*r))**2-(y/(sy*r))**2))
def vcol(o,f,m=None,**k):
    """逐點上色（糖豆的旋紋、起司的焦斑…）"""
    me=o.data; a=me.color_attributes.new('c','FLOAT_COLOR','POINT')
    for i,v in enumerate(me.vertices): a.data[i].color=(*f(o.matrix_basis@v.co),1)
    q=cm((1,1,1),**k); n=q.node_tree; t=n.nodes.new('ShaderNodeVertexColor'); t.layer_name='c'; b=[x for x in n.nodes if x.type=='BSDF_PRINCIPLED'][0]; n.links.new(t.outputs[0],b.inputs['Base Color']); o.data.materials.clear(); o.data.materials.append(q); return o
def mix(a,b,t): t=max(0,min(1,t)); return tuple(x+(y-x)*t for x,y in zip(a,b))
def st(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def drop():   # 糖豆
    o=ico(.97,cm((1,1,1)),sub=7); vcol(o,lambda p:mix((.90,.02,.08),(1,.90,.88),st(-.1,.1,math.sin(3*(math.atan2(p.y,p.x)+2.6*math.hypot(p.x,p.y))))),ro=.10,coat=1,sss=.15); face(-.02,sph(.96))
def berry():  # 藍莓
    o=ico(.97,cm((1,1,1)),sub=7,d=.02,ds=1.5); q=lambda p:.5+.5*math.sin(p.x*7+math.sin(p.y*9+2))*math.sin(p.y*6-p.z*5)
    vcol(o,lambda p:mix((.05,.07,.36),(.24,.30,.72),.25+.6*st(.1,.9,q(p))+.2*p.y),ro=.5,sss=.15,coat=.12); c=Vector((0,.60,.76)); Z=c.normalized(); M=Z.to_track_quat('Z','Y').to_matrix().to_4x4()
    V=[]; F=[]; N=60
    for i in range(N):
        a=i/N*6.2832; k=.5+.5*math.cos(5*a)
        for r,z in((.12,-.05),(.19,.035),(.23+.13*k,.05+.05*k),(.24+.15*k,.02+.05*k),(.24,-.04)): V.append(tuple(M@Vector((r*math.cos(a),r*math.sin(a),.965+z))))
    for i in range(N):
        for j in range(4): a=i*5+j; b=((i+1)%N)*5+j; F.append((a,b,b+1,a+1))
    mesh(V,F,cm((.05,.06,.26),.6,sss=.1)); ball(.15,cm((.03,.03,.14),.8),tuple(Z*.93),(1,1,.5)); face(-.16,sph(.96),ch=(1,.34,.52))
def mac():    # 馬卡龍：側看，兩片殼夾奶油
    sh=cm((.96,.28,.52),.5,sss=.25,bump=.22,bs=20)
    for s in(-1,1):
        o=lathe(cv([(0,s*.86),(.45,s*.84,0),(.78,s*.70,0),(.94,s*.48,0),(.97,s*.31,0),(.92,s*.25,0)]),[sh],96); q=random.Random(5+s)
        for i in range(60): a=i/60*6.2832+q.random()*.05; r=.90+q.uniform(-.01,.03); ico(q.uniform(.055,.085),sh,(r*math.cos(a),s*(.24+q.uniform(-.02,.03)),r*math.sin(a)),sub=2,d=.03,ds=9,seed=i)
    lathe(cv([(0,-.2),(.84,-.19,0),(.93,-.08,0),(.94,.08,0),(.84,.19,0),(0,.2,0)]),[cm((1,.88,.80),.35,sss=.4,bump=.3,bs=6)],96); face(.47,lambda x,y:math.sqrt(max(0,.93**2-x*x))+.015-.30*max(0,y-.50))
def cookie(): # 餅乾
    o=ico(1,cm((1,1,1)),s=(.97,.97,.40),sub=7,d=.07,ds=2.4,seed=3); nz=lambda p:math.sin(p.x*13+math.sin(p.y*11)*2)*math.sin(p.y*12+math.sin(p.x*9)*2)
    vcol(o,lambda p:mix((.82,.46,.15),(.50,.20,.05),st(.55,1,math.hypot(p.x,p.y))+.16*nz(p)),ro=.8,bump=.9,bs=9,sss=.1); q=random.Random(7); ck=cm((.085,.028,.012),.25,coat=.5,bump=.2)
    for i in range(13):
        a=i*2.4+.5; r=.22+.64*math.sqrt(i/13); x,y=r*math.cos(a),r*math.sin(a)
        if abs(x)<.46 and -.36<y<.26: y=y+.42 if y>-.05 else y-.40
        if math.hypot(x,y)>.88: continue
        h=.385*math.sqrt(max(0,1-x*x-y*y)); g=ico(q.uniform(.09,.14),ck,(x,y,h+.02),(1,.85,.72),sub=3,d=.12,ds=3,seed=i); g.rotation_euler=(0,0,q.uniform(0,6))
    for i in range(70): a=q.uniform(0,6.28); r=.9*math.sqrt(q.random()); x,y=r*math.cos(a),r*math.sin(a); ico(q.uniform(.01,.022),cm((.92,.62,.28),.7),(x,y,.40*math.sqrt(1-x*x-y*y)+.01),sub=1)
    face(.02,lambda x,y:.40*math.sqrt(max(0,1-x*x-y*y))+.035,ch=(1,.26,.20))
def donut():  # 甜甜圈
    N,Mm=120,40; V=[]; F=[]; G=[]
    for i in range(N):
        a=i/N*6.2832
        for j in range(Mm): b=j/Mm*6.2832; r=.62+.355*math.cos(b); V.append((r*math.cos(a),r*math.sin(a),.33*math.sin(b)))
    for i in range(N):
        for j in range(Mm): F.append((i*Mm+j,((i+1)%N)*Mm+j,((i+1)%N)*Mm+(j+1)%Mm,i*Mm+(j+1)%Mm))
    o=mesh(V,F,cm((1,1,1))); rough(o,.012,3); vcol(o,lambda p:mix((.72,.36,.10),(.96,.72,.36),st(.14,.0,abs(p.z))),ro=.65,bump=.35,bs=14,sss=.1)
    V=[]; F=[]
    for i in range(N):
        a=i/N*6.2832; lo=-.10+.16*math.sin(a*7)+.09*math.sin(a*11+1); hi=math.pi+.10-.14*math.sin(a*6+2)-.08*math.sin(a*9)
        for j in range(Mm):
            u=j/(Mm-1); b=lo+(hi-lo)*u; t=.395+.014*math.sin(u*math.pi)-.05*(1 if j in(0,Mm-1) else 0); r=.62+t*math.cos(b); V.append((r*math.cos(a),r*math.sin(a),.372*math.sin(b)*t/.395))
    for i in range(N):
        for j in range(Mm-1): F.append((i*Mm+j,((i+1)%N)*Mm+j,((i+1)%N)*Mm+j+1,i*Mm+j+1))
    mesh(V,F,cm((.96,.20,.46),.16,coat=1,sss=.15)); q=random.Random(3); C=[cm(c,.3,coat=.5) for c in((1,1,1),(1,.72,.05),(.05,.50,1),(.20,.72,.10),(1,.16,.10))]
    for i in range(46):
        a=i*2.399; r=.62+q.uniform(-.24,.24); h=.385*math.sqrt(max(0,1-((r-.62)/.40)**2)); t=q.uniform(0,3.14); x,y=r*math.cos(a),r*math.sin(a); d=(.055*math.cos(t),.055*math.sin(t)); tube([(x-d[0],y-d[1],h+.012),(x+d[0],y+d[1],h+.012)],.021,C[i%5],smooth=False)
def orange(): # 橘子凍
    N=9; loft(circ(.97,140,.006,16),[(.10,-.28),(0,-.12,0),(0,.02,0)]+arc(0,.02,.22,.26,7),[cm((1,.36,.01),.08,coat=1,sss=.5)]); loft(circ(.83,96),[(0,.2),(0,.275,0),(.02,.285,0)],[cm((1,.80,.42),.35,sss=.5)])
    for k in range(N):
        a=(k+.5)/N*6.2832; P5=[]; w=math.pi/N-.055
        P5=[(.15*math.cos(a),.15*math.sin(a))]+[(.76*math.cos(a+w*(i/5-1)),.76*math.sin(a+w*(i/5-1))) for i in range(11)]
        o=prism(P5,.22,.33,.035,cm((1,.34,.01),.10,coat=1,sss=.4,bump=.9,bs=9),rs=4,smooth=True)
    face(0,.35,ch=(1,.16,.10))
def daifuku():# 抹茶大福
    o=ico(.97,cm((1,1,1)),s=(1,.97,.95),sub=7,d=.015,ds=2); nz=lambda p:math.sin(p.x*31+math.sin(p.y*27)*3)*math.sin(p.y*33+math.sin(p.z*25)*3)
    vcol(o,lambda p:mix((.20,.42,.07),(.36,.58,.16),.5+.5*nz(p)),ro=.95,bump=.8,bs=34,sss=.1)
    N=120; V=[]; F=[]; T=18
    for i in range(N):
        a=i/N*6.2832; end=1.15+.28*math.sin(a*5+.6)+.16*math.sin(a*9)
        for j in range(T): b=end*j/(T-1); r=1.0+(.035 if j<T-1 else -.05)+.03*(j/(T-1))**6; V.append((r*math.sin(b)*math.cos(a),r*.97*math.cos(b),r*.95*math.sin(b)*math.sin(a)))
    for i in range(N):
        for j in range(T-1): F.append((i*T+j,i*T+j+1,((i+1)%N)*T+j+1,((i+1)%N)*T+j))
    mesh(V,F,cm((1,.93,.80),.18,coat=.8,sss=.3)); 
    for x,y in((-.14,.80),(.10,.84),(.02,.66)): ball(.14,cm((.42,.02,.03),.15,coat=1),(x,y,.52+.2*(.84-y)),(1.12,.9,.9))
    face(-.10,sph(.965,1,.97,.95))
def pizza():
    o=ico(1,cm((1,1,1)),s=(.84,.84,.17),sub=7,d=.04,ds=3); nz=lambda p:math.sin(p.x*9+math.sin(p.y*8)*2)*math.sin(p.y*10+math.sin(p.x*7)*2)
    vcol(o,lambda p:mix((1,.66,.14),(.80,.28,.03),st(.35,.95,nz(p))),ro=.35,coat=.4,sss=.2,bump=.5,bs=6)
    N=120; V=[]; F=[]
    for i in range(N):
        a=i/N*6.2832; R0=.835+.012*math.sin(a*9); r0=.14+.014*math.sin(a*7+1)+.01*math.sin(a*17)
        for j in range(24): b=j/24*6.2832; V.append(((R0+r0*math.cos(b))*math.cos(a),(R0+r0*math.cos(b))*math.sin(a),.05+r0*1.15*math.sin(b)))
    for i in range(N):
        for j in range(24): F.append((i*24+j,((i+1)%N)*24+j,((i+1)%N)*24+(j+1)%24,i*24+(j+1)%24))
    c=mesh(V,F,cm((1,1,1))); vcol(c,lambda p:mix((.90,.54,.20),(.42,.16,.04),st(.1,.9,.5+.5*math.sin(p.x*8+p.y*5)*math.sin(p.y*9-p.x*3))),ro=.7,bump=.5,bs=10)
    q=random.Random(2)
    for i in range(6):
        a=i/6*6.2832+.5; x,y=.57*math.cos(a),.57*math.sin(a)-(.05 if i==1 else 0); loft(circ(.17,40),[(0,.10),(0,.175,0),(.012,.19,0),(.03,.18,0)],[cm((.70,.06,.03),.28,coat=.5,bump=.5,bs=18,sss=.1)],at=(x,y,0))
    for i in range(8):
        a=i*.9+.3; r=.30 if i<3 else .74; x,y=r*math.cos(a*1.3+1),r*math.sin(a*1.3+1)+.03; V=[]; F=[]; t=i*1.9
        for u in range(9):
            for v in(-1,0,1): l=(u/8-.5)*.24; w=.055*math.sin(math.pi*u/8)*v; V.append((x+l*math.cos(t)-w*math.sin(t),y+l*math.sin(t)+w*math.cos(t),.20+.03*abs(v)-1.2*l*l))
        for u in range(8):
            for v in(0,1): F.append((u*3+v,u*3+3+v,u*3+4+v,u*3+1+v))
        mesh(V,F,cm((.05,.34,.03),.3,coat=.5),.012)
    face(.02,.175,ch=(1,.24,.14))
def tart():   # 莓果塔
    cr=cm((.80,.44,.14),.7,bump=.5,bs=14,sss=.1); loft(circ(.97,200,.02,24),[(.12,-.3),(0,.14,0)]+arc(0,.14,.13,.16,6)+[(.16,.05,0)],[cr],cap=False); loft(circ(.85,80),[(0,-.1),(0,.07,0)],[cm((1,.84,.50),.3,sss=.4)]); q=random.Random(4)
    def ras(x,y,z,s):
        m=cm((.78,.02,.07),.28,coat=.6,sss=.3); n=0
        for k,(rr_,zz) in enumerate(((.10,0),(.085,.06),(.05,.10),(0,.12))):
            for j in range([9,7,4,1][k]): a=j/[9,7,4,1][k]*6.28+k*.4; ico(.043*s,m,(x+rr_*s*math.cos(a),y+rr_*s*math.sin(a),z+zz*s),sub=2)
    for i in range(12):
        a=i/12*6.2832; x,y=.66*math.cos(a),.66*math.sin(a)
        if i%3: ras(x,y,.13,1.3)
        else: ball(.155,cm((.07,.07,.34),.4,coat=.25,sss=.1),(x,y,.15)); ring(.045,.016,cm((.03,.03,.14),.7),(x,y,.30))
    for x,y,k in((-.34,.30,0),(0,.36,1),(.34,.30,0),(-.3,-.36,1),(.02,-.40,0),(.33,-.36,1)):
        if k: ball(.14,cm((.07,.07,.34),.4,coat=.25,sss=.1),(x,y,.13))
        else: ras(x,y,.11,1.2)
    ball(1,cm((1,.90,.74),.3,coat=.3,sss=.4),(0,.01,.10),(.50,.37,.22)); face(.05,lambda x,y:.10+.22*math.sqrt(max(0,1-(x/.5)**2-((y-.01)/.37)**2)),ch=None); [ball(.07,cm((1,.34,.36),.5),(s*.40,-.05,.22),(1,.65,.3)) for s in(-1,1)]
def truffle():# 松露巧克力：淋醬紋、金箔
    o=ico(.94,cm((.16,.05,.022),.20,coat=.8,sss=.08),sub=6,d=.012,ds=2); A=.55
    for k in range(-4,5):
        P5=[]; u=k*.215
        for i in range(25):
            t=(i/24*2-1)*.95; x=u+.035*math.sin(t*6+k); r=math.hypot(x,t)
            if r<.90: P5.append((x*math.cos(A)-t*math.sin(A),x*math.sin(A)+t*math.cos(A),.945*math.sqrt(1-(r/.945)**2)))
        if len(P5)>3: tube(P5,.030,cm((.46,.22,.08),.18,coat=.8),rs=[.5]+[1]*(len(P5)-2)+[.5])
    q=random.Random(9)
    for i in range(16):
        a=q.uniform(.3,2.8); r=q.uniform(.45,.78); x,y=r*math.cos(a),r*math.sin(a); z=.95*math.sqrt(1-(r/.95)**2)+.02; o=mesh([(q.uniform(-.06,.06),q.uniform(-.05,.05),q.uniform(-.012,.02)) for _ in range(4)],[(0,1,2),(1,2,3)],gold(.2),.006); o.location=(x,y,z)
    face(-.06,lambda x,y:sph(.945)(x,y)+.02,eye=(1,.93,.84),ch=(1,.30,.24),sm=(1,.90,.78))
def moon():   # 月亮蛋糕
    o=ico(1,cm((1,1,1)),s=(.95,.95,.60),sub=7); H=[(-.52,.40,.19),(.50,.48,.15),(.56,-.44,.20),(-.46,-.54,.14),(.02,.66,.12),(-.06,-.66,.09),(.72,.05,.08)]
    def f(p):
        c=mix((1,.66,.20),(1,.80,.36),.5+.5*math.sin(p.x*8+math.sin(p.y*7)*2))
        for x,y,r in H: l=math.hypot(p.x-x,p.y-y); c=mix(c,(.80,.40,.08),.85*st(r,r-.05,l)); c=mix(c,(1,.92,.62),.8*st(.035,0,abs(l-r)))
        return c
    for v in o.data.vertices:
        p=v.co
        for x,y,r in H:
            l=math.hypot(p.x*.95-x,p.y*.95-y)
            if p.z>0: p.z-=.14*st(r,r*.3,l)*r/.15; p.z+=.05*st(.045,0,abs(l-r))
    vcol(o,f,ro=.6,bump=.35,bs=22,sss=.25); w=cm((1,.95,.86),.3,coat=.3,sss=.4)
    for i in range(20):
        a=i/20*6.2832; x,y=.90*math.cos(a),.90*math.sin(a)
        for k in range(4): r=.115*(1-k*.25)+.012; g=loft(circ(r,40,.14,6),[(.02,-.03),(0,0,0),(.02,.035,0)],[w],at=(x,y,.16+k*.055)); 
    face(0,lambda x,y:.60*math.sqrt(max(0,1-(x/.95)**2-(y/.95)**2))+.01,ch=(1,.34,.28))
for k,f in enumerate((drop,berry,mac,cookie,donut,orange,daifuku,pizza,tart,truffle,moon)): add(L,f'swt{k}',f)

R_=sheet('rail',200,ext=1.0)
def station():   # 磚造隧道口小站
    b=tm('red_brick_03' if 0 else 'brick_wall_001',1.6,gain=1.5,bump=.8); s=tm('concrete_floor_02' if 0 else 'rock_wall_10',1.5,(1,.96,.92),1.3); y0=-.12
    box((0,-.56+y0,0),(1.80,.14,1.32),s,.03); box((-.57,-.17+y0,-.04),(.26,.66,1.0),b,.015); box((.57,-.17+y0,-.04),(.26,.66,1.0),b,.015); box((0,.14+y0,-.04),(.92,.18,1.0),b,.015); box((0,-.2+y0,-.45),(.9,.7,.1),cm((.02,.015,.02),.9),0)
    for i in range(11): a=math.pi*i/10; o=box((.46*math.cos(a),-.20+y0+.30*math.sin(a),.47),(.13,.11,.12),tm('rock_wall_10',.6,(1,.9,.76),1.7),.02,(0,0,math.degrees(a)+90 if 0 else 0))
    for k in range(4): box((-.46,-.30+y0-.07*k,.47),(.11,.065,.1),s,.01); box((.46,-.30+y0-.07*k,.47),(.11,.065,.1),s,.01)
    t=tint(.5,.25,lv=.9,nb=.4); W=.80; A=math.atan2(.42,W)
    mesh([(-.72,.20+y0,.44),(.72,.20+y0,.44),(0,.56+y0,.44),(-.72,.20+y0,-.5),(.72,.20+y0,-.5),(0,.56+y0,-.5)],[(0,1,2),(4,3,5)],b)
    for sd in(-1,1):
        for r in range(5):
            for c in range(7):
                u=(r+.5)/5; x=sd*W*u; y=.62+y0-.42*u; o=box((x,y+.012*(4-r)*.6,-.60+.185*c+(.09 if r%2 else 0)),(.20,.055,.175),t,.018,(0,0,-sd*math.degrees(A)))
    for c in range(7): cyl((0,.645+y0,-.56+.185*c),.065,.19,t,(0,0,0))
    cyl((.46,.60+y0,-.30),.085,.44,b,(90,0,0)); cyl((.46,.83+y0,-.30),.11,.05,s,(90,0,0)); ball(.085,cm((1,.84,.45),.1,em=3),(0,.26+y0,.52)); ring(.095,.018,gold(),(0,.26+y0,.50))
def goal():      # 轉車盤
    s=tm('rock_wall_10',1.4,(1,.92,.84),1.5,bump=.6); loft(circ(.90,96),[(0,-.3),(0,-.10,0)]+arc(0,-.10,.05,-.05,4)+[(.22,-.05,0),(.24,-.16,0)],[s],cap=False); loft(circ(.68,80),[(0,-.3),(0,-.14,0)],[tm('weathered_planks',1.1,(.55,.45,.42),.9,bump=1)]); ring(.77,.088,tint(.15,.8,lv=.9),(0,0,-.02)); g=gold(.2)
    for k in range(12): a=k/12*6.2832; ball(.050,g,(.77*math.cos(a),.77*math.sin(a),.07),(1,1,.7))
def arch():      # 噴漆拱門
    t=tint(.35,.6,lv=.88); m=steel(.3)
    for s in(-1,1):
        for k in range(8): ring(.20,.072,t,(s*.60,-.455+k*.13,.12),(90,0,0))
        box((0,s*.66,.52),(1.48,.20,.12),m,.03)
        for q in(-1,1): box((q*.60,s*.64,.10),(.25,.20,.28),m,.03); box((q*.66,s*.66,0),(.16,.16,1.0),m,.03); ball(.03,gold(),(q*.60,s*.66,.60))
        ring(.105,.02,gold(),(0,s*.66,.59)); ball(.10,tint(.1,1,lv=1,em=.5),(0,s*.66,.58),(1,1,.7))
def split():     # 分岔
    i=cm((.16,.09,.28),.35,.5,bump=.1); g=gold(.2); l=cm((1,.74,.20),.1,em=2.2); loft(circ(.30),[(0,-.2),(0,.13,0)]+arc(0,.13,.04,.17,4),[i]); ring(.24,.05,g,(0,0,.16)); ball(.13,l,(0,0,.17))
    for x in(-1,1):
        for y in(-1,1): loft(circ(.14,40),[(0,-.2),(0,.09,0)]+arc(0,.09,.03,.12,4),[i],at=(x*.68,y*.68,0)); ring(.10,.022,g,(x*.68,y*.68,.12)); ball(.08,l,(x*.68,y*.68,.12))
add(R_,'t9sp0',station,t=True,up='y',tilt=.52); add(R_,'t9sp1',goal,t=True); add(R_,'t9sp2',arch,t=True); add(R_,'t9sp3',split)
B=sheet('bus',512,ext=1.02,up='y',tilt=.10)
def bus():
    t=tint(.14,1,lv=.9); k=cm((.02,.02,.025),.8); m=steel(.18); dk=cm((.055,.04,.05),.6,em=.15); X=[-.605,-.09,.425]
    wa=lambda x,r:[(x+r*math.cos(math.pi*i/14),-.34+r*math.sin(math.pi*i/14)) for i in range(14,-1,-1)]
    top=[(.985,-.34),(.985,-.02),(.95,.24),(.88,.41),(.74,.46),(-.78,.46),(-.90,.42),(-.97,.30),(-.97,-.34)]; hull=wa(-.60,.185)+wa(.60,.185)+top   # 下緣挖掉兩個輪拱
    prism(hull,.16,.30,.045,t,holes=[[(x+a,.13+b) for a,b in rr(.225,.150,.05,5)(0)] for x in X],rs=5); prism([(x*.97,y*.95) for x,y in top],-.30,.12,.045,dk,rs=4)
    for x in X: loft(rr(.245,.170,.06),[(0,.28),(0,.318,0),(.012,.326,0),(.032,.318,0),(.032,.24,0)],[m],cap=False,at=(x,.13,0),back=False)
    g=cm((.10,.26,.38),.03,coat=1,spec=1); prism([(.70,-.01),(.70,.28),(.80,.33),(.90,.24),(.945,0)],.29,.312,.008,g); box((0,-.12,.302),(1.90,.055,.012),cm((1,.96,.86),.3),.004); box((0,-.20,.302),(1.90,.014,.012),m,.003)
    for s in(-1,1):
        x=s*.60; loft(circ(.15,64),[(.02,.12),(0,.16,0),(0,.30,0)]+arc(0,.30,.035,.335,5)+[(.07,.33,0)],[k],at=(x,-.34,0)); loft(circ(.085,40),[(0,.2),(0,.335,0),(.01,.345,0),(.03,.33,0),(.045,.35,0)],[m],at=(x,-.34,0))
        for j in range(6): a=j*1.047; ball(.009,m,(x+.058*math.cos(a),-.34+.058*math.sin(a),.345))
    for s in(-1,1): box((s*.93,-.37,.24),(.13,.07,.2),m,.025)
    box((0,-.37,.29),(.82,.045,.04),m,.015); ball(.06,cm((1,.92,.62),.05,coat=1,em=1.2),(.955,-.14,.27),(.7,1.1,.8)); ring(.062,.012,m,(.955,-.14,.285)); ball(.05,cm((.9,.03,.02),.1,coat=1,em=.5),(-.955,-.10,.27),(.5,1.2,.7)); box((.1,.475,.1),(.7,.05,.3),t,.02); box((.985,.18,.30),(.02,.12,.03),k,.008)
add(B,'t2bs',bus,t=True)
