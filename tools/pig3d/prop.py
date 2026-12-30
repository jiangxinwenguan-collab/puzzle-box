import sys; sys.path.insert(0,'/tmp/bl'); from cm import *
PX=100; OUT='/tmp/bl/out/'
def st(cx,cz,w,h,tilt=6,px=PX): s=reset(); studio(tilt); cam(cx,cz,w,h,tilt,px=px); return s
def R(n,spp=128): render(OUT+'o-'+n+'.png',spp)
def rice(n,s=.02): pass
P={}
def reg(f): P[f.__name__]=f; return f
@reg
def onigiri():
    st(0,0,.9,.9); m=M('r','#fbf8f0',.6,sss=.3); v=m.n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=16; m.l.new(m.tc((1,1,1.7)),v.inputs[0]); m.bump(v.outputs[0],.6,.03)
    q=bez(((-.30,-.24),(-.36,-.02),(-.16,.34),(0,.34)),((0,.34),(.16,.34),(.36,-.02),(.30,-.24)),((.30,-.24),(.26,-.32),(-.26,-.32),(-.30,-.24))); extr(q,.30,m,.10)
    k=M('n','#14261c',.5,coat=.3); k.bump(k.noise(30,3),.4,.02); box((0,0,-.17),(.27,.36,.28),k,.02); R('onigiri')
@reg
def dango():
    st(0,0,.9,.9); s=wood('s',ax='X'); a=math.radians(48); d=Vector((math.sin(a),0,math.cos(a)))
    o=cyl((0,0,0),.028,.92,s,rot=(0,48,0),bev=.005)
    for i,c in enumerate(['#ff8fb0','#fff4dc','#8fd06c']): m=M('m'+str(i),c,.3,sss=.5,coat=.5); sph(d*(.24-i*.23),.158,m)
    R('dango')
@reg
def berry():
    st(0,.03,.9,.96); m=M('b','#f0203a',.22,coat=.8,sss=.25); v=m.n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=8; v.inputs['Randomness'].default_value=.35; m.l.new(m.tc((1,1,.8)),v.inputs[0]); q=m.ramp(v.outputs[0],(.12,'#ffe08a'),(.17,'#f0203a')); m.col(q); m.bump(v.outputs[0],.5,.05)
    lathe([(0,-.36),(.10,-.32),(.24,-.12),(.31,.06),(.25,.2),(0,.24)],m,subd=2); g=M('g','#3fa348',.5)
    for k in range(7): a=k*2*pi/7; tube([(0,0,.23),(.12*math.cos(a),.12*math.sin(a),.27),(.26*math.cos(a),.26*math.sin(a),.17)],.045,g,rad=[1,1.2,.15])
    tube([(0,0,.22),(.02,0,.32),(.06,0,.38)],.03,g); R('berry')
@reg
def donut():
    st(0,0,.9,.9); m=M('d','#d8924a',.6,sss=.2); m.bump(m.noise(14,4),.3,.02); tor((0,0,0),.23,.135,m,rot=(72,0,0)); i=M('i','#ff86bf',.15,coat=1,sss=.2)
    o=tor((0,-.028,0),.23,.132,i,rot=(72,0,0)); 
    random.seed(3)
    for k in range(34): a=random.random()*7; r=.23+.09*(random.random()*2-1); c=random.choice(['#ffffff','#ffe24a','#58d8ff','#8aff8a']); y=-.02-math.sqrt(max(0,.132**2-(r-.23)**2))-.005; cyl((r*math.cos(a),y-.0,r*math.sin(a)*.97),.013,.05,M('s',c,.3),rot=(0,random.random()*180,0),bev=.006,seg=12)
    R('donut')
@reg
def ban():
    st(0,.06,1.1,1.0); y=M('y','#ffd21f',.45,coat=.2); y.col(y.mix(y.math('MULTIPLY',y.noise(7,5),.5),'#ffdb30','#d8960e')); w=M('w','#fff3c4',.6)
    for a in(-68,-8,60):
        r=math.radians(a); x=math.sin(r); 
        tube([(0,0,.3),(x*.16,-.05,.12),(x*.42,-.08,-.12),(x*.5+.02,-.1,-.3)],.13,y,rad=[.55,1,.95,.2])
    tube([(0,0,.26),(.02,0,.40)],.055,M('t','#6a4a1a',.7)); R('ban')
@reg
def moci():
    st(0,0,1,.8); m=M('m','#ffd0de',.5,sss=.6,coat=.2,sheen=.3); lathe([(.36,-.22),(.44,-.12),(.40,.10),(.2,.24),(0,.27)],m,subd=2)
    k=M('k','#4a1e2c',.3,coat=1)
    for x in(-.12,.12): sph((x,-.385,-.0),(.035,.03,.055),k)
    R('moci')
@reg
def chili():
    st(0,0,.9,.9); m=M('m','#f0220e',.12,coat=1); tube([(.18,0,.24),(.22,0,.08),(.10,0,-.12),(-.12,0,-.25),(-.36,0,-.28)],.14,m,rad=[.9,1.05,.95,.6,.08]); g=M('g','#3c9a40',.4); tube([(.17,0,.22),(.17,0,.32),(.23,0,.42)],.055,g,rad=[1.9,.9,.8]); R('chili')
@reg
def pepper():
    st(0,0,.7,.9); g=M('g','#e8f4ff',.05,coat=1,alpha=.35); lathe([(0,-.36),(.19,-.36),(.21,-.33),(.17,.12)],g); p=M('p','#2c262c',.9); p.bump(p.noise(40,2),1,.04); cyl((0,0,-.15),.165,.38,p,r2=.15); s=metal('s','#8f9cb4',.22,'0'); lathe([(.20,.10),(.22,.13),(.22,.28),(.16,.36),(0,.38)],s,subd=1)
    for a in((-.07,-.13),(.07,-.13),(0,-.05)): sph((a[0],a[1],.37),.018,M('k','#1a1a22',.6),seg=12)
    R('pepper')
@reg
def takeout():
    st(0,0,1.3,1.3); w=M('w','#fffaf0',.6); r=M('r','#f0433a',.5,coat=.2); v=[(-.34,-.26,-.44),(.34,-.26,-.44),(.34,.26,-.44),(-.34,.26,-.44),(-.46,-.36,.26),(.46,-.36,.26),(.46,.36,.26),(-.46,.36,.26)]
    o=mesh(v,[(0,1,2,3),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],w,False); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.03; q=o.modifiers.new('b','BEVEL'); q.width=.015; q.segments=3
    o=mesh([(-.46,-.36,.26),(.46,-.36,.26),(.46,.36,.26),(-.46,.36,.26),(-.18,-.1,.5),(.18,-.1,.5),(.18,.1,.5),(-.18,.1,.5)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],r,False); q=o.modifiers.new('b','BEVEL'); q.width=.02; q.segments=3
    tube([(-.42,-.33,.22),(-.36,-.1,.56),(0,0,.62),(.36,-.1,.56),(.42,-.33,.22)],.014,metal('m'))
    t=D.curves.new('q','FONT'); t.body='?'; t.align_x='CENTER'; t.align_y='CENTER'; t.size=.62; t.extrude=.03; t.bevel_depth=.012; o=link(D.objects.new('q',t)); o.location=(0,-.335,-.10); o.rotation_euler=(pi/2-.14,0,0); o.data.materials.append(r.m); R('takeout')
@reg
def bento():
    st(0,.42,1.5,1.05,12); r=M('r','#d0261e',.12,coat=1); k=M('k','#1c1014',.5); box((0,0,.22),(1.2,.7,.44),r,.07); box((0,0,.43),(1.08,.58,.06),k,.02); w=M('w','#fffaf0',.6,sss=.3); v=w.n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=22; w.l.new(w.tc(),v.inputs[0]); w.bump(v.outputs[0],.6,.03)
    box((-.28,0,.47),(.48,.5,.14),w,.05); sph((-.28,-.03,.56),(.09,.09,.06),M('u','#e02a4a',.3,coat=.6)); e=M('e','#ffc93a',.5,sss=.2); 
    for i in range(2): box((.12+i*.13,-.1,.52),(.11,.24,.13),e,.04)
    s=M('s','#b8582a',.35,coat=.6); 
    for i in range(3): tube([(.42,-.2+i*.14,.5),(.42,-.2+i*.14,.6),(.5,-.2+i*.14,.62)],.065,s)
    g=M('g','#4ca84a',.6); random.seed(1)
    for i in range(9): sph((.08+random.random()*.24,.14+random.random()*.08,.5+random.random()*.07),.06,g,seg=12)
    sph((.12,.12,.54),.065,M('t','#ff3a2a',.15,coat=1)); R('bento')
@reg
def knife():
    st(.9,3.3,2.0,6.9,0); b=metal('b','#dfe5ee',.18,'X'); e=metal('e','#ffffff',.08,'X'); extr([(0,.34),(1.8,.34),(1.8,3.7),(.12,3.7),(0,3.5)],.12,b,.02); mesh([(0,-.06,.36),(1.8,-.06,.36),(1.8,0,0),(0,0,0),(0,.06,.36),(1.8,.06,.36)],[(0,1,2,3),(4,5,2,3)],e,False)
    cyl((1.5,0,3.35),.13,.14,M('h','#20242c',.8),rot=(90,0,0),bev=0); w=wood('w','#8a4a22','#b8703a','#4a200c',ax='Z',coat=.5); box((.9,0,5.15),(.50,.30,2.9),w,.12); box((.9,0,3.78),(.56,.34,.24),b,.04)
    for i in range(3): cyl((.9,-.16,4.4+i*.75),.085,.05,M('br','#e8b84a',.2,1),rot=(90,0,0),bev=.015)
    R('knife')
@reg
def whisk():
    st(0,0,1.8,1.4,0); m=metal('m','#e2e8f2',.12,'0')
    for k in range(5): a=pi*k/5+.2; q=[( -.66+1.40*t, .54*math.sin(pi*t**.72)*math.cos(a), .54*math.sin(pi*t**.72)*math.sin(a)) for t in[i/14 for i in range(15)]]; q2=[(x,-y,-z) for x,y,z in q]; tube(q,.028,m); tube(q2,.028,m)
    cyl((-.70,0,0),.12,.2,m,rot=(0,90,0)); R('whisk')
@reg
def rod():
    st(0,0,2.4,.4,0); m=wood('w','#c98a3a','#eab668','#8a5418',coat=.5); cyl((0,0,0),.085,2.2,m,rot=(0,90,0),bev=.03); R('rod')
@reg
def hub():
    st(0,0,.6,.6,0); sph((0,0,0),(.24,.16,.24),M('h','#e8302a',.12,coat=1)); sph((0,-.13,0),.07,metal('m')); R('hub')
@reg
def cabbage():
    st(0,0,2.2,2.2,0,120); m=M('l','#8ccc54',.4,sss=.15,coat=.25); random.seed(4)
    w=m.n.new('ShaderNodeTexVoronoi'); w.feature='DISTANCE_TO_EDGE'; w.inputs['Scale'].default_value=3.2; m.l.new(m.tc(),w.inputs[0]); m.col(m.ramp(w.outputs[0],(0,'#e6f7b0'),(.09,'#7cc048'))); m.bump(w.outputs[0],.5,-.06)
    sph((0,0,0),(.94,.9,.94),m,seg=96)
    for k in range(6):
        a=k*pi/3+.2; o=sph((math.cos(a)*.16,-.22,math.sin(a)*.16),(.86,.82,.86),m,seg=64); me=o.data; import bmesh; b=bmesh.new(); b.from_mesh(me); d=Vector((math.cos(a),-.55,math.sin(a))).normalized()
        bmesh.ops.delete(b,geom=[f for f in b.faces if f.calc_center_median().dot(d)<.25+.09*math.sin(9*math.atan2(f.calc_center_median().z,f.calc_center_median().x)+k)],context='FACES'); b.to_mesh(me); b.free(); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.045
    s=M('c','#eaf4c0',.5); 
    R('cabbage')
@reg
def cutter():
    st(0,0,2.1,2.1,0,130); m=metal('m','#dfe6f0',.16,'0'); v=[]; N=48
    q=[]
    for i in range(N*2): a=pi*i/N; r=1 if i%2 else .86; q.append((r*math.cos(a+.03*(i%2)),r*math.sin(a+.03*(i%2))))
    extr(q,.08,m,.02); tor((0,-.05,0),.66,.02,m,rot=(90,0,0)); cyl((0,-.06,0),.27,.12,M('h','#38404e',.3,coat=.6),rot=(90,0,0)); cyl((0,-.13,0),.10,.08,M('b','#e8b84a',.2,1),rot=(90,0,0)); 
    for a in(0,2.09,4.18): cyl((.46*math.cos(a),-.045,.46*math.sin(a)),.08,.06,M('k','#5a6476',.6),rot=(90,0,0))
    R('cutter')
@reg
def handle():
    st(.55,.95,1.6,2.4,0); a=math.degrees(math.atan2(1.1,1.9)); d=Vector((1.1,0,1.9)).normalized(); cyl(d*.55,.085,1.1,metal('m'),rot=(0,a,0)); r=M('r','#e2352a',.15,coat=1); tube([d*.95,d*1.2,d*1.7,d*2.15],.17,r,rad=[.7,1.05,.9,1]); R('handle')
@reg
def ladle():
    st(0,-.35,3.2,1.5,8,120); m=metal('m','#dfe6f0',.12,'0'); o=lathe([(0,-.86),(.5,-.80),(1.0,-.52),(1.32,-.1),(1.40,.0),(1.36,.03),(1.2,-.12),(.9,-.46),(.4,-.70),(0,-.74)],m,subd=1,sc=(1,.55,1)); R('ladle')
@reg
def pole():
    st(0,0,.5,3,0); cyl((0,0,0),.12,3.4,metal('m','#dfe6f0',.12,'Z'),bev=0); R('pole')
@reg
def roach():
    st(.12,.12,1.5,.95,4); b=M('b','#6e2c10',.12,coat=1); b.col(b.mix(b.noise(3,3,sc=(.5,2,2)),'#5a200a','#b05a24')); sph((-.03,0,.04),(.46,.26,.20),b); sph((.33,0,.06),(.20,.2,.16),M('h','#a4562a',.2,coat=.8)); d=M('d','#2c0f06',.4)
    tube([(-.46,-.05,.13),(-.1,-.10,.225),(.2,-.05,.2)],.012,d); 
    for y in(-.1,.1):
        tube([(.42,y,.14),(.55,y*1.3,.42),(.78,y*1.5,.42+y)],.014,d)
    for x in(-.2,.02,.2): tube([(x,-.16,-.02),(x+.05,-.34,-.06),(x+.1,-.4,-.22)],.022,d)
    e=M('e','#ffffff',.05,coat=1); sph((.43,-.12,.12),(.075,.07,.09),e); sph((.46,-.18,.12),(.035,.03,.045),M('p','#1a0a08',.1,coat=1)); R('roach')
@reg
def splat():
    st(0,0,1.3,.5,14); m=M('b','#7a3a16',.15,coat=1); random.seed(3)
    sph((0,0,0),(.42,.34,.05),m)
    for k in range(12): a=random.random()*7; r=.4+.2*random.random(); sph((r*math.cos(a),r*.7*math.sin(a),0),(.05+.07*random.random(),.06,.03),m,seg=16)
    R('splat')
def bell(on):
    st(0,.36,1.9,1.2,10); box((0,0,.06),(1.5,.9,.12),wood('w','#4a2a20','#6a4030','#2a140c',coat=.6),.05); m=metal('m','#ffd25a',.12,'0') if on else metal('m','#eef2f8',.10,'0'); lathe([(.58,.12),(.60,.15),(.55,.34),(.34,.5),(0,.55)],m,subd=2); c=M('c','#36d86a' if on else '#ff3a2c',.15,coat=1,emit=.8 if on else .15); z=.55 if on else .66; cyl((0,0,z-.05),.09,.14,metal('n')); sph((0,0,z+.02),(.17,.17,.09),c); R('bell'+('1' if on else '0'))
P['bell0']=lambda:bell(0); P['bell1']=lambda:bell(1)
@reg
def gate():
    st(.45,5,1.1,10.2,0,70); m=metal('m','#aebdd2',.25,'Z'); box((.45,0,5),(.9,.3,10),m,.06)
    for i in range(4): box((.45,-.16,2.9+i*1.9),(.6,.06,1.5),metal('n','#8c9cb4',.3,'Z'),.03)
    h=M('s','#ffc21c',.4,coat=.4); t=h.n.new('ShaderNodeTexCoord'); x=h.n.new('ShaderNodeSeparateXYZ'); h.l.new(t.outputs['Object'],x.inputs[0]); f=h.math('SINE',h.math('MULTIPLY',h.math('ADD',x.outputs[0],x.outputs[2]),10)); h.col(h.ramp(f,(.49,'#ffc21c'),(.51,'#20202a'))); box((.45,-.05,.55),(.92,.34,1.05),h,.05)
    for z in(1.3,9.6): 
        for q in(.14,.76): cyl((q,-.17,z),.05,.05,metal('b'),rot=(90,0,0),bev=.015)
    R('gate')
@reg
def scale():
    st(0,-.65,4.6,2.2,8,90); m=metal('m','#e4eaf4',.12,'X'); box((0,0,-.16),(4.4,1.3,.24),m,.10); w=M('w','#fbf6ea',.4,coat=.5); cyl((0,-.2,-1.02),.72,.5,metal('r','#d8b04a',.2,'0'),rot=(90,0,0),bev=.05); cyl((0,-.46,-1.02),.62,.04,w,rot=(90,0,0),bev=.01); k=M('k','#3a2430',.6)
    for i in range(13): a=-2.2+4.4*i/12; box((math.sin(a)*.52,-.49,-1.02+math.cos(a)*.52),(.03,.01,.10 if i%3==0 else .06),k,0,rot=(0,math.degrees(a),0))
    box((0,.1,-.35),(.7,.5,.3),m,.05); R('scale')
@reg
def mochi():
    st(0,.45,2.6,1.3,8,120); m=M('m','#ffc4d6',.38,sss=.7,coat=.5,sheen=.3); m.col(m.mix(m.math('MULTIPLY',m.noise(2,2),.6),'#ffd6e2','#ff9dbb')); lathe([(1.10,0),(1.18,.10),(1.06,.45),(.62,.74),(0,.80)],m,subd=2,sc=(1,.7,1)); k=M('k','#4a1e2c',.2,coat=1)
    for x in(-.26,.26): sph((x,-.755,.40),(.06,.05,.10),k); 
    tube([(-.10,-.80,.30),(0,-.815,.25),(.10,-.80,.30)],.018,k)
    for x in(-.48,.48): sph((x,-.70,.29),(.12,.05,.06),M('c','#ff6f95',.6)); 
    w=M('w','#ffffff',.9); random.seed(2)
    for i in range(60): a=random.random()*7; r=(.1+.9*random.random())**.5*.85; sph((r*math.cos(a),r*.66*math.sin(a)-.02,.76-.33*r*r),.012+.012*random.random(),w,seg=8)
    R('mochi')
@reg
def cookie():
    st(0,.31-.31,3.4,.95,10,100); m=M('m','#d8944a',.65,sss=.1); m.col(m.mix(m.noise(6,5),'#c67c34','#eab268')); m.bump(m.noise(26,4),.4,.03); c=M('c','#fff4e0',.45,sss=.4)
    for z in(.13,-.27): 
        box((0,0,z),(3.1,1.1,.24),m,.10)
    box((0,0,-.07),(2.95,1.0,.22),c,.09); d=M('d','#6a3414',.8)
    for i in range(12): cyl((-1.32+i*.24,-.25+(i%2)*.4,.25),.045,.03,d,bev=0,seg=20)
    for i in range(9): cyl((-1.3+i*.325,-.551,.13),.03,.02,d,rot=(90,0,0),bev=0,seg=16)
    R('cookie')
@reg
def chop():
    st(0,0,8.4,.62,8,80); m=M('m','#c42c1e',.12,coat=1); g=M('g','#ffcf5a',.2,1); k=M('k','#1a1012',.15,coat=1)
    for y,z,s in((.22,.02,1),(-.18,-.02,-1)):
        a=math.degrees(.0); tube([(-4.0,y,z),(4.0,y+.04*s,z)],.095,m,rad=[1.15,.85],kind='POLY'); 
        for x in(-3.5,-3.3,-2.9): cyl((x,y,z),.112,.07,g,rot=(0,90,0),bev=.01)
        cyl((-3.8,y,z),.113,.42,k,rot=(0,90,0),bev=.01)
    R('chop')
@reg
def burner():
    st(0,.08,1.8,.72,14,110); i=M('i','#22252e',.45,.5); lathe([(.72,0),(.74,.04),(.70,.10),(.40,.12),(.38,.18),(0,.2)],i,sc=(1,.62,1)); b=M('b','#c8a04a',.3,1); lathe([(.36,.12),(.37,.19),(.30,.21)],b,sc=(1,.62,1))
    for k in range(6): a=k*pi/3+.3; box((.5*math.cos(a),.31*math.sin(a),.17),(.42,.05,.06),i,.015,rot=(0,0,math.degrees(math.atan2(.62*math.sin(a),math.cos(a)))))
    R('burner')
@reg
def fan():
    st(0,0,3.4,1.1,14,80); f=metal('f','#6b778c',.3,'X'); box((0,0,-.35),(3.3,1.2,.7),M('d','#1d2230',.7),.06); 
    for i in range(12): box((-1.5+i*.273,0,.03),(.06,1.2,.08),f,.02)
    box((0,-.6,0),(3.3,.10,.16),f,.03); box((0,.6,0),(3.3,.10,.16),f,.03); R('fan')
@reg
def noodle():
    st(0,0,1.3,2.0,0,80); m=M('m','#ffe08e',.4,sss=.4,coat=.3)
    for q in(-.28,.28): tube([(q+.06*math.sin(z*pi),0,z) for z in[-1.2+i*.1 for i in range(25)]],.085,m)
    c=M('c','#ff8c7c',.4,sss=.3,coat=.4)
    for z in(-.75,-.25,.25,.75): cyl((0,-.03,z),.06,.74,c,rot=(0,90,0),bev=.04)
    R('noodle')
@reg
def exit():
    st(0,1.55,5.4,4.4,5,100); b=M('b','#d8cbb4',.8); random.seed(2); b.bump(b.noise(12,5),.5,.05)
    for i in range(1,12): a=pi*i/12; box((1.72*math.cos(a),0,1.6+1.72*math.sin(a)),(.42,.6,.40),M('b'+str(i),random.choice(['#cdbb9c','#e0d2b8','#b8a688','#d6c6a8']),.85),.06,rot=(0,90-math.degrees(a),0))
    for s in(-1,1):
        for i in range(4): box((s*1.72,0,.2+i*.40),(.42,.6,.37),M('c'+str(i),random.choice(['#cdbb9c','#e0d2b8','#b8a688']),.85),.06)
    g=M('g','#ffc452',.6,emit=1.0); g.b.inputs['Emission Strength'].default_value=1.0; r=g.spot((0,0,-.5),2.2,.05); g.l.new(g.mix(r,'#8a3a12','#fff0b0'),g.b.inputs['Emission Color']); 
    q=[(1.6*math.cos(pi*i/30),1.6+1.6*math.sin(pi*i/30)) for i in range(31)]+[(-1.6,0),(1.6,0)]; extr(q,.05,g,.01,y=.28); box((0,-.2,-.02),(3.9,1.2,.12),M('s','#b8a688',.8),.04)
    R('exit')
@reg
def chef():
    st(-7.2,-.1,17.4,7.2,0,72); w=M('w','#f4f7fc',.85,sheen=.4); w.bump(w.noise(1.2,4,sc=(.5,1,2)),.6,.25); tube([(-17,0,-.4),(-12,0,-.35),(-8,0,-.3),(-5.6,0,-.25)],2.3,w,rad=[1.35,1.2,1.05,.86]); c=M('c','#e2e9f5',.8,sheen=.4); cyl((-5.7,0,-.25),2.12,1.15,c,rot=(0,90,0),bev=.2); 
    for z in(-.6,.3): sph((-5.6,-2.12,z),(.16,.1,.16),metal('b','#ffcf4a',.2,'0'))
    s=skin2('s'); sph((-4.3,0,-.2),(1.5,1.2,1.4),s,seg=96); h=wood('h','#6a3416','#8a4a22','#3a1808',coat=.6); tube([(-5.0,-.95,-.32),(-3,-.95,-.32),(-1.0,-.6,-.3)],.27,h)
    for i in range(4): o=tube([(-3.9+i*.03,-.45,.9-i*.60),(-3.3,-1.1,.92-i*.60),(-2.95,-1.42,.62-i*.60),(-3.5,-1.5,.40-i*.60)],.36,s,rad=[1,1.05,1,.85])
    tube([(-4.6,-.6,1.0),(-3.9,-1.15,1.35),(-3.0,-1.3,1.25)],.40,s,rad=[1.1,1,.8]); m=metal('m','#d5dce8',.15,'X')
    q=[(-1.3,-1.0),(-1.3,.85),(1.25,1.5),(1.45,-1.1)]; o=extr(q,.10,m,.03,y=-.6)
    # 三條長孔
    o.data.splines[0].use_cyclic_u=True
    for i in range(3):
        sp=o.data.splines.new('POLY'); z=.62-i*.66; pts=[(-.8,z-.13),(.95,z-.13+.10*(1-i)),(.95,z+.13+.10*(1-i)),(-.8,z+.13)][::-1]; sp.points.add(3); sp.use_cyclic_u=True
        for k,(x,y) in enumerate(pts): sp.points[k].co=(x,y,0,1)
    R('chef')
def skin2(n):
    m=M(n,'#f2b48a',.45,sss=.4,ssc=.3,coat=.15); m.col(m.mix(m.noise(.9,4),'#f6bf98','#e08c68')); m.bump(m.noise(9,4),.15,.05); return m
if __name__=='__main__':
    L=sys.argv[1:] or list(P)
    for n in L:
        try: P[n]()
        except Exception as e:
            import traceback; print('FAIL',n); traceback.print_exc()
