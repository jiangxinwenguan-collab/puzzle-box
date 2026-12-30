import sys; sys.path.insert(0,'/tmp/bl'); from cm import *
U=1/25  # 25 豬單位＝1
PX=2.4*25  # 每豬單位 2.4 點
which=sys.argv[1:] ; 
OUT='/tmp/bl/out/'
def skin(name,base='#ffb3bd',blush=True):
    m=M(name,base,.42,0,.35,.10,coat=.12,sheen=.25); n=m.noise(3,3); c=m.mix(m.math('MULTIPLY',n,.35),base,'#ff8fa2')
    if blush: 
        for p in[(-.36,-.93,.06),(.93,-.45,.02)]: c=m.mix(m.math('MULTIPLY',m.spot(p,.34,.1),.75),c,'#ff5f7d')
        c=m.mix(m.math('MULTIPLY',m.spot((-.2,-.8,.75),.8,.1),.5),c,'#ffe3e2')
    m.col(c); m.bump(m.noise(70,2),.05,.006); return m
F=Vector((.60,-.80,0))
def body(mat,pm=None,trim=None,snm=None,dark=None):
    o=sph((0,0,1.08),(1,.96,1.02),mat,seg=96)
    if snm:
        q=F.to_track_quat('Z','Y').to_euler(); c=Vector((0,0,1.10))+F*1.0
        s=cyl(c,.335,.34,snm,seg=64,bev=.11); s.rotation_euler=q; s.scale=(1.08,.88,1)
        # 鼻子環和鼻孔
        R=Vector((.80,.60,0))
        for k in(-1,1):
            n=sph(c+F*.155+R*.125*k+Vector((0,0,.0)),(.062,.05,.115),dark)
            n.rotation_euler=(0,0,math.atan2(F.x,-F.y)*1)
    if pm:
        # 吊帶褲：下半身的外殼
        p=sph((0,0,1.08),(1.035,.995,1.055),pm,seg=128)
        bpy.context.view_layer.objects.active=p
        me=p.data; import bmesh; b=bmesh.new(); b.from_mesh(me)
        dl=[f for f in b.faces if (f.calc_center_median().z*1.055+1.08)>.80+.10*abs(f.calc_center_median().x)+(.0)]
        bmesh.ops.delete(b,geom=dl,context='FACES'); b.to_mesh(me); b.free()
        s=p.modifiers.new('so','SOLIDIFY'); s.thickness=.05; s.offset=1; bv=p.modifiers.new('bv','BEVEL'); bv.width=.018; bv.segments=3; bv.limit_method='ANGLE'
        def on(a,z,r=1.05):  # 身體表面上的點 a=方位角（0 正面）
            k=math.sqrt(max(0,1-((z-1.08)/1.02)**2)); return (math.sin(a)*k*r,-math.cos(a)*k*r*.96,1.08+(z-1.08)*r)
        for a0 in(-.62,):
            pts=[on(a0-.0+t*.12,.72+t*1.30,1.045) for t in[i/9 for i in range(10)]]
            band(pts,.095,.035,pm)
        band([on(1.35-t*.25,.72+t*1.30,1.045) for t in[i/9 for i in range(10)]],.095,.035,pm)
        # 口袋
        if trim:
            for a in(-.62,1.3):
                q=on(a,.80,1.10); cyl(q,.082,.05,trim[0],rot=(90,0,math.degrees(a)),bev=.02); 
            # 縫線
            for i in range(26):
                a=-1.5+i*.125; z=.80+.10*abs(math.sin(a))-.075; d=on(a,z,1.10); e=on(a+.07,z,1.10); tube([d,e],.011,trim[1],kind='POLY')
    return o
def band(pts,w,t,m):
    v=[];f=[]
    for i,p in enumerate(pts):
        P=Vector(p); a=Vector(pts[max(0,i-1)]); b=Vector(pts[min(len(pts)-1,i+1)]); T=(b-a).normalized(); N=(P-Vector((0,0,1.08))).normalized(); S=T.cross(N).normalized()
        for sx,ny in((-1,0),(1,0),(1,1),(-1,1)): v.append(P+S*w*sx+N*t*ny)
    for i in range(len(pts)-1):
        for k in range(4): a=i*4+k; b=i*4+(k+1)%4; f.append((a,b,b+4,a+4))
    o=mesh(v,f,m); b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=3; return o
def limb(m,hm,L=.6,r=.21,foot=False):
    o=lathe([(0,.1),(r*.7,.07),(r,-.08),(r*.95,-L*.5),(r*.86,-L+.08),(0,-L+.02)],m,subd=2)
    if foot: h=sph((.05,-.03,-L+.02),(.27,.25,.13),hm)
    else: h=sph((0,0,-L+.04),(r*1.02,r*.98,r*.72),hm)
    return o,h
def start(cx,cz,w,h,tilt=5):
    s=reset(); studio(); cam(cx*U,cz*U,w*U,h*U,tilt,px=PX); return s
def SK(): return skin('sk')
def job(n):
    if n=='body':
        start(0,27,60,60); body(SK(),snm=skin('sn','#ff8ea0',False),dark=M('dk','#6a1c34',.6)); render(OUT+'p-body.png',160)
    if n=='pants':
        start(0,27,60,60); f=M('pt','#ffffff',.85,sheen=.5,emit=.14); w=f.n.new('ShaderNodeTexWave'); 
        f.bump(f.noise(60,2),.18,.01); f.col(f.mix(f.math('MULTIPLY',f.noise(24,4),.35),'#ffffff','#b8b8b8')); body(holdout(),pm=f); render(OUT+'p-pants.png',160)
    if n=='trim':
        start(0,27,60,60); h=holdout(); body(h,pm=h,trim=(metal('gd','#ffcf4a',.25,'0'),M('st','#fff6dc',.8))); render(OUT+'p-trim.png',128)
    if n=='leg':
        start(0,-3,26,28); limb(skin('sk','#ffb3bd',False),M('hf','#7a3a48',.4,coat=.3),.54,.23,True); render(OUT+'p-leg.png',128)
    if n=='arm':
        start(0,-6,22,28); limb(skin('sk','#ffb3bd',False),M('hf','#b45a6c',.4,coat=.3),.66,.185); render(OUT+'p-arm.png',128)
    if n=='ear':
        start(1,3,32,36); m=skin('sk','#ffb3bd',False); i=skin('si','#ff7f97',False)
        P=bez(((-.36,-.24),(-.42,.30),(-.18,.62),(.06,.56)),((.06,.56),(.34,.46),(.44,.2),(.36,-.24)))
        extr(P,.2,m,.09); extr([(x*.66+.01,z*.68-.03) for x,z in P],.12,i,.05,y=-.075); render(OUT+'p-ear.png',128)
    if n=='tail':
        start(-28,25,22,22,3); m=skin('sk','#ff9fb0',False)
        pts=[(-22+0,0,22)]; 
        for k in range(22): a=k*.42; pts.append((-24-k*.42+math.sin(a)*4.4,math.cos(a)*3-3,25+math.cos(a)*-4.4+k*.12))
        tube([(x*U,y*U,z*U) for x,y,z in pts],.075,m,rad=[1.25-.028*i for i in range(len(pts))]); render(OUT+'p-tail.png',128)
    if n=='eye':
        start(0,0,18,18,0); e=M('ey','#ffffff',.08,coat=1,sss=.1); sph((0,0,0),(.27,.2,.3),e); render(OUT+'p-eye.png',128)
    if n=='bun':
        start(0,-24+24,76,72,4); d=M('dough','#fff3e0',.55,sss=.5,ssc=.2,sheen=.3); d.col(d.mix(d.math('MULTIPLY',d.noise(2.5,4),.5),'#fffaf0','#f2dcb8')); d.bump(d.noise(22,3),.05,.01)
        import bmesh
        o=sph((0,0,-.02),(1.2,1.12,.92),d,seg=128); me=o.data
        for v in me.vertices:
            x,y,z=v.co; a=math.atan2(y,x); rr_=math.hypot(x,y); t=max(0,z); tw=a+t*1.3
            k=1+.13*t**1.2*math.cos(tw*11)*(1-.2*t); v.co.x=x*k; v.co.y=y*k
            if z<-.55: v.co.z=-.55-(-.55-z)*.35
            if z>.72: v.co.z=z+(z-.72)*1.1*(1+.4*math.cos(tw*11))
        me.update(); 
        # 縫隙裡的暗處
        s=M('slot','#5a2032',.8); e=sph((0,-.86,.02),(.70,.36,.27),s)
        render(OUT+'p-bun.png',160)
H={}
def hat(i):
    start(0,58,84,84,8)
    P=lambda x,z,y=0:(x*U,y*U,z*U)
    top=lambda r,z,m,h:lathe([(0,0)],m)
    if i==0:
        m=M('h','#8a4030',.45,sheen=.4); 
        for a in((-12,60,-3),(-4,66,2),(5,67,-2),(12,60,1),(1,69,3)): tube([P(1,48),P(1+a[0]*.25,56,a[2]),P(a[0]*.8,a[1]-1,a[2]*2),P(a[0]*1.25,a[1]-3,a[2]*2)],.075,m,rad=[1.3,1.2,.8,.15])
    elif i==1:
        w=M('h','#ffffff',.8,sheen=.4,sss=.1); w.bump(w.noise(5,3),.2,.05); lathe([(.58,1.86),(.62,1.9),(.61,2.32),(.56,2.36)],w,subd=1); 
        for k in range(9): a=k*2*pi/9; sph((math.cos(a)*.48+.04,math.sin(a)*.42,2.72+.05*math.sin(k*2.4)),(.36,.34,.36),w)
        sph((.05,0,2.86),(.56,.5,.38),w)
        b=M('bd','#dfe8f6',.7); lathe([(.625,1.9),(.645,1.92),(.645,2.12),(.625,2.14)],b)
    elif i==2:
        y=M('h','#ffb81a',.22,coat=.8); s=lathe([(.80,1.72),(.84,1.75),(.82,2.05),(.70,2.42),(.42,2.68),(0,2.76)],y,subd=2); s.location.x=.06
        b=sph((.38,-.32,1.74),(.74,.66,.09),y); 
        for q in(-.16,0,.16): tube([(-.66,q*1.6-.25,2.1),(-.4,q*1.6-.35,2.52),(.06,q*1.6-.3,2.80),(.5,q*1.6-.35,2.55),(.80,q*1.6-.3,2.05)],.06,y)
        cyl((.42,-.70,2.12),.13,.08,M('l','#fff3b0',.2,emit=1.5),rot=(78,0,28))
    elif i==3:
        w=M('h','#dda85a',.7); r=w.n.new('ShaderNodeTexWave'); r.wave_type='RINGS'; r.rings_direction='Z'; r.inputs['Scale'].default_value=9; r.inputs['Distortion'].default_value=.6; w.l.new(w.tc(),r.inputs[0]); w.col(w.ramp(r.outputs[1],(.1,'#a8702c'),(.7,'#f0c67a'))); w.bump(r.outputs[1],.5,.03)
        lathe([(1.22,1.62),(1.24,1.66),(.62,2.18),(.2,2.62),(0,2.8)],w,subd=1); lathe([(1.22,1.62),(.6,2.1),(0,2.6)],w)
        for k in range(14): a=k*2*pi/14; tube([(1.23*math.cos(a),1.23*math.sin(a),1.67),(.63*math.cos(a),.63*math.sin(a),2.2),(.05*math.cos(a),.05*math.sin(a),2.79)],.018,M('s','#8a5a22',.7),kind='POLY')
        tor((0,0,1.655),1.22,.035,M('e','#8a5a22',.7))
    elif i==4:
        m=M('h','#ff4f94',.5); z=m.axis('Z'); w=m.math('SINE',m.math('MULTIPLY',z,18)); m.col(m.ramp(w,(.45,'#ff4f94'),(.55,'#ffe27a'))); o=lathe([(.55,1.84),(.5,1.95),(.03,3.12),(0,3.13)],m); o.rotation_euler=(0,math.radians(4),0)
        p=M('pm','#ffe27a',.9,sheen=1); random.seed(2)
        for k in range(40): u=random.random()*2-1; a=random.random()*7; q=math.sqrt(1-u*u); sph((.2+.13*q*math.cos(a),.13*q*math.sin(a),3.14+.13*u),.065,p,seg=16)
        for k in range(12): a=k*2*pi/12; sph((.13+.55*math.cos(a),.55*math.sin(a),1.86),.09,p,seg=16)
    elif i==5:
        m=M('h','#ff3f72',.45,sheen=.6); m.bump(m.noise(4,3,sc=(1,1,4)),.4,.05)
        for k in(-1,1):
            sph((k*.42+.04,-.12,2.36),(.40,.2,.36),m,rot=(0,k*-14,0)); sph((k*.60+.04,-.08,2.44),(.2,.24,.36),m,rot=(0,k*-10,0))
            extr([(.04,2.25),(.04+k*.44,1.86),(.04+k*.22,1.80),(.04,2.05)][::k],.12,m,.04,y=-.2)
        sph((.04,-.2,2.32),(.16,.17,.2),M('kn','#ff86a8',.45,sheen=.6))
    elif i==6:
        m=M('h','#5b7bff',.85,sheen=.6); m.bump(m.noise(26,2),.25,.02); tube([(.1,0,1.95),(.1,0,2.35),(-.05,0,2.75),(-.5,0,2.92),(-.92,-.05,2.7),(-1.12,-.08,2.35)],.6,m,rad=[1.12,1.05,.75,.5,.32,.18]); 
        w=M('fw','#ffffff',.95,sheen=1); random.seed(1)
        for k in range(60): a=k*2*pi/60; sph((.08+.72*math.cos(a),.72*math.sin(a),1.86+.05*random.random()),.13+.03*random.random(),w,seg=16)
        for k in range(50): u=random.random()*2-1; a=random.random()*7; q=math.sqrt(1-u*u); sph((-1.13+.15*q*math.cos(a),-.08+.15*q*math.sin(a),2.24+.15*u),.07,w,seg=12)
    elif i==7:
        m=metal('h','#9fb0c8',.25,'X'); o=lathe([(.74,1.76),(.80,1.80),(.80,2.60),(.0,2.64)],m); lathe([(.84,2.60),(.88,2.64),(.84,2.70),(0,2.74)],m); 
        k=M('hd','#2c3240',.4,coat=.5); tube([(.8,-.1,2.3),(1.1,-.15,2.36),(1.62,-.2,2.44)],.075,k); tor((-.86,-.1,2.3),.14,.045,k,rot=(90,0,0))
    elif i==8:
        m=metal('h','#ffc22e',.2,'0'); v=[];f=[];N=120;r=.64
        for k in range(N):
            a=2*pi*k/N; h=2.12+.52*abs(math.cos(a*2.5+.2))**1.4; q=1+.18*(h-1.9)
            for R,z in((r,1.84),(r*q,h),(r*q-.07,h),(r-.07,1.84)): v.append((R*math.cos(a)+.06,R*math.sin(a),z))
        for k in range(N):
            for j in range(4): a=k*4+j;b=k*4+(j+1)%4;c=((k+1)%N)*4+(j+1)%4;d=((k+1)%N)*4+j; f.append((a,b,c,d))
        mesh(v,f,m); tor((.06,0,1.88),.655,.055,m); tor((.06,0,2.08),.655,.03,m)
        for a,c in((-2.2,'#3a8aff'),(-1.57,'#ff2f4a'),(-.9,'#32c26a')): sph((.06+.67*math.cos(a),.67*math.sin(a),1.98),(.1,.06,.1),M('g'+c,c,.05,coat=1,sss=.2))
    elif i==9:
        m=M('h','#245c3a',.28,coat=.7,sss=.2); m.col(m.mix(m.noise(3,4),'#163d26','#3c8a56')); random.seed(5)
        for k in range(26):
            a=-pi*1.05+k*pi*1.1/25-.0; a=-pi+.1+k*(pi-.0)/25*1.02; l=.55+.35*random.random(); fr=1.03
            fa=math.cos(a); 
            if .1<fa<.98 : l*=.35
            w=random.random()*.12
            p=[(0.03,0,2.12),(fa*.55,math.sin(a)*.5,2.05),(fa*.92,math.sin(a)*.90,1.70),(fa*(1.02+w),math.sin(a)*1.02,1.70-l*.6),(fa*(1.04+w*2),math.sin(a)*1.04,1.70-l)]
            t=tube(p,.13,m,rad=[1.1,1.2,1.05,.9,.35])
        sph((.02,.16,1.70),(.98,.90,.52),m)
    render(OUT+f'p-hat{i}.png',128)
for n in which:
    if n.startswith('hat'): hat(int(n[3:]))
    else: job(n)
