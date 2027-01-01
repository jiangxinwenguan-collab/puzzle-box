"""手上拿的、收集的：葉子、寶石、藥水、火、月亮、香菇、皇冠、大鍋、墨水瓶、水滴寶石、星星、燈籠、水晶、光源、牆箱、彩珠、杯座、果凍、沙磚、地毯"""
from piece import *
from piece import _new,_set,_bump,_link,_black
import piece as P
from sheets import sheet,add
def grad(c0,c1,y0,y1,ro=.3,em=0,coat=0,ax=1,bump=0,bs=6,sss=0,mid=None):
    """沿一個方向漸層"""
    m,n,b=_new(); x=n.nodes.new('ShaderNodeTexCoord'); s=n.nodes.new('ShaderNodeSeparateXYZ'); g=n.nodes.new('ShaderNodeMapRange'); r=n.nodes.new('ShaderNodeValToRGB'); n.links.new(x.outputs['Object'],s.inputs[0]); n.links.new(s.outputs[ax],g.inputs[0]); g.inputs['From Min'].default_value=y0; g.inputs['From Max'].default_value=y1; n.links.new(g.outputs[0],r.inputs[0]); E=r.color_ramp.elements; E[0].color=(*c0,1); E[1].color=(*c1,1)
    if mid: q=E.new(.5); q.color=(*mid,1)
    n.links.new(r.outputs[0],b.inputs['Base Color']); _set(b,'Roughness',ro); _set(b,'Coat Weight',coat)
    if em: n.links.new(r.outputs[0],b.inputs['Emission Color']); _set(b,'Emission Strength',em)
    if sss: _set(b,'Subsurface Weight',sss); _set(b,'Subsurface Radius',(.5,.3,.2)); _set(b,'Subsurface Scale',.3)
    if bump: _bump(n,b,bump,bs)
    return _black(m) if P.PASS=='D' else m
def mesh(V,F,m,sol=0,sub=0):
    me=bpy.data.meshes.new('q'); me.from_pydata(V,[],F); o=_link(me,m if isinstance(m,list) else [m])
    if sol: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=sol; s.offset=0
    if sub: s=o.modifiers.new('u','SUBSURF'); s.levels=s.render_levels=sub
    return o
def cv(pr,k=5):
    """把車床側面的折線補成順的曲線"""
    Q=[pr[0]]; n=len(pr)
    for i in range(n-1):
        a,b,c,d=pr[max(0,i-1)],pr[i],pr[i+1],pr[min(n-1,i+2)]
        for t in range(1,k+1): t/=k; Q.append((max(0,.5*((2*b[0])+(c[0]-a[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t*t+(3*b[0]-a[0]-3*c[0]+d[0])*t**3)),.5*((2*b[1])+(c[1]-a[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t*t+(3*b[1]-a[1]-3*c[1]+d[1])*t**3),0))
    return Q
L=sheet('charm',176)
def leaf():
    A=Matrix.Rotation(.80,4,'Z'); V=[]; F=[]; nu=41; nv=25
    for a in range(nu):
        u=a/(nu-1); w=.44*math.sin(math.pi*u**.78)**.85*(1+.05*(abs((u*11)%1-.5))); 
        for b in range(nv):
            v=b/(nv-1)*2-1; k=(u*9-abs(v)*1.6)%1; z=.10+.22*abs(v)**1.3*.55-.35*(u-.5)**2+.028*math.cos(k*6.2832)*min(1,abs(v)*4); V.append(tuple(A@Vector((-.84+1.66*u,w*v,z))))
    for a in range(nu-1):
        for b in range(nv-1): i=a*nv+b; F.append((i,i+nv,i+nv+1,i+1))
    mesh(V,F,cm((.06,.42,.035),.26,coat=.5,sss=.2,bump=.08,bs=22),.03)
    tube([tuple(A@Vector((x,0,.12-.35*(x/1.66)**2))) for x in(-1.04,-.9,-.5,0,.4,.8)],.035,cm((.36,.66,.16),.35),rs=[1.3,1.1,.9,.7,.5,.25])
def gemm():
    m=glass((.10,.80,1),.0,1.9); N=16; V=[]; F=[]; rg=[(.36,.40),(.62,.40),(.86,.16),(.50,-.34)]
    R_=[(0.50,.46,0),(.70,.36,.5),(.88,.14,0),(.50,-.36,.5)]
    for r,y,ph in R_:
        for i in range(8): a=(i+ph)*math.pi/4; V.append((r*math.cos(a),y,r*math.sin(a)*.62))
    V.append((0,-.84,0)); F.append(tuple(range(8)))
    for k in range(3):
        for i in range(8):
            j=(i+1)%8; a,b=k*8,k*8+8
            if k%2==0: F+= [(a+i,b+i,a+j),(a+j,b+i,b+j)]
            else: F+=[(a+i,b+i,b+j) if 0 else (a+i,b+j,a+j),(a+i,b+i,b+j)]
    for i in range(8): F.append((24+i,32,24+(i+1)%8))
    o=mesh(V,F,cm((.0,.36,.62),.03,coat=1,spec=1,em=.10)); o.data.shade_flat(); o.rotation_euler=(.28,.30,0); o2=mesh([tuple(Vector(v)*.55) for v in V],F,cm((.4,.95,1),.2,em=.6)); o2.data.shade_flat()
def flask(mat_in,full=.05,cork=True,g=None):
    """藥水瓶"""
    gl=g or glass((.94,.98,1),.0,1.4); lathe(cv([(0,-.84),(.34,-.82,0),(.54,-.66,0),(.62,-.40,0),(.58,-.12,0),(.42,.10,0),(.22,.22,0),(.17,.30,0)])+[(.17,.52,0),(.24,.55,0),(.24,.62,0),(.15,.63,0)],[gl]); 
    lathe(cv([(0,-.79),(.30,-.77,0),(.49,-.63,0),(.56,-.40,0),(.545,-.20,0),(.50,-.10+full,0)])+[(0,-.08+full,0)],[mat_in])
    if cork: lathe([(0,.50),(.145,.50,0),(.17,.84,0),(.15,.88,0),(0,.89,0)],[tm('cork' if 0 else 'hessian_230',.5,(.80,.50,.26),1.4,ro=.85,bump=.9)])
def potion():
    flask(cm((.95,.02,.42),.1,coat=1,em=.5)); q=random.Random(4)
    for i in range(9): ball(q.uniform(.025,.05),cm((1,.6,.85),.1,em=1.2),(q.uniform(-.35,.35),q.uniform(-.68,-.18),.42))
    ring(.20,.03,gold(),(0,.34,0),(90,0,0))
def fire():
    def fl(s,at,c0,c1,mid,em,tw):
        pr=[(0,-.0),(.34,.04),(.50,.22),(.52,.42),(.42,.72),(.26,1.04),(.12,1.32),(0,1.58)]; o=lathe([(r,h-.86,0) for r,h in pr],[grad(c0,c1,-.86,.66,.4,em,mid=mid)],32); o.scale=s
        for v in o.data.vertices: h=(v.co.y+.86)/1.58; v.co.x+=tw*.20*math.sin(h*4.2)*h; v.co.z*=.7
        md=o.modifiers.new('s','SUBSURF'); md.levels=md.render_levels=2; o.location=at
    fl((1.15,1.08,1),(0,-.02,-.1),(1,.42,.02),(.80,.02,.0),(1,.10,.0),1.0,1); fl((.55,.62,.8),(-.34,-.34,.05),(1,.50,.03),(1,.06,.0),(1,.20,.0),1.1,-1); fl((.50,.55,.8),(.38,-.38,.05),(1,.50,.03),(1,.06,.0),(1,.20,.0),1.1,1.2); fl((.62,.62,1),(.02,-.32,.34),(1,.95,.55),(1,.45,.02),(1,.74,.10),1.5,.8)
def moon():
    prism([(.80*math.cos(R(a)),.80*math.sin(R(a))) for a in range(82,341,5)]+[(.34+.61*math.cos(R(a)),.20+.61*math.sin(R(a))) for a in range(-50,-249,-6)],-.16,.18,.10,tm('moon_flat_macro_01',2.2,(.80,.78,1),2.7,ro=.4,coat=.4,bump=.7),rs=6)
def shroom():
    c=cm((.72,.015,.01),.12,coat=1,sss=.1,bump=.05,bs=4); o=lathe([(0,-.02),(.60,-.08,0),(.80,-.04,0),(.84,.06,0),(.76,.30,0),(.56,.54,0),(.30,.68,0),(0,.72,0)],[c]); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2
    lathe([(0,-.84),(.26,-.82,0),(.31,-.68,0),(.22,-.40,0),(.20,-.10,0),(.24,.0,0)],[cm((.95,.88,.74),.6,sss=.3,bump=.15,bs=14)]); lathe([(.20,-.02),(.74,-.04,0)],[cm((.90,.80,.66),.7)]); o=ring(.24,.05,cm((.95,.90,.78),.6),(0,-.20,0),(90,0,0)); w=cm((1,.95,.88),.35,bump=.3,bs=12)
    for x,y,z,r in((-.30,.44,.46,.13),(.34,.34,.56,.11),(.02,.62,.28,.10),(-.60,.20,.44,.10),(.64,.16,.34,.09),(.02,.22,.74,.10),(-.28,.08,.76,.06)): o=ball(r,w,(x,y,z),(1,1,.42)); o.rotation_euler=Vector((x,y*.8,z)).to_track_quat('Z','Y').to_euler()
def feather():
    A=Matrix.Rotation(.82,4,'Z'); V=[]; F=[]; MI=[]; q=random.Random(3); ms=[cm((.02,.10,.62),.35,coat=.4),cm((.04,.26,.85),.35,coat=.4),cm((.25,.60,.98),.4),cm((1,.55,.10),.4)]
    def sp(x): return Vector((x,.14*x*x-.05,.10-.18*x*x))
    for sd in(-1,1):
        for k in range(120):
            t=k/119; x=-.52+1.32*t; l=(.36*math.sin(math.pi*min(1,t*.86+.14))**.6+.04)*q.uniform(.90,1.04)*(.8 if sd>0 else 1); c=sp(x); d=Vector((1.15,sd*1.0,.12)).normalized(); b=len(V); w=Vector((.011,0,0))
            for j in range(4): u=j/3; e=c+d*l*u+Vector((.10*l*u*u,0,.06*math.sin(u*3)+q.uniform(0,.01))); V+=[tuple(A@(e-w*(1.15-u))),tuple(A@(e+w*(1.15-u)))]
            for j in range(3): F.append((b+j*2,b+j*2+1,b+j*2+3,b+j*2+2)); MI.append(3 if t>.86 else 2 if t>.66 else q.randrange(2))
    o=mesh(V,F,ms); [setattr(p,'material_index',m) for p,m in zip(o.data.polygons,MI)]
    tube([tuple(A@(sp(x)+Vector((0,0,.02)))) for x in(-1.02,-.7,-.3,.1,.5,.84)],.030,cm((.96,.90,.76),.35,coat=.4),rs=[1.2,1.2,1,.8,.5,.2])
def eye():
    g=gold(.2); f=lambda s,z:[(.92*s*math.cos(R(a)),.60*s*math.sin(R(a))*abs(math.sin(R(a)))**.35) for a in range(0,360,6)]
    prism(f(1,0),-.18,.12,.05,g,rs=4); prism(f(.80,0),-.0,.15,.02,cm((.92,.93,.96),.08,coat=1)); ball(.33,cm((.0,.30,.28),.05,coat=1,em=.15),(0,0,.14),(1,1,.5)); ball(.16,cm((.004,.006,.01),.05,coat=1),(0,0,.235),(1,1,.5)); ball(.05,cm((1,1,1),.2,em=3),(-.10,.12,.33)); ring(.33,.035,g,(0,0,.17))
    for a in(60,90,120): d=Vector((math.cos(R(a)),math.sin(R(a)),0)); tube([tuple(d*(.56 if a!=90 else .58)),tuple(d*.80)],.045,g); ball(.07,cm((.75,.02,.06),.05,coat=1),tuple(d*.86))
    lathe([(0,-.94),(.05,-.90,0),(.085,-.80,0),(.03,-.64,0)],[cm((.0,.30,.28),.05,coat=1,em=.2)]); ring(.05,.018,g,(0,-.62,0))
def dropm(mat,e=None):
    o=lathe([(0,-.74),(.26,-.70,0),(.46,-.54,0),(.54,-.32,0),(.50,-.06,0),(.36,.24,0),(.20,.54,0),(.07,.80,0),(0,.90,0)],[mat]); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; return o
def water(): dropm(grad((.0,.05,.62),(.10,.55,1),-.7,.8,.03,.12,1,sss=.1)); ball(.15,cm((.55,.85,1),.3,em=.5),(.16,-.36,.42),(1,1,.3)); ball(.09,cm((.55,.85,1),.3,em=.5),(-.10,-.52,.42),(1,1,.3))
def sun():
    g=gold(.16); G=grad((1,.34,.02),(1,.74,.10),-.5,.5,.16,.10,1)
    for i in range(16): a=R(i*22.5); r=.94 if i%2==0 else .78; w=.13; o=prism([(.50,-w),(r,0),(.50,w)],-.06,.12,.05,g if i%2==0 else cm((1,.22,.02),.14,coat=1),rs=4); o.rotation_euler=(0,0,a)
    ball(.56,G,(0,0,.02),(1,1,.56)); ring(.55,.045,g,(0,0,.06)); k=cm((.16,.05,.01),.2,coat=1)
    for x in(-.19,.19): ball(.06,k,(x,.08,.31),(1,1.25,.5)); ball(.10,cm((1,.16,.06),.5),(x*1.75,-.08,.25),(1,.7,.3))
    tube([(-.15,-.10,.325),(-.08,-.17,.325),(0,-.195,.33),(.08,-.17,.325),(.15,-.10,.325)],.024,k)
def key():
    g=gold(.18); A=Matrix.Rotation(.64,4,'Z'); o=[]
    for i in range(3): a=R(i*120+180); o.append(ring(.20,.085,g,(-.50+.25*math.cos(a),.25*math.sin(a),0)))
    o.append(ball(.13,cm((.70,.01,.10),.03,coat=1,em=.1),(-.50,0,.04))); o.append(tube([(-.24,0,0),(.86,0,0)],.085,g,smooth=False)); o+= [ring(.115,.045,g,(x,0,0),(0,90,0)) for x in(-.16,-.02,.80)]
    o+=[box((.52,-.17,0),(.12,.30,.12),g,.02),box((.72,-.14,0),(.12,.24,.12),g,.02),box((.62,-.29,0),(.30,.07,.12),g,.02)]
    for q in o: q.matrix_world=A@Matrix.Translation(q.location)@q.rotation_euler.to_matrix().to_4x4()@Matrix.Diagonal((*q.scale,1))
for k,f in {0:leaf,1:gemm,2:potion,3:fire,4:moon,6:shroom,7:feather,8:eye,9:water,10:sun,11:key}.items(): add(L,f't3m{k}',f,ext=1.04)
def crown(b):
    g=gold(.16); n=100; V=[]; F=[]
    for i in range(n):
        a=i/n*6.2832; sg=abs(((a*5/6.2832)+.5)%1-.5)*2; tp=.10+.46*(1-sg)**1.25
        for y,r in((-.48,.60),(-.40,.60),(tp-.02,.60+.10*(tp+.4)),(tp,.61+.10*(tp+.4))): V.append((r*math.sin(a),y,r*math.cos(a)))
    for i in range(n):
        for k in range(3): j=(i+1)%n; F.append((i*4+k,j*4+k,j*4+k+1,i*4+k+1))
    mesh(V,F,g,.06)
    for y,r,w in((-.44,.60,.075),(-.14,.625,.035),(-.32,.615,.03)): ring(r,w,g,(0,y,0),(90,0,0))
    for i in range(5):
        a=i*1.2566; d=Vector((math.sin(a),0,math.cos(a))); ball(.095,cm((.98,.94,.90),.08,coat=1,sss=.3),d*.72+Vector((0,.64,0)))
        for s in range(2): a2=a+s*.6283; e=Vector((math.sin(a2),0,math.cos(a2))); o=ball(.085 if s==0 else .05,tint(.03,1) if s==0 else cm((.98,.94,.9),.08,coat=1),e*.64+Vector((0,-.23,0)),(1,1.1,.6)); o.rotation_euler=(0,a2,0)
    o=lathe([(.52,-.40),(.54,-.05,0),(.48,.22,0),(.30,.36,0),(0,.40,0)],[tm('velour_velvet' if 0 else 'rough_linen',.5,(.50,.01,.05) if not b else (.06,.05,.30),1.1,ro=.95)],48); ball(.07,g,(0,.43,0))
for b in(0,1): add(L,f't3cw/{b}',lambda b=b:crown(b),t=True,tilt=.16,ext=1.0,cy=.06)
def cauldron():
    i=cm((.055,.05,.06),.42,.8,bump=.45,bs=6); g=brass(.26)
    lathe([(0,-.62),(.34,-.58,0),(.60,-.38,0),(.72,-.10,0),(.70,.14,0),(.62,.28,0),(.60,.34,0),(.70,.42,0),(.72,.48,0),(.64,.50,0),(.56,.42,0),(.58,.30,0)],[i]); ring(.72,.035,g,(0,-.02,0),(90,0,0)); ring(.67,.04,i,(0,.46,0),(90,0,0))
    for a in(0,120,240): q=R(a+30); d=Vector((math.sin(q),0,math.cos(q))); tube([tuple(d*.46+Vector((0,-.46,0))),tuple(d*.60+Vector((0,-.72,0))),tuple(d*.66+Vector((0,-.90,0)))],.075,i,rs=[1.3,1,.8])
    for s in(-1,1): ring(.13,.035,g,(s*.84,.24,0),(0,20,0))
    lathe([(0,.40),(.60,.395,0)],[tint(.06,1,em=.35,nb=.35,ns=3)]); q=random.Random(2)
    for k in range(13): a=q.uniform(0,6.28); r=.48*q.random()**.5; ball(q.uniform(.05,.12),tint(.05,1,em=.35),(r*math.cos(a),.40,r*math.sin(a)),(1,.6,1))
add(L,'t3cd',cauldron,t=True,tilt=.34,ext=1.0)
def star_(k):
    g=[gold(.14),cm((.07,.08,.16),.30,.85,bump=.15)][k]; V=[(0,0,.36),(0,0,-.3)]; P5=star(.90,.46); V+=[(x,y,0) for x,y in P5]; F=[]
    for i in range(10): j=(i+1)%10; F+= [(0,2+i,2+j),(1,2+j,2+i)]
    o=mesh(V,F,g); o.data.shade_flat(); md=o.modifiers.new('b','BEVEL'); md.width=.035; md.segments=3; return o
def stars(i,n): star_(0).rotation_euler=(0,(i/n*math.pi+.3) if n>1 else 0,0)
add(L,'fustar/k0',stars,18,ext=1.08); add(L,'fustar/k1',lambda:star_(1),ext=1.08)
def lantern():
    pr=[]; n=9
    for k in range(n*4+1): u=k/(n*4); pr.append(((.34+.30*math.sin(math.pi*(.10+.80*u)))*(1+.045*abs(math.sin(u*n*math.pi))),-.52+1.06*u,0))
    lathe(pr,[grad((1,.34,.05),(1,.50,.10),-.6,.6,.7,.55,mid=(1,.66,.22))],80); k=tm('dark_wood',.6,gain=.8); g=gold()
    for y in(-.60,.60): lathe([(0,y-.08),(.36,y-.08,0),(.39,y-.05,0),(.39,y+.05,0),(.36,y+.08,0),(0,y+.08,0)],[k]); ring(.385,.018,g,(0,y,0),(90,0,0))
    ring(.11,.028,g,(0,.80,0)); red=cm((.75,.02,.02),.7); ball(.06,g,(0,-.72,0)); 
    for i in range(14): a=i*.449; tube([(.03*math.cos(a),-.74,.03*math.sin(a)),(.055*math.cos(a),-.98,.055*math.sin(a))],.012,red,smooth=False)
    ring(.25,.032,cm((.10,.02,.01),.6),(0,0,.63)); box((0,0,.63),(.50,.05,.05),cm((.10,.02,.01),.6),.01); box((0,0,.63),(.05,.50,.05),cm((.10,.02,.01),.6),.01)
add(L,'dvl',lantern,ext=1.04)
# 墨水瓶、水滴寶石
def ink():
    lathe(cv([(0,-.80),(.40,-.78,0),(.60,-.60,0),(.66,-.34,0),(.60,-.06,0),(.50,.06,0)]),[tint(.04,1,em=.15)]); lathe(cv([(.50,.06),(.36,.20,0),(.22,.28,0),(.19,.34,0)])+[(.19,.46,0),(.26,.49,0),(.26,.55,0),(.17,.56,0)],[cm((.80,.90,.96),.04,coat=1,sss=.4)]); lathe([(0,.50),(.17,.50,0),(.20,.80,0),(.17,.85,0),(0,.86,0)],[tm('hessian_230',.5,(.80,.50,.26),1.4,ro=.85,bump=.9)]); ring(.215,.030,gold(),(0,.38,0),(90,0,0))
add(L,'t5ib',ink,t=True,ext=.98)
def dgem():
    O=[(.52*math.sin(R(a))*(1 if math.cos(R(a))<.2 else max(0,1-(math.cos(R(a))-.2)*1.0)**.8),-.20-.52*math.cos(R(a)) if math.cos(R(a))>-9 else 0) for a in range(0,360,12)]
    P_=[]
    for a in range(200,341+80,10): P_.append((.50*math.cos(R(a)-R(0)),-.20+.50*math.sin(R(a))))
    P_=[(.50*math.cos(R(a)),-.20+.50*math.sin(R(a))) for a in range(155,386,11)]+[(0,.76)]
    f=lambda k,z:[(x*k,(y+.05)*k-.05,z) for x,y in P_]; n=len(P_); V=f(.96,0)+f(.60,.30)+[(0,-.14,.36)]; F=[]
    for i in range(n): j=(i+1)%n; F+=[(i,j,n+j),(i,n+j,n+i),(n+i,n+j,2*n)]
    o=mesh(V,F,tint(.03,1,em=.10)); o.data.shade_flat(); tube([(x*1.04,(y+.05)*1.05-.05,.02) for x,y in P_],.075,gold(.18),True,smooth=False)
add(L,'t5dp',dgem,t=True)
# 光束解謎：水晶、光源、牆
def crys(l,i,n):
    N=6; a0=i/n*math.pi/3; V=[(0,.94,0),(0,-.94,0)]+[(.60*math.cos(a0+k*math.pi/3),s*.10,.60*math.sin(a0+k*math.pi/3)) for s in(1,-1) for k in range(N)]; F=[]
    for k in range(N): j=(k+1)%N; F+=[(0,2+j,2+k),(1,8+k,8+j),(2+k,2+j,8+j,8+k)]
    m=cm((1,.34,.10),.04,coat=1,em=1.0) if l else cm((.24,.07,.34),.04,coat=1,em=.05); o=mesh(V,F,m); o.data.shade_flat(); md=o.modifiers.new('b','BEVEL'); md.width=.012
    if l: kit.pt((0,0,1),(1,.5,.15),12,.3)
for l in(0,1): add(L,f'ltgem/{l}',lambda i,n,l=l:crys(l,i,n),10)
def emit(i,n):
    s=steel(.32); b=brass(.24); k=cm((.035,.05,.13),.3,.6,coat=.4,bump=.06); loft(circ(.94,72),[(.03,-.4),(0,-.36,0),(0,-.10,0)]+arc(0,-.10,.07,-.03,4)+[(.16,-.03,0),(.18,-.07,0)],[k])
    for j in range(8): a=R(j*45+22.5); ball(.055,b,(.85*math.cos(a),.85*math.sin(a),-.02),(1,1,.6))
    A=Matrix.Rotation(i*math.pi/2,4,'Z'); o=[]
    o.append(lathe([(0,-.62),(.22,-.60,0),(.30,-.46,0),(.30,.10,0),(.27,.14,0)],[b],48)); 
    for y in(-.30,-.16,-.02): o.append(ring(.31,.045,s,(0,y,0),(90,0,0)))
    o.append(lathe([(.27,.12),(.24,.20,0),(.24,.42,0),(.34,.48,0),(.36,.66,0),(.30,.70,0),(.24,.62,0)],[b],48)); o.append(ball(.25,cm((1,.72,.25),.1,em=5),(0,.58,0),(1,.5,1)))
    for q in o: q.matrix_world=A@Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Translation(Vector(q.location)+Vector((0,0,.20)))@q.rotation_euler.to_matrix().to_4x4()@Matrix.Diagonal((*q.scale,1))
add(L,'ltem',emit,4,ext=1.05)
def wallb():
    k=tm('rusty_metal_04',2,(.28,.36,.72),1.2,me=.7,ro=.42); loft(rr(.97,.97,.10),[(.03,-.44),(0,-.40,0),(0,.14,0)]+arc(0,.14,.06,.20,4)+[(.22,.20,0),(.24,.16,0),(.25,.02,0)],[k],cap=False); box((0,0,-.02),(1.5,1.5,.08),tm('rusty_metal_02',1.6,(.5,.5,.55),1),0)
    for j in range(-3,4): prism([(j*.36-.60-.09,-.72),(j*.36-.60+.09,-.72),(j*.36+.60+.09,.72),(j*.36+.60-.09,.72)],.02,.06,.01,cm((.85,.42,.03),.45,coat=.3,bump=.2)) if abs(j)<1 else None
    for j in(-2,-1,1,2):
        L0=j*.50; P_=[(x,y) for x,y in((L0-.72-.10,-.72),(L0-.72+.10,-.72),(L0+.72+.10,.72),(L0+.72-.10,.72))]; C=[]
        for a,b_ in zip(P_,P_[1:]+P_[:1]): C.append(a)
        import mathutils; lo,hi=-.72,.72; Q=[]
        for (x,y) in C: d=max(lo,min(hi,x))-x; Q.append((x+d,y+d))
        try: prism(Q,.02,.06,.008,cm((.85,.42,.03),.45,coat=.3,bump=.2))
        except Exception: pass
    for x in(-.84,.84):
        for y in(-.84,.84): ball(.07,brass(.25),(x,y,.19),(1,1,.6))
add(L,'ltwal',wallb)
# 圓的：彩珠、杯座、鋼珠
B=sheet('bead',168)
def bead(): loft(circ(.90,72),[(.06,-.3),(0,-.2,0),(0,-.02,0)]+arc(0,-.02,.06,.05,4)+[(.10,.05,0)],[gold(.2)]); ball(.80,tint(.04,1,sss=.1),(0,0,-.02),(1,1,.75)); prism([(x,y) for x,y in star(.34,.52,6)],.50,.60,.03,cm((1,.97,.92),.15,coat=1),rs=3)
add(B,'t5bd',bead,t=True,ext=.92)
def chrome(): ball(.86,cm((.82,.85,.92),.04,1))
add(B,'t5ch',chrome,ext=.92)
def cup(): loft(circ(.97,80),[(.04,-.4),(0,-.34,0),(0,.02,0)]+arc(0,.02,.08,.12,5)+[(.12,.12,0)]+arc(.12,.12,.20,.02,4,0,False)+[(.34,-.22,0),(.56,-.40,0),(.80,-.46,0)],[tint(.10,1,nb=.03)]); ring(.90,.022,gold(.2),(0,0,.115))
add(B,'t5cp',cup,t=True)
def jelly(mk,bad):
    b=tint(.05 if not bad else .5,1 if not bad else .1,sss=.35,nb=.05 if not bad else .6,ns=2.5 if not bad else 5); ob=[ball(.90,b,(0,-.02,0),(1,.97,.74))]
    for i,(x,y) in enumerate(((1,0),(0,-1),(-1,0),(0,1))):
        if mk>>i&1: ob.append(tube([(0,-.03,-.06),(x*1.5,y*1.5-.03,-.06)],.72,b,smooth=False))
    if mk:
        bpy.context.view_layer.objects.active=ob[0]
        for o in bpy.data.objects: o.select_set(o in ob)
        bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=ob[0]; m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.045; s=o.modifiers.new('s','SMOOTH'); s.factor=.6; s.iterations=24
        bpy.ops.object.modifier_apply(modifier='r'); [setattr(p,'use_smooth',True) for p in o.data.polygons]; o.data.materials.clear(); o.data.materials.append(b)
    w=cm((.97,.97,.97),.06,coat=1); k=cm((.012,.008,.02),.05,coat=1)
    for s in(-1,1):
        ball(.235,w,(s*.27,.03,.60),(1,1.12,.62)); ball(.125,k,(s*.255+.0,.02,.72),(1,1.15,.35)); ball(.042,cm((1,1,1),.2,em=2.5),(s*.255-.04,.075,.765))
        if bad: tube([(s*.11,.25,.74),(s*.45,.38,.66)],.045,k)
        else: ball(.11,cm((1,.20,.28),.6,sss=.3),(s*.54,-.20,.56),(1,.65,.3))
    o=ball(.085 if not bad else .14,k,(0,-.33,.66),(1,.8 if not bad else .32,.4))
for mk in range(16): add(B,f't5je/{mk}_0',lambda mk=mk:jelly(mk,0),t=True)
for mk in(0,): add(B,f't5je/{mk}_1',lambda mk=mk:jelly(mk,1),t=True)
def sandb(): o=tile(.93,.93,.15,-.44,.30,.14,[tint(.9,0,'coast_sand_05',1.2,k=.9,gain=2.2,bump=1,nb=1,ns=70)]); rough(o,.020,.22,4,sub=.02)
add(B,'t8sb',sandb,t=True)
def cushion():
    b=tint(.95,0,'rough_linen',1.1,k=.5,gain=1.5,bump=.8); o=loft(rr(.97,.97,.24),[(.10,-.3),(0,-.2,0),(0,.0,0)]+arc(0,.0,.22,.20,7)+[(.45,.24,0),(.7,.20,0),(.92,.10,0)],[b]); tube([(x,y,.0) for x,y in rr(.96,.96,.24)(0)],.045,b,True); ball(.085,b,(0,0,.12),(1,1,.5))
add(B,'t3cu',cushion,t=True)
def gl_(k): o=tile(.93,.93,.16,-.38,.26,.16,[tint(.03,1,em=.12,nb=.5,ns=1.7)])
add(B,'t3gl',lambda:gl_(0),t=True)
# 地毯：真的毛料，圖案另外凸起
MOT=[lambda x,y:max(abs(x)+abs(y)-.50,.20-abs(x)-abs(y)),lambda x,y:abs(y-.20*math.sin(x*5.2))-.13,lambda x,y:abs(math.hypot(x,y)-.36)-.13,lambda x,y:abs(y+abs(x)*.85-.22)-.14,lambda x,y:min(max(abs(x)-.13,abs(y)-.52),max(abs(y)-.13,abs(x)-.52)),lambda x,y:abs(max(abs(x),abs(y))-.38)-.13]
def rug(k):
    q=random.Random(k+2); N=70; V=[]; F=[]; MI=[]; ms=[tint(.95,0,lv=.80),tint(.95,0,lv=.98),cm((.96,.86,.66),.95),cm((.86,.74,.52),.95)]; box((0,0,-.22),(2.02,2.02,.2),ms[0],0)
    for i in range(N):   # 一撮一撮的毛圈
        for j in range(N):
            x=(i+.5+q.uniform(-.3,.3))/N*2.02-1.01; y=(j+.5+q.uniform(-.3,.3))/N*2.02-1.01; on=MOT[k](x,y)<0; h=.10 if on else .0; r=.024; a=q.uniform(0,6.28); tx,ty=q.uniform(-.02,.02),q.uniform(-.02,.02); b=len(V)
            for t in range(4): V.append((x+r*math.cos(a+t*1.571),y+r*math.sin(a+t*1.571),-.14))
            for t in range(4): V.append((x+tx+r*.8*math.cos(a+t*1.571),y+ty+r*.8*math.sin(a+t*1.571),h-.02))
            V.append((x+tx,y+ty,h+.012)); g=(2 if on else 0)+q.randrange(2)
            for t in range(4): u=(t+1)%4; F+=[(b+t,b+u,b+4+u,b+4+t),(b+4+t,b+4+u,b+8)]; MI+=[g,g]
    o=mesh(V,F,ms); [setattr(p,'material_index',m) for p,m in zip(o.data.polygons,MI)]
for k in range(6): add(B,f't5rg{k}',lambda k=k:rug(k),t=True)
