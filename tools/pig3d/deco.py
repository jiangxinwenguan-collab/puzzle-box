"""地板正面的裝飾、菜刀、告示牌。輸出 out/d{場景}-{名稱}.png"""
import sys; sys.path.insert(0,'/tmp/bl'); from cm import *
OUT='/tmp/bl/out/'; PX=90; P={}
def reg(f): P[f.__name__]=f; return f
def st(w,h,tilt=8,cz=0): reset(); studio(tilt); cam(0,cz,w,h,tilt,px=PX)
def R(n): render(OUT+n+'.png',72)
def strip(m,ax,k,a,b,duty=.5):
    f=m.math('FRACT',m.math('MULTIPLY',m.axis(ax),k)); m.col(m.ramp(f,(duty-.01,a),(duty+.01,b))); return m
def cloth(w,h,m,fold=.06,n=5,z=0,y=0):
    v=[];f=[];A=60;B=30
    for i in range(A+1):
        for j in range(B+1):
            u=i/A;q=j/B; v.append(((u-.5)*w*(1-.06*q*math.sin(u*9)),y-.06-fold*(.3+q)*math.sin(u*n*2*pi+q*.8),z-q*h-.03*math.sin(u*7)*q))
    for i in range(A):
        for j in range(B): a=i*(B+1)+j; f.append((a,a+B+1,a+B+2,a+1))
    o=mesh(v,f,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.03; return o
# ---- 0 冷藏庫：凍在冰裡 ----
@reg
def d0_fish():
    st(2.6,1.3); m=M('f','#7fb0c8',.18,coat=1); z=m.axis('Z'); m.col(m.ramp(m.math('MULTIPLY_ADD',z,1.2,.5),(.2,'#fff2ea'),(.45,'#f2a58c'),(.8,'#d84a3c'))); v=m.n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=16; m.l.new(m.tc(),v.inputs[0]); m.bump(v.outputs[0],.4,.03)
    sph((-.1,0,0),(.88,.26,.40),m); q=M('t','#d8483a',.3,coat=.6)
    extr([(.68,0),(1.18,.42),(1.06,0),(1.18,-.42)],.07,q,.03); extr([(-.4,.34),(.0,.58),(.36,.26)],.06,q,.02); extr([(-.1,-.34),(.2,-.52),(.28,-.26)],.06,q,.02); extr([(-.35,-.02),(.0,-.2),(-.05,.08)],.05,q,.02,y=-.28)
    sph((-.62,-.2,.1),(.11,.06,.11),M('e','#ffffff',.05,coat=1)); sph((-.64,-.25,.1),(.06,.03,.06),M('p','#1a1a24',.05,coat=1)); tube([(-.95,-.10,-.06),(-.86,-.16,-.1),(-.76,-.2,-.09)],.018,M('l','#7a2420',.5)); R('d0-fish')
@reg
def d0_shrimp():
    st(1.7,1.5); m=M('s','#ff9a78',.2,coat=1,sss=.2)
    for i in range(8):
        a=math.radians(200-i*30); r=.24*(1-.07*i); sph((.42*math.cos(a),-.01*i,.42*math.sin(a)),(r,r*.8,r),strip(M('s'+str(i),'#ff8a64',.2,coat=1),'X',3,'#ff8a64','#ffd9c4') if i%2 else m)
    q=M('t','#ff5a3c',.3,coat=.7)
    for d in(-25,5,35): a=math.radians(d+250); tube([(.40*math.cos(math.radians(-10)),-.05,.42*math.sin(math.radians(-10))),(.42+.42*math.cos(a+.9),-.05,-.1+.42*math.sin(a+.9))],.07,q,rad=[.7,1.2])
    for s in(0,.12): tube([(-.5,-.2,0),(-.66,-.2,.36+s),(-.3,-.2,.62+s)],.012,q)
    sph((-.46,-.2,-.05),.045,M('p','#1a1a24',.05,coat=1)); R('d0-shrimp')
@reg
def d0_pop():
    st(1.0,1.8); a=M('a','#ff6a9c',.15,coat=1,sss=.2); a.col(a.ramp(a.math('MULTIPLY_ADD',a.axis('Z'),1.0,.5),(.30,'#ffd84a'),(.36,'#ff8a4a'),(.62,'#ff8a4a'),(.68,'#ff5a8c'))); box((0,0,.22),(.62,.26,1.0),a,.12)
    for x in(-.14,.14): box((x,-.13,.24),(.07,.04,.66),M('g','#ffffff',.2,alpha=.35),.03)
    box((0,0,-.5),(.16,.07,.62),wood('w','#d8a868','#f0cc94','#a87a40',ax='Z'),.03); R('d0-pop')
@reg
def d0_peas():
    st(1.7,.95); g=M('g','#6ccb3c',.2,coat=1,sss=.2); o=M('o','#ff9430',.25,coat=.8); y=M('y','#ffd94a',.25,coat=.8); random.seed(4)
    for i in range(30):
        a=random.random()*7; r=random.random()**.6; p=(.66*r*math.cos(a),random.uniform(-.1,.1),.30*r*math.sin(a)); k=i%5
        if k==3: box(p,(.17,.17,.17),o,.03,rot=(random.random()*90,random.random()*90,0))
        elif k==4: sph(p,(.10,.08,.12),y,seg=20)
        else: sph(p,.115,g,seg=24)
    R('d0-peas')
@reg
def d0_lemon():
    st(1.1,1.1); cyl((0,0,0),.46,.14,M('r','#ffd21f',.3,coat=.6),rot=(90,0,0),bev=.03); cyl((0,-.06,0),.41,.06,M('w','#fffbe0',.5),rot=(90,0,0),bev=.01); m=M('p','#ffe14a',.1,coat=1,sss=.2)
    for i in range(8):
        a=i*pi/4+.2; b=pi/8-.06; q=[(.05*math.cos(a),.05*math.sin(a))]+[(.37*math.cos(a+b*t/4),.37*math.sin(a+b*t/4)) for t in range(-4,5)]; extr(q,.06,m,.02,y=-.10)
    R('d0-lemon')
# ---- 1 砧板台 ----
@reg
def d1_towel():
    st(1.7,2.1,cz=-.72); m=M('c','#fff6e6',.9,sheen=.4); x=m.math('FRACT',m.math('MULTIPLY',m.axis('X'),3.2)); z=m.math('FRACT',m.math('MULTIPLY',m.axis('Z'),3.2)); s=m.math('ADD',m.math('GREATER_THAN',x,.55),m.math('GREATER_THAN',z,.55)); m.col(m.ramp(m.math('MULTIPLY',s,.5),(.2,'#fff6e6'),(.5,'#f08a78'),(.9,'#dc3c34'))); m.bump(m.noise(60,2),.3,.01); b=metal('b','#e8b84a',.18,'X'); cyl((0,-.22,0),.055,1.5,b,rot=(0,90,0)); 
    for q in(-.72,.72): cyl((q,-.1,0),.09,.24,b,rot=(90,0,0))
    cloth(1.1,1.45,m,.05,3,.07,-.30); R('d1-towel')
@reg
def d1_drawer():
    st(2.7,1.35); w=wood('w','#b9743a','#dca462','#7a4618',coat=.5); box((0,0,0),(2.5,.24,1.15),wood('d','#7a4618','#a5682f','#4e2a0e'),.07); box((0,-.10,0),(2.3,.2,.95),w,.08); box((0,-.17,0),(1.9,.12,.6),wood('w2','#c98444','#e8b472','#8a5220',coat=.6),.06); b=metal('b','#f0c050',.15,'X'); tube([(-.36,-.2,.02),(-.34,-.40,-.04),(0,-.44,-.10),(.34,-.40,-.04),(.36,-.2,.02)],.05,b)
    for x in(-.36,.36): sph((x,-.24,.03),(.1,.05,.1),b)
    R('d1-drawer')
@reg
def d1_spoons():
    st(1.7,1.7,cz=-.55); b=metal('b','#e6ebf4',.12,'Z'); w=wood('w','#9a5a28','#c98444','#5e3210',coat=.4); box((0,0,.1),(1.5,.16,.2),w,.06)
    for i,(x,l,c) in enumerate(((-.5,.62,0),(-.02,.82,1),(.46,.5,2))):
        q=metal('q','#f0b860',.15,'Z') if c==1 else b; cyl((x,-.14,.08),.03,.14,q,rot=(90,0,0)); tube([(x,-.16,.04),(x,-.16,-l)],.035,q,kind='POLY'); r=.15+.03*c; lathe([(r,0),(r*.96,-.07),(r*.6,-.16),(0,-.2)],q,p=(x,-.14,-l-r*.8),rot=(-78,0,0),subd=1)
    R('d1-spoons')
@reg
def d1_herb():
    st(1.2,1.6,cz=-.45); g=M('g','#5fb04a',.5,sss=.1); g2=M('g2','#3f8f3c',.5); random.seed(5); tube([(0,-.1,.2),(0,-.12,.0)],.03,M('r','#d8b078',.8)); box((0,-.14,-.06),(.22,.18,.1),M('t','#e0463a',.6),.04)
    for i in range(26):
        x=random.uniform(-.42,.42); l=random.uniform(.6,1.0); m=random.choice([g,g2]); tube([(x*.12,-.12,-.05),(x*.6,-.16,-l*.6),(x,-.16,-l)],.018,m); 
        for k in(.55,.75,1): o=sph((x*(k**1.2)+random.uniform(-.06,.06),-.18-random.random()*.1,-l*k),(.09,.025,.06),m,rot=(0,random.uniform(-60,60),0),seg=14)
    R('d1-herb')
def disc(cx,cz,r,m,y=0,sz=1): return cyl((cx,y,cz),r,.05,m,rot=(90,0,0),bev=.01)
@reg
def d1_brand():
    st(1.5,1.4); k=M('k','#4a2208',.95); tor((0,0,0),.52,.045,k,rot=(90,0,0)); 
    for s in(-1,1): tube([(s*.42,0,.34),(s*.5,0,.62),(s*.2,0,.5)],.045,k); sph((s*.2,0,.12),(.06,.03,.07),k); sph((s*.09,0,-.13),(.04,.03,.06),k)
    o=tor((0,0,-.13),.22,.04,k,rot=(90,0,0)); o.scale=(1,.72,1); tube([(-.2,0,-.36),(0,0,-.42),(.2,0,-.36)],.03,k); R('d1-brand')
# ---- 2 爐火區：掛在烤箱把手上 ----
@reg
def d2_mitt():
    st(1.4,1.7,cz=-.55); m=M('m','#e8432e',.9,sheen=.5); x=m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('MULTIPLY',m.math('ADD',m.axis('X'),m.axis('Y')),3.4)),.5)); z=m.math('ABSOLUTE',m.math('SUBTRACT',m.math('FRACT',m.math('MULTIPLY',m.math('SUBTRACT',m.axis('X'),m.axis('Y')),3.4)),.5)); m.bump(m.math('MINIMUM',x,z),.9,.12)
    p=bez(((-.30,-.1),(-.34,-.6),(-.42,-1.2),(-.02,-1.22)),((-.02,-1.22),(.32,-1.2),(.32,-.9),(.30,-.72)),((.30,-.72),(.42,-.9),(.66,-.86),(.62,-.66)),((.62,-.66),(.56,-.46),(.32,-.4),(.30,-.1))); extr(p,.34,m,.13,y=-.2); box((0,-.2,-.05),(.72,.40,.24),M('c','#fff2dc',.9,sheen=.4),.08); tor((0,-.2,.14),.09,.022,M('l','#fff2dc',.8),rot=(90,0,0)); R('d2-mitt')
@reg
def d2_towel():
    st(1.4,1.8,cz=-.72); m=strip(M('c','#e8ecf4',.9,sheen=.4),'Z',2.6,'#eef1f6','#3f7fc8',.72); m.bump(m.noise(60,2),.3,.01); cloth(.95,1.4,m,.05,3,.06,-.2); R('d2-towel')
@reg
def d2_gauge():
    st(1.3,1.3); b=metal('b','#e0a040',.15,'0'); cyl((0,-.1,0),.52,.26,b,rot=(90,0,0),bev=.06); f=M('f','#fff6e0',.4,coat=1); cyl((0,-.23,0),.42,.04,f,rot=(90,0,0),bev=.01); k=M('k','#2a1a1a',.5); r=M('r','#ff3020',.3,emit=.3)
    for i in range(11): a=math.radians(-120+i*24); box((.34*math.sin(a),-.26,.34*math.cos(a)),(.035,.02,.10),r if i>7 else k,0,rot=(0,math.degrees(a),0))
    a=math.radians(62); box((.13*math.sin(a),-.28,.13*math.cos(a)),(.045,.02,.34),r,.01,rot=(0,62,0)); cyl((0,-.29,0),.06,.05,b,rot=(90,0,0)); R('d2-gauge')
# ---- 3 點心坊：夾在蛋糕裡 ----
@reg
def d3_straw():
    st(1.1,1.2); r=M('r','#ff2f4e',.15,coat=1,sss=.2); q=bez(((0,-.46),(-.3,-.3),(-.48,.1),(-.3,.34)),((-.3,.34),(-.1,.46),(.1,.46),(.3,.34)),((.3,.34),(.48,.1),(.3,-.3),(0,-.46))); extr(q,.2,r,.06); p=M('p','#ffb0b4',.2,coat=1,sss=.3); extr([(x*.74,z*.76+.01) for x,z in q],.06,p,.02,y=-.10); extr([(x*.30,z*.5+.03) for x,z in q],.05,M('w','#fff2ea',.3,coat=.8),.02,y=-.12); g=M('g','#46a848',.5)
    for a in(-60,-25,10,45): t=math.radians(a); tube([(0,-.04,.38),(.16*math.sin(t),-.1,.46),(.32*math.sin(t),-.08,.42)],.05,g,rad=[1,1.2,.2])
    R('d3-straw')
@reg
def d3_kiwi():
    st(1.1,1.1); cyl((0,0,0),.45,.16,M('o','#9a7a3c',.8),rot=(90,0,0),bev=.04); m=M('k','#8ed03c',.12,coat=1,sss=.2); t=m.n.new('ShaderNodeTexCoord'); l=m.n.new('ShaderNodeVectorMath'); l.operation='LENGTH'; m.l.new(t.outputs['Object'],l.inputs[0]); m.col(m.ramp(l.outputs['Value'],(.10,'#f4f8d0'),(.17,'#a8dc58'),(.42,'#66b82c'))); cyl((0,-.07,0),.42,.06,m,rot=(90,0,0),bev=.015); k=M('s','#1c1a14',.2,coat=1)
    for i in range(20): a=i*2*pi/20; r=.20+.05*(i%2); sph((r*math.cos(a),-.105,r*math.sin(a)),(.032,.015,.017),k,rot=(0,-math.degrees(a),0),seg=12)
    R('d3-kiwi')
@reg
def d3_oreo():
    st(1.2,1.2); c=M('c','#4a2a20',.6); c.bump(c.noise(40,3),.3,.02); cyl((0,0,0),.5,.16,c,rot=(90,0,0),bev=.03); tor((0,-.08,0),.40,.022,c,rot=(90,0,0)); 
    for i in range(24): a=i*pi/12; box((.455*math.cos(a),-.08,.455*math.sin(a)),(.06,.04,.025),c,.008,rot=(0,-math.degrees(a),0))
    for i in range(6): a=i*pi/3; sph((.24*math.cos(a),-.085,.24*math.sin(a)),(.08,.025,.08),c,seg=16)
    sph((0,-.09,0),(.11,.03,.11),c); R('d3-oreo')
@reg
def d3_berry():
    st(1.5,.8); m=M('b','#4a5cc8',.35,coat=.3); m.col(m.mix(m.noise(4,4),'#2c3890','#7a8ce8')); random.seed(8)
    for x,z,r in((-.42,-.05,.24),(.02,.03,.27),(.42,-.07,.22),(-.2,-.16,.18),(.24,-.18,.17)): sph((x,-.05,z),r,m); tor((x+.03,-.05-r*.92,z+.05),.07*r/.24,.02,M('k','#28306c',.6),rot=(80,0,0))
    R('d3-berry')
@reg
def d3_rose():
    st(1.3,1.0); m=M('c','#fffaf2',.3,sss=.4,coat=.5); 
    for i in range(6):
        r=.44*(1-i/6.4); z=-.28+i*.12; tor((0,0,z),r*.7,.13*(1-i*.09),m,rot=(5,(i%2)*6-3,0))
    sph((0,0,.40),(.08,.08,.14),m); 
    for i in range(12): a=i*pi/6; tube([(.48*math.cos(a),.48*math.sin(a),-.3),(.40*math.cos(a+.3),.40*math.sin(a+.3),-.05),(.2*math.cos(a+.7),.2*math.sin(a+.7),.22)],.06,m,rad=[1,1,.5])
    sph((0,0,.44),.13,M('ch','#f0203a',.08,coat=1)); R('d3-rose')
# ---- 4 後巷 ----
@reg
def d4_poster():
    st(1.6,2.0); p=M('p','#f2dfb4',.9); p.col(p.mix(p.math('MULTIPLY',p.noise(3,5),.6),'#f6e6c0','#c8a870')); box((0,0,0),(1.3,.04,1.7),p,.01,rot=(0,-3,0)); k=M('k','#5a2a24',.9); s=M('s','#f0929a',.9)
    disc(.0,.12,.40,s,-.03); 
    for q in(-1,1): extr([(q*.14,.44),(q*.36,.70),(q*.40,.34)],.04,s,.01,y=-.04); sph((q*.15,-.07,.2),(.045,.02,.06),k); sph((q*.06,-.09,.02),(.03,.02,.04),k)
    o=cyl((0,-.06,.02),.15,.03,M('n','#d8707c',.9),rot=(90,0,0),bev=.01); o.scale=(1,1,1)
    for z,w in((-.45,.86),(-.60,.60)): box((0,-.03,z),(w,.02,.07),k,.0,rot=(0,-3,0))
    for x,z in((-.55,.78),(.6,.74),(-.6,-.76),(.55,-.8)): box((x,-.04,z),(.2,.02,.1),M('t','#e8f0d0',.6,alpha=.7),0,rot=(0,40 if x*z<0 else -40,0))
    R('d4-poster')
@reg
def d4_ivy():
    st(2.4,2.4,cz=-.9); random.seed(11); g=[M('g'+str(i),c,.45,coat=.2) for i,c in enumerate(['#3f8a48','#5fae50','#2f6e40','#7cc05c'])]
    for v in range(7):
        x=-0.95+v*.31; l=random.uniform(.7,1.9); pts=[(x+.10*math.sin(j*1.3+v),-.05,.15-l*j/6) for j in range(7)]; tube(pts,.02,g[2])
        for j in range(int(l*13)):
            t=j/(l*13); a=x+.10*math.sin(t*6*1.3+v)+random.uniform(-.14,.14); s=random.uniform(.08,.15)*(1.1-t*.4); o=extr([(0,-s*1.2),(-s*.9,-s*.1),(-s*.6,s*.6),(0,s*.35),(s*.6,s*.6),(s*.9,-s*.1)],.02,random.choice(g),.006); o.location=(a,-.08-random.random()*.12,.15-l*t); o.rotation_euler=(pi/2+random.uniform(-.5,.3),random.uniform(-.7,.7),random.uniform(-.4,.4))
    R('d4-ivy')
@reg
def d4_vent():
    st(1.6,1.3); f=metal('f','#8d98ae',.35,'X'); box((0,.02,0),(1.4,.12,1.1),f,.05); box((0,-.04,0),(1.18,.06,.88),M('k','#12141f',.8),.02)
    for i in range(6): box((0,-.08,-.36+i*.145),(1.16,.14,.03),f,.01,rot=(35,0,0))
    for x in(-.62,.62):
        for z in(-.47,.47): sph((x,-.05,z),(.04,.03,.04),metal('s'))
    R('d4-vent')
@reg
def d4_pipe():
    st(1.0,4.2); m=M('m','#4f7f86',.4,.3,coat=.4); m.col(m.mix(m.ramp(m.noise(3,6),(.5,'#000000'),(.66,'#ffffff')),'#4f7f86','#a85a34')); cyl((0,-.05,0),.17,4.0,m,bev=0)
    for z in(-1.3,.2,1.7): cyl((0,-.05,z),.23,.2,m,bev=.04); box((0,.06,z),(.7,.08,.12),metal('b','#6a7488',.4),.02)
    R('d4-pipe')
@reg
def d4_lamp():
    st(1.2,1.5); k=metal('k','#3c4458',.35,'0'); tube([(0,.1,.5),(0,-.25,.55),(0,-.32,.36)],.04,k); lathe([(.05,.36),(.16,.32),(.40,.10),(.42,.06)],k,p=(0,-.32,0)); sph((0,-.32,.04),(.17,.17,.2),M('l','#ffd98a',.3,emit=2.2)); R('d4-lamp')
# ---- 菜刀、告示牌、箭頭 ----
@reg
def knife2():
    reset(); envw(1.0); area((-3,-5,7),(.9,0,2),3,260,'#fff4e4'); area((5,-3,3),(.9,0,2),3,90,'#cfe0ff'); cam(.9,3.3,2.0,6.9,0,px=100)
    b=M('b','#dfe5ee',.25,.15,coat=.5); g=b.math('MULTIPLY_ADD',b.axis('X'),.42,b.math('MULTIPLY',b.axis('Y'),.20)); w=b.math('MULTIPLY',b.math('SUBTRACT',b.noise(1.2,2),.5),.12); f=b.noise(8,4,.6,(.4,40,40)); q=b.ramp(b.math('ADD',g,w),(.05,'#7d8aa4'),(.24,'#eef4fc'),(.34,'#ffffff'),(.42,'#a9b6cc'),(.62,'#8593ae'),(.80,'#e8eff9'),(.90,'#c2cde0'),(1.0,'#6f7c98')); b.col(b.mix(b.math('MULTIPLY',f,.25),q,'#5e6a84')); b.bump(f,.08,.01)
    extr([(0,.34),(1.8,.34),(1.8,3.7),(.12,3.7),(0,3.5)],.14,b,.045)
    # 鍛打花紋與磨亮的刀口
    d=M('d','#c4cede',.2,.15,coat=.5); wv=d.math('SINE',d.math('MULTIPLY_ADD',d.noise(2.2,2,.4,(1,.1,.6)),30,d.math('MULTIPLY',d.axis('Z'),60))); d.col(d.ramp(d.math('MULTIPLY_ADD',wv,.5,.5),(.3,'#93a0b8'),(.6,'#e2e9f4')))
    top=[(1.8*i/40,.86+.05*math.sin(i*.8)+.03*math.sin(i*1.9)) for i in range(41)]; mesh([(x,-.078,z) for x,z in top]+[(x,-.078,.36) for x,z in top],[(i,i+41,i+42,i+1) for i in range(40)],d,False)
    e=M('e','#ffffff',.06,.4,coat=1); e.col(e.ramp(e.math('MULTIPLY',e.axis('Z'),2.7),(.0,'#ffffff'),(.35,'#f4f9ff'),(.95,'#a8b6cc'))); mesh([(0,-.07,.38),(1.8,-.07,.38),(1.8,0,0),(0,0,0),(0,.07,.38),(1.8,.07,.38)],[(0,1,2,3),(4,5,2,3)],e,False)
    k=M('k','#5a6680',.5,.4)
    c=(.62,2.6); tor((c[0],-.075,c[1]),.30,.018,k,rot=(90,0,0)); 
    for s in(-1,1): tube([(c[0]+s*.22,-.075,c[1]+.21),(c[0]+s*.28,-.075,c[1]+.36),(c[0]+s*.1,-.075,c[1]+.29)],.018,k); sph((c[0]+s*.11,-.075,c[1]+.07),(.03,.012,.035),k); sph((c[0]+s*.045,-.08,c[1]-.07),(.018,.012,.028),k)
    o=tor((c[0],-.075,c[1]-.07),.11,.015,k,rot=(90,0,0)); 
    cyl((1.5,0,3.35),.14,.20,M('h','#141824',.8),rot=(90,0,0),bev=0); tor((1.5,-.07,3.35),.145,.022,M('hr','#f4f8ff',.1,.5,coat=1),rot=(90,0,0))
    w=wood('w','#8a4a22','#c07a40','#48200c',ax='Z',coat=.8,rough=.3); 
    p=bez(((.63,3.85),(.60,4.4),(.72,4.8),(.64,5.4)),((.64,5.4),(.58,5.9),(.55,6.5),(.80,6.6)),((.80,6.6),(1.05,6.68),(1.26,6.6),(1.24,6.3)),((1.24,6.3),(1.14,5.7),(1.20,4.6),(1.17,3.85))); extr(p,.36,w,.13); box((.9,0,3.80),(.66,.38,.26),M('bo','#f0c050',.18,.9),.06)
    for i in range(3): cyl((.92,-.18,4.35+i*.75),.085,.05,M('br','#ffd060',.15,1),rot=(90,0,0),bev=.018)
    render(OUT+'o-knife.png',96)
@reg
def sign():
    st(6.4,1.5,6); w=wood('w','#d8a05c','#f2cb8c','#a86c30',coat=.3,rough=.5); w2=wood('w2','#c68c4a','#e6b878','#925a26',coat=.3,rough=.5); random.seed(2)
    for i,(z,m) in enumerate(((.29,w),(-.29,w2))): box((0,-.02*i,z),(6.0,.2,.57),m,.07)
    f=wood('f','#7a4420','#a5642e','#4a240c',coat=.4)
    for s in(-1,1): box((s*2.78,-.10,0),(.16,.14,1.14),f,.04); [sph((s*2.78,-.18,z),(.05,.03,.05),metal('n','#ffd070',.2,'0')) for z in(-.3,.3)]
    s=M('l','#4fae48',.5); [sph((2.9+.1*k,-.12,.5+.06*k),(.16,.03,.08),s,rot=(0,-30-40*k,0),seg=20) for k in range(2)]
    R('o-sign')
@reg
def post():
    st(.5,4.8,4); cyl((0,0,0),.12,5.4,wood('w','#8a5226','#b9773a','#5a2e10',ax='Z',coat=.3),bev=0); R('o-post')
@reg
def arrow():
    st(1.3,1.2); m=M('y','#ffcf24',.15,coat=1,sss=.1,emit=.12); extr([(-.5,.36),(.5,.36),(0,-.44)],.32,m,.13); R('o-arrow')
if __name__=='__main__':
    for n in (sys.argv[1:] or P):
        try: P[n](); print('OK',n,flush=True)
        except Exception as ex: import traceback; traceback.print_exc(); print('FAIL',n,flush=True)
